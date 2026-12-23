{
const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const kar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kucuk = s => s.toLocaleLowerCase("tr").trim().replace(/\s+/g, " ").replace(/[’`]/g, "'").replace(/[.!?]$/, "");
const svg = (w, h, b) => `<svg class="fig" role="img" aria-label="Çizim" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="currentColor" stroke-width="3" font-family="Nunito,sans-serif" font-size="16" font-weight="700">${b}</svg>`;
const yaz = (x, y, t, e = "") => `<text x="${x}" y="${y}" fill="currentColor" stroke="none" text-anchor="middle" ${e}>${t}</text>`;
const CIZ = {
  kesir: (n, d) => svg(300, 62, Array.from({ length: d }, (_, i) => `<rect x="${3 + i * 294 / d}" y="4" width="${294 / d}" height="52" fill="${i < n ? "#e8553d" : "none"}"/>`).join("")),
  aci: g => { const r = -g * Math.PI / 180, x = 130 + 105 * Math.cos(r), y = 125 + 105 * Math.sin(r), p = (q, a) => (130 + q * Math.cos(a)) + " " + (125 + q * Math.sin(a));
    return svg(260, 145, (g == 90 ? `<path d="M152 125v-22h-22" stroke="#e8553d"/>` : `<path d="M${p(34, 0)}A34 34 0 0 0 ${p(34, r)}" stroke="#e8553d"/>`) + `<path d="M245 125H130L${x} ${y}"/><circle cx="130" cy="125" r="4" fill="currentColor"/>`); },
  saat: (h, m) => { const el = (a, l, w) => `<path stroke-width="${w}" stroke-linecap="round" d="M80 80L${80 + l * Math.sin(a)} ${80 - l * Math.cos(a)}"/>`;
    return svg(160, 160, `<circle cx="80" cy="80" r="75"/>` + Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return yaz(80 + 60 * Math.sin(a), 86 - 60 * Math.cos(a), i + 1); }).join("") + el((h % 12 + m / 60) * Math.PI / 6, 32, 7) + el(m * Math.PI / 30, 47, 4)); },
  alan: (a, b) => svg(a * 30 + 6, b * 30 + 6, Array.from({ length: a * b }, (_, i) => `<rect x="${3 + i % a * 30}" y="${3 + (i / a | 0) * 30}" width="30" height="30" fill="#4aa3df55" stroke-width="2"/>`).join("")),
  dik: (a, b) => svg(300, 150, `<rect x="20" y="10" width="210" height="100" fill="#f7b73355"/>` + yaz(125, 135, a + " cm") + yaz(266, 66, b + " cm")),
  grafik: (...v) => svg(300, 190, `<path d="M36 8V150H295"/>` + v.map((n, i) => `<rect x="${52 + i * 60}" y="${150 - n * 12}" width="38" height="${n * 12}" fill="#e8553d"/>` + yaz(71 + i * 60, 143 - n * 12, n) + yaz(71 + i * 60, 172, ["Elma", "Muz", "Üzüm", "Kiraz"][i])).join("")),
  pusula: () => svg(220, 220, `<circle cx="110" cy="110" r="70"/><path d="M110 50l13 60h-26z" fill="#e8553d"/><path d="M110 170l13-60h-26z"/>` + yaz(110, 28, "Kuzey") + yaz(110, 206, "Güney") + yaz(198, 116, "Doğu") + yaz(20, 116, "Batı")),
  devre: () => svg(320, 190, `<path d="M130 150H40V45H140M180 45H280V150H245M205 150H170"/><circle cx="160" cy="45" r="21" fill="#ffd84a"/><path d="M147 58l26-26M147 32l26 26"/><path d="M130 134h34v32h-34zM164 144h6v12h-6"/><path d="M205 150l36-20"/><circle cx="205" cy="150" r="4" fill="currentColor"/><circle cx="245" cy="150" r="4" fill="currentColor"/>` + yaz(160, 16, "Ampul") + yaz(147, 185, "Pil") + yaz(225, 178, "Anahtar") + yaz(75, 102, "Kablo")),
  dunya: () => svg(320, 180, `<circle cx="52" cy="85" r="36" fill="#ffc62e"/><circle cx="235" cy="85" r="60" fill="#8fd0f5"/><path d="M235 25a60 60 0 0 1 0 120z" fill="#26364d"/><path d="M235 12v146" stroke-dasharray="6 5"/><path d="M100 70h60M100 100h60" stroke="#e39a00"/>` + yaz(52, 145, "Güneş") + yaz(206, 90, "Gündüz", 'font-size="13" style="fill:#12202e"') + yaz(264, 90, "Gece", 'font-size="13" style="fill:#fff"') + yaz(235, 176, "Dünya")),
  simetri: () => svg(240, 130, `<path d="M120 25C90-5 45 30 70 75S115 85 120 105C125 85 145 115 170 75S150-5 120 25" fill="#e8553d88"/><path d="M120 4v122" stroke-dasharray="7 5"/>`)
};
const met = s => esc(s).replace(/\[\[(\w+)([^\]]*)\]\]/g, (_, n, a) => CIZ[n](...a.trim().split(/\s+/).filter(Boolean).map(Number)));

