// Sunucu bağlı değilken (ayar.js boş) üyelik bu cihazda tutulur: kayıt, giriş ve çalışma kayıtları cihazdan dışarı çıkmaz.
{
if (!AYAR.url || !AYAR.anahtar) {
const { $, app, esc } = App, { form, ikAlan, tanitim, kurKutu, kutular, dkYaz, Hata } = App.parca;
const oku = (k, y) => { try { return JSON.parse(localStorage.getItem(k)) ?? y; } catch { return y; } };
const yaz = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const uyeler = () => oku("emir-uyeler", []), kayitlar = id => ({ gun: {}, test: [], ...oku("emir-kayit-" + id, {}) });
const bugun = (t = new Date()) => `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`;
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
async function ozetle(sifre, tuz) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(sifre), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(tuz), iterations: 100000 }, k, 256));
}
// ---- Mesajla onay: üye isteğini yöneticiye gönderir, yönetici imzalı bir onay koduyla yanıtlar. Sunucu gerekmez.
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const coz = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const yazi = s => new TextEncoder().encode(s), EC = { name: "ECDSA", namedCurve: "P-256" }, IMZA = { name: "ECDSA", hash: "SHA-256" };
const jwk = d => ({ kty: "EC", crv: "P-256", ...AYAR.yonetici, ...(d ? { d } : {}) });
const imzaVeri = u => yazi("emir|" + u.id + "|" + u.eposta);
async function imzala(u, d) { return "EMIRO." + b64(await crypto.subtle.sign(IMZA, await crypto.subtle.importKey("jwk", jwk(d), EC, false, ["sign"]), imzaVeri(u))); }
async function gecerli(u, kod) {
  try { return await crypto.subtle.verify(IMZA, await crypto.subtle.importKey("jwk", jwk(), EC, false, ["verify"]), coz(kod.slice(6)), imzaVeri(u)); } catch { return false; }
}
const istekKodu = u => "EMIRI." + b64(yazi(JSON.stringify({ i: u.id, a: u.ad, e: u.eposta })));
const yoneticiMi = () => !!oku("emir-yonetici", null);
let bekleyen = null;
function paylas(el, metin) {
  el.innerHTML = `<div class="row">${navigator.share ? '<button type="button" class="pri" data-p="share">Gönder</button>' : ""}<a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(metin)}">WhatsApp</a><a class="btn" href="mailto:?subject=${encodeURIComponent("EMİR üyelik")}&body=${encodeURIComponent(metin)}">E-posta</a><button type="button" data-p="copy">Kopyala</button></div>`;
  el.onclick = async e => { const t = e.target.dataset.p; if (!t) return; try { if (t === "share") await navigator.share({ text: metin }); else { await navigator.clipboard.writeText(metin); e.target.textContent = "Kopyalandı"; } } catch {} };
}
function bekle() {
  const u = bekleyen;
  app.innerHTML = `<div style="background:var(--sky)"><div class="gir">${tanitim()}<div class="kut"><h2 style="margin-top:0">Onay bekleniyor</h2><p>Merhaba ${esc(u.ad)}. Uygulamanın açılması için yöneticinin onayı gerekiyor.</p>
  <h3>1. İsteğini yöneticiye gönder</h3><div id="pay"></div><h3>2. Gelen onay kodunu yapıştır</h3><form id="of"><label class="al" for="kod">Onay kodu (mesajın tamamını yapıştırabilirsin)<input id="kod" name="kod" required autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="pri">Uygulamayı aç</button><div class="fb" aria-live="polite"></div></form>
  <div class="row"><button id="vaz">Başka hesapla giriş</button></div><details><summary style="min-height:44px;font-weight:700;cursor:pointer">Yöneticiyim</summary><form id="yf">${ikAlan("kilit", "anahtar", "Yönetici anahtarı", 'type="password" autocomplete="off"')}<button>Yönetici olarak aç</button><div class="fb" aria-live="polite"></div></form></details></div></div></div>`;
  paylas($("#pay"), "EMİR üyelik onayı istiyorum.\nAd: " + u.ad + "\nE-posta: " + u.eposta + "\n\n" + istekKodu(u));
  $("#vaz").onclick = cik;
  form($("#of"), async v => { const kod = v.kod.match(/EMIRO\.[\w-]+/)?.[0]; if (!kod || !await gecerli(u, kod)) throw new Hata("Bu kod geçerli değil. Kendi isteğine gelen kodu eksiksiz yapıştır."); await onayla(u, kod); });
  form($("#yf"), async v => {
    const d = v.anahtar.match(/EMIRY\.([\w-]+)/)?.[1]; let kod = "";
    try { kod = await imzala(u, d); } catch {}
    if (!d || !await gecerli(u, kod)) throw new Hata("Yönetici anahtarı yanlış.");
    yaz("emir-yonetici", d); await onayla(u, kod);
  });
}
async function onayla(u, kod) { yaz("emir-uyeler", uyeler().map(x => x.id === u.id ? { ...x, onay: kod } : x)); await gir({ ...u, onay: kod }); location.hash = ""; App.git(); }
function onayS() {
  const liste = () => { const L = oku("emir-onaylanan", []); $("#onl").innerHTML = L.length ? `<ul class="les">${L.slice().reverse().map(x => `<li><b>${esc(x.a)}</b><br><small>${esc(x.e)}, ${new Date(x.z).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</small></li>`).join("")}</ul>` : "<p>Henüz kimseyi onaylamadın.</p>"; };
  app.innerHTML = `<div class="w nar"><h1>Üyelik onayı</h1><p>Sana gelen isteği (mesajın tamamını) aşağıya yapıştır.</p><form id="if"><label class="al" for="istek">Gelen istek<input id="istek" name="istek" required autocomplete="off" spellcheck="false"></label><button class="pri">İsteği göster</button><div class="fb" aria-live="polite"></div></form><div id="kim"></div><h2>Onayladıkların</h2><div id="onl"></div></div>`;
  liste();
  form($("#if"), async v => {
    $("#kim").innerHTML = ""; let r; try { r = JSON.parse(new TextDecoder().decode(coz(v.istek.match(/EMIRI\.([\w-]+)/)[1]))); } catch {}
    if (!r || typeof r.i !== "string" || typeof r.a !== "string" || typeof r.e !== "string") throw new Hata("Bu metinde geçerli bir istek yok. Mesajın tamamını yapıştır.");
    $("#kim").innerHTML = `<div class="cl"><h3>${esc(r.a)}</h3><p>${esc(r.e)}</p><div class="row"><button class="pri" id="ony">Onayla</button></div><div id="sonuc"></div></div>`;
    $("#ony").onclick = async () => {
      const kod = await imzala({ id: r.i, eposta: r.e }, oku("emir-yonetici", ""));
      yaz("emir-onaylanan", [...oku("emir-onaylanan", []).filter(x => x.e !== r.e), { a: r.a, e: r.e, z: Date.now() }]); liste();
      $("#ony").disabled = true; $("#sonuc").innerHTML = `<p class="tip">Onaylandı. Bu kodu ${esc(r.a)} adlı üyeye gönder.</p><div id="pay"></div>`;
      paylas($("#pay"), "EMİR üyeliğin onaylandı. Bu mesajın tamamını kopyalayıp uygulamadaki onay kodu kutusuna yapıştır:\n\n" + kod);
    };
    return "";
  });
}
// ---- Kayıt tutma
function ekle(alan, n) { if (!App.uye || !n) return; const k = kayitlar(App.uye.id), g = k.gun[bugun()] ||= { sn: 0, dinle: 0, soru: 0 }; g[alan] += n; yaz("emir-kayit-" + App.uye.id, k); }
let hareket = Date.now(); for (const x of ["pointerdown", "keydown", "scroll", "touchstart"]) addEventListener(x, () => { hareket = Date.now(); }, { passive: true });
setInterval(() => { if (document.hidden) return; if (Ses.durum === "oku") ekle("dinle", 1); if (App.ders() && (Date.now() - hareket < 18e4 || Ses.durum === "oku")) ekle("sn", 1); }, 1000);
App.cevap = () => ekle("soru", 1);
App.test = t => { if (!App.uye) return; const k = kayitlar(App.uye.id); k.test = [...k.test, { ad: t.ad, d: t.d, n: t.n, z: Date.now() }].slice(-100); yaz("emir-kayit-" + App.uye.id, k); };
function toplam(id) {
  const k = kayitlar(id), G = Object.values(k.gun), top = (l, a) => l.reduce((n, x) => n + (x[a] || 0), 0);
  return { bugun: k.gun[bugun()]?.sn || 0, sn: top(G, "sn"), dinle: top(G, "dinle"), cevap: top(G, "soru"), test: k.test.length, dogru: top(k.test, "d"), soru: top(k.test, "n") };
}
// ---- Oturum
function menu() { $("#ust").hidden = !App.uye; App.menu([["deneme", "Deneme"], ["yanlislar", "Yanlışlarım"], ["ilerleme", "İlerlemem"], ...(yoneticiMi() ? [["onay", "Onay"]] : []), ["uyeler", "Üyeler"], ["hesap", "Hesabım"]]); }
async function gir(u) {
  yaz("emir-oturum", u.id);
  if (!await gecerli(u, u.onay || "")) { bekleyen = u; App.uye = null; menu(); return; }
  bekleyen = null;
  // Üyelikten önce bu cihazda biriken ilerleme ilk üyeye geçer.
  try { const eski = localStorage.getItem("sinif4-v1"); if (eski && !localStorage.getItem("sinif4-v1-" + u.id)) { localStorage.setItem("sinif4-v1-" + u.id, eski); localStorage.removeItem("sinif4-v1"); } } catch {}
  App.uye = { id: u.id, ad: u.ad, rol: "ogrenci" }; App.bagla(u.id, null); menu();
}
function cik() { bekleyen = null; App.uye = null; yaz("emir-oturum", null); App.bagla(null, null); menu(); location.hash = ""; App.git(); }
// ---- Ekranlar
function giris(sek) {
  const kayit = sek === "kayit" || !uyeler().length;
  const eposta = ikAlan("mail", "eposta", "E-posta adresi", 'type="email" maxlength="100" autocomplete="email" autocapitalize="off" spellcheck="false"');
  app.innerHTML = `<div style="background:var(--sky)"><div class="gir">${tanitim()}<form id="gf"><div class="row" style="margin-top:0"><button type="button" id="sg" aria-pressed="${!kayit}">Giriş yap</button><button type="button" id="sk" aria-pressed="${kayit}">Kayıt ol</button></div>
  ${kayit ? ikAlan("kisi", "ad", "Adı", 'maxlength="40" autocomplete="given-name"') + ikAlan("kisi", "soyad", "Soyadı", 'maxlength="40" autocomplete="family-name"') : ""}${eposta}${ikAlan("kilit", "sifre", "Şifre", `type="password" minlength="${kayit ? 6 : 1}" maxlength="100" autocomplete="${kayit ? "new-password" : "current-password"}"`, kayit ? "En az 6 karakter." : "")}
  <button class="pri">${kayit ? "Kayıt ol" : "Giriş yap"}</button><p class="not">Hesabın yalnızca bu cihazda tutulur. Başka telefonda yeniden kayıt olman gerekir.</p><div class="fb" aria-live="polite"></div></form></div></div>
  <div class="w" style="max-width:1020px;display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))">${kurKutu()}<div class="kut"><h3>Görünüm</h3>${App.gorunumKutu()}</div></div>`;
  $("#sg").onclick = () => giris(); $("#sk").onclick = () => giris("kayit");
  form($("#gf"), async v => {
    const email = v.eposta.trim().toLowerCase(), L = uyeler(); let u = L.find(x => x.eposta === email);
    if (kayit) {
      if (u) throw new Hata("Bu e-posta adresi bu cihazda zaten kayıtlı. Giriş yap.");
      const tuz = hex(crypto.getRandomValues(new Uint8Array(16)));
      u = { id: "y" + tuz.slice(0, 12), ad: (v.ad.trim() + " " + v.soyad.trim()).trim(), eposta: email, tuz, ozet: await ozetle(v.sifre, tuz), kayit: Date.now() };
      if (!yaz("emir-uyeler", [...L, u])) throw new Hata("Cihaz kayda izin vermiyor. Gizli sekmede olmadığından emin ol.");
    } else if (!u || u.ozet !== await ozetle(v.sifre, u.tuz)) throw new Hata("E-posta adresi veya şifre yanlış.");
    await gir(u); location.hash = ""; App.git();
  });
}
function hesap() {
  const u = uyeler().find(x => x.id === App.uye.id), k = kayitlar(u.id);
  const gunler = Array.from({ length: 7 }, (_, i) => { const t = new Date(); t.setDate(t.getDate() - i); return [t, { sn: 0, dinle: 0, soru: 0, ...k.gun[bugun(t)] }]; });
  app.innerHTML = `<div class="w nar"><h1>${esc(u.ad)}</h1><p>${esc(u.eposta)}</p><div class="say">${kutular(toplam(u.id))}</div>
  <h2>Son 7 gün</h2><ul class="les">${gunler.map(([t, g]) => `<li><b>${t.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}</b><br>${dkYaz(g.sn)} çalışma, ${dkYaz(g.dinle)} dinleme, ${g.soru} soru</li>`).join("")}</ul>
  <h2>Son testler</h2>${k.test.length ? `<ul class="les">${k.test.slice(-20).reverse().map(t => `<li><b>${+t.d} / ${+t.n}</b> ${esc(t.ad)}, ${new Date(t.z).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</li>`).join("")}</ul>` : "<p>Henüz test çözmedin.</p>"}
  <h2>Görünüm</h2>${App.gorunumKutu()}<h2>Uygulama</h2>${kurKutu() || "<p>Uygulama bu cihazda yüklü.</p>"}<h2>Oturum</h2><div class="row"><button id="ck">Çıkış yap</button></div>
  <details><summary class="teh" style="min-height:44px;font-weight:700;cursor:pointer">Hesabımı sil</summary><form id="df"><p>Bu cihazdaki bütün ilerlemen ve kayıtların silinir, geri getirilemez.</p>${ikAlan("kilit", "onay", "Onaylamak için şifreni yaz", 'type="password" autocomplete="current-password"')}<button class="teh">Hesabımı kalıcı olarak sil</button><div class="fb" aria-live="polite"></div></form></details></div>`;
  $("#ck").onclick = cik;
  form($("#df"), async v => { if (await ozetle(v.onay, u.tuz) !== u.ozet) throw new Hata("Şifre yanlış."); yaz("emir-uyeler", uyeler().filter(x => x.id !== u.id)); yaz("emir-kayit-" + u.id, null); yaz("sinif4-v1-" + u.id, null); cik(); });
}
function uyelerS() {
  app.innerHTML = `<div class="w"><h1>Üyeler</h1><p>Bu cihazda kayıtlı üyeler.</p>${uyeler().map(u => { const o = toplam(u.id); return `<div class="uy"><span><span class="${u.id === App.uye.id ? "on" : ""}">${esc(u.ad)}</span><small>${u.id === App.uye.id ? "Şu an açık" : "Kayıt: " + new Date(u.kayit).toLocaleDateString("tr-TR")}</small></span><span>${dkYaz(o.bugun)}<small>bugün</small></span><span>${dkYaz(o.sn)}<small>toplam</small></span><span>${dkYaz(o.dinle)}<small>dinleme</small></span><span>${o.cevap}<small>soru</small></span><span>${o.test}<small>test</small></span><span>${o.soru ? "%" + Math.round(o.dogru / o.soru * 100) : "-"}<small>başarı</small></span></div>`; }).join("")}</div>`;
}
function gizlilik() {
  app.innerHTML = `<div class="w nar"><a class="btn" href="#ana">Geri dön</a><h1 style="margin-top:18px">Gizlilik</h1><ul class="les" style="margin-top:18px"><li>Ad, soyad, e-posta, şifre özeti ve çalışma kayıtların yalnızca bu cihazın tarayıcısında saklanır; hiçbir sunucuya gönderilmez. Onay isteğini gönderdiğinde adın ve e-posta adresin, seçtiğin mesaj uygulamasıyla yöneticiye iletilir.</li><li>Bu cihazı kullanan diğer kişiler Üyeler sayfasında adını ve çalışma özetini görebilir.</li><li>Tarayıcı verilerini silersen hesabın ve kayıtların da silinir.</li></ul></div>`;
}
$("#gz").hidden = false;
App.sayfa = { hesap, uyeler: uyelerS, ...(AYAR.yonetici ? { onay: () => yoneticiMi() ? onayS() : hesap() } : {}) };
App.kapi = h => { if (h === "gizlilik") { gizlilik(); return true; } if (!App.uye) { bekleyen ? bekle() : giris(); return true; } return false; };
const acik = uyeler().find(x => x.id === oku("emir-oturum"));
(async () => { if (acik) await gir(acik); else menu(); App.basla(); })();
}
}
