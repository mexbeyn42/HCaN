// Sunucudan okunan son veri saklanır: sayfa onunla hemen çizilir, yenisi arkadan alınır; değişmişse sayfa bir kez yeniden çizilir.
// Yazma işleminden sonra eski veri kullanılmaz. Çıkışta silinir. Özel yazışmalar cihaza yazılmaz, yalnız açık sayfada durur.
{
const SB = App.parca?.SB, app = App.app, ANAHTAR = "bilgin-bellek", GUN = 864e5;
// işlev|işlem -> verinin çizildiği sayfalar
const OKU = {
  "emir|uyeler": /^(panel|uyeler|cevrim)$/, "emir|uye": /^uye-/, "emir|ozet": /^(profil|hesap)$/,
  "emir_sohbet|konusmalar": /^(sohbet|bildirim)$/, "emir_sohbet|mesajlar": /^sohbet-/, "emir_sohbet|denetim": /^sohbet-denetim$/, "emir_sohbet|kart": /^profil-/,
  "emir_ek|konusmalar": /^iletisim$/, "emir_ek|mesajlar": /^iletisim/, "emir_rehber|liste": /^rehber$/, "emir_istek|liste": /^istek$/, "emir_canli|": /^canli$/,
  "emir_profil|al": /^(profil|hesap)/, "emir_profil|hepsi": /^(panel|rehber)/, "emir_profil|panel": /^panel/,
  "emir_sosyal|bilgi": /^(profil|hesap)/, "emir_aile|liste": /^(profil|hesap)/, "emir_rozet|ben": /^(profil|hesap)/, "emir_sayac|sure": /^(profil|hesap|uye-)/,
  "emir_yonet|bilgi": /^uye-/, "emir_yonet|duyuru": /^panel/, "emir_uye|al": /^uye-/, "emir_bag|liste": /^uye-/, "emir_giris|gecmis": /^uye-/, "emir_giris|son": /^panel/,
};
const GIZLI = /^emir_(sohbet\|(mesajlar|denetim)|ek\|mesajlar|giris\|)/; // cihaza yazılmaz
const SESSIZ = /^(emir\|(nabiz|ben|acik|test|ilerleme-(al|yaz))|emir_sosyal\|(sayfa|ana)|emir_sohbet\|yetim|emir_sayac\|(nabiz|toplam)|emir_\w+\|okunmamis|emir_haber\||emir_(goruntu|begeni|bildirim|koruma|ayar|bot|ziyaret|panel)\||emir_rozet\|hepsi|emir_sohbet\|kisiler|emir_giris\|)/; // listeleri değiştirmeyen işlemler
let l = new Map(), sahibi = null, yazma = 0, gezinme = Date.now(), dokunma = 0, dokundu = false, bekleyen = 0, fark = 0, zam = 0;
const sayfa = () => location.hash.slice(1);
function hazirla() {
  const u = App.uye?.id || null; if (u === sahibi) return; sahibi = u; l = new Map();
  try { const x = u && JSON.parse(localStorage.getItem(ANAHTAR)); if (x?.u === u) for (const [k, t, v] of x.l) if (Date.now() - t < 7 * GUN) l.set(k, { t, v }); } catch {}
}
function sakla() {
  clearTimeout(zam); zam = 0; if (!App.uye || App.uye.id !== sahibi) return;
  let n = 0; const d = [...l].filter(([k]) => !GIZLI.test(k)).sort((a, b) => b[1].t - a[1].t).filter(([, x]) => (n += x.v.length) < 12e5).map(([k, x]) => [k, x.t, x.v]);
  try { localStorage.setItem(ANAHTAR, JSON.stringify({ u: sahibi, l: d })); } catch { try { localStorage.removeItem(ANAHTAR); } catch {} }
}
addEventListener("pagehide", () => zam && sakla());
App.bellekSil = () => { clearTimeout(zam); zam = 0; l = new Map(); sahibi = null; try { localStorage.removeItem(ANAHTAR); } catch {} };
addEventListener("hashchange", () => { gezinme = Date.now(); dokundu = false; fark = 0; }, true);
addEventListener("click", () => { dokunma = Date.now(); }, true);
app.addEventListener("click", e => { if (e.target.closest("button,summary,input,select,textarea")) dokundu = true; }, true);
app.addEventListener("input", () => { dokundu = true; }, true);

if (SB) {
  const asil = SB.rpc.bind(SB), sade = v => v.replace(/"(simdi|son)":\d+/g, ""); // yalnız saat değişmişse gerçek fark sayılmaz
  const YETKI = e => e.code === "PT403", paket = r => JSON.stringify(r.error ? { e: { code: r.error.code, message: r.error.message } } : { d: r.data });
  const al = async (k, fn, a, o) => {
    const bas = Date.now(), kim = sahibi, r = await asil(fn, a, o);
    if (kim !== sahibi || kim !== App.uye?.id) return r;
    // "Yetkin yok" cevabı da saklanır: başka üyenin sayfası kısa kartla hemen açılır.
    if (!r.error || YETKI(r.error)) { if (bas > yazma) { l.delete(k); l.set(k, { t: Date.now(), v: paket(r) }); zam ||= setTimeout(sakla, 1000); } }
    else if (r.status && r.status < 500) l.delete(k);
    return r;
  };
  const ciz = () => {
    if (bekleyen || !fark) return; const f = fark; fark = 0;
    // Yazılmakta olan mesaj silinmez; yalnız saatler değiştiyse dokunulmuş sayfa bozulmaz.
    if (f === 1 && dokundu) return;
    if (/^(sohbet|istek|iletisim)/.test(sayfa()) && [...app.querySelectorAll("textarea,input")].some(x => x.type === "file" ? x.files.length : x.value !== x.defaultValue)) return;
    const y = scrollY; App.git(false); requestAnimationFrame(() => scrollTo(0, y));
  };
  SB.rpc = (fn, a, o) => {
    hazirla(); const tur = fn + "|" + (a?.i || ""), yer = OKU[tur];
    if (!yer) {
      if (SESSIZ.test(tur) || !App.uye) return asil(fn, a, o);
      yazma = Date.now(); return asil(fn, a, o).then(r => { yazma = Date.now(); return r; });
    }
    if (!App.uye) return asil(fn, a, o);
    const k = tur + "|" + JSON.stringify(a?.v || {}), x = l.get(k), s = Date.now();
    // Yalnız sayfa açılırken ya da bir düğmeye basılınca eldeki veri verilir; süreli yenilemeler sunucuya gider.
    if (!x || x.t <= yazma || Math.min(s - gezinme, s - dokunma) > 1500) return al(k, fn, a, o);
    const eski = x.v, h = location.hash;
    if (s - x.t > 5000) {
      const benim = yer.test(sayfa()); if (benim) bekleyen++;
      al(k, fn, a, o).then(r => {
        if (!benim || location.hash !== h) return;
        const yeni = r.error && !YETKI(r.error) ? (l.has(k) ? eski : "") : paket(r);
        if (yeni !== eski) fark = Math.max(fark, sade(yeni) !== sade(eski) ? 2 : 1);
      }, () => {}).finally(() => { if (benim) { bekleyen--; ciz(); } });
    }
    const z = JSON.parse(eski); return Promise.resolve({ data: z.e ? null : z.d, error: z.e || null, status: z.e ? 403 : 200 });
  };
  // Giriş yapılınca ana bölümlerin verisi önceden alınır; ilk dokunuşta da bekletmez.
  App.bellekIsit = () => setTimeout(async () => {
    const y = App.uye?.rol === "yonetici"; hazirla();
    for (const [fn, i, v = {}] of [["emir_sohbet", "konusmalar"], ["emir_rehber", "liste"], ...(y ? [["emir", "uyeler"], ["emir_profil", "hepsi"], ["emir_profil", "panel"]] : App.uye?.rol === "ogrenci" ? [] : [["emir", "uyeler"]]), ["emir_canli"], ["emir_profil", "al"], ["emir_istek", "liste"], ["emir_ek", y ? "konusmalar" : "mesajlar"], ["emir", "ozet"], ...(y ? [["emir_giris", "son"]] : []), ...[["emir_sosyal", "bilgi"], ["emir_aile", "liste"], ["emir_rozet", "ben"], ["emir_sayac", "sure"]].map(z => [...z, { id: App.uye?.id }])]) {
      if (!App.uye || document.hidden) return;
      const k = fn + "|" + (i || "") + "|" + JSON.stringify(v), x = l.get(k); if (x && x.t > yazma && Date.now() - x.t < (v.id ? 36e5 : 6e4)) continue;
      await al(k, fn, i ? { i, v } : undefined).catch(() => {});
    }
  }, 1200);
  // Bir şey yazıldıktan sonra listeler arkadan tazelenir.
  let son = 0; setInterval(() => { if (App.uye && yazma > son && Date.now() - yazma > 4000) { son = yazma; App.bellekIsit(); } }, 3000);
}

// Yenilemede sayfa boş açılmasın diye son görünen sayfa saklanır (index.html gösterir). Özel yazışma, üye ayrıntısı ve test saklanmaz.
let bekle; const ana = h => /^(ana)?$/.test(h);
new MutationObserver(() => { clearTimeout(bekle); bekle = setTimeout(() => {
  const h = sayfa(); if (!App.uye || $yaz()) return;
  const sil = k => { try { localStorage.removeItem(k); } catch {} };
  if (/^((sohbet|iletisim|uye|profil|oyun|oda)-|gizlilik|panel|gunluk)/.test(h) || app.querySelector("#soru,#tek,.acilis") || /ükleniyor/.test(app.textContent)) return ana(h) || sil("bilgin-sayfa");
  const v = app.innerHTML, k = document.getElementById("konum"); if (v.length > 4e5) return;
  try { ana(h) ? localStorage.setItem("bilgin-ana", v) : localStorage.setItem("bilgin-sayfa", JSON.stringify([h, v, k && !k.hidden ? [k.innerHTML, k.getAttribute("style")] : 0])); } catch { sil("bilgin-sayfa"); }
}, 700); }).observe(app, { childList: true, subtree: true });
const $yaz = () => !!document.getElementById("ara")?.value;
}
