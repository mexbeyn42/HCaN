// Giriş, kayıt, hesap ve üye takibi. Veriler Supabase'de durur (supabase/kurulum.sql); bağlantı ayar.js içindedir.
{
const { $, app, esc } = App;
// E-postadaki bağlantıdan gelindiyse türünü, istemci adres çubuğunu temizlemeden önce oku.
const GELEN = new URLSearchParams(location.hash.slice(1)), GERI = location.origin + location.pathname;
const SB = AYAR.url && AYAR.anahtar && window.supabase ? window.supabase.createClient(AYAR.url, AYAR.anahtar) : null;
// ayar.js boşken uygulama üyeliksiz açılır; bilgiler girilince giriş zorunlu olur.
const ACIK = !AYAR.url || !AYAR.anahtar;
const KOK = new URL("../", $("#ust img").src).href;
const ROL = { ogrenci: "Öğrenci", ebeveyn: "Ebeveyn", ogretmen: "Öğretmen", yonetici: "Yönetici" }, DRM = { dogrulama: "E-posta doğrulanmadı", etkin: "Etkin", bekliyor: "Onay bekliyor", askida: "Askıda" };
const ayarla = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }, al = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
class Hata extends Error {}
const AG = () => Object.assign(new Hata("İnternet bağlantısı yok. Bağlanınca yeniden dene."), { ag: 1 });
async function api(i, v) {
  const { data, error, status } = await SB.rpc("emir", { i, v: v || {} });
  if (!error) return data;
  if (!status) throw AG();
  const e = new Hata(/^(P0001|PT4)/.test(error.code) ? error.message : "Sunucuda bir sorun oldu. Biraz sonra yeniden dene."); e.kod = error.code === "PT401" ? 401 : error.code === "P0001" ? 400 : status; if (e.kod >= 500) e.ag = 1; throw e;
}
// Supabase hata kodlarının Türkçesi
const TR = { email_address_not_authorized: "Doğrulama e-postası şu an gönderilemiyor. Yöneticiye haber ver.", invalid_credentials: "E-posta adresi ya da şifre yanlış.", email_not_confirmed: "Önce e-posta adresini doğrula. Gelen kutuna bak.", user_already_exists: "Bu e-posta adresi zaten kayıtlı.", weak_password: "Şifre çok zayıf. Daha uzun bir şifre seç.", over_email_send_rate_limit: "Kısa sürede çok e-posta istendi. Biraz sonra yeniden dene.", over_request_rate_limit: "Çok fazla deneme yapıldı. Biraz sonra yeniden dene.", same_password: "Yeni şifre eskisinden farklı olmalı.", email_address_invalid: "Geçerli bir e-posta adresi yaz." };
async function yetki(islem) {
  const { data, error } = await islem;
  if (!error) return data;
  if (!error.status) throw AG();
  const e = new Hata(/database error saving|^emir: /i.test(error.message) ? "Kayıt güvenlik denetiminden geçemedi. Sayfayı yenileyip bir dakika sonra yeniden dene." : TR[error.code] || "İşlem yapılamadı: " + error.message); e.dogrula = error.code === "email_not_confirmed"; throw e;
}
const cikisYap = () => SB.auth.signOut({ scope: "local" }).catch(() => {});
/** Oturum açık; üyelik onaylı değilse kapatır ve nedenini söyler. */
async function uyeAl() {
  const j = await api("ben"); if (j.uye.durum === "etkin") return j;
  await cikisYap(); throw new Hata(j.uye.durum === "askida" ? "Bu hesap askıya alınmış. Yöneticiyle görüş." : "Üyeliğin yönetici onayı bekliyor. Onaylanınca sana e-posta göndereceğiz.");
}
// Onay bildirimi: onaylanan üyeye giriş bağlantılı e-posta gider (metni Supabase'deki "Magic Link" şablonunda).
const onayPostasi = async email => !(await SB.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: GERI } })).error;
// Bağlantıdan gelen mesaj ve şifre yenileme ekranı, sonradan gelen sayfa değişiminde kaybolmasın.
let yenileme = false, bildirim = null;
let acik = true, sayan = 0;
const dkYaz = sn => { const d = Math.floor((+sn || 0) / 60); return d < 60 ? d + " dk" : Math.floor(d / 60) + " sa " + d % 60 + " dk"; };
const yz = (d, n) => +n ? "%" + Math.round(d / n * 100) : "-";
const zaman = s => { const f = Date.now() / 1e3 - s; return !+s ? "hiç girmedi" : f < 150 ? "şimdi" : f < 3600 ? Math.floor(f / 60) + " dk önce" : f < 86400 ? Math.floor(f / 3600) + " saat önce" : new Date(s * 1e3).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }); };

// ---- Oturum
function menuCiz() {
  const u = App.uye; $("#ust").hidden = !u && !ACIK;
  if (ACIK) return App.menu([["oyunlar", "Oyunlar"], ["deneme", "Deneme"], ["yanlislar", "Yanlışlarım"], ["ilerleme", "İlerlemem"], ["sozluk", "Sözlük"], ["gorunum", "Ayarlar"]]);
  if (!u) return App.menu([]);
  const y = u.rol === "yonetici";
  App.menu([["ana", "Ana sayfa"], ["Dersler", "sozluk", DERS.map(d => [d.id, d.ad])], ["oyunlar", "Oyunlar"],
    ["Testler", "deneme", [["deneme", "Deneme sınavları"], ["yanlislar", "Yanlışlarım"], ["ilerleme", "İlerlemem"]]],
    ["Kitaplık", "kitaplar", [["kitaplar", "Kitaplarım"], ["sozluk", "Sözlük"], ["harita", "Haritalar"], ["tarih", "Tarihte bugün"], ["sor", "Sor Bilgin"]]],
    ["Üyeler", "rehber", [["rehber", "Üye listesi"], ["sohbet", "Mesajlar"], ["canli", "Şu an sitede"], ...(App.izin?.("ziyaret_gor") ? [["gunluk", "Günlük ziyaretçiler"]] : []), ...(y || u.rol === "ogrenci" ? [] : [["uyeler", u.rol === "ogretmen" ? "Sınıfım" : "Çocuğum"], ["cevrim", "Çevrim içi olanlar"]])]],
    ["duyurular", "Bildirimler"],
    ["Yardım", "istek", [["istek", App.izin?.("istek_cevap") ? "İstekler" : "İstek yaz"], ["iletisim", "İletişim"], ["kilavuz", "Kullanım rehberi"], ["yenilikler", "Güncellemeler"], ["gizlilik", "Gizlilik"]]],
    ["profil", "Profilim"], ["gorunum", "Ayarlar"]]);
}
App.menuCiz = menuCiz;
function iceri(j) {
  bildirim = null; App.uye = j.uye; ayarla("sinif4-uye", JSON.stringify(j.uye));
  App.bagla(j.uye.id, { get: async () => { const r = await api("ilerleme-al"); return { exists: !!r.v, data: () => JSON.parse(r.v), metadata: {} }; }, set: v => api("ilerleme-yaz", { v: JSON.stringify(v) }) });
  menuCiz(); const once = JSON.stringify(App.oku()); App.kisi?.ust(); App.esle().then(() => { if (once !== JSON.stringify(App.oku()) && ["", "ana", "ilerleme"].includes(location.hash.slice(1))) App.git(false); }); nabiz(); kuyrukGonder(); App.ek?.rozet(); App.kisi?.yukle(); App.bellekIsit?.(); App.ayarAl?.(); App.atacKarsila?.();
}
function disari() { const id = App.uye?.id; App.uye = null; ayarla("sinif4-uye", null); ayarla("bilgin-ust8", null); ayarla("bilgin-kapali", null); $("#kpl")?.remove(); ayarla("bilgin-ana", null); ayarla("bilgin-sayfa", null); App.bellekSil?.(); ayarla("emir-ben", null); ayarla("emir-okunmamis", null); if (id) { ayarla("sinif4-v1-" + id, null); } App.bagla(null, null); menuCiz(); App.kisi?.sifirla(); location.hash = ""; App.git(); }

