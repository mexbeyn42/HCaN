// 2-4 kişilik oyun odası (Supabase Realtime); veritabanına hiçbir şey yazılmaz.
// "Presence" yalnız kimin odada olduğunu taşır ve girişte bir kez yazılır (sunucu sık yazmayı sınırlar).
// Puan, başlama, bitiş gibi her şey "broadcast" ile gider; kaçan mesaj 3 saniyede bir yinelenir.
// Herkes aynı tohumla aynı oyunu kendi ekranında oynar; ad, puan ve durum odadakilere anlık gider.
{
const { $, app, esc } = App, SB = () => App.parca?.SB;
const { OYUN, baslat, durdur, seviye, sureYaz } = App.oyun, EN_COK = 4, masaMi = id => !!App.masa && Object.hasOwn(App.masa.MASA, id), HARF = "ABCDEFGHJKLMNPRSTUVYZ23456789";
const RENK = ["#1f73b7", "#c2410c", "#7b4fb5", "#1f7a4d"];
let oda = null;
const kodYap = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), n => HARF[n % HARF.length]).join("");
const kodTemiz = s => String(s).toLocaleUpperCase("tr").replace(/İ/g, "I").replace(/[^A-Z0-9]/g, "").slice(0, 6);
const sayi = (x, en = 1e6) => Math.min(en, Math.max(0, Math.floor(+x) || 0));
// Başka cihazdan gelen her bilgi süzülür.
const mac = m => m && Object.hasOwn(OYUN, m.id) ? { tur: sayi(m.tur), id: m.id, z: sayi(m.z, 2), tohum: sayi(m.tohum, 2 ** 32) } : null;
const kisi = (k, x) => ({ k, ad: String(x.ad || "Oyuncu").slice(0, 16), uid: /^[0-9a-f-]{36}$/.test(x.uid) ? x.uid : "", sira: sayi(x.sira, 9e15), kur: !!x.kur, puan: sayi(x.puan), sn: sayi(x.sn, 9999), tur: sayi(x.tur), bit: !!x.bit, gal: sayi(x.gal, 999), gec: sayi(x.gec, 1e8), secim: mac(x.secim), mac: mac(x.mac) });

const yolla = (event, payload) => { try { oda.kanal.send({ type: "broadcast", event, payload })?.catch?.(() => {}); } catch {} };
function ayril() { if (!oda) return; if (oda.bagli && oda.ben.sira) yolla("a", { k: oda.ben.k }); const o = oda; oda = null; clearTimeout(o.zam); clearInterval(o.say); clearInterval(o.nabiz); o.masa?.kapat(); durdur(); setTimeout(() => { try { SB().removeChannel(o.kanal); } catch {} }, 150); }
addEventListener("hashchange", () => { if (oda && location.hash !== "#oda-" + oda.kod) ayril(); });

const yay = hemen => { const o = oda; if (!o || !o.ben.sira) return; if (!hemen && o.zam) return; clearTimeout(o.zam); const g = () => { o.zam = 0; if (oda === o && o.bagli) yolla("d", { ...o.ben, gec: o.bas ? Date.now() - o.bas : 0 }); }; if (hemen) g(); else o.zam = setTimeout(g, 250); };
const oyuncular = () => oda.kisiler.slice(0, EN_COK);
const kurucu = () => oda.kisiler[0]?.k === oda.ben.k;

