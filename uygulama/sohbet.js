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
const resim = k => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(k.foto || "") ? `<img class="av" src="${k.foto}" alt="">` : `<span class="av" aria-hidden="true">${esc((k.ad || "?").charAt(0).toLocaleUpperCase("tr"))}</span>`;
const ad = k => `<span class="nk nk-${ROL[k.rol] ? k.rol : "ogrenci"}">${esc(k.nick || k.ad)}</span>${k.nick && k.nick !== k.ad ? ` <small>(${esc(k.ad)})</small>` : ""}`;
const saat = z => new Date(z * 1e3).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const satir = (k, alt, ek = "") => `<a class="cl row" style="margin-top:8px;text-decoration:none" href="#sohbet-${esc(k.id)}">${resim(k)}<span style="flex:1;min-width:0">${ad(k)}<br><small>${alt}</small></span>${ek}</a>`;

// Profilini görme yetkin olmayan üyenin kısa kartı
async function kart(el, id) {
  try {
    const k = await rpc("kart", { id });
    el.innerHTML = k.id ? `<div class="pk">${resim(k).replace('class="av', 'class="av buyuk')}<div><h2 style="margin:0">${ad(k)}</h2><p style="margin:4px 0">${ROL[k.rol]}</p></div></div><p><a class="btn pri" href="#sohbet-${esc(k.id)}">Mesaj gönder</a></p>` : "<p>Üye bulunamadı.</p>";
  } catch (x) { el.innerHTML = `<p>${kurulum(x)}</p>`; }
}

async function liste() {
  const yon = App.uye.rol === "yonetici";
  app.innerHTML = `<div class="w nar"><h1>Mesajlar</h1><p class="not">Güvenliğin için yönetici mesajları görebilir. Adres, telefon, şifre paylaşma. Seni rahatsız eden olursa şikâyet et.</p>
    <label class="al" for="ka">Yeni mesaj: üyenin adını yaz<input id="ka" type="search" autocomplete="off" placeholder="En az 2 harf"></label><div id="ks"></div>
    <h2>Konuşmaların</h2><div id="kl"><p>Yükleniyor...</p></div>${yon ? `<p style="margin-top:18px"><a class="btn" href="#sohbet-denetim">Mesaj denetimi</a></p>` : ""}</div>`;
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
  app.innerHTML = `<div class="w nar"><a class="btn" href="#sohbet">‹ Mesajlar</a><div id="sb"></div><div id="sm" class="konusma"><p>Yükleniyor...</p></div>
    <form id="sf"><label class="al" for="sy">Mesajın<textarea id="sy" name="metin" rows="3" maxlength="500" required></textarea></label><button class="pri">Gönder</button><div class="fb" aria-live="polite"></div></form><div class="row" id="se"></div></div>`;
  const adres = location.hash; let imza = "", engelledim = false;
  const ciz = async () => {
    let j; try { j = await rpc("mesajlar", { id }); } catch (x) { if (location.hash === adres && !imza) { $("#sm").innerHTML = `<p class="tip">${kurulum(x)}</p>`; $("#sf").hidden = true; } return; }
    if (location.hash !== adres || !$("#sm")) return;
    const yeni = JSON.stringify([j.l, j.engelledim]); if (yeni === imza) return; imza = yeni; engelledim = j.engelledim;
    $("#sb").innerHTML = `<div class="pk">${resim(j.kisi)}<div><h2 style="margin:0">${ad(j.kisi)}</h2><small>${ROL[j.kisi.rol]}</small></div></div>`;
    $("#sm").innerHTML = j.l.map(m => `<div class="balon ${m.benim ? "benim" : ""}"><p>${esc(m.metin)}</p><small>${saat(m.zaman)}${m.benim ? "" : m.sikayet ? " · şikâyet edildi" : ` · <button type="button" class="kucuk" data-no="${+m.id}">Şikâyet et</button>`}</small></div>`).join("") || "<p>İlk mesajı sen yaz.</p>";
    $("#se").innerHTML = j.kisi.rol === "yonetici" ? "" : `<button type="button" id="en">${engelledim ? "Engeli kaldır" : "Bu üyeyi engelle"}</button>`;
    if ($("#en")) $("#en").onclick = async () => { if (!engelledim && !confirm("Bu üye sana mesaj gönderemesin mi?")) return; try { await rpc("engelle", { id, ac: engelledim ? "1" : "0" }); imza = ""; ciz(); } catch (x) { $("#sf .fb").textContent = x.message; } };
    scrollTo(0, document.body.scrollHeight);
  };
  $("#sm").onclick = async e => { const b = e.target.closest("[data-no]"); if (!b || !confirm("Bu mesaj yöneticiye şikâyet edilsin mi?")) return; try { await rpc("sikayet", { no: b.dataset.no }); imza = ""; ciz(); } catch (x) { b.textContent = x.message; } };
  form($("#sf"), async v => { await rpc("gonder", { id, metin: v.metin }); $("#sy").value = ""; imza = ""; await ciz(); return ""; });
  // Yalnızca bu sayfa açık ve ekranda iken 15 saniyede bir bakılır.
  zamanlayici = setInterval(() => { if (location.hash !== adres) clearInterval(zamanlayici); else if (!document.hidden) ciz(); }, 15000);
  ciz();
}