// ---- Çalışma süresi: sekme açık, konu ya da test ekranında ve son 3 dakikada hareket varsa sayılır. Süreyi sunucu ölçer.
let hareket = Date.now(); for (const x of ["pointerdown", "keydown", "scroll", "touchstart"]) addEventListener(x, () => { hareket = Date.now(); }, { passive: true });
// Dinleme saniyesi ve cevaplanan soru sayısı cihazda birikir, nabızla sunucuya gider.
const sk = () => "sinif4-sayac-" + App.uye.id, sayac = () => ({ d: 0, s: 0, ...al(sk()) }), ekle = (d, s) => { if (!App.uye) return; const x = sayac(); ayarla(sk(), JSON.stringify({ d: Math.max(0, x.d + d), s: Math.max(0, x.s + s) })); };
App.cevap = () => ekle(0, 1);
setInterval(() => { if (Ses.durum === "oku" && !document.hidden) ekle(1, 0); }, 1000);
async function nabiz() {
  if (!SB || !App.uye || document.hidden) return;
  try { const x = sayac(), g = { d: Math.min(x.d, 90), s: Math.min(x.s, 200) }; const j = await api("nabiz", { c: App.ders() && (Date.now() - hareket < 18e4 || Ses.durum === "oku") ? 1 : 0, ...g }); ekle(-g.d, -g.s); if (App.uye && (j.rol !== App.uye.rol || j.durum !== App.uye.durum)) { iceri(await api("ben")); App.git(false); } } catch (e) { if (e.kod === 401) { cikisYap(); disari(); } }
}
setInterval(nabiz, 60e3); document.addEventListener("visibilitychange", nabiz);

// ---- Test sonuçları: internet yoksa sırada bekler
App.test = t => { if (!App.uye) return; const k = "sinif4-kuyruk-" + App.uye.id, q = al(k) || []; q.push({ ...t, k: Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, 0)).join("") }); ayarla(k, JSON.stringify(q.slice(-200))); kuyrukGonder(); };
let gidiyor = false;
async function kuyrukGonder() {
  if (!App.uye || gidiyor) return; gidiyor = true; const k = "sinif4-kuyruk-" + App.uye.id;
  try { let q; while ((q = al(k) || []).length) { const t = q[0]; try { await api("test", t); } catch (e) { if (e.kod !== 400) break; } ayarla(k, JSON.stringify((al(k) || []).filter(x => x.k !== t.k))); } } finally { gidiyor = false; }
}
addEventListener("online", () => { kuyrukGonder(); App.esle(); nabiz(); });

// ---- Kurulum (Android: tarayıcı penceresi, iPhone: ana ekrana ekle)
let kur = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); kur = e; const b = $("#kur"); if (b) b.hidden = false; });
const kurulu = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
// Telefona yükleme: tarayıcıya göre en kolay yol gösterilir.
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), AND = /Android/.test(UA);
const ICI = /; wv\)|FBAN|FBAV|Instagram|WhatsApp|Line\//.test(UA);
const CHROME_AC = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
function kurAdim() {
  if (AND) return `<p><a class="btn pri" href="Bilgin.apk?v=6" download="Bilgin.apk">APK indir ve yükle</a></p><ol><li>Eski Bilgin uygulaması yüklüyse önce onu telefondan kaldır; ilerlemen hesabında durur.</li><li>İnen <b>Bilgin.apk</b> dosyasına dokun.</li><li>Telefon sorarsa "bu kaynaktan yüklemeye izin ver"i aç (bir büyüğünle).</li><li><b>Yükle</b>'ye dokun.</li></ol><p>Ya da Chrome ile:</p>` + (ICI || /SamsungBrowser|MiuiBrowser|HuaweiBrowser|OPR|Firefox/.test(UA) ? `<p class="tip">Eski Android uyarısı almamak için Google Chrome ile yükle.</p><p><a class="btn pri" href="${CHROME_AC}">Chrome ile aç</a></p>` : "") + `<ol><li>Chrome'da aç.</li><li>Sağ üstteki üç noktaya dokun.</li><li><b>Uygulamayı yükle</b>'yi seç.</li></ol>`;
  if (IOS) return (ICI || /CriOS|FxiOS|EdgiOS/.test(UA) ? `<p class="tip">Bu bağlantıyı Safari'de açman gerekiyor.</p>` : "") + `<ol><li>Safari'de <b>Paylaş</b> düğmesine dokun.</li><li><b>Ana Ekrana Ekle</b>'yi seç.</li><li><b>Ekle</b>'ye dokun.</li></ol>`;
  return `<p><b>Android:</b> Chrome > üç nokta > "Uygulamayı yükle".</p><p><b>iPhone:</b> Safari > Paylaş > "Ana Ekrana Ekle".</p><p><b>Bilgisayar:</b> adres çubuğundaki yükle simgesine tıkla.</p>`;
}
const kurIc = () => `<button type="button" class="pri" id="kur" style="margin:12px 0" ${kur ? "" : "hidden"}>Uygulamayı yükle</button>${kurAdim()}`;
const kurKutu = () => kurulu() ? "" : `<div class="kut"><h3>Telefona yükle</h3>${kurIc()}</div>`;
document.addEventListener("click", async e => { if (e.target.id === "kur" && kur) { kur.prompt(); await kur.userChoice; kur = null; e.target.hidden = true; } });
App.kurKutu = kurKutu;
App.sayfa.yukle = () => { app.innerHTML = `<div class="w nar"><h1>Uygulamayı yükle</h1>${kurKutu() || "<p>Uygulama bu cihazda yüklü.</p>"}</div>`; };

// ---- Form yardımcısı
function form(f, is) { f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector("button:not([type=button])"), m = f.querySelector(".fb"); if (b.disabled) return; b.disabled = true; m.className = "fb"; m.textContent = "Bekle..."; try { const s = await is(Object.fromEntries(new FormData(f))); m.className = "fb g"; m.textContent = s || ""; } catch (x) { m.className = "fb b"; m.textContent = x.message; } b.disabled = false; }; }
const alan = (id, ad, ek, not) => `<label class="al" for="${id}">${ad}<input id="${id}" name="${id}" required ${ek}>${not ? `<small>${not}</small>` : ""}</label>`;

// ---- Nick: kayıtta boş mu diye bakılır, girişte şifre doğruysa sunucu giriş e-postasını verir (supabase/kurulum.sql).
async function nick(i, v) {
  const { data, error, status } = await SB.rpc("emir_nick", { i, v }); if (!error) return data;
  if (!status) throw AG(); if (error.code === "PGRST202") return i === "gir" ? { hata: "Nick ile giriş henüz açılmadı. E-posta adresinle gir." } : {};
  throw new Hata("Sunucuda bir sorun oldu. Biraz sonra yeniden dene.");
}
const girisPosta = async (k, s) => { if (k.includes("@")) return k.toLowerCase(); const j = await nick("gir", { k, s }); if (j.hata) throw new Hata(j.hata); return j.eposta; };
const NICKK = 'minlength="2" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false"';

