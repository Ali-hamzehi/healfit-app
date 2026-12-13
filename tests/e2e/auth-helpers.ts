import { expect, type Page } from '@playwright/test'

export async function requestCode(page: Page, phone: string) {
  await page.getByLabel('شماره موبایل', { exact: true }).fill(phone)
  await page.getByRole('button', { name: 'دریافت کد تأیید' }).click()
  await expect(page).toHaveURL(/\/auth\/verify$/)
}

export async function verifyCode(page: Page, code = '246810') {
  await page.getByRole('textbox', { name: 'کد تأیید شش‌رقمی' }).fill(code)
  await page.getByRole('button', { name: 'تأیید و ادامه' }).click()
}

export async function openReturningSession(page: Page) {
  await page.goto('/auth')
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/$/)
}
