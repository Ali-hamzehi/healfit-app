import { expect, test } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

test.beforeEach(({ page }) => openReturningSession(page))

for (const width of [320, 360, 390, 430, 1280]) {
  test(`loads Persian Home without horizontal clipping at ${width}px`, async ({
    page,
  }) => {
    const pageErrors: string[] = []
    const externalRequests: string[] = []
    page.on('pageerror', (error) => pageErrors.push(error.message))
    page.on('request', (request) => {
      if (new URL(request.url()).hostname !== '127.0.0.1') {
        externalRequests.push(request.url())
      }
    })
    await page.setViewportSize({ width, height: 844 })
    const response = await page.goto('/')

    expect(response?.ok()).toBe(true)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(
      page.getByRole('heading', { level: 1, name: 'سلام، سارا' }),
    ).toBeVisible()
    await expect(page.getByRole('link', { name: 'مشاهده رژیم' })).toBeVisible()

    const layout = await page.evaluate(async () => {
      const heading = document.querySelector('h1')
      const logo = document.querySelector<HTMLImageElement>('header .hf-logo')
      if (!heading || !logo) {
        throw new Error('Missing foundation heading or brand asset')
      }
      await logo.decode()
      await document.fonts.ready

      const style = getComputedStyle(heading)
      const localFonts = await document.fonts.load(
        `${style.fontWeight} ${style.fontSize} "Vazirmatn Variable"`,
        heading.textContent ?? '',
      )

      return {
        viewportWidth: document.documentElement.clientWidth,
        contentWidth: document.documentElement.scrollWidth,
        direction: style.direction,
        fontFamily: style.fontFamily,
        fontLoaded: localFonts.some((font) => font.status === 'loaded'),
        logoLoaded: logo.naturalWidth > 0,
      }
    })

    expect(layout.contentWidth).toBe(layout.viewportWidth)
    expect(layout.direction).toBe('rtl')
    expect(layout.fontFamily).toContain('Vazirmatn Variable')
    expect(layout.fontLoaded).toBe(true)
    expect(layout.logoLoaded).toBe(true)
    expect(pageErrors).toEqual([])
    expect(externalRequests).toEqual([])
  })
}
