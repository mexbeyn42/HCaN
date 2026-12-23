// İzinler ve yönetici paneli (XenForo düzeni): sol menü, grup / üye izinleri (Evet, Hayır, Asla), ek gruplar, izin analizi, kayıtlar. Sunucu tarafı: supabase/yonetim.sql.
{
const { $, app, esc } = App, { SB, form } = App.parca || {};
const SAKLA = "bilgin-izin", STIL = "bilgin-kapali", YOL = "https://github.com/mexbeyn42/HCaN/raw/refs/heads/main/supabase/yonetim.sql", EDITOR = "https://supabase.com/dashboard/project/xuibvrqkqtcyhtlltbdy/sql/new";
const masa = id => !!App.masa && Object.hasOwn(App.masa.MASA, id), oyunlar = m => Object.keys(App.oyun.OYUN).filter(k => masa(k) === m);
// [ad, başlık, açıklama, simge, bu sayfa mı?, gizlenecek ögeler]
const B = [
  ["masa", "Birlikte oynanan masa oyunları", "Okey, 101, Domino, Kızma Birader ve ötekiler", "oyunlar", h => /^oyun-/.test(h) && masa(h.slice(5)), () => oyunlar(true).map(k => `a[href="#oyun-${k}"]`)],
  ["oyun", "Tek başına oyunlar", "Bulmaca, sayı, harita ve bilgi oyunları", "oyunlar", h => /^oyun-/.test(h) && !masa(h.slice(5)), () => oyunlar(false).map(k => `a[href="#oyun-${k}"]`)],
  ["oda", "Oyun odaları ve davetler", "Üyelerin birbirini oyuna çağırması, oda kodu", "uyeler", h => /^oda-/.test(h), () => ['a[href^="#oda-"]', "#odk", "#cok", "#cagri", ".oy-grup:has(#ods)"]],
  ["sohbet", "Mesajlar", "Üyeler arası mesaj (yönetime yazmak hep açık)", "sohbet", h => /^sohbet(-|$)/.test(h), () => ['a[href="#sohbet"]', 'a[href^="#sohbet-"]', "#zk [data-z=zarf]"]],
  ["rehber", "Üyeler listesi", "Üyeleri görme ve arama", "rehber", h => h === "rehber", () => ['a[href="#rehber"]']],
  ["canli", "Şu an sitede", "Kimlerin çevrim içi olduğu", "cevrim", h => h === "canli", () => ['a[href="#canli"]']],
  ["kitaplar", "Kitaplarım", "Okunan ve dinlenen kitaplar", "kitaplar", h => /^(kitaplar$|kitap-|oku-)/.test(h), () => ['a[href="#kitaplar"]', 'a[href^="#kitap-"]', 'a[href^="#oku-"]']],
  ["harita", "Haritalar", "Türkiye haritaları ve iller", "harita", h => /^(harita(-|$)|iller$|il-)/.test(h), () => ['a[href="#harita"]', 'a[href^="#harita-"]', 'a[href="#iller"]', 'a[href^="#il-"]']],
  ["sozluk", "Sözlük", "Türkçe, İngilizce, deyim ve terimler", "sozluk", h => h === "sozluk", () => ['a[href="#sozluk"]']],
  ["sor", "Sor Bilgin", "Soru sorma, Vikipedi'den cevap", "sor", h => h === "sor", () => ['a[href="#sor"]']],
  ["deneme", "Deneme sınavları", "Genel ve ders denemeleri", "deneme", h => h === "deneme", () => ['a[href="#deneme"]']],
  ["tarih", "Tarihte bugün", "Günün olayları", "tarih", h => h === "tarih", () => ['a[href="#tarih"]']],
  ["istek", "İstekler", "Yöneticiye istek yazma", "istek", h => h === "istek", () => ['a[href="#istek"]']]
];
const GRUP = [["ogrenci", "Öğrenci"], ["ebeveyn", "Veli"], ["ogretmen", "Öğretmen"]];
const YETKI = [["ziyaret_gor", "Günlük ziyaretçileri görebilir mi?", "Bugün gelen üyeler, tekil ziyaretçi ve sayfa sayısı"], ["haber_yaz", "Bildirim yayınlayabilir mi?", "Bütün üyelere giden zil bildirimleri"], ["istek_cevap", "İstekleri görüp cevaplayabilir mi?", "Üyelerin yazdığı bütün istekler"]];
const SINIR = [["oyun_dk", "Günlük oyun süresi (dakika)", "Süre dolunca oyunlar ertesi güne kadar kapanır"], ["mesaj_gun", "Günlük mesaj sayısı", "Üyeler arası mesajlar"], ["istek_gun", "Günlük istek sayısı", "Üst sınır zaten 5'tir"]];
const oku = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, yaz = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
let A = oku(SAKLA);
const yon = () => App.uye?.rol === "yonetici", benim = () => A.kim === App.uye?.id && A.benim || {};
// Sunucuda dosyanın ilk sürümü duruyorsa kapalı bölümler oradan (dizi olarak) gelir.
const kapali = () => !App.uye || yon() ? [] : Array.isArray(A.benim) ? [...new Set([...(A.site?.kapali?.[App.uye.rol] || []), ...(A.kim === App.uye.id ? A.benim : [])])] : benim().kapali || [];
App.acikMi = b => !kapali().includes(b);
App.oyunAcik = id => App.acikMi(masa(id) ? "masa" : "oyun") && App.acikMi("oyun-" + id);
/** Yetkili izinleri: ziyaret_gor, haber_yaz, istek_cevap */
App.izin = y => yon() || !!benim().yetki?.includes(y);
const hepsiKapali = () => !Object.keys(App.oyun.OYUN).some(App.oyunAcik);
// Kapalı bölümün bağlantıları nerede olursa olsun gizlenir; kural saklanır, sonraki açılışta ilk çizimden önce uygulanır (index.html).
function gizle() {
  const K = kapali(), l = B.filter(b => K.includes(b[0])).flatMap(b => b[5]()); for (const k of K) if (/^oyun-\w+$/.test(k)) l.push(`a[href="#${k}"]`); if (App.uye && hepsiKapali()) l.push('a[href="#oyunlar"]');
  const css = l.length ? l.join(",") + "{display:none!important}" : ""; let s = $("#kpl"); if (!s) { s = document.createElement("style"); s.id = "kpl"; document.head.append(s); } if (s.textContent !== css) s.textContent = css; yaz(STIL, css); return css + benim().yetki;
}
// Günlük oyun süresi bu cihazda, oyun ekranı açıkken sayılır.
const sureK = () => "bilgin-oyun-" + App.uye.id, oynanan = () => { const o = oku(sureK()); return o.g === new Date().toDateString() ? +o.n || 0 : 0; }, oyunMu = h => /^(oyun|oda)-/.test(h), doldu = () => benim().sinir?.oyun_dk >= 0 && oynanan() >= benim().sinir.oyun_dk;
setInterval(() => { if (document.hidden || !App.uye || yon() || !(benim().sinir?.oyun_dk >= 0) || !oyunMu(location.hash.slice(1))) return; if (doldu()) return app.querySelector(".ypk") || App.git(); yaz(sureK(), JSON.stringify({ g: new Date().toDateString(), n: oynanan() + 0.5 })); if (doldu()) App.git(); }, 3e4);
const kart = (sg, ad, m, dugme) => { app.innerHTML = `<div class="w nar"><div class="ypk">${simge(sg)}<h1>${ad}</h1><p>${m}</p>${dugme}</div></div>`; };
/** Kapalı sayfaysa bilgi kartını çizer ve true döner. */
App.engel = h => {
  if (!App.uye || yon()) return false;
  if (A.site?.bakim && !/^(gizlilik|iletisim|gorunum|profil)/.test(h)) { kart("kilit", "Kısa bir bakım arası", esc(A.site.bakimyazi || "Uygulama yenileniyor. Biraz sonra yeniden gel."), '<button type="button" class="pri" id="ybk">Yeniden dene</button>'); $("#ybk").onclick = () => al().then(() => App.git()); return true; }
  if (oyunMu(h) && doldu()) { document.body.classList.remove("oyunda"); kart("oyunlar", "Bugünlük oyun süren doldu", `Yönetici günlük oyun süresini <b>${+benim().sinir.oyun_dk} dakika</b> yaptı. Yarın yeniden oynayabilirsin.`, `<a class="btn pri" href="#ana">Derslere dön</a>`); return true; }
  const K = kapali(), b = B.find(b => K.includes(b[0]) && b[4](h)), o = /^oyun-\w+$/.test(h) && K.includes(h) && App.oyun.OYUN[h.slice(5)]; if (!b && !o && !(h === "oyunlar" && hepsiKapali())) return false;
  kart("kilit", o ? "Bu oyun sana kapalı" : "Bu bölüm sana kapalı", `<b>${o ? esc(o[0]) : b ? b[1] : "Oyunlar"}</b> ${o ? "oyununu" : "bölümünü"} yönetici kapattı. Açılmasını istersen ona yazabilirsin.`, `<div class="row"><a class="btn pri" href="#ana">Derslere dön</a><a class="btn" href="#iletisim">Yöneticiye yaz</a></div>`); return true;
};
/** Ayarları sunucudan alır. SQL kurulmamışsa her şey açık kalır. */
async function al() {
  if (!SB) return; const kim = App.uye?.id, { data, error } = await SB.rpc("emir_ayar", { i: "al", v: {} }); if (error) { if (error.code === "PGRST202") al.yok = true; return; } if (kim !== App.uye?.id) return;
  al.yok = false; const once = gizle() + !!A.site?.bakim, g = JSON.stringify([App.site?.baslik, App.site?.metin]); A = { kim, site: data.site || {}, benim: data.benim || {} }; yaz(SAKLA, JSON.stringify(A)); App.site = A.site; App.botAnahtar = data.bot || "";
  if (!App.uye) { App.parca.botKur(); const y = document.querySelector(".krs-y"); if (y && g !== JSON.stringify([A.site.baslik, A.site.metin])) App.karsiYaz?.(y); return; }
  if (once !== gizle() + !!A.site.bakim) { App.menuCiz?.(); if (!document.body.classList.contains("oyunda") && !app.querySelector("#soru,textarea:focus,input:focus")) App.git(false); } // yönetici ayarı değiştirdi
}
App.ayarAl = al; App.site = A.site; if (App.uye) gizle(); // üye henüz belli değilse saklanan kural yerinde kalır
setInterval(() => { if (App.uye && !al.yok && !document.hidden) al(); }, 9e4); document.addEventListener("visibilitychange", () => { if (App.uye && !document.hidden) al(); });

// ---- Panel sayfaları
const rpc = async (i, v, fn = "emir_ayar") => { const { data, error, status } = await SB.rpc(fn, { i, v: v || {} }); if (!error) return data; throw new Error(error.code === "PGRST202" ? "Bu özellik henüz kurulmadı." : !status ? "İnternet bağlantısı yok." : /^(P0001|PT4)/.test(error.code) ? error.message : "Sunucuda bir sorun oldu."); };
const kur = `<div class="tip"><b>Kurulum dosyası yenilendi, bir kez daha çalıştırılması gerekiyor.</b> Önceki ayarların silinmez.<br>1. <a href="${YOL}" target="_blank" rel="noopener">Kurulum dosyasını aç</a>, tamamını kopyala.<br>2. <a href="${EDITOR}" target="_blank" rel="noopener">SQL Editor'ü aç</a>, yapıştır, <b>Run</b>'a bas.<br>3. Bu sayfayı yenile.</div>`;
const hazir = async yp => { await al(); if (!yp.isConnected) return false; if (al.yok) { yp.innerHTML = kur; return false; } return true; };
const dg = (ad, ac, etiket) => `<label class="ac-k"><input type="checkbox" role="switch" name="${ad}" ${ac ? "checked" : ""} aria-label="${etiket}"><i></i></label>`;
// Yalnız yeniden üretilebilen kopyalar silinir; oturum, ilerleme, ayarlar ve bekleyen kayıtlar kalır.
async function onbellekSil() { try { for (const k of await caches.keys()) await caches.delete(k); for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch {} try { for (const k of Object.keys(localStorage)) if (/^(bilgin-(ana|sayfa|bellek|ozet-.*|github|foto|ust\d|sayac)|emir-(hava|toplam))$/.test(k)) localStorage.removeItem(k); } catch {} }
const SEKME = {
  async karsilama(yp) {
    if (!await hazir(yp)) return; const s = A.site;
    yp.innerHTML = `<h2>Karşılama ekranı</h2><p>Ziyaretçilerin giriş yapmadan önce gördüğü yazı. Boş bırakırsan hazır yazı görünür.</p>
    <form id="yk"><label class="al" for="yb">Başlık<input id="yb" name="baslik" maxlength="90" value="${esc(s.baslik || "")}" placeholder="${esc(App.parca.BASLIK)}"></label><label class="al" for="ym">Açıklama<textarea id="ym" name="metin" rows="4" maxlength="600" placeholder="${esc(App.parca.METIN)}">${esc(s.metin || "")}</textarea></label><button class="pri">Yazıyı kaydet</button><div class="fb" aria-live="polite"></div></form>
    <h2>Bakım modu</h2><p>Açıkken yönetici dışındaki üyeler yalnızca aşağıdaki yazıyı görür.</p>
    <form id="yb2"><label class="ac-s">${dg("bakim", s.bakim, "Bakım modu")}<b>Bakım modu</b></label><label class="al" for="by">Bakım yazısı<input id="by" name="bakimyazi" maxlength="200" value="${esc(s.bakimyazi || "")}" placeholder="Uygulama yenileniyor. Biraz sonra yeniden gel."></label><button class="pri">Kaydet</button><div class="fb" aria-live="polite"></div></form>`;
    form($("#yk"), async v => { await rpc("site", { baslik: v.baslik, metin: v.metin }); Object.assign(A.site, { baslik: v.baslik.trim(), metin: v.metin.trim() }); return "Karşılama yazısı kaydedildi."; });
    form($("#yb2"), async v => { await rpc("site", { bakim: v.bakim ? "1" : "0", bakimyazi: v.bakimyazi }); A.site.bakim = !!v.bakim; return v.bakim ? "Bakım modu açık." : "Bakım modu kapalı."; });
  },
  async guvenlik(yp) {
    if (!await hazir(yp)) return; const var_ = !!App.botAnahtar;
    yp.innerHTML = `<h2>Google bot doğrulaması</h2><p>Durum: <b class="${var_ ? "yes" : "hay"}">${var_ ? "Açık" : "Kapalı"}</b>. Kayıt formunda "Ben robot değilim" kutusu çıkar; sonucu sunucu Google'a sorar.</p>
    ${var_ ? "" : `<ol class="les"><li>1. <a href="https://www.google.com/recaptcha/admin/create" target="_blank" rel="noopener">Google reCAPTCHA sayfasını aç</a>.</li><li>2. Tür olarak <b>Test (v2)</b> ve <b>"Ben robot değilim" onay kutusu</b>nu seç.</li><li>3. Alan adına <b>${esc(location.hostname)}</b> yaz, gönder.</li><li>4. Çıkan iki anahtarı aşağıya yapıştır.</li></ol>`}
    <form id="yg"><label class="al" for="gs">Site anahtarı<input id="gs" name="g" required maxlength="60" autocomplete="off" spellcheck="false" autocapitalize="off" value="${esc(App.botAnahtar || "")}"></label><label class="al" for="gg">Gizli anahtar<input id="gg" name="s" type="password" required maxlength="60" autocomplete="off"><small>Yalnız sunucuda durur, hiçbir cihaza gönderilmez.</small></label><div class="row"><button class="pri">${var_ ? "Anahtarları değiştir" : "Doğrulamayı aç"}</button>${var_ ? '<button type="button" id="gk">Doğrulamayı kapat</button>' : ""}</div><div class="fb" aria-live="polite"></div></form>
    <h2>Açık korumalar</h2><ul class="les"><li>Her kayıt, sunucunun verdiği tek kullanımlık bir bulmacayı çözer.</li><li>Bir saatte en çok 60 yeni hesap açılabilir.</li><li>Yeni üye sen onaylamadan giremez.</li><li>Veri tabloları dışarıya kapalıdır; her istek yetkisine göre denetlenir.</li></ul>
    <h2>Hız ve önbellek</h2><p id="yh">Ölçülüyor…</p><div class="row"><button type="button" id="yo">Bu cihazın önbelleğini yenile</button></div>`;
    form($("#yg"), async v => { await rpc("bot", { g: v.g.trim(), s: v.s.trim() }); setTimeout(() => yp.isConnected && SEKME.guvenlik(yp), 1500); return "Doğrulama açıldı. Kayıt formunu gizli sekmede bir kez dene."; });
    if ($("#gk")) $("#gk").onclick = async e => { try { await rpc("bot", {}); SEKME.guvenlik(yp); } catch (x) { e.target.textContent = x.message; } };
    const n = performance.getEntriesByType("navigation")[0], e = await navigator.storage?.estimate?.().catch(() => null), h = $("#yh"); if (!h) return;
    h.innerHTML = `Bu açılış: <b>${n ? (n.domContentLoadedEventEnd / 1e3).toFixed(1).replace(".", ",") + " sn" : "-"}</b>. Cihazda kapladığı yer: <b>${e ? (e.usage / 1048576).toFixed(1).replace(".", ",") + " MB" : "-"}</b>. Çevrimdışı kopya: <b>${navigator.serviceWorker?.controller ? "hazır" : "yok"}</b>.`;
    $("#yo").onclick = async x => { x.target.disabled = true; x.target.textContent = "Yenileniyor…"; await onbellekSil(); location.reload(); };
  }
};

// ---- Kabuk: mavi çubuk, sol menü (telefonda soldan açılır), sayfa
const MENU = [
  ["Kurulumlar", "ayarla", [["ayarlar", "Genel ayarlar", "Duyuru ve yeni üye kaydı.", "gorunum"], ["karsilama", "Karşılama ve bakım", "Giriş ekranındaki yazı; uygulamayı geçici olarak kapatma.", "kilit"], ["guvenlik", "Güvenlik ve önbellek", "Google bot doğrulaması ve hız ayarları.", "kalkan"]]],
  ["İçerik ve duyurular", "yenik", [["#yayinla", "Bildirim yayınla", "Üyelerin ziline giden duyuru yaz.", "bayrak"], ["#duyurular", "Yayınlanan bildirimler", "Düzenle ya da sil.", "katman"], ["#istek", "Üye istekleri", "Üyelerin yazdığı istekleri oku ve cevapla.", "istek"]]],
  ["İletişim yolları", "sohbet", [["#iletisim", "Yönetime yazılanlar", "Üyelerin sana gönderdiği mesajlar.", "sohbet"], ["#sohbet-denetim", "Mesaj denetimi", "Şikâyet edilen mesajlar.", "ara"]]],
  ["Kullanıcılar", "kisi", [["uyeler", "Kullanıcıları listele", "Ara, düzenle, yeni üye ekle.", "rehber"], ["bekleyen", "Onay bekleyenler", "Yeni kayıtları incele.", "kisi"]]],
  ["Gruplar ve izinler", "rehber", [["gruplar", "Kullanıcı grupları", "Yeni grup aç, düzenle.", "rehber"], "İzinler", ["izinler", "Kullanıcı grubu izinleri", "Grup seç; Evet, Hayır ya da Asla.", "katman"], ["kisi", "Kullanıcı izinleri", "Tek bir üyeye özel izin.", "kisi"], ["oyunlar", "Oyun izinleri", "Hangi oyun kime açık.", "oyunlar"], ["analiz", "İzin analizi yap", "Bir üye neye, neden girebiliyor.", "ara"], "Yöneticiler", ["yetkili", "Yetki verilen üyeler", "Yönetici olmadan yetki alanlar.", "bayrak"], ["yonetici", "Yöneticiler", "Tam yetkililer.", "kilit"]]],
  ["Ziyaretçiler", "gunluk", [["#canli", "Şu anki ziyaretçiler", "Kim, hangi sayfaya bakıyor.", "cevrim"], ["#gunluk", "Günlük ziyaretçiler", "Tekil ziyaretçi, giriş yapan üyeler ve sayfalar.", "gunluk"]]],
  ["Sunucu durumu", "sunucu", [["sunucu", "Sunucu durumu", "Kaplanan ve boş alan, sürümler, dosyalar.", "sunucu"], ["supabase", "Supabase alanı", "Veritabanı ve dosyalar neyle dolu; seçerek temizle.", "katman"], ["temizlik", "Temizlik", "Artık kayıtları ve önbellek kalıntılarını sil, yer aç.", "temizlik"]]],
  ["İstatistikler", "ilerleme", [["istatistik", "Çalışma istatistikleri", "En çok çalışanlar ve son testler.", "ilerleme"]]],
  ["Kayıtlar", "tarih", [["girisler", "Giriş kayıtları", "Cihaz, IP ve konum.", "tarih"], ["islem", "Yönetici işlemleri", "Panelde yapılan değişiklikler.", "ayarla"]]]
];
const yer = k => k[0] === "#" ? k : "#panel-" + k, ogeler = m => m[2].filter(Array.isArray), bul = k => { const m = MENU.find(m => ogeler(m).some(o => o[0] === k)); return m && { grup: m, oge: ogeler(m).find(o => o[0] === k) }; };
const ok = `<svg class="sg ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
const YUV = { izin: "izinler", uyeizin: "kisi" }; // alt sayfa hangi menü ögesinin altında
let P = null; // sunucudaki izinler, ek gruplar, kayıtlar
const panelAl = async (i = "al", v) => P = await rpc(i, v, "emir_panel");
async function uyeler() { const u = await rpc("uyeler", {}, "emir"); await App.kisi.yukle(); return u; }
const kisiler = l => l.filter(x => x.durum === "etkin").sort((a, b) => a.ad.localeCompare(b.ad, "tr")), ROL = { ogrenci: "Öğrenci", ebeveyn: "Veli", ogretmen: "Öğretmen", yonetici: "Yönetici" };
const satirU = (x, h, alt, sag = "") => `<a class="usat" href="${h}">${App.kisi.avatar(x.id, x.ad)}<span>${App.kisi.isim(x.id, x.ad, x.rol)}<small>${alt}</small></span>${sag}</a>`;
const suz = (kutu, sec, l) => { kutu.oninput = () => { const q = duz(kutu.value); l().querySelectorAll(sec).forEach(e => { e.hidden = !!q && !duz(e.dataset.f || e.textContent).includes(q); }); }; };
const saat = z => new Date(z * 1e3).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

// Admin'in kendi çerçevesi: uygulamanın üst şeridi ve alt bölümü gizlenir, yerine mavi çubuk ve sol menü gelir (stil.css .yonet).
const kok = document.documentElement, IZ = "bilgin-yonet", renk_ = document.querySelector("meta[name=theme-color]"), eskiRenk = renk_?.content;
function cubukKur() {
  if ($("#acc")) return; const d = document.createElement("div"); d.id = "acw";
  d.innerHTML = `<div id="acc"><button type="button" id="acm" aria-label="Admin menüsü" aria-expanded="false" aria-controls="acn">${simge("menu")}</button><a href="#panel" aria-label="Admin ana sayfası">${simge("ana")}</a><b>Admin</b><a href="#panel-sunucu" aria-label="Sunucu durumu">${simge("sunucu")}</a><a href="#panel-uyeler" aria-label="Üye ara">${simge("ara")}</a><a href="#ana" class="acx" aria-label="Uygulamaya dön">${simge("cikis")}<span>Uygulama</span></a></div><nav id="acn" aria-label="Admin menüsü"><div class="acn-b"><b>Menü</b><button type="button" id="ack" aria-label="Menüyü kapat">✕</button></div>${MENU.map(m => `<details name="acn"><summary>${simge(m[1])}<span>${m[0]}</span>${ok}</summary><div>${m[2].map(o => Array.isArray(o) ? `<a href="${yer(o[0])}" data-o="${o[0]}">${o[1]}</a>` : `<b>${o}</b>`).join("")}</div></details>`).join("")}</nav><div id="acg"></div>`;
  app.before(d); const n = $("#acn"), ac = a => { n.classList.toggle("acik", a); $("#acg").classList.toggle("acik", a); $("#acm").setAttribute("aria-expanded", a); if (a) $("#ack").focus({ preventScroll: true }); };
  $("#acm").onclick = () => ac(!n.classList.contains("acik")); $("#ack").onclick = $("#acg").onclick = () => ac(false); n.onkeydown = e => { if (e.key === "Escape") { ac(false); $("#acm").focus(); } }; d.kapat = () => ac(false);
}
/** Her sayfa geçişinde çağrılır. Panelden açılan uygulama sayfaları (ziyaretçiler, istekler, üye) da panel çerçevesinde kalır. */
App.cerceve = h => {
  const ic = yon() && (/^panel(-|$)/.test(h) || kok.classList.contains("yonet") && (!!bul("#" + h) || /^uye-/.test(h)));
  kok.classList.toggle("yonet", ic); if (renk_) renk_.content = ic ? "#0f578a" : eskiRenk; try { ic ? sessionStorage.setItem(IZ, "#" + h) : sessionStorage.removeItem(IZ); } catch {}
  if (!ic) return $("#acw")?.remove(); cubukKur(); $("#acw").kapat();
  const k = h.match(/^panel-([a-z]+)/)?.[1], o = /^uye-/.test(h) ? "uyeler" : k ? YUV[k] || k : "#" + h, g = k === "bolum" ? MENU[+h.split("-")[2]] : bul(o)?.grup;
  document.querySelectorAll("#acn [data-o]").forEach(a => { a.dataset.o === o ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  document.querySelectorAll("#acn details").forEach((d, i) => { d.open = MENU[i] === g; });
};
function kabuk(k) {
  const b = bul(YUV[k] || k); App.cerceve(location.hash.slice(1) || "panel");
  app.innerHTML = `<div class="acp-i"><h1 class="konum-gizli">${b ? b.oge[1] : "Admin"}</h1><div id="yp"><p>Yükleniyor...</p></div></div>`; return $("#yp");
}

// ---- Sunucu durumu: Supabase (emir_sunucu) ve GitHub'ın herkese açık bilgileri
const GH = "https://api.github.com/repos/mexbeyn42/HCaN", SQL2 = "https://github.com/mexbeyn42/HCaN/raw/refs/heads/main/supabase/sunucu.sql", MB = 1048576;
const boy = b => b >= 1024 * MB ? (b / MB / 1024).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " GB" : b >= MB ? (b / MB).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " MB" : Math.ceil(b / 1024).toLocaleString("tr-TR") + " KB";
const blok = (ad, ic, ek = "") => `<section class="blk"><h2>${ad}${ek}</h2>${ic}</section>`, ds = (a, b) => `<div class="blk-s"><span>${a}</span><b>${b}</b></div>`;
const kur2 = `<div class="blk-i"><b>Bu bölüm için küçük bir kurulum gerekiyor.</b><br>1. <a href="${SQL2}" target="_blank" rel="noopener">Kurulum dosyasını aç</a>, tamamını kopyala.<br>2. <a href="${EDITOR}" target="_blank" rel="noopener">SQL Editor'ü aç</a>, yapıştır, <b>Run</b>'a bas.<br>3. Bu sayfayı yenile.</div>`;
const olcek = (ad, b, sinir, not, bag) => { const y = b / sinir * 100, h = y >= 90 ? "kot" : y >= 70 ? "dik" : ""; return `<div class="olc ${h}"><p><b>${ad}</b><span>${boy(b)} / ${boy(sinir)}</span></p><div class="olc-c" role="meter" aria-label="${ad}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${y.toFixed(1)}"><i style="width:${Math.min(100, Math.max(.6, y))}%"></i></div><small>%${y.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} dolu · ${boy(Math.max(0, sinir - b))} boş${h ? " · Yer azalıyor" : ""}${not ? " · " + not : ""} · <a href="${bag}" target="_blank" rel="noopener">Aç</a></small></div>`; };
/** GitHub saatte 60 sorguya izin verir; cevap 15 dakika saklanır. */
async function github() {
  const s = oku("bilgin-github"); if (s.z > Date.now() - 9e5) return s;
  const al_ = async y => { const r = await fetch(GH + y, { credentials: "omit", referrerPolicy: "no-referrer" }); if (!r.ok) throw new Error("GitHub " + r.status); return r.json(); };
  const [d, a] = await Promise.all([al_(""), al_("/git/trees/gh-pages?recursive=1")]), t = {}; let b = 0, n = 0;
  for (const x of a.tree) if (x.type === "blob") { const u = (x.path.match(/\.(\w+)$/) || [, "diğer"])[1].toLowerCase(), g = /^(png|jpg|webp|svg)$/.test(u) ? "Resimler" : u === "js" ? "Betikler (js)" : u === "apk" ? "Android uygulaması (apk)" : u === "woff2" ? "Yazı tipleri" : /^(html|css)$/.test(u) ? "Sayfa ve biçim (html, css)" : "Diğer"; t[g] = (t[g] || 0) + x.size; b += x.size; n++; }
  const o = { z: Date.now(), depo: d.size * 1024, son: d.pushed_at, site: b, n, tur: Object.entries(t).sort((x, y) => y[1] - x[1]) }; yaz("bilgin-github", JSON.stringify(o)); return o;
}
const sunucuAl = async () => { const t = performance.now(), j = await rpc("al", {}, "emir_sunucu"); j.ms = Math.round(performance.now() - t); return j; };
const olcekler = (j, g) => (j === undefined ? '<p class="blk-i">Veritabanı ölçülüyor…</p>' : !j ? "" : olcek("Veritabanı (Supabase)", +j.vt, 500 * MB, "", "https://supabase.com/dashboard/project/xuibvrqkqtcyhtlltbdy/database/tables") + olcek("Dosya deposu (Supabase)", +j.dosya.b, 1024 * MB, j.dosya.n + " dosya", "https://supabase.com/dashboard/project/xuibvrqkqtcyhtlltbdy/storage/buckets"))
  + (g === undefined ? '<p class="blk-i">GitHub ölçülüyor…</p>' : !g ? '<p class="blk-i">GitHub\'a şu an ulaşılamadı. Biraz sonra yeniden aç.</p>' : olcek("GitHub deposu", g.depo, 1024 * MB, "bütün sürümler", "https://github.com/mexbeyn42/HCaN") + olcek("Yayındaki site (GitHub Pages)", g.site, 1024 * MB, g.n + " dosya", "https://mexbeyn42.github.io/HCaN/"));
const OLAY = [["giris", "Üye girişleri", "#panel-girisler"], ["kayit", "Yeni kayıtlar", "#panel-uyeler"], ["islem", "Yönetici işlemleri", "#panel-islem"], ["mesaj", "Üyeler arası mesajlar", "#sohbet-denetim"], ["sikayet", "Şikâyet edilen mesajlar", "#sohbet-denetim"], ["istek", "Üye istekleri", "#istek"]];
const olaylar = j => blok("Günlüğe kaydedilen etkinlikler", `<table class="blk-t"><tr><th>Türü</th><th>Son gün</th><th>Hafta</th><th>Ay</th><th></th></tr>${OLAY.map(([k, a, h]) => `<tr><td>${a}</td>${j.olay[k].map(n => `<td>${(+n).toLocaleString("tr-TR")}</td>`).join("")}<td><a href="${h}">Görüntüle</a></td></tr>`).join("")}</table>`);
/** İki kaynağı ayrı ayrı bekler: biri gecikse de öteki hemen görünür. */
function olcum(yp, ciz) { let j, g, eksik; const c = () => { if (yp.isConnected) ciz(j, g, eksik); }; c(); return Promise.all([sunucuAl().then(x => { j = x; }, x => { j = null; eksik = /kurulmadı/.test(x.message) ? kur2 : `<p class="blk-i">${esc(x.message)}</p>`; }).then(c), github().then(x => { g = x; }, () => { g = null; }).then(c)]); }
const TABLO = { "public.goruntu": "Konu görüntülenmeleri", "public.goruntu_son": "Son açılan konular", "public.nerede": "Çevrim içi durumu", "public.sure": "Uygulamada geçen süre", "public.bulmaca": "Kayıt soruları", "public.begeni": "Beğeniler", "public.engel": "Engellenen üyeler", "public.izin": "İzinler", "public.push_abone": "Telefon bildirimi aboneleri", "public.ek_bilgi": "Kişisel bilgiler", "auth.identities": "Giriş yolları", "public.tekil": "Ziyaret kayıtları", "public.uye": "Üyeler", "public.ozel": "Üyeler arası mesajlar", "public.profil": "Profiller ve resimleri", "public.giris": "Giriş kayıtları", "public.sonuc": "Test sonuçları", "public.gun": "Çalışma süreleri", "public.haber": "Bildirimler", "public.istek": "İstekler", "public.mesaj": "Yönetime yazılanlar", "public.panel_kayit": "Yönetici işlemleri", "storage.objects": "Dosya listesi", "auth.users": "Giriş hesapları", "auth.sessions": "Açık oturumlar", "auth.refresh_tokens": "Oturum anahtarları", "auth.audit_log_entries": "Oturum günlüğü" };

// ---- İzin sayfası (grup, ek grup ya da tek üye)
const oyunAd = k => App.oyun.OYUN[k], BASLIK = () => [["Genel izinler", B.map(([k, ad, ac]) => [k, ad, ac])], ["Masa oyunları (tek tek)", oyunlar(true).map(k => ["oyun-" + k, `${oyunAd(k)[1]} ${oyunAd(k)[0]}`, oyunAd(k)[3]])], ["Tek başına oyunlar (tek tek)", oyunlar(false).map(k => ["oyun-" + k, `${oyunAd(k)[1]} ${oyunAd(k)[0]}`, oyunAd(k)[3]])], ["Yetkili izinleri", YETKI]];
const yetkiMi = k => YETKI.some(y => y[0] === k), HAL = [["evet", "Evet"], ["hayir", "Hayır"], ["asla", "Asla"]];
const temel = (kim, k) => /:/.test(kim) || yetkiMi(k) ? "hayir" : "evet"; // hiç ayarlanmamış iznin değeri
/** Üyenin bir iznini hesaplar: [sonuç, [[nereden, değer]]] */
function coz(u, k) {
  if (u.rol === "yonetici") return [true, [["Yönetici", "evet"]]];
  const l = [[ROL[u.rol] + " grubu", P.izin[u.rol]?.[k] || temel(u.rol, k)], ...P.grup.filter(g => g.uye.includes(u.id)).map(g => [g.ad + " (ek grup)", P.izin["ek:" + g.id]?.[k] || "hayir"]), ["Üyeye özel", P.izin["uye:" + u.id]?.[k] || "hayir"]];
  return [!l.some(x => x[1] === "asla") && l.some(x => x[1] === "evet"), l];
}
function izinS(yp, kim, ad, not) {
  const D = P.izin[kim] || {}, hizli = (g, a) => `<select data-hz="${g}" aria-label="${a}: hızlı ayar"><option value="">Hızlı ayar</option>${HAL.map(([h, x]) => `<option value="${h}">Hepsi: ${x}</option>`).join("")}</select>`;
  yp.innerHTML = `<div class="acu"><h2 class="acb">${ad}</h2>${not}<div class="acu-s">${hizli("", "Bütün izinler")}<input type="search" id="izf" placeholder="Filtrele…" aria-label="İzinlerde ara"></div></div>
  <details class="tip"><summary>Evet, Hayır, Asla ne demek?</summary><p><b>Evet</b> izni verir. <b>Hayır</b> vermez; başka bir grubu ya da üyeye özel izin <b>Evet</b> derse açılır. <b>Asla</b> kesin kapatır, başka hiçbir izin açamaz.</p></details>
  <form id="izk">${BASLIK().map(([b, l], i) => `<details class="izg"${i < 2 || i === 3 ? " open" : ""}><summary>${b}${ok}</summary><div class="iz-h">${hizli(i, b)}</div>${l.map(([k, a, m]) => { const d = D[k] || temel(kim, k); return `<fieldset class="iz" data-g="${i}"><legend class="gizli">${esc(a)}</legend><div class="iz-a"><b>${esc(a)}</b><small>${esc(m)}</small></div><div class="iz-d">${HAL.map(([h, x]) => `<label class="iz-${h}"><input type="radio" name="${k}" value="${h}"${d === h ? " checked" : ""}><i aria-hidden="true"></i>${x}</label>`).join("")}</div></fieldset>`; }).join("")}</details>`).join("")}
  <details class="izg" open><summary>Günlük sınırlar${ok}</summary>${SINIR.map(([k, a, m]) => { const v = D[k], s = v === undefined || v === -1; return `<fieldset class="iz izs"><legend class="gizli">${a}</legend><div class="iz-a"><b>${a}</b><small>${m}</small></div><div class="iz-d"><label><input type="radio" name="${k}" value="-1"${s ? " checked" : ""}><i aria-hidden="true"></i>${kim.startsWith("uye:") ? "Grubundaki gibi" : "Limitsiz"}</label><label class="iz-n"><input type="radio" name="${k}" value="n"${s ? "" : " checked"} aria-label="Sınır koy"><i aria-hidden="true"></i><input type="number" name="${k}-n" min="0" max="1440" value="${s ? 30 : v}" aria-label="${a}"><button type="button" data-ar="1" aria-label="Artır">+</button><button type="button" data-ar="-1" aria-label="Azalt">−</button></label></div></fieldset>`; }).join("")}</details>
  <div class="iz-k"><button class="pri">Kaydet</button><div class="fb" aria-live="polite"></div></div></form>`;
  const f = $("#izk"), degis = () => { const m = f.querySelector(".iz-k .fb"); m.className = "fb"; m.textContent = "Kaydedilmemiş değişiklik var."; };
  f.onchange = e => { if (e.target.matches("[data-hz]")) return; degis(); };
  yp.querySelectorAll("[data-hz]").forEach(s => s.onchange = () => { if (!s.value) return; f.querySelectorAll(s.dataset.hz === "" ? `[data-g]:not([data-g="3"]) input[value=${s.value}]` : `[data-g="${s.dataset.hz}"] input[value=${s.value}]`).forEach(x => { x.checked = true; }); s.value = ""; degis(); });
  f.onclick = e => { const b = e.target.closest("[data-ar]"); if (!b) return; const n = b.parentNode.querySelector("[type=number]"); n.value = Math.min(1440, Math.max(0, +n.value + +b.dataset.ar * 5)); b.parentNode.querySelector("[type=radio]").checked = true; degis(); };
  f.addEventListener("input", e => { if (e.target.type === "number") e.target.closest("label").querySelector("[type=radio]").checked = true; });
  suz($("#izf"), ".iz", () => f); $("#izf").addEventListener("input", () => { if ($("#izf").value) f.querySelectorAll("details").forEach(d => { d.open = true; }); });
  form(f, async v => {
    const l = {}; for (const [, g] of BASLIK()) for (const [k] of g) if (v[k] && v[k] !== temel(kim, k)) l[k] = v[k];
    for (const [k] of SINIR) if (v[k] === "n") l[k] = Math.min(1440, Math.max(0, Math.round(+v[k + "-n"]) || 0));
    await panelAl("izin-yaz", { kim, l }); return "Kaydedildi. Üyede en geç bir buçuk dakikada uygulanır.";
  });
}

// ---- Çizgi grafik: dokununca o günün sayıları
const gunAd = (g, u) => new Date(g + "T12:00").toLocaleDateString("tr-TR", u ? { day: "numeric", month: "long", weekday: "long" } : { day: "numeric", month: "short" });
function cizgi(el, baslik, L, S) {
  const W = Math.max(280, el.clientWidth - 24), H = 190, sol = 34, alt = 24, n = L.length, enc = Math.max(4, ...L.flatMap(x => S.map(s => +x[s[0]]))), ad = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4].find(a => enc / a <= 4) || enc / 4, ust = Math.ceil(enc / ad) * ad, X = i => sol + i * (W - sol - 10) / (n - 1), Y = v => 10 + (1 - v / ust) * (H - alt - 10);
  el.className = "grf"; el.innerHTML = `<h3>${baslik}</h3>${S.length > 1 ? `<p class="grf-l">${S.map(s => `<span><i style="background:var(${s[2]})"></i>${s[1]}</span>`).join("")}</p>` : ""}<div class="grf-c"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${baslik}, son ${n} gün" tabindex="0">${Array.from({ length: Math.round(ust / ad) + 1 }, (_, i) => `<path class="iz_" d="M${sol} ${Y(i * ad)}H${W - 10}"/><text x="${sol - 6}" y="${Y(i * ad) + 4}" text-anchor="end">${(i * ad).toLocaleString("tr-TR")}</text>`).join("")}${L.map((x, i) => (n - 1 - i) % 7 ? "" : `<text x="${X(i)}" y="${H - 6}" text-anchor="${i === n - 1 ? "end" : "middle"}">${gunAd(x.gun)}</text>`).join("")}${S.map(s => `<path d="M${L.map((x, i) => X(i).toFixed(1) + " " + Y(+x[s[0]]).toFixed(1)).join("L")}" fill="none" stroke="var(${s[2]})" stroke-width="2" stroke-linejoin="round"/>`).join("")}<g class="grf-i" hidden><path/>${S.map(s => `<circle r="4.5" fill="var(${s[2]})"/>`).join("")}</g></svg><div class="grf-t" hidden></div></div>
  <details><summary>Tablo olarak göster</summary><table><tr><th>Gün</th>${S.map(s => `<th>${s[1]}</th>`).join("")}</tr>${[...L].reverse().map(x => `<tr><td>${gunAd(x.gun)}</td>${S.map(s => `<td>${(+x[s[0]]).toLocaleString("tr-TR")}</td>`).join("")}</tr>`).join("")}</table></details>`;
  const v = el.querySelector("svg"), im = v.querySelector(".grf-i"), t = el.querySelector(".grf-t"); let son = n - 1;
  const goster = i => { son = i = Math.max(0, Math.min(n - 1, i)); im.removeAttribute("hidden"); im.firstChild.setAttribute("d", `M${X(i)} 10V${H - alt}`); im.querySelectorAll("circle").forEach((c, j) => { c.setAttribute("cx", X(i)); c.setAttribute("cy", Y(+L[i][S[j][0]])); }); t.hidden = false; t.innerHTML = `<small>${gunAd(L[i].gun, 1)}</small>${S.map(s => `<span><i style="background:var(${s[2]})"></i><b>${(+L[i][s[0]]).toLocaleString("tr-TR")}</b> ${s[1]}</span>`).join("")}`; t.style.left = Math.max(0, Math.min(W - t.offsetWidth, X(i) - t.offsetWidth / 2)) + "px"; }, gizle_ = () => { im.setAttribute("hidden", ""); t.hidden = true; };
  v.onpointermove = v.onpointerdown = e => { const r = v.getBoundingClientRect(); goster(Math.round(((e.clientX - r.left) / r.width * W - sol) / (W - sol - 10) * (n - 1))); }; v.onpointerleave = v.onblur = gizle_; v.onfocus = () => { if (v.matches(":focus-visible")) goster(son); }; v.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); goster(son + (e.key === "ArrowLeft" ? -1 : 1)); } };
}
const grafikler = (el, seri) => { el.innerHTML = "<div></div><div></div>"; cizgi(el.children[0], "Günlük tekil kişiler", seri, [["uye", "Giriş yapan üye", "--g1"], ["ziyaretci", "Ziyaretçi", "--g2"]]); cizgi(el.children[1], "Açılan sayfa", seri, [["hit", "Sayfa", "--g1"]]); };


// ---- Site özellikleri (ana sayfadaki liste): [simge, ad, kısa sayı, açıklama, izin adı, [[adres, yazı], ...]]
const OZELLIK = () => { const n = x => x.toLocaleString("tr-TR"), K = Object.values(KONU), O = Object.keys(App.oyun.OYUN); return [
  ["sozluk", "Dersler ve konular", n(K.length) + " konu", "Resimli anlatım, sesli okuma ve çalışma bölümü.", "", [["ana", "Derslere git"], ["panel-istatistik", "Çalışma istatistikleri"]]],
  ["deneme", "Testler ve deneme sınavları", n(K.reduce((a, k) => a + k.s.length, 0)) + " soru", "Konu testi, ders ve genel deneme; yanlışlar ayrıca saklanır.", "deneme", [["deneme", "Denemelere git"], ["panel-izinler", "Kimler görebilir"]]],
  ["oyunlar", "Oyunlar ve masa oyunları", O.length + " oyun", "Tek başına, robotlarla ya da üyelerle birlikte.", "", [["oyunlar", "Oyunlara git"], ["panel-oyunlar", "Oyun izinleri"]]],
  ["kitaplar", "Kitaplarım", "", "Okunan ve sesli dinlenen kitaplar.", "kitaplar", [["kitaplar", "Kitaplara git"], ["panel-izinler", "Kimler görebilir"]]],
  ["ara", "Sözlük", n(Object.values(SOZLUK_SAYI).reduce((a, x) => a + x, 0)) + " madde", "Türkçe, İngilizce, deyim ve terim sözlükleri.", "sozluk", [["sozluk", "Sözlüğe git"], ["panel-izinler", "Kimler görebilir"]]],
  ["harita", "Haritalar", "81 il", "Fiziki, siyasi ve coğrafi haritalar, illerin ilçeleri.", "harita", [["harita", "Haritalara git"], ["panel-izinler", "Kimler görebilir"]]],
  ["sor", "Sor Bilgin", "", "Soruya ders notlarından, sözlükten ve Vikipedi'den cevap.", "sor", [["sor", "Aç"], ["panel-izinler", "Kimler görebilir"]]],
  ["sohbet", "Üyeler arası mesajlar", "", "Yazı, resim ve PDF; engelleme ve şikâyet.", "sohbet", [["sohbet", "Mesajlara git"], ["sohbet-denetim", "Mesaj denetimi"]]],
  ["zil", "Bildirimler", "", "Zil kutusu, duyurular ve telefon bildirimi.", "", [["yayinla", "Bildirim yayınla"], ["duyurular", "Yayınlananlar"]]],
  ["rehber", "Üyeler ve gruplar", "", "Öğrenci, veli, öğretmen; ek gruplar ve izinler.", "rehber", [["panel-uyeler", "Üyeleri yönet"], ["panel-gruplar", "Grupları yönet"]]],
  ["yildiz", "Rozetler ve puanlar", "", "Çalıştıkça ve oynadıkça kazanılan rozetler.", "", [["profil", "Rozetlerini gör"]]],
  ["gunluk", "Ziyaretçi sayacı", "", "Tekil ziyaretçi, çevrim içi üyeler, arama robotları.", "", [["gunluk", "Günlük ziyaretçiler"], ["canli", "Şu an sitede"]]],
  ["istek", "İstek kutusu", "", "Üyeler istek yazar, sen cevaplarsın.", "istek", [["istek", "İstekleri aç"]]],
  ["palet", "Kişiselleştirme", "8 renk", "Renk, gece modu, yazı tipi, zemin; bütün cihazlarda aynı.", "", [["gorunum", "Ayarlara git"]]],
  ["kalkan", "Kayıt koruması", App.botAnahtar ? "Google açık" : "Google kapalı", "Bot bulmacası, yönetici onayı ve Google doğrulaması.", "", [["panel-guvenlik", "Güvenlik ayarları"], ["panel-bekleyen", "Onay bekleyenler"]]],
  ["pusula", "Android uygulaması ve çevrimdışı kullanım", "", "Telefona kurulur; internet yokken dersler açılır.", "", [["yukle", "Yükleme sayfası"]]]
]; };
const ozellikler = () => blok(`Site özellikleri`, `<div class="ozl">${OZELLIK().map(([s, ad, n, ac, iz, l]) => { const k = iz && P ? GRUP.filter(g => (P.izin[g[0]]?.[iz] || "evet") !== "evet").map(g => g[1]) : []; return `<div class="ozr"><i>${simge(s)}</i><div><b>${ad}</b>${n ? ` <em>${n}</em>` : ""}<p>${ac}</p>${k.length ? `<small class="hay">Kapalı: ${k.join(", ")}</small>` : ""}</div><details><summary aria-label="${ad}: seçenekler">${simge("ayarla")}${ok}</summary><div>${l.map(([h, a]) => `<a href="#${h}">${a}</a>`).join("")}</div></details></div>`; }).join("")}</div>`, `<small>${OZELLIK().length}</small>`);
document.addEventListener("click", e => { document.querySelectorAll(".ozr details[open]").forEach(d => { if (!d.contains(e.target) || e.target.closest(".ozr a")) d.open = false; }); });
/** Sunucu sağlığı: her satır iyi / orta / kötü; genel sonuç en kötü satırdır. */
function saglik(j, g, ek) {
  if (ek && j === null) return blok("Sunucu sağlığı", ek); if (j === undefined) return blok("Sunucu sağlığı", '<p class="blk-i">Ölçülüyor…</p>');
  const d = (x, o, k) => x >= k ? "kotu" : x >= o ? "orta" : "iyi", vt = j.vt / (500 * MB) * 100, bag = j.bagli / j.enbagli * 100, L = [[App.saglik(j.ms)[0], "Cevap süresi", j.ms + " ms"], [d(vt, 70, 90), "Veritabanı doluluğu", "%" + vt.toLocaleString("tr-TR", { maximumFractionDigits: 1 })], [d(bag, 70, 90), "Açık bağlantı", `${j.bagli} / ${j.enbagli}`]];
  if (g !== undefined) L.push(g ? [d(g.site / (1024 * MB) * 100, 70, 90), "Yayındaki site", boy(g.site)] : ["orta", "GitHub", "şu an ulaşılamadı"]);
  const s = L.some(x => x[0] === "kotu") ? "kotu" : L.some(x => x[0] === "orta") ? "orta" : "iyi";
  return blok("Sunucu sağlığı", `<div class="sgl" data-h="${s}">${simge("nabiz")}<b>${{ iyi: "Her şey yolunda", orta: "Göz atman gereken bir yer var", kotu: "Sorun var" }[s]}</b></div><div class="sgl-l">${L.map(([h, a, b]) => `<div data-h="${h}"><small>${a}</small><b>${b}</b><span>${{ iyi: "✓ İyi", orta: "! Dikkat", kotu: "✕ Kötü" }[h]}</span></div>`).join("")}</div><p class="blk-i"><a href="#panel-sunucu">Ayrıntılı rapor</a> · <a href="#panel-temizlik">Temizlik</a></p>`);
}
const kur3 = kur2.replace(SQL2, "https://github.com/mexbeyn42/HCaN/raw/refs/heads/main/supabase/alan.sql");
// Katmansız yazı kalmasın: Admin sayfalarındaki başlık ve altındakiler beyaz bir bölüme alınır.
function katman(k) {
  let b = null; for (const c of [...k.childNodes]) {
    if (c.nodeType === 8 || c.nodeType === 3 && !c.textContent.trim()) continue; const t = c.nodeType === 1 ? c : null;
    if (t?.matches(".blk,.kar,h1,.konum-gizli,[id^=ac],.sek,.iz-k,:has(>.blk)") || t && !t.childNodes.length) { if (t.matches(".blk,.kar,[id^=ac],.sek,:has(>.blk)")) b = null; continue; }
    if (t?.tagName === "H2" || !b) { b = document.createElement("section"); b.className = "blk ktm"; c.before(b); } b.append(c);
  }
}
new MutationObserver(() => { if (kok.classList.contains("yonet")) document.querySelectorAll("#yp,#app>.w:not(.uyes,:has(#yp))").forEach(katman); }).observe(app, { childList: true, subtree: true });

/** Artık kayıtlar: işaretlenen bölümler silinir. Sunucuda eski sürüm varsa (k yok) hepsi birlikte silinir. */
async function artikS(sil) {
  const e = $("#tms"); let j; try { j = await rpc(sil ? "sil" : "say", sil?.length ? { l: sil } : {}, "emir_temizlik"); if (sil) { const n = j.n; j = await rpc("say", {}, "emir_temizlik"); j.s = n; } } catch (x) { if (e?.isConnected) e.innerHTML = /kurulmadı/.test(x.message) ? kur3 : `<p class="blk-i">${esc(x.message)}</p>`; return; } if (!e?.isConnected) return;
  const sec = j.l.some(x => x.k), n_ = x => (+x).toLocaleString("tr-TR");
  e.innerHTML = (j.s != null ? `<p class="blk-ok">${j.s ? n_(j.s) + " artık kayıt silindi." : "Silinecek bir şey kalmamıştı."}</p>` : "") + j.l.map(x => sec ? `<label class="art"><input type="checkbox" value="${esc(x.k)}"${+x.n ? " checked" : " disabled"}><span>${esc(x.ad)}</span><b>${n_(x.n)}</b><small>${+x.n ? boy(+x.b) : "temiz"}</small></label>` : ds(esc(x.ad), n_(x.n))).join("") + '<p class="blk-i">Üyelere, mesajlara, test sonuçlarına ve ders ilerlemesine dokunulmaz. Açılan yer yeni kayıtlar için kullanılır; ölçülen boyut hemen küçülmeyebilir.</p><p class="blk-i"><button type="button" class="pri"></button></p>';
  const b = e.querySelector("button"), secili = () => [...e.querySelectorAll("input:checked")].map(x => x.value), yaz_ = () => { const s = secili(), t = sec ? j.l.reduce((a, x) => a + (s.includes(x.k) ? +x.n : 0), 0) : +j.n; b.disabled = !t; b.textContent = t ? n_(t) + " artık kaydı sil" : +j.n ? "Bir bölüm seç" : "Temiz, silinecek kayıt yok"; };
  yaz_(); e.onchange = yaz_; b.onclick = () => { const s = secili(); b.disabled = true; b.textContent = "Siliniyor…"; artikS(s); };
}

// ---- Sayfalar
const PP = () => App.panelParca;
Object.assign(SEKME, {
  async "" (yp) {
    yp.innerHTML = `<div id="acz"></div><div id="acs"></div>${blok("İstatistikler", '<div id="acy" class="grfl"><p class="blk-i">Yükleniyor…</p></div>')}<div class="kar">${MENU.map((m, i) => `<a href="${ogeler(m).length > 1 ? "#panel-bolum-" + i : yer(ogeler(m)[0][0])}">${simge(m[1])}<b>${m[0]}</b></a>`).join("")}</div><div id="aco">${ozellikler()}</div><div id="acd"></div>`;
    if (!P) panelAl().then(() => { if ($("#aco")) $("#aco").innerHTML = ozellikler(); }).catch(() => {});
    const kz = $("#acz"), yaz_ = (j, u) => { if (kz.isConnected) kz.innerHTML = `<div class="say">${[["Üye", u?.l.length], ["Çevrim içi", u?.l.filter(x => u.simdi - x.son < 150).length], ["Onay bekleyen", u?.l.filter(x => x.durum === "bekliyor").length], ["Bugün tekil", j && +j.seri[29].uye + +j.seri[29].ziyaretci]].map(([a, b]) => `<div><b>${b ?? "…"}</b>${a}</div>`).join("")}</div>`; };
    let J, U; yaz_(); uyeler().then(u => yaz_(J, U = u)).catch(() => {});
    olcum(yp, (j, g, ek) => { $("#acs").innerHTML = saglik(j, g, ek); $("#acd").innerHTML = blok("Alan kullanımı", olcekler(j, g) + '<p class="blk-i"><a href="#panel-supabase">Supabase ayrıntıları ve temizliği</a> · <a href="#panel-temizlik">Bütün temizlik</a></p>') + (j ? olaylar(j) : ""); });
    try { J = await rpc("gunluk", {}, "emir_ziyaret"); if (!yp.isConnected) return; yaz_(J, U); grafikler($("#acy"), J.seri); } catch (x) { if ($("#acy")) $("#acy").outerHTML = /kurulmadı/.test(x.message) ? kur : `<p class="tip">${esc(x.message)}</p>`; }
  },
  bolum(yp, a) { const m = MENU[+a] || MENU[0]; yp.innerHTML = `<div class="blk lst">${m[2].map(o => Array.isArray(o) ? `<a href="${yer(o[0])}">${simge(o[3])}<span><b>${o[1]}</b><small>${o[2]}</small></span></a>` : `<h2>${o}</h2>`).join("")}</div>`; },
  async sunucu(yp) {
    let bellek = null; navigator.storage?.estimate?.().then(e => { bellek = e.usage; }).catch(() => {});
    await olcum(yp, (j, g, ek) => { yp.innerHTML = blok("Alan kullanımı", (ek || "") + olcekler(j, g) + '<p class="blk-i">Sınırlar Supabase ve GitHub Pages\'in ücretsiz planına göredir. GitHub depo sınırı bir öneridir.</p><p class="blk-i"><a class="btn pri" href="#panel-supabase">Supabase ayrıntıları ve temizliği</a> <a class="btn" href="#panel-temizlik">Bütün temizlik</a></p>')
      + (j ? blok("Sunucu ortamı raporu", `<p class="blk-ok">Sunucu çalışıyor, cevap süresi ${j.ms} ms.</p>` + ds("Veritabanı sürümü:", "PostgreSQL " + esc(j.surum.split(" ")[0])) + ds("Son açılışı:", saat(j.baslama)) + ds("Açık bağlantı:", `${j.bagli} / ${j.enbagli}`) + ds("Veritabanı önbellek isabeti:", j.isabet == null ? "–" : "%" + (+j.isabet).toLocaleString("tr-TR")) + (g ? ds("Son yayın:", saat(Date.parse(g.son) / 1e3)) : "") + ds("Güvenli bağlantı (HTTPS):", location.protocol === "https:" ? "Evet" : "Hayır") + ds("Çevrimdışı önbellek:", navigator.serviceWorker?.controller ? "Açık" : "Kapalı") + (bellek != null ? ds("Bu cihazda kapladığı yer:", boy(bellek)) : "")) + olaylar(j)
        + blok("En çok yer kaplayan kayıtlar", (j.tablo || []).map(t => ds(TABLO[t.ad] || esc(t.ad), boy(+t.b))).join("")) : "") + (g ? blok("Sitedeki dosyalar", g.tur.map(([a, b]) => ds(a, boy(b))).join("")) : ""); });
  },
  /** Supabase: doluluk, hangi kayıt ne kadar yer kaplıyor, artık kayıtlar ve kullanılmayan dosyalar. */
  async supabase(yp) {
    const PRJ = "https://supabase.com/dashboard/project/xuibvrqkqtcyhtlltbdy", n_ = x => (+x).toLocaleString("tr-TR");
    yp.innerHTML = `<div id="sba">${blok("Doluluk", '<p class="blk-i">Ölçülüyor…</p>')}</div>` + blok("Artık kayıtları temizle", '<div id="tms"><p class="blk-i">Sayılıyor…</p></div>') + '<div id="sbd"></div><div id="sbt"></div>' + blok("Supabase'de aç", `<p class="blk-i"><a href="${PRJ}/database/tables" target="_blank" rel="noopener">Tablolar</a> · <a href="${PRJ}/storage/buckets" target="_blank" rel="noopener">Dosyalar</a> · <a href="${EDITOR}" target="_blank" rel="noopener">SQL Editor</a> · <a href="https://supabase.com/dashboard/org/_/usage" target="_blank" rel="noopener">Kullanım ve sınırlar</a></p>`);
    artikS();
    const ciz = async not => {
      let j, ek = ""; try { j = await rpc("al", {}, "emir_alan"); } catch (x) { ek = /kurulmadı/.test(x.message) ? kur3 : `<p class="blk-i">${esc(x.message)}</p>`; j = await sunucuAl().catch(() => null); } if (!yp.isConnected) return;
      const T = j?.tablo || [], top = T.reduce((a, t) => a + +t.b, 0), sat = t => `<tr><td>${TABLO[t.ad] || esc(t.ad)}</td><td>${t.n == null ? "–" : n_(t.n)}</td><td>${boy(+t.b)}</td></tr>`, tab = l => `<table class="blk-t sbt"><tr><th>Kayıt</th><th>Satır</th><th>Boyut</th></tr>${l.map(sat).join("")}</table>`;
      $("#sba").innerHTML = blok("Doluluk", ek + (j ? olcek("Veritabanı", +j.vt, 500 * MB, "", PRJ + "/database/tables") + olcek("Dosya deposu", +j.dosya.b, 1024 * MB, n_(j.dosya.n) + " dosya", PRJ + "/storage/buckets") + (j.bos ? ds("Uygulamanın kayıtları:", boy(T.filter(t => t.ad.startsWith("public.")).reduce((a, t) => a + +t.b, 0))) + ds("Üyelik ve oturum sistemi:", boy(T.filter(t => t.ad.startsWith("auth.")).reduce((a, t) => a + +t.b, 0))) + ds("Supabase'in kendi dosyaları:", boy(Math.max(0, j.vt - top))) : "") + '<p class="blk-i">Sınırlar ücretsiz plana göredir. Supabase\'in kendi dosyaları silinemez; boş bir projede de yer kaplar.</p>' : ""));
      if (!j) return;
      $("#sbt").innerHTML = blok("Hangi kayıt ne kadar yer kaplıyor?", tab(T.slice(0, 10)) + (T.length > 10 ? `<details class="sbm"><summary>Kalan ${T.length - 10} kaydı göster${ok}</summary>${tab(T.slice(10))}</details>` : "") + (j.bos ? '<p class="blk-i">Satır sayıları yaklaşıktır.</p>' : ""));
      if (j.bos) { const n = +j.bos.n;
        $("#sbd").innerHTML = blok("Kullanılmayan dosyalar", (not ? `<p class="blk-ok">${not}</p>` : "") + ds("Mesajı silinmiş dosya:", n_(n)) + ds("Kapladığı yer:", boy(+j.bos.b)) + `<p class="blk-i">Mesajlarda duran resim ve PDF'lere dokunulmaz.</p><p class="blk-i"><button type="button" class="pri"${n ? "" : " disabled"}>${n ? n_(n) + " dosyayı sil" : "Temiz, silinecek dosya yok"}</button></p>`);
        $("#sbd button").onclick = async x => { const b = x.target; b.disabled = true; b.textContent = "Siliniyor…"; let s = 0; try { for (let i = 0; i < 20; i++) { const y = await rpc("yetim", {}, "emir_sohbet"); if (!y.l?.length) break; const { data, error } = await SB.storage.from("ek").remove(y.l); if (error) throw error; if (!data?.length) break; s += data.length; } ciz(s ? n_(s) + " dosya silindi." : "Dosyalar silinemedi, biraz sonra yeniden dene."); } catch (h) { b.disabled = false; b.textContent = "Silinemedi, yeniden dene"; } };
      }
    };
    await ciz();
  },
  /** Sunucudaki artık kayıtlar, bu cihazdaki önbellek ve GitHub'daki eski yayınlar. */
  async temizlik(yp) {
    yp.innerHTML = blok("Supabase'deki artık kayıtlar", '<div id="tms"><p class="blk-i">Sayılıyor…</p></div><p class="blk-i"><a href="#panel-supabase">Supabase ayrıntıları ve dosyalar</a></p>') + blok("Bu cihazdaki önbellek", '<div id="tmc"><p class="blk-i">Ölçülüyor…</p></div>') + blok("GitHub", '<div id="tmg"><p class="blk-i">Bakılıyor…</p></div>');
    const est = await navigator.storage?.estimate?.().catch(() => null); if (!yp.isConnected) return;
    $("#tmc").innerHTML = ds("Kapladığı yer:", est ? boy(est.usage) : "–") + '<p class="blk-i">Eski sayfa kopyaları silinir, uygulama en yeni hâliyle yeniden iner. Oturumun, ilerlemen ve ayarların kalır.</p><p class="blk-i"><button type="button" class="pri">Önbelleği temizle ve yenile</button></p>';
    $("#tmc button").onclick = async x => { x.target.disabled = true; x.target.textContent = "Temizleniyor…"; await onbellekSil(); location.reload(); };
    artikS();
    let n = null; try { const r = await fetch(GH + "/commits?sha=gh-pages&per_page=1", { credentials: "omit", referrerPolicy: "no-referrer" }); if (r.ok) n = +(r.headers.get("link")?.match(/page=(\d+)>; rel="last"/)?.[1] || 1); } catch {}
    if ($("#tmg")) $("#tmg").innerHTML = ds("Saklanan eski yayın:", n == null ? "şu an sayılamadı" : (n - 1).toLocaleString("tr-TR")) + `<p class="blk-i">Eski yayınlar, derleme artıkları ve GitHub önbelleği silinir. Yayındaki site ve kaynak kod değişmez.</p><p class="blk-i">GitHub, silme iznini yalnız hesabının sahibine verir. Açılan sayfada <b>Run workflow</b> düğmesine, sonra yeşil <b>Run workflow</b> düğmesine dokun.</p><p class="blk-i"><a class="btn pri" href="https://github.com/mexbeyn42/HCaN/actions/workflows/temizlik.yml" target="_blank" rel="noopener">GitHub'ı temizle</a></p>`;
  },
  async ayarlar(yp) { const u = await uyeler(); if (yp.isConnected) PP().ayar(yp, u); },
  async istatistik(yp) { const u = await uyeler(); if (yp.isConnected) PP().ist(yp, u); },
  async uyeler(yp) { const u = await uyeler(); let ip = {}; if (/^[0-9a-f]*[.:][0-9a-f.:]*$/i.test(PP().ara())) try { for (const x of (await rpc("son", {}, "emir_giris")).l) ip[x.uye] = x.ip; } catch {} if (yp.isConnected) PP().uye(yp, u, ip); },
  async bekleyen(yp) { const u = await uyeler(), l = u.l.filter(x => x.durum === "bekliyor"); if (yp.isConnected) yp.innerHTML = l.length ? `<div class="ulist">${l.map(x => satirU(x, "#uye-" + x.id, `${ROL[x.rol]} · ${esc(x.kad)}`, "<em>İncele</em>")).join("")}</div>` : `<p>Onay bekleyen üye yok.</p>`; },
  async gruplar(yp) {
    await panelAl(); const u = await uyeler(); if (!yp.isConnected) return;
    const say = r => u.l.filter(x => x.rol === r).length, sat = (renk, ad, alt, kim, id) => `<div class="grp"><i style="background:${renk}"></i><span><b>${ad}</b><small>${alt}</small></span>${kim ? `<a class="btn" href="#panel-izin-${kim}">İzinler</a>` : ""}${id ? `<button type="button" data-dz="${id}">Düzenle</button>` : ""}</div>`;
    yp.innerHTML = `<h2>Üyelik türleri</h2><p>Her üye bunlardan birindedir.</p><div class="ulist">${sat("#8b0000", "Yönetici", `${say("yonetici")} üye · her yere girebilir`)}${sat("#1f73b7", "Öğrenci", say("ogrenci") + " üye", "ogrenci")}${sat("#1f7a4d", "Veli", say("ebeveyn") + " üye", "ebeveyn")}${sat("#7b4fb5", "Öğretmen", say("ogretmen") + " üye", "ogretmen")}</div>
    <h2>Ek gruplar</h2><p>Bir üyeye üyelik türünün yanında ek yetki vermek için grup aç (örneğin "Sınıf başkanı").</p><div class="ulist">${P.grup.map(g => sat(esc(g.renk), esc(g.ad), g.uye.length + " üye", "ek-" + g.id, g.id)).join("") || '<p style="padding:0 12px">Henüz ek grup yok.</p>'}</div><div class="row"><button type="button" class="pri" data-dz="0">+ Yeni grup</button></div><div id="gdz"></div>`;
    yp.querySelectorAll("[data-dz]").forEach(b => b.onclick = () => {
      const g = P.grup.find(g => g.id === +b.dataset.dz) || { ad: "", renk: "#1f73b7", uye: [] }, k = $("#gdz");
      k.innerHTML = `<h2>${g.id ? esc(g.ad) : "Yeni grup"}</h2><form><label class="al" for="gad">Grubun adı<input id="gad" name="ad" required maxlength="40" value="${esc(g.ad)}"></label><label class="al" for="grk">Rengi<input id="grk" name="renk" type="color" value="${esc(g.renk)}"></label><div class="row"><button class="pri">Kaydet</button>${g.id ? '<button type="button" class="teh" id="gsl">Grubu sil</button>' : ""}</div><div class="fb" aria-live="polite"></div></form>${g.id ? "<p>Üye eklemek için üyenin sayfasındaki <b>İzinler ve gruplar</b> bölümünü kullan.</p>" : ""}`;
      form(k.querySelector("form"), async v => { await panelAl("grup-yaz", { ...v, id: g.id || "" }); SEKME.gruplar(yp); }); if ($("#gsl")) $("#gsl").onclick = async e => { if (!e.target.dataset.e) { e.target.dataset.e = 1; e.target.textContent = "Silmek için yine bas"; return; } try { await panelAl("grup-sil", { id: g.id }); SEKME.gruplar(yp); } catch (x) { e.target.textContent = x.message; } };
      k.scrollIntoView({ block: "center" });
    });
  },
  async izinler(yp) {
    await panelAl(); if (!yp.isConnected) return; const s = (h, ad, m) => `<a class="usat gl" href="${h}"><span><b>${ad}</b><small>${m}</small></span><em>Aç</em></a>`, deg = k => Object.keys(P.izin[k] || {}).length, ds = k => deg(k) ? deg(k) + " özel ayar" : "Hazır ayarlar";
    yp.innerHTML = `<div class="acu-s"><input type="search" id="grf_" placeholder="Filtrele…" aria-label="Gruplarda ara"></div><div class="ulist">${GRUP.map(([k, a]) => s("#panel-izin-" + k, a, ds(k))).join("")}${P.grup.map(g => s("#panel-izin-ek-" + g.id, esc(g.ad), `Ek grup · ${g.uye.length} üye · ${ds("ek:" + g.id)}`)).join("")}</div><p>Yöneticiye her yer açıktır, bu yüzden listede yoktur. <a href="#panel-gruplar">Yeni grup aç</a></p>`; suz($("#grf_"), ".gl", () => yp);
  },
  async izin(yp, a) { await panelAl(); if (!yp.isConnected) return; const e = a.match(/^ek-(\d+)$/), g = e && P.grup.find(g => g.id === +e[1]), r = GRUP.find(x => x[0] === a); if (!g && !r) return SEKME.izinler(yp); izinS(yp, g ? "ek:" + g.id : a, g ? esc(g.ad) : r[1], g ? "<p>Ek grup: buradaki <b>Evet</b>, üyenin kendi grubundaki Hayır'ı açar.</p>" : ""); },
  async kisi(yp) { await panelAl(); const u = await uyeler(); if (!yp.isConnected) return; yp.innerHTML = `<div class="acu-s"><input type="search" id="kif" placeholder="Üye ara…" aria-label="Üye ara"></div><div class="ulist">${kisiler(u.l).filter(x => x.rol !== "yonetici").map(x => satirU(x, "#panel-uyeizin-" + x.id, `${ROL[x.rol]} · ${P.izin["uye:" + x.id] ? Object.keys(P.izin["uye:" + x.id]).length + " özel izin" : "Grubunun izinleri"}`, "<em>İzinler</em>")).join("") || "<p>Üye yok.</p>"}</div>`; suz($("#kif"), ".usat", () => yp); },
  async uyeizin(yp, id) { await panelAl(); const x = (await uyeler()).l.find(x => x.id === id && x.rol !== "yonetici"); if (!yp.isConnected) return; if (!x) return SEKME.kisi(yp); izinS(yp, "uye:" + id, App.kisi.isim(x.id, x.ad, x.rol), `<p>Yalnız bu üyeye özel. <b>Hayır</b>: grubundaki izin geçerli kalır. Kapatmak için <b>Asla</b>, açmak için <b>Evet</b> seç. <a href="#panel-analiz-${id}">Sonucu gör</a></p>`); },
  async oyunlar(yp) {
    await panelAl(); if (!yp.isConnected) return; const L = [["masa", "Bütün masa oyunları"], ...oyunlar(true).map(k => ["oyun-" + k, oyunAd(k)[1] + " " + oyunAd(k)[0]]), ["oyun", "Bütün tek başına oyunlar"], ...oyunlar(false).map(k => ["oyun-" + k, oyunAd(k)[1] + " " + oyunAd(k)[0]])], ac = (g, k) => (P.izin[g]?.[k] || "evet") === "evet";
    yp.innerHTML = `<p>Yeşil: o gruba açık. "Bütün…" satırı kapalıysa altındaki oyunların hepsi kapalıdır.</p><form id="oyf"><div class="yet" role="table" aria-label="Oyun izinleri"><div class="yet-b" role="row"><span role="columnheader">Oyun</span>${GRUP.map(g => `<span role="columnheader">${g[1]}</span>`).join("")}</div>${L.map(([k, a]) => `<div role="row"${/-/.test(k) ? "" : ' class="yet-g"'}><span role="cell"><span><b>${esc(a)}</b></span></span>${GRUP.map(([g, r]) => `<span role="cell">${dg(g + "|" + k, ac(g, k), `${esc(a)}, ${r}`)}</span>`).join("")}</div>`).join("")}</div><div class="iz-k"><button class="pri">Kaydet</button><div class="fb" aria-live="polite"></div></div></form>`;
    form($("#oyf"), async v => { for (const [g] of GRUP) { const l = { ...P.izin[g] }; let d = false; for (const [k] of L) if (!!v[g + "|" + k] !== ac(g, k)) { d = true; if (v[g + "|" + k]) delete l[k]; else l[k] = "hayir"; } if (d) await panelAl("izin-yaz", { kim: g, l }); } return "Kaydedildi."; });
  },
  async analiz(yp, id) {
    await panelAl(); const L = kisiler((await uyeler()).l); if (!yp.isConnected) return;
    yp.innerHTML = `<label class="al" for="ank">Üye seç<select id="ank"><option value="">Seç</option>${L.map(x => `<option value="${x.id}"${x.id === id ? " selected" : ""}>${esc(x.ad)} (${ROL[x.rol]})</option>`).join("")}</select></label><div id="ans"></div>`;
    const ciz = () => { const u = L.find(x => x.id === $("#ank").value); $("#ans").innerHTML = !u ? "<p>Üyeyi seçince hangi iznin nereden geldiği listelenir.</p>" : BASLIK().map(([b, l], i) => `<details class="izg"${i ? "" : " open"}><summary>${b}${ok}</summary>${l.map(([k, a]) => { const [s, n] = coz(u, k); return `<div class="iz"><div class="iz-a"><b>${esc(a)}</b></div><div class="iz-d"><b class="${s ? "yes" : "hay"}">${s ? "✓ Açık" : "✕ Kapalı"}</b><small>${n.map(([x, d]) => `${esc(x)}: ${HAL.find(h => h[0] === d)[1]}`).join(" · ")}</small></div></div>`; }).join("")}</details>`).join(""); };
    $("#ank").onchange = ciz; ciz();
  },
  async yetkili(yp) { await panelAl(); const L = kisiler((await uyeler()).l).filter(x => x.rol !== "yonetici").map(x => [x, YETKI.filter(y => coz(x, y[0])[0])]).filter(x => x[1].length); if (yp.isConnected) yp.innerHTML = (L.length ? `<div class="ulist">${L.map(([x, y]) => satirU(x, "#panel-uyeizin-" + x.id, y.map(y => y[1].replace(/ görebilir mi\?| yayınlayabilir mi\?| görüp cevaplayabilir mi\?/, "")).join(" · "), "<em>Düzenle</em>")).join("")}</div>` : "<p>Henüz yetki verilen üye yok.</p>") + `<p>Yetki vermek için <a href="#panel-kisi">Kullanıcı izinleri</a>nden üyeyi seç, <b>Yetkili izinleri</b>nden Evet de. Birden çok kişiye vermek için <a href="#panel-gruplar">ek grup aç</a>.</p>`; },
  async yonetici(yp) { const L = kisiler((await uyeler()).l).filter(x => x.rol === "yonetici"); if (yp.isConnected) yp.innerHTML = `<div class="ulist">${L.map(x => satirU(x, "#uye-" + x.id, x.sahip ? "Kurucu · tam yetkili" : "Yönetici", "<em>Aç</em>")).join("")}</div><p>Bir üyeyi yönetici yapmak için sayfasını açıp <b>Üyelik türü</b>nü değiştir. Bunu yalnız kurucu yapabilir.</p>`; },
  async girisler(yp) { const [j, u] = [await rpc("son", {}, "emir_giris"), await uyeler()], M = Object.fromEntries(u.l.map(x => [x.id, x])), C = { android: "Android", ios: "iPhone / iPad", windows: "Windows", mac: "Mac", linux: "Linux" }; if (!yp.isConnected) return; yp.innerHTML = `<div class="acu-s"><input type="search" id="gif" placeholder="Ad, IP, şehir…" aria-label="Kayıtlarda ara"></div><div class="ulist">${j.l.filter(x => M[x.uye]).sort((a, b) => b.zaman - a.zaman).map(x => satirU(M[x.uye], "#uye-" + x.uye, `${saat(x.zaman)} · ${C[x.cihaz] || "Web"} · ${esc(x.il || "konum yok")}`, `<small class="ipa">${esc(x.ip)}</small>`)).join("") || "<p>Kayıt yok.</p>"}</div><p>Her üyenin son girişi. Geçmişi için üyeye dokun.</p>`; suz($("#gif"), ".usat", () => yp); },
  async islem(yp) { await panelAl(); if (yp.isConnected) yp.innerHTML = `<div class="ulist">${P.kayit.map(x => `<div class="usat"><span><b>${esc(x.ne)}</b><small>${esc(x.ad)} · ${saat(x.zaman)}</small></span></div>`).join("") || '<p style="padding:0 12px">Henüz işlem yok.</p>'}</div>`; }
});
async function panelS(h) {
  if (!yon()) return location.replace("#ana"); const m = h.match(/^panel(?:-([a-z]+)(?:-(.+))?)?$/), k = m?.[1] || "", s = Object.hasOwn(SEKME, k) ? k : "", yp = kabuk(s, m?.[2]);
  try { await SEKME[s](yp, m?.[2] || ""); } catch (x) { if (yp.isConnected) yp.innerHTML = /kurulmadı/.test(x.message) ? kur : `<p class="tip">${esc(x.message)}</p>`; }
}
Object.assign(App.sayfa, { panel: () => panelS("panel") });
const kapi = App.kapi; App.kapi = h => { if (kapi(h)) return true; if (App.uye && /^panel-/.test(h)) { panelS(h); return true; } return false; };
(App.konumEk ||= []).push(h => { if (!/^panel-/.test(h)) return null; const k = h.split("-")[1]; if (k === "bolum") return { yol: [["panel", "Admin"]], ad: (MENU[+h.split("-")[2]] || MENU[0])[0], alt: "", renk: "#0f578a" }; const b = bul(YUV[k] || k); if (!b) return null; const alt = YUV[k] && $("#yp .acb")?.textContent; return { yol: [["panel", "Admin"], ...(alt ? [["panel-" + YUV[k], b.oge[1]]] : [])], ad: alt || b.oge[1], alt: alt ? "" : b.oge[2], renk: "#0f578a" }; });

