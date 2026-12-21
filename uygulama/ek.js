// Sözlük, Sor EMİR ve iletişim sayfaları.
{
const { $, app, esc } = App, { SB, form } = App.parca;
const sade = s => s.toLocaleLowerCase("tr").replace(/[âîû]/g, c => ({ "â": "a", "î": "i", "û": "u" })[c]).trim();
const baslik = (ad, alt) => `<div class="w nar"><h1>${ad}</h1>${alt ? `<p>${alt}</p>` : ""}`;
const oku = (dugme, parcalar, en) => { Ses.degis = null; Ses.baslat(parcalar.map(p => [dugme, p]), en); };

// ---- Sözlük
const SOZLER = k => SOZLUK[k].trim().split("\n").map(l => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
let tur = "turkce", aranan = "";
function sozluk() {
  const T = { turkce: "Türkçe", deyim: "Deyim ve atasözü", ingilizce: "İngilizce", esanlam: "Eş anlamlı", zit: "Zıt anlamlı", terim: "Ders terimleri" };
  app.innerHTML = baslik("Sözlük") + `<div class="row">${Object.entries(T).map(([k, a]) => `<button data-t="${k}" aria-pressed="${k === tur}">${a}</button>`).join("")}</div>
  <div class="row"><input id="sa" type="search" aria-label="Sözlükte ara" placeholder="${tur === "ingilizce" ? "Türkçe veya İngilizce yaz" : "Aradığın sözcüğü yaz"}" value="${esc(aranan)}" style="width:min(100%,420px)"></div><div class="row"><button class="pri" id="st">Bu sözlükten test çöz (10 soru)</button></div><p id="sn"></p><div id="sl"></div></div>`;
  const L = SOZLER(tur).sort((a, b) => a[0].localeCompare(b[0], tur === "ingilizce" ? "en" : "tr"));
  const ciz = () => {
    const a = sade(aranan), en = tur === "ingilizce";
    const S = !a ? L : L.filter(([k, v]) => sade(k).includes(a) || (en && sade(v).includes(a))).sort((p, q) => sade(q[0]).startsWith(a) - sade(p[0]).startsWith(a));
    $("#sn").textContent = !S.length ? "" : a ? S.length + " sonuç" : L.length + " madde. İlk 40 tanesi gösteriliyor, aramak için yaz.";
    $("#sl").innerHTML = S.slice(0, 40).map(([k, v]) => `<div class="cl row" style="margin-top:8px"><span style="flex:1"><b>${esc(k)}</b><br>${esc(v)}</span><button data-o="${esc(k)}" data-a="${esc(v)}" aria-label="${esc(k)} sözünü dinle">Dinle</button></div>`).join("") || `<p>Bu sözlükte bulunamadı. <a href="#sor">Sor EMİR'e yazabilirsin.</a></p>`;
    if (!Ses.var()) $("#sl").querySelectorAll("button").forEach(b => b.remove());
  };
  $("#st").onclick = () => sozTest(T[tur] + " testi", SOZLER(tur));
  ciz();
  $("#sa").oninput = e => { aranan = e.target.value; ciz(); };
  app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tur = b.dataset.t; aranan = ""; sozluk(); });
  $("#sl").onclick = e => { const b = e.target.closest("[data-o]"); if (!b) return; if (tur === "ingilizce") oku(b, [b.dataset.o], true); else oku(b, [b.dataset.o + ". " + b.dataset.a]); };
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

// ---- Sor EMİR (cevaplar yardimci.js'te). Konuşma yalnızca bu cihazda, sayfa açık kaldığı sürece durur.
let sohbet = [], sahibi = null;
function sor() {
  if (sahibi !== App.uye.id) { sohbet = []; sahibi = App.uye.id; }
  app.innerHTML = baslik("Sor EMİR", "Derslerden, sözlükten ya da uygulamadan merak ettiğini yaz.") +
    `<div class="row">${["Neler sorabilirim?", "Matematik testi", "Fen konuları", "Ne kadar çalıştım?", ...(App.uye.rol === "yonetici" ? ["Kimler çevrim içi?"] : [])].map(x => `<button type="button" class="hz">${x}</button>`).join("")}</div>
    <div id="so" aria-live="polite"></div><form id="sf"><label class="al" for="soru-m">Sorun<textarea id="soru-m" name="m" rows="2" maxlength="200" required></textarea></label><button class="pri">Sor</button></form></div>`;
  const ciz = () => {
    if (!$("#so")) return;
    $("#so").innerHTML = sohbet.map((x, i) => `<div class="msj ${x.r === "a" ? "" : "ben"}"><b>${x.r === "a" ? "EMİR" : "Sen"}</b><p>${esc(x.m)}</p>${x.sik ? `<div class="opts">${x.sik.map((o, j) => `<button type="button" data-s="${i}" data-j="${j}" ${x.secim === undefined ? "" : `disabled class="${o === x.dogru ? "g" : j === x.secim ? "b" : ""}"`}><b>${"ABCD"[j]})</b><span>${esc(o)}</span></button>`).join("")}</div>${x.secim === undefined ? "" : `<p><b>${x.sik[x.secim] === x.dogru ? "Doğru!" : "Olmadı."}</b> ${esc(x.acik || "")}</p><button type="button" data-yeni="${esc(x.istek)}">Bir soru daha</button>`}` : ""}${x.baglar?.length ? `<p>${x.baglar.map(([h, a]) => `<a href="#${esc(h)}">${esc(a)}</a>`).join("<br>")}</p>` : ""}${x.r === "a" && Ses.var() ? `<button type="button" data-i="${i}">Dinle</button>` : ""}</div>`).join("");
  };
  const gonder = async m => {
    const kim = sahibi, l = sohbet; l.push({ r: "u", m }); ciz();
    const c = await App.cevapla(m); if (kim !== sahibi) return;
    const q = c.soru && Object.values(KONU).flatMap(t => t.s).find(q => q.k === c.soru);
    l.push({ r: "a", ...c, ...(q ? { dogru: q.o[0], acik: q.y, istek: m } : {}) }); if (l.length > 60) l.splice(0, l.length - 60); ciz();
    $("#so")?.lastElementChild?.scrollIntoView({ block: "nearest" });
  };
  ciz();
  $("#so").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.i !== undefined) oku(b, [sohbet[b.dataset.i].m]);
    else if (b.dataset.s !== undefined) { const x = sohbet[b.dataset.s]; if (x.secim !== undefined) return; x.secim = +b.dataset.j; App.cevap?.(); ciz(); }
    else if (b.dataset.yeni) gonder(b.dataset.yeni);
  };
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
  form($("#mf"), async v => { await api2("mesaj-gonder", { id, ...v }); $("#mf").reset(); await yukle(); return "Gönderildi."; });
  await yukle(); if (ml.isConnected) zam = setInterval(yukle, 20e3);
}

// Menüde okunmamış mesaj sayısı
let yeni = 0;
function isaretle() { const a = document.querySelector('#menu a[href="#iletisim"]'); if (!a) return; a.querySelector(".rozet")?.remove(); if (yeni) a.insertAdjacentHTML("beforeend", `<b class="rozet">${yeni}</b>`); }
async function sayiYenile() { if (!SB || !App.uye || document.hidden) return; try { yeni = +(await api2("okunmamis")).n; isaretle(); } catch {} }
new MutationObserver(() => { if (yeni && !document.querySelector("#menu .rozet")) isaretle(); }).observe($("#menu"), { childList: true });
setInterval(sayiYenile, 60e3); setTimeout(sayiYenile, 3000);

App.ek = { rozet: sayiYenile };
Object.assign(App.sayfa, { sozluk, sor, iletisim: () => iletisim() });
const kapi = App.kapi;
App.kapi = h => {
  clearInterval(zam); if (kapi(h)) return true;
  const m = h.match(/^iletisim-([0-9a-f-]{36})$/); if (m && App.uye?.rol === "yonetici") { iletisim(m[1]); return true; }
  return false;
};
}
