// Rozetler ve giriş cihazı.
(() => {
if (!window.App?.parca) return;
const { $, app, esc } = App, { SB } = App.parca;
if (!SB) return;
const cagir = async (fn, i, v) => { const { data, error } = await SB.rpc(fn, { i, v: v || {} }); if (error) throw Object.assign(new Error(error.message), { code: error.code }); return data; };

// ---- Rozetler
const CIZ = {
  el: '<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6c-3 0-4-2-7-7 1-2 3-1 4 1z"/>',
  yaprak: '<path d="M5 19C5 10 10 5 20 5c0 10-5 14-14 13M4 21c3-6 6-8 10-10"/>',
  ampul: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1.500 2 1.500 3h5c0-1 .5-2 1.500-3a6 6 0 0 0-4-10z"/>',
  kitap: '<path d="M12 6c-2-1.500-5-2-8-1v13c3-1 6-.5 8 1 2-1.500 5-2 8-1V5c-3-1-6-.5-8 1zM12 6v13"/>',
  hedef: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
  kupa: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 13v4M8 20h8"/>',
  yildiz: '<path d="m12 3 2.700 5.600 6 .8-4.400 4.200 1.100 6-5.400-3-5.400 3 1.100-6L3.300 9.400l6-.8z"/>',
  tac: '<path d="M4 18h16M4 15 3 6l5 4 4-6 4 6 5-4-1 9z"/>',
  elmas: '<path d="M6 4h12l3 5-9 11L3 9zM3 9h18M9 9l3 11 3-11-3-5z"/>',
  kulak: '<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z"/>',
  saat: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  takvim: '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 15l2.500 2 5-4"/>',
  kol: '<path d="M7 8h10a5 5 0 0 1 5 5c0 5-3 6-5 3l-1-1.500H8L7 16c-2 3-5 2-5-3a5 5 0 0 1 5-5zM7 10.500v3M5.500 12h3M16 11h.01M18 13h.01"/>',
  madalya: '<circle cx="12" cy="15" r="5.500"/><path d="M8.500 10.500 5 3h5l2 4 2-4h5l-3.500 7.500M12 12.500v5M10.500 14l1.500-1.500"/>',
  pusula: '<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>',
  bag: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.500"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M15 15c3-.5 6 1 6 4"/>',
};
const RENK = [["#8b95a7", "#5d6779"], ["#35a7e0", "#0d6fb0"], ["#e8b32a", "#b57e05"], ["#e4574f", "#b3261e"], ["#e44f93", "#ad1a63"], ["#b05ae0", "#7a22b0"], ["#46b86a", "#1e7d44"], ["#ffc83d", "#e07b00"]];
const nisan = (ciz, r, sinif = "") => `<span class="nsn ${sinif}" style="--a:${RENK[r]?.[0]};--b:${RENK[r]?.[1]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CIZ[ciz]}</svg></span>`;
const ESIK = [0, 50, 150, 400, 900, 1800, 3500, 6000], IM = ["el", "yaprak", "ampul", "kitap", "hedef", "kupa", "yildiz", "tac"];
const AD = {
  ogrenci: ["Yeni Öğrenci", "Meraklı Öğrenci", "Çalışkan Öğrenci", "Kitap Dostu", "Bilgi Avcısı", "Başarılı Öğrenci", "Yıldız Öğrenci", "Efsane Öğrenci"],
  ebeveyn: ["Yeni Veli", "İlgili Veli", "Destekçi Veli", "Takipçi Veli", "Örnek Veli", "Yol Arkadaşı Veli", "Yıldız Veli", "Efsane Veli"],
  ogretmen: ["Yeni Öğretmen", "Gayretli Öğretmen", "Rehber Öğretmen", "Deneyimli Öğretmen", "Uzman Öğretmen", "Usta Öğretmen", "Yıldız Öğretmen", "Efsane Öğretmen"],
  yonetici: ["Yeni Yönetici", "Aktif Yönetici", "Düzenli Yönetici", "Deneyimli Yönetici", "Uzman Yönetici", "Usta Yönetici", "Yıldız Yönetici", "Efsane Yönetici"],
};
const OZEL = [["tac", 7, "Kurucu", "Bilgin'in kurucusu"], ["elmas", 5, "Tam Yetkili", "Bütün yönetim yetkileri"]];
const FAAL = [["Test ustası", "kupa", "çözülen test", m => m.test, [1, 10, 50]], ["Soru avcısı", "hedef", "cevaplanan soru", m => m.cevap, [50, 500, 2000]], ["İyi dinleyici", "kulak", "dakika dinleme", m => Math.floor(m.dinle / 60), [10, 60, 300]], ["Okur", "kitap", "okunan konu", m => m.konu, [5, 25, 100]], ["Zaman ustası", "saat", "dakika sitede", m => Math.floor(m.sn / 60), [30, 300, 1500]], ["Devamlı", "takvim", "aktif gün", m => m.gun, [3, 15, 60]], ["Bağ kuran", "bag", "bağlantı", m => m.bag, [1, 3, 10]], ["Oyun kurdu", "kol", "bitirilen oyun", m => m.oyun, [5, 50, 200]], ["Oyun şampiyonu", "madalya", "kazanılan oyun", m => m.galip, [1, 20, 100]], ["Oyun kâşifi", "pusula", "farklı oyun", m => m.cesit, [3, 10, 20]]];
const puan = m => Math.floor(m.sn / 60) + Math.floor(m.dinle / 60) + m.cevap + m.test * 20 + m.konu * 10 + m.gun * 15 + m.oyun * 2 + m.galip * 5;
const seviye = p => ESIK.reduce((s, e, i) => p >= e ? i : s, 0);

let herkes = {}, herkesZaman = 0, kimin = null;
try { herkes = JSON.parse(localStorage.getItem("emir-rozet")) || {}; } catch {}
async function herkesYukle() {
  if (!App.uye) return; herkesZaman = Date.now();
  try { const j = await cagir("emir_rozet", "hepsi"); herkes = {}; for (const x of j.l) herkes[x.id] = [seviye(+x.puan), x.sahip ? 1 : 0, x.rol]; try { localStorage.setItem("emir-rozet", JSON.stringify(herkes)); } catch {} avatarlar(); } catch {}
}
// Her profil resminin sol üstüne küçük rozet. Resimle birlikte çizilir (profil.js nokta); buradaki, yalnız eksik ya da değişmiş olanı düzeltir.
App.rozetKose = id => {
  const r = herkes[id] || (App.uye?.sahip && id === App.uye.id ? [0, 1, "yonetici"] : null); if (!r) return "";
  const [s, sahip, rol] = r; return nisan(sahip ? "tac" : IM[s], sahip ? 7 : s, "kose").replace("<span ", `<span title="${sahip ? OZEL[0][2] : (AD[rol] || AD.ogrenci)[s]}" `);
};
function avatarlar() {
  document.querySelectorAll(".dotw[data-u]").forEach(w => {
    const e = w.querySelector(":scope>.nsn"), y = App.rozetKose(w.dataset.u); if (!y) return e?.remove();
    if (!e) return w.insertAdjacentHTML("beforeend", y);
    const t = document.createElement("template"); t.innerHTML = y; if (e.title !== t.content.firstChild.title) e.replaceWith(t.content.firstChild);
  });
}
async function sayilar(id) {
  try { return await cagir("emir_rozet", "ben", { id }); } catch (x) {
    if (id !== App.uye.id) return null;
    const S = App.oku(), t = Object.values(S.t || {}), o = await cagir("emir", "ozet").then(j => j.o, () => ({}));
    return { rol: App.uye.rol, sahip: App.uye.sahip, sn: +o.sn || 0, dinle: +o.dinle || 0, cevap: +o.cevap || 0, test: +o.test || 0, konu: t.filter(x => x.o).length, gun: 0, bag: (App.uye.baglar || []).length };
  }
}
async function profilRozet(el, id) {
  el.dataset.u = id;
  const m = await sayilar(id); if (!el.isConnected || el.dataset.u !== id) return;
  const r = herkes[id];
  if (!m) { el.innerHTML = r ? `<section class="blok"><h2>Rozeti</h2><ol class="yol"><li>${nisan(r[1] ? "tac" : IM[r[0]], r[1] ? 7 : r[0])}<span><b>${r[1] ? OZEL[0][2] : AD[r[2]][r[0]]}</b></span></li></ol></section>` : ""; return; }
  // Kendi oyunların cihazdan da okunur: sunucudaki sayım geriden gelebilir.
  const oy = id === App.uye.id && App.oku().oy; if (oy) { m.oyun = Math.max(+m.oyun || 0, oy.n); m.galip = Math.max(+m.galip || 0, oy.g); m.cesit = Math.max(+m.cesit || 0, oy.l.length); }
  for (const k of ["sn", "dinle", "cevap", "test", "konu", "gun", "bag", "oyun", "galip", "cesit"]) m[k] = +m[k] || 0;
  const p = puan(m), s = seviye(p), adlar = AD[m.rol] || AD.ogrenci;
  el.innerHTML = (m.sahip ? `<section class="blok"><h2>Özel rozetler</h2><ol class="yol">${OZEL.map(([c, k, a, n]) => `<li>${nisan(c, k)}<span><b>${a}</b><small>${n}</small></span></li>`).join("")}</ol></section>` : "")
    + `<section class="blok"><h2>Rozet ilerlemesi · ${p} puan</h2><ol class="yol">${adlar.map((a, i) => `<li class="${i <= s ? "" : "yok"}">${nisan(IM[i], i)}<span><b>${a}</b><small>${i <= s ? "Kazanıldı" : ESIK[i] + " puanda"}</small></span></li>`).join("")}</ol><p class="not">Puan: her dakika çalışma ve dinleme 1, her soru 1, okunan konu 10, aktif gün 15, test 20, biten oyun 2, kazanılan oyun 5 puan daha.</p></section>`
    + `<section class="blok"><h2>Başarı rozetleri</h2><div class="faal">${FAAL.map(([a, c, b, f, e]) => { const n = f(m), k = e.filter(x => n >= x).length; return `<div class="${k ? "" : "yok"}">${nisan(c, k === 3 ? 7 : k === 2 ? 2 : 1)}<b>${a}</b><small>${["Bronz için", "Bronz", "Gümüş", "Altın"][k]} · ${n}${k < 3 ? "/" + e[k] : ""} ${b}</small></div>`; }).join("")}</div></section>`;
}

// ---- Giriş cihazı
const CIHAZ = { android: ["Android", '<path d="M5 17v-6a7 7 0 0 1 14 0v6zM8 5 6.500 2.500M16 5l1.500-2.500M9 10h.01M15 10h.01M8 17v4M16 17v4"/>'], ios: ["iPhone / iPad", '<path d="M16 3c-1.500 0-3 1-3.500 2.500M12 7c-2-1.500-7-1-7 5 0 4 3 9 5 9 1 0 1-.5 2-.5s1 .5 2 .5c2 0 4-4 4.500-6-3-1-3.500-5-.5-7-2-2-4.500-2-6-1z"/>'], windows: ["Windows PC", '<path d="M3 4h18v12H3zM8 20h8M12 16v4"/>'], mac: ["Mac", '<path d="M3 4h18v12H3zM8 20h8M12 16v4"/>'], linux: ["Linux PC", '<path d="M3 4h18v12H3zM8 20h8M12 16v4"/>'], web: ["Web", '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'] };
const cim = c => `<svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(CIHAZ[c] || CIHAZ.web)[1]}</svg>`;
function cihaz() {
  const a = navigator.userAgent;
  return /Android/i.test(a) ? "android" : /iPhone|iPad|iPod/.test(a) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1) ? "ios" : /Windows/.test(a) ? "windows" : /Macintosh/.test(a) ? "mac" : /Linux|CrOS/.test(a) ? "linux" : "web";
}
App.cihazTur = cihaz;
async function girisYaz() {
  const anahtar = "emir-giris-" + App.uye.id;
  try { if (sessionStorage.getItem(anahtar)) return; sessionStorage.setItem(anahtar, "1"); } catch {}
  const v = { cihaz: cihaz(), uygulama: matchMedia("(display-mode: standalone)").matches || navigator.standalone ? "1" : "" };
  try {
    await cagir("emir_giris", "yaz", v);
    // Yaklaşık şehir, IP adresinden bulunur (GPS kullanılmaz). Yalnızca kayıt çalışıyorsa sorulur.
    const g = await (await fetch("https://get.geojs.io/v1/ip/geo.json", { signal: AbortSignal.timeout(6000), referrerPolicy: "no-referrer" })).json();
    await cagir("emir_giris", "yaz", { ...v, il: g.city || g.region || "", ulke: g.country || "" });
  } catch {}
}
const zaman = z => new Date(z * 1e3).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const yer = x => [x.il, x.ulke].filter(Boolean).join(", ") || "konum yok";
let son = null, sonZaman = 0, sonBekliyor = false;
async function panelCihaz() {
  const l = app.querySelectorAll("a.usat:not([data-chz])"); if (!l.length) return;
  if (!son || Date.now() - sonZaman > 6e4) {
    if (sonBekliyor) return; sonBekliyor = true;
    try { son = Object.fromEntries((await cagir("emir_giris", "son")).l.map(x => [x.uye, x])); } catch { son = {}; }
    sonZaman = Date.now(); sonBekliyor = false;
  }
  app.querySelectorAll("a.usat:not([data-chz])").forEach(a => { a.dataset.chz = 1; const x = son[a.hash.slice(5)]; if (x) a.querySelector("small")?.insertAdjacentHTML("afterend", `<small class="chz">${cim(x.cihaz)} ${CIHAZ[x.cihaz]?.[0] || "Web"} · ${x.uygulama ? "Uygulama" : "Tarayıcı"} · ${esc(x.il || "konum yok")}</small>`); });
}
async function uyeCihaz() {
  const k = app.querySelector(".uyes"), m = location.hash.match(/^#uye-([0-9a-f-]{36})$/);
  if (!k || !m || k.dataset.chz || App.uye?.rol !== "yonetici") return; k.dataset.chz = 1;
  const d = document.createElement("details"); d.className = "ac"; d.innerHTML = `<summary>Cihaz, IP ve konum</summary><div><p>Yükleniyor...</p></div>`;
  k.querySelector(":scope>.pk").after(d);
  try {
    const l = (await cagir("emir_giris", "gecmis", { id: m[1] })).l;
    d.lastElementChild.innerHTML = l.length ? `<ul class="gir-l">${l.map(x => `<li>${cim(x.cihaz)}<span><b>${CIHAZ[x.cihaz]?.[0] || "Web"} · ${x.uygulama ? "Uygulama" : "Tarayıcı"}</b><small>${zaman(x.zaman)} · IP ${esc(x.ip || "-")} · ${esc(yer(x))}</small></span></li>`).join("")}</ul><p class="not">Konum IP adresinden tahmin edilir; özellikle mobil internette başka bir şehir görünebilir.</p>` : "<p>Henüz giriş kaydı yok.</p>";
  } catch (x) { d.lastElementChild.innerHTML = `<p class="tip">${x.code === "PGRST202" ? "supabase/cihaz-rozet.sql dosyasını bir kez çalıştır." : esc(x.message)}</p>`; }
}

// ---- Bağlama
function yerlestir() {
  if (!App.uye) return;
  avatarlar();
  if (App.uye.rol === "yonetici") { panelCihaz(); uyeCihaz(); }
  const h = location.hash, yuva = app.querySelector("#nsn-yuva");
  if (yuva && !yuva.dataset.u) profilRozet(yuva, h.match(/^#profil-([0-9a-f-]{36})$/)?.[1] || App.uye.id);
}
let bekle = 0;
new MutationObserver(() => { bekle ||= setTimeout(() => { bekle = 0; yerlestir(); }, 120); }).observe(document.body, { childList: true, subtree: true });
setInterval(() => {
  const id = App.uye?.id || null; if (document.hidden) return;
  if (id !== kimin) { kimin = id; son = null; if (id) { girisYaz(); herkesYukle(); } else { herkes = {}; try { localStorage.removeItem("emir-rozet"); } catch {} } }
  else if (id && Date.now() - herkesZaman > 3e5) herkesYukle();
}, 2000);
})();
