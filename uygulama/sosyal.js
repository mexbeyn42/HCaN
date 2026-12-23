// Ek profil bilgileri, doğum günü kutlaması, en yeni üye ve yöneticinin canlı takip ekranı.
{
const { $, app, esc } = App, { SB, form, dkYaz } = App.parca;
const ROL = { ogrenci: "Öğrenci", ebeveyn: "Veli", ogretmen: "Öğretmen", yonetici: "Yönetici" };
const KAN = ["A Rh+", "A Rh-", "B Rh+", "B Rh-", "AB Rh+", "AB Rh-", "0 Rh+", "0 Rh-"];
async function rpc(i, v) {
  const { data, error } = await SB.rpc("emir_sosyal", { i, v: v || {} });
  if (!error) return data;
  throw new Error(error.code === "PGRST202" ? "Bu bölüm henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene.");
}
const kurulum = x => esc(x.message) + (App.uye?.rol === "yonetici" && /kurulmadı/.test(x.message) ? " supabase/kurulum.sql dosyasını çalıştır." : "");

// ---- Bakılan sayfa: üye de ziyaretçi de bildirir (Şu an sitede ve Günlük ziyaretçiler). Ziyaretçi yalnız cihazdaki rastgele numarayla sayılır.
let bekle, eksik = false, sonSayfa = null;
const ziyaret = async (i, v) => { const { data, error } = await SB.rpc("emir_ziyaret", { i, v: v || {} }); if (!error) return data; throw Object.assign(new Error(error.code === "PGRST202" ? "Bu bölüm henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene."), { code: error.code }); };
async function bildir() {
  if (!SB || document.hidden) return; const s = location.hash.slice(1), k = (App.uye?.id || "") + s, h = k !== sonSayfa ? "1" : "0"; sonSayfa = k;
  if (!eksik) try { await ziyaret("yaz", { k: App.cihazNo(), s, d: App.cihazTur?.() || "web", h }); return; } catch (x) { if (x.code !== "PGRST202") { sonSayfa = null; return; } eksik = true; }
  if (App.uye) await SB.rpc("emir_sosyal", { i: "sayfa", v: { s } }); // sunucu dosyası henüz yenilenmediyse
}
const sonra = () => { clearTimeout(bekle); bekle = setTimeout(bildir, 1500); };
addEventListener("hashchange", sonra); document.addEventListener("visibilitychange", sonra);
setInterval(bildir, 6e4); setTimeout(bildir, 3000);

const SAYFA = { "": "Ana sayfa", ana: "Ana sayfa", deneme: "Deneme sınavları", sozluk: "Sözlük", harita: "Haritalar", iller: "İller ve ilçeler", kitaplar: "Kitaplarım", oyunlar: "Oyunlar", sor: "Sor Bilgin", yanlislar: "Yanlışlarım", ilerleme: "İlerlemesine bakıyor", profil: "Profil", hesap: "Profil", panel: "Admin", iletisim: "İletişim", istek: "İstekler", sohbet: "Mesajlar", cevrim: "Çevrim içi listesi", uyeler: "Üye listesi", tarih: "Tarihte bugün", gorunum: "Ayarlar", canli: "Şu anki ziyaretçiler", gunluk: "Günlük ziyaretçiler", rehber: "Üyeler listesi", kilavuz: "Kullanım rehberi", yenilikler: "Güncellemeler", gizlilik: "Gizlilik", duyurular: "Bildirimler", duyuru: "Bildirim okuyor", yayinla: "Bildirim yazıyor", yukle: "Uygulamayı yükle", kitap: "Bir kitaba bakıyor", oku: "Kitap okuyor", il: "Bir ilin haritası" };
function sayfaAdi(h, ziyaretci) {
  if (ziyaretci && /^(ana)?$/.test(h)) return "Giriş sayfası";
  if (Object.hasOwn(SAYFA, h)) return SAYFA[h];
  const d = id => DERS.find(x => x.id === id), [bas, ...kalan] = h.split("-"), son = kalan.join("-");
  if (Object.hasOwn(KONU, h)) return "Konu: " + KONU[h].ad;
  if (d(h)) return d(h).ad + " dersi";
  if (["oyun", "oda"].includes(bas)) return "Oyun oynuyor" + (App.oyun?.OYUN[son] ? ": " + App.oyun.OYUN[son][0] : "");
  if (bas === "profil") return "Bir profile bakıyor";
  if (bas === "uye") return "Üye ayrıntısı";
  if (kalan.length && bas !== "deneme" && Object.hasOwn(SAYFA, bas)) return SAYFA[bas];
  const k = (Object.hasOwn(KONU, son) && KONU[son]) || d(son);
  return k ? (/test/i.test(bas) ? "Test: " : /calis|alistir/i.test(bas) ? "Çalışma: " : "") + k.ad : bas === "deneme" ? "Deneme sınavı" : "Bilinmeyen bir sayfaya bakıyor";
}

let zaman = 0, sekme = "h";
const CIHAZ = { android: "Android", ios: "iPhone / iPad", windows: "Windows", mac: "Mac", linux: "Linux", web: "Web" };
const once = (simdi, z) => simdi - z < 70 ? "Az önce" : Math.round((simdi - z) / 60) + " dk önce", soru = b => `<span class="dotw"><span class="av zy" aria-hidden="true">${b ? "🤖" : "?"}</span></span>`;
const zAd = x => x.bot ? `<b>${esc(x.bot)}</b> <small>robot</small>` : `<b>Ziyaretçi</b> <small>#${esc(x.no)}</small>`, ipY = x => x ? `<small class="ipa">${esc(x)}</small>` : "";
async function canli() {
  clearInterval(zaman);
  app.innerHTML = `<div class="w nar"><h1>Şu anki ziyaretçiler</h1><div class="sek" id="cs">${[["h", "Herkes"], ["u", "Üyeler"], ["z", "Ziyaretçiler"], ["r", "Robotlar"]].map(([k, a]) => `<button type="button" data-k="${k}" aria-pressed="${k === sekme}">${a} <span></span></button>`).join("")}</div><div id="cl"><p>Yükleniyor...</p></div><div class="row">${App.izin("ziyaret_gor") ? `<a class="btn" href="#gunluk">Günlük ziyaretçiler</a>` : ""}${App.uye.rol === "yonetici" ? `<a class="btn" href="#panel">Admin</a>` : ""}</div></div>`;
  let J = null;
  const yaz = () => {
    const el = $("#cl"), yon = App.uye.rol === "yonetici"; if (!el || !J) return; const Z = J.z || [], G = { u: J.l.length, z: Z.filter(x => !x.bot).length, r: Z.filter(x => x.bot).length }; G.h = G.u + G.z + G.r;
    document.querySelectorAll("#cs button").forEach(b => { b.setAttribute("aria-pressed", b.dataset.k === sekme); b.lastElementChild.textContent = G[b.dataset.k]; });
    const L = [...(/[hu]/.test(sekme) ? J.l.map(x => [x.son, `<a class="usat" href="#${x.id === App.uye.id ? "profil" : (yon ? "uye-" : "profil-") + esc(x.id)}">${App.kisi.avatar(x.id, x.ad)}<span>${App.kisi.yalin(x.id, x.ad, x.rol, x.nick)}<small>${esc(sayfaAdi(x.sayfa))} · ${once(J.simdi, x.son)}</small></span>${ipY(J.ip?.[x.id])}</a>`]) : []), ...Z.filter(x => sekme === "h" || (sekme === "r") === !!x.bot && sekme !== "u").map(x => [x.son, `<div class="usat">${soru(x.bot)}<span>${zAd(x)}<small>${esc(sayfaAdi(x.sayfa, 1))} · ${once(J.simdi, x.son)} · ${CIHAZ[x.cihaz] || "Web"}</small></span>${ipY(x.ip)}</div>`])].sort((a, b) => b[0] - a[0]);
    el.innerHTML = `<div class="ulist">${L.map(x => x[1]).join("") || `<p style="padding:0 12px">${sekme === "r" ? "Şu an robot yok. Arama motorlarının çoğu uygulamayı açmadan yalnız sayfayı okur; onlar burada görünmez." : "Şu an kimse yok."}</p>`}</div><p class="not">Liste 20 saniyede bir yenilenir.${yon ? " IP adreslerini yalnız yönetici görür." : ""}</p>`;
  };
  const ciz = async () => {
    try { try { J = await ziyaret("canli"); } catch (x) { if (x.code !== "PGRST202") throw x; const { data, error } = await SB.rpc("emir_canli"); if (error) throw x; J = data; } if (location.hash === "#canli") yaz(); }
    catch (x) { if ($("#cl")) $("#cl").innerHTML = `<p class="tip">${kurulum(x)}</p>`; }
  };
  $("#cs").onclick = e => { const b = e.target.closest("button"); if (b) { sekme = b.dataset.k; yaz(); } };
  zaman = setInterval(() => { if (location.hash !== "#canli") clearInterval(zaman); else if (!document.hidden) ciz(); }, 2e4);
  bildir().finally(ciz); ciz();
}

// ---- Günlük ziyaretçiler (yönetici ve yetki verdiği üyeler)
let gunOnce = 0;
async function gunluk() {
  if (!App.izin("ziyaret_gor")) { app.innerHTML = `<div class="w nar"><div class="ypk">${simge("kilit")}<h1>Bu bölüm yetki ister</h1><p>Günlük ziyaretçileri yalnız yöneticinin yetki verdiği üyeler görür.</p><a class="btn pri" href="#ana">Ana sayfa</a></div></div>`; return; }
  app.innerHTML = `<div class="w nar"><h1>Günlük ziyaretçiler</h1><div class="acu-s"><button type="button" id="ge">‹ Önceki gün</button><b id="gg"></b><button type="button" id="gs">Sonraki gün ›</button></div><div id="gl"><p>Yükleniyor...</p></div></div>`;
  let j; try { j = await ziyaret("gunluk", { once: gunOnce }); await App.kisi.yukle(); } catch (x) { if ($("#gl")) $("#gl").innerHTML = x.code === "PGRST202" && App.uye.rol === "yonetici" ? App.yonetim.kur : `<p class="tip">${esc(x.message)}</p>`; return; }
  if (!$("#gl")) return; const U = j.l.filter(x => x.id), Z = j.l.filter(x => !x.id), g = j.seri.find(x => x.gun === j.gun), hit = g ? +g.hit : j.l.filter(x => !x.bot).reduce((n, x) => n + +x.hit, 0), zs = g ? +g.ziyaretci : Z.filter(x => !x.bot).length, us = g ? +g.uye : U.length, sa = z => new Date(z * 1e3).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }), alt = x => `${sa(x.ilk)}${x.son - x.ilk > 59 ? " - " + sa(x.son) : ""} · ${+x.hit} sayfa · son: ${esc(sayfaAdi(x.sayfa, !x.id))}`;
  $("#gg").textContent = gunOnce ? new Date(j.gun + "T12:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" }) : "Bugün"; $("#gs").disabled = !gunOnce; $("#ge").disabled = gunOnce >= 89; $("#ge").onclick = () => { gunOnce++; gunluk(); }; $("#gs").onclick = () => { gunOnce--; gunluk(); };
  $("#gl").innerHTML = `<div class="say">${[["Tekil kişi", us + zs], ["Giriş yapan üye", us], ["Ziyaretçi", zs], ["Açılan sayfa", hit]].map(([a, b]) => `<div><b>${b.toLocaleString("tr-TR")}</b>${a}</div>`).join("")}</div><div class="grfl" id="gy"></div>
  <h2>Giriş yapan üyeler</h2><div class="ulist">${U.map(x => `<a class="usat" href="#${App.uye.rol === "yonetici" ? "uye-" : "profil-"}${esc(x.id)}">${App.kisi.avatar(x.id, x.ad)}<span>${App.kisi.yalin(x.id, x.ad, x.rol, x.nick)}<small>${alt(x)}</small></span>${ipY(x.ip)}</a>`).join("") || '<p style="padding:0 12px">Kayıt yok.</p>'}</div>
  <h2>Ziyaretçiler</h2><div class="ulist">${Z.map(x => `<div class="usat">${soru(x.bot)}<span>${zAd(x)}<small>${alt(x)} · ${CIHAZ[x.cihaz] || "Web"}</small></span>${ipY(x.ip)}</div>`).join("") || '<p style="padding:0 12px">Kayıt yok.</p>'}</div>
  <p class="not">Tekil: her üye ve giriş yapmamış her cihaz günde bir kez sayılır. Robotlar${+j.robot ? ` (${+j.robot})` : ""} sayıya katılmaz. Kayıtlar 90 gün, IP adresleri 2 gün saklanır.</p>`;
  App.yonetim.grafikler($("#gy"), j.seri);
}

