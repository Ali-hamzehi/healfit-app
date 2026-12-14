import { readFile, readdir } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

async function expectWorker(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect
    .poll(() =>
      page.evaluate(() => navigator.serviceWorker.controller?.scriptURL),
    )
    .toMatch(/\/sw\.js$/)
}

const capture = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({
    path: 'test-results/stage-13/' + name + '.png',
    animations: 'disabled',
  })
}

test('ships the localized manifest and the exact installation icon formats', async ({
  page,
  request,
}) => {
  await page.goto('/install')
  await expect(
    page.getByRole('heading', { name: 'راهنمای نصب هیلفیت' }),
  ).toBeVisible()
  await expectWorker(page)
  const manifestHref = await page
    .locator('link[rel=manifest]')
    .getAttribute('href')
  expect(manifestHref).toBe('/manifest.webmanifest')
  const response = await request.get(manifestHref!)
  expect(response.ok()).toBe(true)
  const manifest = await response.json()
  expect(manifest).toMatchObject({
    id: './',
    scope: './',
    start_url: './',
    lang: 'fa',
    dir: 'rtl',
    name: 'هیلفیت',
    short_name: 'هیلفیت',
    display: 'standalone',
    theme_color: '#faf8f7',
    background_color: '#faf8f7',
  })
  expect(manifest.description).toMatch(/هیلفیت/)
  expect(manifest.icons).toHaveLength(3)
  expect(
    manifest.icons.some(
      ({ purpose }: { purpose: string }) => purpose === 'maskable',
    ),
  ).toBe(true)
  for (const [file, size] of [
    ['icon-192.png', 192],
    ['icon-512.png', 512],
    ['icon-maskable-512.png', 512],
    ['apple-touch-icon.png', 180],
    ['favicon-32.png', 32],
  ] as const) {
    const asset = await request.get('/assets/brand/' + file)
    expect(asset.headers()['content-type']).toContain('image/png')
    const png = await asset.body()
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size])
  }
  expect(
    await page.locator('link[rel=apple-touch-icon]').getAttribute('href'),
  ).toBe('/assets/brand/apple-touch-icon.png')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
})

test('loads the real public shell offline, excludes private assets and recovers an evicted public asset', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openReturningSession(page)
  await expectWorker(page)
  const release = JSON.parse(
    (await readFile('dist/sw.js', 'utf8'))
      .split('\n')[0]!
      .slice('const HF_RELEASE = '.length),
  ) as { assets: Record<string, string> }
  const keys = await page.evaluate(async () => {
    const cache = await caches.open(
      (await caches.keys()).find((name) => name.startsWith('healfit-public:'))!,
    )
    return (await cache.keys())
      .map(({ url }) => new URL(url).pathname.slice(1))
      .sort()
  })
  expect(keys).toEqual(Object.keys(release.assets).sort())
  expect(keys).toEqual(
    expect.arrayContaining([
      'index.html',
      'manifest.webmanifest',
      'assets/brand/icon-192.png',
    ]),
  )
  expect(keys.some((key) => /pdf\.worker.*\.mjs$/.test(key))).toBe(true)
  expect(keys.some((key) => /vazirmatn-arabic.*\.woff2$/.test(key))).toBe(true)
  expect(keys.some((key) => /sample-plan|\.(pdf|jpg)$|^api\//.test(key))).toBe(
    false,
  )
  const sample = (await readdir('dist/assets')).find((file) =>
    /sample-plan.*\.pdf$/.test(file),
  )
  const checks = await page.evaluate(
    async ({ sample, target }) => {
      const cache = await caches.open((await caches.keys())[0]!)
      const fixture = await fetch('/assets/' + sample, { cache: 'no-store' })
      await cache.delete(target)
      const recovered = await fetch(target)
      const saved = await cache.match(target)
      return {
        sampleType: fixture.headers.get('content-type'),
        recovered: recovered.ok,
        saved: Boolean(saved),
      }
    },
    { sample, target: '/assets/brand/icon-192.png' },
  )
  expect(checks.sampleType).toContain('application/pdf')
  expect(checks.recovered && checks.saved).toBe(true)

  await context.setOffline(true)
  await page.goto('/account/orders?order=offline-test')
  await expect(
    page.getByRole('heading', { name: 'به اینترنت متصل نیستید' }),
  ).toBeVisible()
  await expect(page.getByText('سارا احمدی')).toHaveCount(0)
  await expect(page.getByText(/آخرین به‌روزرسانی/)).toHaveCount(0)
  await capture(page, 'offline-public-shell-390x844')
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'به اینترنت متصل نیستید' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'راهنمای نصب هیلفیت' }).click()
  await expect(
    page.getByRole('heading', { name: 'راهنمای نصب هیلفیت' }),
  ).toBeVisible()
  await page.goBack()
  await expect(
    page.getByRole('heading', { name: 'به اینترنت متصل نیستید' }),
  ).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByLabel('شماره موبایل', { exact: true })).toBeVisible()
})

