import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function openShowcase(page: Page) {
  const response = await page.goto('/__design-system')
  expect(response?.ok()).toBe(true)
  await expect(
    page.getByRole('heading', { name: 'سامانهٔ طراحی هیلفیت' }),
  ).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

for (const width of [320, 360, 390, 430, 768, 1280]) {
  test(
    'fits Persian labels and touch targets at ' + width + 'px',
    async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 844 })
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await openShowcase(page)

      const layout = await page.evaluate(() => {
        const interactive = [
          ...document.querySelectorAll<HTMLElement>(
            '.ds-container :is(.hf-button, .hf-text-link, .hf-control, .hf-choice)',
          ),
        ].filter((element) => element.getClientRects().length > 0)
        const undersized = interactive.filter((element) => {
          const { width, height } = element.getBoundingClientRect()
          return width < 44 || height < 44
        })
        const clipped = [
          ...document.querySelectorAll<HTMLElement>(
            '.ds-container :is(button, a, label, h1, h2, h3)',
          ),
        ].filter(
          (element) =>
            element.getClientRects().length &&
            element.scrollWidth > element.clientWidth + 1,
        )
        const page = document.querySelector<HTMLElement>('.ds-page')!
        return {
          fullWidth: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
          undersized: undersized.map((element) => element.textContent),
          clipped: clipped.map((element) => element.textContent),
          horizontalPadding: getComputedStyle(page).paddingRight,
        }
      })
      expect(layout.fullWidth).toBe(layout.viewport)
      expect(layout.undersized).toEqual([])
      expect(layout.clipped).toEqual([])
      expect(layout.horizontalPadding).toBe(
        width < 360 ? '12px' : width < 430 ? '16px' : '20px',
      )
      expect(errors).toEqual([])

      if (width === 390) {
        await page.screenshot({
          path: testInfo.outputPath('overview-390x844.png'),
        })
        const forms = page.locator('#forms')
        await forms.getByRole('button', { name: 'بررسی شمارهٔ نمونه' }).click()
        await expect(
          forms.getByText('شماره را با ۱۱ رقم وارد کنید.'),
        ).toBeVisible()
        await forms.screenshot({
          path: testInfo.outputPath('form-states-390.png'),
        })
        await page.locator('#surfaces').screenshot({
          path: testInfo.outputPath('cards-status-progress-390.png'),
        })
        await page.getByRole('button', { name: 'باز کردن پنل پایین' }).click()
        await expect(page.getByRole('dialog')).toBeVisible()
        await page.screenshot({
          path: testInfo.outputPath('bottom-sheet-390x844.png'),
        })
      }

      if (width === 1280) {
        await page.screenshot({
          path: testInfo.outputPath('overview-1280x844.png'),
        })
      }
    },
  )
}

test('connects label, validation, digit normalization and native keyboard choices', async ({
  page,
}) => {
  await openShowcase(page)
  const form = page.locator('#forms')
  const phone = form.getByRole('textbox', { name: 'شمارهٔ همراه نمونه' })

  await form.getByRole('button', { name: 'بررسی شمارهٔ نمونه' }).click()
  await expect(phone).toBeFocused()
  await expect(phone).toHaveAttribute('aria-invalid', 'true')
  await expect(phone).toHaveAccessibleDescription(
    'با ۰۹ شروع کنید. شماره را با ۱۱ رقم وارد کنید.',
  )
  await expect(phone).toHaveCSS('direction', 'ltr')
  await expect(
    form.getByRole('textbox', { name: 'شناسهٔ نمونه (فقط‌خواندنی)' }),
  ).toHaveCSS('direction', 'ltr')

  await phone.fill('۰۹۰۰۰۰۰۰۰۰۰')
  await expect(phone).toHaveValue('09000000000')
  await form.getByRole('button', { name: 'بررسی شمارهٔ نمونه' }).click()
  await expect(form.getByRole('status')).toHaveText('شمارهٔ نمونه معتبر است.')
  await expect(phone).not.toHaveAttribute('aria-invalid')

  const checkbox = form.getByRole('checkbox')
  await checkbox.focus()
  await page.keyboard.press('Space')
  await expect(checkbox).toBeChecked()

  const first = form.getByRole('radio', { name: 'خلاصه' })
  const second = form.getByRole('radio', { name: 'کامل' })
  await first.focus()
  await page.keyboard.press('ArrowDown')
  await expect(second).toBeChecked()
  await expect(first).not.toBeChecked()
  await expect(
    form.getByRole('textbox', { name: 'گزینهٔ غیرفعال' }),
  ).toBeDisabled()
})

