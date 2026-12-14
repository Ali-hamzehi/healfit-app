import { readFile, readdir } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { openReturningSession, requestCode, verifyCode } from './auth-helpers'
import { registerFreeAccount } from './stage-06-helpers'

test('protects another account’s messaging records while a free patient can create a ticket', async ({
  page,
}) => {
  await page.goto('/messages/care?subscription=demo-sub-01')
  await expect(page).toHaveURL(/\/auth$/)
  await requestCode(page, '09123456789')
  await verifyCode(page)
  await expect(page).toHaveURL(/\/messages\/care\?subscription=demo-sub-01$/)
  await expect(
    page.getByText('این گفتگو جایگزین اورژانس نیست — ۱۱۵'),
  ).toBeVisible()
  const other = await page
    .context()
    .browser()!
    .newPage({ baseURL: new URL(page.url()).origin })
  await registerFreeAccount(other)
  await other.goto('/messages/care?subscription=demo-sub-01')
  await expect(
    other.getByText('این خدمت برای دورهٔ انتخاب‌شده در دسترس نیست'),
  ).toBeVisible()
  await expect(other.getByText(/فایل نمونه در این گفتگو/)).toHaveCount(0)
  await other.goto('/messages/support/ticket-hf-45821')
  await expect(
    other.getByText('این درخواست در حساب شما در دسترس نیست'),
  ).toBeVisible()
  await expect(other.getByText('پیگیری پرداخت سفارش')).toHaveCount(0)
  await other.goto('/messages/support/new')
  await other.getByRole('radio', { name: /^فنی/ }).check()
  await other
    .getByRole('textbox', { name: 'توضیحات درخواست' })
    .fill('تیکت ساختگی حساب رایگان')
  await other.getByRole('button', { name: 'ثبت درخواست', exact: true }).click()
  await expect(other.getByText('درخواست شما ثبت شد.')).toBeVisible()
  await expect(other.getByText('تیکت ساختگی حساب رایگان')).toBeVisible()
  await other.context().close()
})

test('warns about unsent clinical input on logout, and purges the session draft without storing it', async ({
  page,
}) => {
  await page.clock.install()
  await openReturningSession(page)
  await page.goto('/messages/care')
  const composer = page.getByRole('textbox', { name: 'پیام خود را بنویسید…' })
  await expect(composer).toBeVisible()
  await page.context().setOffline(true)
  await expect(page.getByText(/آفلاین — آخرین به‌روزرسانی/)).toBeVisible()
  await page.context().setOffline(false)
  await expect(page.getByText(/آفلاین — آخرین به‌روزرسانی/)).toHaveCount(0)
  const draft = 'متن ساختگی برای آزمون پاک‌سازی'
  await composer.fill(draft)
  await page.getByRole('button', { name: 'بازگشت' }).click()
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'حساب من' })
    .click()
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await expect(page.getByRole('dialog')).toContainText('پیش‌نویس ارسال‌نشده')
  await page.getByRole('button', { name: 'ماندن در حساب' }).click()
  await expect(page).toHaveURL(/\/account$/)
  expect(
    await page.evaluate(
      (text) =>
        [localStorage, sessionStorage].some((store) =>
          Object.keys(store).some((key) => store.getItem(key)?.includes(text)),
        ),
      draft,
    ),
  ).toBe(false)
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await page
    .getByRole('button', { name: 'حذف موارد ارسال‌نشده و خروج' })
    .click()
  await expect(page).toHaveURL(/\/auth$/)
  await page.clock.fastForward(61_000)
  await requestCode(page, '09123456789')
  await verifyCode(page, '246811')
  await expect(page).toHaveURL(/\/account$|\/$/)
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'پیام‌ها' })
    .click()
  await page.getByRole('link', { name: /ادامه گفتگو/ }).click()
  await expect(
    page.getByRole('textbox', { name: 'پیام خود را بنویسید…' }),
  ).toHaveValue('')
})

test('excludes Stage 11 tooling from the production route and bundles', async ({
  page,
}) => {
  await openReturningSession(page)
  await page.goto('/__messaging-scenarios')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  await expect(page.getByLabel('سناریوی پیام‌رسانی')).toHaveCount(0)
  const files = await readdir('dist/assets')
  const sources = await Promise.all(
    files
      .filter((file) => file.endsWith('.js'))
      .map((file) => readFile('dist/assets/' + file, 'utf8')),
  )
  for (const marker of [
    '__messaging-scenarios',
    'سناریوهای توسعهٔ پیام‌رسانی',
    'scenario-grace-reply',
    'scenario-incoming-message',
  ])
    expect(sources.some((source) => source.includes(marker))).toBe(false)
})
