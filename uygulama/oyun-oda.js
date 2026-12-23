// 2-3 kişilik oyun odası (Supabase Realtime); veritabanına hiçbir şey yazılmaz.
// "Presence" yalnız kimin odada olduğunu taşır ve girişte bir kez yazılır (sunucu sık yazmayı sınırlar).
// Puan, başlama, bitiş gibi her şey "broadcast" ile gider; kaçan mesaj 3 saniyede bir yinelenir.
// Herkes aynı tohumla aynı oyunu kendi ekranında oynar; ad, puan ve durum odadakilere anlık gider.
{
const { $, app, esc } = App, SB = () => App.parca?.SB;
const { OYUN, baslat, durdur, seviye, sureYaz } = App.oyun, EN_COK = 3, HARF = "ABCDEFGHJKLMNPRSTUVYZ23456789";
const RENK = ["#1f73b7", "#c2410c", "#7b4fb5"];
let oda = null;
const kodYap = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), n => HARF[n % HARF.length]).join("");
const kodTemiz = s => String(s).toLocaleUpperCase("tr").replace(/İ/g, "I").replace(/[^A-Z0-9]/g, "").slice(0, 6);
const sayi = (x, en = 1e6) => Math.min(en, Math.max(0, Math.floor(+x) || 0));
// Başka cihazdan gelen her bilgi süzülür.
const mac = m => m && Object.hasOwn(OYUN, m.id) ? { tur: sayi(m.tur), id: m.id, z: sayi(m.z, 2), tohum: sayi(m.tohum, 2 ** 32) } : null;
const kisi = (k, x) => ({ k, ad: String(x.ad || "Oyuncu").slice(0, 16), sira: sayi(x.sira), puan: sayi(x.puan), sn: sayi(x.sn, 9999), tur: sayi(x.tur), bit: !!x.bit, gal: sayi(x.gal, 999), secim: mac(x.secim), mac: mac(x.mac) });

const yolla = (event, payload) => { try { oda.kanal.send({ type: "broadcast", event, payload })?.catch?.(() => {}); } catch {} };
function ayril() { if (!oda) return; if (oda.bagli && oda.ben.sira) yolla("a", { k: oda.ben.k }); const o = oda; oda = null; clearTimeout(o.zam); clearInterval(o.say); clearInterval(o.nabiz); durdur(); setTimeout(() => { try { SB().removeChannel(o.kanal); } catch {} }, 150); }
addEventListener("hashchange", () => { if (oda && location.hash !== "#oda-" + oda.kod) ayril(); });

const yay = hemen => { const o = oda; if (!o || !o.ben.sira) return; if (!hemen && o.zam) return; clearTimeout(o.zam); const g = () => { o.zam = 0; if (oda === o && o.bagli) yolla("d", o.ben); }; if (hemen) g(); else o.zam = setTimeout(g, 250); };
const oyuncular = () => oda.kisiler.slice(0, EN_COK);
const kurucu = () => oda.kisiler[0]?.k === oda.ben.k;

function gir(kod, secim) {
  ayril();
  const ben = { k: crypto.getRandomValues(new Uint32Array(2)).join("-"), ad: (App.uye?.ad || "Oyuncu").trim().split(/\s+/)[0].slice(0, 16), sira: 0, puan: 0, sn: 0, tur: 0, bit: true, gal: 0, secim: secim || null, mac: null };
  const kanal = SB().channel("oyun-" + kod, { config: { presence: { key: ben.k } } }), o = oda = { kod, kanal, ben, kisiler: [], durumlar: {}, giden: new Set(), bagli: false, durum: "bagla", tur: 0 };
  app.innerHTML = `<div class="w nar oy"><h1>Oyun odası</h1><div id="oda"><p>Odaya bağlanılıyor…</p></div></div>`;
  kanal.on("broadcast", { event: "d" }, ({ payload: x }) => { if (oda !== o || !x || typeof x.k !== "string" || x.k === ben.k) return; if (Object.keys(o.durumlar).length > 20) o.durumlar = {}; o.durumlar[x.k] = x; esle(); });
  kanal.on("broadcast", { event: "a" }, ({ payload: x }) => { if (oda !== o || !x || x.k === ben.k) return; o.giden.add(x.k); esle(); });
  o.nabiz = setInterval(() => yay(true), 3000);
  kanal.on("presence", { event: "sync" }, () => { if (oda !== o) return; esle(); if (!ben.sira && o.bagli) katil(); }).subscribe(d => {
    if (oda !== o) return;
    if (d === "SUBSCRIBED") { o.bagli = true; if (ben.sira) { gorun(); yay(true); } else setTimeout(() => { if (oda === o && !ben.sira) katil(); }, secim ? 600 : 5000); }
    else if (d === "CHANNEL_ERROR" || d === "TIMED_OUT") { o.bagli = false; if (!o.kisiler.length) { const el = $("#oda"); if (el) { el.innerHTML = `<p>Odaya bağlanılamadı. İnternetini kontrol edip yeniden dene.</p><button type="button" class="pri" id="od-y">Yeniden dene</button>`; $("#od-y").onclick = () => gir(kod, secim); } } }
  });
}
// İlk gelen kurucudur; sonra gelenler sıraya girer. Kurucu çıkarsa sıradaki kurucu olur.
function katil() { // Odadakilerin listesi gelince çağrılır.
  const o = oda, m = Math.max(0, ...o.kisiler.map(x => x.sira)); if (o.kisiler.length >= EN_COK) { o.durum = "dolu"; return dolu(); } o.ben.sira = m + 1; o.durum = "lobi"; o.giris = Date.now(); gorun(); yay(true); }
