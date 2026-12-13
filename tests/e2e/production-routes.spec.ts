import { expect, test } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

test.beforeEach(({ page }) => openReturningSession(page))

test('production does not register or advertise the development showcase', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'سلام، سارا' })).toBeVisible()
  await expect(page.locator('a[href*="__design-system"]')).toHaveCount(0)

  await page.goto('/__design-system')
  await expect(
    page.getByRole('heading', { name: 'سامانهٔ طراحی هیلفیت' }),
  ).toHaveCount(0)
  await expect(page.locator('.ds-page')).toHaveCount(0)
})
