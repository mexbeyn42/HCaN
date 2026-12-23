// Üyeler arası mesajlar ve kayıt koruması.
{
const { $, app, esc } = App, { SB, form } = App.parca;
const ROL = { ogrenci: "Öğrenci", ebeveyn: "Veli", ogretmen: "Öğretmen", yonetici: "Yönetici" };
async function rpc(i, v) {
  const { data, error } = await SB.rpc("emir_sohbet", { i, v: v || {} });
  if (!error) return data;
  throw new Error(error.code === "PGRST202" ? "Bu bölüm henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene.");
}
const kurulum = x => esc(x.message) + (App.uye?.rol === "yonetici" && /kurulmadı/.test(x.message) ? " supabase/mesaj-koruma.sql dosyasını çalıştır." : "");
const resimHam = k => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(k.foto || "") ? `<img class="av" src="${k.foto}" alt="">` : `<span class="av" aria-hidden="true">${esc((k.ad || "?").charAt(0).toLocaleUpperCase("tr"))}</span>`;
const resim = k => App.kisi?.nokta(k.id, resimHam(k)) || resimHam(k);
const ad = k => `<span class="nk nk-${ROL[k.rol] ? k.rol : "ogrenci"}">${esc(k.nick || k.ad)}</span>${k.nick && k.nick !== k.ad ? ` <small>(${esc(k.ad)})</small>` : ""}`;
const saat = z => new Date(z * 1e3).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const satir = (k, alt, ek = "") => `<a class="cl row" style="margin-top:8px;text-decoration:none" href="#sohbet-${esc(k.id)}">${resim(k)}<span style="flex:1;min-width:0">${ad(k)}<br><small>${alt}</small></span>${ek}</a>`;

// Oyun daveti içeren mesajda katılma düğmesi (oyun-oda.js "Oda kodu: XXXXXX" yazar)
const davet = m => { const k = /Oda kodu: ([A-Z2-9]{6})(?![A-Z0-9])/.exec(m)?.[1]; return k ? `<p><a class="btn pri" href="#oda-${k}">Oyuna katıl</a></p>` : ""; };

// Profilini görme yetkin olmayan üyenin kısa kartı
async function kart(el, id) {
  try {
    const k = await rpc("kart", { id });
    el.innerHTML = k.id ? `<div class="pk">${resim(k).replace('class="av"', 'class="av buyuk"')}<div><h2 style="margin:0">${ad(k)}</h2><p style="margin:4px 0">${ROL[k.rol]}</p></div></div><p><a class="btn pri" href="#sohbet-${esc(k.id)}">Mesaj gönder</a></p>` : "<p>Üye bulunamadı.</p>";
  } catch (x) { el.innerHTML = `<p>${kurulum(x)}</p>`; }
}

async function liste() {
  const yon = App.uye.rol === "yonetici";
  app.innerHTML = `<div class="w nar"><h1>Mesajlar</h1><p class="not">Güvenliğin için yönetici mesajları görebilir. Adres, telefon, şifre paylaşma. Seni rahatsız eden olursa şikâyet et.</p>
    <label class="al" for="ka">Yeni mesaj: üyenin adını yaz<input id="ka" type="search" autocomplete="off" placeholder="En az 2 harf"></label><div id="ks"></div>
    <div id="bk"></div><h2>Konuşmaların</h2><div id="kl"><p>Yükleniyor...</p></div>${yon ? `<p style="margin-top:18px"><a class="btn" href="#sohbet-denetim">Mesaj denetimi</a></p>` : ""}</div>`;
  bildirimKutu($("#bk"));
  let bekle;
  $("#ka").oninput = e => {
    clearTimeout(bekle); const q = e.target.value.trim(), el = $("#ks");
    if (q.length < 2) { el.innerHTML = ""; return; }
    bekle = setTimeout(async () => { try { const l = (await rpc("kisiler", { q })).l; if ($("#ka")?.value.trim() === q) el.innerHTML = l.map(k => satir(k, ROL[k.rol])).join("") || "<p>Bu adda üye yok.</p>"; } catch (x) { el.innerHTML = `<p class="tip">${kurulum(x)}</p>`; } }, 350);
  };
  try {
    const j = await rpc("konusmalar"), el = $("#kl"); if (!el) return;
    el.innerHTML = (j.acik ? "" : `<p class="tip">Üyeler arası mesajlaşma şu an kapalı.</p>`) + (j.l.map(k => satir(k, esc(k.metin.slice(0, 60)) + " · " + saat(k.zaman), +k.yeni ? `<b class="rozet">${+k.yeni}</b>` : "")).join("") || "<p>Henüz mesajın yok.</p>");
    sayiYenile();
  } catch (x) { if ($("#kl")) $("#kl").innerHTML = `<p class="tip">${kurulum(x)}</p>`; }
}

let zamanlayici = 0;
async function konusma(id) {
  clearInterval(zamanlayici);
  app.innerHTML = `<div class="w nar"><div id="sb"></div><div id="sm" class="konusma"><p>Yükleniyor...</p></div>
    <form id="sf"><label class="al" for="sy">Mesajın<textarea id="sy" name="metin" rows="3" maxlength="500"></textarea></label><label class="al" for="sd2" id="dl" hidden>Resim ya da PDF ekle (en çok 5 MB)<input id="sd2" type="file" accept="image/*,application/pdf"></label><button class="pri">Gönder</button><div class="fb" aria-live="polite"></div></form><div class="row" id="se"></div></div>`;
  const adres = location.hash; let imza = "", engelledim = false, sonGelen = -1;
  const ciz = async () => {
    let j; try { j = await rpc("mesajlar", { id }); } catch (x) { if (location.hash === adres && !imza) { $("#sm").innerHTML = `<p class="tip">${kurulum(x)}</p>`; $("#sf").hidden = true; } return; }
    if (location.hash !== adres || !$("#sm")) return;
    $("#dl").hidden = !(j.dosya || (j.dosya === false && App.uye.rol === "yonetici"));
    const yeni = JSON.stringify([j.l, j.engelledim]); if (yeni === imza) return; const gelen = Math.max(0, ...j.l.filter(m => !m.benim).map(m => +m.id)); if (sonGelen >= 0 && gelen > sonGelen) App.haber?.cal("mesaj"); sonGelen = gelen; imza = yeni; engelledim = j.engelledim;
    $("#sb").innerHTML = `<div class="pk">${resim(j.kisi)}<div><h2 style="margin:0">${ad(j.kisi)}</h2><small>${ROL[j.kisi.rol]}</small></div></div>`;
    $("#sm").innerHTML = j.l.map(m => `<div class="balon ${m.benim ? "benim" : ""}">${m.metin ? `<p>${esc(m.metin)}</p>${davet(m.metin)}` : ""}${ekKutu(m)}<small>${saat(m.zaman)}${m.benim ? "" : m.sikayet ? " · şikâyet edildi" : ` · <button type="button" class="kucuk" data-no="${+m.id}">Şikâyet et</button>`}</small></div>`).join("") || "<p>İlk mesajı sen yaz.</p>";
    $("#se").innerHTML = j.kisi.rol === "yonetici" ? "" : `<button type="button" id="en">${engelledim ? "Engeli kaldır" : "Bu üyeyi engelle"}</button>`;
    if ($("#en")) $("#en").onclick = async () => { if (!engelledim && !confirm("Bu üye sana mesaj gönderemesin mi?")) return; try { await rpc("engelle", { id, ac: engelledim ? "1" : "0" }); imza = ""; ciz(); } catch (x) { $("#sf .fb").textContent = x.message; } };
    ekleriAc($("#sm")).then(() => scrollTo(0, document.body.scrollHeight));
    scrollTo(0, document.body.scrollHeight);
  };
  $("#sm").onclick = async e => { const b = e.target.closest("[data-no]"); if (!b || !confirm("Bu mesaj yöneticiye şikâyet edilsin mi?")) return; try { await rpc("sikayet", { no: b.dataset.no }); imza = ""; ciz(); } catch (x) { b.textContent = x.message; } };
  form($("#sf"), async v => {
    const f = $("#sd2").files[0]; if (!f && !v.metin.trim()) throw new Error("Bir mesaj yaz ya da dosya seç.");
    const ek = f ? await yukleDosya(f) : {};
    await rpc("gonder", { id, metin: v.metin, ...ek }); haberVer(id); $("#sy").value = ""; $("#sd2").value = ""; imza = ""; await ciz(); return "";
  });
  // Yalnızca bu sayfa açık ve ekranda iken 5 saniyede bir bakılır.
  zamanlayici = setInterval(() => { if (location.hash !== adres) clearInterval(zamanlayici); else if (!document.hidden) ciz(); }, 5000);
  ciz();
}

async function denetim() {
  app.innerHTML = `<div class="w nar"><h1>Mesaj denetimi</h1><div id="dn"><p>Yükleniyor...</p></div></div>`;
  try {
    const j = await rpc("denetim"), el = $("#dn"); if (!el) return;
    el.innerHTML = `<p>Üyeler arası mesajlaşma: <b>${j.acik ? "açık" : "kapalı"}</b></p><div class="row"><button id="da">${j.acik ? "Mesajlaşmayı kapat" : "Mesajlaşmayı aç"}</button>${j.dosya === undefined ? "" : `<button id="dd">${j.dosya ? "Dosya göndermeyi kapat" : "Dosya göndermeyi aç"}</button>`}</div><p class="not">Şikâyet edilenler en üstte. Son 150 mesaj gösterilir.</p>` +
      (j.l.map(m => `<div class="cl" style="margin-top:8px">${m.sikayet ? `<b class="rozet">şikâyet</b> ` : ""}<a href="#uye-${esc(m.kimden_id)}">${esc(m.kimden)}</a> → ${esc(m.kime)} <small>${saat(m.zaman)}</small><p style="margin:6px 0">${esc(m.metin)}</p>${m.dosya ? ekKutu(m) : ""}<button class="teh" data-sil="${+m.id}">Sil</button></div>`).join("") || "<p>Henüz mesaj yok.</p>");
    ekleriAc(el);
    // Mesajı kalmamış dosyalar depodan temizlenir.
    rpc("yetim").then(y => y.l?.length && SB.storage.from("ek").remove(y.l)).catch(() => {});
    el.onclick = async e => {
      const b = e.target.closest("button"); if (!b) return; b.disabled = true;
      try { if (b.id === "da") await rpc("ayar", { acik: j.acik ? "0" : "1" }); else if (b.id === "dd") await rpc("dosya-ayar", { acik: j.dosya ? "0" : "1" }); else if (confirm("Mesaj kalıcı olarak silinsin mi?")) { const r = await rpc("sil", { no: b.dataset.sil }); if (r.dosya) await SB.storage.from("ek").remove([r.dosya]); } denetim(); } catch (x) { b.textContent = x.message; }
    };
  } catch (x) { if ($("#dn")) $("#dn").innerHTML = `<p class="tip">${kurulum(x)}</p>`; }
}

// ---- Üyeler listesi (üst menü). Gizleme yalnızca uygulama sahibinde.
let ara = "";
async function rehber() {
  app.innerHTML = `<div class="w"><h1>Üyeler</h1><label class="al" for="ra">Ada göre ara<input id="ra" type="search" autocomplete="off" value="${esc(ara)}"></label><div id="rl"><p>Yükleniyor...</p></div></div>`;
  let j; try { const { data, error } = await SB.rpc("emir_rehber", { i: "liste", v: {} }); if (error) throw new Error(error.code === "PGRST202" ? "Bu bölüm henüz kurulmadı." : "Bağlanılamadı. Biraz sonra yeniden dene."); j = data; }
  catch (x) { if ($("#rl")) $("#rl").innerHTML = `<p class="tip">${esc(x.message)}${App.uye?.rol === "yonetici" && /kurulmadı/.test(x.message) ? " supabase/uyeler-dosya.sql dosyasını çalıştır." : ""}</p>`; return; }
  const duz = t => String(t).toLocaleLowerCase("tr");
  const ciz = () => {
    const el = $("#rl"); if (!el) return;
    const L = j.l.filter(k => duz(k.ad + " " + k.nick).includes(duz(ara.trim())));
    el.innerHTML = `<p>${L.length} üye</p><div class="rehber">` + L.map(k => `<div class="cl uk ${k.gizli ? "gizli" : ""}"><a href="#profil${k.id === App.uye.id ? "" : "-" + esc(k.id)}">${resim(k)}<span>${ad(k)}<br><small>${ROL[k.rol]}${k.id === App.uye.id ? " (sen)" : ""}${k.gizli ? " · gizli" : ""}</small></span></a><div class="row">${k.id === App.uye.id ? "" : `<a class="btn pri" href="#sohbet-${esc(k.id)}">Mesaj</a>`}${j.sahip ? `<button type="button" data-g="${esc(k.id)}">${k.gizli ? "Göster" : "Gizle"}</button>` : ""}</div></div>`).join("") + "</div>" + (j.sahip ? `<p class="not">Gizlediğin üyeyi listede yalnızca sen görürsün.</p>` : "");
  };
  $("#ra").oninput = e => { ara = e.target.value; ciz(); };
  $("#rl").onclick = async e => {
    const b = e.target.closest("[data-g]"); if (!b) return; const k = j.l.find(x => x.id === b.dataset.g); b.disabled = true;
    const { error } = await SB.rpc("emir_rehber", { i: "gizle", v: { id: k.id, gizli: k.gizli ? "0" : "1" } });
    if (error) { b.textContent = "Olmadı"; return; } k.gizli = !k.gizli; ciz();
  };
  ciz();
}

// ---- Dosya ekleri: resim ve PDF, en çok 5 MB. Kapalı depoda durur.
const TUR = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "application/pdf": "pdf" };
// Fotoğraflar küçültülür; böylece konum gibi gizli bilgiler de dosyadan silinir.
async function hazirla(f) {
  if (f.type.startsWith("image/") && f.type !== "image/gif") {
    const img = new Image(), url = URL.createObjectURL(f);
    try { img.src = url; await img.decode(); } catch { throw new Error("Bu resim açılamadı."); } finally { URL.revokeObjectURL(url); }
    const c = document.createElement("canvas"), k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    f = new File([await new Promise(t => c.toBlob(t, "image/jpeg", 0.85))], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  }
  if (!TUR[f.type]) throw new Error("Yalnızca resim ve PDF gönderebilirsin.");
  if (f.size > 5242880) throw new Error("Dosya 5 MB'tan büyük olamaz.");
  return f;
}
async function yukleDosya(f) {
  f = await hazirla(f);
  const yol = App.uye.id + "/" + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join("") + "." + TUR[f.type];
  const { error } = await SB.storage.from("ek").upload(yol, f, { contentType: f.type });
  if (error) throw new Error("Dosya yüklenemedi. Günlük sınır 20 dosyadır; biraz sonra yeniden dene.");
  return { dosya: yol, dosya_ad: f.name.slice(0, 80) };
}
const adresler = new Map();
async function ekleriAc(el) {
  for (const x of el.querySelectorAll("[data-ek]")) {
    const yol = x.dataset.ek; let a = adresler.get(yol);
    if (!a || Date.now() - a.t > 3e6) { const { data } = await SB.storage.from("ek").createSignedUrl(yol, 3600); if (!data) { x.textContent = "Dosya açılamadı."; continue; } adresler.set(yol, a = { u: data.signedUrl, t: Date.now() }); }
    x.innerHTML = /\.pdf$/.test(yol) ? `<a class="btn" href="${esc(a.u)}" target="_blank" rel="noopener noreferrer">PDF aç: ${esc(x.dataset.ad)}</a>` : `<a href="${esc(a.u)}" target="_blank" rel="noopener noreferrer"><img src="${esc(a.u)}" alt="${esc(x.dataset.ad)}"></a>`;
  }
}
const ekKutu = m => m.dosya ? `<div class="ek" data-ek="${esc(m.dosya)}" data-ad="${esc(m.dosya_ad)}">Dosya yükleniyor...</div>` : "";

// ---- Okunmamış mesaj sayısı: profil resminde kırmızı rakam; mesaj okunana kadar kalır.
let bekleyen = []; let yeni = 0, yonetim = 0, kimde = null, bakiliyor = false;
try { const s = JSON.parse(localStorage.getItem("emir-okunmamis")); if (s) { kimde = s.kim; yeni = +s.yeni || 0; yonetim = +s.yonetim || 0; } } catch {}
const rozetKoy = (el, n, sinif) => { if (!el) return; let b = el.querySelector("." + sinif); if (!n) { b?.remove(); return; } if (!b) el.insertAdjacentHTML("beforeend", `<b class="rozet ${sinif}"></b>`), b = el.lastElementChild; const t = n > 99 ? "99+" : String(n); if (b.textContent !== t) b.textContent = t; };
function isaretle() {
  const n = yeni + yonetim;
  rozetKoy($('#app a.btn[href="#sohbet"]'), yeni, "r4");
  $("#ben")?.setAttribute("aria-label", "Profilim"); App.haber?.isaretle(n, yonetim, bekleyen);
}
async function sayiYenile() {
  if (!SB || !App.uye) { kimde = null; yeni = yonetim = 0; return; }
  if (document.hidden || bakiliyor) return;
  bakiliyor = true;
  try {
    const kim = App.uye.id; if (kimde !== kim) { yeni = yonetim = 0; kimde = kim; }
    const [n, y] = await Promise.all([rpc("okunmamis").then(j => +j.n).catch(() => yeni), SB.rpc("emir_ek", { i: "okunmamis", v: {} }).then(r => r.error ? yonetim : +r.data.n, () => yonetim)]);
    if (App.uye?.id !== kim) return;
    yeni = n; yonetim = y; try { localStorage.setItem("emir-okunmamis", JSON.stringify({ kim, yeni, yonetim })); } catch {} isaretle();
  } catch {} finally { bakiliyor = false; }
}
new MutationObserver(isaretle).observe($("#menu").parentElement, { childList: true, subtree: true });
new MutationObserver(isaretle).observe(app, { childList: true, subtree: true });
// Yönetici: onay bekleyen üye olunca uyarı çıkar; dokununca üyenin onay sayfası açılır.
let sonBakis = 0;
function bekleyenYaz() {
  const n = bekleyen.length; let k = $("#onayb");
  rozetKoy($('#ada a[href="#panel"]'), n, "r5");
  if (!n || location.hash === "#uye-" + bekleyen[0]?.id) { k?.remove(); return; }
  if (!k) { k = document.createElement("a"); k.id = "onayb"; k.setAttribute("role", "status"); document.body.append(k); }
  k.href = n === 1 ? "#uye-" + bekleyen[0].id : "#panel";
  const t = n === 1 ? `🔔 ${bekleyen[0].ad} üyelik onayı bekliyor. Dokun.` : `🔔 ${n} yeni üye onay bekliyor. Dokun.`; if (k.textContent !== t) k.textContent = t;
}
async function bekleyenBak(zorla) {
  if (!SB || App.uye?.rol !== "yonetici") { bekleyen = []; bekleyenYaz(); return; }
  if (document.hidden || (!zorla && Date.now() - sonBakis < 25e3)) return bekleyenYaz();
  sonBakis = Date.now();
  const r = await SB.rpc("emir", { i: "uyeler", v: {} }); if (!r.error) bekleyen = r.data.l.filter(x => x.durum === "bekliyor");
  bekleyenYaz(); isaretle();
}
setInterval(bekleyenBak, 7000); setTimeout(bekleyenBak, 2000);
document.addEventListener("visibilitychange", () => bekleyenBak(true));
addEventListener("hashchange", () => setTimeout(() => bekleyenBak(true), 800));

// Telefon bildirimine dokununca: onay bekleyen varsa onun sayfası, yoksa mesajlar.
App.sayfa.bildirim = async () => {
  app.innerHTML = `<div class="w nar"><p>Yükleniyor...</p></div>`; await bekleyenBak(true);
  location.replace(bekleyen.length === 1 ? "#uye-" + bekleyen[0].id : bekleyen.length ? "#panel" : "#sohbet");
};
// Yalnızca uygulama ekrandayken bakılır (pil dostu).
setInterval(sayiYenile, 7000); setTimeout(sayiYenile, 2500);
document.addEventListener("visibilitychange", sayiYenile);
addEventListener("hashchange", () => setTimeout(sayiYenile, 1200));

// ---- Uygulama kapalıyken telefona bildirim
const bayt = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const olur = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
async function cagir(govde) {
  const { data, error } = await SB.functions.invoke("bildir", { body: govde });
  if (error) throw new Error("Bildirim sunucusu henüz kurulmadı.");
  return data;
}
// Mesaj gittikten sonra karşı tarafa haber ver; olmazsa mesaj yine gitmiştir.
const haberVer = (id, kanal) => { cagir({ is: "gonder", id, kanal }).catch(() => {}); };
const abonelik = async () => olur() ? (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription() : null;
async function kaydet(a) { const { error } = await SB.rpc("emir_bildirim", { i: "abone", v: { e: a.endpoint } }); if (error) throw new Error(error.code === "PGRST202" ? "Bildirim bölümü henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı."); }
async function ac() {
  if (await Notification.requestPermission() !== "granted") throw new Error("Bildirim izni verilmedi. Telefonun ayarlarından bu site için bildirimlere izin ver.");
  const { k } = await cagir({ is: "anahtar" }), reg = await navigator.serviceWorker.ready;
  let a = await reg.pushManager.getSubscription();
  if (a && String(new Uint8Array(a.options.applicationServerKey || [])) !== String(bayt(k))) { await a.unsubscribe(); a = null; }
  a ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bayt(k) });
  await kaydet(a);
}
async function bildirimKutu(el) {
  if (!el) return;
  if (!olur()) { el.innerHTML = /iPhone|iPad/.test(navigator.userAgent) ? `<p class="tip">iPhone'da kapalıyken bildirim için: Safari'de Paylaş > "Ana Ekrana Ekle" yap, sonra uygulamayı o simgeden aç.</p>` : `<p class="not">Bu tarayıcı kapalıyken bildirim göndermeyi desteklemiyor.</p>`; return; }
  const acik = Notification.permission === "granted" && !!(await abonelik().catch(() => null));
  el.innerHTML = `<div class="cl"><p style="margin:0 0 8px"><b>Telefon bildirimi: ${acik ? "açık" : "kapalı"}</b><br><small>Uygulama kapalıyken yeni mesaj ya da onay bekleyen üye olursa haber verilir.</small></p><div class="row" style="margin:0">${acik ? `<button type="button" data-b="dene">Deneme bildirimi gönder</button><button type="button" data-b="kapat">Kapat</button>` : `<button type="button" class="pri" data-b="ac">Bildirimleri aç</button>`}</div><p class="fb" aria-live="polite"></p></div>`;
  el.onclick = async e => {
    const b = e.target.closest("[data-b]"); if (!b) return; const m = el.querySelector(".fb"); b.disabled = true; m.className = "fb"; m.textContent = "Bekle...";
    try {
      if (b.dataset.b === "ac") { await ac(); return bildirimKutu(el); }
      if (b.dataset.b === "kapat") { const a = await abonelik(); if (a) { await SB.rpc("emir_bildirim", { i: "birak", v: { e: a.endpoint } }); await a.unsubscribe(); } return bildirimKutu(el); }
      const r = await cagir({ is: "deneme" }); m.className = "fb " + (r.gonderildi ? "g" : "b"); m.textContent = r.gonderildi ? "Gönderildi. Birkaç saniye içinde gelmeli; uygulamayı arka plana alıp da deneyebilirsin." : "Gönderilemedi. Birkaç saniye sonra yeniden dene.";
    } catch (x) { m.className = "fb b"; m.textContent = x.message; }
    b.disabled = false;
  };
}
// Girişte bu cihazın aboneliği o anki üyeye bağlanır; çıkışta abonelik iptal edilir.
let bagli = null;
setInterval(async () => {
  const id = App.uye?.id || null; if (id === bagli) return; const once = bagli; bagli = id;
  const a = await abonelik().catch(() => null); if (!a) return;
  if (id) kaydet(a).catch(() => {}); else if (once) a.unsubscribe().catch(() => {});
}, 3000);

