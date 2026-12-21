importScripts('core.js');
// Change this name with every release: files already saved under it are not fetched again.
const CACHE = 'taqweem-v2';
const FILES = ['./', 'index.html', 'style.css', 'core.js', 'prayers.js', 'parse.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const FONT = 'https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600&display=swap';

// Weak connections: try each file a few times, and keep what arrived for the next attempt.
async function save(c, f) {
  if (await c.match(f)) return;
  for (let n = 1; ; n++) {
    try {
      const res = await fetch(new Request(f, { cache: 'reload' }), { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(f + ' ' + res.status);
      return await c.put(f, res);
    } catch (e) { if (n === 4) throw e; await new Promise(ok => setTimeout(ok, n * 700)); }
  }
}
// The font is a bonus: if it cannot be saved the app still installs and uses the system font.
async function saveFont(c) {
  try {
    const css = await fetch(FONT);
    if (!css.ok) return;
    const urls = [...new Set((await css.clone().text()).match(/https:\/\/fonts\.gstatic\.com[^)'"]+/g) || [])];
    await c.put(FONT, css);
    await c.addAll(urls);
  } catch {}
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(FILES.map(f => save(c, f)));
  await saveFont(c);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('taqweem-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(e.request, { ignoreVary: true, ignoreSearch: e.request.mode === 'navigate' });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch (err) { if (e.request.mode === 'navigate') return c.match('./'); throw err; }
  })());
});
self.addEventListener('periodicsync', e => { if (e.tag === 'reminders') e.waitUntil(announce(self.registration)); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL('./#' + e.notification.data.date, self.registration.scope).href;
  e.waitUntil((async () => {
    const [w] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (!w) return self.clients.openWindow(url);
    await w.focus();
    w.postMessage({ date: e.notification.data.date });
  })());
});