// Aynı simge sayfada birkaç kez geçebilir; içindeki kimlikler her seferinde ayrılır.
let ikonNo = 0; const ikonAl = i => { const s = IKON[i] || ""; return s.includes('id="') ? (ikonNo++, s.replace(/(id="|url\(#|href="#)([\w-]+)/g, `$1$2-${ikonNo}`)) : s; };
const ikon = i => i[0] === "=" ? `<b>${esc(i.slice(1))}</b>` : `<svg viewBox="0 0 32 32" width="62" height="62" aria-hidden="true">${typeof IKON === "undefined" ? `<g data-ik="${esc(i)}"/>` : ikonAl(i)}</svg>`;
// Resimler ayrı ve arkadan iner; sayfa onlardan önce çizildiyse yerleri sonradan dolar.
const ikonGeldi = () => document.querySelectorAll("[data-ik]").forEach(g => { g.parentNode.innerHTML = ikonAl(g.dataset.ik); });
const resim = r => r.c ? `<figure class="res">${met(r.c)}</figure>` : `<figure class="res"><figcaption>${esc(r.b)}</figcaption><div>${r.l.map(([i, e]) => `<span>${ikon(i)}${esc(e)}</span>`).join(r.tur === "akis" ? "<i></i>" : "")}</div></figure>`;

// ---- Görünüm: tema ve yazı boyu
// Başlıkları açılır bölümlere çevirir (ayar ve üye düzenleme sayfaları derli toplu olsun).
function katla(el, acik = 0) { [...el.children].filter(x => x.tagName === "H2").forEach((h, i) => { const d = document.createElement("details"), s = document.createElement("summary"); d.className = "ac"; d.open = i < acik; s.innerHTML = h.innerHTML; d.append(s); while (h.nextSibling && h.nextSibling.nodeName !== "H2" && h.nextSibling.dataset?.ayri === undefined) d.append(h.nextSibling); h.replaceWith(d); }); }
const ayar = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === "" ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
function gorunum() { let t = ayar.get("sinif4-tema") || "light"; const k = document.documentElement, sa = new Date().getHours(), r = ayar.get("sinif4-renk"); if (t === "saat") t = sa >= 7 && sa < 19 ? "light" : "dark"; if (t === "auto") delete k.dataset.theme; else k.dataset.theme = t; if (r) k.dataset.renk = r; else delete k.dataset.renk; for (const x of ["font", "zemin", "kose", "hareket"]) { const v = ayar.get("bilgin-" + x); if (v) k.dataset[x] = v; else delete k.dataset[x]; } k.style.setProperty("--z", { k: .8, b: 1, c: 1.12 }[ayar.get("sinif4-yazi")] || .9); }
gorunum();
setInterval(gorunum, 6e4);
// Kişiselleştirme ayarları sağ üstteki panelde toplanır (kisisel.js); burada yalnız kapısı durur.
const gorunumKutu = () => `<section class="blok ay"><h2>${simge("palet")}Kişiselleştirme</h2><div><p>Renk, gece modu, yazı boyutu, yazı tipi, zemin, köşeler ve hava durumu konumu tek yerde.</p><button type="button" class="pri" data-kis>Kişiselleştirmeyi aç</button></div></section>` + (App.uye ? `<section class="blok ay"><h2>${simge("kalkan")}Gizlilik</h2><div><a class="giz" href="#gizlilik">Hangi bilgiler tutulur, kim görür?</a></div></section>` : "");
// Ayarlar hesapla birlikte taşınır: en son değiştirilen kazanır, her cihazda aynı görünür.
const AYK = ["sinif4-tema", "sinif4-renk", "sinif4-yazi", "bilgin-font", "bilgin-zemin", "bilgin-kose", "bilgin-hareket", "bilgin-atac", "bilgin-takvim", "bilgin-ses", "emir-konum"];
const ayarOku = () => Object.fromEntries(AYK.map(k => [k, ayar.get(k)]).filter(x => x[1]));
const ayarYaz = () => { S.ay = { z: Date.now(), v: ayarOku() }; kaydet(); };
function ayarEsle() {
  if (!S.ay) { const v = ayarOku(); if (Object.keys(v).length) S.ay = { z: Date.now(), v }; return; }
  const v = S.ay.v || {}; let d = false; for (const k of AYK) { const y = typeof v[k] === "string" ? v[k].slice(0, 300) : ""; if ((ayar.get(k) || "") !== y) { ayar.set(k, y); d = true; if (k === "emir-konum") ayar.set("emir-hava", ""); } }
  if (d) { gorunum(); App.kisisel?.ciz(); }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && depo && Date.now() - sonEs > 6e4) esle(); });

// ---- Kayıt: cihazda hemen, hesapta arkadan. Birleştirme hiçbir ilerlemeyi geri almaz.
let AN = "sinif4-v1"; const bos = () => ({ t: {}, w: {}, d: [], son: ["", 0] });
let S = bos(); const yukle = () => { S = bos(); try { S = { ...S, ...JSON.parse(localStorage.getItem(AN)) }; } catch {} }; yukle();
let sonEs = 0, depo = null, zam = 0, mesgul = false, kirli = false;
const kopya = x => JSON.parse(JSON.stringify(x));
function birles(a, b) {
  const r = kopya(a);
  for (const k in b.t || {}) { const x = r.t[k] || {}, y = b.t[k]; r.t[k] = { b: Math.max(x.b ?? -1, y.b ?? -1), c: x.c || y.c ? 1 : 0, o: x.o || y.o ? 1 : 0 }; }
  for (const k in b.w || {}) if (!r.w[k] || b.w[k][0] > r.w[k][0]) r.w[k] = kopya(b.w[k]);
  const v = new Set(r.d.map(x => x.z)); r.d = r.d.concat(kopya((b.d || []).filter(x => !v.has(x.z)))).sort((x, y) => x.z - y.z).slice(-100);
  if (b.oy) { const x = r.oy || {}; r.oy = { n: Math.max(+x.n || 0, +b.oy.n || 0), g: Math.max(+x.g || 0, +b.oy.g || 0), l: [...new Set([...(x.l || []), ...(b.oy.l || [])])].slice(0, 60) }; }
  if ((b.ay?.z || 0) > (r.ay?.z || 0)) r.ay = kopya(b.ay);
  if ((b.son?.[1] || 0) > r.son[1]) r.son = [...b.son];
  return r;
}
function kaydet() { try { localStorage.setItem(AN, JSON.stringify(S)); } catch {} kirli = true; clearTimeout(zam); zam = setTimeout(esle, 1500); }
async function esle() {
  if (!depo || mesgul) return; mesgul = true; const d = depo, an = AN;
  try {
    kirli = false; const n = await d.get(); if (d !== depo || an !== AN) return;
    if (n.exists) S = birles(S, n.data());
    else if (n.metadata?.fromCache) return;
    sonEs = Date.now(); ayarEsle();
    try { localStorage.setItem(AN, JSON.stringify(S)); } catch {}
    if (!n.exists || JSON.stringify(birles(n.data(), S)) !== JSON.stringify(birles(n.data(), n.data()))) await d.set(kopya(S));
  } catch { kirli = true; } finally { mesgul = false; if (kirli) { clearTimeout(zam); zam = setTimeout(esle, 15000); } }
}
async function baglan() {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.("db"), window.claude?.use?.("user")]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    depo = db.doc("data/users/" + id + "/ilerleme"); await esle();
    if (!sinav && ["", "ana", "ilerleme", "yanlislar"].includes(location.hash.slice(1))) git(false);
  } catch {}
}
const tk = id => S.t[id] ||= { b: -1, c: 0, o: 0 };

// ---- Sorular
const SORU = {}; for (const id in KONU) for (const q of KONU[id].s) SORU[q.k] = q;
const yuzde = s => { const k = s.u.flatMap(u => u.k); return Math.round(k.reduce((n, t) => { const x = S.t[t.id]; return n + (x ? (x.o ? 1 : 0) + (x.c ? 1 : 0) + (x.b >= 60 ? 1 : 0) : 0); }, 0) / k.length / 3 * 100); };
const yanlis = () => Object.keys(S.w).filter(k => S.w[k][1] && SORU[k]);
const PAY = '<svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/></svg>';
// Konu paylaşımı: p/<konu>.html sayfası, mesajlaşma uygulamalarına konunun resmini gösterir.
document.addEventListener("click", async e => {
  const b = e.target.closest?.("[data-paylas]"); if (!b) return; e.preventDefault();
  const t = KONU[b.dataset.paylas]; if (!t) return;
  const url = new URL(`p/${t.id}.html`, location.origin + location.pathname).href;
  try { if (navigator.share) return await navigator.share({ title: t.ad, text: `${t.ad} (${t.ders.ad}) · Bilgin`, url }); } catch (x) { if (x.name === "AbortError") return; }
  let m = "Bağlantı kopyalandı"; try { await navigator.clipboard.writeText(url); } catch { m = url; }
  const n = document.createElement("div"); n.className = "bildirim-n"; n.setAttribute("role", "status"); n.textContent = m; document.body.append(n); setTimeout(() => n.remove(), 4000);
});
const band = (r, ust, h, p, n) => `<div class="band ${n || ""}" style="--c:${r}"><div class="w"><h1>${h}</h1>${p ? `<p>${p}</p>` : ""}<div class="geri">${ust}</div></div></div>`;
const cubuk = (y, r) => `<div class="bar" style="--c:${r}"><i style="width:${y}%"></i></div>`;

