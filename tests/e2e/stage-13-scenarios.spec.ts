import { expect, test, type Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

async function openScenarios(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/__pwa-scenarios')
  await expect(
    page.getByRole('heading', { name: 'سناریوهای توسعهٔ PWA' }),
  ).toBeVisible()
}

async function apply(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).click()
  await expect(page).not.toHaveURL(/\/__pwa-scenarios$/)
}

const capture = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: 'test-results/stage-13/' + name + '.png',
    animations: 'disabled',
  })
}

test('captures both installation guides and the simulated standalone presentation', async ({
  page,
}) => {
  await openScenarios(page)
  for (const [label, expected, file] of [
    [
      'راهنمای اندروید',
      'نصب در مرورگر اندروید',
      'installation-android-390x844',
    ],
    [
      'راهنمای آیفون و آیپد',
      'نصب در Safari آیفون یا آیپد',
      'installation-ios-390x844',
    ],
    [
      'نمای نصب‌شده',
      'دسترسی نصب‌شدهٔ هیلفیت',
      'installation-standalone-simulated-390x844',
    ],
  ] as const) {
    await apply(page, label)
    await expect(
      page.getByText(expected, { exact: label !== 'نمای نصب‌شده' }),
    ).toBeVisible()
    await capture(page, file)
    await page.goBack()
    await expect(page).toHaveURL(/\/__pwa-scenarios$/)
  }
  await expect(
    page.evaluate(() => navigator.serviceWorker.getRegistrations()),
  ).resolves.toEqual([])
})

test('places minimum version ahead of maintenance and blocks deep routes', async ({
  page,
}) => {
  await openScenarios(page)
  await apply(page, 'به‌روزرسانی اجباری')
  await expect(page).toHaveURL(/\/account\/orders$/)
  const update = page.getByRole('heading', { name: 'به‌روزرسانی لازم است' })
  await expect(update).toBeFocused()
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await expect(
    page.getByRole('heading', { name: 'جزئیات سفارش و پرداخت' }),
  ).toHaveCount(0)
  await capture(page, '15B-mandatory-update-390x844')
  await page.getByRole('button', { name: 'آماده‌سازی نسخهٔ جدید' }).click()
  await expect(page.getByText(/نسخهٔ قابل بارگذاری پیدا نشد/)).toBeVisible()
  await expect(update).toBeVisible()
  await page.goBack()
  await apply(page, 'هم‌زمانی به‌روزرسانی و نگهداری')
  await expect(update).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'هیلفیت در حال نگهداری است' }),
  ).toHaveCount(0)
})

test('shows supplied maintenance times, handles absence and allows recovery', async ({
  page,
}) => {
  await openScenarios(page)
  await apply(page, 'نگهداری با زمان بازگشت')
  const maintenance = page.getByRole('heading', {
    name: 'هیلفیت در حال نگهداری است',
  })
  await expect(maintenance).toBeVisible()
  await expect(page.getByText(/زمان اعلام‌شدهٔ بازگشت/)).toContainText('۱۵:۰۰')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await capture(page, '15C-maintenance-390x844')
  await page.goBack()
  await apply(page, 'نگهداری بدون زمان بازگشت')
  await expect(maintenance).toBeVisible()
  await expect(page.getByText(/زمان اعلام‌شدهٔ بازگشت/)).toHaveCount(0)
  await page.goBack()
  await apply(page, 'بازیابی پس از نگهداری')
  await expect(maintenance).toBeVisible()
  await page.getByRole('button', { name: 'بررسی دوبارهٔ وضعیت' }).click()
  await expect(page.getByLabel('شماره موبایل', { exact: true })).toBeVisible()
})

test('uses the account restriction surface and expiry without exposing protected routes', async ({
  page,
}) => {
  await openReturningSession(page)
  await openScenarios(page)
  await apply(page, 'محدودیت حساب')
  await expect(page).toHaveURL(/\/auth\/restricted$/)
  await expect(page.getByRole('alert')).toContainText(
    'حساب محدود شده؛ با پشتیبانی تماس بگیرید',
  )
  await expect(page.getByText('محدودیت موقت است.')).toBeVisible()
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await capture(page, '15D-account-restricted-390x844')
  await page.getByRole('button', { name: 'تماس با پشتیبانی' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.goBack()
  await apply(page, 'رفع محدودیت و ورود دوباره')
  await expect(page.getByLabel('شماره موبایل', { exact: true })).toBeVisible()
})

test('shows expiry, public network failure and a successful retry', async ({
  page,
}) => {
  await openReturningSession(page)
  await openScenarios(page)
  await apply(page, 'انقضای نشست')
  await expect(page.getByRole('alert')).toContainText('نشست')
  await capture(page, 'session-expired-390x844')
  await page.goBack()
  await apply(page, 'خطای شبکه')
  await expect(
    page.getByRole('heading', { name: 'ارتباط با هیلفیت برقرار نشد' }),
  ).toBeVisible()
  await capture(page, 'network-error-retry-390x844')
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(page.getByLabel('شماره موبایل', { exact: true })).toBeVisible()
})

test('distinguishes a primed subscription snapshot from a missing clinical copy', async ({
  page,
}) => {
  await openReturningSession(page)
  await openScenarios(page)
  await apply(page, 'آفلاین بدون نسخهٔ گفتگو')
  await expect(
    page.getByText('در حال حاضر نسخهٔ آفلاین گفتگو در دسترس نیست.'),
  ).toBeVisible()
  await expect(page.getByText(/آخرین به‌روزرسانی/)).toHaveCount(0)
  await capture(page, 'offline-without-copy-390x844')
  await page.goBack()
  await apply(page, 'آفلاین با خلاصهٔ مجاز نشست')
  await expect(page.getByText(/آفلاین — آخرین به‌روزرسانی/)).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'بررسی دوبارهٔ اشتراک' }),
  ).toBeVisible()
  await capture(page, 'offline-authorized-summary-390x844')
})

test('shows actual announcement text, dismisses it and blocks the disabled referral feature', async ({
  page,
}) => {
  await openReturningSession(page)
  await openScenarios(page)
  await apply(page, 'اطلاعیهٔ سراسری')
  const notice = page.getByText(
    'راهنمای نصب هیلفیت از بخش حساب من قابل مشاهده است.',
  )
  await expect(notice).toBeVisible()
  await expect(page.getByRole('heading', { name: /سلام/ })).toBeVisible()
  await expect(
    page.getByText('دکتر نیلوفر', { exact: false }).first(),
  ).toBeVisible()
  await capture(page, 'global-announcement-390x844')
  await page.getByRole('button', { name: 'بستن اطلاعیه' }).click()
  await expect(notice).toHaveCount(0)
  // The announcement on /auth redirects an active session to Home. Go
  // directly to the development controls for the next independent fixture.
  await openScenarios(page)
  await apply(page, 'پیشنهاد پزشک غیرفعال')
  await expect(page).toHaveURL(/\/doctors\/referral\/recommendations$/)
  await expect(
    page.getByRole('heading', { name: 'این قابلیت در دسترس نیست' }),
  ).toBeVisible()
  await capture(page, 'feature-disabled-390x844')
})
