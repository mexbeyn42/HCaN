// uygulama/ kopyasını kendi sunucumuza uyarlar. Aranan yazı bulunamazsa durur: uygulama değişince yama sessizce bozulmasın.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const YENI = "https://bilgin.tkbilgin.com/", ESKI = "https://mexbeyn42.github.io/HCaN/";
const gez = (k, d = "") => fs.readdirSync(path.join(k, d), { withFileTypes: true }).flatMap(x => x.isDirectory() ? gez(k, path.join(d, x.name)) : [path.join(d, x.name)]);
if (process.argv[2] === "denetle") {
  const k = process.argv[3], kotu = [];
  for (const f of gez(k)) if (/\.(js|html|css|webmanifest)$/.test(f)) for (const m of fs.readFileSync(path.join(k, f), "utf8").matchAll(/.{0,60}(supabase|github|HCaN|PostgreSQL|SQL Editor|kurulum\.sql).{0,60}/gi)) if (!/window\.supabase|npm paketi|hcan kim/.test(m[0])) kotu.push(f + ": " + m[0]);
  const h = fs.readFileSync(path.join(k, "index.html"), "utf8"), izin = h.match(/script-src [^;]*/)[0];
  for (const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)) if (!izin.includes(crypto.createHash("sha256").update(m[1]).digest("base64"))) kotu.push("satır içi betik izinli değil");
  if (kotu.length) { console.error("KALANLAR:\n" + kotu.join("\n")); process.exit(1); } console.log("denetim tamam"); process.exit(0);
}
const K = process.argv[2], oku = f => fs.readFileSync(path.join(K, f), "utf8"), yaz = (f, s) => fs.writeFileSync(path.join(K, f), s);
/** l: [aranan, yeni, birden çok olabilir mi] */
function yama(f, l) {
  let s = oku(f);
  for (const [a, b, cok] of l) {
    const n = typeof a === "string" ? s.split(a).length - 1 : [...s.matchAll(new RegExp(a.source, "g" + a.flags.replace("g", "")))].length;
    if (!n || n > 1 && !cok) throw new Error(`${f}: ${n} kez bulundu: ${a}`);
    s = typeof a === "string" ? s.split(a).join(b) : s.replace(a, () => b);
  }
  yaz(f, s);
}
/** bas'tan son'a kadar olan yeri (son hariç) değiştirir. */
function ara(f, bas, son, yeni) { const s = oku(f), i = s.indexOf(bas), j = s.indexOf(son, i + 1); if (i < 0 || j < 0 || s.indexOf(bas, i + 1) >= 0) throw new Error(`${f}: aralık bulunamadı: ${bas}`); yaz(f, s.slice(0, i) + yeni + s.slice(j)); }

