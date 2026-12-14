import { readFile, readdir } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { openReturningSession, requestCode, verifyCode } from './auth-helpers'
import { registerFreeAccount } from './stage-06-helpers'

test('protected period deep links survive login and resolve only for their owner', async ({
  page,
}) => {
  await page.goto('/care/periods/demo-sub-01')
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/care\/periods\/demo-sub-01$/)
  await expect(page.getByText('دکتر نیلوفر احمدی')).toBeVisible()
  await page.getByRole('link', { name: /تمدید دوره/ }).click()
  await expect(
    page.getByRole('link', { name: /دوره تغذیه ۶۰ روزه/ }),
  ).toHaveAttribute(
    'href',
    /demo-package-mahsa-02\/checkout\?version=v1&renewal=demo-sub-01$/,
  )
  await page.goto('/account')
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await page.getByRole('button', { name: 'تأیید خروج' }).click()
  const other = await page
    .context()
    .browser()!
    .newPage({ baseURL: new URL(page.url()).origin })
  await registerFreeAccount(other)
  await other.goto('/care/periods/demo-sub-01')
  await expect(
    other.getByRole('heading', { name: 'این دوره در حساب شما در دسترس نیست' }),
  ).toBeVisible()
  await expect(other.getByText('دکتر نیلوفر احمدی')).toHaveCount(0)
  await other.goto('/care/renewal?subscription=demo-sub-01')
  await expect(
    other.getByRole('heading', { name: 'این دوره در حساب شما در دسترس نیست' }),
  ).toBeVisible()
  await expect(
    other.getByRole('link', { name: 'بررسی سفارش دورهٔ بعد' }),
  ).toHaveCount(0)
  await other.goto('/messages/care?subscription=demo-sub-01')
  await expect(
    other.getByRole('heading', {
      name: 'این خدمت برای دورهٔ انتخاب‌شده در دسترس نیست',
    }),
  ).toBeVisible()
  await other.context().close()
  await page.goto('/care/periods/demo-sub-01')
  await expect(page).toHaveURL(/\/auth$/)
})

test('the production bundle and routes exclude Stage 08 scenario controls', async ({
  page,
}) => {
  await openReturningSession(page)
  await page.goto('/__subscription-scenarios')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  await expect(page.getByLabel('سناریوی اشتراک')).toHaveCount(0)
  const files = await readdir('dist/assets')
  const javascript = await Promise.all(
    files
      .filter((file) => file.endsWith('.js'))
      .map((file) => readFile('dist/assets/' + file, 'utf8')),
  )
  for (const marker of [
    '__subscription-scenarios',
    'demo-sub-mahsa-current-01',
    'سناریوهای توسعهٔ مراقبت',
    'اعمال نتیجهٔ شبیه‌سازی',
  ])
    expect(javascript.some((source) => source.includes(marker))).toBe(false)
})
