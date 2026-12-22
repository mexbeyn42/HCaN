// Statik yayın (GitHub Pages) için çevrimdışı önbellek: önce internet, yoksa kayıtlı kopya.
const AD = "emir-statik";
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(AD), oku = async f => (await fetch(f, { cache: "reload" })).text();
  const h = await oku("./"), css = await oku("stil.css");
  const l = ["kapak.svg", "harita-veri.js", ...h.matchAll(/(?:src|href)="([\w\/.-]+\.(?:js|css|png|webp|webmanifest))"/g), ...css.matchAll(/url\(([\w\/.-]+\.woff2)\)/g)].map(m => typeof m === "string" ? m : m[1]);
  await c.addAll(["./", ...new Set(l)]); await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  // İnternet 3 saniyede cevap vermezse kayıtlı kopya gösterilir; cevap gelince kopya yenilenir.
  const ag = fetch(e.request).then(async r => { if (r.ok) { const k = r.clone(); await (await caches.open(AD)).put(e.request, k); } return r; });
  const kayitli = () => caches.match(e.request, { ignoreSearch: true });
  e.waitUntil(ag.catch(() => {}));
  e.respondWith(Promise.race([ag, new Promise(t => setTimeout(async () => { const c = await kayitli(); if (c) t(c); }, 3000))]).catch(async () => (await kayitli()) || Response.error()));
});

// ---- Uygulama kapalıyken gelen mesaj bildirimi (içerik taşımaz)
self.addEventListener("push", e => e.waitUntil((async () => {
  const acik = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).some(c => c.visibilityState === "visible");
  // Uygulama ekrandaysa uygulama içi bildirim yeter. Apple cihazlar her seferinde bildirim ister.
  if (acik && !/iPhone|iPad|Macintosh/.test(navigator.userAgent)) return;
  await self.registration.showNotification("EMİR", { body: "Yeni mesajın var.", icon: "ikon/192.png", badge: "ikon/192.png", tag: "emir-mesaj", renotify: true });
})()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const l = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const c = l.find(c => c.url.startsWith(self.registration.scope));
    if (c) { await c.focus(); return c.navigate(self.registration.scope + "#sohbet").catch(() => {}); }
    return self.clients.openWindow(self.registration.scope + "#sohbet");
  })());
});