const acik = oku("ayar.js").match(/yonetici: \{ x: "[^"]+", y: "[^"]+" \}/)[0];
yaz("ayar.js", `// Sunucu bağlantısı: uygulamanın yanındaki api klasörü.
// yonetici: mesajla onayda kullanılan açık anahtar. Gizli yarısı yalnızca yöneticidedir, buraya yazılmaz.
const AYAR = { url: new URL("api/", document.baseURI).href, anahtar: "yerel", ${acik} };
`);
fs.unlinkSync(path.join(K, "supabase.js"));
// Yazı tipi forumla aynı (Poppins, Türkçe harf kümesi): altı dosya yerine üç küçük dosya iner.
for (const f of fs.readdirSync(path.join(K, "yazi"))) if (/^(nunito|baloo)/.test(f)) fs.unlinkSync(path.join(K, "yazi", f));
for (const a of [400, 600, 700]) fs.copyFileSync(path.join(__dirname, "yazi", `poppins-${a}-tr.woff2`), path.join(K, "yazi", `poppins-${a}-tr.woff2`));
yama("uygulama.js", [['font-family="Nunito,sans-serif"', 'font-family="Poppins,sans-serif"', 1]]);
// Forum görünümü ve konu altındaki yorumlar (forum.css, yorum.js)
ara("uygulama.js", "function ana() {", "function konuS(", fs.readFileSync(path.join(__dirname, "sayfa.js"), "utf8"));
// Hareketler Windows'un "animasyon kapalı" ayarına bakmaz; kapatmak isteyen Kişiselleştirme > Hareketler'i kullanır.
const hareketAc = c => { let i; const b = /@media ?\(prefers-reduced-motion: ?reduce\) ?\{/; while ((i = c.search(b)) > -1) { let j = c.indexOf("{", i) + 1, d = 1; while (d) d += { "{": 1, "}": -1 }[c[j++]] || 0; c = c.slice(0, i) + c.slice(j); } return c; };
yama("ekstra.js", [[` || matchMedia("(prefers-reduced-motion:reduce)").matches`, ``]]);
yaz("editor.js", fs.readFileSync(path.join(__dirname, "editor.js"), "utf8")); yaz("yorum.js", fs.readFileSync(path.join(__dirname, "yorum.js"), "utf8")); yaz("stil.css", hareketAc(oku("stil.css")).replace(/^@font-face[^\n]*\n/gm, "").replaceAll('"Baloo 2"', "Poppins").replaceAll("Nunito", "Poppins") + "\n" + fs.readFileSync(path.join(__dirname, "forum.css"), "utf8"));
yama("yonetim.js", [[`  ["rehber", "Üyeler listesi",`, `  ["yorum", "Yorumlar", "Konuların altındaki yorumları görme ve yazma", "sohbet", () => false, () => [".yrm"]],\n  ["rehber", "Üyeler listesi",`],
  [`"Şikâyet edilen mesajlar.", "ara"]`, `"Şikâyet edilen mesajlar.", "ara"], ["yorum", "Konu yorumları", "Bütün yorumlar; rapor edilenleri incele, düzenle, sil.", "istek"]`],
  [/const SEKME = \{/, `const SEKME = {\n  yorum: yp => App.yorum.panel(yp),`]]);
yama("index.html", [
  ["<title>Bilgin</title>", `<title>Bilgin: 1-12. Sınıf Konu Anlatımı, Testler ve Denemeler</title>
<link rel="canonical" href="https://bilgin.tkbilgin.com/">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"Bilgin","url":"https://bilgin.tkbilgin.com/","applicationCategory":"EducationalApplication","operatingSystem":"Android, iOS, Windows","inLanguage":"tr","description":"İlkokul, ortaokul ve lise öğrencileri için sesli konu anlatımı, testler ve denemeler.","audience":{"@type":"EducationalAudience","educationalRole":"student"},"educationalLevel":"1-12. sınıf"}</script>`],
  [`content="İlkokul 4. sınıf: konular, sesli anlatım, testler ve denemeler."`, `content="İlkokul, ortaokul ve lise öğrencileri için sesli konu anlatımı, testler, denemeler ve hikâye kitapları. Telefon, tablet ve bilgisayarda çalışır."`],
  [/<link rel="preconnect" href="https:\/\/xuibvrqkqtcyhtlltbdy[^\n]*\n/, ""], [" wss://xuibvrqkqtcyhtlltbdy.supabase.co", ""], [" https://xuibvrqkqtcyhtlltbdy.supabase.co", "", 1], [" https://api.github.com", ""],
  [`<script src="konum.js"></script>`, `<script src="konum.js"></script>\n<script src="editor.js"></script>\n<script src="yorum.js"></script>\n<script src="ozellik.js"></script>`],
  [`<script src="uygulama.js"></script>`, `<script src="uygulama.js"></script>\n<script src="sinif.js"></script>\n<script src="alt.js"></script>\n<script src="foto.js"></script>`],
  [`<script src="supabase.js"></script>`, `<script src="istemci.js"></script>`], [ESKI, YENI, 1],
]);
for (const x of fs.readdirSync(path.join(K, "p"))) yama("p/" + x, [[ESKI, YENI, 1]]);
// Telefona kurulunca çıkan simge ve koyu açılış ekranı (uygulamanın içindeki logolar değişmez)
for (const b of ["180", "192", "512", "maske-512"]) fs.copyFileSync(path.join(__dirname, `uygulamalar/ikon/bilgin-${b}.png`), path.join(K, `ikon/bilgin-${b}.png`));
// Üst logo: yazı ve dönen halka ayrı çizim (logo/yap.py); resmi ikiye bölünce K'nın köşesi halkayla dönüyordu.
{ const L = JSON.parse(fs.readFileSync(path.join(__dirname, "logo/css.json"), "utf8")), svg = u => decodeURIComponent(u.slice(u.indexOf(",") + 1, -2));
  yaz("ikon/logo-yazi.svg", svg(L.yazi)); yaz("ikon/logo-halka.svg", svg(L.halka)); fs.unlinkSync(path.join(K, "ikon/logo-ust2.webp"));
  yama("index.html", [['<img src="ikon/logo-ust2.webp" alt="Tek Bilgin" width="77" height="28"><img class="gc" src="ikon/logo-ust2.webp" alt="" width="77" height="28">', '<img src="ikon/logo-yazi.svg" alt="Tek Bilgin" width="82" height="28"><img class="gc" src="ikon/logo-halka.svg" alt="" width="82" height="28">']]);
  yama("stil.css", [["header .lo{display:grid;flex:0 1 77px}header .lo img{grid-area:1/1;clip-path:inset(0 33% 0 0)}header .lo .gc{clip-path:inset(0 0 0 67%);transform-origin:83.3% 50.4%}", `header .lo{display:grid;flex:0 1 82px}header .lo img{grid-area:1/1;width:100%;max-width:82px}header .lo{position:relative;animation:gri 1.1s ease-in-out .3s both}header .lo .gc{transform-origin:${L.kok};animation:halka 9s cubic-bezier(.45,0,.3,1) infinite}header .logo .lo.gri .gc{animation:tur .9s cubic-bezier(.45,0,.3,1),halka 9s cubic-bezier(.45,0,.3,1) 1s infinite}header .logo .lo.tg-a:not(.gri) .gc{animation:tg-l 5s 1.5s,halka 9s cubic-bezier(.45,0,.3,1) 7s infinite}header .logo:has(.tb-gun){overflow:visible}html:not([data-gun]) header .lo>:is(.tb-gun,.tg-t){display:none}@keyframes halka{0%,1%{transform:none}11%,to{transform:rotate(360deg)}}[data-theme=dark] header .lo .gc{filter:brightness(1.6)}@media (hover:hover){header .logo:hover .gc{animation:tur .9s cubic-bezier(.45,0,.3,1)}}`]]); }
// Özel gün süsü forumdaki dosyadan üretilir (kisisel/gun.js); tarih listesi tek yerde, kisisel/on.js içindedir.
const GUN = (() => { let g = fs.readFileSync(path.join(__dirname, "kisisel/gun.js"), "utf8");
  for (const [x, y] of [[".p-nav-smallLogo a,.tb-logo", "header .lo"], [".tb-logo.tg-a>i{", "header .lo.tg-a>img{"], [".tb-logo>i{", "header .lo>img{"],
    // Uygulama üst çubuğu "bilgin-ust8" ile saklayıp geri koyar: içindeki eski süs silinir, yenisi stiliyle kurulur.
    ['if (!l || l.querySelector(".tb-gun")) return;', 'if (!l) return; l.querySelectorAll(".tb-gun,.tg-t").forEach(x => x.remove()); l.classList.remove("tg-a", "gri"); document.documentElement.dataset.gun = m;']]) { if (g.split(x).length !== 2) throw new Error("gun.js: " + x); g = g.replace(x, y); }
  yaz("gun.js", g); const o = fs.readFileSync(path.join(__dirname, "kisisel/on.js"), "utf8").match(/function gun\(\)\{[\s\S]*?appendChild\(G\)\}/)[0], u = '"/forum/js/tekbilgin/gun.js?v=__G__"';
  if (!o.includes(u)) throw new Error("on.js: gun yolu"); return `(function(){var G,h=document.documentElement;${o.replace(u, `"gun.js?v=${crypto.createHash("sha256").update(g).digest("hex").slice(0, 8)}"`)}gun()})();\n`; })();
yama("sw.js", [["ikon/okul3-192.png", "ikon/bilgin-192.png?v=4", 1]]);
yama("index.html", [["ikon/okul3-apple-180.png", "ikon/bilgin-180.png?v=4"], [`<link rel="icon" type="image/png" href="ikon/okul3-192.png">`, `<link rel="icon" type="image/png" href="ikon/bilgin-192.png?v=4">`]]);
// Karşılama resmi betikler beklenmeden inmeye başlar (yalnız giriş yapmamış ziyaretçide).
const ONYUKLE = `if(document.documentElement.classList.contains("kapida")){const l=document.createElement("link");l.rel="preload";l.as="image";l.href="karsilama.svg";document.head.append(l)}\n`;
// Varsayılan boyut "Küçük"; uygulama olarak açılınca bütün telefonlarda aynı ölçü. Satır içi betiğin izin özeti yenilenir.
{ const oz = x => "'sha256-" + crypto.createHash("sha256").update(x).digest("base64") + "'", h = oku("index.html"), e = h.match(/<script>([\s\S]*?)<\/script>/)[1];
  const y = e.replace(`{ k: .8, b: 1, c: 1.12 }[localStorage.getItem("sinif4-yazi")]`, `{ n: .9, b: 1, c: 1.12 }[localStorage.getItem("sinif4-yazi")] || .8`) + ["olcu", "gecis"].map(x => fs.readFileSync(path.join(__dirname, `kisisel/${x}.js`), "utf8")).concat(GUN, ONYUKLE).join("");
  if (!h.includes(oz(e)) || !y.includes("n: .9")) throw new Error("index.html: satır içi betik bulunamadı"); yaz("index.html", h.replace(e, () => y).replace(oz(e), () => oz(y))); }
// Saklanan üst çubuk geri konurken logo hep güncel sayfadan gelir (eski kayıtta tek parça resim ya da süs kalmış olabilir).
{ const oz = x => "'sha256-" + crypto.createHash("sha256").update(x).digest("base64") + "'", h = oku("index.html"), e = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]).filter(x => x.includes("bilgin-ust8")), u = "u.firstElementChild.innerHTML = h;";
  if (e.length !== 1 || !h.includes(oz(e[0])) || e[0].split(u).length !== 2) throw new Error("index.html: üst çubuk betiği bulunamadı");
  const y = e[0].replace(u, `const l = u.querySelector(".lo"); ${u} u.querySelector(".lo")?.replaceWith(l);`); yaz("index.html", h.replace(e[0], () => y).replace(oz(e[0]), () => oz(y))); }
// Giriş ekranı, betikler inmeden hazır durur (giris.html: canlıdaki #app içeriğinin kopyası; uygulama açılınca aynısını kendisi çizer).
{ const oz = x => "'sha256-" + crypto.createHash("sha256").update(x).digest("base64") + "'", h = oku("index.html"), e = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]).filter(x => x.includes("Üyenin sayfası"));
  if (e.length !== 1 || !h.includes(oz(e[0]))) throw new Error("index.html: üye sayfası betiği bulunamadı");
  const y = e[0] + `if (document.documentElement.classList.contains("kapida") && /^#?(ana)?$/.test(location.hash)) { document.getElementById("app").innerHTML = document.getElementById("krsT").innerHTML; document.getElementById("ust").hidden = false; }\n`;
  yaz("index.html", h.replace("<script>" + e[0], () => `<template id="krsT">${fs.readFileSync(path.join(__dirname, "giris.html"), "utf8").trim()}</template>\n<script>` + y).replace(oz(e[0]), () => oz(y))); }
