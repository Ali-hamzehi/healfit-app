import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import type { JourneyEvent } from '../../src/app/development/patient-journey'
import { nav, registerFreeAccount } from './stage-06-helpers'
import { confirmOrder } from './stage-07-helpers'

test.use({ viewport: { width: 390, height: 844 }, actionTimeout: 8000 })

async function staff(page: Page, message: JourneyEvent) {
  return page.evaluate((message) => {
    let result: unknown
    window.dispatchEvent(
      new CustomEvent('healfit:stage14-journey', {
        detail: { message, respond: (value: unknown) => (result = value) },
      }),
    )
    return result
  }, message)
}

async function capture(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: 'test-results/stage-14/' + name + '.png',
    animations: 'disabled',
  })
}

test('one patient completes onboarding, treatment, revision, renewal, expiry and logout', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const action = (name: string) =>
    page.getByRole('button', { name, exact: true })
  const link = (name: string | RegExp) => page.getByRole('link', { name })
  const open = async (path: string) =>
    expect(await staff(page, { kind: 'open', path })).toBe(true)
  const advance = async (at: string) =>
    expect(await staff(page, { kind: 'advance', at: Date.parse(at) })).toBe(
      true,
    )

  await registerFreeAccount(page)
  await link('مشاهده پزشکان').click()
  await expect(page).toHaveURL(/\/doctors$/)
  await page.locator('a[href="/doctors/demo-doctor-01"]').first().click()
  await expect(
    page.getByText('دکتر مهسا رضایی', { exact: true }).first(),
  ).toBeVisible()
  await page.locator('a[href$="/packages/demo-package-mahsa-01"]').click()
  await page.locator('a[href*="/checkout?version=v1"]').click()
  await expect(page.getByText('۱٬۲۵۰٬۰۰۰ تومان').first()).toBeVisible()
  const order = await confirmOrder(page)
  const period = 'sub-' + order
  await expect(page.getByText('روش پرداخت هنوز تعیین نشده است')).toBeVisible()
  expect(await staff(page, { kind: 'confirm', order })).toBe('applied')
  expect(await staff(page, { kind: 'confirm', order })).toBe('unchanged')
  expect(await staff(page, { kind: 'publish', period })).toBe(false)

  await open('/')
  await expect(
    page.getByRole('heading', { name: 'برای شروع، پرونده را کامل کنید' }),
  ).toBeVisible()
  await link('ادامه تکمیل پرونده').click()
  await expect(page).toHaveURL(/\/medical-consent/)
  await expect(page.getByRole('checkbox')).not.toBeChecked()
  await page.getByRole('checkbox').check()
  await action('پذیرش و ادامه').click()
  await expect(
    page.getByRole('heading', { name: 'پرونده پزشکی من', exact: true }),
  ).toBeVisible()
  await link('ادامه تکمیل پرونده').click()
  await expect(page.getByText('مرحله ۱ از ۴', { exact: true })).toBeVisible()
  await page.getByRole('textbox', { name: 'قد شما', exact: true }).fill('۱۶۸')
  await page.getByRole('textbox', { name: 'وزن شما', exact: true }).fill('۷۲')
  await page.getByRole('textbox', { name: 'تاریخ تولد' }).fill('۱۳۷۵/۰۸/۲۱')
  await page.getByRole('radio', { name: 'زن', exact: true }).check()
  await action('مرحله بعدی').click()
  await page
    .getByRole('textbox', { name: 'توضیح سوابق سلامت' })
    .fill('پاسخ ساختگی آزمون')
  await action('مرحله بعدی').click()
  await page
    .getByRole('textbox', { name: 'اطلاعات داروهای مصرفی' })
    .fill('پاسخ ساختگی آزمون')
  await action('مرحله بعدی').click()
  await page
    .getByRole('textbox', { name: 'هدف از دریافت خدمات' })
    .fill('نمونهٔ آزمون')
  await page
    .getByRole('textbox', { name: 'توضیح الگوی خواب' })
    .fill('نمونهٔ آزمون')
  await action('افزودن مدرک').click()
  const file = page.getByLabel('انتخاب فایل')
  await file.setInputFiles({
    name: 'invalid.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('synthetic invalid file'),
  })
  await expect(
    page.getByText('فرمت فایل مجاز نیست.', { exact: true }),
  ).toBeVisible()
  await expect(action('ثبت مدرک')).toBeDisabled()
  await file.setInputFiles({
    name: 'synthetic-stage14.pdf',
    mimeType: 'application/pdf',
    buffer: await readFile('src/mocks/nutrition-assets/sample-plan.pdf'),
  })
  await action('ثبت مدرک').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByText('مدرک ثبت شد.')).toBeVisible()
  await expect(page.locator('.hf-med-save-status')).toContainText('ذخیره شد')
  await action('ارسال پرونده برای بررسی').click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ارسال برای بررسی', exact: true })
    .click()
  await expect(
    page.getByRole('heading', { name: 'پرونده پزشکی شما ارسال شد.' }),
  ).toBeVisible()
  await advance('2026-12-21T09:00:00Z')
  expect(await staff(page, { kind: 'approve', period })).toBe(true)
  await nav(page).getByRole('link', { name: 'خانه' }).click()
  await expect(
    page.getByRole('heading', { name: 'پزشک در حال آماده‌سازی برنامه شماست' }),
  ).toBeVisible()
  await advance('2026-12-21T10:00:00Z')
  expect(await staff(page, { kind: 'publish', period })).toBe(true)
  await nav(page).getByRole('link', { name: 'مراقبت من' }).click()
  await expect(
    page.getByText('دکتر مهسا رضایی', { exact: true }).first(),
  ).toBeVisible()
  await nav(page).getByRole('link', { name: 'خانه' }).click()
  await expect(
    page.getByText('دکتر مهسا رضایی', { exact: true }).first(),
  ).toBeVisible()
  await open('/care/nutrition-plan?subscription=' + period)
  const balances = page.locator('.hf-nut-balances')
  await expect(balances).toContainText('۲ از ۲ باقی‌مانده')
  await link(/مشاهده.*برنامه|مشاهده.*نسخه/)
    .first()
    .click()
  const canvas = page.locator('canvas.hf-nut-pdf-page:visible')
  await expect(canvas).toBeVisible()
  await expect(page.locator('.hf-nut-pagination')).toContainText('صفحهٔ ۱ از ۳')
  await action('صفحهٔ بعد').click()
  await expect(page.locator('.hf-nut-pagination')).toContainText('صفحهٔ ۲ از ۳')
  await capture(page, '10-integrated-pdf-390')
  await action('بازگشت').click()
  await expect(balances).toContainText('۲ از ۲ باقی‌مانده')
  await link(/درخواست اصلاح/).click()
  await page.getByRole('radio', { name: 'سفر', exact: true }).check()
  await page
    .getByRole('textbox', { name: /توضیحات شما/ })
    .fill('درخواست اصلاح ساختگی برای آزمون.')
  await action('ثبت درخواست اصلاح').click()
  await expect(
    page.getByRole('heading', { name: 'درخواست اصلاح رژیم شما ثبت شد.' }),
  ).toBeVisible()
  await expect(page.locator('.hf-nut-result-balance')).toContainText(
    '۲ از ۲ باقی‌مانده',
  )
  const request = new URL(page.url()).pathname.split('/').at(-1)!
  await advance('2026-12-21T11:00:00Z')
  expect(
    await staff(page, { kind: 'publish', period, revision: request }),
  ).toBe(true)
  expect(
    await staff(page, { kind: 'publish', period, revision: request }),
  ).toBe(false)
  await action('بازگشت').click()
  await expect(balances).toContainText('۱ از ۲ باقی‌مانده')
  await expect(page.locator('.hf-nut-current')).toContainText('نسخهٔ ۲')

  await nav(page).getByRole('link', { name: 'پیام‌ها', exact: true }).click()
  await link('ادامه گفتگو — گفتگوی درمانی').click()
  const composer = page.getByRole('textbox', { name: 'پیام خود را بنویسید…' })
  await composer.fill('پیام ساختگی مرحلهٔ ۱۴')
  await action('ارسال پیام').click()
  await expect(
    page
      .getByRole('region', { name: 'تاریخچهٔ پیام‌ها' })
      .getByText('پیام ساختگی مرحلهٔ ۱۴', { exact: true }),
  ).toBeVisible()
  await expect(page.getByText('ارسال‌شده', { exact: true })).toBeVisible()
  await page.setViewportSize({ width: 390, height: 430 })
  await composer.focus()
  await expect(composer).toBeInViewport()
  await capture(page, '11-short-clinical-thread-390x430')
  await page.setViewportSize({ width: 390, height: 844 })
  await advance('2026-12-21T12:00:00Z')
  await staff(page, { kind: 'reply', period })
  await expect(
    page.getByText('پاسخ ساختگی تیم درمان برای مرور نمونه.'),
  ).toBeVisible()
  await action('بازگشت').click()
  await link(/اعلان‌ها/).click()
  await expect(
    page.getByText('پیام جدید از تیم درمان', { exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: /پیام جدید از تیم درمان/ }).click()
  await expect(page).toHaveURL(/\/messages\/care/)
  await expect(
    page.getByText('پاسخ ساختگی تیم درمان برای مرور نمونه.'),
  ).toBeVisible()

  await open('/care')
  await link(/تمدید دوره/).click()
  await link('بررسی سفارش دورهٔ بعد').click()
  const renewal = await confirmOrder(page)
  expect(renewal).not.toBe(order)
  expect(await staff(page, { kind: 'confirm', order: renewal })).toBe('applied')
  await open('/care')
  await expect(page.getByText('اشتراک فعال', { exact: true })).toBeVisible()
  await link(/مشاهدهٔ دورهٔ بعد/).click()
  await expect(
    page.getByRole('heading', { name: 'دوره فعلی', exact: true }),
  ).toBeVisible()
  await expect(
    page.locator('time[datetime="2027-01-20T10:00:00.000Z"]').first(),
  ).toBeVisible()
  await advance('2027-01-20T10:00:00Z')
  await open('/care/periods/' + period)
  await expect(
    page.getByRole('heading', { name: 'دوره شما به پایان رسیده است' }),
  ).toBeVisible()
  await open('/messages/care?subscription=' + period)
  await expect(composer).toHaveCount(0)
  await expect(
    page.getByText('ارسال پیام جدید در این گفتگو امکان‌پذیر نیست.'),
  ).toBeVisible()
  await expect(
    page.getByText('پیام ساختگی مرحلهٔ ۱۴', { exact: true }),
  ).toBeVisible()
  await open(
    '/care/nutrition-plan/view/' + period + '-plan-v2?subscription=' + period,
  )
  await expect(canvas).toBeVisible()
  await open('/messages/support')
  await expect(
    page.getByRole('heading', { name: 'پشتیبانی هیلفیت', exact: true }),
  ).toBeVisible()

  await nav(page).getByRole('link', { name: 'حساب من' }).click()
  await action('خروج از حساب').click()
  await action('تأیید خروج').click()
  await expect(page).toHaveURL(/\/auth$/)
  expect(await staff(page, { kind: 'approve', period })).toBeUndefined()
  await page.goto('/messages/care?subscription=' + period)
  await expect(page).toHaveURL(/\/auth$/)
  await expect(composer).toHaveCount(0)
  await expect(
    page.getByText('پیام ساختگی مرحلهٔ ۱۴', { exact: true }),
  ).toHaveCount(0)
})
