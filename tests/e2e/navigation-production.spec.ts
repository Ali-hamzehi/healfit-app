import { expect, test } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

test.beforeEach(({ page }) => openReturningSession(page))

test('production keeps development scenarios and query overrides out of patient navigation', async ({
  page,
}) => {
  await page.goto('/?scenario=expired-only')
  const nav = page.getByRole('navigation', { name: 'ناوبری اصلی' })
  await expect(nav.getByRole('link', { name: 'مراقبت من' })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'پزشکان و پکیج‌ها' })).toHaveCount(
    0,
  )
  await expect(
    page.getByRole('link', {
      name: 'اعلان‌ها، ۳ اعلان خوانده‌نشده',
      exact: true,
    }),
  ).toBeVisible()
  await expect(page.locator('a[href*="__navigation"]')).toHaveCount(0)

  await page.goto('/__navigation')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'وضعیت نمونه' })).toHaveCount(
    0,
  )

  await page.goto('/account/subscriptions')
  await expect(
    page.getByRole('heading', { name: 'سوابق اشتراک‌ها' }),
  ).toBeVisible()
  await expect(nav.getByRole('link', { name: 'حساب من' })).toHaveAttribute(
    'aria-current',
    'page',
  )
})