function gir(kod, secim, cagrilan) {
  ayril();
  const ben = { uid: App.uye?.id || "", k: crypto.getRandomValues(new Uint32Array(2)).join("-"), ad: (App.uye ? App.kisi?.kisa(App.uye.id, App.uye.ad) || "Oyuncu" : "Oyuncu").slice(0, 16), sira: 0, puan: 0, sn: 0, tur: 0, bit: true, gal: 0, secim: secim || null, mac: null };
  const kanal = SB().channel("oyun-" + kod, { config: { presence: { key: ben.k } } }), o = oda = { kod, kanal, ben, kur: !!secim, kisiler: [], durumlar: {}, duy: {}, giden: new Set(), cagri: new Set(), cagrilan, bagli: false, durum: "bagla", tur: 0 };
  app.innerHTML = `<div class="w nar oy oyz"><h1>Oyun odası</h1><div id="oda"></div></div>`;
  // Oda beklemeden görünür; bağlantı arkadan kurulur.
  if (secim) { ben.sira = Date.now(); o.durum = "lobi"; o.kisiler = [kisi(ben.k, { ...ben, kur: 1 })]; lobi(); }
  else $("#oda").innerHTML = `<div class="oda-kod"><small>Oda kodu</small><b>${kod}</b></div><h2>Oyuncular</h2>${liste([kisi(ben.k, ben)], true)}<p>Odaya giriliyor…</p>`;
  kanal.on("broadcast", { event: "d" }, ({ payload: x }) => { if (oda !== o || !x || typeof x.k !== "string" || x.k === ben.k) return; if (Object.keys(o.durumlar).length > 20) o.durumlar = {}; o.durumlar[x.k] = x; o.duy[x.k] = Date.now(); esle(); });
  // Masa oyunları: "m" masanın durumu, "h" bir oyuncunun hamlesi
  kanal.on("broadcast", { event: "m" }, ({ payload: x }) => { if (oda !== o || !x || x.k === ben.k || !o.kisiler.some(y => y.k === x.k)) return; o.duy[x.k] = Date.now(); o.masa?.al(x); });
  kanal.on("broadcast", { event: "h" }, ({ payload: x }) => { if (oda !== o || !x || x.k === ben.k) return; o.duy[x.k] = Date.now(); o.masa?.hamle(x); });
  kanal.on("broadcast", { event: "a" }, ({ payload: x }) => { if (oda !== o || !x || x.k === ben.k) return; o.giden.add(x.k); esle(); });
  o.nabiz = setInterval(() => yay(true), 3000);
  kanal.on("presence", { event: "sync" }, () => { if (oda !== o) return; esle(); if (!ben.sira && o.bagli && o.kisiler.length) katil(); })/* boş liste geç gelmiş olabilir, beklenir */.subscribe(d => {
    if (oda !== o) return;
    if (d === "SUBSCRIBED") { o.bagli = o.oldu = true; if (ben.sira) { gorun(); yay(true); cagriGonder(); } else setTimeout(() => { if (oda === o && !ben.sira) katil(); }, 4000); }
    else if (d === "CHANNEL_ERROR" || d === "TIMED_OUT") { o.bagli = false; if (!o.oldu) { const el = $("#oda"); if (el) { el.innerHTML = `<p>Odaya bağlanılamadı. İnternetini kontrol edip yeniden dene.</p><button type="button" class="pri" id="od-y">Yeniden dene</button>`; $("#od-y").onclick = () => gir(kod, secim); } } }
  });
}
// İlk gelen kurucudur; sonra gelenler sıraya girer. Kurucu çıkarsa sıradaki kurucu olur.
function katil() { // Odadakilerin listesi gelince çağrılır.
  const o = oda, m = Math.max(Date.now(), ...o.kisiler.map(x => x.sira + 1)); /* sıra: giriş saati */ if (o.kisiler.length >= EN_COK) { o.durum = "dolu"; return dolu(); } o.ben.sira = m; o.durum = "lobi"; gorun(); yay(true); }
// Oyunlar sayfasından "Oyuna çağır" denmişse davet, oda bağlanınca gider.
function cagriGonder() { const o = oda, id = o.cagrilan; if (!id) return; o.cagrilan = 0; davetEt(id).then(() => o.cagri.add(id), () => {}).then(() => { const el = $("#oda"); if (el && oda === o) { el.dataset.i = ""; ciz(); } }); }
const gorun = () => oda.kanal.track({ k: oda.ben.k, uid: oda.ben.uid, ad: oda.ben.ad, sira: oda.ben.sira, kur: oda.kur ? 1 : 0 }).catch(() => {});
function dolu() { const el = $("#oda"); ayril(); if (el) el.innerHTML = `<p>Bu oda dolu. Bir odada en çok ${EN_COK} kişi oynar.</p><a class="btn pri" href="#oyunlar">Oyunlara dön</a>`; }

