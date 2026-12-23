// Sözlük, Sor Bilgin ve iletişim sayfaları.
{
const { $, app, esc } = App, { SB, form } = App.parca;
const sade = s => s.toLocaleLowerCase("tr").replace(/[âîû]/g, c => ({ "â": "a", "î": "i", "û": "u" })[c]).trim();
const baslik = (ad, alt) => `<div class="w nar"><h1>${ad}</h1>${alt ? `<p>${alt}</p>` : ""}`;
const oku = (dugme, parcalar, en) => { Ses.degis = null; Ses.baslat(parcalar.map(p => [dugme, p]), en); };

// ---- Sözlük
const bolunmus = {};
const SOZLER = k => bolunmus[k] ||= SOZLUK[k].trim().split("\n").map(l => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
// Büyük sözlük yalnız gerektiğinde indirilir (açılış hızlı kalsın); sonra cihazda saklanır.
let buyukSoz, soz = false;
App.sozlukYukle = () => buyukSoz ||= new Promise(ok => { const x = document.createElement("script"); x.src = "sozluk-buyuk.js"; x.onload = () => { soz = true; for (const k in bolunmus) delete bolunmus[k]; ok(); }; x.onerror = () => { buyukSoz = null; x.remove(); ok(); }; document.head.append(x); });
const ABC = { tr: "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ", en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" };
const IKON = d => `<svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const YILDIZ = IKON('<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>'), SESI = IKON('<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"/>');
const sirali = {}, SAYFADA = 40; // sıralı listeler bir kez hazırlanır; bir sayfada 40 madde
// 1 … 4 5 6 … 20 biçiminde sayfa düğmeleri
const sayfalar = (n, s) => { if (n < 2) return ""; const l = [...new Set([1, ...(s < 4 ? [2, 3, 4] : s > n - 3 ? [n - 3, n - 2, n - 1] : [s - 1, s, s + 1]), n])].filter(x => x > 0 && x <= n); return `<nav class="syf" aria-label="Sayfalar"><button data-s="${s - 1}" aria-label="Önceki sayfa" ${s < 2 ? "disabled" : ""}>‹</button>${l.map((x, i) => (i && x - l[i - 1] > 1 ? `<i>…</i>` : "") + `<button data-s="${x}" aria-label="${x}. sayfa" ${x === s ? 'aria-current="page"' : ""}>${x}</button>`).join("")}<button data-s="${s + 1}" aria-label="Sonraki sayfa" ${s === n ? "disabled" : ""}>›</button></nav>`; };
let tur = "turkce", aranan = "", harf = "", grup = "";
const GRUP = [
  ["kelime", "Kelime Sözlükleri", "Türkçe, eş ve zıt anlamlı", "sozluk", "#a85d00", ["turkce", "esanlam", "zit"]],
  ["ingilizce", "İngilizce Sözlük", "İngilizce - Türkçe", "ingilizce", "#5b4b9a", ["ingilizce"]],
  ["deyim", "Deyimler Sözlüğü", "Deyim ve atasözleri", "iletisim", "#8a5a1f", ["deyim"]],
  ["terim", "Terimler Sözlüğü", "Ders, teknoloji, coğrafya", "fen", "#1f6f5c", ["terim", "teknoloji", "cografya"]],
  ["hepsi", "Hepsinde Ara", "Bütün sözlüklerde", "ara", "#44546a", ["hepsi"]],
  ["fav", "Sakladıklarım", "Sakladığın sözcükler", "yildiz", "#8b2f3f", ["fav"]]
];
const FAV = "sinif4-sozluk-fav", favlar = () => { try { return JSON.parse(localStorage.getItem(FAV)) || []; } catch { return []; } };
function sozluk() {
  const T = { hepsi: "Hepsinde ara", turkce: "Türkçe", deyim: "Deyim ve atasözü", ingilizce: "İngilizce", teknoloji: "Teknoloji terimleri", esanlam: "Eş anlamlı", zit: "Zıt anlamlı", terim: "Ders terimleri", cografya: "Coğrafya terimleri", fav: "Sakladıklarım" };
  const dil = tur === "ingilizce" ? "en" : "tr";
  const satir = k => SOZLER(k).map(([a, b]) => [a, b, k]);
  const say1 = k => soz ? SOZLER(k).length : SOZLUK_SAYI[k];
  const tumu = Object.keys(SOZLUK).reduce((n, k) => n + say1(k), 0);
  if (!grup) {
    const G = SOZLER(["turkce", "deyim", "ingilizce", "teknoloji"][Math.floor(Date.now() / 864e5) % 4]), gun = G[Math.floor(Date.now() / 864e5) * 7 % G.length];
    const say = l => (l[0] === "hepsi" ? tumu : l[0] === "fav" ? favlar().length : l.reduce((n, k) => n + say1(k), 0)).toLocaleString("tr-TR");
    app.innerHTML = App.band("#a85d00", "", `${simge("sozluk")}<span>Sözlük</span>`, "") + `<div class="w nar"><div class="karolar">${GRUP.map(([k, ad, alt, sg, renk, l], i) => `<button class="karo" data-grup="${k}" style="--c:${renk};--i:${i}">${simge(sg)}<b>${ad}</b><small>${alt}</small><small>${say(l)} madde</small></button>`).join("")}</div>
      <div class="kut"><h3 style="margin-top:0">Günün sözü</h3><p><b>${esc(gun[0])}</b>: ${esc(gun[1])}</p></div></div>`;
    app.querySelectorAll("[data-grup]").forEach(b => b.onclick = () => { grup = b.dataset.grup; tur = GRUP.find(g => g[0] === grup)[5][0]; aranan = harf = ""; sozluk(); scrollTo(0, 0); });
    return;
  }
  const g = GRUP.find(g => g[0] === grup);
  app.innerHTML = App.band(g[4], `<button type="button" id="sg">‹ Sözlükler</button>`, `${simge(g[3])}<span>${g[1]}</span>`, "") + `<div class="w nar" id="sk"></div>`;
  $("#sg").onclick = () => { grup = ""; aranan = harf = ""; sozluk(); };
  if (!soz && !sozluk.denendi) { $("#sk").innerHTML = "<p>Sözlük yükleniyor...</p>"; const g0 = grup; App.sozlukYukle().then(() => { sozluk.denendi = !soz; if (grup === g0 && $("#sk") && location.hash === "#sozluk") sozluk(); sozluk.denendi = false; }); return; }
  const hazir = tur !== "fav" && sirali[tur + !!soz], L = hazir || (tur === "hepsi" ? Object.keys(SOZLUK).flatMap(satir) : tur === "fav" ? favlar().map(f => Object.keys(SOZLUK).flatMap(satir).find(x => x[2] + "|" + x[0] === f)).filter(Boolean) : satir(tur));
  const sirala = new Intl.Collator(dil).compare; if (tur !== "fav" && !hazir) { L.sort((a, b) => sirala(a[0], b[0])); sirali[tur + !!soz] = L; }
  const ilk = k => k.charAt(0).toLocaleUpperCase(dil).replace("Â", "A").replace("Î", "İ").replace("Û", "U");
  const var_ = new Set(L.map(x => ilk(x[0]))), harfler = tur === "hepsi" || tur === "fav" ? [] : [...ABC[dil]].filter(h => var_.has(h));
  $("#sk").innerHTML = `<div class="arac">${g[5].length > 1 ? `<div class="serit">${g[5].map(k => `<button data-t="${k}" aria-pressed="${k === tur}">${T[k]}</button>`).join("")}</div>` : ""}
  <input id="sa" type="search" aria-label="Sözlükte ara" placeholder="Aradığın sözcüğü yaz" value="${esc(aranan)}">
  ${harfler.length ? `<div class="serit harfler" aria-label="Harfler">${harfler.map(h => `<button data-h="${h}" aria-pressed="${h === harf}">${h}</button>`).join("")}</div>` : ""}
  <div class="alt"><span id="sn" role="status"></span>${tur === "hepsi" || tur === "fav" ? "" : `<button id="st">Test çöz</button>`}</div></div><div id="sl"></div>`;
  let syf = 1;
  const ciz = () => {
    const a = sade(aranan), F = favlar();
    const S = a ? L.filter(([k, v, t]) => sade(k).includes(a) || ((t === "ingilizce" || tur === "hepsi") && sade(v).includes(a))).sort((p, q) => (sade(q[0]) === a) - (sade(p[0]) === a) || sade(q[0]).startsWith(a) - sade(p[0]).startsWith(a))
      : harf ? L.filter(x => ilk(x[0]) === harf) : tur === "hepsi" ? [] : L;
    $("#sn").textContent = S.length ? S.length.toLocaleString("tr-TR") + " madde" : tur === "hepsi" && !a ? "Bütün sözlüklerde aramak için yazmaya başla." : "";
    $("#sl").innerHTML = (S.slice((syf - 1) * SAYFADA, syf * SAYFADA).map(([k, v, t]) => { const f = F.includes(t + "|" + k); return `<div class="madde"><span><b>${esc(k)}</b> ${esc(v)}${tur === "hepsi" || tur === "fav" ? `<small>${T[t]}</small>` : ""}</span><button data-f="${esc(t + "|" + k)}" aria-pressed="${f}" aria-label="${esc(k)} sözünü sakla" title="Sakla">${YILDIZ}</button>${Ses.var() ? `<button data-o="${esc(k)}" data-a="${esc(v)}" data-d="${t}" aria-label="${esc(k)} sözünü dinle" title="Dinle">${SESI}</button>` : ""}</div>`; }).join("")
      + sayfalar(Math.ceil(S.length / SAYFADA), syf)) || (tur === "fav" ? "<p>Henüz sakladığın sözcük yok. Bir sözcüğün yanındaki yıldıza dokun.</p>" : tur === "hepsi" && !a ? "" : `<p>Bulunamadı. <a href="#sor">Sor Bilgin'e yazabilirsin.</a></p>`);
  };
  if ($("#st")) $("#st").onclick = () => sozTest(T[tur] + " testi", SOZLER(tur).filter(x => x[1].length < 90));
  ciz();
  $("#sa").oninput = e => { aranan = e.target.value; harf = ""; app.querySelectorAll("[data-h]").forEach(x => x.setAttribute("aria-pressed", "false")); syf = 1; ciz(); };
  app.querySelectorAll("[data-h]").forEach(b => b.onclick = () => { harf = harf === b.dataset.h ? "" : b.dataset.h; aranan = $("#sa").value = ""; syf = 1; app.querySelectorAll("[data-h]").forEach(x => x.setAttribute("aria-pressed", x.dataset.h === harf)); ciz(); });
  app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tur = b.dataset.t; aranan = harf = ""; sozluk(); });
  $("#sl").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.s) { syf = +b.dataset.s; ciz(); scrollTo(0, Math.max(0, $("#sl").getBoundingClientRect().top + scrollY - document.getElementById("ust").offsetHeight - 8)); return; }
    if (b.dataset.f) { const F = favlar(), i = F.indexOf(b.dataset.f); i < 0 ? F.push(b.dataset.f) : F.splice(i, 1); try { localStorage.setItem(FAV, JSON.stringify(F.slice(-500))); } catch {} b.setAttribute("aria-pressed", i < 0); return; }
    if (b.dataset.d === "ingilizce") oku(b, [b.dataset.o], true); else oku(b, [b.dataset.o + ". " + b.dataset.a]);
  };
}