// ---- Giriş ekranı
const ikAlan = (sg, id, ad, ek, not) => `<label class="al ik" for="${id}">${ad}<input id="${id}" name="${id}" required ${ek}>${simge(sg)}</label>${not ? `<p class="not" style="margin-top:-6px">${not}</p>` : ""}`;
// Karşılama ekranı: resim, tanıtım ve form. Her tarayıcıda aynı görünsün diye burada boyut ayarı uygulanmaz (stil.css .kapida).
const KART = [["turkce", "Konu anlatımı", "Resimli ve sesli", 1], ["deneme", "Test ve deneme", "Açıklamalı sorular", 2], ["oyunlar", "Oyunlar", "Tek başına ya da birlikte", 3], ["kitaplar", "Kitaplarım", "Oku ya da dinle", 4], ["harita", "Haritalar", "81 il, dağlar, göller", 6], ["sozluk", "Sözlük", "Türkçe ve İngilizce", 5]];
const KIME = [["kisi", "Öğrenciler", "Konuyu öğrenir, test çözer, oyun oynar, rozet kazanır.", 1], ["insan", "Veliler", "Çocuğunun çalışmasını izler, ona destek olur.", 3], ["uyeler", "Öğretmenler", "Öğrencilerini takip eder, onlarla mesajlaşır.", 4]];
const BASLIK = "4. sınıfın bütün dersleri tek yerde", METIN = "4. sınıf öğrencilerine en uygun içerik ve etkinlikler burada. Veliler, öğretmenler ve öğrenmeyi seven herkes için yararlı, keyifli bir uygulama.";
const sahne = form => {
  document.documentElement.classList.add("kapida"); const T = Object.values(KONU), s = App.site || {}, yuv = n => (Math.floor(n / 100) * 100).toLocaleString("tr-TR");
  return `<div class="krs"><div class="krs-u"><section class="krs-t"><div class="krs-r"><img src="${esc(KOK)}karsilama.svg" alt="" width="720" height="400"></div><div class="krs-y"><h1>Bilgin</h1><h2>${esc(s.baslik || BASLIK)}</h2><p>${esc(s.metin || METIN)}</p><ul><li><b>${T.length}</b> konu</li><li><b>${yuv(T.reduce((n, t) => n + t.s.length, 0))}+</b> soru</li><li><b>${Object.keys(App.oyun?.OYUN || {}).length || 15}</b> oyun</li></ul></div></section><div class="krs-f">${form}</div></div>
  <section class="krs-o" aria-label="Neler var?">${KART.map(([i, a, m, r]) => `<div style="--c:var(--r${r})">${simge(i)}<b>${a}</b><small>${m}</small></div>`).join("")}</section>
  <section class="krs-k">${KIME.map(([i, a, m, r]) => `<div style="--c:var(--r${r})"><i>${simge(i)}</i><span><b>${a}</b>${m}</span></div>`).join("")}</section>
  ${kurulu() ? "" : `<details class="krs-i"><summary><svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v11m-4.5-4 4.5 4.5L16.5 10M5 20h14"/></svg><span><b>Telefonuna yükle</b>Uygulama gibi tek dokunuşla açılsın</span></summary><div>${kurIc()}</div></details>`}</div>`;
};
App.karsiYaz = y => { y.querySelector("h2").textContent = App.site.baslik || BASLIK; y.querySelector("p").textContent = App.site.metin || METIN; };
// Şifreyi göster / gizle
document.addEventListener("click", e => { const b = e.target.closest?.("[data-goz]"); if (!b) return; const i = b.parentNode.querySelector("input"), ac = i.type === "password"; i.type = ac ? "text" : "password"; b.textContent = ac ? "Gizle" : "Göster"; b.setAttribute("aria-pressed", ac); });
const gozlu = s => s.replace(/<\/label>/, '<button type="button" data-goz aria-pressed="false">Göster</button></label>').replace('class="al ik"', 'class="al ik goz"');
const sekmeler = kayit => `<div class="krs-s" role="group" aria-label="Giriş ya da kayıt"><button type="button" id="sg" aria-pressed="${kayit === false}">Giriş yap</button><button type="button" id="sk" aria-pressed="${kayit === true}">Kayıt ol</button></div>`;