// ---- Ana sayfanın altı: çevrim içi üyeler, bugün gelenler, günlük ziyaretçiler, en yeni üyeler
function ozetCiz(j) {
  const kok = $("#syc"); if (!kok || !j) return; const ad = x => `<a href="#${x.id === App.uye.id ? "profil" : "profil-" + esc(x.id)}">${App.kisi.yalin(x.id, x.ad, x.rol, x.nick)}</a>`, blok = (sg, a, ic, alt = "") => `<section class="ozk"><h3>${simge(sg)}${a}</h3><div>${ic}</div>${alt ? `<p>${alt}</p>` : ""}</section>`, n = x => (+x).toLocaleString("tr-TR");
  const K = j.kisi, C = K?.filter(x => j.simdi - x.son < 150), T = K?.filter(x => x.b), g = j.gun;
  const h = (K ? blok("cevrim", "Çevrim içi üyeler", (C.map(ad).join(", ") || "Şu an çevrim içi üye yok.") + (j.robot?.length ? `<br><small>Robotlar: ${j.robot.map(esc).join(", ")}</small>` : ""), `Toplam: ${n(C.length + +j.ziyaretci)} (üye: ${C.length}, ziyaretçi: ${n(j.ziyaretci)}) <a href="#canli">Kim nerede?</a>`) + blok("uyeler", "Bugün gelenler", T.map(ad).join(", ") || "Bugün henüz kimse gelmedi.", `Bugün ${T.length}, son 48 saatte ${K.length} üye.`) : "")
    + (j.yeni ? blok("kisi", "En yeni üyeler", `<div class="yeniu">${j.yeni.map(x => `<a href="#${x.id === App.uye.id ? "profil" : "profil-" + esc(x.id)}" title="${esc(App.kisi.kisa(x.id, x.ad, x.nick))}">${App.kisi.avatar(x.id, x.ad)}<span class="gizli">${esc(App.kisi.kisa(x.id, x.ad, x.nick))}</span></a>`).join("")}</div>`) : "")
    + (g ? blok("gunluk", "Günlük ziyaretçiler", `<div class="say">${[["Tekil", g.tekil], ["Üye", g.uye], ["Ziyaretçi", g.ziyaretci], ["Sayfa", g.hit]].map(([a, b]) => `<div><b>${n(b)}</b>${a}</div>`).join("")}</div>`, `Dün: ${n(g.dun)} tekil kişi. <a href="#gunluk">Ayrıntılar</a>`) : "");
  let e = $("#ozt"); if (!e) { e = document.createElement("div"); e.id = "ozt"; kok.append(e); } if (e.ozet !== h) { e.ozet = h; e.innerHTML = h; }
}
// Sunucu sağlığı: ana sayfadaki sorgunun cevap süresinden; ek istek yapılmaz.
const SAG = [[600, "iyi", "Çok iyi"], [1500, "iyi", "İyi"], [4000, "orta", "Yavaş"], [Infinity, "kotu", "Çok yavaş"]];
App.saglik = ms => ms == null ? ["kotu", "Ulaşılamıyor"] : SAG.find(x => ms < x[0]).slice(1);
App.saglikKart = () => `<${App.uye?.rol === "yonetici" ? 'a href="#panel-sunucu"' : "div"} class="kr genis sag" id="c-sag" role="status">${simge("nabiz")}<span>Sunucu sağlığı<b>Ölçülüyor…</b><small></small></span><i class="sag-c" aria-hidden="true"><u></u><u></u><u></u><u></u></i></${App.uye?.rol === "yonetici" ? "a" : "div"}>`;
function saglikYaz(ms) { const e = $("#c-sag"); if (!e) return; const [k, a] = App.saglik(ms); e.dataset.h = k; e.dataset.n = ms == null ? 0 : ms < 600 ? 4 : ms < 1500 ? 3 : ms < 4000 ? 2 : 1; e.querySelector("b").textContent = a; e.querySelector("small").textContent = ms == null ? (navigator.onLine ? "Sunucu cevap vermedi. Dersler yine de açılır." : "İnternet bağlantın yok. Dersler yine de açılır.") : `Cevap süresi ${(ms / 1e3).toLocaleString("tr-TR", { maximumFractionDigits: 2 })} sn`; }
const ozetK = () => "bilgin-ozet-" + App.uye.id;
async function ozet() {
  try { ozetCiz(JSON.parse(localStorage.getItem(ozetK()))); } catch {} // yenisi gelene kadar son hali
  await bildir(); const t = performance.now(); try { const j = await ziyaret("ozet"); saglikYaz(performance.now() - t); try { localStorage.setItem(ozetK(), JSON.stringify(j)); } catch {} ozetCiz(j); } catch (x) { saglikYaz(x.code || x.status ? performance.now() - t : null); }
}