// ---- Tarihte bugün
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const gunAdi = k => +k.slice(3) + " " + AYLAR[k.slice(0, 2) - 1];
let ay = 0;
function tarihS() {
  const b = new Date(), bugun = String(b.getMonth() + 1).padStart(2, "0") + "-" + String(b.getDate()).padStart(2, "0");
  if (!ay) ay = b.getMonth() + 1;
  const olay = o => `<li><b>${gunAdi(o[0])} ${esc(o[1])}</b><br>${esc(o[2])}</li>`;
  const bolum = (ad, k) => {
    const L = App.tarih(k), bu = L.filter(o => o[0] === bugun), sira = [...L.filter(o => o[0] > bugun), ...L.filter(o => o[0] < bugun)];
    return `<h2>${ad}</h2>${bu.length ? `<ul class="les">${bu.map(olay).join("")}</ul>` : `<p>Bugün için kayıtlı olay yok. Sıradaki olaylar:</p><ul class="les">${sira.slice(0, 3).map(olay).join("")}</ul>`}`;
  };
  const secili = String(ay).padStart(2, "0");
  app.innerHTML = baslik("Tarihte bugün", "Bugün " + gunAdi(bugun) + ".") + bolum("Türkiye tarihinde", "turkiye") + bolum("Dünya tarihinde", "dunya") +
    `<p><a href="https://tr.wikipedia.org/wiki/${encodeURIComponent(gunAdi(bugun).replace(" ", "_"))}" target="_blank" rel="noopener">Bugünün bütün olayları (Vikipedi, bir büyüğünle bak)</a></p>
    <h2>Aylara göre</h2><div class="row">${AYLAR.map((a, i) => `<button data-ay="${i + 1}" aria-pressed="${i + 1 === ay}">${a}</button>`).join("")}</div>
    <ul class="les">${[...App.tarih("turkiye"), ...App.tarih("dunya")].filter(o => o[0].startsWith(secili)).sort().map(olay).join("")}</ul></div>`;
  app.querySelectorAll("[data-ay]").forEach(x => x.onclick = () => { ay = +x.dataset.ay; const y = scrollY; tarihS(); scrollTo(0, y); });
}

