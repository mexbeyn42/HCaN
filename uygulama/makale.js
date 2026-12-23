// Konu yazıları (makale-<ders>.js). Açılışı yavaşlatmasın diye ayrı dosyalardadır: arkadan ya da konu açılınca yüklenir.
const YAZI = {}, yaziSoz = {};
function makale(ders, metin) { for (const b of metin.split(/^## /m).slice(1)) { const i = b.indexOf("\n"); YAZI[b.slice(0, i).trim()] = b.slice(i + 1).trim(); } }
const yaziYukle = d => yaziSoz[d] ||= new Promise(tamam => {
  const s = document.createElement("script"); s.src = `makale-${d}.js`; s.onload = () => tamam(true);
  s.onerror = () => { delete yaziSoz[d]; s.remove(); tamam(false); }; document.head.append(s);
});
addEventListener("load", () => { const bos = window.requestIdleCallback || (f => setTimeout(f, 1500)); const l = DERS.map(d => d.id), sira = () => { const d = l.shift(); if (d) yaziYukle(d).then(() => bos(sira)); }; bos(sira); });
// Tek sütun yazı: düz satır paragraf, "- " ile başlayan satırlar liste olur.
function yaziCiz(metin, met) {
  const kalin = s => met(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); let h = "", ul = false;
  for (const l of metin.split("\n")) {
    const m = l.startsWith("- "); if (m !== ul) { h += m ? "<ul>" : "</ul>"; ul = m; }
    h += m ? `<li>${kalin(l.slice(2))}</li>` : `<p>${kalin(l)}</p>`;
  }
  return h + (ul ? "</ul>" : "");
}
// Yazıda zaten anlatılmış ya da birbirini yineleyen kısa notlar gösterilmez.
const kokler = s => new Set((s.toLocaleLowerCase("tr").match(/[\p{L}\d]{3,}/gu) || []).map(x => x.slice(0, 5)));
function yeniNotlar(notlar, metin) {
  const gorulen = metin.split("\n").map(kokler), hepsi = kokler(metin);
  return notlar.filter(n => {
    const k = [...kokler(n)]; if (!k.length) return true;
    const pay = o => k.filter(x => o.has(x)).length / k.length;
    if (metin && pay(hepsi) >= .75 || gorulen.some(o => o.size && pay(o) >= .55)) return false;
    gorulen.push(new Set(k)); return true;
  });
}
