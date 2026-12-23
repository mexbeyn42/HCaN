// Yönetici ayarları: gruba ya da tek üyeye bölüm kapatma, bakım modu, karşılama yazısı, Google bot doğrulaması (supabase/yonetim.sql).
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
const oku = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, yaz = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
let A = oku(SAKLA);
const kapali = () => !App.uye || App.uye.rol === "yonetici" ? [] : [...new Set([...(A.site?.kapali?.[App.uye.rol] || []), ...(A.kim === App.uye.id ? A.benim || [] : [])])];
App.acikMi = b => !kapali().includes(b);
App.oyunAcik = id => App.acikMi(masa(id) ? "masa" : "oyun");
const hepsiKapali = () => !App.acikMi("masa") && !App.acikMi("oyun");
// Kapalı bölümün bağlantıları nerede olursa olsun gizlenir; kural saklanır, sonraki açılışta ilk çizimden önce uygulanır (index.html).
function gizle() {
  const K = kapali(), l = B.filter(b => K.includes(b[0])).flatMap(b => b[5]()); if (hepsiKapali()) l.push('a[href="#oyunlar"]');
  const css = l.length ? l.join(",") + "{display:none!important}" : ""; let s = $("#kpl"); if (!s) { s = document.createElement("style"); s.id = "kpl"; document.head.append(s); } if (s.textContent !== css) s.textContent = css; yaz(STIL, css); return css;
}
const kart = (sg, ad, m, dugme) => { app.innerHTML = `<div class="w nar"><div class="ypk">${simge(sg)}<h1>${ad}</h1><p>${m}</p>${dugme}</div></div>`; };
/** Kapalı sayfaysa bilgi kartını çizer ve true döner. */
App.engel = h => {
  if (!App.uye || App.uye.rol === "yonetici") return false;
  if (A.site?.bakim && !/^(gizlilik|iletisim|gorunum|profil)/.test(h)) { kart("kilit", "Kısa bir bakım arası", esc(A.site.bakimyazi || "Uygulama yenileniyor. Biraz sonra yeniden gel."), '<button type="button" class="pri" id="ybk">Yeniden dene</button>'); $("#ybk").onclick = () => al().then(() => App.git()); return true; }
  const K = kapali(), b = B.find(b => K.includes(b[0]) && b[4](h)); if (!b && !(h === "oyunlar" && hepsiKapali())) return false;
  kart("kilit", "Bu bölüm sana kapalı", `<b>${b ? b[1] : "Oyunlar"}</b> bölümünü yönetici kapattı. Açılmasını istersen ona yazabilirsin.`, `<div class="row"><a class="btn pri" href="#ana">Derslere dön</a><a class="btn" href="#iletisim">Yöneticiye yaz</a></div>`); return true;
};
/** Ayarları sunucudan alır. SQL kurulmamışsa her şey açık kalır. */
async function al() {
  if (!SB) return; const kim = App.uye?.id, { data, error } = await SB.rpc("emir_ayar", { i: "al", v: {} }); if (error) { if (error.code === "PGRST202") al.yok = true; return; } if (kim !== App.uye?.id) return;
  al.yok = false; const once = gizle() + !!A.site?.bakim, g = JSON.stringify([App.site?.baslik, App.site?.metin]); A = { kim, site: data.site || {}, benim: data.benim || [] }; yaz(SAKLA, JSON.stringify(A)); App.site = A.site; App.botAnahtar = data.bot || "";
  if (!App.uye) { App.parca.botKur(); const y = document.querySelector(".krs-y"); if (y && g !== JSON.stringify([A.site.baslik, A.site.metin])) App.karsiYaz?.(y); return; }
  if (once !== gizle() + !!A.site.bakim && !document.body.classList.contains("oyunda") && !app.querySelector("#soru,textarea:focus,input:focus")) App.git(false); // yönetici ayarı değiştirdi
}
App.ayarAl = al; App.site = A.site; if (App.uye) gizle(); // üye henüz belli değilse saklanan kural yerinde kalır
setInterval(() => { if (App.uye && !al.yok && !document.hidden) al(); }, 9e4); document.addEventListener("visibilitychange", () => { if (App.uye && !document.hidden) al(); });