App.yonetim = {
  grafikler, kur, rpc,
  /** Panelden eklenen üye, yönetici eklediği için Google kutusuna takılmaz. */
  botGec: async b => { if (b.bk && !al.yok) await rpc("bot-gec", { k: b.bk }).catch(() => {}); return b; },
  /** Üye sayfasındaki "İzinler ve gruplar" bölümü */
  async uye(el, u) {
    if (u.rol === "yonetici") { el.innerHTML = "<p>Yöneticiye her yer açıktır.</p>"; return; } try { await panelAl(); } catch (x) { el.innerHTML = /kurulmadı/.test(x.message) ? kur : `<p class="tip">${esc(x.message)}</p>`; return; } if (!el.isConnected) return;
    const K = BASLIK().slice(0, 3).flatMap(b => b[1]).filter(([k]) => !coz(u, k)[0]).map(x => x[1]), Y = YETKI.filter(y => coz(u, y[0])[0]);
    el.innerHTML = `<p><b>Kapalı yerler:</b> ${K.map(esc).join(", ") || "yok"}</p>${Y.length ? `<p><b>Yetkileri:</b> ${Y.map(y => y[2]).join(", ")}</p>` : ""}<div class="row"><a class="btn pri" href="#panel-uyeizin-${esc(u.id)}">İzinlerini düzenle</a><a class="btn" href="#panel-analiz-${esc(u.id)}">İzin analizi</a></div>${P.grup.length ? `<form><h3>Ek grupları</h3>${P.grup.map(g => `<label class="ac-s">${dg("g" + g.id, g.uye.includes(u.id), esc(g.ad))}<b>${esc(g.ad)}</b></label>`).join("")}<button class="pri">Grupları kaydet</button><div class="fb" aria-live="polite"></div></form>` : `<p>Ek grup yok. <a href="#panel-gruplar">Grup aç</a></p>`}`;
    const f = el.querySelector("form"); if (f) form(f, async v => { await panelAl("uye-grup", { id: u.id, l: P.grup.filter(g => v["g" + g.id]).map(g => g.id) }); return "Kaydedildi."; });
  }
};
}
