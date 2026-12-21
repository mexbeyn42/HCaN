// Sözlük, yapay zekâya soru ve iletişim sayfaları.
{
const { $, app, esc } = App, { SB, form } = App.parca;
const sade = s => s.toLocaleLowerCase("tr").replace(/[âîû]/g, c => ({ "â": "a", "î": "i", "û": "u" })[c]).trim();
const baslik = (ad, alt) => `<div class="w nar"><h1>${ad}</h1>${alt ? `<p>${alt}</p>` : ""}`;
const oku = (dugme, parcalar, en) => { Ses.degis = null; Ses.baslat(parcalar.map(p => [dugme, p]), en); };

// ---- Sözlük
const SOZLER = k => SOZLUK[k].trim().split("\n").map(l => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
let tur = "turkce", aranan = "";
function sozluk() {
  const T = { turkce: "Türkçe", deyim: "Deyim ve atasözü", ingilizce: "İngilizce" };
  app.innerHTML = baslik("Sözlük") + `<div class="row">${Object.entries(T).map(([k, a]) => `<button data-t="${k}" aria-pressed="${k === tur}">${a}</button>`).join("")}</div>
  <div class="row"><input id="sa" type="search" aria-label="Sözlükte ara" placeholder="${tur === "ingilizce" ? "Türkçe veya İngilizce yaz" : "Aradığın sözcüğü yaz"}" value="${esc(aranan)}" style="width:min(100%,420px)"></div><p id="sn"></p><div id="sl"></div></div>`;
  const L = SOZLER(tur).sort((a, b) => a[0].localeCompare(b[0], tur === "ingilizce" ? "en" : "tr"));
  const ciz = () => {
    const a = sade(aranan), en = tur === "ingilizce";
    const S = !a ? L : L.filter(([k, v]) => sade(k).includes(a) || (en && sade(v).includes(a))).sort((p, q) => sade(q[0]).startsWith(a) - sade(p[0]).startsWith(a));
    $("#sn").textContent = !S.length ? "" : a ? S.length + " sonuç" : L.length + " madde. İlk 40 tanesi gösteriliyor, aramak için yaz.";
    $("#sl").innerHTML = S.slice(0, 40).map(([k, v]) => `<div class="cl row" style="margin-top:8px"><span style="flex:1"><b>${esc(k)}</b><br>${esc(v)}</span><button data-o="${esc(k)}" data-a="${esc(v)}" aria-label="${esc(k)} sözünü dinle">Dinle</button></div>`).join("") || `<p>Bu sözlükte bulunamadı. <a href="#sor">Yapay zekâya sorabilirsin.</a></p>`;
    if (!Ses.var()) $("#sl").querySelectorAll("button").forEach(b => b.remove());
  };
  ciz();
  $("#sa").oninput = e => { aranan = e.target.value; ciz(); };
  app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tur = b.dataset.t; aranan = ""; sozluk(); });
  $("#sl").onclick = e => { const b = e.target.closest("[data-o]"); if (!b) return; if (tur === "ingilizce") oku(b, [b.dataset.o], true); else oku(b, [b.dataset.o + ". " + b.dataset.a]); };
}

// ---- Yapay zekâya sor. Konuşma yalnızca bu cihazda, sayfa açık kaldığı sürece durur.
let sohbet = [], sahibi = null, bekliyor = false;
function sor() {
  if (sahibi !== App.uye.id) { sohbet = []; sahibi = App.uye.id; }
  app.innerHTML = baslik("Sor EMİR", "Derslerle ilgili merak ettiğini yaz. Cevabı yapay zekâ verir; yanlış olabilir, emin değilsen öğretmenine sor. Adını, adresini ve telefonunu yazma.") +
    `<div id="so" aria-live="polite"></div><form id="sf"><label class="al" for="soru-m">Sorun<textarea id="soru-m" name="m" rows="3" maxlength="500" required></textarea></label><button class="pri">Sor</button><p id="sk" class="not"></p></form></div>`;
  const ciz = () => {
    if (!$("#so")) return;
    $("#so").innerHTML = sohbet.map((x, i) => `<div class="msj ${x.r === "a" ? "" : "ben"}"><b>${x.r === "a" ? "EMİR" : "Sen"}</b><p>${esc(x.m)}</p>${x.r === "a" && Ses.var() ? `<button type="button" data-i="${i}">Dinle</button>` : ""}</div>`).join("") + (bekliyor ? `<div class="msj"><p>Düşünüyorum...</p></div>` : "");
  };
  ciz();
  $("#so").onclick = e => { const b = e.target.closest("[data-i]"); if (b) oku(b, [sohbet[b.dataset.i].m]); };
  $("#sf").onsubmit = async e => {
    e.preventDefault(); const t = $("#soru-m"), m = t.value.trim(); if (!m || bekliyor) return;
    const kim = sahibi, l = sohbet; l.push({ r: "u", m }); t.value = ""; bekliyor = true; ciz();
    const { data, error } = await SB.functions.invoke("sor", { body: { gecmis: l.slice(-9) } });
    bekliyor = false; if (kim !== sahibi) return;
    if (error) {
      let msg = error.context?.status === 404 ? "Yapay zekâ henüz açılmadı." : "Cevap alınamadı. Yapay zekâ henüz açılmamış ya da internet yok olabilir.";
      try { msg = (await error.context.json()).hata || msg; } catch {}
      l.pop(); if ($("#soru-m")) { $("#soru-m").value = m; $("#sk").textContent = msg; }
    } else { l.push({ r: "a", m: data.cevap }); App.cevap?.(); if ($("#sk")) $("#sk").textContent = "Bugün kalan soru hakkın: " + data.kalan; }
    ciz();
  };
}