// Sözlükten çoktan seçmeli test
function sozTest(ad, L) {
  const kar = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const S = kar(L).slice(0, 10), soru = tur === "esanlam" ? "Eş anlamlısı hangisi?" : tur === "zit" ? "Zıt anlamlısı hangisi?" : "Anlamı hangisi?";
  let i = 0, dogru = 0; const adres = location.hash;
  const ciz = () => {
    if (location.hash !== adres) return;
    if (i === S.length) { App.test?.({ ad, d: dogru, n: S.length }); app.innerHTML = baslik(ad) + `<div class="big">${dogru} / ${S.length}</div><div class="row"><button class="pri" id="y">Yeniden çöz</button><button id="g">Sözlüğe dön</button></div></div>`; $("#y").onclick = () => sozTest(ad, L); $("#g").onclick = sozluk; return; }
    const [k, v] = S[i], o = kar([v, ...kar([...new Set(L.map(x => x[1]))].filter(x => x !== v)).slice(0, 3)]);
    app.innerHTML = baslik(ad) + `<div class="row" style="justify-content:space-between"><b>${i + 1} / ${S.length}</b><button id="g">Bitir</button></div><p>${soru}</p><div class="q">${esc(k)}</div><div class="opts">${o.map((x, j) => `<button data-j="${j}"><b>${"ABCD"[j]})</b><span>${esc(x)}</span></button>`).join("")}</div><div class="fb" aria-live="polite"></div><div id="ile"></div></div>`;
    $("#g").onclick = sozluk;
    app.querySelector(".opts").onclick = e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      const d = o[b.dataset.j] === v; dogru += d; App.cevap?.();
      app.querySelectorAll(".opts button").forEach((x, j) => { x.disabled = true; if (o[j] === v) x.className = "g"; else if (x === b) x.className = "b"; });
      const f = $(".fb"); f.className = "fb " + (d ? "g" : "b"); f.textContent = d ? "Doğru!" : "Olmadı. Doğrusu: " + v;
      $("#ile").innerHTML = `<button class="pri" id="s">${i + 1 < S.length ? "Sonraki" : "Sonucu gör"}</button>`; $("#s").onclick = () => { i++; ciz(); };
    };
  };
  ciz();
}

