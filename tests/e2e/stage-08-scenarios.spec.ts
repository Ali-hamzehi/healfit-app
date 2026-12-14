import { expect, test, type Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'
import { nav, verifyGeometry } from './stage-06-helpers'
import { confirmOrder, orderId, toolsPath } from './stage-07-helpers'

const scenarioPath = '/__subscription-scenarios'
const subscriptionsPath = '/account/subscriptions'

test.use({ viewport: { width: 390, height: 844 } })

async function preview(page: Page, scenario: string) {
  await page.goto(scenarioPath)
  await page.getByLabel('سناریوی اشتراک').selectOption(scenario)
  await page.getByRole('button', { name: 'مشاهدهٔ سناریو' }).click()
  await expect(page.locator('main .hf-care')).toBeVisible()
}

async function capture(page: Page, name: string, fullPage = false) {
  await page.mouse.move(0, 0)
  await page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo(0, 0)
  })
  await page.screenshot({
    path: 'test-results/stage-08/' + name + '.png',
    fullPage,
    animations: 'disabled',
    style: fullPage
      ? '.hf-bottom-nav { position: static; inline-size: calc(100% - 2 * var(--nav-edge-inset)); } .hf-app-shell[data-has-nav] .hf-app-main { padding-block-end: 1rem; }'
      : undefined,
  })
}

test('08A presents elapsed time and remaining rights from the same subscription as Home', async ({
  page,
}) => {
  await openReturningSession(page)
  await preview(page, 'active')
  const progress = page.getByRole('progressbar', { name: 'زمان سپری‌شده' })
  await expect(progress).toHaveAttribute('aria-valuenow', '12')
  await expect(progress).toHaveAttribute('aria-valuemax', '30')
  await expect(progress).toContainText('۴۰٪')
  await expect(page.getByText('۱۲ روز از ۳۰ روز سپری شده')).toBeVisible()
  await expect(page.getByText('۱۸ روز', { exact: true })).toBeVisible()
  await expect(page.getByText('۰ از ۱ باقی‌مانده')).toBeVisible()
  await expect(page.getByText('۱ از ۲ باقی‌مانده')).toBeVisible()
  await expect(
    nav(page).getByRole('link', { name: 'مراقبت من' }),
  ).toHaveAttribute('aria-current', 'page')
  await capture(page, '08A-active-390x844')
  await capture(page, '08A-active-full-390', true)
  await page.getByRole('link', { name: /برنامه غذایی من/ }).click()
  await expect(page).toHaveURL(
    /nutrition-plan\?subscription=demo-sub-mahsa-current-01$/,
  )
  await page.goBack()
  await expect(page.getByText('۰ از ۱ باقی‌مانده')).toBeVisible()
  await nav(page).getByRole('link', { name: 'خانه' }).click()
  await expect(page.getByText('دکتر مهسا رضایی')).toBeVisible()
  await expect(page.getByRole('link', { name: 'مشاهده رژیم' })).toHaveAttribute(
    'href',
    /demo-sub-mahsa-current-01/,
  )
})

test('08B distinguishes applicable auto-start dates from waiting for a first plan', async ({
  page,
}) => {
  await openReturningSession(page)
  await preview(page, 'awaiting-record')
  await expect(page.getByText('در انتظار شروع', { exact: true })).toBeVisible()
  await expect(page.getByText('شروع خودکار در صورت تداوم نقص')).toBeVisible()
  await expect(page.getByText('۴ دی ۱۴۰۵')).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(page.getByText('آخرین روز دوره')).toHaveCount(0)
  await capture(page, '08B-awaiting-start-390x844')
  await capture(page, '08B-awaiting-start-full-390', true)
  await page.getByRole('link', { name: 'تکمیل پرونده پزشکی' }).click()
  await expect(page).toHaveURL(
    /medical-consent\?subscription=demo-sub-mahsa-current-01$/,
  )
  await expect(
    page.getByRole('heading', { name: 'رضایت خدمات پزشکی', level: 1 }),
  ).toBeVisible()
  await preview(page, 'awaiting-plan')
  await expect(
    page.getByText('هنوز اولین برنامه غذایی منتشر نشده است.'),
  ).toBeVisible()
  await expect(page.getByText('شروع خودکار در صورت تداوم نقص')).toHaveCount(0)
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await preview(page, 'auto-start')
  await expect(page.getByText('اشتراک فعال', { exact: true })).toBeVisible()
  await expect(page.getByText('۱ از ۱ باقی‌مانده')).toBeVisible()
})