test('dialog retains native modal focus and Escape restores keyboard focus', async ({
  page,
}) => {
  await openShowcase(page)
  const trigger = page.getByRole('button', { name: 'باز کردن گفت‌وگو' })
  await trigger.focus()
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog', { name: 'پاک کردن نمونه' })
  await expect(dialog).toHaveAccessibleDescription(
    'این متن فقط در همین نمایشگاه استفاده می‌شود.',
  )
  await expect(dialog.getByRole('heading')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(
    dialog.getByRole('button', { name: 'بستن', exact: true }),
  ).toBeFocused()
  const outsideFocused = await page.locator('#form-phone').evaluate((input) => {
    input.focus()
    return input === document.activeElement
  })
  expect(outsideFocused).toBe(false)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
})

test('scrolls a short-viewport sheet, confirms a choice and dismisses a polite toast', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 460 })
  await openShowcase(page)
  const trigger = page.getByRole('button', { name: 'پنل با متن بلند' })
  await trigger.click()
  const sheet = page.getByRole('dialog', { name: 'گزینه‌های نمایش' })
  await expect(sheet).toBeVisible()
  const targetsFit = await sheet
    .locator('.hf-button, .hf-choice')
    .evaluateAll((controls) =>
      controls.every((control) => {
        const { width, height } = control.getBoundingClientRect()
        return width >= 44 && height >= 44
      }),
    )
  expect(targetsFit).toBe(true)
  expect(
    await sheet.evaluate((dialog) => dialog.scrollHeight > dialog.clientHeight),
  ).toBe(true)
  expect(
    await sheet.evaluate((dialog) =>
      Math.round(dialog.getBoundingClientRect().bottom),
    ),
  ).toBe(460)
  await sheet.getByRole('radio', { name: 'قدیمی‌ترین' }).check()
  await sheet.getByRole('button', { name: 'اعمال گزینه‌ها' }).click()
  await expect(sheet).not.toBeVisible()
  await expect(trigger).toBeFocused()

  const toast = page.locator('.hf-toast')
  await expect(toast.getByRole('status')).toHaveText(
    'گزینه‌های نمایش اعمال شد.',
  )
  await toast.getByRole('button', { name: 'بستن پیام' }).click()
  await expect(toast.getByRole('status')).toBeEmpty()

  await page.getByRole('button', { name: 'باز کردن پنل پایین' }).click()
  await expect(sheet.getByRole('radio', { name: 'قدیمی‌ترین' })).toBeChecked()
  await page.keyboard.press('Escape')
  await expect(sheet).not.toBeVisible()
})

test('shows visible keyboard focus and mirrors only a directional icon in RTL', async ({
  page,
}) => {
  await openShowcase(page)
  await page.keyboard.press('Tab')
  const first = page.getByRole('link', { name: 'صفحهٔ پایه' })
  await expect(first).toBeFocused()
  await expect(first).toHaveCSS('outline-width', '2px')
  await expect(first).toHaveCSS('outline-style', 'solid')
  await expect(
    page.getByRole('link', { name: 'بازگشت به بالای صفحه' }).locator('svg'),
  ).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)')
  await expect(
    page.getByRole('button', { name: 'گزینه‌ها', exact: true }).locator('svg'),
  ).toHaveCSS('transform', 'none')
})

test('reflows at 200 percent text size and disables nonessential animation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 650 })
  await openShowcase(page)
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  const layout = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    usage: document.documentElement.scrollWidth,
  }))
  expect(layout.usage).toBe(layout.width)
  await expect(page.locator('.hf-spin').first()).toHaveCSS(
    'animation-name',
    'none',
  )
  await expect(page.locator('.hf-button').first()).toHaveCSS(
    'transition-duration',
    '0s, 0s',
  )
  await page.getByRole('button', { name: 'پنل با متن بلند' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading')).toBeFocused()
  expect(
    await dialog.evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    ),
  ).toBe(true)
  await dialog
    .getByRole('button', { name: 'اعمال گزینه‌ها' })
    .scrollIntoViewIfNeeded()
  await expect(
    dialog.getByRole('button', { name: 'اعمال گزینه‌ها' }),
  ).toBeInViewport()
})

test('renders key foreground and surface pairs with readable contrast', async ({
  page,
}) => {
  await openShowcase(page)
  const ratios = await page.evaluate(() => {
    function luminance(color: string) {
      const [r = 0, g = 0, b = 0] = (color.match(/[0-9.]+/g) ?? [])
        .slice(0, 3)
        .map((part) => {
          const value = Number(part) / 255
          return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4
        })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    function contrast(a: string, b: string) {
      const values = [luminance(a), luminance(b)]
      return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05)
    }
    const pairs = [
      ...document.querySelectorAll<HTMLElement>(
        '#actions button[data-variant]:not([data-variant="ghost"]):not(.hf-icon-button), #surfaces .hf-status, #feedback .hf-alert',
      ),
    ]
      .filter(
        (element) =>
          getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)',
      )
      .map((element) => {
        const style = getComputedStyle(element)
        return contrast(style.color, style.backgroundColor)
      })
    const hero = document.querySelector<HTMLElement>('.ds-surface-hero')!
    const heroCopy = hero.querySelector<HTMLElement>('.hf-muted')!
    return [
      ...pairs,
      contrast(
        getComputedStyle(heroCopy).color,
        getComputedStyle(hero).backgroundColor,
      ),
    ]
  })
  expect(ratios.length).toBeGreaterThanOrEqual(10)
  expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5)
})
