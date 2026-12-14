import { readFile, readdir } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { openReturningSession, requestCode, verifyCode } from './auth-helpers'
import { registerFreeAccount } from './stage-06-helpers'

const viewer = '/care/nutrition-plan/view/demo-plan-01?subscription=demo-sub-01'

test('protects document viewing through login, denies another account and clears rendered content on logout', async ({
  page,
  browser,
}) => {
  await page.goto(viewer)
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL(new RegExp(viewer.replace('?', '\\?') + '$'))
  await expect(page.locator('canvas:visible')).toBeVisible()
  await page.goto('/account')
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await page.getByRole('button', { name: 'تأیید خروج' }).click()
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.goto(viewer)
  await expect(page).toHaveURL(/\/auth$/)
  const other = await browser.newPage({ baseURL: new URL(page.url()).origin })
  try {
    await registerFreeAccount(other)
    await other.goto(viewer)
    await expect(other.getByText('این مورد در دسترس نیست.')).toBeVisible()
    await expect(other.locator('canvas')).toHaveCount(0)
  } finally {
    await other.context().close()
  }
})

test('production keeps local PDF worker but excludes nutrition development controls', async ({
  page,
}) => {
  await openReturningSession(page)
  await page.goto('/__nutrition-scenarios')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  const assets = await readdir('dist/assets')
  expect(
    assets.some(
      (file) => file.startsWith('pdf.worker') && file.endsWith('.mjs'),
    ),
  ).toBe(true)
  const js = await Promise.all(
    assets
      .filter((file) => file.endsWith('.js'))
      .map((file) => readFile('dist/assets/' + file, 'utf8')),
  )
  for (const marker of [
    '__nutrition-scenarios',
    'سناریوهای توسعهٔ برنامهٔ غذایی',
    'demo-plan-mahsa-v3',
    'revision-published:',
  ])
    expect(js.some((bundle) => bundle.includes(marker))).toBe(false)
})