// ---- İletişim: üye yöneticiye yazar, yönetici cevaplar.
async function api2(i, v) {
  const { data, error } = await SB.rpc("emir_ek", { i, v: v || {} });
  if (!error) return data;
  throw new Error(error.code === "PGRST202" ? "İletişim bölümü henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene.");
}
const tarih = z => new Date(z * 1e3).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
let zam = 0;
async function iletisim(id) {
  clearInterval(zam); const y = App.uye.rol === "yonetici", site = `<p class="not">Web sitemiz: <a href="https://www.tkbilgin.com" target="_blank" rel="noopener">www.tkbilgin.com</a></p>`;
  if (y && !id) {
    app.innerHTML = baslik("İletişim", "Üyelerden gelen mesajlar. Yeni mesaj başlatmak için aşağıdan üye seç.") + `<div id="kl"><p>Yükleniyor...</p></div><div class="row"><a class="btn" href="#uyeler">Üyelerden birine yaz</a></div>${site}</div>`;
    try { const j = await api2("konusmalar"); if ($("#kl")) $("#kl").innerHTML = j.l.map(k => `<a class="cl" style="display:block;text-decoration:none" href="#iletisim-${esc(k.id)}"><b>${esc(k.ad)}</b>${+k.yeni ? ` <span class="rozet">${+k.yeni} yeni</span>` : ""}<br>${esc(k.metin.slice(0, 120))}<br><small>${tarih(k.zaman)}</small></a>`).join("") || "<p>Henüz mesaj yok.</p>"; }
    catch (x) { if ($("#kl")) $("#kl").textContent = x.message; }
    return;
  }
  app.innerHTML = baslik("İletişim", y ? "" : "Sorunu, isteğini ya da önerini yaz. Yönetici buradan cevap verir.") + `${y ? `<a class="btn" href="#iletisim">Tüm mesajlar</a>` : ""}<h2 id="kim"></h2><div id="ml"><p>Yükleniyor...</p></div><form id="mf"><label class="al" for="metin">Mesajın<textarea id="metin" name="metin" rows="3" maxlength="1000" required></textarea></label><button class="pri">Gönder</button><div class="fb" aria-live="polite"></div></form>${site}</div>`;
  const ml = $("#ml"); let son = "";
  const yukle = async () => {
    if (!ml.isConnected) return clearInterval(zam); if (document.hidden) return;
    try {
      const j = await api2("mesajlar", { id }), h = j.l.map(m => `<div class="msj ${m.yonetimden === y ? "ben" : ""}"><b>${m.yonetimden === y ? "Sen" : m.yonetimden ? "Yönetici" : esc(j.ad)}</b><p>${esc(m.metin)}</p><small>${tarih(m.zaman)}</small></div>`).join("") || "<p>Henüz mesaj yok.</p>";
      if (ml.isConnected && h !== son) { ml.innerHTML = son = h; if (y) $("#kim").textContent = j.ad; }
      sayiYenile();
    } catch (x) { if (ml.isConnected && !son) ml.textContent = x.message; }
  };
  form($("#mf"), async v => { await api2("mesaj-gonder", { id, ...v }); $("#mf").reset(); await yukle(); return "Gönderildi."; });
  await yukle(); if (ml.isConnected) zam = setInterval(yukle, 20e3);
}

// Menüde okunmamış mesaj sayısı
let yeni = 0;
function isaretle() { const a = document.querySelector('#menu a[href="#iletisim"]'); if (!a) return; a.querySelector(".rozet")?.remove(); if (yeni) a.insertAdjacentHTML("beforeend", `<b class="rozet">${yeni}</b>`); }
async function sayiYenile() { if (!SB || !App.uye || document.hidden) return; try { yeni = +(await api2("okunmamis")).n; isaretle(); } catch {} }
new MutationObserver(() => { if (yeni && !document.querySelector("#menu .rozet")) isaretle(); }).observe($("#menu"), { childList: true });
setInterval(sayiYenile, 60e3); setTimeout(sayiYenile, 3000);

App.ek = { rozet: sayiYenile };
Object.assign(App.sayfa, { sozluk, sor, iletisim: () => iletisim() });
const kapi = App.kapi;
App.kapi = h => {
  clearInterval(zam); if (kapi(h)) return true;
  const m = h.match(/^iletisim-([0-9a-f-]{36})$/); if (m && App.uye?.rol === "yonetici") { iletisim(m[1]); return true; }
  return false;
};
}