// ---- Profildeki ek bilgiler
const tarihYaz = d => new Date(d + "T12:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
async function profil(el, id, benim) {
  if (!el) return;
  let b; try { b = await rpc("bilgi", { id }); } catch (x) { el.innerHTML = benim || App.uye.rol === "yonetici" ? `<p class="tip">${kurulum(x)}</p>` : ""; return; }
  if (!benim) { el.innerHTML = `<ul class="les"><li><b>Doğum tarihi:</b> ${b.dogum ? tarihYaz(b.dogum) : "-"}</li><li><b>Memleketi:</b> ${esc(b.memleket || "-")}</li><li><b>Kan grubu:</b> ${esc(b.kan || "-")}</li></ul>`; return; }
  el.innerHTML = `<h2>Ek bilgilerim</h2><form id="ef"><label class="al" for="dogum">Doğum tarihim<input id="dogum" name="dogum" type="date" min="1920-01-01" max="${new Date().toISOString().slice(0, 10)}" value="${esc(b.dogum || "")}"></label>
    <label class="al" for="memleket">Memleketim<input id="memleket" name="memleket" maxlength="40" value="${esc(b.memleket || "")}" placeholder="Örneğin: Kayseri"></label>
    <label class="al" for="kan">Kan grubum (istersen)<select id="kan" name="kan"><option value="">Seç</option>${KAN.map(k => `<option ${k === b.kan ? "selected" : ""}>${k}</option>`).join("")}</select></label>
    <label class="al ck" for="kutlama"><input type="checkbox" id="kutlama" name="kutlama" value="1" ${b.kutlama === false ? "" : "checked"}><span>Doğum günümde adım ana sayfada kutlansın (yaşım görünmez).</span></label>
    <p class="not">Bu bilgileri sen, yönetici ve seni takip eden öğretmenin ya da velin görür.</p><button class="pri">Ek bilgileri kaydet</button><div class="fb" aria-live="polite"></div></form>`;
  form(el.querySelector("#ef"), async v => { await rpc("bilgi-yaz", v); return "Kaydedildi."; });
}

// ---- Ana sayfa: en yeni üye, tıklanabilir çevrim içi kutusu, doğum günü kutlaması
async function anaEk() {
  const kok = $("#syc"); if (!kok || kok.dataset.s || !App.uye) return; kok.dataset.s = 1; ozet();
  const rol = App.uye.rol;
  let j; try { j = await rpc("ana"); } catch (x) { if (kok.isConnected) { $("#enyeni").textContent = "-"; if (rol === "yonetici" && /kurulmadı/.test(x.message)) kok.insertAdjacentHTML("beforeend", `<p class="tip">${kurulum(x)}</p>`); } return; }
  if (!kok.isConnected) return;
  $("#enyeni").textContent = j.yeni || "-";
  if (j.dogum.length) {
    const ben = j.dogum.some(x => x.id === App.uye.id);
    app.insertAdjacentHTML("beforeend", `<div class="w"><div class="kutlama"><span aria-hidden="true">🎂 🎈 🎉</span><h2>${ben ? "Doğum günün kutlu olsun!" : "Bugün doğum günü olanlar"}</h2><p>${j.dogum.map(x => `<b><a href="#profil-${esc(x.id)}">${esc(x.ad)}</a></b>`).join(", ")}</p><p>Nice mutlu, sağlıklı yıllara!</p></div></div>`);
  }
}
new MutationObserver(anaEk).observe(app, { childList: true });

App.sosyal = { profil, sayfaAdi };
Object.assign(App.sayfa, { canli, gunluk });
(App.konumEk ||= []).push(h => h === "gunluk" ? { yol: App.uye.rol === "yonetici" ? [["panel", "Admin"]] : [], ad: "Günlük ziyaretçiler", alt: "Bugün gelen üyeler, tekil ziyaretçi ve açılan sayfa sayısı" } : null);
}
