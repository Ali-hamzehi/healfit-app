import { readFile, readdir } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { openReturningSession, requestCode, verifyCode } from './auth-helpers'

test('requires authentication and never displays another account’s notice or profile', async ({
  page,
}) => {
  await page.goto('/notifications')
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/notifications$/)
  await expect(page.getByText('۳ اعلان جدید')).toBeVisible()
  await page.getByRole('link', { name: 'حساب من', exact: true }).click()
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await page.getByRole('button', { name: 'تأیید خروج' }).click()
  await expect(page).toHaveURL(/\/auth$/)
  await expect(page.getByText('سارا احمدی', { exact: true })).toHaveCount(0)
  await requestCode(page, '09120000000')
  await verifyCode(page)
  await page.getByRole('textbox', { name: 'نام', exact: true }).fill('آوا')
  await page.getByRole('radio', { name: 'کاهش وزن', exact: true }).check()
  await page.getByRole('button', { name: 'ذخیره و ادامه' }).click()
  await page.getByRole('checkbox', { name: /قوانین استفاده/ }).check()
  await page.getByRole('checkbox', { name: /سیاست حریم خصوصی/ }).check()
  await page.getByRole('button', { name: 'تکمیل ثبت‌نام' }).click()
  await page.getByRole('link', { name: 'اعلان‌ها', exact: true }).click()
  await expect(page.getByText('هنوز اعلانی ندارید')).toBeVisible()
  await expect(page.locator('.hf-notification-badge')).toHaveCount(0)
})

test('excludes Stage 12 scenario controls and seed markers from production', async ({
  page,
}) => {
  await openReturningSession(page)
  await page.goto('/__account-notification-scenarios')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  await expect(page.getByLabel('سناریوی حساب و اعلان')).toHaveCount(0)
  const assets = (await readdir('dist/assets')).filter((file) =>
    file.endsWith('.js'),
  )
  const sources = await Promise.all(
    assets.map((file) => readFile('dist/assets/' + file, 'utf8')),
  )
  for (const marker of [
    '__account-notification-scenarios',
    'stage12-incoming-repeat',
    'scenario-stage12-foreign-order',
    'سناریوهای توسعهٔ حساب و مرکز اعلان',
  ])
    expect(sources.some((source) => source.includes(marker))).toBe(false)
})
