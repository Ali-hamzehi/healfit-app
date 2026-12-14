import { expect, test, type Page } from '@playwright/test'
import {
  capture,
  cards,
  nav,
  packageOne,
  referralForm,
  registerFreeAccount,
  verifyGeometry,
} from './stage-06-helpers'

test.use({ viewport: { width: 390, height: 844 } })

async function preview(page: Page, scenario: string) {
  await page.goto('/__doctor-scenarios')
  await page
    .getByRole('combobox', { name: 'سناریوی نمونه' })
    .selectOption(scenario)
  await page.getByRole('button', { name: 'نمایش سناریو' }).click()
}

for (const [scenario, label, title] of [
  ['registered', 'ثبت‌شده', 'درخواست شما ثبت شد'],
  ['under-review', 'در بررسی', 'درخواست شما در حال بررسی است'],
  ['closed', 'بسته‌شده', 'این درخواست بسته شده است'],
] as const) {
  test('renders authoritative referral state ' + scenario, async ({ page }) => {
    await registerFreeAccount(page)
    await preview(page, scenario)
    await expect(page.getByText(label, { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: title })).toBeVisible()
    await expect(page.getByText('ref-demo-01', { exact: true })).toBeVisible()
    await expect(nav(page).locator('[aria-current=page]')).toHaveCount(1)
    if (scenario === 'under-review') {
      await expect(
        page.getByText('زمان پاسخ هنوز اعلام نشده است.'),
      ).toBeVisible()
      await capture(page, '05-referral-status-390x844')
    }
    await page.getByRole('link', { name: 'بازگشت به خانه' }).click()
    await expect(
      page.getByRole('heading', {
        name:
          scenario === 'closed' ? 'درخواست راهنمایی شما بسته شده است' : title,
      }),
    ).toBeVisible()
    await page.getByRole('link', { name: 'مشاهده وضعیت' }).click()
    await expect(page.getByText(label, { exact: true })).toBeVisible()
  })
}

test('two recommendations remain ordered and link to fresh offers; status and Home show sent', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await preview(page, 'sent-two')
  await expect(page).toHaveURL(
    /\/doctors\/referral\/recommendations\?referral=/,
  )
  const recommendations = page.url()
  const offers = page.locator('.hf-recommendation-card')
  await expect(offers).toHaveCount(2)
  await expect(offers.nth(0)).toContainText('۱٬۲۵۰٬۰۰۰ تومان')
  await expect(offers.nth(1)).toContainText('۲٬۳۰۰٬۰۰۰ تومان')
  await expect(page.getByText('پیشنهادهای کارشناس هیل‌فیت')).toBeVisible()
  await verifyGeometry(page)
  await capture(page, '06-recommendations-390x844')
  await capture(page, '06B-recommendations-full-390', true)
  await page.setViewportSize({ width: 320, height: 844 })
  await verifyGeometry(page)
  await capture(page, '19-recommendations-320x844')
  await page.setViewportSize({ width: 390, height: 844 })
  await offers
    .nth(0)
    .getByRole('link', { name: 'جزئیات دوره تغذیه ۳۰ روزه' })
    .click()
  await expect(page).toHaveURL(new RegExp(packageOne + '$'))
  await expect(
    page.getByRole('link', { name: 'ادامهٔ ثبت سفارش' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(page).toHaveURL(recommendations)
  await expect(offers.first()).toBeVisible()
  await expect(offers).toHaveCount(2)
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await expect(page).toHaveURL(/\/doctors\/referral\/status\?referral=/)
  await expect(
    page.getByText('پیشنهاد ارسال شد', { exact: true }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'بازگشت به خانه' }).click()
  await page.getByRole('link', { name: 'مشاهده پیشنهادها' }).click()
  await expect(offers).toHaveCount(2)
})

test('one and empty recommendations render without duplicate or invented suggestions', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await preview(page, 'sent-one')
  await expect(page.locator('.hf-recommendation-card')).toHaveCount(1)
  await capture(page, '17-single-recommendation-390x844')
  await preview(page, 'sent-empty')
  await expect(page.getByText('پیشنهاد قابل نمایش در دسترس نیست')).toBeVisible()
  await expect(page.locator('.hf-recommendation-card')).toHaveCount(0)
})

test('a stale version shows current details and a stopped recommendation has no purchase link', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await preview(page, 'stale-recommendation')
  await expect(page.getByText(/نسخهٔ پکیج تغییر کرده است/)).toBeVisible()
  await page.getByRole('link', { name: 'جزئیات دوره تغذیه ۳۰ روزه' }).click()
  await expect(
    page.getByRole('link', { name: 'ادامهٔ ثبت سفارش' }),
  ).toHaveAttribute('href', packageOne + '/checkout?version=v2')
  await preview(page, 'invalid-recommendation')
  await expect(page.getByText('این پیشنهاد دیگر در دسترس نیست')).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'جزئیات دوره تغذیه ۳۰ روزه' }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('link', { name: 'جزئیات دوره تغذیه ۶۰ روزه' }),
  ).toBeVisible()
})