// ---- Google bot doğrulaması: yönetici panelden anahtar girince kayıt formunda çıkar; sonucu sunucu Google'a sorar (supabase/kurulum.sql).
let gyuk = null, gno = null;
const googleYukle = () => gyuk ||= new Promise((ok, hata) => { window.bilginBot = () => ok(window.grecaptcha); const x = document.createElement("script"); x.src = "https://www.google.com/recaptcha/api.js?onload=bilginBot&render=explicit&hl=tr"; x.onerror = () => { gyuk = null; x.remove(); hata(); }; document.head.append(x); });
async function botKur() {
  const k = $("#gbot"); if (!k || !App.botAnahtar || k.dataset.k) return; k.dataset.k = 1; k.innerHTML = '<p class="not">Google doğrulaması yükleniyor…</p>';
  try { const g = await googleYukle(); if (!k.isConnected) return; k.innerHTML = "<div></div>"; gno = g.render(k.firstChild, { sitekey: App.botAnahtar, theme: matchMedia("(prefers-color-scheme:dark)").matches && document.documentElement.dataset.theme !== "light" || document.documentElement.dataset.theme === "dark" ? "dark" : "light", size: k.clientWidth < 304 ? "compact" : "normal" }); }
  catch { if (k.isConnected) { delete k.dataset.k; k.innerHTML = '<p class="fb b">Google doğrulaması açılamadı.</p><button type="button" id="gy">Yeniden dene</button>'; $("#gy").onclick = botKur; } }
}
async function botSor(b) {
  if (!App.botAnahtar) return; const t = gno !== null && window.grecaptcha?.getResponse(gno); if (!t) throw new Hata("\"Ben robot değilim\" kutusunu işaretle.");
  const { data, error } = await SB.rpc("emir_bot", { k: b.bk || "", t }); window.grecaptcha.reset(gno);
  if (error || !data?.tamam) throw new Hata(error?.code === "P0001" ? error.message : "Doğrulama olmadı. Kutuyu yeniden işaretle.");
}
let sonPosta = "";
function giris(sek) {
  const kayit = sek === "kayit", unut = sek === "unut";
  const eposta = ikAlan("mail", "eposta", "E-posta adresi", 'type="email" maxlength="100" autocomplete="email" autocapitalize="off" spellcheck="false"');
  const icerik = unut ? `<p>E-posta adresini yaz, yeni şifre belirleme bağlantısı gönderelim.</p>${eposta}<button class="pri">Bağlantı gönder</button>`
    : !kayit ? ikAlan("kisi", "eposta", "Nick ya da e-posta", 'maxlength="100" autocomplete="username" autocapitalize="off" spellcheck="false"') + gozlu(ikAlan("kilit", "sifre", "Şifre", 'type="password" autocomplete="current-password"')) + `<button class="pri">Giriş yap</button><div class="row krs-a"><button type="button" id="su">Şifremi unuttum</button><button type="button" id="sd" hidden>Doğrulama e-postasını yeniden gönder</button></div>`
    : !acik ? "<p>Yeni üye kaydı şu an kapalı.</p>"
    : ikAlan("kisi", "ad", "Adı", 'maxlength="40" autocomplete="given-name"') + ikAlan("kisi", "soyad", "Soyadı", 'maxlength="40" autocomplete="family-name"') + ikAlan("kisi", "nick", "Nick (takma ad)", NICKK, "Herkes seni bu adla görür. Giriş yaparken de kullanabilirsin.").replace('class="not"', 'class="not" id="nn" aria-live="polite"') + eposta + gozlu(ikAlan("kilit", "sifre", "Şifre", 'type="password" minlength="8" maxlength="100" autocomplete="new-password"', "En az 8 karakter. Kimseyle paylaşma.")) + ikAlan("kilit", "sifre2", "Şifre (tekrar)", 'type="password" minlength="8" maxlength="100" autocomplete="new-password"') + `<label class="al" for="rol">Üyelik türü<select id="rol" name="rol"><option value="ogrenci">Öğrenci</option><option value="ebeveyn">Veli (ebeveyn)</option><option value="ogretmen">Öğretmen</option></select><small id="rn"></small></label><label class="al ck" for="izin"><input type="checkbox" id="izin" name="izin" value="1" required><span id="it"></span></label><div id="gbot"></div><button class="pri">Kayıt ol</button>`;
  app.innerHTML = sahne(`<form id="gf">${sekmeler(unut ? null : kayit)}<h2>${unut ? "Şifreni yenile" : kayit ? "Aramıza katıl" : "Tekrar hoş geldin"}</h2>${icerik}<div class="fb" aria-live="polite"></div></form>`);
  if (bildirim && !sek) not(...bildirim);
  $("#sg").onclick = () => giris(); $("#sk").onclick = () => giris("kayit"); if ($("#su")) $("#su").onclick = () => giris("unut");
  if ($("#rol")) { const n = () => { const o = $("#rol").value; $("#rn").textContent = o === "ogrenci" ? "Öğrencinin kendi e-postası yoksa velisinin e-postası yazılabilir." : ""; $("#it").innerHTML = (o === "ogrenci" ? "Annem, babam veya velim bu kaydı biliyor ve izin veriyor. " : "18 yaşından büyüğüm. ") + `<a href="#gizlilik">Gizlilik metnini</a> okudum.`; }; $("#rol").onchange = n; n(); }
  if ($("#sd")) $("#sd").onclick = async () => { const f = $("#gf .fb"); try { await yetki(SB.auth.resend({ type: "signup", email: sonPosta, options: { emailRedirectTo: GERI } })); f.textContent = "Doğrulama e-postası yeniden gönderildi."; f.className = "fb g"; } catch (x) { f.textContent = x.message; f.className = "fb b"; } };
  if (kayit && acik) {
    // Tuzak alan: insanlar görmez, otomatik doldurucular doldurur.
    $("#gf").insertAdjacentHTML("beforeend", '<input name="website" class="tuzak" tabindex="-1" autocomplete="off" aria-hidden="true">');
    App.sohbet?.koruma.hazirla(); botKur();
  }
  if ($("#nick")) { const n = $("#nick"), m = $("#nn"), ilk = m.textContent; n.oninput = () => { m.textContent = ilk; m.className = "not"; };
    n.onchange = async () => { const k = n.value.trim(); if (!k) return; try { const j = await nick("bos", { k }); if (!m.isConnected || n.value.trim() !== k || j.hata === undefined) return; m.textContent = j.hata || "Bu nick boş, alabilirsin."; m.className = "fb " + (j.hata ? "b" : "g"); } catch {} }; }
  if (!kayit || acik) form($("#gf"), async v => {
    const email = (v.eposta || "").trim().toLowerCase();
    if (unut) { await yetki(SB.auth.resetPasswordForEmail(email, { redirectTo: GERI })); return "Bu adres kayıtlıysa birkaç dakika içinde e-posta gelecek. İstenmeyen klasörüne de bak."; }
    if (kayit) {
      if (v.sifre !== v.sifre2) throw new Hata("İki şifre aynı değil.");
      if (v.website) throw new Hata("Kayıt yapılamadı.");
      const nj = await nick("bos", { k: v.nick.trim() }); if (nj.hata) { $("#nick").focus(); throw new Hata(nj.hata); }
      let bulmaca; try { bulmaca = await App.sohbet.koruma.al(); } catch (x) { throw new Hata(x.message); }
      try { await botSor(bulmaca); } catch (x) { App.sohbet.koruma.hazirla(); throw x; }
      const d = await yetki(SB.auth.signUp({ email, password: v.sifre, options: { emailRedirectTo: GERI, data: { ad: v.ad.trim() + " " + v.soyad.trim(), nick: v.nick.trim(), rol: v.rol, ...bulmaca } } }));
      if (d.user?.identities && !d.user.identities.length) throw new Hata('Bu e-posta adresi zaten kayıtlı. Giriş yapmayı veya "Şifremi unuttum"u dene.');
      if (d.session) { await Promise.race([SB.functions.invoke("bildir", { body: { is: "gonder", kanal: "iletisim" } }).catch(() => {}), new Promise(t => setTimeout(t, 4000))]); await cikisYap(); bildirim = ["Kaydın alındı. Yönetici onaylayınca nick'in ya da e-posta adresin ve şifrenle giriş yapabilirsin."]; giris(); return; }
      $("#gf").innerHTML = `<h2 style="margin-top:0">E-postanı kontrol et</h2><p>${esc(email)} adresine doğrulama bağlantısı gönderdik.</p><p class="tip">1. E-postadaki bağlantıya dokunarak hesabını doğrula.\n2. Yönetici üyeliğini onaylayınca e-posta alacaksın.\n3. Sonra nick'in ya da e-posta adresinle giriş yapabilirsin.</p><p class="not">E-posta gelmediyse istenmeyen (spam) klasörüne bak.</p><button type="button" id="gd">Giriş ekranına dön</button>`; $("#gd").onclick = () => giris(); return;
    }
    try { sonPosta = await girisPosta((v.eposta || "").trim(), v.sifre); await yetki(SB.auth.signInWithPassword({ email: sonPosta, password: v.sifre })); iceri(await uyeAl()); App.atacKarsila?.(true); } catch (x) { if (x.dogrula && $("#sd")) $("#sd").hidden = false; throw x; }
    if (!Object.hasOwn(KONU, location.hash.slice(1))) location.hash = ""; App.git();
  });
}
// Supabase bilgileri girilmemişse uygulama açılmaz.
function kapali() {
  app.innerHTML = sahne(`<div class="krs-b"><h2>Kurulum sürüyor</h2><p>Üyelik sistemi henüz bağlanmadı. Lütfen daha sonra yeniden dene.</p></div>`);
}
function gizlilik() {
  app.innerHTML = `<div class="w nar"><a class="btn" href="#ana">Geri dön</a><h1 style="margin-top:18px">Gizlilik</h1><ul class="les" style="margin-top:18px">
  <li><b>Hangi bilgiler tutulur?</b> Ad, soyad, nick (takma ad), e-posta adresi, geri çevrilemez biçimde saklanan şifre özeti, üyelik türü, son görülme zamanı, sitede geçirilen süre, çalışma ve dinleme süresi, çözülen soru sayısı, test sonuçları ve ders ilerlemesi. Yöneticiye yazdığın mesajlar ve istersen doldurduğun profil (resim, sınıf, sevdiğin ders, hedefin, hakkında yazısı) da tutulur. Telefon, adres, okul adı ve fotoğraf istenmez. E-posta yalnızca hesap doğrulama, onay bildirimi ve şifre yenileme için kullanılır.</li>
  <li><b>Neden tutulur?</b> Hesabı açmak, kaldığın yerden devam etmek ve ilerlemeyi göstermek için.</li>
  <li><b>Kim görür?</b> Sen ve yönetici. Yönetici şifreni göremez, gerekirse yenisini belirleyebilir. Bir öğretmenin veya ebeveynin takip kodunu yazarsan o kişi de görür. Bu bağı Profilim sayfasından istediğin an kaldırabilirsin. Diğer öğrenciler çalışmalarını ve profil ayrıntılarını göremez.</li>
  <li><b>Paylaşılır mı?</b> Bilgiler uygulamanın Supabase veritabanında durur, reklam için kullanılmaz ve satılmaz.</li>
  <li><b>Üyeler arası mesajlar:</b> Onaylı üyeler birbirini nick'iyle ya da adıyla bulabilir; nick'ini, üyelik türünü ve profil resmini görür. Mesajlar veritabanında saklanır; güvenlik için yönetici okuyabilir ve silebilir. Engelleme ve şikâyet her konuşmada vardır.</li>
  <li><b>Sor Bilgin:</b> Sorun saklanmaz. Cevap önce uygulamadaki ders notlarından ve sözlükten bulunur. Bulunamazsa ya da "İnternette de ara" düğmesine dokunursan, sorunun anahtar sözcükleri Vikipedi'ye gönderilir; bunu Sor Bilgin sayfasından kapatabilirsin. "Google'da ara" bağlantısı Google'ı açar.</li>
  <li><b>Doğum günü, memleket, kan grubu:</b> Yazmak zorunlu değildir. Sen, yönetici ve seni takip eden öğretmenin ya da velin görür. Kutlamayı açık bırakırsan doğum gününde adın (yaşın değil) bütün üyelere gösterilir. Ana sayfada en yeni üyenin adı da görünür.</li>
  <li><b>Üyeler listesi ve dosyalar:</b> Onaylı üyeler listede birbirini görür ve mesajla resim ya da PDF (en çok 5 MB) gönderebilir. Dosyayı gönderen, alan ve yönetici açabilir. Uygulama sahibi istediği üyeyi listeden gizleyebilir.</li>
  <li><b>Hava durumu:</b> Cihazının konumu alınmaz. Ayarlarda seçilen yerin koordinatı Open-Meteo hava durumu servisine gönderilir; adın ya da hesabın gönderilmez.</li>
  <li><b>Ataç'ın gündemi:</b> Maç programı TheSportsDB'den, deprem bilgisi USGS'den alınır. Bu servislere adın, hesabın ya da seçtiğin yer gönderilmez. Maç tahminin yalnız cihazında durur.</li>
  <li><b>Ataç'la yazışma:</b> Ataç gerçek bir insan ya da dış yapay zekâ servisi değildir. Yazdıkların saklanmaz; söylediğin sevdiğin renk gibi bilgiler yalnız bu cihazda durur, "beni unut" yazınca silinir. Cevap uygulamada yoksa sorunun anahtar sözcükleri Sor Bilgin'deki gibi Vikipedi'ye gönderilir; oradan kapatılabilir.</li>
  <li><b>Ziyaret sayımı:</b> Uygulamayı açan herkesin baktığı sayfa, cihaz türü, IP adresi ve açtığı sayfa sayısı tutulur. Giriş yapmamış ziyaretçi, cihazdaki rastgele bir numarayla sayılır; adı bilinmez. Hangi üyenin ve kaç ziyaretçinin hangi sayfada olduğunu üyeler görebilir. IP adresini yalnız yönetici görür. IP adresleri bu sayımda 2 gün, ziyaret kayıtları 90 gün saklanır; reklam ya da başka bir şirket için kullanılmaz.</li>
  <li><b>İstekler:</b> Yazdığın istekleri sen ve yönetici görür.</li>
  <li><b>Telefon bildirimi:</b> İstersen açarsın. Cihazının bildirim adresi saklanır; bildirim Google, Apple ya da tarayıcı üreticisinin servisinden geçer ve mesajın içeriğini taşımaz. Profilim ya da Mesajlar sayfasından kapatabilirsin.</li>
  <li><b>İftar, kandil ve bayram haberi:</b> Vakitler cihazında hesaplanır. Telefon bildirimi açıksa yalnız haberin geleceği saatler sunucuda durur; seçtiğin yer ve haberin yazısı gönderilmez. Kişiselleştirme > Ayarlar bölümünden kapatabilirsin.</li>
  <li><b>Nick ile giriş:</b> Girişte nick yazarsan sunucu şifreni denetler ve doğruysa hesabını açar. Kötüye kullanımı önlemek için yanlış denemeler IP adresiyle 10 dakika tutulur.</li>
  <li><b>Şu an sitede:</b> Onaylı üyeler, sitede kimlerin olduğunu ve o an hangi sayfaya baktığını görebilir. Mesajların içeriği bu ekranda görünmez. Gizlenen üyeler başkalarına gösterilmez.</li>
  <li><b>Giriş kayıtları:</b> Giriş yaptığında cihaz türün (Android, iPhone, bilgisayar), IP adresin ve IP adresinden tahmin edilen şehir kaydedilir; son 30 giriş tutulur, yalnızca yönetici görür. Şehri bulmak için IP adresin GeoJS adlı servise sorulur. GPS konumu alınmaz.</li>
  <li><b>Kayıtta bot denetimi:</b> Kayıt formunda Google'ın "Ben robot değilim" kutusu çıkarsa bu kutu Google'dan gelir; Google tarayıcı bilgilerini ve IP adresini kendi <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">gizlilik politikasına</a> göre işler. Kutu yalnızca kayıt formunda açılır.</li>
  <li><b>Rozetler:</b> Çalışmana göre rozet kazanırsın. Rozetin profil resminin yanında bütün üyelere görünür.</li>
  <li><b>Cihazda ne saklanır?</b> Oturumunu açık tutan bilgi ve ders ilerlemen. Reklam veya izleme çerezi kullanılmaz.</li>
  <li><b>Nasıl silinir?</b> Profilim sayfasındaki "Hesabımı sil" bütün kayıtlarını hemen siler. Yedeklerden silinmesi sitenin yedekleme süresine bağlıdır.</li>
  <li><b>Çocuklar için:</b> Kayıt, velinin bilgisi ve izniyle yapılmalıdır. Veli, çocuğunun hesabının silinmesini yöneticiden isteyebilir.</li></ul></div>`;
}

