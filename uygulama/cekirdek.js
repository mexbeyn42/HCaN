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
// Var olan derse yeni ünite ve konu ekler.
function yeniKonu(id, metin) { oku(DERS.find(d => d.id === id), metin); }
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
      let kim = i32(t.id + p[0]); if (t.s.some(x => x.k === kim)) kim = i32(t.id + p[0] + p[1]);
      t.s.push({ k: kim, t: t.id, q: p[0], o: p.slice(1), y });
    } else throw Error("Bilinmeyen satır: " + l);
  }
}
function i32(s) { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); }
// Arayüz simgeleri (Lucide, ISC lisansı)
const SIMGE = {"ana":'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /> <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />', "menu":'<path d="M4 6h16" /> <path d="M4 12h16" /> <path d="M4 18h16" />', "tarih":'<rect width="18" height="18" x="3" y="4" rx="2" /> <path d="M16 2v4" /> <path d="M8 2v4" /> <path d="M3 10h18" /> <path d="M12 14v3l2 1" />', "profil":'<rect width="18" height="18" x="3" y="3" rx="2" /> <circle cx="12" cy="10" r="3" /> <path d="M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />', "panel":'<rect width="7" height="9" x="3" y="3" rx="1" /> <rect width="7" height="5" x="14" y="3" rx="1" /> <rect width="7" height="9" x="14" y="12" rx="1" /> <rect width="7" height="5" x="3" y="16" rx="1" />', "sozluk":'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" /> <path d="m8 13 4-7 4 7" /> <path d="M9.1 11h5.7" />', "sor":'<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />', "iletisim":'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />', "onay":'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <polyline points="16 11 18 13 22 9" />', "gorunum":'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /> <circle cx="12" cy="12" r="3" />', "turkce":'<path d="M12 7v14" /> <path d="M16 12h2" /> <path d="M16 8h2" /> <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" /> <path d="M6 12h2" /> <path d="M6 8h2" />', "matematik":'<rect width="16" height="20" x="4" y="2" rx="2" /> <line x1="8" x2="16" y1="6" y2="6" /> <line x1="16" x2="16" y1="14" y2="18" /> <path d="M16 10h.01" /> <path d="M12 10h.01" /> <path d="M8 10h.01" /> <path d="M12 14h.01" /> <path d="M8 14h.01" /> <path d="M12 18h.01" /> <path d="M8 18h.01" />', "fen":'<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" /> <path d="M8.5 2h7" /> <path d="M7 16h10" />', "sosyal":'<circle cx="12" cy="12" r="10" /> <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /> <path d="M2 12h20" />', "ingilizce":'<path d="m5 8 6 6" /> <path d="m4 14 6-6 2-3" /> <path d="M2 5h12" /> <path d="M7 2h1" /> <path d="m22 22-5-10-5 10" /> <path d="M14 18h6" />', "din":'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9" /> <path d="M20 3v4" /> <path d="M22 5h-4" />', "insan":'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /> <path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66" /> <path d="m18 15-2-2" /> <path d="m15 18-2-2" />', "trafik":'<path d="M9.3 6.2a4.55 4.55 0 0 0 5.4 0" /> <path d="M7.9 10.7c.9.8 2.4 1.3 4.1 1.3s3.2-.5 4.1-1.3" /> <path d="M13.9 3.5a1.93 1.93 0 0 0-3.8-.1l-3 10c-.1.2-.1.4-.1.6 0 1.7 2.2 3 5 3s5-1.3 5-3c0-.2 0-.4-.1-.5Z" /> <path d="m7.5 12.2-4.7 2.7c-.5.3-.8.7-.8 1.1s.3.8.8 1.1l7.6 4.5c.9.5 2.1.5 3 0l7.6-4.5c.7-.3 1-.7 1-1.1s-.3-.8-.8-1.1l-4.7-2.8" />', "sanat":'<circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /> <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" /> <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" /> <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" /> <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />', "deneme":'<rect width="8" height="4" x="8" y="2" rx="1" ry="1" /> <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /> <path d="m9 14 2 2 4-4" />', "yanlislar":'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /> <path d="M3 3v5h5" />', "ilerleme":'<path d="M3 3v16a2 2 0 0 0 2 2h16" /> <path d="M18 17V9" /> <path d="M13 17V5" /> <path d="M8 17v-3" />', "uyeler":'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <path d="M16 3.13a4 4 0 0 1 0 7.75" />', "cevrim":'<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" /> <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" /> <circle cx="12" cy="12" r="2" /> <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" /> <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />', "hesap":'<path d="M18 20a6 6 0 0 0-12 0" /> <circle cx="12" cy="10" r="4" /> <circle cx="12" cy="12" r="10" />', "mail":'<rect width="20" height="16" x="2" y="4" rx="2" /> <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />', "kilit":'<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path d="M7 11V7a5 5 0 0 1 10 0v4" />', "kisi":'<circle cx="12" cy="8" r="5" /> <path d="M20 21a8 8 0 0 0-16 0" />'};
function simge(ad) { return SIMGE[ad] ? `<svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[ad]}</svg>` : ""; }
const rozet = s => `<span class="rz" style="--c:${s.renk}">${simge(s.id)}</span>`;
