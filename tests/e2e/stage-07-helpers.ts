import { expect, type Page } from '@playwright/test'
import { packageOne } from './stage-06-helpers'

export const checkout = packageOne + '/checkout?version=v1'
export const history = '/account/orders'
export const toolsPath = '/__order-scenarios'
export const orderId = (page: Page) =>
  new URL(page.url()).searchParams.get('order') ?? ''

export async function beginConfirmation(page: Page) {
  await page.getByRole('button', { name: 'ادامه برای تأیید سفارش' }).click()
  return page.getByRole('dialog', { name: 'تأیید ثبت سفارش' })
}

export async function confirmOrder(page: Page) {
  const confirm = await beginConfirmation(page)
  await confirm
    .getByRole('button', { name: 'تأیید و ثبت سفارش', exact: true })
    .click()
  await expect(page).toHaveURL(/\/account\/orders\/details\?order=HF-/)
  await expect(page.getByText('سفارش شما ثبت شد')).toBeVisible()
  return orderId(page)
}

export async function stage07Capture(
  page: Page,
  filename: string,
  fullPage = false,
) {
  await page.mouse.move(0, 0)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: 'test-results/stage-07/' + filename + '.png',
    fullPage,
    animations: 'disabled',
    style: fullPage
      ? '.hf-bottom-nav { position: static; } .hf-app-shell[data-has-nav] .hf-app-main { padding-block-end: 1rem; }'
      : undefined,
  })
}
