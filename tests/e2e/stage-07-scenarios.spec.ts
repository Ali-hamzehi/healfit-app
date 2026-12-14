import { expect, test, type Page } from '@playwright/test'
import { patientReference } from '../../src/utils/localization'
import { registerFreeAccount } from './stage-06-helpers'
import {
  beginConfirmation,
  checkout,
  confirmOrder,
  history,
  stage07Capture,
  toolsPath,
} from './stage-07-helpers'

test.use({ viewport: { width: 390, height: 844 } })

async function simulate(page: Page, id: string, result: string) {
  await page.goto(toolsPath)
  await page.getByLabel('سفارش نمونه').selectOption(id)
  await page.getByLabel('نتیجهٔ شبیه‌سازی').selectOption(result)
  await page.getByRole('button', { name: 'اعمال نتیجهٔ شبیه‌سازی' }).click()
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === history + '/details' &&
      url.searchParams.get('order') === id,
  )
}

async function scenarioCheckout(page: Page, scenario: string) {
  await page.goto(toolsPath)
  await page.getByLabel('سناریوی ثبت سفارش').selectOption(scenario)
  await page.getByRole('button', { name: 'باز کردن تأیید سفارش نمونه' }).click()
  await expect(
    page.getByRole('button', { name: 'ادامه برای تأیید سفارش' }),
  ).toBeVisible()
}

test('pending and confirmed outcomes appear in details and Home without representing treatment start', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await page.goto(checkout)
  const id = await confirmOrder(page)
  await simulate(page, id, 'pending')
  await expect(
    page.getByText('وضعیت این تلاش در نمونه شبیه‌سازی شده است.'),
  ).toBeVisible()
  await page.goto('/')
  await expect(
    page.getByText('پرداخت در انتظار نتیجه', { exact: true }),
  ).toBeVisible()
  await simulate(page, id, 'confirmed')
  await expect(
    page.getByText('اشتراک خریداری‌شده در انتظار پیش‌نیازهای شروع دوره است.'),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'درخواست لغو سفارش' }),
  ).toHaveCount(0)
  await stage07Capture(page, '07-confirmed-payment-390x844')
  await simulate(page, id, 'confirmed')
  await expect(
    page.getByText('اشتراک خریداری‌شده در انتظار پیش‌نیازهای شروع دوره است.'),
  ).toBeVisible()
  await page.goto('/')
  await expect(page.getByText('پرداخت تأیید شد', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'مشاهدهٔ سفارش' }).click()
  await expect(
    page.getByText(patientReference(id), { exact: true }),
  ).toBeVisible()
})

test('unsuccessful and authoritative expired outcomes are displayed separately', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await page.goto(checkout)
  const id = await confirmOrder(page)
  await simulate(page, id, 'unsuccessful')
  await expect(
    page.getByText('این نتیجه در نمونه شبیه‌سازی شده است.', { exact: false }),
  ).toBeVisible()
  await expect(page.getByText(/اشتراک خریداری‌شده/)).toHaveCount(0)
  await stage07Capture(page, '11-unsuccessful-payment-390x844')
  await page.goto('/')
  await expect(
    page.getByText('پرداخت ناموفق بود', { exact: true }),
  ).toBeVisible()
  await simulate(page, id, 'expired')
  await expect(
    page.getByText('سفارش منقضی شد', { exact: true }).first(),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'درخواست لغو سفارش' }),
  ).toHaveCount(0)
})

test('recovers ambiguous creation and retains one owned order', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await scenarioCheckout(page, 'creation-failed')
  let confirmation = await beginConfirmation(page)
  await confirmation.getByRole('button', { name: 'تأیید و ثبت سفارش' }).click()
  await expect(page.getByText('ثبت سفارش انجام نشد')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'ادامه برای تأیید سفارش' }),
  ).toBeEnabled()
  await scenarioCheckout(page, 'creation-uncertain')
  confirmation = await beginConfirmation(page)
  await confirmation.getByRole('button', { name: 'تأیید و ثبت سفارش' }).click()
  await expect(page.getByText('نتیجهٔ ثبت سفارش هنوز مشخص نیست')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'ادامه برای تأیید سفارش' }),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'بررسی نتیجهٔ ثبت' }).click()
  await expect(page.getByText('سفارش شما ثبت شد')).toBeVisible()
  await page.goto(history)
  await expect(page.getByRole('link', { name: 'جزئیات سفارش' })).toHaveCount(1)
})

test('eligible queued renewal is visible in review and after simulated confirmation', async ({
  page,
}) => {
  await registerFreeAccount(page)
  await scenarioCheckout(page, 'queued')
  await expect(
    page.getByText('این پکیج برای دورهٔ بعد در صف قرار می‌گیرد.'),
  ).toBeVisible()
  const id = await confirmOrder(page)
  await simulate(page, id, 'confirmed')
  await expect(
    page.getByText('دورهٔ خریداری‌شده در صف دورهٔ بعد است.'),
  ).toBeVisible()
})