yama("uygulama.js", [[`{ k: .8, b: 1, c: 1.12 }[ayar.get("sinif4-yazi")] || .9`, `{ n: .9, b: 1, c: 1.12 }[ayar.get("sinif4-yazi")] || .8`]]);
yama("kisisel.js", [[`["k", "Küçük"], ["", "Normal"]`, `["k", "Küçük"], ["n", "Normal"]`], [`v === "light" ? "" : v; };`, `v === "light" ? "" : k === "sinif4-yazi" && !v ? "k" : v; };`]]);
yama("manifest.webmanifest", [["ikon/okul3-192.png", "ikon/bilgin-192.png?v=4"], ["ikon/okul3-512.png", "ikon/bilgin-512.png?v=4"], ["ikon/okul4-maske-512.png", "ikon/bilgin-maske-512.png?v=4"], [`"background_color": "#eaf0f7"`, `"background_color": "#212121"`]]);
for (const x of ["acilis-bilgin.webp", "guc.webp", "imza.svg"]) fs.copyFileSync(path.join(__dirname, "uygulamalar/ikon", x), path.join(K, "ikon", x)); // dönen işaretli açılış ekranı (kisisel/gecis.js)
for (const x of ["okul3-apple-180.png", "okul3-512.png", "okul4-maske-512.png"]) fs.unlinkSync(path.join(K, "ikon", x));
fs.appendFileSync(path.join(K, "stil.css"), `
#app:has(>.acilis)~#alt{display:none}
#hf{padding:10px 12px}
#app .kut>h3:not(:first-child){margin:14px 0 4px!important;padding:6px 12px!important}
#ust #zp>header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 6px 5px 14px}
`);
// Mesaj ekleri "Tek Download" kartıyla görünür (tek-download/bilgin).
{ const tdl = u => fs.readFileSync(path.join(__dirname, "tek-download/bilgin/ek-kart." + u), "utf8");
  yama("sohbet.js", [["{ u: data.signedUrl, t: Date.now() }", "{ u: data.signedUrl, t: Date.now(), b: data.boyut, z: data.zaman }"], [/x\.innerHTML = \/\\\.pdf\$\/\.test\(yol\)[^\n]*/, "x.innerHTML = ekKart(yol, a, x.dataset.ad);"], ["const adresler = new Map();", tdl("js") + "const adresler = new Map();"]]);
  fs.appendFileSync(path.join(K, "stil.css"), tdl("css")); }
// Bağımsız Android uygulamasında sesli okuma telefonun motoruyla yapılır; köprüsü olmayan eski uygulama güncellemeye yönlendirilir.
yama("ses.js", [["const Ses = {", fs.readFileSync(path.join(__dirname, "kisisel/ses-kopru.js"), "utf8") + "const Ses = {"],
  ["<p>Bu tarayıcı sesli okumayı desteklemiyor.</p>\"", "<p>\" + (/TekBilgin\\//.test(navigator.userAgent) ? 'Sesli dinlemek için <a href=\"https://www.tkbilgin.com/indir/\">uygulamayı güncelle</a>.' : \"Bu tarayıcı sesli okumayı desteklemiyor.\") + \"</p>\""]]);