// ---- Sor Bilgin (cevaplar yardimci.js'te). Konuşma yalnızca bu cihazda, sayfa açık kaldığı sürece durur.
let sohbet = [], sahibi = null;
function sor() {
  if (sahibi !== App.uye.id) { sohbet = []; sahibi = App.uye.id; }
  app.innerHTML = baslik("Sor Bilgin", "Derslerden, sözlükten ya da uygulamadan merak ettiğini yaz.") +
    `<div class="hzlar">${["Tarihte bugün", "Matematik testi", "Fen konuları"].map(x => `<button type="button" class="hz">${x}</button>`).join("")}</div>
    <label class="al ck" for="net"><input type="checkbox" id="net" ${localStorage.getItem("sinif4-net") === "0" ? "" : "checked"}><span>Uygulamada bulamazsan internetten de ara (Vikipedi)</span></label><div id="so" aria-live="polite"></div><form id="sf"><label class="al" for="soru-m">Sorun<textarea id="soru-m" name="m" rows="2" maxlength="200" required></textarea></label><button class="pri">Sor</button></form></div>`;
  const ciz = () => {
    if (!$("#so")) return;
    $("#so").innerHTML = sohbet.map((x, i) => `<div class="msj ${x.r === "a" ? "" : "ben"}"><b>${x.r === "a" ? "Bilgin" : "Sen"}</b><p>${esc(x.m)}</p>${x.ara ? `<div class="row"><button type="button" data-net="${i}">İnternette de ara</button></div>` : ""}${x.dis ? `<div class="row">${x.dis.map(([u, a]) => `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(a)}</a>`).join("")}</div>` : ""}${x.sik ? `<div class="opts">${x.sik.map((o, j) => `<button type="button" data-s="${i}" data-j="${j}" ${x.secim === undefined ? "" : `disabled class="${o === x.dogru ? "g" : j === x.secim ? "b" : ""}"`}><b>${"ABCD"[j]})</b><span>${esc(o)}</span></button>`).join("")}</div>${x.secim === undefined ? "" : `<p><b>${x.sik[x.secim] === x.dogru ? "Doğru!" : "Olmadı."}</b> ${esc(x.acik || "")}</p><button type="button" data-yeni="${esc(x.istek)}">Bir soru daha</button>`}` : ""}${x.baglar?.length ? `<p>${x.baglar.map(([h, a]) => `<a href="#${esc(h)}">${esc(a)}</a>`).join("<br>")}</p>` : ""}${x.r === "a" && Ses.var() ? `<button type="button" data-i="${i}">Dinle</button>` : ""}</div>`).join("");
  };
  const netAcik = () => localStorage.getItem("sinif4-net") !== "0";
  // İnternet cevabı ayrı bir balon olarak gelir.
  const netten = async (i, m, kim) => {
    const l = sohbet, bekle = { r: "a", m: "İnternette arıyorum..." }; delete l[i].ara; l.splice(i + 1, 0, bekle); ciz();
    const c = await App.internet(m); if (kim !== sahibi) return; Object.assign(bekle, c); ciz();
    $("#so")?.lastElementChild?.scrollIntoView({ block: "nearest" });
  };
  const gonder = async m => {
    const kim = sahibi, l = sohbet; l.push({ r: "u", m }); ciz();
    const c = await App.cevapla(m); if (kim !== sahibi) return;
    const q = c.soru && Object.values(KONU).flatMap(t => t.s).find(q => q.k === c.soru);
    const sira = l.push({ r: "a", ...c, ...(q ? { dogru: q.o[0], acik: q.y, istek: m } : {}) }) - 1;
    if (!c.soru && App.aranabilir(m)) { if (c.bulunamadi && netAcik()) { ciz(); netten(sira, m, kim); } else l[sira].ara = m; } if (l.length > 60) l.splice(0, l.length - 60); ciz();
    $("#so")?.lastElementChild?.scrollIntoView({ block: "nearest" });
  };
  ciz();
  $("#so").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.i !== undefined) oku(b, [sohbet[b.dataset.i].m]);
    else if (b.dataset.s !== undefined) { const x = sohbet[b.dataset.s]; if (x.secim !== undefined) return; x.secim = +b.dataset.j; App.cevap?.(); ciz(); }
    else if (b.dataset.net !== undefined) netten(+b.dataset.net, sohbet[b.dataset.net].ara, sahibi);
    else if (b.dataset.yeni) gonder(b.dataset.yeni);
  };
  $("#net").onchange = e => localStorage.setItem("sinif4-net", e.target.checked ? "1" : "0");
  app.querySelectorAll(".hz").forEach(b => b.onclick = () => gonder(b.textContent));
  $("#soru-m").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#sf").requestSubmit(); } };
  $("#sf").onsubmit = e => { e.preventDefault(); const t = $("#soru-m"), m = t.value.trim(); if (!m) return; t.value = ""; gonder(m); };
}

