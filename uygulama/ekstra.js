"use strict";
// Hava durumu, gece / gündüz düğmesi ve İstek bölümü.
(() => {
const { $, app, esc } = App;
const ayar = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
const ciz = y => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${y}</svg>`;
const BULUT = '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 0 1 0 9z"/>', ALT = '<path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/>';
const S = {
  gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
  ay: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>', bulut: BULUT,
  parcali: '<path d="M12 2v2M4.9 4.9l1.4 1.4M20 12h2M19.1 4.9l-1.4 1.4"/><path d="M15.9 12.7a4 4 0 0 0-5.9-4.1"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6z"/>',
  sis: ALT + '<path d="M5 17h13M7 21h10"/>', yagmur: ALT + '<path d="M8 15v5M12 17v5M16 15v5"/>',
  kar: ALT + '<path d="M8 16h.01M8 20h.01M12 18h.01M12 22h.01M16 16h.01M16 20h.01"/>', firtina: ALT + '<path d="m13 12-3 5h4l-3 5"/>',
};
// Dünya Meteoroloji Örgütü hava kodları
const durum = (k, gunduz = 1) => k === 0 ? [gunduz ? "gunes" : "ay", "Açık"] : k <= 2 ? [gunduz ? "parcali" : "ay", "Parçalı bulutlu"] : k === 3 ? ["bulut", "Kapalı"] : k <= 48 ? ["sis", "Sisli"] : k <= 57 ? ["yagmur", "Çisenti"] : k <= 67 ? ["yagmur", "Yağmurlu"] : k <= 77 ? ["kar", "Karlı"] : k <= 82 ? ["yagmur", "Sağanak"] : k <= 86 ? ["kar", "Kar sağanağı"] : ["firtina", "Gök gürültülü"];

// ---- Konum (cihazda saklanır)
const VARSAYILAN = { ad: "Hüyük", il: "Konya", e: 37.954, b: 31.596 };
const konum = () => { try { const k = JSON.parse(ayar.get("emir-konum")); if (k && isFinite(k.e) && isFinite(k.b)) return k; } catch {} return VARSAYILAN; };
const yer = k => [k.il, k.ad].filter((x, i, l) => x && l.indexOf(x) === i).join(" / ");
async function getir(url) { const r = await fetch(url, { signal: AbortSignal.timeout(8000), referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error(r.status); return r.json(); }
let istekte = null;
async function hava() {
  const k = konum(), an = k.e + "," + k.b;
  let c; try { c = JSON.parse(ayar.get("emir-hava")); } catch {}
  if (c?.an === an && Date.now() - c.z < 18e5) return c;
  istekte ||= getir(`https://api.open-meteo.com/v1/forecast?latitude=${k.e}&longitude=${k.b}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4`)
    .then(j => { const y = { an, z: Date.now(), s: j.current, g: j.daily }; ayar.set("emir-hava", JSON.stringify(y)); return y; }).finally(() => { istekte = null; });
  try { return await istekte; } catch (x) { if (c?.an === an) return c; throw x; }
}
const derece = n => Math.round(n) + "°";
async function havaYaz(el) {
  const k = konum(); el.dataset.an = k.e + "," + k.b;
  let c; try { c = JSON.parse(ayar.get("emir-hava")); } catch {}
  if (c?.an === el.dataset.an) havaCiz(el, k, c); else el.innerHTML = `<p class="hv-bos">${esc(yer(k))}: hava durumu alınıyor...</p>`;
  let h; try { h = await hava(); } catch { el.innerHTML = `<p class="hv-bos">${esc(yer(k))}: hava durumu şu an alınamadı. <button type="button" data-hava="yenile">Yeniden dene</button></p>`; return; }
  if (el.isConnected && (!c || h.z !== c.z || c.an !== h.an)) havaCiz(el, k, h);
}
function havaCiz(el, k, h) {
  const [s, ad] = durum(h.s.weather_code, h.s.is_day);
  const acik = el.querySelector("details")?.open;
  el.innerHTML = `<details class="hv ${h.s.is_day ? "gun" : "gece"}"${acik ? " open" : ""}><summary><span class="hv-s">${ciz(S[s])}</span><b>${derece(h.s.temperature_2m)}</b><strong>${esc(yer(k))}</strong><small>${ad}</small></summary>
  <p class="hv-ek">Hissedilen ${derece(h.s.apparent_temperature)} · nem %${Math.round(h.s.relative_humidity_2m)} · rüzgâr ${Math.round(h.s.wind_speed_10m)} km/sa</p>
  <div class="hv-gun">${h.g.time.slice(0, 4).map((t, i) => `<span><small>${i ? new Date(t + "T12:00").toLocaleDateString("tr-TR", { weekday: "short" }) : "Bugün"}</small>${ciz(S[durum(h.g.weather_code[i])[0]])}<small><b>${derece(h.g.temperature_2m_max[i])}</b> ${derece(h.g.temperature_2m_min[i])}</small></span>`).join("")}</div>
  <p class="hv-alt"><a href="#gorunum" data-kis>Konumu değiştir</a><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p></details>`;
}
/** Seçili yerin havası, Ataç'ın yorumları için: { yer, h }. Alınamazsa null. */
App.konumAl = konum; App.havaAl = async () => { try { const h = await hava(); const k = konum(); return { yer: k.ad, il: k.il, e: k.e, b: k.b, h }; } catch { return null; } };
const havaTaze = () => { const h = $("#hava"); if (h) havaYaz(h); };
function konumKutu(el) {
  el.innerHTML = `<h2>${simge("bayrak")}Hava durumu konumu</h2><p>Şimdi: <b>${esc(yer(konum()))}</b></p><form class="row" data-konum><input type="search" name="q" placeholder="İlçe ya da il yaz" aria-label="İlçe ya da il" maxlength="60" required><button class="pri">Ara</button></form><div class="hv-liste" aria-live="polite"></div>${ayar.get("emir-konum") ? `<div class="row"><button type="button" data-hava="varsayilan">Konya / Hüyük'e dön</button></div>` : ""}`;
  el.querySelector("form").onsubmit = async e => {
    e.preventDefault(); const l = el.querySelector(".hv-liste"), q = e.target.q.value.trim(); if (q.length < 2) return; l.textContent = "Aranıyor...";
    try {
      const r = (await getir(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=tr&format=json`)).results || [];
      l.innerHTML = r.length ? "" : "<p>Bu adla bir yer bulunamadı.</p>";
      for (const x of r) { const b = document.createElement("button"); b.type = "button"; b.textContent = [x.name, x.admin2 && x.admin2 !== x.name ? x.admin2 : "", x.admin1, x.country_code !== "TR" ? x.country : ""].filter(Boolean).join(", ");
        b.onclick = () => { ayar.set("emir-konum", JSON.stringify({ ad: x.name, il: x.admin1 || "", e: x.latitude, b: x.longitude })); App.ayarYaz(); havaTaze(); konumKutu(el); }; l.append(b); }
    } catch { l.textContent = "Arama yapılamadı. İnternet bağlantını kontrol et."; }
  };
}

App.konumKutu = konumKutu;
document.addEventListener("click", e => {
  const b = e.target.closest?.("[data-hava]"); if (!b) return;
  if (b.dataset.hava === "varsayilan") { ayar.set("emir-konum", ""); App.ayarYaz(); havaTaze(); konumKutu(b.closest("[data-hava-ayar]")); }
  else { ayar.set("emir-hava", null); const el = $("#hava"); if (el) havaYaz(el); }
});

// Sayfa her çizildiğinde eksik parçaları yerleştirir.
function yerlestir() {
  const h = $(".hero .shelf");
  if (h && !$("#hava")) { h.insertAdjacentHTML("beforebegin", `<div id="hava"></div>`); havaYaz($("#hava")); }
  if (App.uye) App.ada();
  const a = app.querySelector("[data-hava-ayar]"); if (a && !a.firstChild) konumKutu(a);
  goz();
  if (!alindi) bak();
}
new MutationObserver(yerlestir).observe(app, { childList: true, subtree: true });
new MutationObserver(yerlestir).observe($("#menu"), { childList: true });
setInterval(() => { const el = $("#hava"); if (el && !document.hidden) havaYaz(el); }, 18e5);

// ---- Konu görüntülenme sayaçları (sunucuda birikir, sıfırlanmaz)
let sayac = null, alindi = 0, son = "";
try { sayac = JSON.parse(localStorage.getItem("bilgin-sayac")); } catch {} // yenilemede sayı kaybolup gelmesin
const GOZ = ciz('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
async function goruntu(i, v = {}) {
  if (!App.parca?.SB || !App.uye) return;
  const { data, error } = await App.parca.SB.rpc("emir_goruntu", { i, v }); if (error) return;
  sayac = data.l; alindi = Date.now(); try { localStorage.setItem("bilgin-sayac", JSON.stringify(sayac)); } catch {} goz(); App.konumCiz?.();
}
const toplam = id => { const d = DERS.find(x => x.id === id); return d ? d.u.flatMap(u => u.k).reduce((n, t) => n + (+sayac[t.id] || 0), 0) : +sayac[id] || 0; };
function etiket(ev, n, sinif = "") {
  let e = ev.querySelector(":scope > .gz"); if (!n) { e?.remove(); return; }
  if (!e) { e = document.createElement("span"); e.className = "gz " + sinif; e.title = "Görüntülenme"; ev.append(e); }
  if (e.dataset.n !== String(n)) { e.dataset.n = n; e.innerHTML = `${GOZ}${n.toLocaleString("tr-TR")}<span class="gizli"> görüntülenme</span>`; }
}
App.goruntuSay = id => +sayac?.[id] || 0;
App.GOZ = GOZ;
function goz() {
  if (!sayac) return;
  app.querySelectorAll('.list > a[href^="#"], a.dugum, div.dugum[data-id]').forEach(a => { const id = a.dataset.id || a.hash.slice(1); if (Object.hasOwn(KONU, id) || DERS.some(d => d.id === id)) etiket(a.querySelector("small.ist") || a.querySelector(".dugum-g") || a, toplam(id)); });
  const id = location.hash.slice(1);
  let alt = app.querySelector(":scope > .gz-alt");
  const bar = app.querySelector(".bilgi-bar");
  if (bar && DERS.some(d => d.id === id)) { alt?.remove(); etiket(bar, toplam(id)); return; }
  // Konuda sayı üstteki başlık kutusunda yazar; altta tekrarlanmaz.
  if (!DERS.some(d => d.id === id)) { alt?.remove(); return; }
  if (!alt || alt.nextElementSibling) { if (!alt) { alt = document.createElement("div"); alt.className = "gz-alt"; } app.append(alt); }
  etiket(alt, toplam(id), "son");
}
// Konu açılınca bir kez sayılır; sekme değiştirmek yeniden saymaz.
function bak() {
  const id = location.hash.slice(1);
  if (!App.uye) return;
  if (Object.hasOwn(KONU, id)) { if (son !== id) { son = id; goruntu("say", { konu: id }); } return; }
  son = "";
  if ((!id || id === "ana" || DERS.some(d => d.id === id)) && Date.now() - alindi > 3e4) { alindi = Date.now(); goruntu("liste"); }
}
addEventListener("hashchange", () => setTimeout(bak));

// ---- İstek bölümü
const TUR = ["Yeni konu ya da soru", "Uygulama özelliği", "Hata bildirimi", "Diğer"], DURUM = ["Yeni", "İnceleniyor", "Yapılacak", "Yapıldı", "Yapılmayacak"];
async function rpc(i, v = {}) {
  const { data, error } = await App.parca.SB.rpc("emir_istek", { i, v });
  if (error) throw new Error(error.code === "PGRST202" ? "İstek bölümü henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. İnternetini kontrol et.");
  return data;
}
async function istek() {
  if (!App.parca?.SB || !App.uye) { app.innerHTML = `<div class="w nar"><h1>İstek</h1><p>İstek göndermek için giriş yapmalısın.</p></div>`; return; }
  const yon = App.izin("istek_cevap");
  app.innerHTML = `<div class="w nar"><h1>${yon ? "İstekler" : "İstek"}</h1>${yon ? "" : `<p>Görmek istediğin konuyu, özelliği ya da gördüğün hatayı yaz. Yönetici okuyup cevaplar.</p><form id="if"><label>İstek türü<select name="tur">${TUR.map(t => `<option>${t}</option>`).join("")}</select></label><label>İsteğin<textarea name="metin" rows="4" minlength="5" maxlength="600" required></textarea></label><button class="pri">Gönder</button><p class="fb" aria-live="polite"></p></form><h2>Gönderdiklerin</h2>`}<div id="il">Yükleniyor...</div></div>`;
  const yukle = async () => {
    const el = $("#il"); if (!el) return;
    let l; try { l = (await rpc("liste")).l; } catch (x) { el.textContent = x.message + (yon && /kurulmadı/.test(x.message) ? " SQL Editor'de supabase/kurulum.sql dosyasını bir kez çalıştır." : ""); return; }
    el.innerHTML = l.map(s => `<div class="cl ist" data-no="${s.id}"><p style="margin:0"><span class="ist-d" data-d="${DURUM.indexOf(s.durum)}">${esc(s.durum)}</span> <small>${esc(s.tur)} · ${new Date(s.zaman * 1e3).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</small></p>${yon ? `<p style="margin:4px 0"><a href="#profil-${esc(s.uye)}">${App.kisi?.isim(s.uye, s.ad, s.rol) || esc(s.ad)}</a></p>` : ""}<p style="margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere">${esc(s.metin)}</p>${yon
      ? `<form class="ist-c"><select name="durum" aria-label="Durum">${DURUM.map(d => `<option${d === s.durum ? " selected" : ""}>${d}</option>`).join("")}</select><textarea name="cevap" rows="2" maxlength="600" placeholder="Cevabın" aria-label="Cevabın">${esc(s.cevap)}</textarea><div class="row" style="margin:0"><button class="pri">Kaydet</button><button type="button" data-sil>Sil</button></div></form>`
      : `${s.cevap ? `<p class="tip" style="white-space:pre-wrap">Yöneticinin cevabı: ${esc(s.cevap)}</p>` : ""}${s.durum === "Yeni" ? `<button type="button" data-sil>Geri al</button>` : ""}`}</div>`).join("") || `<p>${yon ? "Henüz istek yok." : "Henüz istek göndermedin."}</p>`;
  };
  if (!yon) $("#if").onsubmit = async e => {
    e.preventDefault(); const f = e.target, m = f.querySelector(".fb"), b = f.querySelector("button"); b.disabled = true;
    try { await rpc("gonder", { tur: f.tur.value, metin: f.metin.value }); f.reset(); m.className = "fb g"; m.textContent = "İsteğin gönderildi."; await yukle(); } catch (x) { m.className = "fb b"; m.textContent = x.message; }
    b.disabled = false;
  };
  $("#il").onsubmit = async e => { e.preventDefault(); const f = e.target, b = f.querySelector(".pri"); try { await rpc("cevapla", { no: f.closest("[data-no]").dataset.no, durum: f.durum.value, cevap: f.cevap.value }); await yukle(); } catch (x) { b.textContent = x.message; } };
  $("#il").onclick = async e => { const b = e.target.closest("[data-sil]"); if (!b) return; if (yon && !b.dataset.emin) { b.dataset.emin = 1; b.textContent = "Silmek için yine bas"; return; } try { await rpc("sil", { no: b.closest("[data-no]").dataset.no }); await yukle(); } catch (x) { b.textContent = x.message; } };
  await yukle();
}
App.sayfa.istek = istek;

// ---- Profil resimlerinde çevrim içi (yeşil) / çevrim dışı (kırmızı) noktası
let acikKim = null, soruldu = 0;
function boya() {
  if (!acikKim) return;
  document.querySelectorAll(".dotw").forEach(e => { const on = e.dataset.u === App.uye?.id || acikKim.has(e.dataset.u); e.classList.toggle("cv", on); e.classList.toggle("cd", !on && !!e.dataset.u); });
}
App.acikSinif = id => !acikKim || !id ? "" : id === App.uye?.id || acikKim.has(id) ? "cv" : "cd";
async function kimAcik() {
  if (!App.uye || !App.parca?.SB || document.hidden || Date.now() - soruldu < 3e4) return;
  soruldu = Date.now(); const { data, error } = await App.parca.SB.rpc("emir_canli"); if (error) return;
  acikKim = new Set(data.l.map(x => x.id)); boya();
}
let kare_ = 0; new MutationObserver(() => { if (!kare_) kare_ = requestAnimationFrame(() => { kare_ = 0; boya(); kimAcik(); }); }).observe(document.body, { childList: true, subtree: true });
setInterval(kimAcik, 45e3); setTimeout(kimAcik, 1500);

// ---- Üst simgelerin küçük hareketi: 9 saniyede bir, kısa süre oynar; arada, gizli sekmede ve oyunda hiç çalışmaz (hızı ve pili etkilemez).
// Logoya dokununca siyah beyaz olur, güç simgesi bir tur döner, sonra rengi geri gelir.
document.addEventListener("click", e => { const i = e.target.closest?.("header .logo")?.querySelector(".lo"); if (!i) return; i.classList.remove("gri"); void i.offsetWidth; i.classList.add("gri"); }, true);
const kipirda = () => { const u = $("#ust"); if (document.hidden || !App.uye || document.documentElement.matches(".oyunda,.yonet,[data-hareket=az]") || matchMedia("(prefers-reduced-motion:reduce)").matches) return; u.classList.add("oyna"); setTimeout(() => u.classList.remove("oyna"), 2000); };
setTimeout(kipirda, 2500); setInterval(kipirda, 9000);

// ---- Yenilemede üst şerit hemen görünsün diye son hali saklanır.
const serit = $("#ust nav"); let bekleyen;
new MutationObserver(() => { clearTimeout(bekleyen); bekleyen = setTimeout(() => {
  if (!App.uye || !$("#ben")) return;
  const k = serit.cloneNode(true); k.querySelector("#dig")?.classList.remove("acik"); k.querySelectorAll("#ust details[open],#dig details[open]").forEach(x => x.removeAttribute("open")); k.querySelector("#kis")?.setAttribute("aria-expanded", "false"); k.querySelector("#md")?.setAttribute("aria-expanded", "false");
  ayar.set("bilgin-ust8", k.innerHTML);
}, 300); }).observe(serit, { childList: true, subtree: true, characterData: true });
yerlestir(); bak();
if (location.hash === "#istek" && App.uye) istek();
})();