// Bağımsız Android uygulamasında bildirim: giriş yapınca kendiliğinden açılır (düğmeyle kapatan hariç), vakit haberlerini telefon kendisi gösterir.
yama("sohbet.js", [['const olur = () => "serviceWorker"', fs.readFileSync(path.join(__dirname, "kisisel/bildirim-kopru.js"), "utf8") + 'const olur = () => "serviceWorker"'],
  ["await a.unsubscribe(); } return bildirimKutu(el);", 'await a.unsubscribe(); } if (window.TekBildirim) { TekBildirim.plan("[]"); ayar.set("bilgin-app-bildirim", "0"); } return bildirimKutu(el);'],
  ["{ await ac(); return bildirimKutu(el); }", '{ await ac(); if (window.TekBildirim) ayar.set("bilgin-app-bildirim", "1"); return bildirimKutu(el); }'],
  ['const r = await cagir({ is: "deneme" });', 'const r = await cagir({ is: "deneme" }); window.TekBildirim?.yokla();'],
  ["Gönderildi. Birkaç saniye içinde gelmeli; uygulamayı arka plana alıp da deneyebilirsin.", '" + (window.TekBildirim ? "Gönderildi. Uygulamadan çık; bir iki dakika içinde gelir." : "Gönderildi. Birkaç saniye içinde gelmeli; uygulamayı arka plana alıp da deneyebilirsin.") + "'],
  ["const a = await abonelik().catch(() => null); if (!a) return;", 'const a = await abonelik().catch(() => null); if (!a) { if (id && window.TekBildirim && ayar.get("bilgin-app-bildirim") !== "0" && Notification.permission !== "denied") ac().catch(() => {}); return; }']]);
yama("takvim.js", [["im = JSON.stringify(L.map(x => [x.t, x.b]));", 'im = JSON.stringify(L.map(x => [x.t, x.b])); if (window.TekBildirim) return ayar.get("bilgin-app-bildirim") === "0" || Notification.permission !== "granted" ? undefined : TekBildirim.plan(JSON.stringify(L.map(({ t, b, m }) => ({ t, b, m }))));'],
  ["if (!x.ic && typeof Notification", "if (!window.TekBildirim && !x.ic && typeof Notification"]]);
yama("sw.js", [
  ["// Statik yayın (GitHub Pages) için önbellek:", "// Önbellek:"],
  [`!e.request.url.startsWith(self.registration.scope)) return;`, `!e.request.url.startsWith(self.registration.scope) || /^(api\\/|sinif\\/|kur\\.php|robots\\.txt)/.test(e.request.url.slice(self.registration.scope.length))) return;`],
]);