// ---- İletişim: üye yöneticiye yazar, yönetici cevaplar.
async function api2(i, v) {
  const { data, error } = await SB.rpc("emir_ek", { i, v: v || {} });
  if (!error) return data;
  throw new Error(error.code === "PGRST202" ? "İletişim bölümü henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene.");
}
const tarih = z => new Date(z * 1e3).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
let zam = 0;
async function iletisim(id) {
  clearInterval(zam); const y = App.uye.rol === "yonetici", site = `<p class="not">Web sitemiz: <a href="https://www.tkbilgin.com" target="_blank" rel="noopener">www.tkbilgin.com</a></p>`;
  if (y && !id) {
    app.innerHTML = baslik("İletişim", "Üyelerden gelen mesajlar. Yeni mesaj başlatmak için aşağıdan üye seç.") + `<div id="kl"><p>Yükleniyor...</p></div><div class="row"><a class="btn" href="#uyeler">Üyelerden birine yaz</a></div>${site}</div>`;
    try { const j = await api2("konusmalar"); if ($("#kl")) $("#kl").innerHTML = j.l.map(k => `<a class="cl" style="display:block;text-decoration:none" href="#iletisim-${esc(k.id)}"><b>${App.kisi?.isim(k.id, k.ad, k.rol) || esc(k.ad)}</b>${+k.yeni ? ` <span class="rozet">${+k.yeni} yeni</span>` : ""}<br>${esc(k.metin.slice(0, 120))}<br><small>${tarih(k.zaman)}</small></a>`).join("") || "<p>Henüz mesaj yok.</p>"; }
    catch (x) { if ($("#kl")) $("#kl").textContent = x.message; }
    return;
  }
  app.innerHTML = baslik("İletişim", y ? "" : "Sorunu, isteğini ya da önerini yaz. Yönetici buradan cevap verir.") + `${y ? `<a class="btn" href="#iletisim">Tüm mesajlar</a>` : ""}<h2 id="kim"></h2><div id="ml"><p>Yükleniyor...</p></div><form id="mf"><label class="al" for="metin">Mesajın<textarea id="metin" name="metin" rows="3" maxlength="1000" required></textarea></label><button class="pri">Gönder</button><div class="fb" aria-live="polite"></div></form>${site}</div>`;
  const ml = $("#ml"); let son = "";
  const yukle = async () => {
    if (!ml.isConnected) return clearInterval(zam); if (document.hidden) return;
    try {
      const j = await api2("mesajlar", { id }), h = j.l.map(m => `<div class="msj ${m.yonetimden === y ? "ben" : ""}"><b class="nk ${m.yonetimden ? "nk-yonetici" : "nk-ogrenci"}">${m.yonetimden === y ? "Sen" : m.yonetimden ? "Yönetici" : esc(j.ad)}</b><p>${esc(m.metin)}</p><small>${tarih(m.zaman)}</small></div>`).join("") || "<p>Henüz mesaj yok.</p>";
      if (ml.isConnected && h !== son) { ml.innerHTML = son = h; if (y) $("#kim").textContent = j.ad; }
      sayiYenile();
    } catch (x) { if (ml.isConnected && !son) ml.textContent = x.message; }
  };
  form($("#mf"), async v => { await api2("mesaj-gonder", { id, ...v }); App.sohbet?.haberVer(id, "iletisim"); $("#mf").reset(); await yukle(); return "Gönderildi."; });
  await yukle(); if (ml.isConnected) zam = setInterval(yukle, 20e3);
}

// Menüde okunmamış mesaj sayısı
let yeni = 0;
function isaretle() { for (const a of document.querySelectorAll('#menu a[href="#iletisim"]')) { a.querySelector(".rozet")?.remove(); if (yeni) a.insertAdjacentHTML("beforeend", `<b class="rozet">${yeni}</b>`); } }
async function sayiYenile() { if (!SB || !App.uye || document.hidden) return; try { yeni = +(await api2("okunmamis")).n; isaretle(); } catch {} }
new MutationObserver(() => { if (yeni && !document.querySelector("#menu .rozet")) isaretle(); }).observe($("#menu"), { childList: true });
setInterval(sayiYenile, 60e3); setTimeout(sayiYenile, 3000);

App.ek = { rozet: sayiYenile };
Object.assign(App.sayfa, { sozluk, sor, tarih: tarihS, iletisim: () => iletisim() });
const kapi = App.kapi;
App.kapi = h => {
  clearInterval(zam); if (kapi(h)) return true;
  const m = h.match(/^iletisim-([0-9a-f-]{36})$/); if (m && App.uye?.rol === "yonetici") { iletisim(m[1]); return true; }
  return false;
};
}
