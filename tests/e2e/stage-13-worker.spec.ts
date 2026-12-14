import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { openReturningSession } from './auth-helpers'

const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
}

async function serveRelease() {
  const dist = resolve('dist')
  const originalIndex = await readFile(resolve(dist, 'index.html'), 'utf8')
  const [header, ...worker] = (
    await readFile(resolve(dist, 'sw.js'), 'utf8')
  ).split('\n')
  const initial = JSON.parse(header!.slice('const HF_RELEASE = '.length)) as {
    id: string
    assets: Record<string, string>
  }
  let mode: 'initial' | 'complete' | 'incomplete' = 'initial'
  const server = createServer(async (req, res) => {
    const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
    if (pathname.startsWith('/api/')) {
      res.writeHead(200, {
        'content-type': 'application/json',
        'cache-control': 'no-store',
      })
      res.end(
        JSON.stringify({
          fixture: 'synthetic-private-marker',
          method: req.method,
        }),
      )
      return
    }
    const index =
      mode === 'initial'
        ? originalIndex
        : originalIndex.replace(
            '</head>',
            '<meta name="test-release" content="' + mode + '" /></head>',
          )
    if (pathname === '/sw.js') {
      const assets = { ...initial.assets }
      if (mode !== 'initial')
        assets['index.html'] =
          'sha256-' + createHash('sha256').update(index).digest('base64')
      res.writeHead(200, {
        'content-type': types['.js']!,
        'cache-control': 'no-store',
      })
      res.end(
        'const HF_RELEASE = ' +
          JSON.stringify({
            ...initial,
            assets,
            id: mode === 'initial' ? initial.id : initial.id + '-' + mode,
          }) +
          '\n' +
          worker.join('\n'),
      )
      return
    }
    if (pathname === '/index.html' || !extname(pathname)) {
      res.writeHead(200, { 'content-type': types['.html']! })
      res.end(index)
      return
    }
    const file = resolve(dist, '.' + pathname)
    if (
      !file.startsWith(dist + sep) ||
      (mode === 'incomplete' &&
        pathname.startsWith('/assets/index-') &&
        pathname.endsWith('.js'))
    ) {
      res.writeHead(503).end()
      return
    }
    try {
      const content = await readFile(file)
      res.writeHead(200, {
        'content-type': types[extname(file)] ?? 'application/octet-stream',
      })
      res.end(content)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('No test origin')
  return {
    url: 'http://127.0.0.1:' + address.port,
    deploy(next: typeof mode) {
      mode = next
    },
    close() {
      server.closeAllConnections()
      server.close()
    },
  }
}

async function controlled(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true)
}

async function checkUpdate(page: Page) {
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready
    await registration.update()
  })
}

test('intercepts approved assets only and leaves private GET and POST without caching or background sync', async ({
  browser,
}) => {
  const release = await serveRelease()
  const context = await browser.newContext({ baseURL: release.url })
  try {
    const page = await context.newPage()
    await page.goto('/install')
    await controlled(page)
    const result = await page.evaluate(async () => {
      const before = await caches.keys()
      const headers = { authorization: 'Bearer DEMO-SIGNAL' }
      const get = await fetch('/api/private/records', { headers })
      const post = await fetch('/api/private/orders', {
        method: 'POST',
        headers,
        body: 'fictional order',
      })
      const records = await Promise.all(
        before.map(async (name) =>
          (await (await caches.open(name)).keys()).map(
            ({ url }) => new URL(url).pathname,
          ),
        ),
      )
      const registration = (await navigator.serviceWorker
        .ready) as ServiceWorkerRegistration & {
        sync?: { getTags(): Promise<string[]> }
      }
      return {
        get: await get.json(),
        post: await post.json(),
        records: records.flat(),
        sync: (await registration.sync?.getTags()) ?? [],
        databases: await indexedDB.databases(),
      }
    })
    expect(result.get).toEqual({
      fixture: 'synthetic-private-marker',
      method: 'GET',
    })
    expect(result.post).toEqual({
      fixture: 'synthetic-private-marker',
      method: 'POST',
    })
    expect(result.records.some((path) => path.startsWith('/api/'))).toBe(false)
    expect(result.sync).toEqual([])
    expect(result.databases).toEqual([])
    await context.setOffline(true)
    const outcome = await page.evaluate(async () => {
      return (
        await Promise.allSettled([
          fetch('/api/private/records'),
          fetch('/api/private/orders', { method: 'POST' }),
        ])
      ).map(({ status }) => status)
    })
    expect(outcome).toEqual(['rejected', 'rejected'])
  } finally {
    await context.close()
    release.close()
  }
})