test('08C shows separately scheduled periods and no duplicate renewal purchase', async ({
  page,
}) => {
  await openReturningSession(page)
  await preview(page, 'queued')
  await expect(page.getByRole('heading', { name: 'دوره فعلی' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'دوره بعدی' })).toBeVisible()
  await expect(page.getByText('۲۱ دی ۱۴۰۵')).toBeVisible()
  await expect(page.getByText('۲۰ بهمن ۱۴۰۵')).toBeVisible()
  await expect(page.getByText('پس از شروع دوره', { exact: true })).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'بررسی سفارش دورهٔ بعد' }),
  ).toHaveCount(0)
  await capture(page, '08C-queued-390x844')
  await capture(page, '08C-queued-full-390', true)
})

test('08D keeps eligible history readable and patient messaging closed', async ({
  page,
}) => {
  await openReturningSession(page)
  await preview(page, 'expired')
  await expect(
    page.getByRole('heading', {
      name: 'دوره شما به پایان رسیده است',
      level: 1,
    }),
  ).toBeVisible()
  await expect(page.getByText(/۷۲ ساعت/)).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(
    nav(page).getByRole('link', { name: 'پزشکان و پکیج‌ها' }),
  ).toBeVisible()
  await capture(page, '08D-expired-390x844')
  await capture(page, '08D-expired-full-390', true)
  await page.getByRole('link', { name: 'گفتگوهای قبلی' }).click()
  await expect(
    page.getByText('ارسال پیام جدید در این گفتگو امکان‌پذیر نیست.'),
  ).toBeVisible()
  await expect(
    page.getByRole('region', { name: 'تاریخچهٔ پیام‌ها' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: /ارسال/ })).toHaveCount(0)
  await page.goBack()
  await page.getByRole('link', { name: 'برنامه‌های غذایی قبلی' }).click()
  await expect(page.getByText('دسترسی به برنامه‌های قبلی')).toBeVisible()
})

