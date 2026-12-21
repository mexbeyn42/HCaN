// Ders metni biçimi (dersler/*.js):
//  # ünite   ## id | konu   - anlatım   ! örnek/ipucu   * defter/ev çalışması
//  ? soru | DOĞRU | yanlış | yanlış | yanlış = açıklama
//  e a=b; c=d   eşleştirme     b cümle ___ | cevap/diğer kabul     d ifade | D veya Y
//  r yan | başlık | ikon:etiket; =yazı:etiket     resimli kartlar (yan: yan yana, akis: oklarla sırayla)
//  ek(metin) var olan konuya soru ve resim ekler (dersler/ek-*.js).
//  Metin içinde [[ad sayı sayı]] bir çizim koyar (uygulama.js, CIZ).
const DERS = [], KONU = {}, URET = {};
function ders(id, ad, renk, saat, metin) { const s = { id, ad, renk, saat, u: [] }; DERS.push(s); oku(s, metin); }
function ek(metin) { oku(null, metin); }
function oku(s, metin) {
  let t;
  for (const raw of metin.split("\n")) {
    const l = raw.trim(); if (!l) continue;
    if (!/^(#|##|[-!*?ebdr]) /.test(l) && t?.ip.length) { t.ip[t.ip.length - 1] += "\n" + l; continue; } // ipucunun devam satırı
    if (l.startsWith("[[")) { t.r.push({ c: l }); continue; }
    if (l.startsWith("## ") && !s) { t = KONU[l.slice(3).trim()]; if (!t) throw Error("Konu yok: " + l); continue; }
    if (l.startsWith("## ")) {
      const [i, a] = l.slice(3).split("|").map(x => x.trim());
      t = { id: i, ad: a, ders: s, r: [], a: [], ip: [], ev: [], s: [], e: [], b: [], d: [] };
      s.u.at(-1).k.push(t); KONU[i] = t; continue;
    }
    const k = l[0], v = l.slice(2).trim();
    if (k === "#") s.u.push({ ad: v, k: [] });
    else if (k === "-") t.a.push(v);
    else if (k === "!") t.ip.push(v);
    else if (k === "*") t.ev.push(v);
    else if (k === "r") { const [tur, b, x] = v.split(" | "); t.r.push({ tur, b, l: x.split("; ").map(y => { const i = y.indexOf(":", 2); return [y.slice(0, i), y.slice(i + 1)]; }) }); }
    else if (k === "e") t.e = v.split(";").map(x => x.split("=").map(y => y.trim()));
    else if (k === "b") { const [c, a] = v.split("|"); t.b.push([c.trim(), a.trim().split("/")]); }
    else if (k === "d") { const [c, a] = v.split("|"); t.d.push([c.trim(), a.trim() === "D"]); }
    else if (k === "?") {
      const j = v.indexOf(" = ", v.lastIndexOf("|")), y = j > 0 ? v.slice(j + 3) : "", p = (j > 0 ? v.slice(0, j) : v).split("|").map(x => x.trim());
      t.s.push({ k: i32(t.id + p[0]), t: t.id, q: p[0], o: p.slice(1), y });
    } else throw Error("Bilinmeyen satır: " + l);
  }
}
function i32(s) { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); }