const gorun = () => oda.kanal.track({ k: oda.ben.k, ad: oda.ben.ad, sira: oda.ben.sira }).catch(() => {});
function dolu() { const el = $("#oda"); ayril(); if (el) el.innerHTML = `<p>Bu oda dolu. Bir odada en çok ${EN_COK} kişi oynar.</p><a class="btn pri" href="#oyunlar">Oyunlara dön</a>`; }

function esle() {
  const o = oda, s = o.kanal.presenceState(), l = Object.entries(s).filter(([k]) => !o.giden.has(k)).map(([k, v]) => { const x = v[v.length - 1] || {}; return kisi(k, { ...(k === o.ben.k ? o.ben : o.durumlar[k]), ad: x.ad, sira: x.sira }); }).filter(x => x.sira);
  const yeni = l.some(x => !o.kisiler.some(y => y.k === x.k));
  o.kisiler = l.sort((a, b) => a.sira - b.sira || (a.k < b.k ? -1 : 1));
  if (!o.ben.sira) return; if (yeni) yay(true); // yeni gelen odanın son halini hemen öğrenir
  const y = o.kisiler.findIndex(x => x.k === o.ben.k); if (y < 0) return; if (y >= EN_COK) return dolu();
  // Kurucunun seçimi ve başlattığı tur
  const s0 = o.kisiler[0]; if (!kurucu() && s0.secim) o.ben.secim = s0.secim;
  const m = o.kisiler.map(x => x.mac).filter(Boolean).sort((a, b) => b.tur - a.tur)[0];
  if (m && m.tur > o.tur) { o.tur = m.tur; if (!o.basladi && Date.now() - o.giris < 1500) o.durum = "bekle"; else return basla(m); }
  ciz();
}
function ciz() {
  const o = oda; if (!o) return;
  if (o.durum === "oyun") return tablo(); if (o.durum === "say") return;
  if (o.durum === "bitti") return sonuc();
  if (o.durum === "bekle" && !o.kisiler.some(x => x.tur === o.tur && !x.bit)) o.durum = "lobi";
  lobi();
}
const liste = l => `<ul class="oda-l">${l.map((x, i) => `<li style="--c:${RENK[i]}"><i>${esc(x.ad.charAt(0).toLocaleUpperCase("tr"))}</i><b>${esc(x.ad)}${x.k === oda.ben.k ? " (sen)" : ""}</b><small>${i ? "" : "Kurucu"}${x.gal ? ` 🏆 ${x.gal}` : ""}</small></li>`).join("")}</ul>`;
function lobi() {
  const o = oda, el = $("#oda"); if (!el) return; const P = oyuncular(), k = kurucu(), s = o.ben.secim || { id: "bilgi", z: 0 }, imza = JSON.stringify([P.map(x => [x.k, x.ad, x.gal]), s, k, o.durum]);
  if (el.dataset.i === imza) return; el.dataset.i = imza;
  const arama = $("#od-a")?.value || "", [ad, si, , ac] = OYUN[s.id];
  el.innerHTML = `<div class="oda-kod"><small>Oda kodu</small><b>${o.kod}</b><button type="button" id="od-p">Kodu paylaş</button></div>
    <h2>Oyuncular (${P.length} / ${EN_COK})</h2>${liste(P)}
    <h2>Oyun</h2>${k ? `<label class="al" for="od-o">Oyunu seç<select id="od-o">${Object.entries(OYUN).map(([i, x]) => `<option value="${i}" ${i === s.id ? "selected" : ""}>${x[1]} ${x[0]}</option>`).join("")}</select></label><div class="row oy-z">${seviye(s.id).map((a, i) => `<button type="button" class="chip" data-z="${i}" aria-pressed="${i === s.z}">${a}</button>`).join("")}</div>` : `<p><b>${si} ${ad}</b> · ${seviye(s.id)[s.z]}</p>`}<p class="not">${ac}</p>
    ${o.durum === "bekle" ? `<p>Bir oyun sürüyor. Bitince yeni tura katılacaksın.</p>` : k ? `<button type="button" class="pri oda-b" id="od-b" ${P.length < 2 ? "disabled" : ""}>${P.length < 2 ? "Rakip bekleniyor…" : "Yarışı başlat"}</button>` : `<p>Kurucu yarışı başlatınca oyun açılacak.</p>`}
    ${P.length < EN_COK ? `<h2>Üye çağır</h2><label class="al" for="od-a">Üyenin adını yaz<input id="od-a" type="search" autocomplete="off" placeholder="En az 2 harf" value="${esc(arama)}"></label><div id="od-s"></div>` : ""}
    <div class="row"><button type="button" id="od-c">Odadan çık</button></div>`;
  $("#od-c").onclick = () => { ayril(); location.hash = "oyunlar"; };
  $("#od-p").onclick = async e => { const m = `Bilgin'de oyun odama gel! Oda kodu: ${o.kod}`, url = location.origin + location.pathname + "#oda-" + o.kod; try { if (navigator.share) await navigator.share({ title: "Bilgin oyun odası", text: m, url }); else { await navigator.clipboard.writeText(m + " " + url); e.target.textContent = "Kopyalandı"; } } catch {} };
  if ($("#od-o")) $("#od-o").onchange = e => { o.ben.secim = { tur: 0, id: e.target.value, z: 0, tohum: 0 }; yay(true); lobi(); };
  el.querySelectorAll("[data-z]").forEach(b => b.onclick = () => { o.ben.secim = { tur: 0, id: s.id, z: +b.dataset.z, tohum: 0 }; yay(true); lobi(); });
  if ($("#od-b")) $("#od-b").onclick = yeniTur;
  if ($("#od-a")) uyeAra(o);
}
function uyeAra(o) {
  let zam; const g = $("#od-a"), el = $("#od-s"), rpc = async (i, v) => { const { data, error } = await SB().rpc("emir_sohbet", { i, v }); if (error) throw new Error(/^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene."); return data; };
  g.oninput = () => { clearTimeout(zam); const q = g.value.trim(); if (q.length < 2) { el.innerHTML = ""; return; } zam = setTimeout(async () => { try { const l = (await rpc("kisiler", { q })).l; if (g.value.trim() !== q) return; el.innerHTML = l.map(k => `<div class="cl row" style="margin-top:8px"><b style="flex:1;min-width:0">${esc(k.nick || k.ad)}</b><button type="button" data-u="${esc(k.id)}">Davet et</button></div>`).join("") || "<p>Bu adda üye yok.</p>"; } catch (x) { el.innerHTML = `<p>${esc(x.message)}</p>`; } }, 350); };
  el.onclick = async e => { const b = e.target.closest("[data-u]"); if (!b) return; b.disabled = true; try { await rpc("gonder", { id: b.dataset.u, metin: `Seni oyuna çağırıyorum: ${OYUN[(o.ben.secim || { id: "bilgi" }).id][0]}. Oda kodu: ${o.kod}` }); App.sohbet?.haberVer?.(b.dataset.u); b.textContent = "Gönderildi"; } catch (x) { b.disabled = false; b.textContent = x.message.slice(0, 60); } };
  if (g.value) g.oninput();
}
function yeniTur() {
  const o = oda, s = o.ben.secim || { id: "bilgi", z: 0 }; if (oyuncular().length < 2) return;
  o.ben.mac = { tur: o.tur + 1, id: s.id, z: s.z, tohum: crypto.getRandomValues(new Uint32Array(1))[0] }; o.tur++; basla(o.ben.mac);
}
function basla(m) {
  const o = oda, el = $("#oda"); if (!el) return; o.basladi = true; durdur(); clearInterval(o.say);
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
const sirali = () => { const o = oda; return o.kisiler.map(x => x.k === o.ben.k ? { ...x, ...o.ben } : x).filter(x => x.tur === o.tur).slice(0, EN_COK).sort((a, b) => b.puan - a.puan || a.sn - b.sn); };
const renk = k => RENK[Math.max(0, oda.kisiler.findIndex(x => x.k === k)) % 3];
function tablo() { const el = app.querySelector(".oda-tablo"); if (el) el.innerHTML = sirali().map((x, i) => `<span style="--c:${renk(x.k)}" class="${x.k === oda.ben.k ? "ben" : ""}"><b>${i + 1}. ${esc(x.ad)}</b> ${x.puan}${x.bit ? " ✓" : ""}</span>`).join(""); }
function sonuc() {
  const o = oda, el = $("#oda"); if (!el) return; const l = sirali(), surer = l.filter(x => !x.bit);
  if (surer.length) { const im = "s" + JSON.stringify(l.map(x => [x.k, x.puan, x.bit])); if (el.dataset.i !== im) { el.dataset.i = im; el.innerHTML = `<div class="oy-son"><i>⏳</i><h2>Bitirdin!</h2><b>${o.ben.puan}</b><p>puan. ${surer.map(x => esc(x.ad)).join(" ve ")} hâlâ oynuyor…</p></div><div class="oda-tablo"></div>`; tablo(); } return; }
  const tek = l.length < 2, berabere = !tek && l[0].puan === l[1].puan && l[0].sn === l[1].sn, ben = l[0]?.k === o.ben.k;
  if (!o.sayildi) { o.sayildi = true; if (ben && !tek && !berabere && o.ben.puan) { o.ben.gal++; yay(true); } }
  const k = kurucu(), im = "b" + JSON.stringify([l.map(x => [x.k, x.puan, x.sn]), k, oyuncular().map(x => [x.k, x.gal])]); if (el.dataset.i === im) return; el.dataset.i = im;
  el.innerHTML = `<div class="oy-son"><i>${berabere ? "🤝" : ben ? "🏆" : "👏"}</i><h2>${tek ? "Rakibin ayrıldı" : berabere ? "Berabere!" : ben ? "Kazandın!" : esc(l[0].ad) + " kazandı!"}</h2>${tek || berabere || ben ? "" : "<p>Güzel yarıştın. Bir tur daha?</p>"}</div>
    <ol class="oda-s">${l.map((x, i) => `<li style="--c:${renk(x.k)}"><i>${["🥇", "🥈", "🥉"][i]}</i><b>${esc(x.ad)}${x.k === o.ben.k ? " (sen)" : ""}</b><span>${x.puan} puan<small> · ${sureYaz(x.sn)}</small></span></li>`).join("")}</ol>
    <div class="row">${k ? `<button type="button" class="pri" id="od-t" ${oyuncular().length < 2 ? "disabled" : ""}>Yeniden yarış</button><button type="button" id="od-l">Oyunu değiştir</button>` : `<p>Yeni turu kurucu başlatır.</p>`}<button type="button" id="od-c">Odadan çık</button></div>`;
  if ($("#od-t")) $("#od-t").onclick = yeniTur; if ($("#od-l")) $("#od-l").onclick = () => { o.durum = "lobi"; el.dataset.i = ""; lobi(); };
  $("#od-c").onclick = () => { ayril(); location.hash = "oyunlar"; };
}
let bekleyen = null;
App.oda = {
  ac(id, z) { if (!SB()) return alert("Birlikte oynamak için üye girişi gerekir."); const kod = kodYap(); bekleyen = [kod, { tur: 0, id, z, tohum: 0 }]; location.hash = "oda-" + kod; },
  katilKutu: () => SB() ? `<form id="odk"><label class="al" for="odk-i">Arkadaşının oda kodu var mı?</label><div class="row" style="margin:6px 0 0"><input id="odk-i" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Örnek: K7MPA3" style="flex:1;min-width:0"><button class="pri">Odaya katıl</button></div><div class="fb" aria-live="polite"></div></form>` : "",
  katilBagla() { const f = $("#odk"); if (f) f.onsubmit = e => { e.preventDefault(); const k = kodTemiz($("#odk-i").value); if (k.length === 6) location.hash = "oda-" + k; else { const b = f.querySelector(".fb"); b.className = "fb b"; b.textContent = "Kod 6 harf ve sayıdan oluşur."; } }; }
};
const kapi = App.kapi;
App.kapi = h => {
  if (kapi(h)) return true;
  const m = h.match(/^oda-([A-Z0-9]{6})$/); if (!m) return false;
  if (!SB()) { location.hash = "oyunlar"; return true; }
  if (oda?.kod === m[1] && $("#oda")) return true;
  gir(m[1], bekleyen?.[0] === m[1] ? bekleyen[1] : null); bekleyen = null; return true;
};
}