// Yöneticinin kapattığı oyun odada da açılmaz.
const oynanir = id => !App.oyunAcik || App.oyunAcik(id), ilkOyun = id => oynanir(id) ? id : Object.keys(OYUN).find(oynanir) || id;
function kapaliOyun(id) { const el = $("#oda"); ayril(); if (el) el.innerHTML = `<p>Bu odada <b>${esc(OYUN[id]?.[0] || "bir oyun")}</b> oynanıyor. Bu oyun sana kapalı.</p><a class="btn pri" href="#oyunlar">Oyunlara dön</a>`; }
function esle() {
  const o = oda, s = o.kanal.presenceState(), l = Object.entries(s).filter(([k]) => !o.giden.has(k)).map(([k, v]) => { const x = v[v.length - 1] || {}; return kisi(k, { ...(k === o.ben.k ? o.ben : o.durumlar[k]), ad: x.ad, uid: x.uid, sira: x.sira, kur: x.kur }); }).filter(x => x.sira);
  if (o.ben.sira && !l.some(x => x.k === o.ben.k)) l.push(kisi(o.ben.k, { ...o.ben, kur: o.kur }));
  const yeni = l.some(x => !o.kisiler.some(y => y.k === x.k));
  for (const x of l) o.duy[x.k] ||= Date.now();
  o.kisiler = l.sort((a, b) => b.kur - a.kur || a.sira - b.sira || (a.k < b.k ? -1 : 1));
  if (!o.ben.sira) return; if (yeni) { yay(true); if (o.kisiler.some(x => x.uid && !fotolar[x.uid])) cevrimAl().then(() => { if (oda === o) ciz(); }, () => {}); } // yeni gelen odanın son halini hemen öğrenir
  const y = o.kisiler.findIndex(x => x.k === o.ben.k); if (y < 0) return; if (y >= EN_COK) return dolu();
  // Kurucunun seçimi ve başlattığı tur
  const s0 = o.kisiler[0]; if (!kurucu() && s0.secim) { if (!oynanir(s0.secim.id)) return kapaliOyun(s0.secim.id); o.ben.secim = s0.secim; }
  const ms = o.kisiler.filter(x => x.mac).sort((a, b) => b.mac.tur - a.mac.tur)[0], m = ms?.mac;
  if (m && m.tur > o.tur) { o.tur = m.tur; if (!o.basladi && ms.gec > 5000 && !masaMi(m.id)) o.durum = "bekle"; else return basla(m); }
  if (o.durum === "oyun" && !o.ben.bit) { const b = o.kisiler.find(x => x.k !== o.ben.k && x.tur === o.tur && x.bit); if (b) App.oyun.hizlan(30, `${b.ad} bitirdi. Son 30 saniye!`); }
  ciz();
}
function ciz() {
  const o = oda; if (!o) return;
  if (o.durum === "masa") return o.masa?.koltuklar(); if (o.durum === "oyun") return tablo(); if (o.durum === "say") return;
  if (o.durum === "bitti") return sonuc();
  if (o.durum === "bekle" && !o.kisiler.some(x => x.tur === o.tur && !x.bit)) o.durum = "lobi";
  lobi();
}
// Resim: üyenin profil resmi (çevrim içi listesinden), yoksa adının baş harfi
const fotolar = {};
const resim = x => fotolar[x.uid] && App.kisi?.nokta ? App.kisi.nokta(x.uid, `<img class="av" src="${fotolar[x.uid]}" alt="">`) : App.kisi?.avatar ? App.kisi.avatar(x.uid, x.ad) : `<span class="av">${esc(x.ad.charAt(0))}</span>`;
const liste = (l, bekle) => `<ul class="oda-l">${l.map((x, i) => `<li style="--c:${RENK[i]}">${resim(x)}<b>${esc(x.ad)}${x.k === oda.ben.k ? " (sen)" : ""}</b><small>${i || bekle ? "" : "Kurucu"}${x.gal ? ` 🏆 ${x.gal}` : ""}</small></li>`).join("")}</ul>`;
function lobi() {
  const o = oda, el = $("#oda"); if (!el) return; const P = oyuncular(), k = kurucu(), s = o.ben.secim ||= { tur: 0, id: ilkOyun("bilgi"), z: 0, tohum: 0 }, imza = JSON.stringify([P.map(x => [x.k, x.ad, x.gal, !!fotolar[x.uid]]), s, k, o.durum]);
  if (el.dataset.i === imza) return; el.dataset.i = imza;
  const arama = $("#od-a")?.value || "", [ad, si, , ac] = OYUN[s.id];
  el.innerHTML = `<div class="oda-kod"><small>Oda kodu</small><b>${o.kod}</b><button type="button" id="od-p">Kodu paylaş</button></div>
    <h2>Oyuncular (${P.length} / ${EN_COK})</h2>${liste(P)}
    <h2>Oyun</h2>${k ? `<label class="al" for="od-o">Oyunu seç<select id="od-o">${Object.entries(OYUN).filter(([i]) => oynanir(i)).map(([i, x]) => `<option value="${i}" ${i === s.id ? "selected" : ""}>${x[1]} ${x[0]}</option>`).join("")}</select></label><div class="row oy-z">${seviye(s.id).map((a, i) => `<button type="button" class="chip" data-z="${i}" aria-pressed="${i === s.z}">${a}</button>`).join("")}</div>` : `<p><b>${si} ${ad}</b> · ${seviye(s.id)[s.z]}</p>`}<p class="not">${ac}</p>
    ${o.durum === "bekle" ? `<p>Bir oyun sürüyor. Bitince yeni tura katılacaksın.</p>` : k ? `<button type="button" class="pri oda-b" id="od-b">${masaMi(s.id) ? "Oyunu başlat" : P.length < 2 ? "Beklemeden tek başına oyna" : "Yarışı başlat"}</button>${P.length < EN_COK ? `<p class="not">${masaMi(s.id) ? "Boş yerlere robot oturur. Arkadaşın sonradan gelirse robotun yerine geçer." : P.length < 2 ? "Rakip için aşağıdan arkadaşını çağır." : ""}</p>` : ""}` : `<p>Kurucu yarışı başlatınca oyun açılacak.</p>`}
    ${P.length < EN_COK ? `<h2>Çevrim içi üyeler</h2><div id="od-on" class="oda-on"><p>Yükleniyor…</p></div><h2>Adıyla çağır</h2><label class="al" for="od-a">Üyenin adını yaz<input id="od-a" type="search" autocomplete="off" placeholder="En az 2 harf" value="${esc(arama)}"></label><div id="od-s"></div>` : ""}
    <div class="row"><button type="button" id="od-c">Odadan çık</button></div>`;
  $("#od-c").onclick = () => { ayril(); location.hash = "oyunlar"; };
  $("#od-p").onclick = async e => { const m = `Bilgin'de oyun odama gel! Oda kodu: ${o.kod}`, url = location.origin + location.pathname + "#oda-" + o.kod; try { if (navigator.share) await navigator.share({ title: "Bilgin oyun odası", text: m, url }); else { await navigator.clipboard.writeText(m + " " + url); e.target.textContent = "Kopyalandı"; } } catch {} };
  if ($("#od-o")) $("#od-o").onchange = e => { o.ben.secim = { tur: 0, id: e.target.value, z: 0, tohum: 0 }; yay(true); lobi(); };
  el.querySelectorAll("[data-z]").forEach(b => b.onclick = () => { o.ben.secim = { tur: 0, id: s.id, z: +b.dataset.z, tohum: 0 }; yay(true); lobi(); });
  if ($("#od-b")) $("#od-b").onclick = () => { if (P.length > 1 || masaMi(s.id)) return yeniTur(); App.oyun.hemen = [s.id, s.z]; ayril(); location.hash = "oyun-" + s.id; };
  if ($("#od-a")) { uyeAra(o); cevrim($("#od-on"), o); }
}
// ---- Üye çağırma: davet mesajı kalıcıdır, ekrandaki çağrı kartı anında çıkar.
async function davetEt(id) {
  const o = oda; if (!o) return; const oyun = OYUN[(o.ben.secim || { id: "bilgi" }).id][0];
  const { error } = await SB().rpc("emir_sohbet", { i: "gonder", v: { id, metin: `Seni oyuna çağırıyorum: ${oyun}. Oda kodu: ${o.kod}` } });
  if (error) throw new Error(/^(P0001|PT4)/.test(error.code) ? error.message : "Gönderilemedi");
  App.sohbet?.haberVer?.(id);
  const c = SB().channel("cagri-" + id); let bitti = false; const kapat = () => { if (!bitti) { bitti = true; SB().removeChannel(c); } };
  c.subscribe(d => { if (d === "SUBSCRIBED") { c.send({ type: "broadcast", event: "c", payload: { id: App.uye?.id, kod: o.kod, oyun: (o.ben.secim || { id: "bilgi" }).id } }); setTimeout(kapat, 1500); } }); setTimeout(kapat, 8000);
}
async function cagirTikla(e, o) {
  const b = e.target.closest("[data-u]"); if (!b || b.disabled) return; b.disabled = true; b.textContent = "Çağrılıyor…";
  try { await davetEt(b.dataset.u); o.cagri.add(b.dataset.u); b.textContent = "Çağrıldı ✓"; setTimeout(() => { o.cagri.delete(b.dataset.u); if (b.isConnected) { b.disabled = false; b.textContent = "Yeniden çağır"; } }, 3e4); } catch (x) { b.disabled = false; b.textContent = x.message.slice(0, 60); }
}
let sonListe = null;
const cevrimAl = async () => { const { data, error } = await SB().rpc("emir_canli"); if (error) throw error; const l = data.l.filter(x => x.id !== App.uye?.id && data.simdi - x.son < 150); for (const x of data.l) if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.foto || "")) fotolar[x.id] = x.foto; sonListe = [Date.now(), App.uye?.id, l]; return l; };
const yuz = x => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.foto || "") ? `<img class="av" src="${x.foto}" alt="">` : `<span class="av">${esc(App.kisi.kisa(x.id, x.ad, x.nick).charAt(0).toLocaleUpperCase("tr"))}</span>`;
const ROLAD = { ogrenci: "Öğrenci", ebeveyn: "Veli", ogretmen: "Öğretmen", yonetici: "Yönetici" };
/** Çevrim içi üyeleri el içinde gösterir ve 20 saniyede bir yeniler. o yoksa (Oyunlar sayfası) çağrı yeni oda açar. */
function cevrim(el, o) {
  const ciz = async hazir => {
    let l = hazir; if (!l) try { l = await cevrimAl(); } catch { if (el.isConnected && !el.dataset.k) el.innerHTML = "<p>Liste şu an alınamadı.</p>"; return; }
    if (!el.isConnected) return; const im = JSON.stringify(l.map(x => [x.id, x.sayfa])); if (im === el.dataset.k) return; el.dataset.k = im;
    el.innerHTML = l.map(x => `<div class="oda-uye"><span class="yz">${yuz(x)}</span><span class="bl"><b>${esc(App.kisi.kisa(x.id, x.ad, x.nick))}</b><small>${ROLAD[x.rol] || ""}${/^(oyun|oda)-/.test(x.sayfa) ? " · Oyunda" : ""}</small></span>${!o && /^oda-[A-Z0-9]{6}$/.test(x.sayfa) ? `<a class="btn pri" href="#${x.sayfa}">Masasına otur</a>` : `<button type="button" class="pri" data-u="${esc(x.id)}" ${o?.cagri.has(x.id) ? "disabled" : ""}>${o ? (o.cagri.has(x.id) ? "Çağrıldı ✓" : "Davet et") : "Oyuna çağır"}</button>`}</div>`).join("") || "<p>Şu an başka çevrim içi üye yok.</p>";
  };
  el.onclick = e => { if (o) return cagirTikla(e, o); const b = e.target.closest("[data-u]"); if (b) App.oda.ac(ilkOyun("okey"), 0, b.dataset.u); };
  const z = setInterval(() => { if (!el.isConnected) clearInterval(z); else if (!document.hidden) ciz(); }, 2e4); if (sonListe && sonListe[1] === App.uye?.id && Date.now() - sonListe[0] < 9e4) ciz(sonListe[2]); ciz();
}
// Gelen çağrı: gönderenin adı kanaldan değil, sunucudaki çevrim içi listesinden okunur.
let dinle = null, dinleyen = 0;
function cagriDinle() {
  const id = App.uye?.id; if (id === dinleyen || !SB()) return; if (dinle) SB().removeChannel(dinle); dinle = null; dinleyen = id; if (!id) return;
  dinle = SB().channel("cagri-" + id).on("broadcast", { event: "c" }, async ({ payload: x }) => {
    if (!x || !/^[A-Z0-9]{6}$/.test(x.kod) || !Object.hasOwn(OYUN, x.oyun) || App.acikMi?.("oda") === false || !oynanir(x.oyun) || oda?.kod === x.kod || $("#cagri") || app.querySelector("#soru,#tek")) return;
    let k; try { k = (await cevrimAl()).find(y => y.id === x.id); } catch {} if (!k || $("#cagri")) return;
    App.haber?.cal("zil"); const d = document.createElement("div"); d.id = "cagri"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-label", "Oyun daveti");
    d.innerHTML = `<span class="yz">${yuz(k)}</span><p><b>${esc(App.kisi.kisa(k.id, k.ad, k.nick))}</b> seni oyuna çağırıyor<small>${OYUN[x.oyun][1]} ${OYUN[x.oyun][0]}</small></p><div><button type="button" class="pri">Katıl</button><button type="button">Şimdi değil</button></div>`;
    const [ev, ha] = d.querySelectorAll("button"); ev.onclick = () => { d.remove(); location.hash = "oda-" + x.kod; }; ha.onclick = () => d.remove(); document.body.append(d); try { navigator.vibrate?.([80, 60, 80]); } catch {} setTimeout(() => d.remove(), 3e4);
  }).subscribe();
}
setTimeout(cagriDinle, 1500); setInterval(cagriDinle, 5000);
function uyeAra(o) {
  let zam; const g = $("#od-a"), el = $("#od-s"), rpc = async (i, v) => { const { data, error } = await SB().rpc("emir_sohbet", { i, v }); if (error) throw new Error(/^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene."); return data; };
  g.oninput = () => { clearTimeout(zam); const q = g.value.trim(); if (q.length < 2) { el.innerHTML = ""; return; } zam = setTimeout(async () => { try { const l = (await rpc("kisiler", { q })).l; if (g.value.trim() !== q) return; el.innerHTML = l.map(k => `<div class="cl row" style="margin-top:8px"><b style="flex:1;min-width:0">${esc(App.kisi.kisa(k.id, k.ad, k.nick))}</b><button type="button" data-u="${esc(k.id)}">Davet et</button></div>`).join("") || "<p>Bu adda üye yok.</p>"; } catch (x) { el.innerHTML = `<p>${esc(x.message)}</p>`; } }, 350); };
  el.onclick = e => cagirTikla(e, o);
  if (g.value) g.oninput();
}
function yeniTur() {
  const o = oda, s = o.ben.secim || { id: "bilgi", z: 0 }; if (oyuncular().length < 2 && !masaMi(s.id)) return;
  o.ben.mac = { tur: o.tur + 1, id: s.id, z: s.z, tohum: crypto.getRandomValues(new Uint32Array(1))[0] }; o.tur++; basla(o.ben.mac);
}
function basla(m) {
  const o = oda, el = $("#oda"); if (!el) return; o.masa?.kapat(); o.masa = null; if (masaMi(m.id)) return masaAc(m); o.basladi = true; o.bas = Date.now(); durdur(); clearInterval(o.say);
  Object.assign(o.ben, { mac: m, tur: m.tur, puan: 0, sn: 0, bit: false }); o.durum = "say"; o.sayildi = false; o.oyuncu = oyuncular().map(x => x.k); yay(true);
  el.dataset.i = ""; let n = 3; const yaz = () => { el.innerHTML = `<div class="oda-say"><p>${OYUN[m.id][1]} ${OYUN[m.id][0]} · ${seviye(m.id)[m.z]}</p><b>${n}</b><p>Hazır ol!</p></div>`; }; yaz(); scrollTo(0, 0);
  o.say = setInterval(() => {
    if (oda !== o) return clearInterval(o.say); if (--n) return yaz(); clearInterval(o.say); o.durum = "oyun";
    el.innerHTML = `<div class="oda-tablo" aria-label="Puan durumu"></div><div id="od-oy"></div>`;
    baslat($("#od-oy"), { id: m.id, z: m.z, tohum: m.tohum, cik: () => { ayril(); location.hash = "oyunlar"; },
      puan(p) { o.ben.puan = p; tablo(); yay(); },
      son({ p, sn }) { if (oda !== o || o.tur !== m.tur) return; Object.assign(o.ben, { puan: p, sn, bit: true }); o.durum = "bitti"; document.body.classList.remove("oyunda"); yay(true); sonuc(); } });
    tablo();
  }, 1000);
}
function masaAc(m) {
  const o = oda, el = $("#oda"); o.basladi = true; o.bas = Date.now(); durdur(); clearInterval(o.say); Object.assign(o.ben, { mac: m, tur: m.tur, puan: 0, sn: 0, bit: false }); o.durum = "masa"; el.dataset.i = "";
  el.innerHTML = `<div id="od-ms"></div><details class="ms-cag"><summary>Arkadaş çağır · Oda kodu <b>${o.kod}</b></summary><div id="od-on" class="oda-on"><p>Yükleniyor…</p></div></details>`;
  // Masayı ilk sıradaki oyuncu yürütür; 8 saniye sesi çıkmazsa (telefonu kilitlenmiş olabilir) sıradaki devralır.
  const sag = x => x.k === o.ben.k || Date.now() - (o.duy[x.k] || 0) < 8000;
  o.masa = App.masa.masa($("#od-ms"), { id: m.id, z: m.z, tur: m.tur, ben: o.ben, kisiler: () => oyuncular(), ev: () => oyuncular().find(sag)?.k === o.ben.k, yolla: (e, v) => { if (oda === o && o.bagli) yolla(e, v); }, resim: x => resim(x),
    cik: () => { ayril(); location.hash = "oyunlar"; }, yeniden: () => { o.masa = null; o.ben.secim = { tur: 0, id: m.id, z: m.z, tohum: 0 }; yeniTur(); }, degis: () => { o.masa = null; o.durum = "lobi"; el.dataset.i = ""; lobi(); }, bitti: b => { if (b) { o.ben.gal++; yay(true); } } });
  yay(true); const d = el.querySelector(".ms-cag"); d.ontoggle = () => { if (d.open && !d.dataset.a) { d.dataset.a = 1; cevrim($("#od-on"), o); } };
}
const sirali = () => { const o = oda; return o.kisiler.map(x => x.k === o.ben.k ? { ...x, ...o.ben } : x).filter(x => x.tur === o.tur).slice(0, EN_COK).sort((a, b) => b.puan - a.puan || a.sn - b.sn); };
const renk = k => RENK[Math.max(0, oda.kisiler.findIndex(x => x.k === k)) % 4];
function tablo() { const el = app.querySelector(".oda-tablo"); if (el) el.innerHTML = sirali().map((x, i) => `<span style="--c:${renk(x.k)}" class="${x.k === oda.ben.k ? "ben" : ""}"><b>${i + 1}. ${esc(x.ad)}</b> ${x.puan}${x.bit ? " ✓" : ""}</span>`).join(""); }
function sonuc() {
  const o = oda, el = $("#oda"); if (!el) return; const l = sirali(), surer = l.filter(x => !x.bit);
  if (surer.length) { const im = "s" + JSON.stringify(l.map(x => [x.k, x.puan, x.bit])); if (el.dataset.i !== im) { el.dataset.i = im; el.innerHTML = `<div class="oy-son"><i>⏳</i><h2>Bitirdin!</h2><b>${o.ben.puan}</b><p>puan. ${surer.map(x => esc(x.ad)).join(" ve ")} hâlâ oynuyor…</p></div><div class="oda-tablo"></div>`; tablo(); } return; }
  const tek = l.length < 2, berabere = !tek && l[0].puan === l[1].puan && l[0].sn === l[1].sn, ben = l[0]?.k === o.ben.k;
  if (!o.sayildi) { o.sayildi = true; App.oyunSay(o.ben.mac?.id || "yaris", ben && !tek && !berabere && o.ben.puan > 0); if (ben && !tek && !berabere && o.ben.puan) { o.ben.gal++; yay(true); } }
  const k = kurucu(), im = "b" + JSON.stringify([l.map(x => [x.k, x.puan, x.sn]), k, oyuncular().map(x => [x.k, x.gal])]); if (el.dataset.i === im) return; el.dataset.i = im;
  el.innerHTML = `<div class="oy-son"><i>${berabere ? "🤝" : ben ? "🏆" : "👏"}</i><h2>${tek ? "Rakibin ayrıldı" : berabere ? "Berabere!" : ben ? "Kazandın!" : esc(l[0].ad) + " kazandı!"}</h2>${tek || berabere || ben ? "" : "<p>Güzel yarıştın. Bir tur daha?</p>"}</div>
    <ol class="oda-s">${l.map((x, i) => `<li style="--c:${renk(x.k)}"><i>${["🥇", "🥈", "🥉", "4."][i]}</i>${resim(x)}<b>${esc(x.ad)}${x.k === o.ben.k ? " (sen)" : ""}</b><span>${x.puan} puan<small> · ${sureYaz(x.sn)}</small></span></li>`).join("")}</ol>
    <div class="row">${k ? `<button type="button" class="pri" id="od-t" ${oyuncular().length < 2 ? "disabled" : ""}>Yeniden yarış</button><button type="button" id="od-l">Oyunu değiştir</button>` : `<p>Yeni turu kurucu başlatır.</p>`}<button type="button" id="od-c">Odadan çık</button></div>`;
  if ($("#od-t")) $("#od-t").onclick = yeniTur; if ($("#od-l")) $("#od-l").onclick = () => { o.durum = "lobi"; el.dataset.i = ""; lobi(); };
  $("#od-c").onclick = () => { ayril(); location.hash = "oyunlar"; };
}
let bekleyen = null;
App.oda = {
  ac(id, z, uye) { if (!SB()) return alert("Birlikte oynamak için üye girişi gerekir."); const kod = kodYap(); bekleyen = [kod, { tur: 0, id, z, tohum: 0 }, uye]; location.hash = "oda-" + kod; },
  katilKutu: () => SB() ? `<form id="odk"><label class="al" for="odk-i">Arkadaşının oda kodu var mı?</label><div class="row" style="margin:6px 0 0"><input id="odk-i" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Örnek: K7MPA3" style="flex:1;min-width:0"><button class="pri">Odaya katıl</button></div><div class="fb" aria-live="polite"></div></form><section class="oy-grup" style="--c:#0f766e"><h2>Çevrim içi üyeler</h2><div id="ods" class="oda-on"><p>Yükleniyor…</p></div></section>` : "",
  katilBagla() { if ($("#ods")) cevrim($("#ods")); const f = $("#odk"); if (f) f.onsubmit = e => { e.preventDefault(); const k = kodTemiz($("#odk-i").value); if (k.length === 6) location.hash = "oda-" + k; else { const b = f.querySelector(".fb"); b.className = "fb b"; b.textContent = "Kod 6 harf ve sayıdan oluşur."; } }; }
};
const kapi = App.kapi;
App.kapi = h => {
  if (kapi(h)) return true;
  const m = h.match(/^oda-([A-Z0-9]{6})$/); if (!m) return false;
  if (!SB()) { location.hash = "oyunlar"; return true; }
  if (oda?.kod === m[1] && $("#oda")) return true;
  const bu = bekleyen?.[0] === m[1] ? bekleyen : []; gir(m[1], bu[1] || null, bu[2]); bekleyen = null; return true;
};
}
