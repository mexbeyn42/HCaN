// Statik yayın (GitHub Pages) için önbellek: önce cihazdaki kopya (bekleme olmasın).
// Her yayında sürüm değişir; yeni dosyalar arkadan indirilir ve bir sonraki açılışta kullanılır.
const SURUM = "__SURUM__", AD = "emir-" + SURUM, OZET = /*OZET*/{}; // özetleri arac/paket.js yazar
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(AD);
  const al = async (f, o) => { const r = await fetch(...(o ? [f] : [f + "?v=" + SURUM, { cache: "reload" }])); if (!r.ok) throw new Error(f + " " + r.status); return r; };
  // Özeti değişmeyen dosya önceki sürümün önbelleğinden kopyalanır, yeniden indirilmez.
  const once = [];
  for (const k of await caches.keys()) if (k.startsWith("emir-") && k !== AD) { const o = await caches.open(k), z = await o.match("ozet.json"); if (z) once.push([o, await z.json()]); }
  const getir = async f => {
    if (OZET[f]) for (const [o, z] of once) if (z[f] === OZET[f]) { const r = await o.match(f); if (r) return r; }
    // Paketin adı içeriğinin özetidir: adı aynıysa yeniden indirilmez.
    if (/^paket-/.test(f)) for (const [o] of once) { const r = await o.match(f); if (r) return r; }
    return al(f, /^paket-/.test(f));
  };
  const s = await al("./"), h = await s.clone().text(), st = await getir("stil.css"), css = await st.clone().text();
  await c.put("./", s); await c.put("stil.css", st);
  const l = [...Object.keys(OZET).filter(f => f.startsWith("kitap/")), "karsilama.svg", "harita-veri.js", ...["turkce", "matematik", "fen", "sosyal", "ingilizce", "din", "insan", "trafik", "sanat"].map(d => `makale-${d}.js`), ...h.matchAll(/(?:src|href)="([\w\/.-]+\.(?:js|css|png|webp|webmanifest))"/g), ...css.matchAll(/url\(([\w\/.-]+\.woff2)\)/g)].map(m => typeof m === "string" ? m : m[1]);
  await Promise.all([...new Set(l)].filter(f => f !== "stil.css").map(async f => c.put(f, await getir(f))));
  await c.put("ozet.json", new Response(JSON.stringify(OZET)));
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  // Bir önceki sürüm durur: o sırada açık olan sayfa eski dosyalarını bulabilsin.
  const l = (await caches.keys()).filter(k => k.startsWith("emir-") && k !== AD);
  for (const k of l.slice(0, -1)) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(AD), var_ = await c.match(e.request, { ignoreSearch: true }) || (/\/paket-\w+\.js$/.test(e.request.url) && await caches.match(e.request));
    if (var_) return var_;
    const r = await fetch(e.request); if (r.ok && !e.request.url.includes("?")) e.waitUntil(c.put(e.request, r.clone()));
    return r;
  })());
});

// ---- Uygulama kapalıyken gelen mesaj bildirimi (içerik taşımaz)
self.addEventListener("push", e => e.waitUntil((async () => {
  const acik = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).some(c => c.visibilityState === "visible");
  // Uygulama ekrandaysa uygulama içi bildirim yeter. Apple cihazlar her seferinde bildirim ister.
  const gorunur = acik && !/iPhone|iPad|Macintosh/.test(navigator.userAgent);
  // Vakti gelen iftar, kandil ya da bayram haberi varsa yazısı cihazdaki plandan okunur (sunucu yalnız uyandırır).
  try {
    const c = await caches.open("bilgin-plan"), r = await c.match("plan.json"), L = r ? await r.json() : [], s = Date.now() / 1000, x = L.filter(x => !x.g && x.t <= s + 60 && x.t > s - 300).pop();
    if (x) { x.g = 1; await c.put("plan.json", new Response(JSON.stringify(L))); if (gorunur) return; return await self.registration.showNotification(x.b, { body: x.m, icon: "ikon/okul3-192.png", badge: "ikon/okul3-192.png", tag: "plan-" + x.t }); }
  } catch {}
  if (gorunur) return;
  await self.registration.showNotification("Bilgin", { body: "Yeni bildirimin var.", icon: "ikon/okul3-192.png", badge: "ikon/okul3-192.png", tag: "emir-mesaj", renotify: true });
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
