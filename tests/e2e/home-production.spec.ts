import { expect, test } from '@playwright/test'
import { openReturningSession, requestCode, verifyCode } from './auth-helpers'

test('production uses the authenticated Home even with override-like query parameters', async ({
  page,
}) => {
  await openReturningSession(page)
  await page.goto('/?homeScenario=expired&condition=forbidden')
  await expect(page.getByRole('link', { name: 'مشاهده رژیم' })).toBeVisible()
  await expect(page.locator('a[href*="__home-scenarios"]')).toHaveCount(0)
  await page.goto('/__home-scenarios')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'وضعیت خانه' })).toHaveCount(
    0,
  )
})

test('logout and new onboarding isolate Home data across accounts at narrow width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await openReturningSession(page)
  await expect(page.getByText('دکتر نیلوفر احمدی')).toBeVisible()
  await page.getByRole('link', { name: 'حساب من', exact: true }).click()
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await page.getByRole('button', { name: 'تأیید خروج' }).click()
  await expect(page).toHaveURL(/\/auth$/)
  await expect(page.getByText('دکتر نیلوفر احمدی')).toHaveCount(0)
  await page.goto('/')
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09120000000')
  await verifyCode(page)
  const name = 'آواگلنازآذرنوشپریساافروزسارایاسمن'
  await page.getByRole('textbox', { name: 'نام', exact: true }).fill(name)
  await page.getByRole('radio', { name: 'کاهش وزن', exact: true }).check()
  await page.getByRole('button', { name: 'ذخیره و ادامه' }).click()
  await page.getByRole('checkbox', { name: /قوانین استفاده/ }).check()
  await page.getByRole('checkbox', { name: /سیاست حریم خصوصی/ }).check()
  await page.getByRole('button', { name: 'تکمیل ثبت‌نام' }).click()
  await expect(
    page.getByRole('heading', { name: 'سلام، ' + name }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'به هیل‌فیت خوش آمدید' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'پزشکان و پکیج‌ها' }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'مشاهده رژیم' })).toHaveCount(0)
  await expect(page.getByText('دکتر نیلوفر احمدی')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  )
})
