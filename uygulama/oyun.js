// Oyunlar: bulmaca, sayı, harita ve bilgi oyunları. Her oyun tohumla kurulur; aynı tohum herkese aynı oyunu verir (oyun-oda.js bunu kullanır).
{
const { $, app, esc } = App;
const BY = s => s.toLocaleUpperCase("tr"), KY = s => s.toLocaleLowerCase("tr");
const ALFABE = [..."ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ"];
// Tohumlu rastgele sayı üreteci
const uretec = t => { t >>>= 0; const f = () => { t = t + 0x6d2b79f5 >>> 0; let x = Math.imul(t ^ t >>> 15, t | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  f.say = (a, b) => a + Math.floor(f() * (b - a + 1)); f.sec = l => l[Math.floor(f() * l.length)];
  f.kar = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; return f; };
// Büyük sözlük sonradan SOZLUK'a eklenir; oyunlar herkeste aynı kalsın diye açılıştaki sözlük kullanılır.
const KUCUK = { ...SOZLUK };
const sozler = tur => KUCUK[tur].trim().split("\n").map(l => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }).filter(x => x[0] && x[1]);
const duzSoz = (en, cok) => sozler("turkce").filter(([k]) => k.length >= en && k.length <= cok && [...BY(k)].every(h => ALFABE.includes(h)));
const bekle = ms => new Promise(t => setTimeout(t, ms));
const titre = ms => { try { navigator.vibrate?.(ms); } catch {} };
const hucreSec = (kutu, ad) => e => { const b = e.target.closest?.(`[data-${ad}]`); return b && kutu.contains(b) ? b : null; };

// ---- Bulmaca oyunları
// Kare bulmaca: tanımlardan bulunan sözcükler birbirini keser.
function bulmacaKur(r, adet, enUzun, B = 10) {
  let iyi = null;
  for (let d = 0; d < 6; d++) {
    const g = {}, L = [], hav = r.kar(duzSoz(3, enUzun)).map(([k, a]) => [BY(k), a]);
    const uyar = (w, x, y, yat) => {
      const dx = yat ? 1 : 0, dy = 1 - dx, s = w.length; let kes = 0;
      if (x < 0 || y < 0 || x + dx * (s - 1) >= B || y + dy * (s - 1) >= B || g[[x - dx, y - dy]] || g[[x + dx * s, y + dy * s]]) return -1;
      for (let i = 0; i < s; i++) { const X = x + dx * i, Y = y + dy * i, v = g[[X, Y]]; if (v) { if (v !== w[i]) return -1; kes++; } else if (g[[X + dy, Y + dx]] || g[[X - dy, Y - dx]]) return -1; }
      return kes === s ? -1 : kes;
    };
    const koy = (w, a, x, y, yat) => { [...w].forEach((h, i) => g[[x + (yat ? i : 0), y + (yat ? 0 : i)]] = h); L.push({ w, a, x, y, yat }); };
    for (const [w, a] of hav) {
      if (L.length === adet) break; if (L.some(o => o.w === w)) continue;
      if (!L.length) { if (w.length >= Math.min(5, enUzun)) koy(w, a, Math.floor((B - w.length) / 2), Math.floor(B / 2), true); continue; }
      let en = null;
      for (const o of L) [...o.w].forEach((h, i) => [...w].forEach((k, j) => { if (h !== k) return; const X = o.x + (o.yat ? i : 0), Y = o.y + (o.yat ? 0 : i), yat = !o.yat, x = X - (yat ? j : 0), y = Y - (yat ? 0 : j), u = uyar(w, x, y, yat); if (u > 0 && (!en || u > en[0])) en = [u, x, y, yat]; }));
      if (en) koy(w, a, en[1], en[2], en[3]);
    }
    if (!iyi || L.length > iyi.L.length) iyi = { L, g }; if (iyi.L.length === adet) break;
  }
  const { L, g } = iyi, X = L.flatMap(o => [o.x, o.x + (o.yat ? o.w.length - 1 : 0)]), Y = L.flatMap(o => [o.y, o.y + (o.yat ? 0 : o.w.length - 1)]), mx = Math.min(...X), my = Math.min(...Y);
  for (const o of L) { o.x -= mx; o.y -= my; }
  L.sort((a, b) => a.y - b.y || a.x - b.x); const no = {}; let n = 0; for (const o of L) o.no = no[[o.x, o.y]] ||= ++n;
  return { L, en: Math.max(...X) - mx + 1, boy: Math.max(...Y) - my + 1 };
}
function bulmaca(o) {
  const { L, en, boy } = bulmacaKur(o.r, [5, 7, 9][o.z], [5, 6, 7][o.z]), h = {}, sira = [...L.filter(x => x.yat), ...L.filter(x => !x.yat)];
  for (const s of L) s.k = [...s.w].map((c, i) => { const a = `${s.x + (s.yat ? i : 0)}-${s.y + (s.yat ? 0 : i)}`; (h[a] ||= { c, v: "", s: [] }).s.push(s); if (!i) h[a].no = s.no; return a; });
  let se = sira[0], im = 0;
  o.kutu.innerHTML = `<div class="oy-ip"><button type="button" data-g="-1" aria-label="Önceki soru">‹</button><p aria-live="polite"></p><button type="button" data-g="1" aria-label="Sonraki soru">›</button></div>
    <div class="oy-bul" style="--n:${en};--b:${boy}">${Array.from({ length: en * boy }, (_, i) => { const a = `${i % en}-${Math.floor(i / en)}`; return h[a] ? `<button type="button" data-h="${a}">${h[a].no ? `<small>${h[a].no}</small>` : ""}<b></b></button>` : "<i></i>"; }).join("")}</div>
    <div class="oy-klavye">${ALFABE.map(c => `<button type="button" data-t="${c}">${c}</button>`).join("")}<button type="button" data-t="sil" aria-label="Sil">⌫</button><button type="button" data-t="ipucu" class="gen">💡 Harf aç (−3)</button></div>`;
  const ciz = () => {
    o.kutu.querySelector(".oy-ip p").innerHTML = `<b>${se.no}. ${se.yat ? "Soldan sağa" : "Yukarıdan aşağı"} (${se.w.length} harf)</b><br>${esc(se.a)}`;
    o.kutu.querySelectorAll("[data-h]").forEach(b => { const x = h[b.dataset.h]; b.querySelector("b").textContent = x.v; b.className = x.tam ? "tam" : ""; b.classList.toggle("sat", se.k.includes(b.dataset.h)); b.classList.toggle("sec", se.k[im] === b.dataset.h); b.setAttribute("aria-label", x.v || "boş kare"); });
  };
  const ileri = () => { const n = se.k.findIndex((a, i) => i > im && !h[a].tam); if (n >= 0) im = n; };
  const gec = y => { const i = sira.indexOf(se); for (let k = 1; k <= sira.length; k++) { const s = sira[(i + y * k + sira.length * k) % sira.length]; if (!s.bitti) { se = s; break; } } im = Math.max(0, se.k.findIndex(a => !h[a].v)); };
  const bak = () => {
    for (const s of L) if (!s.bitti && s.k.every(a => h[a].v === h[a].c)) { s.bitti = 1; s.k.forEach(a => h[a].tam = 1); o.ekle(20); App.cevap?.(); }
    if (L.every(s => s.bitti)) { ciz(); o.ekle(Math.round(o.kalan() / 3)); return o.bitir(); }
    if (se.k.every(a => h[a].v) && !se.bitti) { titre(60); const l = se.k; l.forEach(a => o.kutu.querySelector(`[data-h="${a}"]`).classList.add("yan")); o.say("Bir harf yanlış, yeniden bak.", 1); }
    else if (se.bitti) { o.say("Doğru! +20"); gec(1); }
  };
  const yaz = t => {
    const a = se.k[im], x = h[a]; if (t === "sil") { if (!x.v || x.tam) { let i = im - 1; while (i >= 0 && h[se.k[i]].tam) i--; if (i >= 0) im = i; } if (!h[se.k[im]].tam) h[se.k[im]].v = ""; return ciz(); }
    if (t === "ipucu") { const y = se.k.find(a => !h[a].tam && h[a].v !== h[a].c); if (!y) return; h[y].v = h[y].c; im = se.k.indexOf(y); o.ekle(-3); } else { if (x.tam) { ileri(); return ciz(); } x.v = t; }
    ileri(); bak(); if (!o.bitti()) { const l = [...o.kutu.querySelectorAll(".yan")].map(b => b.dataset.h); ciz(); l.forEach(a => o.kutu.querySelector(`[data-h="${a}"]`).classList.add("yan")); }
  };
  o.kutu.onclick = e => {
    const b = e.target.closest("button"); if (!b || o.bitti()) return;
    if (b.dataset.g) { gec(+b.dataset.g); ciz(); } else if (b.dataset.t) yaz(b.dataset.t);
    else if (b.dataset.h) { const l = h[b.dataset.h].s; if (l.includes(se) && l.length > 1 && se.k[im] === b.dataset.h) se = l.find(s => s !== se); else if (!l.includes(se)) se = l[0]; im = se.k.indexOf(b.dataset.h); ciz(); }
  };
  o.tus = e => { const k = BY(e.key); if (e.key === "Backspace") yaz("sil"); else if (ALFABE.includes(k)) yaz(k); else return; e.preventDefault(); };
  ciz();
}
const TEMA = {
  "Hayvanlar": "ASLAN KEDİ KÖPEK TAVŞAN KARTAL BALIK ZÜRAFA KOYUN TİLKİ KURT PENGUEN YILAN HOROZ GEYİK", "Okul": "KALEM DEFTER SİLGİ CETVEL TAHTA SINIF ÖDEV KİTAP ÇANTA SIRA ÖĞRETMEN HARİTA PERGEL",
  "Uzay": "GÜNEŞ DÜNYA MARS VENÜS UYDU YILDIZ ROKET GEZEGEN SATÜRN NEPTÜN GALAKSİ ASTRONOT", "Vücudumuz": "KALP BEYİN MİDE KEMİK KAS BURUN KULAK AKCİĞER DERİ PARMAK OMUZ BÖBREK",
  "Coğrafya": "DAĞ OVA PLATO VADİ DELTA ADA KÖRFEZ BOĞAZ GÖL NEHİR KIYI ORMAN PUSULA", "Matematik": "SAYI TOPLAMA ÇARPMA BÖLME KESİR AÇI KARE ÜÇGEN KÜP ÇEVRE ALAN GRAFİK",
  "Değerlerimiz": "SEVGİ SAYGI BARIŞ ADALET SABIR DOSTLUK EMANET HOŞGÖRÜ ŞÜKÜR DÜRÜST PAYLAŞMA", "Trafik": "YAYA IŞIK LEVHA KASK KEMER YOLCU SERVİS KALDIRIM GEÇİT POLİS KAVŞAK",
  "Yiyecekler": "ELMA PEYNİR EKMEK YUMURTA BAL ÜZÜM HAVUÇ DOMATES ÇİLEK KARPUZ CEVİZ YOĞURT", "Şehirler": "ANKARA İZMİR BURSA KONYA RİZE VAN SİVAS ADANA MERSİN ORDU TRABZON MALATYA"
};
// Kelime avı: harflerin arasına gizlenmiş sözcükler parmakla çizilerek bulunur.
function avi(o) {
  const { r, z } = o, B = [8, 9, 10][z], tema = r.sec(Object.keys(TEMA)), YON = [[1, 0], [0, 1], ...(z ? [[1, 1]] : []), ...(z > 1 ? [[-1, 0], [1, -1]] : [])], g = Array(B * B).fill(""), L = [];
  for (const w of r.kar(TEMA[tema].split(" ")).filter(w => w.length <= B)) {
    if (L.length === [6, 8, 9][z]) break;
    for (let d = 0; d < 80; d++) {
      const [dx, dy] = r.sec(YON), x = r.say(0, B - 1), y = r.say(0, B - 1), s = w.length - 1; if (x + dx * s < 0 || x + dx * s >= B || y + dy * s < 0 || y + dy * s >= B) continue;
      const k = [...w].map((_, i) => (y + dy * i) * B + x + dx * i); if (k.some((a, i) => g[a] && g[a] !== w[i])) continue;
      k.forEach((a, i) => g[a] = w[i]); L.push({ w, k }); break;
    }
  }
  for (let i = 0; i < g.length; i++) g[i] ||= r.sec([..."AEİIOUKLMNRSTYBD"]);
  o.kutu.innerHTML = `<p class="oy-soru">Konu: <b>${tema}</b>. Sözcüğü parmağınla çiz ya da ilk ve son harfine dokun.</p><div class="oy-avi" style="--n:${B}">${g.map((c, i) => `<span data-h="${i}">${c}</span>`).join("")}</div><div class="oy-liste">${L.map((s, i) => `<span data-w="${i}">${s.w}</span>`).join("")}</div>`;
  const A = o.kutu.querySelector(".oy-avi"), H = [...A.children]; let bas = -1, son = -1, dokun = -1, ac = false;
  const yol = (a, b) => { const ax = a % B, ay = a / B | 0, dx = b % B - ax, dy = (b / B | 0) - ay, n = Math.max(Math.abs(dx), Math.abs(dy)); if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return [a]; return Array.from({ length: n + 1 }, (_, i) => (ay + Math.sign(dy) * i) * B + ax + Math.sign(dx) * i); };
  const goster = l => H.forEach((x, i) => x.classList.toggle("sec", l.includes(i)));
  const dene = l => {
    goster([]); const t = l.map(i => g[i]).join(""), q = [...t].reverse().join(""), i = L.findIndex(s => !s.bitti && (s.w === t || s.w === q)); if (i < 0) return false;
    L[i].bitti = 1; l.forEach(k => H[k].classList.add("tam")); o.kutu.querySelector(`[data-w="${i}"]`).classList.add("tam"); o.ekle(15); o.say(L[i].w + " bulundu! +15");
    if (L.every(s => s.bitti)) { o.ekle(Math.round(o.kalan() / 3)); o.bitir(); } return true;
  };
  const yer = e => { const x = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-h]"); return x && A.contains(x) ? +x.dataset.h : -1; };
  A.onpointerdown = e => { if (o.bitti()) return; bas = son = yer(e); ac = bas >= 0; if (ac) { try { A.setPointerCapture(e.pointerId); } catch {} goster(dokun >= 0 ? yol(dokun, bas) : [bas]); } e.preventDefault(); };
  A.onpointermove = e => { if (!ac) return; const y = yer(e); if (y >= 0 && y !== son) { son = y; dokun = -1; goster(yol(bas, son)); } };
  A.onpointerup = A.onpointercancel = () => { if (!ac) return; ac = false; if (bas !== son) { dokun = -1; dene(yol(bas, son)); } else if (dokun >= 0 && dokun !== bas) { const d = dokun; dokun = -1; dene(yol(d, bas)); } else { dokun = dokun === bas ? -1 : bas; goster(dokun < 0 ? [] : [bas]); } };
}
// Eşini bul: kapalı kartlar ikişer açılır.
const ESLER = {
  "Eş anlamlılar": "siyah=kara|beyaz=ak|cevap=yanıt|soru=sual|okul=mektep|öğrenci=talebe|konuk=misafir|hediye=armağan|kalp=yürek|yıl=sene|zengin=varlıklı|sözcük=kelime",
  "Zıt anlamlılar": "uzun=kısa|sıcak=soğuk|iyi=kötü|açık=kapalı|ağır=hafif|erken=geç|dolu=boş|eski=yeni|kolay=zor|gece=gündüz|büyük=küçük|temiz=kirli",
  "İngilizce sözcükler": "cat=kedi|dog=köpek|book=kitap|red=kırmızı|sun=güneş|water=su|house=ev|bird=kuş|apple=elma|tree=ağaç|school=okul|fish=balık",
  "Çarpma işlemleri": "6 × 7=42|8 × 8=64|7 × 9=63|5 × 6=30|4 × 9=36|3 × 8=24|7 × 7=49|9 × 9=81|6 × 8=48|5 × 9=45|4 × 7=28|6 × 9=54",
  "Ülkeler ve başkentler": "Azerbaycan=Bakü|Yunanistan=Atina|Bulgaristan=Sofya|İran=Tahran|Irak=Bağdat|Suriye=Şam|Gürcistan=Tiflis|Fransa=Paris|Almanya=Berlin|İtalya=Roma|Japonya=Tokyo|Rusya=Moskova"
};
function hafiza(o) {
  const { r, z } = o, tema = r.sec(Object.keys(ESLER)), c = r.kar(ESLER[tema].split("|")).slice(0, [6, 8, 10][z]).flatMap((x, i) => x.split("=").map(t => ({ t, i }))), K = r.kar(c); let ac = [], kilit = false, kalan = c.length / 2;
  o.kutu.innerHTML = `<p class="oy-soru"><b>${tema}</b>: birbirine uyan iki kartı bul.</p><div class="oy-kart">${K.map((_, i) => `<button type="button" data-h="${i}" aria-label="Kapalı kart ${i + 1}">?</button>`).join("")}</div>`;
  const H = [...o.kutu.querySelectorAll("[data-h]")];
  o.kutu.onclick = async e => {
    const b = hucreSec(o.kutu, "h")(e); if (!b || kilit || o.bitti() || b.classList.contains("ac")) return;
    const i = +b.dataset.h; b.className = "ac"; b.textContent = K[i].t; b.setAttribute("aria-label", K[i].t); ac.push(i); if (ac.length < 2) return;
    const [p, q] = ac; ac = [];
    if (K[p].i === K[q].i) { H[p].className = H[q].className = "ac tam"; o.ekle(15); o.say("Eşleşti! +15"); if (!--kalan) { o.ekle(Math.round(o.kalan() / 3)); o.bitir(); } return; }
    kilit = true; o.ekle(-1); await bekle(850); for (const x of [p, q]) { H[x].className = ""; H[x].textContent = "?"; H[x].setAttribute("aria-label", `Kapalı kart ${x + 1}`); } kilit = false;
  };
}
// Harfleri diz: tanımı verilen sözcüğün harfleri karışıktır.
function harf(o) {
  const L = o.r.kar(duzSoz([3, 5, 6][o.z], [5, 7, 9][o.z])).slice(0, 60); let i = -1, w, hf, se;
  const yeni = () => { [w] = [BY(L[++i % L.length][0])]; do hf = o.r.kar([...w]); while (hf.join("") === w && new Set(w).size > 1); se = []; ciz(); };
  const ciz = () => {
    o.kutu.innerHTML = `<p class="oy-soru"><small>${i + 1}. sözcük</small><br><b>${esc(L[i % L.length][1])}</b></p><div class="oy-yuva">${[...w].map((_, k) => `<button type="button" data-y="${k}">${se[k] === undefined ? "" : hf[se[k]]}</button>`).join("")}</div>
      <div class="oy-harf">${hf.map((c, k) => `<button type="button" data-h="${k}" ${se.includes(k) ? "disabled" : ""}>${c}</button>`).join("")}</div><div class="row"><button type="button" data-g="ip">💡 İlk harfler</button><button type="button" data-g="gec">Bunu geç ›</button></div>`;
  };
  const bak = async () => {
    if (se.length < w.length) return; const d = se.map(k => hf[k]).join("");
    if (d === w || L.some(x => BY(x[0]) === d && x[1] === L[i % L.length][1])) { o.kutu.querySelector(".oy-yuva").classList.add("tam"); const p = 10 + w.length * 2; o.ekle(p); o.say(`Doğru! +${p}`); App.cevap?.(); const n = i; await bekle(450); if (!o.bitti() && n === i) yeni(); }
    else { titre(60); o.say("Olmadı, harfleri yeniden diz.", 1); o.kutu.querySelector(".oy-yuva").classList.add("yan"); }
  };
  const sec = k => { if (se.length < w.length && !se.includes(k)) { se.push(k); ciz(); bak(); } };
  o.kutu.onclick = e => {
    const b = e.target.closest("button"); if (!b || o.bitti() || b.disabled || o.kutu.querySelector(".oy-yuva.tam")) return;
    if (b.dataset.h) sec(+b.dataset.h); else if (b.dataset.y) { se = se.slice(0, +b.dataset.y); ciz(); }
    else if (b.dataset.g === "gec") { o.say("Cevap: " + w, 1); yeni(); } else { let n = 0; while (n < w.length && se[n] !== undefined && hf[se[n]] === w[n]) n++; if (n >= w.length - 1) return; se = se.slice(0, n); const k = hf.findIndex((c, k) => c === w[n] && !se.includes(k)); o.ekle(-3); se.push(k); ciz(); bak(); }
  };
  o.tus = e => { if (o.kutu.querySelector(".oy-yuva.tam")) return; if (e.key === "Backspace") { se.pop(); ciz(); } else { const k = hf.findIndex((c, k) => c === BY(e.key) && !se.includes(k)); if (k < 0) return; sec(k); } e.preventDefault(); };
  yeni();
}

// ---- Sayı oyunları
const tuslar = (ek = "") => `<div class="oy-tus">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-t="${n}">${n}</button>`).join("")}<button type="button" data-t="sil" aria-label="Sil">⌫</button><button type="button" data-t="0">0</button>${ek || `<button type="button" data-t="gec">Geç</button>`}</div>`;
function islem(o) {
  const { r, z } = o; let c, seri = 0, v = "", soru;
  const uret = () => {
    const t = r.sec([["+", "+", "-", "×"], ["+", "-", "×", "×", "÷"], ["+", "-", "×", "÷", "?"]][z]); let a, b;
    if (t === "+") { const n = [20, 90, 450][z]; a = r.say(3, n); b = r.say(3, n); return [`${a} + ${b}`, a + b]; }
    if (t === "-") { const n = [20, 99, 500][z]; a = r.say(5, n); b = r.say(1, a - 1); return [`${a} − ${b}`, a - b]; }
    if (t === "×") { a = r.say(2, [5, 9, 12][z]); b = r.say(2, 9); return [`${a} × ${b}`, a * b]; }
    if (t === "÷") { a = r.say(2, 9); b = r.say(2, z > 1 ? 12 : 9); return [`${a * b} ÷ ${a}`, b]; }
    a = r.say(2, 9); b = r.say(3, 12); return [`${a} × ? = ${a * b}`, b];
  };
  o.kutu.innerHTML = `<div class="oy-islem"><b></b><output aria-live="polite">&nbsp;</output><small></small></div>${tuslar()}`;
  const [q, out, s] = o.kutu.querySelector(".oy-islem").children;
  const yeni = () => { do [soru, c] = uret(); while (soru === q.textContent.trim()); v = ""; q.textContent = soru; out.innerHTML = "&nbsp;"; s.textContent = seri > 1 ? `🔥 ${seri} doğru üst üste` : ""; };
  const yaz = t => {
    if (t === "gec") { seri = 0; o.say(`Cevap ${c} idi.`, 1); return yeni(); }
    v = t === "sil" ? v.slice(0, -1) : (v + t).slice(0, 4); out.innerHTML = v || "&nbsp;";
    if (v.length < String(c).length || t === "sil") return;
    if (+v === c) { seri++; const p = 5 + Math.min(5, seri - 1); o.ekle(p); o.say(`Doğru! +${p}`); App.cevap?.(); yeni(); } else { seri = 0; titre(60); o.say("Yanlış, yeniden dene.", 1); v = ""; out.innerHTML = "&nbsp;"; s.textContent = ""; }
  };
  o.kutu.onclick = e => { const b = e.target.closest("[data-t]"); if (b && !o.bitti()) yaz(b.dataset.t); };
  o.tus = e => { if (/^\d$/.test(e.key)) yaz(e.key); else if (e.key === "Backspace") yaz("sil"); else return; e.preventDefault(); };
  yeni();
}
function sudokuKur(r, N, bos) {
  const gy = N / 2, bx = 2 === gy ? 2 : 3, by = 2, taban = (x, y) => (bx * (y % by) + Math.floor(y / by) + x) % N;
  const grup = (n, k) => r.kar(Array.from({ length: n / k }, (_, i) => i)).flatMap(b => r.kar(Array.from({ length: k }, (_, i) => b * k + i)));
  const X = grup(N, bx), Y = grup(N, by), S = r.kar(Array.from({ length: N }, (_, i) => i + 1)), c = Y.flatMap(y => X.map(x => S[taban(x, y)])), g = [...c];
  const uygun = (g, i, n) => { const x = i % N, y = i / N | 0; for (let k = 0; k < N; k++) if (g[y * N + k] === n || g[k * N + x] === n) return false; const X0 = x - x % bx, Y0 = y - y % by; for (let a = 0; a < by; a++) for (let b = 0; b < bx; b++) if (g[(Y0 + a) * N + X0 + b] === n) return false; return true; };
  const cozum = g => { let en = -1, l; for (let i = 0; i < g.length; i++) if (!g[i]) { const m = S.filter(n => uygun(g, i, n)); if (en < 0 || m.length < l.length) { en = i; l = m; } } if (en < 0) return 1; let t = 0; for (const n of l) { g[en] = n; t += cozum(g); g[en] = 0; if (t > 1) break; } return t; };
  for (const i of r.kar(g.map((_, i) => i))) { if (!bos) break; const e = g[i]; g[i] = 0; if (cozum([...g]) === 1) bos--; else g[i] = e; }
  return { c, g, bx, by };
}
function sudoku(o) {
  const N = o.z ? 6 : 4, { c, g, bx, by } = sudokuKur(o.r, N, [9, 17, 23][o.z]); let se = g.indexOf(0), kalan = g.filter(x => !x).length;
  o.kutu.innerHTML = `<p class="oy-soru">Her satırda, sütunda ve kalın çizgili kutuda 1'den ${N}'${N === 4 ? "e" : "ya"} kadar her sayı bir kez olsun.</p><div class="oy-sud" style="--n:${N}">${g.map((n, i) => { const x = i % N, y = i / N | 0; return `<button type="button" data-h="${i}" class="${n ? "sabit" : ""}${x % bx === bx - 1 && x < N - 1 ? " sg-k" : ""}${y % by === by - 1 && y < N - 1 ? " al-k" : ""}" aria-label="${y + 1}. satır ${x + 1}. sütun">${n || ""}</button>`; }).join("")}</div><div class="oy-sec">${Array.from({ length: N }, (_, i) => `<button type="button" data-t="${i + 1}">${i + 1}</button>`).join("")}</div>`;
  const H = [...o.kutu.querySelectorAll("[data-h]")], ciz = () => H.forEach((b, i) => b.classList.toggle("sec", i === se));
  const yaz = n => {
    if (se < 0 || g[se]) return; const b = H[se];
    if (c[se] === n) { g[se] = n; b.textContent = n; b.classList.remove("yan"); b.classList.add("tam"); o.ekle(5); if (!--kalan) { o.ekle(Math.round(o.kalan() / 5)); return o.bitir(); } const s = g.findIndex((x, i) => !x && i > se); se = s < 0 ? g.indexOf(0) : s; ciz(); }
    else { o.ekle(-2); titre(60); b.classList.add("yan"); o.say(`Buraya ${n} gelmez. −2`, 1); setTimeout(() => b.classList.remove("yan"), 700); }
  };
  o.kutu.onclick = e => { const b = e.target.closest("button"); if (!b || o.bitti()) return; if (b.dataset.h) { if (!g[+b.dataset.h]) { se = +b.dataset.h; ciz(); } } else yaz(+b.dataset.t); };
  o.tus = e => { const y = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N }[e.key]; if (y) { se = Math.min(N * N - 1, Math.max(0, se + y)); ciz(); } else if (+e.key >= 1 && +e.key <= N) yaz(+e.key); else return; e.preventDefault(); };
  ciz();
}
// Hedef sayı: verilen sayılar dört işlemle hedefe ulaştırılır. Hedef sayılardan üretildiği için her zaman çözülür.
const ISLEM = { "+": (a, b) => a + b, "−": (a, b) => a > b ? a - b : null, "×": (a, b) => a * b, "÷": (a, b) => b && a % b === 0 && b > 1 ? a / b : null };
function hedefKur(r, z) {
  for (;;) {
    const l = Array.from({ length: 3 + z }, () => r.say(2, z ? 12 : 9)), s = r.kar(l), yol = []; let t = s[0];
    for (const n of s.slice(1)) { const op = r.sec(["+", "+", "−", "×", ...(z ? ["÷"] : [])]), y = ISLEM[op](t, n); if (y === null || y > 200) { t = 0; break; } yol.push(`${t} ${op} ${n} = ${y}`); t = y; }
    if (t > 9 && !l.includes(t)) return { l, t, yol };
  }
}
function hedef(o) {
  let s, l, a, op, n = 0;
  const yeni = () => { s = hedefKur(o.r, o.z); n++; bas(); }, bas = () => { l = s.l.map((v, i) => ({ v, i })); a = op = null; ciz(); };
  const ciz = () => { o.kutu.innerHTML = `<div class="oy-hedef"><small>${n}. hedef</small><b>${s.t}</b><span>Bütün sayıları kullanarak hedefe ulaş.</span></div><div class="oy-tas">${l.map((x, i) => `<button type="button" data-h="${i}" class="${a === i ? "sec" : ""}">${x.v}</button>`).join("")}</div><div class="oy-op">${Object.keys(ISLEM).map(k => `<button type="button" data-o="${k}" class="${op === k ? "sec" : ""}" ${a === null ? "disabled" : ""}>${k}</button>`).join("")}</div><div class="row"><button type="button" data-g="bas">↺ Baştan</button><button type="button" data-g="gec">Çözümü göster, geç ›</button></div>`; };
  o.kutu.onclick = async e => {
    const b = e.target.closest("button"); if (!b || o.bitti()) return; const d = b.dataset;
    if (d.g === "bas") return bas(); if (d.g) { o.say(s.yol.join(", "), 1); return yeni(); }
    if (d.o) { op = d.o; return ciz(); }
    const i = +d.h; if (a === null || op === null) { a = a === i ? null : i; return ciz(); } if (a === i) { a = op = null; return ciz(); }
    const y = ISLEM[op](l[a].v, l[i].v); if (y === null) { o.say(op === "÷" ? "Kalansız bölünmeli." : "Büyükten küçüğü çıkar.", 1); op = null; return ciz(); }
    l = l.filter((_, k) => k !== a && k !== i); l.push({ v: y }); a = l.length > 1 ? l.length - 1 : null; op = null; ciz();
    if (l.length > 1) return; if (y === s.t) { const p = 20 + o.z * 5, k = n; o.ekle(p); o.say(`Hedefe ulaştın! +${p}`); App.cevap?.(); o.kutu.querySelector(".oy-tas button").classList.add("tam"); await bekle(700); if (!o.bitti() && k === n) yeni(); } else { titre(60); o.say(`${y} oldu, hedef ${s.t}. Baştan dene.`, 1); await bekle(900); if (!o.bitti() && l.length === 1 && l[0].v === y) bas(); }
  };
  yeni();
}
// Sayı birleştir: aynı sayılar kayarak birleşir.
function birlestir(o) {
  const N = o.z > 1 ? 5 : 4, g = Array(N * N).fill(0), koy = () => { const b = g.flatMap((x, i) => x ? [] : [i]); if (b.length) g[o.r.sec(b)] = o.r() < .9 ? 2 : 4; };
  o.kutu.innerHTML = `<p class="oy-soru">Kaydır: aynı sayılar birleşip iki katına çıkar.</p><div class="oy-bir" style="--n:${N}">${"<b></b>".repeat(N * N)}</div><div class="oy-ok"><button type="button" data-y="0" aria-label="Sola">←</button><button type="button" data-y="1" aria-label="Yukarı">↑</button><button type="button" data-y="3" aria-label="Aşağı">↓</button><button type="button" data-y="2" aria-label="Sağa">→</button></div>`;
  const A = o.kutu.querySelector(".oy-bir"), ciz = () => [...A.children].forEach((b, i) => { b.textContent = g[i] || ""; b.style.setProperty("--k", g[i] ? Math.log2(g[i]) : 0); b.className = g[i] ? "d" : ""; });
  const hat = y => Array.from({ length: N }, (_, s) => Array.from({ length: N }, (_, i) => { const k = y > 1 ? N - 1 - i : i; return y % 2 ? k * N + s : s * N + k; }));
  const kay = (y, dene) => { let p = 0, oynadi = false; for (const h of hat(y)) { const l = h.map(i => g[i]).filter(Boolean), c = []; for (let i = 0; i < l.length; i++) if (l[i] === l[i + 1]) { c.push(l[i] * 2); p += l[i] * 2; i++; } else c.push(l[i]); h.forEach((k, i) => { if ((c[i] || 0) !== g[k]) { oynadi = true; if (!dene) g[k] = c[i] || 0; } }); } return dene ? oynadi : [oynadi, p]; };
  const git = y => { if (o.bitti()) return; const [k, p] = kay(y); if (!k) return; koy(); if (p) o.ekle(p); ciz(); if (![0, 1, 2, 3].some(y => kay(y, true))) { o.say("Yer kalmadı!", 1); o.bitir(); } };
  let bx, by; A.onpointerdown = e => { bx = e.clientX; by = e.clientY; try { A.setPointerCapture(e.pointerId); } catch {} };
  A.onpointerup = e => { const x = e.clientX - bx, y = e.clientY - by; if (Math.max(Math.abs(x), Math.abs(y)) > 22) git(Math.abs(x) > Math.abs(y) ? x > 0 ? 2 : 0 : y > 0 ? 3 : 1); };
  o.kutu.onclick = e => { const b = e.target.closest("[data-y]"); if (b) git(+b.dataset.y); };
  o.tus = e => { const y = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2, ArrowDown: 3 }[e.key]; if (y === undefined) return; git(y); e.preventDefault(); };
  koy(); koy(); ciz();
}

// ---- Harita oyunları
const TANINAN = ["34", "6", "35", "7", "42", "1", "16", "61", "25", "65", "21", "27", "38", "58", "17", "33", "44", "55", "53", "36", "48", "26", "63", "37", "22"];
const DUNYA = ["Russia", "China", "India", "Japan", "Australia", "Brazil", "Argentina", "Canada", "United States of America", "Mexico", "Egypt", "South Africa", "Algeria", "Saudi Arabia", "Kazakhstan", "Iran", "Indonesia", "Greenland", "Libya", "Mongolia", "Turkey", "Nigeria", "Peru", "Madagascar", "Pakistan"];
const haritaKutu = (kutu, d, buyuk, ad) => `<div class="oy-har"><div class="hr"><svg viewBox="${kutu.join(" ")}" style="width:${buyuk * 100}%" role="img" aria-label="${ad}">${d.map(([k, p, c, g]) => `<path d="${p}" data-k="${esc(k)}" ${g ? `data-g="${g}"` : ""} style="fill:${c}"></path>`).join("")}</svg></div><span class="ikili"><button type="button" data-b="-.5" aria-label="Haritayı küçült">−</button><button type="button" data-b=".5" aria-label="Haritayı büyüt">+</button></span></div>`;
async function haritaVer(o) { try { return await App.haritaVeri.yukle(); } catch { o.kutu.innerHTML = "<p>Harita yüklenemedi. İnternete bağlanıp yeniden dene.</p>"; return null; } }
function yakin(o) { const h = o.kutu.querySelector(".hr"), s = h.querySelector("svg"); let b = parseFloat(s.style.width) / 100; return y => { const x = (h.scrollLeft + h.clientWidth / 2) / h.scrollWidth, u = (h.scrollTop + h.clientHeight / 2) / h.scrollHeight; b = Math.min(5, Math.max(1, b + y)); s.style.width = b * 100 + "%"; h.scrollLeft = x * h.scrollWidth - h.clientWidth / 2; h.scrollTop = u * h.scrollHeight - h.clientHeight / 2; }; }
const ortala = (o, p) => { const h = o.kutu.querySelector(".hr"), a = h.getBoundingClientRect(), b = p.getBoundingClientRect(); h.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, top: b.top + b.height / 2 - a.top - a.height / 2, behavior: "smooth" }); };
/** L: [[görünen ad, hedef]], uyar(yol, hedef): dokunulan yer doğru mu, adi(yol): dokunulan yerin adı */
function haritaBul(o, d, kutu, buyuk, L, uyar, adi, ad, ip) {
  o.kutu.innerHTML = `<p class="oy-soru"></p>${haritaKutu(kutu, d, buyuk, ad)}<p class="not">Yakınlaştırmak için + düğmesine dokun, haritayı kaydırabilirsin.</p>`;
  const s = o.kutu.querySelector(".oy-soru"), P = [...o.kutu.querySelectorAll("path")], bz = yakin(o); let i = 0, hata = 0, kilit = false;
  const sor = () => { if (i === L.length) { o.ekle(Math.round(o.kalan() / 4)); return o.bitir(); } s.innerHTML = `<small>${i + 1} / ${L.length}</small> Haritada bul: <b>${esc(L[i][0])}</b>${ip ? `<br><small>${esc(ip(L[i][1]))}</small>` : ""}`; };
  o.kutu.onclick = async e => {
    const b = e.target.closest("[data-b]"); if (b) return bz(+b.dataset.b);
    const p = e.target.closest("path"); if (!p || kilit || o.bitti()) return;
    const dogru = P.filter(x => uyar(x, L[i][1]));
    if (dogru.includes(p)) { const pu = [10, 6, 3][hata] || 1; o.ekle(pu); o.say(`${L[i][0]}, doğru! +${pu}`); App.cevap?.(); dogru.forEach(x => x.classList.add("tam")); }
    else { titre(60); o.say(`Orası ${adi(p)}. ${hata < 2 ? "Yeniden dene." : "Doğru yer parlıyor."}`, 1); p.classList.add("yan"); setTimeout(() => p.classList.remove("yan"), 700); if (++hata < 3) return; dogru.forEach(x => x.classList.add("parla")); if (dogru[0]) ortala(o, dogru[0]); }
    kilit = true; await bekle(hata > 2 ? 1600 : 650); dogru.forEach(x => x.classList.remove("parla", "tam")); kilit = false; hata = 0; i++; if (!o.bitti()) sor();
  };
  sor();
}
async function il(o) {
  const H = await haritaVer(o); if (!H || o.bitti()) return; const V = App.haritaVeri, il = H.tr.il, d = Object.entries(il).map(([p, [, y]]) => [p, y, V.BOLGE[V.ILBOLGE[p]][1]]);
  if (!o.z) return haritaBul(o, d, H.tr.kutu, 1, o.r.kar(Object.entries(V.BOLGE)).map(([k, v]) => [v[0] + " Bölgesi", k]), (x, k) => V.ILBOLGE[x.dataset.k] === k, x => V.BOLGE[V.ILBOLGE[x.dataset.k]][0] + " Bölgesi", "Türkiye haritası");
  haritaBul(o, d, H.tr.kutu, 1.5, o.r.kar(o.z > 1 ? Object.keys(il) : TANINAN).slice(0, 10).map(p => [il[p][0], p]), (x, k) => x.dataset.k === k, x => il[x.dataset.k][0], "Türkiye il haritası", p => `${V.BOLGE[V.ILBOLGE[p]][0]} Bölgesi`);
}
async function ulke(o) {
  const H = await haritaVer(o); if (!H || o.bitti()) return; const V = App.haritaVeri, kb = p => V.UL[p]?.[1], renk = p => V.KITA[kb(p)]?.[1] || "var(--kara)", D = H.dunya.l.map(([k, y]) => [k, y, renk(k)]);
  const adi = x => V.UL[x.dataset.k]?.[0] || "burası değil";
  if (o.z === 0) return haritaBul(o, D, H.dunya.kutu, 1, o.r.kar(Object.entries(V.KITA)).map(([k, v]) => [v[0], k]), (x, k) => kb(x.dataset.k) === k, x => V.KITA[kb(x.dataset.k)]?.[0] || "bir kıta parçası", "Dünya haritası");
  if (o.z === 1) return haritaBul(o, H.komsu.l.map(([k, y]) => [k, y, k === "Turkey" ? "#c0392b" : V.KOMSU[k]?.[3] || "var(--kara)"]), H.komsu.kutu, 1, o.r.kar(Object.entries(V.KOMSU)).map(([k, v]) => [v[0], k]), (x, k) => x.dataset.k === k, x => V.KOMSU[x.dataset.k]?.[0] || (x.dataset.k === "Turkey" ? "Türkiye" : V.UL[x.dataset.k]?.[0] || "komşumuz değil"), "Türkiye ve komşuları", k => "Başkenti " + V.KOMSU[k][1]);
  haritaBul(o, D, H.dunya.kutu, 2, o.r.kar(DUNYA.filter(k => V.UL[k])).slice(0, 10).map(k => [V.UL[k][0].replace(/ \(.*/, ""), k]), (x, k) => x.dataset.k === k, adi, "Dünya haritası", k => V.KITA[kb(k)][0]);
}
// Çoktan seçmeli ortak düzen: soru ekranı + 4 seçenek
function secmeli(o, n, soru) {
  let i = 0, t0, kilit = false, x;
  const yeni = () => { if (i === n) return o.bitir(); x = soru(i); t0 = Date.now(); o.kutu.innerHTML = `<p class="oy-soru"><small>${i + 1} / ${n}</small>${x.q ? ` ${x.q}` : ""}</p>${x.ust || ""}<div class="opts oy-sk">${x.o.map((s, k) => `<button type="button" data-h="${k}">${x.ham ? s : esc(s)}</button>`).join("")}</div>`; x.sonra?.(); };
  o.kutu.onclick = async e => {
    const z = e.target.closest("[data-b]"); if (z) return x.yakin?.(+z.dataset.b);
    const b = e.target.closest("[data-h]"); if (!b || kilit || o.bitti()) return; kilit = true;
    const d = +b.dataset.h === x.d, p = 10 + Math.max(0, 5 - Math.floor((Date.now() - t0) / 2500)); b.classList.add(d ? "g" : "b"); App.cevap?.();
    if (d) { o.ekle(p); o.say(`Doğru! +${p}`); } else { titre(60); o.kutu.querySelector(`[data-h="${x.d}"]`).classList.add("g"); o.say(x.y || "Doğru cevap yeşil olan.", 1); }
    await bekle(d ? 650 : x.y ? 2200 : 1300); kilit = false; i++; if (!o.bitti()) yeni();
  };
  o.tus = e => { if (+e.key >= 1 && +e.key <= 4) o.kutu.querySelector(`[data-h="${e.key - 1}"]`)?.click(); };
  yeni();
}
async function hangiIl(o) {
  const H = await haritaVer(o); if (!H || o.bitti()) return; const V = App.haritaVeri, il = H.tr.il, L = o.r.kar(o.z ? Object.keys(il) : TANINAN).slice(0, 10), T = L.map(p => { const b = Object.keys(il).filter(x => x !== p && (o.z < 2 || V.ILBOLGE[x] === V.ILBOLGE[p])), s = o.r.kar([p, ...o.r.kar(b).slice(0, 3)]); return { p, s }; });
  secmeli(o, 10, i => ({ q: "Parlayan il hangisi?", ust: haritaKutu(H.tr.kutu, Object.entries(il).map(([p, [, y]]) => [p, y, p === T[i].p ? "#e23b2e" : "var(--kara)"]), 1, "Türkiye haritası, bir il işaretli"), o: T[i].s.map(p => il[p][0]), d: T[i].s.indexOf(T[i].p), y: `Orası ${il[T[i].p][0]} (${V.BOLGE[V.ILBOLGE[T[i].p]][0]} Bölgesi).`,
    sonra() { const p = o.kutu.querySelector(`path[data-k="${T[i].p}"]`); p.classList.add("parla"); p.parentNode.append(p); this.yakin = yakin(o); } }));
}

// Plakadan ili (ya da ilden plakayı) bilme
async function plaka(o) {
  const H = await haritaVer(o); if (!H || o.bitti()) return; const il = H.tr.il, iki = p => String(p).padStart(2, "0"), ters = o.z > 1, L = o.r.kar(o.z ? Object.keys(il) : TANINAN).slice(0, 10), T = L.map(p => o.r.kar([p, ...o.r.kar(Object.keys(il).filter(x => x !== p)).slice(0, 3)]));
  secmeli(o, 10, i => { const p = L[i], ad = il[p][0]; return { q: ters ? "Bu ilin plaka kodu kaç?" : "Bu plaka hangi ilin?", ust: `<div class="oy-plaka"><i>TR</i><b>${ters ? esc(ad) : iki(p) + " BİL " + (100 + i * 7)}</b></div>`, o: T[i].map(x => ters ? iki(x) : il[x][0]), d: T[i].indexOf(p), y: `${iki(p)} plakası ${ad} ilinindir.` }; });
}

// ---- Sözcük yarışları
const ciftler = tur => { const g = new Set(); return sozler(tur).filter(([a, b]) => a.length < 24 && b.length < 34 && !g.has(b) && g.add(b)); };
function sozYarisi(o, L, soru) {
  const D = o.r.kar(L).slice(0, 10), S = D.map(([a, b, t]) => o.r.kar([b, ...o.r.kar([...new Set(L.filter(x => x[1] !== b && x[0] !== a && x[1] !== a && x[0] !== b && x[2] === t).map(x => x[1]))]).slice(0, 3)]));
  secmeli(o, 10, i => ({ q: `${soru(D[i])}<br><b class="oy-soz">${esc(D[i][0])}</b>`, o: S[i], d: S[i].indexOf(D[i][1]), y: `${D[i][0]}: ${D[i][1]}` }));
}
function ingilizce(o) { const L = ciftler("ingilizce"), k = L.filter(x => !/ /.test(x[0])); sozYarisi(o, o.z === 2 ? L.map(([a, b]) => [b, a]) : o.z ? k : k.filter(x => x[0].length < 7).slice(0, 120), () => o.z === 2 ? "İngilizcesi hangisi?" : "Türkçesi hangisi?"); }
function kelime(o) { const e = ciftler("esanlam").map(x => [...x, "e"]), z = ciftler("zit").map(x => [...x, "z"]); sozYarisi(o, o.z === 0 ? e : o.z === 1 ? z : [...e, ...z], x => x[2] === "e" ? "<u>Eş</u> anlamlısı hangisi?" : "<u>Zıt</u> anlamlısı hangisi?"); }

// Doğru mu, yanlış mı: süre bitene kadar kısa bilgiler
function dogruMu(o) {
  const { r } = o, ing = ciftler("ingilizce").filter(x => !/ /.test(x[0])), es = ciftler("esanlam"), zt = ciftler("zit");
  const baska = (L, b) => { let x; do x = r.sec(L)[1]; while (x === b); return x; };
  const cumle = () => {
    const d = r() < .5, t = o.z === 1 ? "s" : o.z === 2 ? r.sec("iez") : r.sec("ssiez");
    if (t === "s") { const a = r.say(2, 10), b = r.say(2, 10), [m, c] = r.sec([[`${a} × ${b}`, a * b], [`${a * b} ÷ ${a}`, b], [`${a * 7} + ${b * 6}`, a * 7 + b * 6], [`${a * 9 + b} − ${b * 2}`, a * 9 - b]]); const y = d ? c : Math.max(0, c + r.sec([-2, -1, 1, 2, 10])); return [`${m} = ${y}`, y === c, `${m} = ${c}`]; }
    const L = t === "i" ? ing : t === "e" ? es : zt, [a, b] = r.sec(L), y = d ? b : baska(L, b), k = x => t === "i" ? `<small>İngilizce</small><br>${esc(a)} = ${esc(x)}` : `<small>${t === "e" ? "Eş" : "Zıt"} anlamlı</small><br>${esc(a)} – ${esc(x)}`;
    return [k(y), d, `${a}: ${b}`];
  };
  let c, seri = 0;
  o.kutu.innerHTML = `<div class="oy-islem oy-dy"><b></b><small></small></div><div class="oy-ikili"><button type="button" data-d="1" class="ev">✓ Doğru</button><button type="button" data-d="0" class="ha">✗ Yanlış</button></div>`;
  const [q, s] = o.kutu.querySelector(".oy-islem").children, yeni = () => { c = cumle(); q.innerHTML = c[0]; s.textContent = seri > 1 ? `🔥 ${seri} doğru üst üste` : ""; };
  const ver = d => { if (o.bitti()) return; App.cevap?.(); if (d === c[1]) { seri++; const p = 5 + Math.min(5, seri - 1); o.ekle(p); o.say(`Bildin! +${p}`); } else { seri = 0; o.ekle(-3); titre(60); o.say("Olmadı. " + c[2], 1); } yeni(); };
  o.kutu.onclick = e => { const b = e.target.closest("[data-d]"); if (b) ver(b.dataset.d === "1"); };
  o.tus = e => { if (e.key === "ArrowLeft") ver(true); else if (e.key === "ArrowRight") ver(false); else return; e.preventDefault(); };
  yeni();
}

// ---- Bilgi yarışı: konulardaki sorulardan
function bilgi(o) {
  const G = [null, ["matematik", "fen"], ["turkce", "sosyal", "ingilizce", "din", "insan", "trafik", "sanat"]][o.z];
  const D = o.r.kar(DERS.filter(d => !G || G.includes(d.id))), S = Array.from({ length: 10 }, (_, i) => { const s = D[i % D.length]; let q; do q = o.r.sec(o.r.sec(o.r.sec(s.u).k).s); while (q.q.length > 190 || q.o.length < 3); return { s, q }; });
  secmeli(o, 10, i => { const { s, q } = S[i], l = o.r.kar(q.o); return { q: `<small>· ${s.ad}</small><br><b>${App.met(q.q)}</b>`, o: l.map(App.met), ham: 1, d: l.indexOf(q.o[0]), y: q.y }; });
}

const ZOR = ["Kolay", "Orta", "Zor"];
const OYUN = {
  okey: ["Okey", "🀄", "Masa", "Taş çek, taş at; perlerini diz, elini ilk bitiren kazansın.", null, [0, 0, 0]],
  domino: ["Domino", "🁫", "Masa", "Uçlardaki sayıya uyan taşı koy, taşlarını ilk sen bitir.", null, [0, 0, 0]],
  okey101: ["101 Okey", "🎲", "Masa", "Perlerini topla, elini masaya aç; yerdeki perlere taş ekle ve ilk bitiren ol.", null, [0, 0, 0], ["51 ile aç", "81 ile aç", "101 ile aç"]],
  kizma: ["Kızma Birader", "🎯", "Masa", "Zar at, piyonlarını yürüt, rakibini yolla; bütün piyonlarını ilk sen eve götür.", null, [0, 0, 0], ["2 piyon", "3 piyon", "4 piyon"]],
  esli: ["Sırayla Eşini Bul", "🎴", "Masa", "Aynı masada sırayla kart açın; eşi bulan bir daha oynar.", null, [0, 0, 0], ["16 kart", "20 kart", "24 kart"]],
  fetih: ["Türkiye Fethi", "🚩", "Masa", "Aynı soruyu birlikte cevaplayın; doğru bilen haritada yeni iller alır.", null, [0, 0, 0], ["Karışık", "Matematik ve fen", "Sözel dersler"]],
  bilgim: ["Bilgi Masası", "🙋", "Masa", "Soru herkese aynı anda gelir. İlk doğru cevap çok puan alır.", null, [0, 0, 0], ["Karışık", "Matematik ve fen", "Sözel dersler"]],
  islemm: ["İşlem Masası", "✖️", "Masa", "Aynı işlemi aynı anda görün; en hızlı ve doğru yapan öne geçsin.", null, [0, 0, 0]],
  bulmaca: ["Kare Bulmaca", "🧩", "Bulmaca", "Tanımı oku, sözcüğü karelere yaz. Sözcükler birbirini keser.", bulmaca, [300, 420, 540]],
  avi: ["Kelime Avı", "🔎", "Bulmaca", "Harflerin arasına gizlenen sözcükleri çizerek bul.", avi, [180, 210, 240]],
  hafiza: ["Eşini Bul", "🃏", "Bulmaca", "Kartları aç, birbirine uyan iki kartı aklında tut.", hafiza, [120, 160, 200]],
  harf: ["Harfleri Diz", "🔤", "Bulmaca", "Karışık harflerden tanımı verilen sözcüğü kur.", harf, [120, 120, 120]],
  islem: ["Hızlı İşlem", "⚡", "Sayı", "Süre dolmadan yapabildiğin kadar işlem yap. Üst üste doğrular çok puan getirir.", islem, [90, 90, 90]],
  sudoku: ["Sudoku", "🔢", "Sayı", "Her satır, sütun ve kutuda her sayı bir kez bulunur.", sudoku, [180, 360, 480], ["Kolay 4×4", "Orta 6×6", "Zor 6×6"]],
  hedef: ["Hedef Sayı", "🎯", "Sayı", "Verilen sayıları dört işlemle hedefe ulaştır.", hedef, [150, 180, 240]],
  birlestir: ["Sayı Birleştir", "🧮", "Sayı", "Aynı sayıları kaydırıp birleştir, en büyük puanı topla.", birlestir, [120, 240, 300], ["2 dakika", "4 dakika", "Büyük alan"]],
  il: ["İl Bul", "📍", "Harita", "Adı söylenen bölgeyi ya da ili haritada bul.", il, [120, 180, 240], ["Bölgeler", "Bilinen iller", "81 il"]],
  hangiil: ["Bu Hangi İl?", "🗺️", "Harita", "Haritada parlayan ilin adını seç.", hangiIl, [150, 150, 150]],
  ulke: ["Dünyayı Gez", "🌍", "Harita", "Kıtaları, komşularımızı ve ülkeleri haritada bul.", ulke, [120, 150, 240], ["Kıtalar", "Komşularımız", "Ülkeler"]],
  plaka: ["Plaka Bilmece", "🚗", "Harita", "Arabanın plakasına bak, hangi ilden geldiğini bul.", plaka, [120, 120, 120], ["Bilinen iller", "81 il", "İlden plakaya"]],
  bilgi: ["Bilgi Yarışı", "🏆", "Bilgi", "Derslerinden 10 soru. Doğru ve hızlı cevap çok puan getirir.", bilgi, [240, 240, 240], ["Karışık", "Matematik ve fen", "Sözel dersler"]],
  dogru: ["Doğru mu Yanlış mı?", "⚖️", "Bilgi", "Süre dolmadan bilgilerin doğru olup olmadığını söyle.", dogruMu, [60, 60, 60], ["Karışık", "İşlemler", "Sözcükler"]],
  ingilizce: ["İngilizce Yarışı", "🔠", "Bilgi", "İngilizce sözcüğün anlamını dört seçenekten bul.", ingilizce, [120, 120, 120], ["Kolay", "Zor", "Türkçeden İngilizceye"]],
  kelime: ["Kelime Yarışı", "📖", "Bilgi", "Sözcüğün eş ya da zıt anlamlısını seç.", kelime, [120, 120, 120], ["Eş anlamlı", "Zıt anlamlı", "Karışık"]]
};
const seviye = id => OYUN[id][6] || ZOR, sureYaz = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const rekorAd = () => "bilgin-oyun-" + (App.uye?.id || "konuk"), rekorlar = () => { try { return JSON.parse(localStorage.getItem(rekorAd())) || {}; } catch { return {}; } };
const rekorYaz = (id, z, p) => { const r = rekorlar(), k = id + z, e = r[k] || 0; if (p > e) { r[k] = p; try { localStorage.setItem(rekorAd(), JSON.stringify(r)); } catch {} } return p > e; };

let simdiki = null;
/** Oyunu başlatır. ops: { id, z, tohum, puan(p), son({p, sn}), cik() } */
function baslat(el, ops) {
  durdur(); const [ad, si, , , kur, sureler] = OYUN[ops.id], sure = sureler[ops.z]; let puan = 0, bit = false, son = Date.now() + sure * 1000, mz = 0;
  document.body.classList.add("oyunda");
  el.style.setProperty("--c", GRUPLAR.find(x => x[0] === OYUN[ops.id][2])[2]);
  el.innerHTML = `<div class="oy-ust"><b>${si} ${ad}</b><span class="oy-sure" role="timer">${sureYaz(sure)}</span><span class="oy-puan">0</span><button type="button" class="oy-cik" aria-label="Oyundan çık">✕</button></div><div class="oy-saha"></div><p class="oy-mesaj" aria-live="polite"></p>`;
  const [ust, saha, mesaj] = el.children, S = ust.querySelector(".oy-sure"), P = ust.querySelector(".oy-puan");
  const o = {
    kutu: saha, r: uretec(ops.tohum), z: ops.z, tus: null, bitti: () => bit || !saha.isConnected, kalan: () => Math.max(0, Math.round((son - Date.now()) / 1000)),
    ekle(n) { if (bit) return; puan = Math.max(0, puan + n); P.textContent = puan; P.classList.remove("zip"); void P.offsetWidth; P.classList.add("zip"); ops.puan?.(puan); },
    say(m, kotu) { mesaj.textContent = m; mesaj.className = "oy-mesaj gor" + (kotu ? " k" : ""); clearTimeout(mz); mz = setTimeout(() => mesaj.className = "oy-mesaj", kotu ? 2600 : 1300); },
    hizlan(n) { if (o.kalan() > n) { son = Date.now() + n * 1000; return true; } },
    bitir() { if (bit) return; const sn = sure - o.kalan(); bit = true; temizle(); setTimeout(() => ops.son({ p: puan, sn }), 500); }
  };
  const tik = setInterval(() => { if (!saha.isConnected) return durdur(); const k = o.kalan(), y = sureYaz(k); if (S.textContent !== y) S.textContent = y; S.classList.toggle("az", k <= 10); if (!k) { o.say("Süre doldu!", 1); o.bitir(); } }, 250);
  const tus = e => { if (!bit && o.tus && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) o.tus(e); };
  document.addEventListener("keydown", tus);
  function temizle() { clearInterval(tik); clearTimeout(mz); document.removeEventListener("keydown", tus); if (simdiki === o) simdiki = null; }
  o.kapat = () => { bit = true; temizle(); }; simdiki = o;
  ust.querySelector(".oy-cik").onclick = () => { if (bit || !puan || confirm("Oyundan çıkılsın mı?")) { durdur(); ops.cik(); } };
  kur(o); scrollTo(0, 0);
}
function durdur() { simdiki?.kapat(); simdiki = null; document.body.classList.remove("oyunda"); }
addEventListener("hashchange", () => { if (!/^#(oyun|oda)-/.test(location.hash)) durdur(); });

// ---- Sayfalar
const GRUPLAR = [["Masa", "Birlikte oynanan masa oyunları", "#0f766e"], ["Bulmaca", "Bulmaca oyunları", "#7b4fb5"], ["Sayı", "Sayı oyunları", "#1f73b7"], ["Harita", "Harita oyunları", "#1f7a4d"], ["Bilgi", "Yarışma oyunları", "#b8650b"]];
const karo = (id, i) => { const [ad, si, g, ac] = OYUN[id], r = rekorlar(), en = Math.max(0, ...[0, 1, 2].map(z => r[id + z] || 0)); return `<a class="oy-karo" href="#oyun-${id}" style="--c:${GRUPLAR.find(x => x[0] === g)[2]};--i:${i}"><i aria-hidden="true">${si}</i><b>${ad}</b><small>${ac}</small>${en ? `<em>En iyi: ${en}</em>` : ""}</a>`; };
const acik = k => !App.oyunAcik || App.oyunAcik(k); // yönetici kapatmış olabilir
function liste() {
  durdur();
  app.innerHTML = `<div class="w nar oyz"><h1>Oyunlar</h1>${App.oda && App.acikMi?.("oda") !== false ? App.oda.katilKutu() : ""}${GRUPLAR.filter(([g]) => Object.keys(OYUN).some(k => OYUN[k][2] === g && acik(k))).map(([g, ad, renk]) => `<section class="oy-grup" style="--c:${renk}"><h2>${ad}</h2><div class="oy-karolar">${Object.keys(OYUN).filter(k => OYUN[k][2] === g && acik(k)).map(karo).join("")}</div></section>`).join("")}</div>`;
  App.oda?.katilBagla();
}
const zSec = (id, z) => `<div class="row oy-z" role="group" aria-label="Seviye">${seviye(id).map((a, i) => `<button type="button" class="chip" data-z="${i}" aria-pressed="${i === z}">${a}</button>`).join("")}</div>`;
let sonZ = {};
function oyunS(id) {
  durdur(); const [ad, si, g, ac, , s] = OYUN[id], ms = g === "Masa", z = sonZ[id] ?? 0, r = rekorlar()[id + z];
  app.innerHTML = `<div class="w nar oyz"><h1>${ad}</h1><div class="oy-kapak" style="--c:${GRUPLAR.find(x => x[0] === g)[2]}"><i aria-hidden="true">${si}</i><p>${ac}</p><small>${ms ? "4 kişilik masa · boş yerlere robot oturur" : "Süre: " + sureYaz(s[z])}${r ? ` · En iyi puanın: ${r}` : ""}</small></div>${zSec(id, z)}
    <div class="oy-mod"><button type="button" class="pri" id="oy1">${ms ? "Robotlarla hemen oyna" : "Tek başına oyna"}</button>${App.oda && App.acikMi?.("oda") !== false ? `<button type="button" id="cok">${ms ? "Masa kur, arkadaşlarını çağır" : "Arkadaşlarınla yarış (2–4 kişi)"}</button>` : ""}</div><div class="row"><a class="btn" href="#oyunlar">‹ Bütün oyunlar</a></div></div>`;
  app.querySelectorAll("[data-z]").forEach(b => b.onclick = () => { sonZ[id] = +b.dataset.z; oyunS(id); });
  $("#oy1").onclick = () => ms ? App.masa.tekMasa(id, z) : tekli(id, z); if ($("#cok")) $("#cok").onclick = () => App.oda.ac(id, z);
}
function tekli(id, z) {
  app.innerHTML = `<div class="w nar oy oyz"></div>`; const el = app.firstChild, basa = () => tekli(id, z);
  baslat(el, { id, z, tohum: Math.random() * 2 ** 32, cik: () => oyunS(id), son({ p, sn }) {
    if (!el.isConnected) return; document.body.classList.remove("oyunda"); const yeni = rekorYaz(id, z, p); App.oyunSay(id, yeni && p > 0); const en = rekorlar()[id + z] || p;
    el.innerHTML = `<div class="oy-son">${yeni && p ? `<i>🏅</i><h2>Yeni rekor!</h2>` : `<i>${OYUN[id][1]}</i><h2>${p ? "Oyun bitti" : "Bu sefer olmadı"}</h2>`}<b>${p}</b><p>puan · süre ${sureYaz(sn)} · en iyi puanın ${en}</p><div class="row"><button type="button" class="pri" id="tk">Yeniden oyna</button><a class="btn" href="#oyunlar">Başka oyun</a></div></div>`;
    $("#tk").onclick = basa; $("#tk").focus();
  } });
}
Object.assign(App.sayfa, { oyunlar: liste });
const kapi = App.kapi;
App.kapi = h => {
  if (kapi(h)) return true;
  const m = h.match(/^oyun-(\w+)$/); if (m && Object.hasOwn(OYUN, m[1])) { oyunS(m[1]); if (App.oyun.hemen) { const [i, z] = App.oyun.hemen; App.oyun.hemen = null; if (i === m[1]) tekli(i, z); } return true; }
  return false;
};
App.oyun = { say: (id, b) => App.oyunSay(id, b), ESLER, titre, oyunS, hemen: null, hizlan: (n, m) => { if (simdiki?.hizlan(n)) simdiki.say(m); }, OYUN, baslat, durdur, seviye, sureYaz, rekorYaz, uretec, _: { bulmacaKur, sudokuKur, hedefKur } };
}