let sinav = null, sayac = 0;
function basla(sorular, o) { sinav = { l: kar(sorular).slice(0, o.n || 999).map(q => ({ k: q.k, o: kar(q.o) })), i: 0, c: [], ...o, z: Date.now() }; sinavCiz(); scrollTo(0, 0); }
function sinavCiz() {
  clearInterval(sayac); Ses.dur(); const x = sinav, m = x.l[x.i]; if (!m) return sonuc();
  const q = SORU[m.k], t = KONU[q.t], v = x.c[x.i];
  app.innerHTML = `<div class="w nar"><div class="row" style="justify-content:space-between"><b>${esc(x.ad)}: ${x.i + 1} / ${x.l.length}</b><span id="sure"></span><button id="cik">Bitir</button></div>${cubuk(x.i / x.l.length * 100, t.ders.renk)}
  <p style="color:var(--soft);font-size:16px">${t.ders.ad}, ${esc(t.ad)}</p><div class="q" id="soru" tabindex="-1">${met(q.q)}</div>
  <button id="so">Soruyu dinle</button><div class="opts">${m.o.map((o, i) => `<button data-i="${i}"><b>${"ABCD"[i]})</b><span>${met(o)}</span></button>`).join("")}</div><div class="fb" aria-live="polite"></div><div id="ile"></div></div>`;
  const goster = o => {
    app.querySelectorAll(".opts button").forEach((b, i) => { b.disabled = true; if (m.o[i] === q.o[0]) b.className = "g"; else if (m.o[i] === o) b.className = "b"; });
    const f = $(".fb"), d = o === q.o[0]; f.className = "fb " + (d ? "g" : "b"); f.textContent = (d ? "Doğru! " : "Olmadı. Doğru cevap: " + q.o[0].replace(/\[\[.*?\]\]/g, "işaretli şekil") + ". ") + q.y;
    $("#ile").innerHTML = `<button class="pri" id="son">${x.i + 1 < x.l.length ? "Sonraki soru" : "Sonucu gör"}</button>`;
    $("#son").onclick = () => { x.i++; sinavCiz(); scrollTo(0, 0); $("#soru")?.focus({ preventScroll: true }); };
  };
  if (Ses.var()) $("#so").onclick = () => { Ses.degis = null; Ses.baslat([[$("#soru"), q.q], ...m.o.map((o, i) => [app.querySelectorAll(".opts button")[i], "ABCD"[i] + " şıkkı. " + o])], t.ders.id === "ingilizce"); }; else $("#so").remove();
  if (v !== undefined) goster(v);
  app.querySelector(".opts").onclick = e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    const o = m.o[b.dataset.i], d = o === q.o[0]; x.c[x.i] = o;
    if (!d) S.w[q.k] = [Date.now(), 1]; else if (S.w[q.k]?.[1]) S.w[q.k] = [Date.now(), 0];
    App.cevap?.(); kaydet(); goster(o); $("#son").focus({ preventScroll: true });
  };
  $("#cik").onclick = () => { x.i = x.l.length; sonuc(); };
  if (x.dk) { const say = () => { const k = Math.max(0, x.z + x.dk * 6e4 - Date.now()); $("#sure") && ($("#sure").textContent = `Kalan ${k / 6e4 | 0}:${String((k / 1e3 | 0) % 60).padStart(2, "0")}`); if (!k) { x.i = x.l.length; sonuc(); } }; say(); sayac = setInterval(say, 1000); }
}
function sonuc() {
  clearInterval(sayac); Ses.dur(); const x = sinav; sinav = null;
  const say = x.l.map((m, i) => [KONU[SORU[m.k].t], x.c[i] === SORU[m.k].o[0], x.c[i] !== undefined]);
  const d = say.filter(s => s[1]).length, b = say.filter(s => !s[2]).length, y = Math.round(d / x.l.length * 100);
  if (x.konu && !b) { const t = tk(x.konu); t.b = Math.max(t.b, y); }
  if (x.den && b < x.l.length) S.d.push({ z: Date.now(), d, n: x.l.length, ad: x.ad });
  App.atacTest?.(d, x.l.length - b); kaydet(); if (b < x.l.length) App.test?.({ ad: x.konu ? KONU[x.konu].ad : x.ad, d, n: x.l.length - b });
  const g = {}; for (const [t, ok] of say) { const k = x.konu ? null : t.ders.ad; if (k) { g[k] ||= [0, 0, t.ders.renk]; g[k][0] += ok; g[k][1]++; } }
  app.innerHTML = `<div class="w nar"><p>${esc(x.ad)}</p><div class="big">${d} / ${x.l.length}</div><h2 style="margin-top:14px">${y >= 85 ? "Harika! Bu konuyu öğrenmişsin." : y >= 60 ? "Güzel gidiyorsun, biraz daha tekrar yap." : "Konuyu bir kez daha okuyup yeniden dene."}</h2>
  <p>${d} doğru, ${x.l.length - d - b} yanlış, ${b} boş.${x.konu && b ? " Test tamamlanmadığı için puanın kaydedilmedi." : ""}</p>${Object.entries(g).map(([k, v]) => `<div style="margin:12px 0"><b>${k}</b> ${v[0]} / ${v[1]}${cubuk(v[0] / v[1] * 100, v[2])}</div>`).join("")}
  <div class="row"><button class="pri" id="tek">Yeniden çöz</button><a class="btn" id="don" href="#${x.don}">Geri dön</a>${yanlis().length ? `<a class="btn" href="#yanlislar">Yanlışlarıma bak</a>` : ""}</div></div>`;
  $("#tek").onclick = () => basla(x.tekrar ? KONU[x.tekrar].s : x.havuz ? DERS.filter(s => x.havuz.includes(s.id)).flatMap(s => s.u.flatMap(u => u.k.flatMap(t => t.s))) : x.l.map(m => SORU[m.k]), { ad: x.ad, don: x.don, konu: x.konu, den: x.den, dk: x.dk, n: x.n, havuz: x.havuz, tekrar: x.tekrar });
  $("#don").onclick = () => { if (location.hash.slice(1) === x.don) git(); };
  scrollTo(0, 0);
}

