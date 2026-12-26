// Keeps the game playable offline. build.mjs fills in the version and the file list.
const VERSION = 'aaf9dbb2634e', PREFIX = 'little-lives-', CACHE = PREFIX + VERSION;
const FILES = ["./","manifest.webmanifest","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-192.png","icons/maskable-512.png"];

self.addEventListener('install', e => e.waitUntil((async () => {
  const got = await Promise.all(FILES.map(async f => {
    const r = await fetch(new Request(f, { cache: 'reload' }));
    if (!r.ok) throw new Error(f + ' ' + r.status);
    return [f, r];
  }));
  // right after a release the server may still hand out the previous page: then give up and try again on the next visit
  const page = got.find(([f]) => f === './')[1];
  if (!(await page.clone().text()).includes(`content="${VERSION}"`)) throw new Error('The new version is not fully online yet');
  const c = await caches.open(CACHE);
  await Promise.all(got.map(([f, r]) => c.put(f, r)));
  // safe for a running game: it is already loaded completely, so it only meets the new version on its next start
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./'));
    return hit || fetch(e.request);
  })());
});