const EKSIK = "Sunucudaki dosyalar eksik; uygulamayı FTP ile yeniden yükle.";
for (const f of fs.readdirSync(K).filter(f => f.endsWith(".js"))) {
  const s = oku(f), y = s.replace(/(Ayrıntılı bölümler için|Süre sayacı için|Bağlı kişiler için|Resim, bilgi ve e-posta değiştirmek için)? ?(SQL Editor'de )?supabase\/kurulum\.sql dosyasını( SQL Editor'de)?( bir kez)? çalıştır\./g, m => (/^ /.test(m) ? " " : "") + EKSIK)
    .replace(/<b>Bir kez kurulum gerekiyor:<\/b> Supabase'de SQL Editor'ü aç,.*?Sonra buradan yayınlayabilirsin\./, EKSIK)
    // Yalnız açıklama satırları
    .replace(/^ *\/\/ .*(supabase|github).*$/gim, m => m.replace(/ \(supabase\/kurulum\.sql\)| \(metni Supabase'deki "Magic Link" şablonunda\)|;? ?bağlantı ayar\.js içindedir/g, "").replace(/ Sunucu tarafı: supabase\/kurulum\.sql\./, "").replace(/^\/\/ Sunucu tarafı: supabase\/kurulum\.sql\./, "// Sunucu tarafı: api klasörü.").replace(/Supabase Realtime/, "kısa aralıklı yoklama").replace(/Supabase'de/, "sunucuda").replace(/Supabase/g, "Sunucu"));
  if (y !== s) yaz(f, y);
}
ara("uyelik.js", "function kurAdim() {", "const kurIc = ", "");
yaz("uyelik.js", fs.readFileSync(path.join(__dirname, "uygulamalar/kur.js"), "utf8") + oku("uyelik.js"));
yama("uyelik.js", [
  ["Bilgiler uygulamanın Supabase veritabanında durur", "Bilgiler bu sitenin kendi sunucusundaki veritabanında durur"],
  // Yeni sürüm arkada inince eski kopya ekranda kalmasın: panelde ya da uygulama arkadayken kendisi yenilenir, yoksa düğme çıkar (yarım kalan test ya da mesaj silinmesin).
  [`navigator.serviceWorker?.register("sw.js").catch(() => {}), 2500);`, `navigator.serviceWorker?.register("sw.js").then(r => { const bak = () => { if (!document.hidden && navigator.onLine) r.update().catch(() => {}); }; document.addEventListener("visibilitychange", bak); setInterval(bak, 18e5); }).catch(() => {}), 2500);
  if (navigator.serviceWorker?.controller) navigator.serviceWorker.addEventListener("controllerchange", () => {
    if ($("#yenisur")) return; const yaziyor = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") || [...document.querySelectorAll("textarea")].some(x => x.value);
    if ((document.hidden || /^#panel/.test(location.hash)) && !yaziyor() && !app.querySelector("#soru,#tek,.oy-saha")) return location.reload();
    const d = document.createElement("button"); d.type = "button"; d.id = "yenisur"; d.className = "pri"; d.textContent = "Yeni sürüm hazır. Yenile"; d.style.cssText = "position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;box-shadow:0 4px 16px #0006"; d.onclick = () => location.reload(); document.body.append(d);
  });`],
  // Kurma yardımı /indir/ sayfasıyla aynı metinden gelir (uygulamalar/kur.js); uygulamanın içinde gösterilmez.
  ["const kurulu = () => ", `const kurulu = () => /TekBilgin\\//.test(navigator.userAgent) || (() => { try { return sessionStorage.getItem("tbUyg"); } catch { return null; } })() || `],
  ["</button>${kurAdim()}`;", "</button>${tbKurHtml(\"bilgin\")}<p><a href=\"https://www.tkbilgin.com/indir/#bilgin\">Bütün uygulamalar ve cihazlar</a></p>`;"],
  // E-postadaki bağlantı önce oturuma çevrilir; olmazsa nedeni yazılır.
  [`  const tur = GELEN.get("type"); let mesaj = "", hata = 0;`, `  const tur = GELEN.get("type"); let mesaj = "", hata = 0;\n  if (SB && GELEN.get("access_token")) { await SB.auth.getSession(); const h = SB.auth.baglantiSorunu(); if (h) { GELEN.delete("access_token"); GELEN.set("error", h); } }`],
  [`"Bu bağlantı kullanılmış veya süresi dolmuş. Giriş yapmayı dene."; hata = 1;`, `GELEN.get("error") === "ag" ? "İnternet bağlantısı yok. Bağlanınca e-postadaki bağlantıya yeniden dokun." : "Bu bağlantı kullanılmış veya süresi dolmuş. Giriş yapmayı dene."; hata = 1;`],
]);

// Sınıflar ve profil kartları (sinif.js, ozellik.js, alan.json)
yaz("sinif.js", fs.readFileSync(path.join(__dirname, "sinif.js"), "utf8")); yaz("ozellik.js", fs.readFileSync(path.join(__dirname, "ozellik.js"), "utf8").replace("/*ALAN*/{}", () => fs.readFileSync(path.join(__dirname, "alan.json"), "utf8")));
yama("uygulama.js", [["function git(kaydir = true) {", "function git(kaydir = true) {\n  if (App.sinifHazir) return void App.sinifHazir.then(() => { if (App.uye) App.menuCiz?.(); git(kaydir); });"], ["<p>Her denemede 6 temel dersten 30 soru vardır. Aynı deneme hep aynı soruları sorar.</p>", "<p>${ANA.length ? `Her denemede ${ANA.length} dersten ${ANA.length * 5} soru vardır. Aynı deneme hep aynı soruları sorar.` : \"Bu sınıfın ilk konuları hazırlanıyor; sorular eklenince denemeler burada açılır.\"}</p>"], ["0) / k.length / 3 * 100)", "0) / (k.length || 1) / 3 * 100)"], ["Array.from({ length: GENEL }", "Array.from({ length: App.denemeSay?.(GENEL) ?? GENEL }"], ["<h2>Ders denemeleri</h2>", "${App.sinavKutu?.(S) || \"\"}${App.cikmisKutu?.() || \"\"}<h2>Ders denemeleri</h2>"], ["  app.querySelectorAll(\"[data-gd]\")", "  App.sinavBagla?.(basla, kar);\n  app.querySelectorAll(\"[data-gd]\")"], ["window.App = { ", "window.App = { denemeDers: a => { ANA.length = 0; ANA.push(...a); sec = new Set(a); }, "]]);
yama("makale.js", [["const l = DERS.map(d => d.id), sira", "if (App.sinifHazir) await App.sinifHazir; const l = DERS.map(d => d.id), sira"], ["addEventListener(\"load\", () => { const bos", "addEventListener(\"load\", async () => { const bos"], ["const yaziYukle = d => yaziSoz[d] ||= new Promise(tamam => {", `const yaziYukle = d => yaziSoz[d] ||= App.sinif !== 4 ? App.sinifDosya(App.sinif + "-" + d + ".txt").then(t => { makale(d, t); return true; }).catch(() => { delete yaziSoz[d]; return false; }) : new Promise(tamam => {`]]);
yama("profil.js", [[`profiller = Object.fromEntries(j.l.map(p => [p.id, p]));`, `profiller = Object.fromEntries(j.l.map(p => [p.id, p])); if (j.sinif) App.sinifYaz(j.sinif);`],
  [/      <label class="al" for="sube">Sınıf \/ şube<input id="sube"[^\n]*\n/, ""], [`\${simge("kalkan")}<span>Admin</span>`, `\${simge("kalkan")}`]]);
yama("uyelik.js", [['$("#ust").hidden = !u && !ACIK;', '$("#ust").hidden = false; App.misafir(!u && !ACIK);']]);
yama("uyelik.js", [[`</select><small id="rn"></small></label>`, `</select><small id="rn"></small></label><label class="al" for="sinif">Sınıf<select id="sinif" name="sinif"><option value="">Sınıfını seç</option>\${App.sinifler(0)}</select><small>Dersler bu sınıfa göre açılır. Sonra profilinden değiştirebilirsin.</small></label>`],
  ["rol: v.rol, ...bulmaca", "rol: v.rol, sinif: v.sinif, ...bulmaca"], [`if (v.website) throw new Hata("Kayıt yapılamadı.");`, `if (v.website) throw new Hata("Kayıt yapılamadı."); if (!v.sinif) { $("#sinif").focus(); throw new Hata("Sınıfını seç."); } try { localStorage.setItem("bilgin-sinif", v.sinif); } catch {}`],
  ["4. sınıfın bütün dersleri tek yerde", "1-12. sınıf, bütün dersler tek yerde"], [`METIN = "4. sınıf öğrencilerine`, `METIN = "İlkokul, ortaokul ve lise öğrencilerine`]]);
yama("manifest.webmanifest", [["İlkokul 4. sınıf ders uygulaması", "1-12. sınıf ders uygulaması"]]);
yama("index.html", [["ilkokul 4. sınıf ders çalışma", "1-12. sınıf ders çalışma"], ["Turkish primary school grade 4 study app", "Turkish school study app for grades 1-12"], ["Bilgin · 4. sınıf ders", "Bilgin · 1-12. sınıf ders"]]);
// ---- Yönetim paneli: Supabase ve GitHub yerine bu sunucunun ölçümleri
const P = "yonetim.js";
yama(P, [
  [/, YOL = "https:\/\/github\.com[^"]*", EDITOR = "[^"]*"/, ""], [/const kur = `[^`]*`;/, `const kur = \`<div class="tip"><b>${EKSIK}</b></div>\`;`], [/const kur2 = `[^`]*`;/, `const kur2 = \`<div class="blk-i"><b>${EKSIK}</b></div>\`;`],
  [`const GH = "https://api.github.com/repos/mexbeyn42/HCaN", SQL2 = YOL, MB = 1048576;`, "const MB = 1048576;"],
  [`["supabase", "Supabase alanı"`, `["veritabani", "Veritabanı alanı"`], [`#panel-supabase">Supabase ayrıntıları`, `#panel-veritabani">Veritabanı ayrıntıları`, 1], ["|github|", "|"],
  ["const olcek = (ad, b, sinir, not, bag) => {", `const olcek = (ad, b, sinir, not) => { if (!sinir) return ds(ad + ":", boy(b) + (not ? " · " + not : ""));`], [` · <a href="\${bag}" target="_blank" rel="noopener">Aç</a></small>`, "</small>"],
  ["github().then(x => { g = x; }, () => { g = null; }).then(c)", "null"], ["sunucuAl().then(x => { j = x; }, x => { j = null; eksik", "sunucuAl().then(x => { j = x; g = x.site; }, x => { j = null; g = null; eksik"], ["/** İki kaynağı ayrı ayrı bekler: biri gecikse de öteki hemen görünür. */\n", ""],
  ["vt = j.vt / (500 * MB) * 100, bag", "vt = j.sinir.vt ? j.vt / j.sinir.vt * 100 : null, yer_ = j.site.b + j.dosya.b, bag"], [`[d(vt, 70, 90), "Veritabanı doluluğu"`, `vt == null ? ["iyi", "Veritabanı", boy(j.vt)] : [d(vt, 70, 90), "Veritabanı doluluğu"`],
  [`if (g !== undefined) L.push(g ? [d(g.site / (1024 * MB) * 100, 70, 90), "Yayındaki site", boy(g.site)] : ["orta", "GitHub", "şu an ulaşılamadı"]);`, `L.push([j.sinir.alan ? d(yer_ / j.sinir.alan * 100, 70, 90) : "iyi", "Site ve ekler", boy(yer_)]);`],
  [`<p class="blk-i">Sınırlar Supabase ve GitHub Pages\\'in ücretsiz planına göredir. GitHub depo sınırı bir öneridir.</p>`, ``],
  [`"PostgreSQL " + esc(j.surum.split(" ")[0]))`, `(/maria/i.test(j.surum) ? "MariaDB " : "MySQL ") + esc(j.surum.split("-")[0])) + ds("PHP sürümü:", esc(j.php))`], [`ds("Son yayın:", saat(Date.parse(g.son) / 1e3))`, `ds("Uygulama dosyaları:", saat(g.son))`],
  ["/** Supabase: doluluk,", "/** Veritabanı: doluluk,"], ["async supabase(yp) {", "async veritabani(yp) {"], [`const PRJ = "https://supabase.com/dashboard/project/xuibvrqkqtcyhtlltbdy", n_ =`, "const n_ ="], [/ \+ blok\("Supabase'de aç", `[^`]*`\)/, ""],
  [`olcek("Veritabanı", +j.vt, 500 * MB, "", PRJ + "/database/tables") + olcek("Dosya deposu", +j.dosya.b, 1024 * MB, n_(j.dosya.n) + " dosya", PRJ + "/storage/buckets")`, `olcek("Veritabanı", +j.vt, j.sinir.vt, "") + olcek("Mesaj ekleri", +j.dosya.b, 0, n_(j.dosya.n) + " dosya")`],
  [` + ds("Supabase'in kendi dosyaları:", boy(Math.max(0, j.vt - top)))`, ""], [` + '<p class="blk-i">Sınırlar ücretsiz plana göredir. Supabase\\'in kendi dosyaları silinemez; boş bir projede de yer kaplar.</p>'`, ""],
  [`blok("Supabase'deki artık kayıtlar"`, `blok("Veritabanındaki artık kayıtlar"`], [` + blok("GitHub", '<div id="tmg"><p class="blk-i">Bakılıyor…</p></div>')`, ""],
  ["/** Sunucudaki artık kayıtlar, bu cihazdaki önbellek ve GitHub'daki eski yayınlar. */", "/** Sunucudaki artık kayıtlar ve bu cihazdaki önbellek. */"],
]);
ara(P, "/** GitHub saatte 60 sorguya izin verir", "const sunucuAl = ", "");
ara(P, "const olcekler = (j, g) =>", "const OLAY = ", `const olcekler = (j, g) => j === undefined ? '<p class="blk-i">Sunucu ölçülüyor…</p>' : !j ? "" : olcek("Veritabanı", +j.vt, j.sinir.vt, "") + olcek("Site ve mesaj ekleri", j.site.b + j.dosya.b, j.sinir.alan, (j.site.n + j.dosya.n).toLocaleString("tr-TR") + " dosya");\n`);
ara(P, "    let n = null; try { const r = await fetch(GH", "  },\n  async ayarlar(yp)", "");
// Ayrıntılı sunucu raporu (api/ic/sunucu.php): özetin altında ayrı yüklenir, özet yenilenince silinmez.
yama(P, [
  [`await olcum(yp, (j, g, ek) => { yp.innerHTML = blok("Alan kullanımı", (ek || "")`, `yp.innerHTML = "<div></div><div></div>"; const [oz_, ay_] = yp.children; ayrintiS(ay_);\n    await olcum(yp, (j, g, ek) => { oz_.innerHTML = blok("Alan kullanımı", (ek || "")`],
  ["const TABLO = { ", `const TABLO = { "public.olay": "Oyun odası haberleri", "public.oda_kisi": "Oyun odasındakiler", "public.nick_deneme": "Giriş denemeleri", "public.bag": "Veli ve öğretmen bağları", "public.is": "Görev kayıtları", "auth.flow_state": "E-posta bağlantıları", "auth.sessions": "Açık oturumlar", "storage.objects": "Mesaj ekleri", `],
  ["// ---- Sayfalar\n", `/** PHP, önbellek, veritabanı, güvenlik ve görev ayrıntıları; ana yönetici son hataları da görür ve e-postayı dener. */
async function ayrintiS(e) {
  e.innerHTML = blok("PHP ve sunucu ayrıntıları", '<p class="blk-i">Okunuyor…</p>'); let j; try { j = await rpc("ayrinti", {}, "emir_sunucu"); } catch (x) { if (e.isConnected) e.innerHTML = blok("PHP ve sunucu ayrıntıları", \`<p class="blk-i">\${esc(x.message)}</p>\`); return; } if (!e.isConnected) return;
  const im = { iyi: ["✓", "İyi"], orta: ["!", "Dikkat"], kotu: ["✕", "Kötü"] }, sat = ([a, b, h]) => ds(esc(a), (im[h] ? \`<span data-h="\${h}" style="color:var(--h);font-weight:700" role="img" aria-label="\${im[h][1]}">\${im[h][0]}</span> \` : "") + esc(b)), D = j.b.flatMap(b => b.l).filter(x => x[2] === "orta" || x[2] === "kotu");
  e.innerHTML = (D.length ? blok("Ayar denetimi", D.map(sat).join("")) : "") + j.b.map(b => blok(esc(b.ad), (b.ust ? \`<p class="blk-ok">\${esc(b.ust)}</p>\` : "") + b.l.map(sat).join("") + (b.not ? \`<details class="sbm"><summary>Bütün eklentiler\${ok}</summary><p class="blk-i">\${esc(b.not)}</p></details>\` : ""))).join("")
    + (j.sahip ? blok("E-posta denemesi", '<p class="blk-i">Kendi adresine bir deneme e-postası gider. Kayıt ve şifre yenileme bu yolla çalışır.</p><p class="blk-i"><button type="button" class="pri" data-pd>Deneme e-postası yolla</button></p><p class="blk-i" aria-live="polite" hidden></p>') + blok("Son hatalar", (j.hata.length ? j.hata.map(x => \`<p class="blk-i" style="overflow-wrap:anywhere;font-size:14px">\${esc(x)}</p>\`).join("") + '<p class="blk-i"><button type="button" data-hs>Listeyi temizle</button></p>' : '<p class="blk-ok">Kayıtlı hata yok.</p>')) : "");
  const p = e.querySelector("[data-pd]"), h = e.querySelector("[data-hs]");
  if (p) p.onclick = async () => { const m = p.parentNode.nextElementSibling; p.disabled = true; m.hidden = false; m.textContent = "Gönderiliyor…"; try { m.textContent = (await rpc("posta", {}, "emir_sunucu")).kime + " adresine yollandı. Birkaç dakikada gelmezse Gereksiz (Spam) kutusuna bak."; } catch (x) { m.textContent = x.message; } p.disabled = false; };
  if (h) h.onclick = async () => { h.disabled = true; try { await rpc("hata-sil", {}, "emir_sunucu"); ayrintiS(e); } catch (x) { h.disabled = false; h.textContent = x.message; } };
}

// ---- Sayfalar
`],
]);