async function denetim() {
  app.innerHTML = `<div class="w nar"><a class="btn" href="#sohbet">‹ Mesajlar</a><h1>Mesaj denetimi</h1><div id="dn"><p>Yükleniyor...</p></div></div>`;
  try {
    const j = await rpc("denetim"), el = $("#dn"); if (!el) return;
    el.innerHTML = `<p>Üyeler arası mesajlaşma: <b>${j.acik ? "açık" : "kapalı"}</b></p><div class="row"><button id="da">${j.acik ? "Mesajlaşmayı kapat" : "Mesajlaşmayı aç"}</button></div><p class="not">Şikâyet edilenler en üstte. Son 150 mesaj gösterilir.</p>` +
      (j.l.map(m => `<div class="cl" style="margin-top:8px">${m.sikayet ? `<b class="rozet">şikâyet</b> ` : ""}<a href="#uye-${esc(m.kimden_id)}">${esc(m.kimden)}</a> → ${esc(m.kime)} <small>${saat(m.zaman)}</small><p style="margin:6px 0">${esc(m.metin)}</p><button class="teh" data-sil="${+m.id}">Sil</button></div>`).join("") || "<p>Henüz mesaj yok.</p>");
    el.onclick = async e => {
      const b = e.target.closest("button"); if (!b) return; b.disabled = true;
      try { if (b.id === "da") await rpc("ayar", { acik: j.acik ? "0" : "1" }); else if (confirm("Mesaj kalıcı olarak silinsin mi?")) await rpc("sil", { no: b.dataset.sil }); denetim(); } catch (x) { b.textContent = x.message; }
    };
  } catch (x) { if ($("#dn")) $("#dn").innerHTML = `<p class="tip">${kurulum(x)}</p>`; }
}

// ---- Okunmamış sayısı menüde
let yeni = 0;
const isaretle = () => { for (const a of document.querySelectorAll('#menu a[href="#sohbet"], #md')) { a.querySelector(".r2")?.remove(); if (yeni) a.insertAdjacentHTML("beforeend", `<b class="rozet r2">${yeni}</b>`); } };
async function sayiYenile() { if (!SB || !App.uye || document.hidden) return; try { yeni = +(await rpc("okunmamis")).n; isaretle(); } catch {} }
new MutationObserver(() => { if (yeni && !document.querySelector("#menu .r2")) isaretle(); }).observe($("#menu"), { childList: true });
setInterval(sayiYenile, 6e4); setTimeout(sayiYenile, 2500);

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

App.sohbet = { kart, koruma, ozet };
Object.assign(App.sayfa, { sohbet: liste });
const kapi = App.kapi;
App.kapi = h => {
  if (kapi(h)) return true;
  if (!App.uye) return false;
  if (h === "sohbet-denetim" && App.uye.rol === "yonetici") { denetim(); return true; }
  const m = h.match(/^sohbet-([0-9a-f-]{36})$/); if (m && m[1] !== App.uye.id) { konusma(m[1]); return true; }
  return false;
};
}