test('incomplete install preserves the active shell and a later complete release can wait', async ({
  browser,
}) => {
  const release = await serveRelease()
  const context = await browser.newContext({ baseURL: release.url })
  try {
    const page = await context.newPage()
    await page.goto('/auth')
    await controlled(page)
    const original = await page.evaluate(() => caches.keys())
    release.deploy('incomplete')
    await checkUpdate(page)
    await expect(
      page.getByText('نسخهٔ قابل بارگذاری پیدا نشد.', { exact: false }),
    ).toBeVisible()
    await expect
      .poll(() => page.evaluate(() => caches.keys()))
      .toEqual(original)
    await expect(page.getByLabel('شماره موبایل', { exact: true })).toBeVisible()
    await page.reload()
    await expect(page.getByLabel('شماره موبایل', { exact: true })).toBeVisible()
    await expect(page.locator('meta[name=test-release]')).toHaveCount(0)
    release.deploy('complete')
    await checkUpdate(page)
    await expect(page.getByText('نسخه جدید در دسترس است')).toBeVisible()
  } finally {
    await context.close()
    release.close()
  }
})

test('another tab holds an optional worker, activation preserves edits and reload explicitly changes the shell', async ({
  browser,
}) => {
  const release = await serveRelease()
  const context = await browser.newContext({
    baseURL: release.url,
    viewport: { width: 390, height: 844 },
  })
  try {
    const page = await context.newPage()
    await openReturningSession(page)
    await controlled(page)
    await page.goto('/messages/care')
    const composer = page.getByRole('textbox', { name: 'پیام خود را بنویسید…' })
    await composer.fill('پیام ساختگی قبل از به‌روزرسانی')
    const another = await context.newPage()
    await another.goto('/install')
    await controlled(another)

    release.deploy('complete')
    await checkUpdate(page)
    await expect(page.getByText('نسخه جدید در دسترس است')).toBeVisible()
    await page.setViewportSize({ width: 390, height: 360 })
    const send = page.getByRole('button', { name: 'ارسال پیام', exact: true })
    await expect(send).toBeInViewport({ ratio: 1 })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: 'test-results/stage-13/optional-update-390x844.png',
      animations: 'disabled',
    })
    await page.getByRole('button', { name: 'آماده‌سازی نسخهٔ جدید' }).click()
    await expect(
      page.getByText(/زبانه‌های دیگر هیلفیت را ببندید/),
    ).toBeVisible()
    await another.close()
    await page.getByRole('button', { name: 'بررسی به‌روزرسانی' }).click()
    const reload = page.getByRole('button', {
      name: 'بارگذاری نسخهٔ جدید',
      exact: true,
    })
    await expect(reload).toBeVisible()
    await expect(page.locator('meta[name=test-release]')).toHaveCount(0)
    await expect(composer).toHaveValue('پیام ساختگی قبل از به‌روزرسانی')
    await reload.click()
    await expect(page.getByRole('dialog')).toContainText('پیام‌های تأییدنشده')
    await page
      .getByRole('button', { name: 'بازگشت به کار و ارسال موارد' })
      .click()
    await expect(composer).toHaveValue('پیام ساختگی قبل از به‌روزرسانی')
    await composer.fill('')
    await reload.click()
    await page.getByRole('button', { name: 'تأیید بارگذاری دوباره' }).click()
    await expect(page.locator('meta[name=test-release]')).toHaveAttribute(
      'content',
      'complete',
    )
    await expect(composer).toBeVisible()
    await expect.poll(() => page.evaluate(() => caches.keys())).toHaveLength(1)
    await expect(reload).toHaveCount(0)
  } finally {
    await context.close()
    release.close()
  }
})