test('account installation entry is public and the guide supports back and responsive layout', async ({
  page,
}) => {
  await openReturningSession(page)
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'حساب من' })
    .click()
  await page.getByRole('link', { name: 'راهنمای نصب هیلفیت' }).click()
  await expect(page).toHaveURL(/\/install$/)
  const heading = page.getByRole('heading', { name: 'راهنمای نصب هیلفیت' })
  await expect(heading).toBeFocused()
  for (const width of [320, 360, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(heading).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    expect(
      (await page.getByRole('link', { name: 'بازگشت به برنامه' }).boundingBox())
        ?.height,
    ).toBeGreaterThanOrEqual(44)
    if ([320, 390, 1280].includes(width))
      await capture(page, '15A-install-' + width + 'x844')
  }
  await page.goBack()
  await expect(page).toHaveURL(/\/account$/)
})

test('native install capability uses one prompt and an installed event independently', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.addEventListener(
      'beforeinstallprompt',
      (event) => {
        if (event.isTrusted) event.stopImmediatePropagation()
      },
      { capture: true },
    )
  })
  await page.goto('/install')
  const install = page.getByRole('button', { name: 'نصب هیلفیت', exact: true })
  await expect(install).toHaveCount(0)
  await page.evaluate(() => {
    const event = new Event('beforeinstallprompt', { cancelable: true })
    Object.defineProperty(event, 'prompt', {
      value: async () => ({ outcome: 'dismissed' }),
    })
    window.dispatchEvent(event)
  })
  await expect(install).toBeEnabled()
  await install.click()
  await expect(page.getByText(/پنجرهٔ نصب بسته شد/)).toBeVisible()
  await expect(install).toHaveCount(0)
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')))
  await expect(page.getByText(/دسترسی نصب‌شدهٔ هیلفیت/)).toBeVisible()
})

test('logout invalidates a second authenticated tab and clears unsent state without account data in the signal', async ({
  page,
  context,
}) => {
  await openReturningSession(page)
  const other = await context.newPage()
  await openReturningSession(other)
  await other.goto('/messages/care')
  const draft = 'متن ساختگیِ آزمون خروج چند زبانه'
  const composer = other.getByRole('textbox', { name: 'پیام خود را بنویسید…' })
  await composer.fill(draft)
  await page.goto('/account')
  await page.getByRole('button', { name: 'خروج از حساب' }).click()
  await page.getByRole('button', { name: 'تأیید خروج' }).click()
  await expect(other).toHaveURL(/\/auth$/)
  await expect(other.getByText(/موارد ارسال‌نشده از حافظه/)).toBeVisible()
  await expect(composer).toHaveCount(0)
  const state = await other.evaluate(() => ({
    local: Object.entries(localStorage),
    session: Object.values(sessionStorage).join(' '),
  }))
  expect(state.local).toHaveLength(1)
  expect(state.local[0]![0]).toBe('healfit:auth-invalidation')
  expect(state.local[0]![1]).toMatch(/^[a-f0-9-]{36}$/)
  expect(state.session).not.toContain(draft)
  expect(state.session).not.toContain('"session":')
  await other.goBack()
  await expect(other.getByLabel('شماره موبایل', { exact: true })).toBeVisible()
  await expect(composer).toHaveCount(0)
})

test('production excludes scenarios and app-only controls', async ({
  page,
}) => {
  await openReturningSession(page)
  await page.goto('/__pwa-scenarios')
  await expect(
    page.getByRole('heading', { name: 'صفحه پیدا نشد' }),
  ).toBeVisible()
  const directory = 'dist/assets'
  const files = (await readdir(directory)).filter((file) =>
    file.endsWith('.js'),
  )
  const assets = (
    await Promise.all(
      files.map((file) => readFile(directory + '/' + file, 'utf8')),
    )
  ).join('')
  expect(assets).not.toContain('__pwa-scenarios')
  expect(assets).not.toContain('نمای آزمایشی قابلیت نصب مرورگر')
  expect(assets).not.toContain('رفع محدودیت و ورود دوباره')
  expect(assets).not.toContain('healfit:stage14-journey')
})
