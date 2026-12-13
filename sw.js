const prefix = 'audio-' + self.registration.scope
const version = prefix + '-11f74306c4e816f1'
self.oninstall = (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      const page = await fetch('./', { cache: 'reload' })
      if (!page.ok) throw Error('Offline')
      const html = await page.clone().text()
      await cache.addAll([
        './note.svg',
        './manifest.webmanifest',
        ...Array.from(html.matchAll(/"(\.\/assets\/[^"]+)"/g), (m) => m[1]),
      ])
      await cache.put('./', page)
      await self.skipWaiting()
    })()
  )
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key)
      await self.clients.claim()
    })()
  )
self.onfetch = (e) => {
  if (
    e.request.method !== 'GET' ||
    !e.request.url.startsWith(self.registration.scope)
  )
    return
  e.respondWith(
    fetch(e.request).catch(async () => {
      const cache = await caches.open(version)
      return (
        (await cache.match(e.request.mode === 'navigate' ? './' : e.request)) ||
        Response.error()
      )
    })
  )
}