test('authoritative restrictions remove purchase actions even for a visible package', async ({
  page,
}) => {
  await registerFreeAccount(page)
  for (const [scenario, reason] of [
    ['full-package', 'ظرفیت پزشک تکمیل است.'],
    ['guardian-denied', 'شرایط سنی یا تأیید سرپرست'],
    ['same-area-denied', 'ادامهٔ خرید این پکیج با وضعیت فعلی'],
  ] as const) {
    await preview(page, scenario)
    await expect(
      page.getByText(reason, { exact: scenario === 'full-package' }),
    ).toBeVisible()
    await expect(page.locator('.hf-purchase-bar')).toHaveCount(0)
    await expect(page.locator('a[href*="/checkout"]')).toHaveCount(0)
    if (scenario === 'full-package')
      await capture(page, '14-unavailable-package-390x844')
  }
  await preview(page, 'stopped-package')
  await expect(
    page.getByText('این پکیج در حال حاضر در دسترس نیست'),
  ).toBeVisible()
  await expect(page.getByText('۱٬۲۵۰٬۰۰۰ تومان')).toHaveCount(0)
})

test('recoverable referral error preserves draft and retry can submit it', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await preview(page, 'submission-error')
  await page.getByRole('radio', { name: 'افزایش وزن' }).check()
  const conditions = page.getByLabel('شرایط خاص')
  await conditions.fill('متن آزمون')
  await page.getByRole('button', { name: 'ثبت درخواست راهنمایی' }).click()
  await expect(page).toHaveURL(new RegExp(referralForm + '$'))
  await expect(page.getByText('ثبت درخواست انجام نشد')).toBeVisible()
  await expect(conditions).toHaveValue('متن آزمون')
  await page.getByRole('button', { name: 'تلاش مجدد' }).scrollIntoViewIfNeeded()
  await capture(page, '15-referral-recoverable-error-390x844', false, false)
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(
    page.getByText('درخواست شما ثبت شد', { exact: true }),
  ).toBeVisible()
  await preview(page, 'referral-error')
  await expect(page.getByText('بارگذاری انجام نشد')).toBeVisible()
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(page.getByText('در بررسی', { exact: true })).toBeVisible()
})

test('uncertain referral can be reconciled without resubmitting', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await preview(page, 'submission-uncertain')
  await page.getByRole('radio', { name: 'کاهش وزن' }).check()
  await page.getByRole('button', { name: 'ثبت درخواست راهنمایی' }).click()
  await expect(page.getByText('نتیجهٔ ثبت درخواست هنوز مشخص نیست')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'ثبت درخواست راهنمایی' }),
  ).toHaveCount(0)
  await page
    .getByRole('button', { name: 'بررسی وضعیت ثبت' })
    .scrollIntoViewIfNeeded()
  await capture(page, '16-referral-uncertain-390x844', false, false)
  await page.getByRole('button', { name: 'بررسی وضعیت ثبت' }).click()
  await expect(
    page.getByText('درخواست شما ثبت شد', { exact: true }),
  ).toBeVisible()
})

test('catalog distinguishes network errors, retry, an empty directory and missing images', async ({
  page,
}) => {
  await preview(page, 'catalog-error')
  await expect(page.getByText('بارگذاری انجام نشد')).toBeVisible()
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(cards(page)).toHaveCount(3)
  await page.context().setOffline(true)
  await expect(page.getByText('اتصال اینترنت برقرار نیست')).toBeVisible()
  await page.context().setOffline(false)
  await expect(cards(page)).toHaveCount(3)
  await preview(page, 'empty-directory')
  await expect(
    page.getByText('هنوز پزشکی در فهرست منتشر نشده است'),
  ).toBeVisible()
  await preview(page, 'missing-image')
  await expect(
    page.getByRole('img', { name: 'تصویر دکتر مهسا رضایی در دسترس نیست' }),
  ).toBeVisible()
  await page.setViewportSize({ width: 320, height: 844 })
  await preview(page, 'long-labels')
  await expect(cards(page).first()).toContainText('آزمایشنمایشنامبلندفارسی')
  await verifyGeometry(page)
})