// ---- Cihazda saklanan sayfa kopyaları: düzen değişti, eski kopya yeni stille gösterilmesin
for (const f of ["bellek.js", "uyelik.js"]) yama(f, [["bilgin-ana", "bilgin-ana7", 1], ["bilgin-sayfa", "bilgin-sayfa7", 1]]);
{ const oz = x => "'sha256-" + crypto.createHash("sha256").update(x).digest("base64") + "'"; let h = oku("index.html"), n = 0;
  for (const [, e] of [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)]) if (/bilgin-(ana|sayfa)\b/.test(e)) { const y = e.replace(/bilgin-(ana|sayfa)\b/g, (x, a) => `bilgin-${a}4`); if (!h.includes(oz(e))) throw new Error("index.html: saklanan sayfa betiği"); h = h.replace(e, () => y).replace(oz(e), () => oz(y)); n++; }
  if (!n) throw new Error("index.html: saklanan sayfa betiği yok"); yaz("index.html", h); }

// ---- Rütbe ve rozetler forumdaki gibi (rutbe.js)
yama("rozet.js", [["m => m.test, [1, 10, 50]", "m => m.test, [1, 10, 50, 150]"], ["m => m.cevap, [50, 500, 2000]", "m => m.cevap, [50, 500, 2000, 6000]"], ["[10, 60, 300]]", "[10, 60, 300, 900]]"], ["m => m.konu, [5, 25, 100]", "m => m.konu, [5, 25, 100, 250]"], ["[30, 300, 1500]]", "[30, 300, 1500, 6000]]"], ["m => m.gun, [3, 15, 60]", "m => m.gun, [3, 15, 60, 180]"], ["m => m.bag, [1, 3, 10]", "m => m.bag, [1, 3, 10, 25]"], ["m => m.oyun, [5, 50, 200]", "m => m.oyun, [5, 50, 200, 600]"], ["m => m.galip, [1, 20, 100]", "m => m.galip, [1, 20, 100, 300]"], ["m => m.cesit, [3, 10, 20]", "m => m.cesit, [3, 10, 20, 24]"],
  ["herkes = {}; for (const x of j.l)", "const bn = herkes[App.uye?.id]; herkes = {}; for (const x of j.l)"], ["App.uye) return; herkesZaman = Date.now();", "App.uye) return; herkesZaman = Date.now(); const uy = App.uye.id;"], ["herkes[x.id] = [seviye(+x.puan), x.sahip ? 1 : 0, x.rol];", "herkes[x.id] = [seviye(+x.puan), x.sahip || x.yildiz ? 1 : 0, x.rol, x.d, +x.puan]; if (bn?.[4] > herkes[uy]?.[4]) herkes[uy] = bn;"], ["avatarlar(); } catch {}\n}", "avatarlar(); App.rozetTaze(); } catch {}\n}"]]);
