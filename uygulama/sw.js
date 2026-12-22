// Statik yayın (GitHub Pages) için önbellek: önce cihazdaki kopya (bekleme olmasın).
// Her yayında sürüm değişir; yeni dosyalar arkadan indirilir ve bir sonraki açılışta kullanılır.
const SURUM = "__SURUM__", AD = "emir-" + SURUM;
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(AD), al = async f => { const r = await fetch(f + "?v=" + SURUM, { cache: "reload" }); if (!r.ok) throw new Error(f + " " + r.status); return r; };
  const h = await (await al("./")).text(), css = await (await al("stil.css")).text();
  const l = ["kapak.svg", "harita-veri.js", ...h.matchAll(/(?:src|href)="([\w\/.-]+\.(?:js|css|png|webp|webmanifest))"/g), ...css.matchAll(/url\(([\w\/.-]+\.woff2)\)/g)].map(m => typeof m === "string" ? m : m[1]);
  await Promise.all(["./", ...new Set(l)].map(async f => c.put(f, await al(f))));
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("emir-") && k !== AD) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(AD), var_ = await c.match(e.request, { ignoreSearch: true });
    if (var_) return var_;
    const r = await fetch(e.request); if (r.ok && !e.request.url.includes("?")) e.waitUntil(c.put(e.request, r.clone()));
    return r;
  })());
});

// ---- Uygulama kapalıyken gelen mesaj bildirimi (içerik taşımaz)
self.addEventListener("push", e => e.waitUntil((async () => {
  const acik = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).some(c => c.visibilityState === "visible");
  // Uygulama ekrandaysa uygulama içi bildirim yeter. Apple cihazlar her seferinde bildirim ister.
  if (acik && !/iPhone|iPad|Macintosh/.test(navigator.userAgent)) return;
  await self.registration.showNotification("Bilgin", { body: "Yeni bildirimin var.", icon: "ikon/bilgin2-192.png", badge: "ikon/bilgin2-192.png", tag: "emir-mesaj", renotify: true });
})()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const l = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const c = l.find(c => c.url.startsWith(self.registration.scope));
    if (c) { await c.focus(); return c.navigate(self.registration.scope + "#bildirim").catch(() => {}); }
    return self.clients.openWindow(self.registration.scope + "#bildirim");
  })());
});
