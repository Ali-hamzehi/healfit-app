/* global self, caches, fetch, Request, Response, URL, HF_RELEASE */
const scope = new URL(self.registration.scope)
const prefix = 'healfit-public:' + scope.pathname + ':'
const cacheName = prefix + HF_RELEASE.id
const assets = new Map(
  Object.entries(HF_RELEASE.assets).map(([path, integrity]) => [
    new URL(path, scope).href,
    integrity,
  ]),
)
const shell = new URL('index.html', scope).href
const routes = HF_RELEASE.routes.map((pattern) => new RegExp(pattern, 'i'))

async function fetchPublic(url) {
  const request = new Request(url, {
    credentials: 'omit',
    cache: 'reload',
    redirect: 'error',
    integrity: assets.get(url),
  })
  const response = await fetch(request)
  if (response.status !== 200 || response.headers.has('content-range'))
    throw new Error('Public asset unavailable')
  return response
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      const results = await Promise.allSettled(
        [...assets.keys()].map(async (url) => {
          await cache.put(url, await fetchPublic(url))
        }),
      )
      if (results.some(({ status }) => status === 'rejected')) {
        await caches.delete(cacheName)
        throw new Error('Incomplete Healfit release')
      }
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await Promise.all(
        (await caches.keys())
          .filter((name) => name.startsWith(prefix) && name !== cacheName)
          .map((name) => caches.delete(name)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('message', (event) => {
  const port = event.ports[0]
  if (event.data !== 'healfit:activate' || !port || !event.source?.id) return
  event.waitUntil(
    (async () => {
      const tabs = (
        await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        })
      ).filter(({ url }) => url.startsWith(scope.href))
      if (tabs.length !== 1 || tabs[0].id !== event.source.id) {
        port.postMessage('other-tabs')
        return
      }
      await self.skipWaiting()
      port.postMessage('activating')
    })(),
  )
})

async function publicResponse(url) {
  try {
    const cache = await caches.open(cacheName)
    const saved = await cache.match(url)
    if (saved) return saved
    const response = await fetchPublic(url)
    try {
      await cache.put(url, response.clone())
    } catch {
      // The public file can still be served if browser storage is full.
    }
    return response
  } catch {
    return Response.error()
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (
    request.method !== 'GET' ||
    request.headers.has('authorization') ||
    request.headers.has('range')
  )
    return
  const url = new URL(request.url)
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname))
    return
  if (request.mode === 'navigate') {
    const path = '/' + url.pathname.slice(scope.pathname.length)
    if (routes.some((route) => route.test(path)))
      event.respondWith(publicResponse(shell))
    return
  }
  if (assets.has(url.href)) event.respondWith(publicResponse(url.href))
})
