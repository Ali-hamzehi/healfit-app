import { expect, type Page } from '@playwright/test'
import { requestCode, verifyCode } from './auth-helpers'

export const directory = '/doctors'
export const mahsa = '/doctors/demo-doctor-01'
export const nazanin = '/doctors/demo-doctor-03'
export const packageOne = mahsa + '/packages/demo-package-mahsa-01'
export const packageTwo = mahsa + '/packages/demo-package-mahsa-02'
export const referralForm = '/doctors/referral'
export const referralStatus = referralForm + '/status'
export const nav = (page: Page) =>
  page.getByRole('navigation', { name: 'ناوبری اصلی' })
export const cards = (page: Page) => page.locator('.hf-directory-card')

export async function registerFreeAccount(page: Page) {
  await page.goto('/auth')
  await requestCode(page, '09120000000')
  await verifyCode(page)
  await page.getByRole('textbox', { name: 'نام', exact: true }).fill('سارا')
  await page.getByRole('radio', { name: 'کاهش وزن', exact: true }).check()
  await page.getByRole('button', { name: 'ذخیره و ادامه' }).click()
  await page.getByRole('checkbox', { name: /قوانین استفاده/ }).check()
  await page.getByRole('checkbox', { name: /سیاست حریم خصوصی/ }).check()
  await page.getByRole('button', { name: 'تکمیل ثبت‌نام' }).click()
  await expect(
    page.getByRole('heading', { name: 'سلام، سارا', exact: true }),
  ).toBeVisible()
}

export async function capture(
  page: Page,
  name: string,
  fullPage = false,
  scrollToTop = true,
) {
  await page.mouse.move(0, 0)
  await page.evaluate(async (top) => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((image) =>
        image.decode().catch(() => undefined),
      ),
    )
    if (top) window.scrollTo(0, 0)
  }, scrollToTop)
  await page.screenshot({
    path: 'test-results/stage-06/' + name + '.png',
    animations: 'disabled',
    fullPage,
    style: fullPage
      ? '.hf-purchase-bar, .hf-bottom-nav { position: static; } .hf-package-details[data-purchase], .hf-app-shell[data-has-nav] .hf-app-main { padding-block-end: 1rem; }'
      : undefined,
  })
}

export async function verifyGeometry(page: Page) {
  expect(
    await page.evaluate(() => ({
      dir: document.documentElement.dir,
      fits:
        document.documentElement.scrollWidth ===
        document.documentElement.clientWidth,
      clippedControls: Array.from(
        document.querySelectorAll(
          'main button, main a, main select, main textarea, .hf-directory-input input, .hf-referral-choice span, nav a',
        ),
      )
        .filter((item) => {
          const { x, right, width, height } = item.getBoundingClientRect()
          return (
            height > 0 &&
            (width < 44 ||
              height < 44 ||
              x < -1 ||
              right > document.documentElement.clientWidth + 1)
          )
        })
        .map((item) => item.textContent?.trim() || item.className),
    })),
  ).toEqual({ dir: 'rtl', fits: true, clippedControls: [] })
}
