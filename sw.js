// Statik yayın (GitHub Pages) için önbellek: önce cihazdaki kopya (bekleme olmasın).
// Her yayında sürüm değişir; yeni dosyalar arkadan indirilir ve bir sonraki açılışta kullanılır.
const SURUM = "e499fa9", AD = "emir-" + SURUM, OZET = {"harita-veri.js":"fc1870e6c2","harita2-veri.js":"72de702e56","ikon/logo-ust2.webp":"2ec943e290","ikon/okul3-192.png":"605b14298d","ikon/okul3-192.webp":"2a54597147","ikon/okul3-512.png":"4841138011","ikon/okul3-apple-180.png":"4a7f640eb5","ikon/okul4-maske-512.png":"e8087665eb","ikonlar.js":"abb1d7ab33","karsilama.svg":"87b36a1648","kitap/andersen.json":"173dca4257","kitap/dede-korkut.json":"f59cf583ef","kitap/hayvan-masallari.json":"1536e1eac9","kitap/keloglan.json":"f39c43e0ca","kitap/liste.json":"c3a10d8077","kitap/nasreddin-hoca.json":"0cb74ca31c","kitap/omer-seyfettin.json":"f266c6b155","kitap/pinokyo.json":"3bbcd39221","makale-din.js":"e7a3475ea6","makale-fen.js":"010006d1af","makale-ingilizce.js":"0885b0c7fb","makale-insan.js":"4b60a6879a","makale-matematik.js":"60aa54e4de","makale-sanat.js":"2e7ecba54a","makale-sosyal.js":"060f354d12","makale-trafik.js":"2c363cd843","makale-turkce.js":"bb25ba2efa","manifest.webmanifest":"3a562aed14","paket-126c03c455.js":"126c03c455","paket-b48335d83f.js":"b48335d83f","sozluk-buyuk.js":"43d022743b","stil.css":"1bd8f7ea4a","yazi/baloo-2-latin-700-normal.woff2":"8e7ffc9b99","yazi/baloo-2-latin-ext-700-normal.woff2":"c813752d17","yazi/nunito-latin-400-normal.woff2":"a5906e15ce","yazi/nunito-latin-700-normal.woff2":"fa89300b9b","yazi/nunito-latin-800-normal.woff2":"2363d3ed03","yazi/nunito-latin-ext-400-normal.woff2":"67250a41de","yazi/nunito-latin-ext-700-normal.woff2":"0a4e4a02e1","yazi/nunito-latin-ext-800-normal.woff2":"39f54b55b8"}; // özetleri arac/paket.js yazar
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