ara("rozet.js", "async function profilRozet(el, id) {", "// ---- Giriş cihazı", fs.readFileSync(path.join(__dirname, "rutbe.js"), "utf8"));
yama("profil.js", [["let p; try { p = await rpc(\"emir_profil\", \"al\", { id });", "App.profilOn?.(id || App.uye.id); let p; try { p = await rpc(\"emir_profil\", \"al\", { id });"]]);
// Forumun ana sayfa düzeni (alt.js). Eski kitap rafı (.shelf) kalktığı için duyuru, tarih ve alt bölümler çizilmiyordu.
yaz("foto.js", fs.readFileSync(path.join(__dirname, "foto.js"), "utf8")); yaz("alt.js", fs.readFileSync(path.join(__dirname, "alt.js"), "utf8")); fs.copyFileSync(path.join(__dirname, "forum-eklentileri/js/robot.svg"), path.join(K, "ikon/robot.svg")); fs.mkdirSync(path.join(K, "ikon/cihaz"), { recursive: true });
for (const [a, b] of [["android", "android"], ["windows", "windows"], ["mac", "mac"], ["linux", "linux"], ["iphone", "ios"], ["web", "web"]]) fs.copyFileSync(path.join(__dirname, `forum-eklentileri/js/cihaz/s-${a}.webp`), path.join(K, `ikon/cihaz/${b}.webp`));
yama("profil.js", [[`if (d.length < 85000) return d; }`, `if (d.length < 85000) { App.fotoHazir(img, d); return d; } }`], [`await rpc("emir_profil", "kaydet", { ...v, foto });`, `await rpc("emir_profil", "kaydet", { ...v, foto }); await App.fotoYaz(p.id, foto);`],
  [`await rpc("emir_uye", "profil", { ...v, id: m.id, foto });`, `await rpc("emir_uye", "profil", { ...v, id: m.id, foto }); await App.fotoYaz(m.id, foto);`], [`<div id="pa">`, `<div id="pa" role="button" tabindex="0" aria-label="Profil resmini büyüt">`]]);
