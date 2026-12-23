// Üst şeritteki kutu: zil (bildirimler), zarf (mesajlar), sayfa (son konular). Yönetici buradan bildirim yayınlar.
// Sunucu tarafı: supabase/bildirim-oyun.sql. Kurulmadıysa yalnız uygulamanın kendi bildirimleri görünür.
{
const { $, app, esc } = App, { SB, form } = App.parca || {};
if (SB) {
const TUR = { duyuru: ["Duyuru", "#c2410c", "📣"], konu: ["Konu", "#1f73b7", "📘"], etkinlik: ["Etkinlik", "#7b4fb5", "🎉"], guncelleme: ["Güncelleme", "#1f7a4d", "✨"] };
// Uygulamayla gelen bildirimler (tarih: UTC saniye)
const SABIT = [
  { id: "u7", tur: "guncelleme", baslik: "Kimler burada?", metin: "Çevrim içi üyeleri, bugün gelenleri ve en yeni üyeleri ana sayfanın altında görebilirsin. Gece / gündüz düğmesi de sağ üste taşındı.", bag: "canli", zaman: 1798052400 },
  { id: "u6", tur: "guncelleme", baslik: "Yeni giriş ekranı ve yeni simge", metin: "Giriş ekranı sadeleşti. Renk, tema ve yazı boyutunu Ayarlar sayfasından değiştirebilirsin.", bag: "gorunum", zaman: 1798048000 },
  { id: "u5", tur: "guncelleme", baslik: "Kitaplarım açıldı!", metin: "Kitapları ister oku, ister dinle. Kaldığın yer saklanır.", bag: "kitaplar", zaman: 1798022400 },
  { id: "u4", tur: "guncelleme", baslik: "Yeni masa oyunları: 101 Okey ve Kızma Birader", metin: "Boş yerlere robot oturur, arkadaşın gelince robotun yerini alır. Oyunlar artık rozet de kazandırıyor.", bag: "oyunlar", zaman: 1798022300 },
  { id: "u3", tur: "guncelleme", baslik: "Fiziki, siyasi ve coğrafi büyük haritalar", metin: "81 ilin ilçe haritaları da eklendi. İlini bul, ilçelerini öğren!", bag: "harita", zaman: 1798022200 }];
const SAYFA = [["oyunlar", "Oyunlar"], ["kitaplar", "Kitaplarım"], ["harita", "Haritalar"], ["deneme", "Deneme sınavı"], ["sozluk", "Sözlük"], ["rehber", "Üyeler"], ["istek", "İstek"]];
const kid = () => "bilgin-haber-" + App.uye.id, rpc = async (i, v = {}) => { const { data, error } = await SB.rpc("emir_haber", { i, v }); if (error) throw Object.assign(new Error(error.code === "PGRST202" ? "Bildirim bölümü sunucuda henüz kurulmadı. supabase/bildirim-oyun.sql dosyasını SQL Editor'de çalıştır." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene."), { code: error.code }); return data; };
let H = null, kimin = null, acik = "", son = 0;
/** H: { l: sunucudaki bildirimler, okundu: son okunan, ok: okunan sabitler, kurulu } */
function hal() { if (kimin !== App.uye.id) { kimin = App.uye.id; H = { l: [], okundu: 0, ok: [], kurulu: null }; try { H = { ...H, ...JSON.parse(localStorage.getItem(kid())) }; } catch {} } return H; }
const sakla = () => { try { localStorage.setItem(kid(), JSON.stringify({ ...H, l: H.l.slice(0, 50) })); } catch {} };
const hepsi = () => [...hal().l, ...SABIT].sort((a, b) => b.zaman - a.zaman), okunmadi = x => typeof x.id === "string" ? !hal().ok.includes(x.id) : x.id > hal().okundu;
const gun = z => new Date(z * 1e3).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });
async function yenile(zorla) {
  if (!App.uye || document.hidden || !zorla && Date.now() - son < 45e3) return; son = Date.now(); const kim = App.uye.id; hal();
  try { const j = await rpc("liste"); if (App.uye?.id !== kim) return; Object.assign(H, { l: j.l, okundu: Math.max(H.okundu, +j.okundu || 0), kurulu: true }); sakla(); } catch (e) { if (e.code === "PGRST202") H.kurulu = false; }
  ciz(); anaSerit();
}
function okudum() {
  hal(); const en = Math.max(0, ...H.l.map(x => x.id)); H.ok = SABIT.map(x => x.id); if (en > H.okundu) { H.okundu = en; rpc("okudum", { id: String(en) }).catch(() => {}); } sakla(); ciz(); anaSerit();
}

// ---- Kutu
const D = [["zil", "Bildirimler"], ["zarf", "Mesajlar"], ["yenik", "Son konular"]];
function kutu() {
  const nav = $("#ust nav"); if (!nav || !App.uye) return $("#zk")?.remove();
  let k = $("#zk"); if (!k) { k = document.createElement("div"); k.id = "zk"; k.setAttribute("role", "group"); k.setAttribute("aria-label", "Bildirimler"); k.innerHTML = D.map(([d, a]) => `<button type="button" data-z="${d}" aria-label="${a}" title="${a}" aria-expanded="false">${simge(d)}</button>`).join(""); App.ada().prepend(k); }
  ciz();
}
// Kısık bildirim sesi: ses dosyası yok, tarayıcı üretir. Mesaj "pıt", bildirim iki yumuşak nota.
let sesK = null, sonSes = 0;
/** [başlangıç frekansı, bitiş frekansı, gecikme, süre, yükseklik] */
const NOTA = { mesaj: [[620, 1150, 0, .11, .36], [1240, 1240, .07, .15, .12]], zil: [[784, 784, 0, .3, .24], [1175, 1175, .11, .42, .21]] };
function sesHazir() { try { sesK ||= new (window.AudioContext || window.webkitAudioContext)(); } catch {} return sesK; }
async function cal(tur, dene) {
  if (!dene && (App.ayar.get("bilgin-ses") === "kapali" || document.hidden || Ses.durum === "oku" || Date.now() - sonSes < 6000 || navigator.userActivation && !navigator.userActivation.hasBeenActive)) return false;
  const k = sesHazir(); if (!k) return false; sonSes = Date.now();
  try {
    await k.resume(); const t = k.currentTime + .02;
    for (const [a, b, g, s, y] of NOTA[tur]) { const o = k.createOscillator(), v = k.createGain(); o.type = "sine"; o.frequency.setValueAtTime(a, t + g); o.frequency.exponentialRampToValueAtTime(b, t + g + s * .6); v.gain.setValueAtTime(0, t + g); v.gain.linearRampToValueAtTime(y, t + g + .008); v.gain.exponentialRampToValueAtTime(.0001, t + g + s); o.connect(v).connect(k.destination); o.start(t + g); o.stop(t + g + s + .02); }
    setTimeout(() => { if (Date.now() - sonSes > 900) k.suspend().catch(() => {}); }, 1000); return true;
  } catch { return false; }
}
// Telefonlar sesi ancak ilk dokunuştan sonra açar.
document.addEventListener("click", () => { const k = App.uye && sesHazir(); if (k && k.state === "suspended") k.resume().then(() => k.suspend()).catch(() => {}); }, { once: true });
// Sayılar artınca çalar; giriş yapılan ilk saniyelerdeki eski bildirimler ses çıkarmaz.
let once_ = null;
function sesBak(z, m) { const kim = App.uye.id; if (once_?.kim !== kim) once_ = { kim, z, m, t: Date.now() }; else { if (Date.now() - once_.t > 6000) { if (m > once_.m) cal("mesaj"); else if (z > once_.z) cal("zil"); } once_.z = z; once_.m = m; } }

let mesaj = 0, yonetim = 0, bek = [];
function ciz() {
  const k = $("#zk"); if (!k || !App.uye) return; const R = App.sohbet.rozetKoy, z = hepsi().filter(okunmadi).length + bek.length;
  for (const [d, n, a] of [["zil", z, "okunmamış bildirim"], ["zarf", mesaj, "okunmamış mesaj"]]) { const b = k.querySelector(`[data-z=${d}]`), e = D.find(x => x[0] === d)[1] + (n ? `, ${n} ${a}` : ""); R(b, n, "rz"); if (b.getAttribute("aria-label") !== e) b.setAttribute("aria-label", e); }
  sesBak(z, mesaj); const t = z + mesaj; if (ciz.t !== t) { ciz.t = t; if (t) navigator.setAppBadge?.(t)?.catch(() => {}); else navigator.clearAppBadge?.()?.catch(() => {}); }
}
function isaretle(n, y, b) { mesaj = App.acikMi?.("sohbet") === false ? 0 : n; yonetim = y; bek = b; if (App.uye) { if (!$("#zk")) kutu(); else ciz(); } }

// ---- Açılan pencere
function kapat() { $("#zp")?.remove(); acik = ""; document.querySelectorAll("#zk button").forEach(b => b.setAttribute("aria-expanded", "false")); }
function ac(d) {
  if (acik === d) return kapat(); kapat(); acik = d; const b = $(`#zk [data-z=${d}]`), p = document.createElement("div"); p.id = "zp"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", D.find(x => x[0] === d)[1]); b.setAttribute("aria-expanded", "true");
  p.innerHTML = `<header><b>${D.find(x => x[0] === d)[1]}</b><button type="button" data-kp aria-label="Kapat">✕</button></header><div class="zp-l"></div><footer></footer>`; $("#ust").append(p);
  const r = b.getBoundingClientRect(), u = $("#ust").getBoundingClientRect(), zm = u.width / $("#ust").offsetWidth || 1, w = p.offsetWidth, sag = Math.max(8, Math.min((u.right - r.right) / zm - 60, u.width / zm - w - 8)); p.style.right = sag + "px"; p.style.setProperty("--ok", (u.right - r.left - r.width / 2) / zm - sag + "px"); p.style.top = r.bottom / zm - u.top / zm + 9 + "px";
  ({ zil: zilP, zarf: zarfP, yenik: konuP })[d](p.children[1], p.children[2]);
}
const satir = (h, bas, alt, ek = "", yeni = false) => `<a class="zp-s ${yeni ? "yeni" : ""}" href="#${h}">${ek}<span><b>${bas}</b><small>${alt}</small></span></a>`;
function zilP(l, f) {
  const yon = App.uye.rol === "yonetici";
  l.innerHTML = bek.map(x => satir("uye-" + esc(x.id), `${esc(x.ad)} üyelik onayı bekliyor`, "Dokun ve onayla", `<i style="--c:#b3261e">👤</i>`, true)).join("") + hepsi().slice(0, 12).map(x => { const t = TUR[x.tur] || TUR.duyuru; return satir("duyuru-" + x.id, `<em style="--c:${t[1]}">${t[0]}</em> ${esc(x.baslik)}`, gun(x.zaman), `<i style="--c:${t[1]}">${t[2]}</i>`, okunmadi(x)); }).join("");
  f.innerHTML = `<a href="#duyurular">Tümünü gör</a>${yon ? `<a href="#yayinla"><b>＋ Yayınla</b></a>` : ""}<button type="button" data-ok>Tümünü okundu say</button>`;
}
async function zarfP(l, f) {
  f.innerHTML = `<a href="#sohbet">Bütün mesajlar</a>`; l.innerHTML = "<p>Yükleniyor…</p>"; const ek = yonetim ? satir("iletisim", App.uye.rol === "yonetici" ? "İletişim mesajları" : "Yönetimden mesaj", `${yonetim} okunmamış`, `<i style="--c:#c2410c">✉️</i>`, true) : "";
  const { data, error } = await SB.rpc("emir_sohbet", { i: "konusmalar", v: {} }); if (!l.isConnected) return;
  l.innerHTML = ek + (error ? "<p>Mesajlar alınamadı. İnternetini kontrol et.</p>" : data.l.slice(0, 8).map(k => satir("sohbet-" + esc(k.id), esc(App.kisi?.kisa(k.id, k.ad, k.nick) || k.ad) + (+k.yeni ? ` <b class="rozet">${+k.yeni}</b>` : ""), esc(k.metin.slice(0, 60)) + " · " + App.sohbet.saat(k.zaman), App.kisi?.avatar ? App.kisi.avatar(k.id, k.ad) : "", +k.yeni > 0)).join("")) || "<p>Henüz mesajın yok.</p>";
}
const gecmis = () => { try { return JSON.parse(localStorage.getItem("bilgin-konular-" + App.uye.id)) || []; } catch { return []; } };
const kSatir = t => satir(t.id, esc(t.ad), t.ders.ad, `<i style="--c:${t.ders.renk}">${KSIM[t.id] || "📘"}</i>`);
function konuP(l, f) {
  const g = gecmis().filter(k => Object.hasOwn(KONU, k)).slice(0, 4), S = App.oku().t, y = [...YENI].reverse().filter(k => !g.includes(k)).sort((a, b) => (S[a]?.o || 0) - (S[b]?.o || 0)).slice(0, 5), h = hal().l.filter(x => x.tur === "konu").slice(0, 3);
  l.innerHTML = (h.length ? `<h3>Yöneticinin konuları</h3>` + h.map(x => satir("duyuru-" + x.id, esc(x.baslik), gun(x.zaman), `<i style="--c:#1f73b7">📘</i>`, okunmadi(x))).join("") : "") + (g.length ? `<h3>Son açtığın konular</h3>` + g.map(k => kSatir(KONU[k])).join("") : "") + `<h3>Yeni eklenen konular</h3>` + y.map(k => kSatir(KONU[k])).join("");
  f.innerHTML = `<a href="#ana">Bütün dersler</a><a href="#ilerleme">İlerlemem</a>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest?.("#zk [data-z]"); if (b) { e.preventDefault(); return ac(b.dataset.z); }
  if (!acik) return; const p = e.target.closest?.("#zp"); if (!p) return kapat(); if (e.target.closest("[data-kp]")) return kapat();
  if (e.target.closest("[data-ok]")) { okudum(); return zilP(p.children[1], p.children[2]); } if (e.target.closest("a")) setTimeout(kapat);
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && acik) { const d = acik; kapat(); $(`#zk [data-z=${d}]`)?.focus(); } });
addEventListener("hashchange", () => { kapat(); const h = location.hash.slice(1); if (App.uye && Object.hasOwn(KONU, h)) try { localStorage.setItem("bilgin-konular-" + App.uye.id, JSON.stringify([h, ...gecmis().filter(x => x !== h)].slice(0, 12))); } catch {} });

// ---- Sayfalar
const govde = m => esc(m).split(/\n{2,}/).map(p => `<p>${p.replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)]/g, a => `<a href="${a}" target="_blank" rel="noopener noreferrer">${a}</a>`).replace(/\n/g, "<br>")}</p>`).join("");
const bagAd = b => SAYFA.find(x => x[0] === b)?.[1] || (Object.hasOwn(KONU, b) ? KONU[b].ad : "");
const kart = (x, tam) => { const t = TUR[x.tur] || TUR.duyuru, yon = App.izin("haber_yaz") && typeof x.id === "number"; return `<article class="hbr ${okunmadi(x) ? "yeni" : ""} ${x.onem ? "onem" : ""}" style="--c:${t[1]}"><div class="hbr-u"><em style="--c:${t[1]}">${t[2]} ${t[0]}</em><small>${gun(x.zaman)}${x.ad ? " · " + esc(x.ad.split(" ")[0]) : ""}${yon && x.goren !== null ? ` · ${+x.goren} kişi gördü` : ""}</small></div><h2>${tam ? esc(x.baslik) : `<a href="#duyuru-${x.id}">${esc(x.baslik)}</a>`}</h2>${tam ? govde(x.metin) : x.metin ? `<p>${esc(x.metin.slice(0, 140))}${x.metin.length > 140 ? "…" : ""}</p>` : ""}${tam && bagAd(x.bag) ? `<div class="row"><a class="btn pri" href="#${x.bag}">${esc(bagAd(x.bag))} sayfasını aç</a></div>` : ""}${tam && yon ? `<div class="row"><a class="btn" href="#yayinla-${x.id}">Düzenle</a><button type="button" class="teh" id="hsil">Sil</button></div>` : ""}</article>`; };
function liste() { app.innerHTML = `<div class="w nar"><h1>Bildirimler ve duyurular</h1>${App.izin("haber_yaz") ? `<div class="row"><a class="btn pri" href="#yayinla">＋ Bildirim yayınla</a></div>` : ""}<div id="hbl">${hepsi().map(x => kart(x)).join("")}</div></div>`; setTimeout(() => { if (location.hash === "#duyurular") okudum(); }, 2500); }
async function detay(id) {
  const bul = () => hepsi().find(x => String(x.id) === id); let x = bul(); if (!x) { app.innerHTML = `<div class="w nar"><h1>Bildirim</h1><p>Yükleniyor…</p></div>`; await yenile(true); if (location.hash !== "#duyuru-" + id) return; x = bul(); }
  if (!x) { app.innerHTML = `<div class="w nar"><h1>Bildirim</h1><p>Bu bildirim kaldırılmış.</p><p><a class="btn" href="#duyurular">Bütün bildirimler</a></p></div>`; return; }
  app.innerHTML = `<div class="w nar"><h1>${(TUR[x.tur] || TUR.duyuru)[0]}</h1>${kart(x, 1)}<p><a class="btn" href="#duyurular">‹ Bütün bildirimler</a></p></div>`;
  if (typeof x.id === "string") { if (!H.ok.includes(x.id)) { H.ok.push(x.id); sakla(); ciz(); } } else if (H.l[0]?.id === x.id) { const sb = [...H.ok]; okudum(); H.ok = sb; sakla(); ciz(); }
  const s = $("#hsil"); if (s) s.onclick = async () => { if (!confirm("Bu bildirim herkesten kaldırılsın mı?")) return; s.disabled = true; try { await rpc("sil", { id: String(x.id) }); await yenile(true); location.hash = "duyurular"; } catch (e) { s.disabled = false; alert(e.message); } };
}
async function yayinla(id) {
  if (!App.izin("haber_yaz")) { location.replace("#duyurular"); return; }
  if (id && !hal().l.length) await yenile(true); const x = hal().l.find(x => String(x.id) === id) || { tur: "duyuru", baslik: "", metin: "", bag: "", onem: false };
  app.innerHTML = `<div class="w nar"><h1>${id ? "Bildirimi düzenle" : "Bildirim yayınla"}</h1>${H.kurulu === false ? `<p class="tip"><b>Bir kez kurulum gerekiyor:</b> Supabase'de SQL Editor'ü aç, <b>supabase/bildirim-oyun.sql</b> dosyasının içeriğini yapıştır ve çalıştır. Sonra buradan yayınlayabilirsin.</p>` : ""}
    <form id="hf" class="blok kutu"><fieldset class="hf-t"><legend>Türü</legend>${Object.entries(TUR).map(([k, [a, c, s]]) => `<label style="--c:${c}"><input type="radio" name="tur" value="${k}" ${k === x.tur ? "checked" : ""}><span>${s} ${a}</span></label>`).join("")}</fieldset>
    <label class="al" for="hb1">Başlık<input id="hb1" name="baslik" required maxlength="100" autocomplete="off" value="${esc(x.baslik)}"></label><label class="al" for="hm1">Yazı (konu gibi uzun da olabilir; boş satır yeni paragraf açar)<textarea id="hm1" name="metin" rows="7" maxlength="6000">${esc(x.metin)}</textarea></label>
    <label class="al" for="hg1">Açılacak sayfa (istersen)<select id="hg1" name="bag"><option value="">Yok</option><optgroup label="Sayfalar">${SAYFA.map(([k, a]) => `<option value="${k}">${a}</option>`).join("")}</optgroup>${DERS.map(d => `<optgroup label="${esc(d.ad)}">${d.u.flatMap(u => u.k).map(t => `<option value="${t.id}">${esc(t.ad)}</option>`).join("")}</optgroup>`).join("")}</select></label>
    <label class="al ck" for="ho1"><input type="checkbox" id="ho1" name="onem" value="1" ${x.onem ? "checked" : ""}><span>Önemli: okunana kadar ana sayfanın üstünde de görünsün</span></label><h3>Önizleme</h3><div id="hon"></div><button class="pri">${id ? "Değişikliği kaydet" : "Herkese yayınla"}</button><div class="fb" aria-live="polite"></div></form></div>`;
  const f = $("#hf"); f.bag.value = x.bag; const on = () => { $("#hon").innerHTML = kart({ id: "o", tur: f.tur.value, baslik: f.baslik.value || "Başlık", metin: f.metin.value, bag: f.bag.value, onem: f.onem.checked, zaman: Date.now() / 1e3, ad: App.uye.ad }, 1); }; on(); f.oninput = on;
  form(f, async v => { const j = await rpc("yaz", { ...v, onem: v.onem || "", ...(id ? { id } : {}) }); await yenile(true); location.hash = "duyuru-" + j.id; return "Yayınlandı."; });
}
/** Önemli bildirim okunana kadar ana sayfanın üstünde durur. */
function anaSerit() {
  const ana = App.uye && /^#?(ana)?$/.test(location.hash) && app.querySelector(".shelf"), x = ana && hal().l.find(x => x.onem && okunmadi(x)), e = $("#hser"); if (!x) return e?.remove(); if (e?.dataset.i === String(x.id)) return; e?.remove();
  app.insertAdjacentHTML("afterbegin", `<a id="hser" data-i="${x.id}" href="#duyuru-${x.id}"><i>📣</i><b>${esc(x.baslik)}</b><span>Oku ›</span></a>`);
}
const kapi = App.kapi;
App.kapi = h => { if (kapi(h)) return true; if (!App.uye) return false; let m = h.match(/^duyuru-(\w{1,12})$/); if (m) { detay(m[1]); return true; } m = h.match(/^yayinla-(\d{1,12})$/); if (m) { yayinla(m[1]); return true; } return false; };
Object.assign(App.sayfa, { duyurular: liste, yayinla: () => yayinla() });
(App.konumEk ||= []).push(h => /^(duyuru|yayinla)-/.test(h) ? { yol: [["duyurular", "Bildirimler"]], ad: app.querySelector("h1")?.textContent } : null);
App.haber = { isaretle, kutu, cal };
new MutationObserver(() => { if (App.uye && !$("#zk")) kutu(); }).observe($("#ust nav"), { childList: true });
new MutationObserver(anaSerit).observe(app, { childList: true });
setInterval(yenile, 5e3); setTimeout(() => { if (App.uye) { kutu(); yenile(true); } }, 1200); document.addEventListener("visibilitychange", () => yenile());
if (App.uye || $("#ben")) kutu();
}
}
