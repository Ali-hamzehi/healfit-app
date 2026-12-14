import { expect, test } from '@playwright/test'
import { patientReference } from '../../src/utils/localization'
import { openReturningSession, requestCode, verifyCode } from './auth-helpers'
import {
  nav,
  packageOne,
  packageTwo,
  registerFreeAccount,
  verifyGeometry,
} from './stage-06-helpers'
import {
  beginConfirmation,
  checkout,
  confirmOrder,
  history,
  orderId,
  stage07Capture,
  toolsPath,
} from './stage-07-helpers'

test.use({ viewport: { width: 390, height: 844 } })

test('neutral review requires explicit confirmation and locks the base price without a payment destination', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await page.goto(history)
  await expect(page.getByText('هنوز سفارشی ثبت نکرده‌اید')).toBeVisible()
  await stage07Capture(page, '08-empty-order-history-390x844')

  await page.goto(packageOne)
  await page.getByRole('link', { name: 'ادامهٔ ثبت سفارش' }).click()
  await expect(
    page.getByRole('heading', { name: 'دوره تغذیه ۳۰ روزه' }),
  ).toBeVisible()
  await expect(page.getByText('دکتر مهسا رضایی')).toBeVisible()
  await expect(page.getByText('۲ نوبت اصلاح رژیم')).toBeVisible()
  await expect(page.getByText('۱٬۲۵۰٬۰۰۰ تومان').first()).toBeVisible()
  await stage07Capture(page, '01-order-review-390x844')
  const dialog = await beginConfirmation(page)
  await expect(dialog).toBeVisible()
  await stage07Capture(page, '02-order-confirmation-390x844')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(
    page.getByRole('button', { name: 'ادامه برای تأیید سفارش' }),
  ).toBeFocused()
  await beginConfirmation(page)
  await dialog
    .getByRole('button', { name: 'تأیید و ثبت سفارش', exact: true })
    .evaluate((button: HTMLButtonElement) => {
      button.click()
      button.click()
    })
  await expect(page.getByText('سفارش شما ثبت شد')).toBeVisible()
  const id = orderId(page)
  expect(id).toMatch(/^HF-/)
  await expect(page.getByText('روش پرداخت هنوز تعیین نشده است')).toBeVisible()
  await expect(
    page.getByText(/۱٬۲۵۰٬۰۳۷|شماره کارت|شماره شبا|تصویر رسید/),
  ).toHaveCount(0)
  await stage07Capture(page, '03-order-created-390x844')

  await page.getByRole('link', { name: 'سوابق سفارش‌ها' }).click()
  await page.getByRole('link', { name: 'جزئیات سفارش' }).click()
  await expect(page.getByText('روش پرداخت هنوز تعیین نشده است')).toBeVisible()
  expect(orderId(page)).toBe(id)
  await expect(page.getByText('سفارش شما ثبت شد')).toHaveCount(0)
  await stage07Capture(page, '04-awaiting-payment-method-390x844')
  await expect(page.getByText('۲ نوبت اصلاح رژیم')).toBeVisible()
  await stage07Capture(page, '06-order-details-full-390', true)
  await page.getByRole('link', { name: 'سوابق سفارش‌ها' }).click()
  await expect(page.getByRole('link', { name: 'جزئیات سفارش' })).toHaveCount(1)
  await expect(
    page.getByText(patientReference(id), { exact: true }),
  ).toBeVisible()
  await expect(page.getByText(id, { exact: true })).toHaveCount(0)
  await expect(
    nav(page).getByRole('link', { name: 'حساب من' }),
  ).toHaveAttribute('aria-current', 'page')
  await stage07Capture(page, '05-order-history-390x844')
})

test('re-opening checkout never duplicates the open order and Home preserves active care', async ({
  page,
}) => {
  await openReturningSession(page)
  await page.goto(checkout)
  const id = await confirmOrder(page)
  await page.goto(checkout)
  const dialog = await beginConfirmation(page)
  await dialog
    .getByRole('button', { name: 'تأیید و ثبت سفارش', exact: true })
    .click()
  await expect(
    page.getByText('از قبل یک سفارش برای این پکیج دارید'),
  ).toBeVisible()
  expect(orderId(page)).toBe(id)
  await page.goto('/')
  await expect(page.getByText('دکتر نیلوفر احمدی')).toBeVisible()
  await expect(page.getByRole('link', { name: 'مشاهده رژیم' })).toBeVisible()
  await expect(nav(page).getByRole('link', { name: 'مراقبت من' })).toBeVisible()
  await page.getByRole('link', { name: 'مشاهدهٔ سفارش' }).click()
  expect(orderId(page)).toBe(id)
  await page.getByRole('link', { name: 'درخواست لغو سفارش' }).click()
  await page.getByRole('button', { name: 'لغو سفارش', exact: true }).click()
  await page.getByRole('button', { name: 'تأیید لغو سفارش' }).click()
  await expect(page.getByText('سفارش لغو شده است')).toBeVisible()
  await page.goto('/')
  await expect(page.getByText('سفارش لغو شد')).toBeVisible()
  await expect(page.getByText('دکتر نیلوفر احمدی')).toBeVisible()
})

test('owned order survives reload but cannot be opened after switching accounts', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await page.goto(checkout)
  const id = await confirmOrder(page)
  const details = history + '/details?order=' + id
  await page.goto(details)
  await expect(
    page.getByText(patientReference(id), { exact: true }),
  ).toBeVisible()
  await page.goto('/account')
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await page.getByRole('button', { name: 'تأیید خروج' }).click()
  await expect(page).toHaveURL(/\/auth$/)
  await page.goto(details)
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL((url) => url.pathname + url.search === details)
  await expect(
    page.getByRole('heading', { name: 'این سفارش در دسترس نیست' }),
  ).toBeVisible()
  await expect(
    page.getByText(patientReference(id), { exact: true }),
  ).toHaveCount(0)
  await page.goto(history)
  await expect(page.getByText('هنوز سفارشی ثبت نکرده‌اید')).toBeVisible()
})

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test(
    'order pages fit and remain operable at ' + width + ' pixels',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await openReturningSession(page)
      await page.goto(checkout)
      await expect(
        page.getByRole('button', { name: 'ادامه برای تأیید سفارش' }),
      ).toBeVisible()
      await verifyGeometry(page)
      if (width === 320 || width === 1280)
        await stage07Capture(page, '09-review-' + width + 'x844')
      const firstOrder = await confirmOrder(page)
      await verifyGeometry(page)
      if (width === 1280) {
        await page.goto(packageTwo + '/checkout?version=v1')
        const secondOrder = await confirmOrder(page)
        expect(secondOrder).not.toBe(firstOrder)
      }
      await page.getByRole('link', { name: 'سوابق سفارش‌ها' }).click()
      await expect(
        page.getByRole('link', { name: 'جزئیات سفارش' }),
      ).toHaveCount(width === 1280 ? 2 : 1)
      await verifyGeometry(page)
      if (width === 1280)
        await stage07Capture(page, '10-order-history-1280x844')
    },
  )
}

test('build excludes payment simulation controls and protected orders require login', async ({
  page,
}) => {
  await page.goto(history)
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/account\/orders$/)
  await expect(page.getByText('هنوز سفارشی ثبت نکرده‌اید')).toBeVisible()
  await expect(page.locator('a[href*="__order-scenarios"]')).toHaveCount(0)
  await page.goto(toolsPath)
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'اعمال نتیجهٔ شبیه‌سازی' }),
  ).toHaveCount(0)
})
