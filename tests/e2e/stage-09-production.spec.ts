import { readFile, readdir } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { openReturningSession, requestCode, verifyCode } from './auth-helpers'
import { registerFreeAccount } from './stage-06-helpers'

test('protects the owned medical routes through login and rejects another account', async ({
  page,
  browser,
}) => {
  await page.goto('/care/medical-record/documents?subscription=demo-sub-01')
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL(
    /\/medical-record\/documents\?subscription=demo-sub-01$/,
  )
  await expect(
    page.getByRole('heading', { name: 'کتابخانه مدارک من' }),
  ).toBeVisible()
  const other = await browser.newPage({ baseURL: new URL(page.url()).origin })
  try {
    await registerFreeAccount(other)
    await other.goto('/care/medical-record/documents?subscription=demo-sub-01')
    await expect(
      other.getByRole('heading', { name: 'این اطلاعات پرونده در دسترس نیست' }),
    ).toBeVisible()
    await expect(
      other.getByRole('button', { name: 'افزودن مدرک پزشکی' }),
    ).toHaveCount(0)
    await other.goto('/care/medical-record/intake?subscription=demo-sub-01')
    await expect(
      other.getByRole('heading', { name: 'این اطلاعات پرونده در دسترس نیست' }),
    ).toBeVisible()
  } finally {
    await other.context().close()
  }
})

test('production excludes medical scenario and external review controls', async ({
  page,
}) => {
  await openReturningSession(page)
  await page.goto('/__medical-scenarios')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  const files = await readdir('dist/assets')
  const js = await Promise.all(
    files
      .filter((file) => file.endsWith('.js'))
      .map((file) => readFile('dist/assets/' + file, 'utf8')),
  )
  for (const marker of [
    '__medical-scenarios',
    'سناریوهای توسعهٔ پرونده پزشکی',
    'demo-request-document',
    'پاسخ تکمیلی ساختگی',
  ])
    expect(js.some((bundle) => bundle.includes(marker))).toBe(false)
})