// ---- Hesabım
function hesap(el) {
  if (!el?.isConnected) return;
  const u = App.uye, takip = u.rol === "ogretmen" || u.rol === "ebeveyn";
  el.innerHTML = `<p>${esc(u.ad)}, ${ROL[u.rol]}, ${esc(u.kad)}</p>${u.nick ? `<p>Giriş yaparken nick'ini (<b>${esc(u.nick)}</b>) ya da e-posta adresini yazabilirsin.</p>` : ""}<div class="say" id="oz"></div>
  ${takip ? `<h2>Takip kodun</h2>${u.durum === "etkin" ? `<p>${u.rol === "ogretmen" ? "Öğrencilerin" : "Çocuğun"} bu kodu kendi Profilim sayfasına yazsın. Sonra çalışmalarını görebilirsin.</p><div class="row"><span class="big" style="font-size:44px;letter-spacing:3px">${esc(u.kod)}</span><button id="kp">Kopyala</button></div>` : `<p class="tip">Hesabın yönetici onayı bekliyor. Bu sırada dersleri kullanabilirsin.</p>`}` : ""}
  ${u.rol === "ogrenci" ? `<h2>Öğretmenim ve ailem</h2><div id="bg">${u.baglar.map(b => `<div class="cl row" style="margin-top:0"><b style="flex:1">${esc(b.ad)} (${esc(b.iliski || ROL[b.rol])})</b><button data-b="${esc(b.id)}">Bağı kaldır</button></div>`).join("") || "<p>Henüz kimse seni takip etmiyor.</p>"}</div><form id="kf">${alan("kod", "Takip kodu", 'maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"', "Yalnızca tanıdığın öğretmeninin veya ailenin verdiği kodu yaz. O kişi çalışma süreni ve test sonuçlarını görür.")}<button>Kodu ekle</button><div class="fb" aria-live="polite"></div></form>` : ""}
  <h2>Görünüm</h2>${App.gorunumKutu()}<h2>Uygulama</h2>${kurKutu() || "<p>Uygulama bu cihazda yüklü.</p>"}
  <h2>Şifre değiştir</h2><form id="sf">${alan("eski", "Şimdiki şifren", 'type="password" autocomplete="current-password"')}${alan("yeni", "Yeni şifren", 'type="password" minlength="8" maxlength="100" autocomplete="new-password"')}<button>Şifreyi değiştir</button><div class="fb" aria-live="polite"></div></form>
  <h2>Oturum</h2><div class="row"><button id="ck">Çıkış yap</button></div>${u.sahip ? "" : `<details><summary class="teh" style="min-height:44px;font-weight:700;cursor:pointer">Hesabımı sil</summary><form id="df"><p>Bütün ilerlemen ve test sonuçların silinir, geri getirilemez.</p>${alan("onay", "Onaylamak için şifreni yaz", 'type="password" autocomplete="current-password"')}<button class="teh">Hesabımı kalıcı olarak sil</button><div class="fb" aria-live="polite"></div></form></details>`}`;
  App.katla(el);
  if (document.querySelector(".cik")) { const c = el.querySelector("#ck"); c?.parentElement.classList.add("gizli"); }
  api("ozet").then(j => { if ($("#oz")) $("#oz").innerHTML = kutular(j.o); }).catch(() => {});
  if ($("#kp")) $("#kp").onclick = () => navigator.clipboard?.writeText(u.kod).then(() => { $("#kp").textContent = "Kopyalandı"; }, () => {});
  if ($("#kf")) { form($("#kf"), async v => { iceri(await api("bagla", v)); hesap(el); }); $("#bg").onclick = async e => { const b = e.target.closest("[data-b]"); if (!b) return; b.disabled = true; try { iceri(await api("bag-kaldir", { id: b.dataset.b })); hesap(el); } catch (x) { b.disabled = false; b.textContent = x.message; } }; }
  form($("#sf"), async v => { await yetki(SB.auth.signInWithPassword({ email: u.kad, password: v.eski })); await yetki(SB.auth.updateUser({ password: v.yeni })); await SB.auth.signOut({ scope: "others" }); $("#sf").reset(); return "Şifren değişti. Diğer cihazlardaki oturumların kapandı."; });
  el.querySelector("#ck").onclick = async () => { $("#ck").disabled = true; try { await App.esle(); await kuyrukGonder(); await cikisYap(); disari(); } catch (x) { $("#ck").disabled = false; $("#ck").textContent = "Çıkılamadı: " + x.message; } };
  if ($("#df")) form($("#df"), async v => { await yetki(SB.auth.signInWithPassword({ email: u.kad, password: v.onay })); await api("hesap-sil"); await cikisYap(); disari(); });
}
const kutular = o => [["Bugün çalışma", dkYaz(o.bugun)], ["Toplam çalışma", dkYaz(o.sn)], ["Ders dinleme", dkYaz(o.dinle)], ["Cevaplanan soru", +o.cevap], ["Çözülen test", +o.test], ["Başarı", yz(o.dogru, o.soru)]].map(([a, b]) => `<div><b>${b}</b>${a}</div>`).join("");

// ---- Üyeler (yönetici hepsini, öğretmen ve ebeveyn kendisine bağlı öğrencileri görür)
let suz = "hepsi", ara = "", liste = null;
const cevrim = u => liste.simdi - u.son < 150;
async function uyeler() {
  const y = App.uye.rol === "yonetici"; clearInterval(sayan);
  app.innerHTML = `<div class="w"><h1>${y ? "Üyeler" : App.uye.rol === "ogretmen" ? "Sınıfım" : "Çocuğum"}</h1><div class="say" id="us"></div><div class="row"><input id="ua" type="search" placeholder="İsim ara" aria-label="İsim ara" value="${esc(ara)}"></div><div class="row" id="uf"></div><div id="ul"><p>Üyeler yükleniyor...</p></div><div id="ay"></div></div>`;
  $("#ua").oninput = e => { ara = e.target.value; ciz(); };
  const F = [["hepsi", "Tümü"], ["acik", "Çevrim içi"], ...(y ? [["bekliyor", "Onay bekleyen"], ["dogrulama", "Doğrulanmamış"], ["ogrenci", "Öğrenci"], ["ebeveyn", "Ebeveyn"], ["ogretmen", "Öğretmen"], ["yonetici", "Yönetici"]] : [])]; if (!F.some(f => f[0] === suz)) suz = "hepsi";
  $("#uf").innerHTML = F.map(([k, a]) => `<button data-f="${k}" aria-pressed="${k === suz}">${a}</button>`).join(""); $("#uf").onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return; suz = b.dataset.f; $("#uf").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); ciz(); };
  function ciz() {
    if (!liste || !$("#ul")) return; const L = liste.l, a = ara.toLocaleLowerCase("tr").trim();
    $("#us").innerHTML = [["Çevrim içi", L.filter(cevrim).length], [y ? "Üye" : "Öğrenci", L.length], ["Bugünkü çalışma", dkYaz(L.reduce((n, u) => n + +u.bugun, 0))], ...(y ? [["Onay bekleyen", L.filter(u => u.durum === "bekliyor").length]] : [])].map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join("");
    const S = L.filter(u => (suz === "hepsi" || (suz === "acik" ? cevrim(u) : u.rol === suz || u.durum === suz)) && (!a || (u.ad + " " + u.kad + " " + (App.kisi?.kisa(u.id, u.ad) || "")).toLocaleLowerCase("tr").includes(a))).sort((p, q) => q.son - p.son);
    $("#ul").innerHTML = S.slice(0, 200).map(u => `<button class="uy" data-u="${esc(u.id)}"><span>${App.kisi?.avatar(u.id, u.ad) || ""} <span class="${cevrim(u) ? "on" : ""}">${App.kisi?.isim(u.id, u.ad, u.rol) || esc(u.ad)}</span><small>${ROL[u.rol]}${u.durum === "etkin" ? "" : ", " + DRM[u.durum].toLocaleLowerCase("tr")}. ${cevrim(u) ? "Çevrim içi" : "Son görülme: " + zaman(u.son)}</small></span><span>${dkYaz(u.bugun)}<small>bugün</small></span><span>${dkYaz(u.sn)}<small>toplam</small></span><span>${dkYaz(u.dinle)}<small>dinleme</small></span><span>${+u.cevap}<small>soru</small></span><span>${+u.test}<small>test</small></span><span>${yz(u.dogru, u.soru)}<small>başarı</small></span></button>${y && u.durum === "bekliyor" ? `<div class="row" style="margin:-2px 0 16px"><button class="pri" data-on="${esc(u.id)}">${esc(u.ad)} üyeliğini onayla</button><small>${esc(u.kad)}</small></div>` : ""}`).join("") + (S.length > 200 ? `<p>İlk 200 üye gösteriliyor. Kalan ${S.length - 200} üye için arama yap.</p>` : "") || (L.length ? "<p>Bu seçime uyan üye yok.</p>" : y ? "<p>Henüz üye yok.</p>" : App.uye.durum === "etkin" ? `<p>Henüz bağlı öğrenci yok. Takip kodun <b>${esc(App.uye.kod)}</b>. Öğrenci bu kodu Profilim sayfasına yazınca burada görünür.</p>` : "<p>Hesabın yönetici onayı bekliyor.</p>");
  }
  $("#ul").onclick = async e => { const o = e.target.closest("[data-on]"); if (o) { o.disabled = true; try { const j = await api("onay", { id: o.dataset.on }), posta = await onayPostasi(j.eposta); await al(); if (!posta) alert("Üyelik onaylandı ama bildirim e-postası gönderilemedi."); } catch (x) { o.disabled = false; o.textContent = x.message; } return; } const b = e.target.closest("[data-u]"); if (b) location.hash = "uye-" + b.dataset.u; };
  const al = async () => { if (!$("#ul")) return clearInterval(sayan); if (document.hidden) return; try { liste = await api("uyeler"); ciz(); } catch (x) { if (!liste) $("#ul").textContent = x.message; } };
  await al(); if (!$("#ul")) return; sayan = setInterval(al, 30e3);
  if (y && liste) { const k = () => { $("#ay").innerHTML = `<h2>Kayıt ayarı</h2><p>Yeni üye kaydı şu an <b>${liste.acik ? "açık" : "kapalı"}</b>.</p><button>${liste.acik ? "Kayıtları kapat" : "Kayıtları aç"}</button>`; $("#ay button").onclick = async () => { try { liste.acik = (await api("kayit-ayar", { acik: liste.acik ? 0 : 1 })).acik; k(); } catch (x) { $("#ay p").textContent = x.message; } }; }; k(); }
}
async function uyeS(id) {
  app.innerHTML = `<div class="w nar"><p>Yükleniyor...</p></div>`; let j; try { j = await api("uye", { id }); } catch (x) { app.innerHTML = `<div class="w nar"><p>${esc(x.message)}</p><a class="btn" href="#uyeler">Geri dön</a></div>`; return; }
  if (location.hash !== "#uye-" + id) return;
  const u = j.uye, y = App.uye.rol === "yonetici", sp = App.uye.sahip, ben = u.id === App.uye.id, yet = y && !ben && !u.sahip && (sp || u.rol !== "yonetici"), enc = Math.max(1, ...j.gunler.map(g => +g.sn)); let P = {}; try { P = JSON.parse(j.ilerleme || "{}"); } catch {}
  const bek = u.durum === "bekliyor", cevrimici = j.simdi - u.son < 150, duzen = y && (ben || (!u.sahip && (sp || u.rol !== "yonetici")));
  const BOLUM = (b, ic, acik) => `<details class="ac" ${acik ? "open" : ""}><summary>${b}</summary>${ic}</details>`;
  app.innerHTML = `<div class="w nar uyes">
  <div class="pk"><div id="ua2">${App.kisi?.avatar(u.id, u.ad, "buyuk") || ""}</div><div><h2 style="margin:0">${App.kisi?.isim(u.id, u.ad, u.rol) || esc(u.ad)}</h2><p style="margin:2px 0">${ROL[u.rol]} · ${DRM[u.durum].toLocaleLowerCase("tr")}</p><small class="${cevrimici ? "on" : ""}">${cevrimici ? "Çevrim içi" : "Son görülme: " + zaman(u.son)}</small></div></div>
  ${yet && bek ? `<div class="onayk"><p><b>Bu üye onay bekliyor.</b> ${esc(u.kad)}</p><div class="row"><button class="pri" id="on">Üyeliği onayla</button><button id="red" class="teh">Reddet ve sil</button></div><p class="fb" id="onm" aria-live="polite"></p></div>` : ""}
  ${duzen ? `<div id="ud"></div>` : ""}
  ${yet ? BOLUM("Üyelik türü ve durum", `<form id="yf"><label class="al" for="yr">Üyelik türü<select id="yr" name="rol">${Object.entries(ROL).filter(([k]) => sp || k !== "yonetici").map(([k, a]) => `<option value="${k}" ${k === u.rol ? "selected" : ""}>${a}</option>`).join("")}</select></label><label class="al" for="yd">Durum<select id="yd" name="durum">${Object.entries(DRM).map(([k, a]) => `<option value="${k}" ${k === u.durum ? "selected" : ""}>${a}</option>`).join("")}</select></label><label class="al" for="ya">Ad soyad<input id="ya" name="ad" maxlength="90" required value="${esc(u.ad)}"></label><button class="pri">Kaydet</button><div class="fb" aria-live="polite"></div></form>`) : ""}
  ${y ? BOLUM("Hesap ve şifre", `<div id="yk"></div>${yet ? `<form id="ys"><button>Şifre yenileme e-postası gönder</button><div class="fb" aria-live="polite"></div></form>` : ""}`) + BOLUM("Aile ve öğretmen bağlantısı", `<div id="bk"></div>`) + BOLUM("İzinler ve gruplar", `<div id="yuy"></div>`) : ""}
  ${BOLUM("Çalışmaları", `<div class="say">${kutular(u)}</div><div id="sr"></div><h3>Son 7 gün</h3>${j.gunler.map(g => `<div style="margin:8px 0"><b>${new Date(g.gun + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}</b> ${dkYaz(g.sn)} çalışma, ${dkYaz(g.dinle)} dinleme, ${+g.soru} soru${App.cubuk(g.sn / enc * 100, "#a85d00")}</div>`).join("")}<h3>Derslere göre ilerleme</h3>${DERS.map(s => { const p = App.yuzde(P, s); return `<div style="margin:8px 0"><b>${s.ad}</b> %${p}${App.cubuk(p, s.renk)}</div>`; }).join("")}<h3>Son testler</h3>${j.testler.length ? `<ul class="les">${j.testler.map(t => `<li><b>${+t.dogru} / ${+t.soru}</b> ${esc(t.ad)}, ${zaman(t.zaman)}</li>`).join("")}</ul>` : "<p>Henüz test çözmedi.</p>"}`, !y)}
  <div class="row"><a class="btn" href="#profil-${esc(u.id)}">Profiline bak</a>${yet ? `<a class="btn" href="#iletisim-${esc(u.id)}">Mesaj yaz</a>` : ""}</div>
  ${yet ? BOLUM(`<span class="teh">Üyeyi sil</span>`, `<form id="yx"><p>${esc(u.ad)} adlı üyenin bütün kayıtları silinir, geri getirilemez.</p><button class="teh">Üyeyi kalıcı olarak sil</button><div class="fb" aria-live="polite"></div></form>`) : ""}</div>`;
  App.kisi?.sureYaz($("#sr"), u.id);
  if ($("#yk")) App.kisi?.hesapKutu($("#yk"), u, yet);
  if ($("#bk")) App.kisi?.bagKutu($("#bk"), u);
  if ($("#yuy")) App.yonetim?.uye($("#yuy"), u);
  if ($("#ud")) App.uyeDuzen?.($("#ud"), u);
  if (!yet) return;
  const onayla = async () => { const j = await api("uye-duzenle", { id, ad: u.ad, rol: u.rol, durum: "etkin" }); return !j.eposta || await onayPostasi(j.eposta); };
  if ($("#on")) {
    $("#on").onclick = async e => { e.target.disabled = true; try { const gitti = await onayla(); await uyeS(id); if (!gitti) alert("Üyelik onaylandı ama bildirim e-postası gönderilemedi."); } catch (x) { e.target.disabled = false; $("#onm").className = "fb b"; $("#onm").textContent = x.message; } };
    $("#red").onclick = async e => { if (!confirm(u.ad + " silinsin mi?")) return; e.target.disabled = true; try { await api("uye-sil", { id }); location.hash = "panel"; } catch (x) { e.target.disabled = false; $("#onm").className = "fb b"; $("#onm").textContent = x.message; } };
  }
  form($("#yf"), async v => { const j = await api("uye-duzenle", { id, ...v }); if (!j.eposta) return "Kaydedildi."; return await onayPostasi(j.eposta) ? "Kaydedildi, üyeye onay e-postası gönderildi." : "Kaydedildi ama onay e-postası gönderilemedi."; });
  form($("#ys"), async () => { await yetki(SB.auth.resetPasswordForEmail(u.kad, { redirectTo: GERI })); return "E-posta gönderildi."; }); form($("#yx"), async () => { await api("uye-sil", { id }); location.hash = "panel"; });
}

// ---- Çevrim içi olanlar
async function cevrimS() {
  clearInterval(sayan); app.innerHTML = `<div class="w nar"><h1>Çevrim içi</h1><div id="cl"><p>Yükleniyor...</p></div></div>`;
  const yukle = async () => {
    if (!$("#cl")) return clearInterval(sayan); if (document.hidden) return;
    try { const j = await api("uyeler"); if (!$("#cl")) return; const L = j.l.filter(u => j.simdi - u.son < 150 && u.id !== App.uye.id);
      $("#cl").innerHTML = [["Öğrenciler", "ogrenci"], ["Veliler", "ebeveyn"], ["Öğretmenler", "ogretmen"], ["Yöneticiler", "yonetici"]].map(([a, r]) => { const S = L.filter(u => u.rol === r); if (App.uye.rol !== "yonetici" && r !== "ogrenci") return "";
        return `<h2>${a} <span class="say0">(${S.length})</span></h2>${S.length ? `<ul class="les">${S.map(u => `<li>${App.kisi?.avatar(u.id, u.ad) || ""} <a href="#uye-${esc(u.id)}" class="on">${App.kisi?.isim(u.id, u.ad, u.rol) || esc(u.ad)}</a><br><small>Bugün ${dkYaz(u.bugun)} çalışma, toplam ${+u.cevap} soru</small></li>`).join("")}</ul>` : "<p>Şu an kimse yok.</p>"}`; }).join("");
    } catch (x) { if ($("#cl")) $("#cl").textContent = x.message; }
  };
  await yukle(); if ($("#cl")) sayan = setInterval(yukle, 20e3);
}

Object.assign(App.sayfa, ACIK ? { gorunum: () => { app.innerHTML = `<div class="w nar"><h1>Ayarlar</h1><h2>Uygulama</h2>${kurKutu() || "<p>Uygulama bu cihazda yüklü.</p>"}<h2>Görünüm</h2>${App.gorunumKutu()}</div>`; } } : { uyeler: () => uyeler(), cevrim: () => cevrimS() });
App.kapi = h => {
  clearInterval(sayan); if (ACIK) return false; if (yenileme) { yeniSifre(); return true; } if (h === "gizlilik") { gizlilik(); return true; }
  if (!App.uye) { SB ? giris() : kapali(); return true; }
  if (/^(cevrim|uye(ler|-[0-9a-f-]{36}))$/.test(h) && App.uye.rol === "ogrenci") { location.hash = ""; return true; }
  if (/^uye-[0-9a-f-]{36}$/.test(h)) { uyeS(h.slice(4)); return true; } return false;
};
// E-postadaki "şifremi unuttum" bağlantısından gelinince
function yeniSifre() {
  app.innerHTML = sahne(`<form id="yeni"><h2>Yeni şifre belirle</h2>${gozlu(ikAlan("kilit", "sifre", "Yeni şifre", 'type="password" minlength="8" maxlength="100" autocomplete="new-password"'))}<button class="pri">Kaydet</button><div class="fb" aria-live="polite"></div></form>`);
  form($("#yeni"), async v => { await yetki(SB.auth.updateUser({ password: v.sifre })); await cikisYap(); yenileme = false; bildirim = ["Şifren değişti. Yeni şifrenle giriş yapabilirsin."]; giris(); });
}
const not = (m, hata) => { const f = $("#gf .fb"); if (f) { f.textContent = m; f.className = "fb " + (hata ? "b" : "g"); } };
(async () => {
  if (ACIK || !al("sinif4-uye")) menuCiz(); else $("#ust").hidden = false;
  if (ACIK) return; /* yerel.js başlatır */ if (!SB) return App.basla();
  const tur = GELEN.get("type"); let mesaj = "", hata = 0;
  if (GELEN.get("error")) { mesaj = "Bu bağlantı kullanılmış veya süresi dolmuş. Giriş yapmayı dene."; hata = 1; }
  const eski = al("sinif4-uye"), kayitli = al(`sb-${new URL(AYAR.url).hostname.split(".")[0]}-auth-token`);
  // Bütün betikler hazır olunca çizilir (uyelik.js'ten sonra gelenler de gerekir).
  if (document.readyState !== "complete") await new Promise(t => addEventListener("DOMContentLoaded", t, { once: true }));
  if (eski && kayitli && !GELEN.get("access_token") && !GELEN.get("error")) {
    // Açılışta bekletme: kayıtlı üyeyle hemen çiz; oturum yenileme ve sunucu denetimi arkadan yapılır.
    App.uye = eski; App.bagla(eski.id, null); menuCiz(); App.kisi?.ust(); App.basla();
    let deneme = 0;
    const dene = async () => {
      try {
        const { data, error } = await SB.auth.getSession();
        if (!data.session) { if (error?.name === "AuthRetryableFetchError") throw AG(); throw new Hata("Oturumun kapanmış. Yeniden giriş yap."); }
        acik = (await api("ben")).acik; iceri(await uyeAl());
      } catch (x) {
        if (!App.uye) return;
        if (x.ag) { const t = setTimeout(tekrar, Math.min(3e5, 15e3 * 2 ** deneme++)); function tekrar() { clearTimeout(t); removeEventListener("online", tekrar); dene(); } return addEventListener("online", tekrar); }
        await cikisYap(); bildirim = [x.message, 1]; disari();
      }
    };
    return dene();
  }
  const session = (await SB.auth.getSession()).data.session;
  if (GELEN.get("access_token") || GELEN.get("error")) history.replaceState(null, "", GERI);
  if (session && tur === "recovery") { yenileme = true; return App.basla(); }
  if (session) {
    try { acik = (await api("ben")).acik; iceri(await uyeAl()); }
    catch (x) { if (x.ag && eski) { App.uye = eski; App.bagla(eski.id, null); menuCiz(); addEventListener("online", async () => { try { iceri(await uyeAl()); } catch (y) { if (!y.ag) disari(); } }, { once: true }); } else { await cikisYap(); ayarla("sinif4-uye", null); mesaj = tur === "signup" ? "E-posta adresin doğrulandı. " + x.message : x.message; hata = tur !== "signup"; } }
  } else if (eski && !navigator.onLine) { App.uye = eski; App.bagla(eski.id, null); menuCiz(); }
  else { ayarla("sinif4-uye", null); api("acik").then(j => { acik = j.acik; }, () => {}); App.ayarAl?.(); } // giriş ekranı cevabı beklemez
  if (mesaj) bildirim = [mesaj, hata];
  App.basla();
})();
// yerel.js aynı ekran parçalarını kullanır.
App.parca = { hesap, ayriIstemci: () => window.supabase.createClient(AYAR.url, AYAR.anahtar, { auth: { persistSession: false, autoRefreshToken: false, storageKey: "emir-yeni-uye" } }), SB, form, ikAlan, BASLIK, METIN, sahne, gozlu, sekmeler, botKur, kurKutu, kutular, dkYaz, Hata };
// Korumalı çerçevelerde serviceWorker'a erişmek hata verebilir; uygulama onsuz da çalışır.
try { if (document.querySelector("link[rel=manifest]")) {
  // Önbellek, sayfa tam açıldıktan sonra kurulur; ilk açılışın indirmesini yavaşlatmaz.
  const kur_ = () => setTimeout(() => navigator.serviceWorker?.register("sw.js").catch(() => {}), 2500);
  document.readyState === "complete" ? kur_() : addEventListener("load", kur_, { once: true });
} } catch {}
}