test('08E lists current, queued and past by owned ID and retries an interrupted load', async ({
  page,
}) => {
  await openReturningSession(page)
  await preview(page, 'history')
  const details = page.getByRole('link', { name: /مشاهده جزئیات دوره/ })
  await expect(details).toHaveCount(3)
  await expect(
    page.getByText('دوره تغذیه ۶۰ روزه', { exact: true }),
  ).toBeVisible()
  await expect(page.getByText(/تومان|روش پرداخت/)).toHaveCount(0)
  await capture(page, '08E-history-390x844')
  await capture(page, '08E-history-full-390', true)
  await details.last().click()
  await expect(page).toHaveURL(/\/care\/periods\/demo-sub-mahsa-past-01$/)
  await expect(
    page.getByRole('heading', {
      name: 'دوره شما به پایان رسیده است',
      level: 1,
    }),
  ).toBeVisible()
  await page.getByText('شرایط خرید این دوره', { exact: true }).click()
  await expect(page.getByText(/۲٬۳۰۰٬۰۰۰ تومان/)).toBeVisible()
  await page.getByRole('button', { name: 'بازگشت', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(subscriptionsPath + '$'))
  await preview(page, 'error')
  await expect(
    page.getByRole('heading', { name: 'دریافت اطلاعات اشتراک انجام نشد' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'تلاش مجدد' }).click()
  await expect(details).toHaveCount(1)
})

test('captures the near-expiry, suspended, empty and exhausted variants', async ({
  page,
}) => {
  await openReturningSession(page)
  const variants = [
    ['near-expiry', 'نزدیک به پایان'],
    ['suspended', 'تعلیق‌شده'],
    ['empty', 'هنوز سابقهٔ اشتراکی ندارید'],
    ['exhausted', '۰ از ۲ باقی‌مانده'],
    ['missing', 'مانده در دسترس نیست'],
    ['cancelled', 'لغوشده'],
  ] as const
  for (const [scenario, copy] of variants) {
    await preview(page, scenario)
    await expect(page.getByText(copy, { exact: true }).first()).toBeVisible()
    if (scenario !== 'missing' && scenario !== 'cancelled')
      await capture(page, scenario + '-390x844')
    if (scenario === 'suspended')
      await expect(
        page.getByRole('link', { name: 'برنامه‌های غذایی قبلی' }),
      ).toBeVisible()
  }
})

test('explicit renewal uses order review, preserves active care and shows a paid queued period', async ({
  page,
}) => {
  await openReturningSession(page)
  await preview(page, 'active')
  await expect(page.getByText('۱ از ۲ باقی‌مانده')).toBeVisible()
  await page.getByRole('link', { name: /تمدید دوره/ }).click()
  await expect(page.getByText('۱٬۲۵۰٬۰۰۰ تومان', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: /دوره تغذیه ۶۰ روزه/ }).click()
  await expect(page).toHaveURL(
    /demo-package-mahsa-02\/checkout\?version=v1&renewal=demo-sub-mahsa-current-01$/,
  )
  await expect(
    page.getByRole('button', { name: 'ادامه برای تأیید سفارش' }),
  ).toBeVisible()
  await page.goBack()
  await page.getByRole('link', { name: 'بررسی سفارش دورهٔ بعد' }).click()
  await expect(page).toHaveURL(
    /checkout\?version=v1&renewal=demo-sub-mahsa-current-01$/,
  )
  await expect(
    page.getByText('این پکیج برای دورهٔ بعد در صف قرار می‌گیرد.'),
  ).toBeVisible()
  const id = await confirmOrder(page)
  await expect(page.getByText('روش پرداخت هنوز تعیین نشده است')).toBeVisible()
  await page.goBack()
  await page.goBack()
  await nav(page).getByRole('link', { name: 'خانه' }).click()
  await expect(page.getByText('دکتر مهسا رضایی')).toBeVisible()
  await expect(page.getByText('آخرین سفارش')).toBeVisible()
  await page.goBack()
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(scenarioPath + '$'))
  await page.getByRole('link', { name: 'شبیه‌سازی پرداخت سفارش' }).click()
  await expect(page).toHaveURL(new RegExp(toolsPath + '$'))
  await page.getByLabel('سفارش نمونه').selectOption(id)
  await page.getByRole('button', { name: 'اعمال نتیجهٔ شبیه‌سازی' }).click()
  await expect(
    page.getByText('دورهٔ خریداری‌شده در صف دورهٔ بعد است.'),
  ).toBeVisible()
  expect(orderId(page)).toBe(id)
  await page.getByRole('link', { name: 'مشاهدهٔ اشتراک خریداری‌شده' }).click()
  await expect(page.getByText('۲۱ دی ۱۴۰۵')).toBeVisible()
  await expect(page.getByText('دوره فعلی', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'مشاهده سوابق', exact: true }).click()
  await expect(
    page.getByRole('link', { name: /مشاهده جزئیات دوره/ }),
  ).toHaveCount(2)
})

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test(`all Group 08 compositions fit ${width}px and keep 44px targets`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    await openReturningSession(page)
    for (const scenario of [
      'active',
      'awaiting-record',
      'queued',
      'expired',
      'history',
    ]) {
      await preview(page, scenario)
      await expect(page.locator('.hf-care-identity h2').first()).toBeVisible()
      await verifyGeometry(page)
      if (scenario === 'active' && (width === 320 || width === 1280))
        await capture(page, '08A-active-' + width + 'x844')
      if (scenario === 'history' && width === 1280)
        await capture(page, '08E-history-1280x844')
    }
  })
}
