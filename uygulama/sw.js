// Statik yayın (GitHub Pages) için çevrimdışı önbellek: önce internet, yoksa kayıtlı kopya.
const AD = "emir-statik";
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(AD), oku = async f => (await fetch(f, { cache: "reload" })).text();
  const h = await oku("./"), css = await oku("stil.css");
  const l = ["kapak.svg", ...h.matchAll(/(?:src|href)="([\w\/.-]+\.(?:js|css|png|webmanifest))"/g), ...css.matchAll(/url\(([\w\/.-]+\.woff2)\)/g)].map(m => typeof m === "string" ? m : m[1]);
  await c.addAll(["./", ...new Set(l)]); await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(AD).then(c => c.put(e.request, k))); } return r; })
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