// ---- Panel sekmeleri
const rpc = async (i, v) => { const { data, error, status } = await SB.rpc("emir_ayar", { i, v: v || {} }); if (!error) return data; if (error.code === "PGRST202") al.yok = true; throw new Error(error.code === "PGRST202" ? "Bu özellik henüz kurulmadı." : !status ? "İnternet bağlantısı yok." : /^(P0001|PT4)/.test(error.code) ? error.message : "Sunucuda bir sorun oldu."); };
const kur = `<div class="tip"><b>Bir kez kurulması gerekiyor.</b><br>1. <a href="${YOL}" target="_blank" rel="noopener">Kurulum dosyasını aç</a>, tamamını kopyala.<br>2. <a href="${EDITOR}" target="_blank" rel="noopener">SQL Editor'ü aç</a>, yapıştır, <b>Run</b>'a bas.<br>3. Bu sayfayı yenile.</div>`;
const hazir = async yp => { await al(); if (!yp.isConnected) return false; if (al.yok) { yp.innerHTML = kur; return false; } return true; };
const dg = (ad, ac, etiket) => `<label class="ac-k"><input type="checkbox" role="switch" name="${ad}" ${ac ? "checked" : ""} aria-label="${etiket}"><i></i></label>`;
const SEKME = {
  async erisim(yp) {
    if (!await hazir(yp)) return; const K = A.site.kapali || {};
    yp.innerHTML = `<h2>Kim nereye girebilir?</h2><p>Düğme yeşilse bölüm o gruba açıktır. Kapattığın bölüm menüden, ana sayfadan ve bağlantılardan kalkar. Yöneticiye her yer açıktır.</p>
    <form id="ye"><div class="yet" role="table" aria-label="Bölüm yetkileri"><div class="yet-b" role="row"><span role="columnheader">Bölüm</span>${GRUP.map(([, a]) => `<span role="columnheader">${a}</span>`).join("")}</div>${B.map(([k, ad, ac, sg]) => `<div role="row"><span role="cell">${simge(sg)}<span><b>${ad}</b><small>${ac}</small></span></span>${GRUP.map(([g, a]) => `<span role="cell">${dg(g + "|" + k, !(K[g] || []).includes(k), `${ad}, ${a}`)}</span>`).join("")}</div>`).join("")}</div>
    <div class="row">${GRUP.map(([g, a]) => `<button type="button" data-hep="${g}">${a}: hepsini aç</button>`).join("")}</div><button class="pri">Yetkileri kaydet</button><div class="fb" aria-live="polite"></div></form>
    <h2>Tek bir üyeye özel</h2><p>Yalnız bir üyeye bölüm kapatmak için <b>Üyeler</b> sekmesinde üyeye dokun; sayfasının altında <b>Bölüm yetkileri</b> var.</p>`;
    const f = $("#ye"); f.querySelectorAll("[data-hep]").forEach(b => b.onclick = () => { f.querySelectorAll(`[name^="${b.dataset.hep}|"]`).forEach(x => x.checked = true); });
    f.oninput = () => { const m = f.querySelector(".fb"); m.className = "fb"; m.textContent = "Değişiklik var. Kaydetmeyi unutma."; };
    form(f, async () => { const kapali = Object.fromEntries(GRUP.map(([g]) => [g, B.map(b => b[0]).filter(k => !f.elements[g + "|" + k].checked)])); await rpc("kapat", { kapali }); A.site.kapali = kapali; return "Kaydedildi. Üyelerde en geç bir buçuk dakikada uygulanır."; });
  },
  async acilis(yp) {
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
    $("#yo").onclick = async x => { x.target.disabled = true; x.target.textContent = "Yenileniyor…"; try { for (const k of await caches.keys()) await caches.delete(k); for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch {} location.reload(); };
  }
};
App.yonetim = {
  sekmeler: [["erisim", "Yetkiler"], ["acilis", "Karşılama"], ["guvenlik", "Güvenlik"]], ciz: (k, yp) => SEKME[k](yp),
  /** Panelden eklenen üye, yönetici eklediği için Google kutusuna takılmaz. */
  botGec: async b => { if (b.bk && !al.yok) await rpc("bot-gec", { k: b.bk }).catch(() => {}); return b; },
  async uye(el, u) {
    if (u.rol === "yonetici") { el.innerHTML = "<p>Yöneticiye her yer açıktır.</p>"; return; } let l; try { l = (await rpc("uye", { id: u.id })).l; } catch (x) { el.innerHTML = al.yok ? kur : `<p class="tip">${esc(x.message)}</p>`; return; }
    const G = (A.site.kapali || {})[u.rol] || []; el.innerHTML = `<p>Yalnız bu üyeye kapatmak istediğin bölümün düğmesini kapat.</p><form class="yuy">${B.map(([k, ad]) => `<label class="ac-s">${dg(k, !l.includes(k) && !G.includes(k), ad)}<b>${ad}</b>${G.includes(k) ? "<small>Grubuna kapalı</small>" : ""}</label>`).join("")}<button class="pri">Kaydet</button><div class="fb" aria-live="polite"></div></form>`;
    const f = el.querySelector("form"); B.forEach(([k]) => { if (G.includes(k)) f.elements[k].disabled = true; });
    form(f, async () => { await rpc("uye-yaz", { id: u.id, l: B.map(b => b[0]).filter(k => f.elements[k].disabled ? l.includes(k) : !f.elements[k].checked) }); return "Kaydedildi."; });
  }
};
}