// ---- Sayfalar
function ana() {
  const y = [74, 88, 80, 94, 72, 84, 97, 76, 90], son = KONU[S.son[0]];
  app.innerHTML = `<div class="hero"><div><div class="shelf">${DERS.map((s, i) => `<a class="spine" href="#${s.id}" style="--c:${s.renk};--h:${y[i]}%;--i:${i}">${simge(s.id)}<span>${s.ad}</span></a>`).join("")}</div></div></div>
  <div class="w"><div id="ap"><label for="ara">${simge("ara")}</label><input id="ara" type="search" placeholder="Konu ara: kesir, mıknatıs…" aria-label="Konu ara" autocomplete="off"><div id="bul"></div></div><div class="hizli"><a class="hk ana" href="#${(son || DERS[0].u[0].k[0]).id}"><i>${simge((son || DERS[0].u[0].k[0]).ders.id)}</i><span><small>${son ? "Kaldığın yer" : "İlk konuyla başla"}</small><b>${esc((son || DERS[0].u[0].k[0]).ad)}</b><em>${(son || DERS[0].u[0].k[0]).ders.ad}</em></span></a>
  <a class="hk" href="#deneme"><i>${simge("deneme")}</i><span><small>Kendini sına</small><b>Deneme çöz</b><em>Karışık sorular</em></span></a></div>
  ${App.kurKutu?.() ? `<a class="btn yukle" href="#yukle">⬇ Uygulamayı telefona yükle</a>` : ""}
  <div class="karolar kisa">${[["oyunlar", "Oyunlar"], ["kitaplar", "Kitaplarım"], ["harita", "Haritalar"], ["sozluk", "Sözlük"], ["sor", "Sor Bilgin", 1], ["yanlislar", "Yanlışlarım"], ["ilerleme", "İlerlemem"], ["istek", "İstek", 1]].filter(x => !x[2] || App.uye).map(([h, a], i) => `<a class="karo" href="#${h}" style="--i:${i}">${simge(h)}<b>${a}</b></a>`).join("")}</div>
  <section class="blok"><h2>${simge("sozluk")}Ders kitapları</h2>${DERS.map(s => { const t = s.u.flatMap(u => u.k), p = yuzde(s); return `<a class="dugum" href="#${s.id}" style="--c:${s.renk}"><span class="dugum-i">${rozet(s)}</span><span class="dugum-g"><b>${s.ad}</b><small>Ünite: ${s.u.length} · Konu: ${t.length} · Soru: ${t.reduce((n, x) => n + x.s.length, 0)} · %${p}</small>${cubuk(p, s.renk)}<span class="un">${s.u.slice(0, 4).map(u => `<i>${esc(u.ad)}</i>`).join("")}${s.u.length > 4 ? `<i>+${s.u.length - 4} ünite</i>` : ""}</span></span></a>`; }).join("")}<p>Toplam konu: ${Object.keys(KONU).length} · Toplam soru: ${Object.values(KONU).reduce((n, t) => n + t.s.length, 0)}</p></section></div>`;
  araBagla();
}
function dersS(s) {
  app.innerHTML = band(s.renk, `<a href="#ana">‹ Geri: Tüm dersler</a>`, `${rozet(s)}<span>${s.ad}</span>`, "") + `<div class="w" style="--c:${s.renk}"><div class="kisayol"><button id="dt">${simge("deneme")}<span>Ders testi</span></button><a href="#deneme">${simge("ara")}<span>Deneme</span></a><a href="#yanlislar">${simge("yanlislar")}<span>Yanlışlarım</span></a><a href="#sozluk">${simge("sozluk")}<span>Sözlük</span></a></div>${s.u.map((u, i) => `<details class="kat" open style="--c:${s.renk}"><summary><i aria-hidden="true">${simge(s.id)}</i><span><b>${i + 1}. ${esc(u.ad)}</b><small>● ${u.k.length} konu, ${u.k.reduce((n, t) => n + t.s.length, 0)} soru</small></span></summary>${u.k.map(t => { const x = S.t[t.id]; return `<div class="dugum satir" data-id="${t.id}"><a class="dugum-i" href="#${t.id}" tabindex="-1" aria-hidden="true"><span class="ks">${KSIM[t.id] || "📘"}</span></a><div class="dugum-g"><a class="bas" href="#${t.id}">${esc(t.ad)}</a><small class="ist"><span>${t.s.length} soru</span>${x?.b >= 0 ? `<b class="${x.b >= 60 ? "ok" : ""}">Test %${x.b}</b>` : x?.o ? "<b>Okundu</b>" : ""}</small></div><button type="button" class="kalp" data-begen="${t.id}"></button><button type="button" class="pay" data-paylas="${t.id}" aria-label="${esc(t.ad)} konusunu paylaş" title="Paylaş">${PAY}</button></div>`; }).join("")}${u.k.length > 1 ? `<div class="kat-alt"><button data-u="${i}">${simge("deneme")}Ünite testi</button></div>` : ""}</details>`).join("")}<div class="bilgi-bar"><span>${s.saat.replace(/\.$/, "")}</span><span>${s.u.length} ünite</span><span>${s.u.flatMap(u => u.k).length} konu</span></div></div>`;
  const h = u => u.flatMap(v => v.k.flatMap(t => t.s));
  $("#dt").onclick = () => basla(h(s.u), { ad: s.ad + " testi", don: s.id, den: 1, n: 20, havuz: [s.id] });
  app.querySelectorAll("[data-u]").forEach(b => b.onclick = () => basla(h([s.u[b.dataset.u]]), { ad: s.u[b.dataset.u].ad, don: s.id, den: 1, n: 15 }));
}
function konuS(t, sek = "anlat") {
  const s = t.ders, hep = s.u.flatMap(u => u.k), sn = hep[hep.indexOf(t) + 1];
  tk(t.id).o = 1; S.son = [t.id, Date.now()]; kaydet();
  app.innerHTML = band(s.renk, `<a href="#${s.id}">‹ Geri: ${s.ad}</a> <button type="button" class="kalp" data-begen="${t.id}"></button> <button type="button" class="pay" data-paylas="${t.id}">${PAY} Paylaş</button>${sek === "anlat" ? ` <span class="ses"></span>` : ""}`, `<i class="ks" aria-hidden="true">${KSIM[t.id] || "📘"}</i><span>${esc(t.ad)}</span>`, "", "nn") + `<div class="w nar konu" style="--c:${s.renk}"><div class="tabs">${[["anlat", "Konu"], ["calis", "Çalışma"], ["test", "Test"]].map(([k, a]) => `<button data-s="${k}" aria-pressed="${k === sek}">${a}</button>`).join("")}</div><div id="ic"></div></div>`;
  app.querySelectorAll("[data-s]").forEach(b => b.onclick = () => (Ses.dur(), b.dataset.s === "test" ? test() : konuS(t, b.dataset.s)));
  const test = () => basla(t.s, { ad: "Konu testi", don: t.id, konu: t.id, n: 10, tekrar: t.id }), ic = $("#ic");
  if (sek === "anlat") {
    const ciz = () => {
      const m = YAZI[t.id] || "", bas = a => met(a).replace(/^([^:<&]{3,30}:)/, "<b>$1</b>"), n = yeniNotlar(t.a, m);
      const liste = (b, l) => l.length ? `<p><b>${b}</b></p><ul>${l.map(a => `<li>${bas(a)}</li>`).join("")}</ul>` : "";
      ic.innerHTML = `<article class="mak">${t.r.length ? resim(t.r[0]) : ""}${m ? yaziCiz(m, met) : ""}${t.r.slice(1).map(resim).join("")}${liste(m ? "Örnekler ve notlar" : "Konu notları", n)}${liste("İpuçları", t.ip)}${liste("Defterine ve evde", t.ev)}</article><div class="row"><button class="pri" id="cc">Çalışmaya geç</button>${sn ? `<a class="btn" href="#${sn.id}">Sonraki konu: ${esc(sn.ad)}</a>` : ""}</div>`;
      $("#cc").onclick = () => { konuS(t, "calis"); scrollTo(0, 0); };
    };
    // Yazı cihazda hazır değilse kısa bir an beklenir; sayfa sonradan yer değiştirmesin.
    if (YAZI[t.id]) ciz(); else { ic.innerHTML = `<article class="mak bekle" role="status">Konu açılıyor…</article>`; yaziYukle(s.id).then(() => ic.isConnected && ciz()); }
    Ses.cubuk(app.querySelector(".band .ses"), () => [[app.querySelector("h1"), t.ad + "."], ...[...ic.querySelectorAll(".mak>p,.mak>ul>li")].map(el => { const k = el.cloneNode(true); k.querySelectorAll("svg").forEach(x => x.remove()); return [el, k.textContent]; }).filter(x => Ses.temiz(x[1]))], s.id === "ingilizce");
    return;
  }
  // Çalışma
  // Kendi alıştırması olmayan konuda (soru bankaları) sorular konunun sorularından gelir.
  let son; const uret = URET[t.id] || (t.e.length + t.b.length + t.d.length || !t.s.length ? null : () => { let q; do q = t.s[Math.floor(Math.random() * t.s.length)]; while (q === son && t.s.length > 1); son = q; return { q: q.q, a: q.o[0], w: q.o.slice(1), y: q.y }; });
  let kalan = 0; const bitti = () => { if (--kalan) return; tk(t.id).c = 1; kaydet(); $("#bit").innerHTML = `<div class="tip"><b>Bütün çalışmayı tamamladın!</b></div><button class="pri" id="tt">Teste geç</button>`; $("#tt").onclick = test; };
  ic.innerHTML = (uret ? `<h2 style="margin-top:0">${URET[t.id] ? "İşlem alıştırması" : "Alıştırma"}</h2><p>5 doğru cevap ver. Sorular her seferinde değişir, istediğin kadar çözebilirsin.</p><div id="ur"></div>` : "") + (t.e.length ? `<h2>Eşleştir</h2><p>Soldan birini seç, sonra sağdaki eşine dokun.</p><div class="mt"><div>${kar(t.e).map(p => `<button data-l="${esc(p[0])}">${met(p[0])}</button>`).join("")}</div><div>${kar(t.e).map(p => `<button data-r="${esc(p[1])}">${met(p[1])}</button>`).join("")}</div></div>` : "") +
    (t.b.length ? `<h2>Boşluğu doldur</h2>${t.b.map((b, i) => `<form class="cl" data-b="${i}"><label for="b${i}">${met(b[0])}</label><div class="row"><input id="b${i}" autocomplete="off" autocapitalize="off"><button>Kontrol et</button></div><div class="fb" aria-live="polite"></div></form>`).join("")}` : "") +
    (t.d.length ? `<h2>Doğru mu, yanlış mı?</h2>${t.d.map((d, i) => `<div class="cl" data-d="${i}">${met(d[0])}<div class="row"><button data-v="1">Doğru</button><button data-v="0">Yanlış</button></div><div class="fb" aria-live="polite"></div></div>`).join("")}` : "") + `<div id="bit" style="margin-top:20px"></div>`;
  const geri = (f, d, m) => { f.className = "fb " + (d ? "g" : "b"); f.textContent = m; };
  if (uret) {
    kalan++; let n = 0; const u = $("#ur");
    const yeni = odak => {
      const g = uret(); let c = 0;
      u.innerHTML = `<form><label class="q" for="uc" style="display:block">${met(g.q)}</label>${g.w ? `<div class="opts">${kar([g.a, ...g.w]).map(o => `<button type="button" data-o="${esc(o)}">${met(o)}</button>`).join("")}</div>` : `<div class="row"><input id="uc" autocomplete="off" inputmode="${/\D/.test(g.a) ? "text" : "numeric"}"><button>Kontrol et</button></div>`}<div class="fb" aria-live="polite"></div><div class="row"><button type="button" id="yn">${"Başka soru"}</button><b>Doğru sayısı: ${n}</b></div></form>`;
      const bak = v => { if (c) return; c = 1; App.cevap?.(); const d = String(v).replace(/[\s.]/g, "") === String(g.a).replace(/[\s.]/g, ""); if (d && ++n === 5) bitti(); u.querySelectorAll("[data-o]").forEach(b => { b.disabled = true; if (b.dataset.o === String(g.a)) b.className = "g"; else if (b.dataset.o === String(v)) b.className = "b"; }); geri(u.querySelector(".fb"), d, (d ? "Doğru! " : `Olmadı. Doğru cevap: ${g.a}. `) + (g.y || "")); u.querySelector("b:last-child").textContent = "Doğru sayısı: " + n; $("#yn").textContent = "Sıradaki soru"; $("#yn").focus(); };
      u.firstChild.onsubmit = e => { e.preventDefault(); if ($("#uc")?.value.trim()) bak($("#uc").value); };
      u.querySelectorAll("[data-o]").forEach(b => b.onclick = () => bak(b.dataset.o)); $("#yn").onclick = () => yeni(true);
      if (odak) $("#uc")?.focus();
    }; yeni();
  }
  if (t.e.length) {
    kalan++; let l = null, n = 0;
    $(".mt").onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.l !== undefined) { l?.classList.remove("s"); app.querySelectorAll(".mt .b").forEach(x => x.classList.remove("b")); l = b; b.classList.add("s"); return; }
      if (!l) return; if (t.e.some(p => p[0] === l.dataset.l && p[1] === b.dataset.r)) { for (const x of [l, b]) { x.disabled = true; x.className = "g"; } l = null; if (++n === t.e.length) bitti(); } else { app.querySelectorAll(".mt .b").forEach(x => x.classList.remove("b")); b.classList.add("b"); } };
  }
  ic.querySelectorAll("[data-b]").forEach(f => { kalan++; f.onsubmit = e => { e.preventDefault(); const [, a] = t.b[f.dataset.b], i = f.querySelector("input"), v = kucuk(i.value); if (!v || i.disabled) return; const d = a.some(x => kucuk(x) === v); App.cevap?.(); f.n = (f.n || 0) + 1; geri(f.querySelector(".fb"), d, d ? "Doğru!" : f.n > 1 ? "Cevap: " + a[0] + ". Şimdi sen yaz." : "Bir daha dene."); if (d) { i.disabled = true; f.querySelector("button").disabled = true; bitti(); } }; });
  ic.querySelectorAll("[data-d]").forEach(f => { kalan++; f.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return; const c = t.d[f.dataset.d][1], d = !!+b.dataset.v === c; App.cevap?.(); f.querySelectorAll("button").forEach(x => x.disabled = true); geri(f.querySelector(".fb"), d, d ? "Bildin!" : `Olmadı. Bu ifade ${c ? "doğru" : "yanlış"}.`); bitti(); }; });
}
const GENEL = 40, ANA = ["turkce", "matematik", "fen", "sosyal", "ingilizce", "din"];
// Her dersin soruları sabit sırayla karışır; n. deneme her dersten 5 ardışık soru alır.
const genel = n => ANA.flatMap(id => { const l = DERS.find(s => s.id === id).u.flatMap(u => u.k.flatMap(t => t.s)).map(q => [i32("g" + q.k), q]).sort((a, b) => a[0] < b[0] ? -1 : 1); return Array.from({ length: 5 }, (_, i) => l[(n * 5 + i) % l.length][1]); });
const dersDenemesi = (s, n) => { const l = s.u.flatMap(u => u.k.flatMap(t => t.s)).map(q => [i32("d" + q.k), q]).sort((a, b) => a[0] < b[0] ? -1 : 1); return Array.from({ length: Math.min(20, l.length) }, (_, i) => l[(n * 20 + i) % l.length][1]); };
let sec = new Set(["turkce", "matematik", "fen", "sosyal", "ingilizce", "din"]), adet = 20, sur = 0;
function deneme() {
  app.innerHTML = `<div class="w nar"><h1>Denemeler</h1><h2>Hazır genel denemeler</h2><p>Her denemede 6 temel dersten 30 soru vardır. Aynı deneme hep aynı soruları sorar.</p><div class="list">${Array.from({ length: GENEL }, (_, i) => { const x = S.d.filter(d => d.ad === "Genel deneme " + (i + 1)).at(-1); return `<button class="uy gd" data-gd="${i}"><b>Genel deneme ${i + 1}</b><small>${x ? "Son sonuç: " + x.d + " / " + x.n : "Henüz çözülmedi"}</small></button>`; }).join("")}</div>
  <h2>Ders denemeleri</h2><p>Tek dersten 20 soru.</p>${DERS.filter(s => ANA.includes(s.id)).map(s => `<details><summary style="min-height:44px;font-weight:800;cursor:pointer">${s.ad} (10 deneme)</summary><div class="row">${Array.from({ length: 10 }, (_, i) => `<button data-dd="${s.id}" data-no="${i}">${i + 1}</button>`).join("")}</div></details>`).join("")}
  <h2>Kendin hazırla: dersler</h2><div class="row">${DERS.map(s => `<button class="chip" data-d="${s.id}" aria-pressed="${sec.has(s.id)}">${s.ad}</button>`).join("")}</div>
  <h2>Soru sayısı</h2><div class="row">${[10, 20, 40, 60, 90].map(n => `<button class="chip" data-n="${n}" aria-pressed="${n === adet}">${n} soru</button>`).join("")}</div>
  <h2>Süre</h2><div class="row">${[[0, "Süresiz"], [1, "Süreli (soru başına 1,5 dk)"]].map(([v, a]) => `<button class="chip" data-z="${v}" aria-pressed="${v === sur}">${a}</button>`).join("")}</div>
  <div class="row" style="margin-top:28px"><button class="pri" id="bas" ${sec.size ? "" : "disabled"}>Denemeyi başlat</button>${sec.size ? "" : "<span>Önce en az bir ders seç.</span>"}</div></div>`;
  app.onclick = null;
  app.querySelectorAll("[data-gd]").forEach(b => b.onclick = () => basla(genel(+b.dataset.gd), { ad: "Genel deneme " + (+b.dataset.gd + 1), don: "deneme", den: 1, dk: 45 }));
  app.querySelectorAll("[data-dd]").forEach(b => b.onclick = () => { const s = DERS.find(x => x.id === b.dataset.dd); basla(dersDenemesi(s, +b.dataset.no), { ad: `${s.ad} denemesi ${+b.dataset.no + 1}`, don: "deneme", den: 1, dk: 30, havuz: [s.id] }); });
  app.querySelectorAll(".chip").forEach(b => b.onclick = () => { const q = b.dataset; if (q.d) sec.has(q.d) ? sec.delete(q.d) : sec.add(q.d); if (q.n) adet = +q.n; if (q.z) sur = +q.z; deneme(); app.querySelector(q.d ? `[data-d=${q.d}]` : q.n ? `[data-n="${q.n}"]` : `[data-z="${q.z}"]`).focus(); });
  $("#bas").onclick = () => { const L = DERS.filter(s => sec.has(s.id)).map(s => kar(s.u.flatMap(u => u.k.flatMap(t => t.s)))), l = []; for (let i = 0; l.length < adet; i++) { const p = L[i % L.length]; if (p.length) l.push(p.pop()); else if (!L.some(x => x.length)) break; }
    basla(l, { ad: "Deneme", don: "deneme", den: 1, n: adet, dk: sur ? adet * 1.5 : 0, havuz: sec.size === 1 ? [...sec] : undefined }); };
}
function yanlislar() {
  const y = yanlis();
  app.innerHTML = `<div class="w nar"><h1>Yanlışlarım</h1>${y.length ? `<p>${y.length} soru seni bekliyor. Doğru çözdüğün soru bu listeden çıkar.</p><div class="row"><button class="pri" id="yc">Yanlışlarımı çöz</button></div><ul class="les">${y.map(k => `<li>${met(SORU[k].q.replace(/\[\[.*?\]\]/g, "(şekilli soru)"))}<br><a href="#${SORU[k].t}" style="font-size:15px">${esc(KONU[SORU[k].t].ad)} konusunu oku</a></li>`).join("")}</ul>` : `<p>Listen boş. Testlerde yanlış yaptığın sorular burada toplanır, sonra yeniden çözebilirsin.</p><a class="btn pri" href="#deneme">Deneme çöz</a>`}</div>`;
  if (y.length) $("#yc").onclick = () => basla(y.map(k => SORU[k]), { ad: "Yanlışlarım", don: "yanlislar", n: 20 });
}
function ilerleme() {
  const h = Object.values(KONU), n = h.filter(t => S.t[t.id]?.b >= 60).length;
  app.innerHTML = `<div class="w nar"><h1>İlerlemem</h1><div class="big" style="margin-top:20px">${n} / ${h.length}</div><p>konunun testinde en az %60 aldın.</p><h2>Derslere göre</h2><p>Konuyu okumak, çalışmayı bitirmek ve testi geçmek çubuğu doldurur.</p>${DERS.map(s => { const p = yuzde(s); return `<div class="cl" style="margin:8px 0"><b>${s.ad}</b> %${p}${cubuk(p, s.renk)}</div>`; }).join("")}
  <h2>Son denemeler</h2>${S.d.length ? `<ul class="les">${S.d.slice(-10).reverse().map(d => `<li><b>${d.d} / ${d.n}</b> ${esc(d.ad)}, ${new Date(d.z).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</li>`).join("")}</ul>` : "<p>Henüz deneme çözmedin.</p>"}</div>`;
}
let sekIstek = "";
document.addEventListener("click", e => { const a = e.target.closest?.("[data-sek]"); if (a) sekIstek = a.dataset.sek; });
function git(kaydir = true) {
  clearInterval(sayac); Ses.dur(); Ses.degis = null; sinav = null; const h = location.hash.slice(1), s = DERS.find(x => x.id === h);
  menuIsaret(); menuAc(false);
  document.documentElement.classList.remove("kapida"); // karşılama ekranı kendisi ekler
  App.cerceve?.(h);
  if (App.engel?.(h) || App.kapi?.(h)) { if (kaydir) scrollTo(0, 0); return; }
  if (s) dersS(s); else if (Object.hasOwn(KONU, h)) konuS(KONU[h], sekIstek || "anlat"); else ({ deneme, yanlislar, ilerleme, gorunum: gorunumS, ...App.sayfa }[h] || ana)();
  sekIstek = "";
  if (kaydir) { scrollTo(0, 0); app.classList.remove("gec"); void app.offsetWidth; app.classList.add("gec"); }
}
const gorunumS = () => { app.innerHTML = `<div class="w nar"><h1>Ayarlar</h1>${gorunumKutu()}</div>`; };
// Logonun solundaki üç çizgi, soldan açılan menü. Öge: [adres, ad] ya da [ad, simge, [[adres, ad], ...]] (açılır grup).
const menu = l => {
  const m = $("#menu"), an = JSON.stringify(l), bag = ([h, a]) => `<a href="#${h}">${simge(h)}<span>${a}</span></a>`; if (m.dataset.k === an && m.firstChild) return menuIsaret(); m.dataset.k = an;
  m.innerHTML = l.length ? `<button type="button" id="md" aria-label="Menü" aria-expanded="false" aria-controls="dig"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="3.200" rx="1.600" fill="#1e9be0"/><rect x="2" y="10.400" width="14" height="3.200" rx="1.600" fill="#f5a524"/><rect x="2" y="16.800" width="20" height="3.200" rx="1.600" fill="#e5484d"/></svg></button><div id="dgg"></div><nav id="dig" aria-label="Menü"><div class="dig-b"><b>Menü</b><button type="button" id="dgk" aria-label="Menüyü kapat">✕</button></div>${l.map(x => Array.isArray(x[2]) ? `<details name="dig"><summary>${simge(x[1])}<span>${x[0]}</span>${simge("asagi")}</summary><div>${x[2].map(bag).join("")}</div></details>` : bag(x)).join("")}</nav>` : "";
  menuIsaret();
};
const menuAc = ac => { const d = $("#dig"); if (!d || d.classList.contains("acik") === ac) return; d.classList.toggle("acik", ac); $("#ust").classList.toggle("macik", ac); $("#md").setAttribute("aria-expanded", ac); if (ac) { const a = d.querySelector("details:has([aria-current])"); if (a) a.open = true; $("#dgk").focus({ preventScroll: true }); } };
const menuIsaret = () => {
  const h = "#" + (location.hash.slice(1) || "ana");
  document.querySelectorAll("#menu a").forEach(a => a.hash === h ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
};
// Konu arama: ana sayfada, kitapların altında.
function araBagla() {
  const g = $("#ara"), c = $("#bul");
  g.oninput = () => { const a = kucuk(g.value); const r = a.length < 2 ? [] : Object.values(KONU).filter(t => kucuk(t.ad + " " + t.a.join(" ") + " " + (YAZI[t.id] || "").replace(/\*\*/g, "")).includes(a)).sort((p, q) => kucuk(q.ad).includes(a) - kucuk(p.ad).includes(a)).slice(0, 12);
    c.innerHTML = r.length ? `<div class="list">${r.map(t => `<a href="#${t.id}"><span>${KSIM[t.id] || ""} ${esc(t.ad)}</span><small>${t.ders.ad}</small></a>`).join("")}</div>` : a.length > 1 ? `<p class="yok">Bu sözcükle bir konu bulunamadı.</p>` : ""; };
  g.onkeydown = e => { if (e.key === "Enter") $("#bul a")?.click(); else if (e.key === "Escape") { g.value = ""; g.oninput(); } };
}
document.addEventListener("click", e => {
  const t = e.target; if (t.closest?.("#md")) return menuAc(!$("#dig").classList.contains("acik")); if (!t.closest?.("#dig") || t.closest("#dgk,#dig a")) menuAc(false);
  if (t.closest?.("#ust .logo")) { e.preventDefault(); if (/^#?(ana)?$/.test(location.hash)) git(); else location.hash = "#ana"; } // logo her yerden ana sayfaya döner
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#dig")?.classList.contains("acik")) { menuAc(false); $("#md").focus(); } });
const yazi = (h, l) => () => { app.innerHTML = `<div class="w nar"><h1>${h}</h1>${l.map(([a, m]) => `<section class="blok"><h2>${a}</h2><ul class="dil">${m.map(x => `<li>${x}</li>`).join("")}</ul></section>`).join("")}<div class="row"><a class="btn pri" href="#ana">Ana sayfa</a><a class="btn" href="#istek">İstek yaz</a></div></div>`; };
const KILAVUZ = yazi("Kullanım rehberi", [["Ders çalışma", ["Ana sayfada bir <b>kitaba</b> dokun, konuyu seç.", "<b>Konu</b> sekmesinde oku ya da dinle; <b>Çalışma</b> ve <b>Test</b> sekmeleriyle pekiştir.", "Üstteki <b>büyüteç</b> ile bütün konularda arama yap."]], ["Oyunlar", ["Ana sayfadan ya da sol üstteki üç çizgiden <b>Oyunlar</b>ı aç; oyunu ve seviyeyi seç.", "<b>Tek başına oyna</b> ya da <b>Arkadaşınla yarış</b>: çevrim içi üyelerden birini davet et ya da oda kodunu paylaş.", "Bir odada en çok 4 kişi oynar. Masa oyunlarında boş yerlere robot oturur."]], ["Nick ve giriş", ["Giriş ekranına <b>nick'ini</b> ya da <b>e-posta adresini</b>, sonra şifreni yaz.", "Nick'ini <b>Profilim > Bilgilerim</b>den değiştirebilirsin. Aynı nick iki kişide olamaz.", "Şifreni unutursan <b>Şifremi unuttum</b>a dokunup e-posta adresini yaz."]], ["Ayarlar", ["Sağ üstteki <b>palet</b> düğmesiyle gece modunu, rengi, yazı boyutunu, yazı tipini ve zemini seç. Seçimlerin bütün cihazlarında aynı görünür.", "Konu sayfasında ses ve konuşma hızını seç."]], ["İletişim", ["<b>Üyeler</b>den bir kişiyi seçip mesaj gönder.", "Sorun ve önerilerini <b>İstek</b> bölümüne yaz."]]]);
const YENILIK = yazi("Güncellemeler", [["Aralık 2026", ["Ataç çay koyuyor! “Çay ver” de; şekerini seç, yudum yudum iç, yanına simit iste. Yemek hazırlıyor, hediye paketi getiriyor, beşlik çakıyor.", "Ataç'a yeni yetenekler: günün üç görevi, odak saati, mola hareketleri, taş kâğıt makas, Kelime bil, başkentler, gezegenler, Roma rakamı ve heceleme.", "Sayfaların boşlukları ve köşeleri düzeltildi. Güncellemeler artık daha küçük iner.", "Ataç takvimi biliyor: gece 21.00'den sonra öğrencileri uykuya yolluyor, bayramları ve kandilleri kutluyor, yılbaşında Noel Baba oluyor. Ramazan'da iftara ne kadar kaldığını söylüyor, ezan vaktinde haber veriyor.", "Artık herkesin bir nick'i var. Listelerde yalnız nick görünür; girişte e-posta yerine nick yazabilirsin. Nick'ini Profilim > Bilgilerim'den değiştir.", "Mesaj ve bildirim gelince kısık bir ses çalar. İstersen Kişiselleştirme'den kapat.", "Ataç artık canlı bir maskot: şapka, gözlük ve elbise değiştirir; bulunduğun sayfayı okuyup oradan bilgi verir ve soru sorar. Korsan, astronot, dedektif gibi kılıklara girer, takımının formasını giyer; koşar, basket ve bilardo oynar, plajda güneşlenir. Testte ve oyunda sana takılır, beğenine teşekkür eder, hava durumuna göre giyinir, bilmece sorar, hikâye uydurur. Ona yazabilirsin. Sıkılırsan Kişiselleştirme'den kapat ya da seyrek çağır.", "Üst satır yenilendi: net logo, renkli ve hareketli simgeler.", "Üst bölüm tek satır oldu: menü, logonun solundaki üç çizgiden açılıyor.", "Kişiselleştirme paneli geldi: renk, yazı tipi, zemin, köşeler. Seçimlerin bütün cihazlarında aynı.", "Üyelerin profil resimleri artık herkese görünüyor.", "Birden çok konuda tekrar eden 52 soru yenilendi.", "Ayarlar sayfası yenilendi; gri kalan yerler renklendi. İstersen Ayarlar\'dan vurgu rengini Gri yapabilirsin.", "Bildirimler, gece / gündüz düğmesi ve profil resmin sağ üstte tek kutuda toplandı.", "Ana sayfanın altında çevrim içi üyeler, bugün gelenler ve en yeni üyeler var.", "Şu anki ziyaretçiler: üyeler ve ziyaretçiler hangi sayfada, birlikte görünür.", "Giriş ve kayıt ekranı baştan tasarlandı; görünüm ayarları artık yalnızca Profil ve Ayarlar sayfasında.", "Uygulamanın yeni simgesi geldi.", "Üst panele zil, mesaj ve son konular kutusu geldi; duyurular zilin altında açılıyor.", "Yeni masa oyunları: 101 Okey ve Kızma Birader. Oyunlar artık rozet ve puan kazandırıyor.", "Fiziki, siyasi ve coğrafi büyük haritalar; 81 ilin ilçe haritaları.", "Kitaplarım açıldı: kitapları oku ya da dinle.", "Konular tek sütunda, makale gibi ve daha ayrıntılı anlatılıyor; 20 yeni konu ve yüzlerce yeni soru geldi.", "Oyunlar açıldı: bulmaca, sayı, harita ve bilgi oyunları. Tek başına ya da 2-3 üye birlikte oynanır; çevrim içi üyeler oyuna çağrılabilir.", "Arama üst panele taşındı; üst panel artık sabit.", "Gri, siyah ve beyaz yeni görünüm.", "Konu sayısı iki katına çıktı; anlatımlar örneklerle uzatıldı.", "Alt bölüme rehber, forum, e-posta ve sosyal medya bağlantıları eklendi."]]]);
// uyelik.js bu nesneyi kullanır; sunucu yoksa uygulama üyeliksiz çalışır.
// Bitirilen oyunlar rozetler için sayılır: n oyun, g kazanılan, l denenen oyunlar.
const oyunSay = (id, kazandi) => { const x = S.oy ||= { n: 0, g: 0, l: [] }; x.n++; if (kazandi) x.g++; if (!x.l.includes(id)) x.l.push(id); kaydet(); };
window.App = { durumS: () => S, soruKonu: k => SORU[k]?.t, ayar, ayarYaz, gorunum, menuAc, oyunSay, SORU, met, ikonGeldi, band, tema: v => { ayar.set("sinif4-tema", v); ayarYaz(); gorunum(); }, $, app, esc, git, menu, ikon, cubuk, gorunumKutu, katla, uye: null, sayfa: { kilavuz: KILAVUZ, yenilikler: YENILIK }, birles, bos, esle,
  oku: () => S, ders: () => /^(?!ana$|$)/.test(location.hash.slice(1)) && (!!sinav || Object.hasOwn(KONU, location.hash.slice(1))),
  yuzde: (d, s) => { const y = S; S = { ...bos(), ...d }; const p = yuzde(s); S = y; return p; },
  bagla(kimlik, d) { clearTimeout(zam); depo = null; AN = "sinif4-v1" + (kimlik ? "-" + kimlik : ""); yukle(); depo = d; },
  basla() {
    addEventListener("hashchange", () => git());
    const ac = d => { git(!app.dataset.son); delete app.dataset.son; // son hal zaten ekrandaysa giriş canlandırması yok
      if (d?.sinav?.l?.every(m => SORU[m.k])) { sinav = d.sinav; sinavCiz(); } if (!App.uye) baglan(); };
    window.claude?.hot?.snapshot?.(() => ({ sinav }));
    window.claude?.hot?.ready ? window.claude.hot.ready(ac) : ac(window.claude?.hot?.data);
  } };
}