yama("profil.js", [[`!app.querySelector(".shelf") ||`, `!app.querySelector("#vt") ||`], [`  sayilar();\n`, `  App.altKur();\n`]]);
{ // Sayfa altı: forumun alt kısmıyla aynı düzen
  const h = oku("index.html"), e = h.match(/<footer id="alt">[\s\S]*?<\/footer>/)[0], sos = [...e.slice(e.indexOf('class="takip"')).matchAll(/<a [\s\S]*?<\/a>/g)].map((m, i) => m[0].replace("<a ", `<a class="${["x", "ig", "fb", "pn", "yt"][i]}" `)).join("");
  if ((sos.match(/<a /g) || []).length !== 5) throw new Error("index.html: takip düğmeleri bulunamadı");
  const F = "https://www.tkbilgin.com/forum/", L = [["Dersler", "uy", [["#ana", "Dersler ve konular"], ["#deneme", "Deneme sınavları"], ["#yanlislar", "Yanlışlarım"], ["#ilerleme", "İlerlemem"], ["#sor", "Sor Bilgin"]]], ["Eğlen ve öğren", "uy", [["#oyunlar", "Oyunlar"], ["#kitaplar", "Kitaplarım"], ["#sozluk", "Sözlük"], ["#harita", "Haritalar"], ["#tarih", "Tarihte bugün"]]],
    ["Tek Bilgin", "", [["https://www.tkbilgin.com/", "Blog"], [F, "Forum"], ["https://www.tkbilgin.com/indir/", "Uygulamalar"], ["#duyurular", "Duyurular"], ["#yenilikler", "Güncellemeler"]]], ["Yardım", "", [["#kilavuz", "Kullanım rehberi"], ["#istek", "İstek ve öneri"], ["#gizlilik", "Gizlilik"], [F + "cesitli/iletisim", "İletişim"], ["mailto:can@tkbilgin.com", "can@tkbilgin.com"]]]];
  const y = `<footer id="alt"><div class="aa"><div class="aa-t"><span class="aa-o" aria-hidden="true"><img src="ikon/logo-yazi.svg" alt="" width="124" height="42"><img src="ikon/logo-halka.svg" alt="" width="124" height="42"></span><p><b>1-12. sınıf ders topluluğu</b>Konu anlatımı, testler, denemeler, oyunlar ve kitaplar.</p><div class="aa-k" aria-label="Takip et">${sos}</div><a class="aa-y" href="mailto:can@tkbilgin.com">Bize yaz<span>Soru, istek, öneri</span></a></div><div class="aa-l">${L.map(([a, c, l]) => `<nav${c ? ` class="${c}"` : ""} aria-label="${a}"><h2>${a}</h2><ul>${l.map(([u, b]) => `<li><a href="${u}"${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${b}</a></li>`).join("")}</ul></nav>`).join("")}</div><p class="aa-s">Tek Bilgin © 2011 - ${new Date().getFullYear()} · İçerikler izinsiz kopyalanamaz. <span class="aa-i">(Emir <i>❤️</i> Burak)</span></p></div></footer>`;
  yaz("index.html", h.replace(e, () => y)); }
yama("sosyal.js", [[`  const kok = $("#syc"); if (!kok || !j) return; const ad = x`, `  return App.altCiz(j, $("#syc")); const kok = 0, ad = x`], [`$("#enyeni").textContent = "-"; `, ""], [`  $("#enyeni").textContent = j.yeni || "-";\n`, ""]]);
yama("profil.js", [[".filter(o => o[0] === k).slice(0, 1).map(", ".filter(o => o[0] === k).slice(0, 2).map("]]);
// ---- Alt bar reklam ayarı: yalnız üyeye görünür; reklam konular/ sayfalarındadır (konular/uret.js), altbar.json ile açılır.
if (require("./altbar.json").bilgin) {
  yama("kisisel.js", [[`  ["Hareketler", "bilgin-hareket", [["", "Açık"], ["az", "Kapalı"]]]\n`, `  ["Hareketler", "bilgin-hareket", [["", "Açık"], ["az", "Kapalı"]]],\n  ["Alt bar reklam", "bilgin-altbar", [["", "Açık"], ["kapali", "Kapalı"]], "Konu sayfalarının altındaki küçük reklam."]\n`],
    [": AYARLAR.map(([a, k, l, n])", `: AYARLAR.filter(a => a[1] !== "bilgin-altbar" || App.uye).map(([a, k, l, n])`]]);
  yama("uygulama.js", [[`"bilgin-ses", "emir-konum"]`, `"bilgin-ses", "bilgin-altbar", "emir-konum"]`]]);
}
