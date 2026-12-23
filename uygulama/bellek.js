// Liste sayfalarına geri dönünce "Yükleniyor..." yerine son görülen hali hemen gösterilir; yeni veri gelince değişir.
// Yalnız bellekte tutulur (cihaza yazılmaz), üyeye özeldir. Eski hal ekrandayken tıklanamaz.
{
const app = App.app, KUTU = "#kl,#ml,#il,#cl,#dn,#rl,#sm", son = new Map();
new MutationObserver(() => {
  const uye = App.uye?.id; if (!uye) { son.clear(); return; }
  app.querySelectorAll(KUTU).forEach(e => {
    const k = [uye, location.hash, e.id].join("|");
    if (e.textContent.trim() === "Yükleniyor...") { if (son.has(k)) { e.innerHTML = son.get(k); e.inert = true; e.eski = e.firstChild; } return; }
    if (e.eski && e.firstChild === e.eski) return; // hâlâ eski hal
    if (e.eski) { e.eski = null; e.inert = false; }
    if (!/Bağlanılamadı|henüz kurulmadı/.test(e.textContent)) { son.delete(k); son.set(k, e.innerHTML); if (son.size > 20) son.delete(son.keys().next().value); }
  });
}).observe(app, { childList: true, subtree: true });
}