// ---- Kayıt koruması: sunucunun verdiği bulmacayı çöz (telefonda genellikle bir iki saniye)
function ozet(s) { // SHA-256'nın ilk 32 biti; bulmaca için yeterli (girdi 55 bayttan kısa)
  const K = [], H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  for (let n = 2; K.length < 64; n++) { let asal = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) asal = false; if (asal) K.push((Math.cbrt(n) % 1) * 2 ** 32 | 0); }
  const w = new Array(64).fill(0), r = (x, n) => x >>> n | x << (32 - n);
  for (let i = 0; i < s.length; i++) w[i >> 2] |= s.charCodeAt(i) << (24 - i % 4 * 8);
  w[s.length >> 2] |= 0x80 << (24 - s.length % 4 * 8); w[15] = s.length * 8;
  for (let i = 16; i < 64; i++) { const a = w[i - 15], b = w[i - 2]; w[i] = w[i - 16] + (r(a, 7) ^ r(a, 18) ^ a >>> 3) + w[i - 7] + (r(b, 17) ^ r(b, 19) ^ b >>> 10) | 0; }
  let [a, b, c, d, e, f, g, h] = H;
  for (let i = 0; i < 64; i++) {
    const t1 = h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] | 0, t2 = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
    h = g; g = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0;
  }
  return H[0] + a >>> 0;
}
let hazir = null;
async function coz() {
  const { data, error } = await SB.rpc("emir_koruma");
  if (error) { if (error.code === "PGRST202") return null; throw new Error(error.code === "P0001" ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene."); }
  const alindi = Date.now();
  for (let n = 0; ; n++) {
    if (ozet(data.k + ":" + n) >>> 16 === 0) return { alindi, v: { bk: data.k, bn: String(n) } };
    if (n % 4000 === 3999) await new Promise(t => setTimeout(t));
  }
}
// Kayıt formu açılınca önceden çözmeye başlar; kayıtta { bk, bn } döner.
const koruma = {
  hazirla() { hazir = coz().catch(() => null); },
  async al() {
    let c = hazir && await hazir; hazir = null;
    if (!c || Date.now() - c.alindi > 15e5) c = await coz();
    if (!c) return {};
    await new Promise(t => setTimeout(t, Math.max(0, 3600 - (Date.now() - c.alindi))));
    return c.v;
  }
};

App.sohbet = { rozetKoy, satir, saat, sayi: () => [yeni + yonetim, yonetim, bekleyen], kart, koruma, ozet, bildirimKutu, haberVer };
Object.assign(App.sayfa, { sohbet: liste, rehber });
const kapi = App.kapi;
App.kapi = h => {
  if (kapi(h)) return true;
  if (!App.uye) return false;
  if (h === "sohbet-denetim" && App.uye.rol === "yonetici") { denetim(); return true; }
  const m = h.match(/^sohbet-([0-9a-f-]{36})$/); if (m && m[1] !== App.uye.id) { konusma(m[1]); return true; }
  return false;
};
}
