// Masa oyunları: 4 koltuklu ortak masa. Herkes aynı masayı aynı anda görür; boş koltukta robot oynar.
// Masayı bir cihaz yürütür (ev sahibi); durumun tamamı odadakilere gider, o ayrılırsa sıradaki kaldığı yerden sürdürür.
// Süresi dolan oyuncunun yerine kendiliğinden oynanır; kimse kimseyi beklemez. Ağ kısmı oyun-oda.js'tedir.
{
const { $, app, esc, SORU } = App, { OYUN, uretec, ESLER, titre } = App.oyun;
const KOLTUK = 4, RENK = ["#1f73b7", "#c2410c", "#7b4fb5", "#1f7a4d"], ROBOT = ["Robot Çevik", "Robot Bilge", "Robot Minik", "Robot Zeki"];
const R = uretec(crypto.getRandomValues(new Uint32Array(1))[0]);
const dortlu = f => Array.from({ length: KOLTUK }, (_, i) => f(i)), sonraki = k => (k + 1) % KOLTUK, onceki = k => (k + KOLTUK - 1) % KOLTUK;
const enCok = (l, f) => { let e = -Infinity, s = []; for (const x of l) { const p = f(x); if (p > e) { e = p; s = [x]; } else if (p === e) s.push(x); } return R.sec(s); };

// ---- Okey. Taş numarası 0-103: renk × 26 + kopya × 13 + (sayı - 1); 104 ve 105 sahte okey.
const tRenk = t => Math.floor(t / 26), tSayi = t => t % 13 + 1, T_AD = ["kırmızı", "siyah", "mavi", "sarı"];
const okeyMi = (o, t) => t < 104 && tRenk(t) === tRenk(o.g) && tSayi(t) === tSayi(o.g) % 13 + 1;
const deger = (o, t) => okeyMi(o, t) ? null : t > 103 ? [tRenk(o.g), tSayi(o.g) % 13 + 1] : [tRenk(t), tSayi(t)];
/** Elden en çok taşı kapsayan perleri bulur. en(maske): o maskedeki taşlardan kaçı perlenir; dok(maske): perler (sıra numaralarıyla) */
function perle(o, T) {
  const J = [], yer = {}, G = T.map(() => []), var_ = new Set();
  T.forEach((t, i) => { const v = deger(o, t); if (v) (yer[v[0] * 20 + v[1]] ||= []).push(i); else J.push(i); });
  const ekle = (yuva, m = 0, i = 0, gercek = 0, l = []) => {
    if (i === yuva.length) { if (gercek && !var_.has(m)) { var_.add(m); G[31 - Math.clz32(m & -m)].push([m, l]); } return; }
    for (const x of yer[yuva[i]] || []) if (!(m & 1 << x)) ekle(yuva, m | 1 << x, i + 1, 1, [...l, x]);
    for (const x of J) if (!(m & 1 << x)) ekle(yuva, m | 1 << x, i + 1, gercek, [...l, x]);
  };
  for (let r = 0; r < 4; r++) for (let n = 3; n < 6; n++) for (let s = 1; s + n - 1 <= 14; s++) ekle(Array.from({ length: n }, (_, i) => r * 20 + (s + i === 14 ? 1 : s + i)));
  for (let s = 1; s < 14; s++) for (const l of [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3], [0, 1, 2, 3]]) ekle(l.map(r => r * 20 + s));
  const bel = new Map([[0, [0, null]]]);
  const bak = m => { let x = bel.get(m); if (x) return x; const i = 31 - Math.clz32(m & -m); x = [bak(m & m - 1)[0], null]; for (const g of G[i]) if ((g[0] & m) === g[0]) { const n = g[1].length + bak(m & ~g[0])[0]; if (n > x[0]) x = [n, g]; } bel.set(m, x); return x; };
  return { hepsi: (1 << T.length) - 1, en: m => bak(m)[0], dok: m => { const l = []; while (m) { const g = bak(m)[1]; if (g) { l.push(g[1]); m &= ~g[0]; } else m &= m - 1; } return l; } };
}
const ciftMi = (o, T) => { const s = {}; let j = 0; for (const t of T) { const v = deger(o, t); if (v) { const k = v[0] * 20 + v[1]; s[k] = (s[k] || 0) + 1; } else j++; } const tek = Object.values(s).reduce((n, x) => n + x % 2, 0); return T.length === 14 && tek <= j; };
/** 15 taşlık elde atılınca eli bitiren taş (yoksa -1) */
function bitiren(o, T) { if (T.length !== 15) return -1; const p = perle(o, T); if (p.en(p.hepsi) < 14 && !T.some((_, i) => ciftMi(o, T.filter((_, j) => j !== i)))) return -1; let s = -1; T.forEach((t, i) => { if ((s < 0 || okeyMi(o, T[s])) && (p.en(p.hepsi & ~(1 << i)) === 14 || ciftMi(o, T.filter((_, j) => j !== i)))) s = i; }); return s < 0 ? -1 : T[s]; }
const yakinlik = (o, T, t) => { const v = deger(o, t); if (!v) return 99; return T.reduce((n, x) => { const w = x === t ? null : deger(o, x); if (!w) return n; const f = Math.abs(v[1] - w[1]); return n + (v[0] === w[0] ? f === 1 ? 3 : f === 2 ? 2 : 0 : f === 0 ? 2 : 0); }, 0); };
const okey = {
  sure: 35,
  kur() {
    const d = R.kar(Array.from({ length: 106 }, (_, i) => i)), g = d.splice(d.findIndex(t => t < 104), 1)[0], sira = R.say(0, 3);
    return { d, g, e: dortlu(i => d.splice(0, i === sira ? 15 : 14)), at: dortlu(() => []), sira, faz: 1, kaz: -1 };
  },
  hamle(o, k, h) {
    const e = o.e[k];
    if (h.t === "c" && !o.faz && o.d.length) { e.push(o.d.pop()); o.faz = 1; return true; }
    if (h.t === "y" && !o.faz && o.at[onceki(k)].length) { e.push(o.at[onceki(k)].pop()); o.faz = 1; return true; }
    const i = e.indexOf(h.i); if (i < 0 || !o.faz) return false;
    if (h.t === "b") { const k14 = e.filter((_, j) => j !== i), p = perle(o, k14); if (p.en(p.hepsi) !== 14 && !ciftMi(o, k14)) return false; e.splice(i, 1); o.at[k].push(h.i); o.kaz = k; o.bit = 1; return true; }
    if (h.t !== "a") return false;
    e.splice(i, 1); o.at[k].push(h.i); o.sira = sonraki(k); o.faz = 0; if (!o.d.length) o.bit = 1; return true;
  },
  robot(o, k, z) {
    const e = o.e[k];
    if (!o.faz) { const y = o.at[onceki(k)].at(-1); if (y !== undefined && (z || R() < .5)) { const p = perle(o, e), q = perle(o, [...e, y]); if (okeyMi(o, y) || q.en(q.hepsi) > p.en(p.hepsi)) return { t: "y" }; } return { t: "c" }; }
    const b = bitiren(o, e); if (b >= 0) return { t: "b", i: b };
    const p = perle(o, e), l = e.map((t, i) => [t, i]).filter(x => !okeyMi(o, x[0]));
    return { t: "a", i: enCok(l, ([t, i]) => p.en(p.hepsi & ~(1 << i)) * 20 - yakinlik(o, e, t) * (z > 1 ? 1 : .7) - (z ? 0 : R() * 14))[0] };
  },
  puan: o => dortlu(k => { if (o.kaz === k) return 20; const p = perle(o, o.e[k]); return Math.min(14, p.en(p.hepsi)); }),
  bilgi: (o, k) => o.bit ? "" : `${o.e[k].length} taş`, birim: "puan",
  son: (o, ad) => o.kaz < 0 ? "Taşlar bitti. En çok taşını dizen kazandı." : `${ad(o.kaz)} elini bitirdi.`,
  ciz(el, o, c) {
    const Y = c.yerel, k = c.ben, e = o.e[k], bn = o.sira === k && !o.bit, on = o.at[onceki(k)].at(-1), sag = o.at[k].at(-1), bi = bn && o.faz ? bitiren(o, e) : -1;
    const y = Y.yuva ||= Array(18).fill(null); y.forEach((t, i) => { if (t !== null && !e.includes(t)) y[i] = null; });
    const yeni = e.filter(t => !y.includes(t)); if (yeni.length > 1) { y.fill(null); okey.diz(o, e, y); } else if (yeni.length) y[y.lastIndexOf(null)] = Y.son = yeni[0];
    if (!e.includes(Y.sec)) Y.sec = null; if (o.faz === 0) Y.son = null;
    const p = perle(o, e), iyi = new Set(p.dok(p.hepsi).flat().map(i => e[i]));
    const tas = (t, ek = "") => `<span class="tas r${t > 103 ? "s" : tRenk(t)} ${ek}">${t > 103 ? "★" : tSayi(t)}<i></i></span>`, ogTas = [tRenk(o.g), tSayi(o.g) % 13 + 1];
    el.innerHTML = `<div class="ok-orta">
      <button type="button" class="ok-y ${bn && !o.faz && on !== undefined ? "al" : ""}" data-is="y" ${bn && !o.faz && on !== undefined ? "" : "disabled"}><small>${esc(c.ad(onceki(k)))} attı</small>${on === undefined ? `<span class="tas bos"></span>` : tas(on)}</button>
      <button type="button" class="ok-y ${bn && !o.faz ? "al" : ""}" data-is="c" ${bn && !o.faz ? "" : "disabled"}><small>Desteden çek</small><span class="tas arka">${o.d.length}</span></button>
      <span class="ok-y"><small>Okey taşı</small><span class="tas r${ogTas[0]} okt">${ogTas[1]}<i></i></span></span>
      <button type="button" class="ok-y ${bn && o.faz ? "al" : ""}" data-is="at" ${bn && o.faz ? "" : "disabled"}><small>Buraya at</small>${sag === undefined ? `<span class="tas bos">↓</span>` : tas(sag)}</button></div>
      <p class="ms-yaz">${o.bit ? "" : !bn ? `Sıra: <b>${esc(c.ad(o.sira))}</b>` : bi >= 0 ? `<button type="button" class="pri" data-is="b">🎉 Elini bitir!</button>` : !o.faz ? "<b>Sıra sende.</b> Bir taş çek." : Y.sec !== null && Y.sec !== undefined ? "<b>“Buraya at”</b>a ya da taşın yeni yerine dokun." : "<b>Atacağın taşı</b> seç."}</p>
      <div class="ista">${y.map((t, i) => `<button type="button" data-y="${i}" aria-label="${t === null ? "Boş yer" : t > 103 ? "Sahte okey" : T_AD[tRenk(t)] + " " + tSayi(t)}">${t === null ? "" : tas(t, `${t === Y.sec ? "sec " : ""}${iyi.has(t) ? "per " : ""}${okeyMi(o, t) ? "okt " : ""}${t === Y.son ? "yeni" : ""}`)}</button>`).join("")}</div>
      <div class="row ms-alt"><button type="button" data-is="d">Taşlarımı diz</button></div><p class="not">Aynı renkte ardışık ya da farklı renklerde aynı sayıdan en az 3 taş bir perdir; perler yeşil çizgili olur. 14 taşın hepsini perle, son taşı at ve bitir. Okey her taşın yerine geçer, ★ okey taşının sayısıdır.</p>`;
    const at = t => { Y.sec = null; c.oyna({ t: "a", i: t }); };
    el.onclick = ev => {
      if (Y.sur) return; const b = ev.target.closest("button"); if (!b) return; const is = b.dataset.is;
      if (is === "d") { y.fill(null); okey.diz(o, e, y); return c.ciz(); } if (is === "b") return c.oyna({ t: "b", i: bi });
      if (is === "at") return Y.sec === null || Y.sec === undefined ? c.say("Önce atacağın taşa dokun.") : at(Y.sec); if (is) return c.oyna({ t: is });
      const i = +b.dataset.y; if (Y.sec !== null && Y.sec !== undefined && y[i] !== Y.sec) { const j = y.indexOf(Y.sec); [y[i], y[j]] = [y[j], y[i]]; Y.sec = null; } else Y.sec = y[i] === Y.sec ? null : y[i]; c.ciz();
    };
    // Taş parmakla da sürüklenir.
    el.onpointerdown = ev => {
      const b = ev.target.closest("[data-y]"), t = b && y[+b.dataset.y]; if (!b || t === null) return; const x0 = ev.clientX, y0 = ev.clientY, zm = parseFloat(getComputedStyle(document.documentElement).zoom) || 1; let g = null;
      const git = v => { if (!g) { if (Math.hypot(v.clientX - x0, v.clientY - y0) < 9) return; Y.sur = true; g = b.firstElementChild.cloneNode(true); g.classList.add("ucan"); document.body.append(g); b.classList.add("bosal"); } g.style.left = v.clientX / zm + "px"; g.style.top = v.clientY / zm + "px"; };
      const birak = v => { removeEventListener("pointermove", git); removeEventListener("pointerup", birak); removeEventListener("pointercancel", birak); if (!g) return; g.remove(); setTimeout(() => { Y.sur = false; c.ciz(); }, 0); if (v.type !== "pointerup") return;
        const h = document.elementFromPoint(v.clientX, v.clientY)?.closest?.("[data-y],[data-is=at]"); if (!h || !el.contains(h)) return; if (h.dataset.is) { if (!h.disabled) at(t); return; } const i = +h.dataset.y, j = y.indexOf(t); [y[i], y[j]] = [y[j], y[i]]; };
      addEventListener("pointermove", git); addEventListener("pointerup", birak); addEventListener("pointercancel", birak);
    };
  },
  diz(o, e, y) {
    const p = perle(o, e), G = p.dok(p.hepsi).map(g => g.map(i => e[i])), ic = new Set(G.flat()), k = e.filter(t => !ic.has(t)).sort((a, b) => { const v = deger(o, a) || [9, 0], w = deger(o, b) || [9, 0]; return v[0] - w[0] || v[1] - w[1]; });
    const boy = e.length + G.length <= 18 ? 1 : 0; let i = 0; for (const g of G) { for (const t of g) y[i++] = t; i += boy; } for (const t of k) y[i++] = t;
  }
};

// ---- Domino
const DT = Array.from({ length: 7 }, (_, a) => Array.from({ length: 7 - a }, (_, b) => [a, a + b])).flat(), uclar = o => o.m.length ? [o.m[0][0], o.m.at(-1)[1]] : null;
const uyar = (o, t) => { const u = uclar(o); return u ? [DT[t].includes(u[0]), DT[t].includes(u[1])] : [false, true]; }, oynar = (o, k) => o.e[k].filter(t => uyar(o, t).some(Boolean));
const NOKTA = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]], dYuz = (n, x) => NOKTA[n].map(i => `<circle cx="${x + 9 + i % 3 * 11}" cy="${9 + Math.floor(i / 3) * 11}" r="4"/>`).join("");
const dTas = ([a, b]) => `<svg viewBox="0 0 80 40" aria-hidden="true"><path d="M40 5v30"/>${dYuz(a, 0)}${dYuz(b, 40)}</svg>`;
const domino = {
  sure: 25,
  kur() { const l = R.kar(DT.map((_, i) => i)), e = dortlu(i => l.slice(i * 7, i * 7 + 7).sort((a, b) => a - b)); return { e, m: [], sira: e.findIndex(x => x.includes(27)), pas: 0, kaz: -1, gec: -1 }; },
  hamle(o, k, h) {
    if (h.t === "p") { if (oynar(o, k).length) return false; o.gec = k; if (++o.pas >= KOLTUK) o.bit = 1; else o.sira = sonraki(k); return true; }
    const i = o.e[k].indexOf(h.i), u = h.u ? 1 : 0; if (i < 0 || !uyar(o, h.i)[u]) return false; const [a, b] = DT[h.i], c = uclar(o);
    if (!c) o.m.push([a, b]); else if (u) o.m.push(a === c[1] ? [a, b] : [b, a]); else o.m.unshift(b === c[0] ? [a, b] : [b, a]);
    o.e[k].splice(i, 1); o.pas = 0; o.gec = -1; if (!o.e[k].length) { o.kaz = k; o.bit = 1; } else o.sira = sonraki(k); return true;
  },
  adim(o, dt, rb) { return !rb(o.sira) && dt > 1600 && !oynar(o, o.sira).length ? domino.hamle(o, o.sira, { t: "p" }) : false; },
  robot(o, k, z) { const l = oynar(o, k); if (!l.length) return { t: "p" }; const t = z ? enCok(l, t => DT[t][0] + DT[t][1] + (DT[t][0] === DT[t][1] ? 6 : 0) + (z > 1 ? 2 * o.e[k].filter(x => x !== t && (DT[x].includes(DT[t][0]) || DT[x].includes(DT[t][1]))).length : 0)) : R.sec(l), u = uyar(o, t); return { t: "o", i: t, u: u[0] && u[1] ? R.say(0, 1) : u[1] ? 1 : 0 }; },
  puan: o => dortlu(k => o.kaz === k ? 0 : -o.e[k].reduce((n, t) => n + DT[t][0] + DT[t][1], 0)), yaz: p => p ? `${-p} nokta kaldı` : "Taşı bitti",
  bilgi: (o, k) => o.bit ? "" : `${o.e[k].length} taş${o.gec === k ? " · pas" : ""}`,
  son: (o, ad) => o.kaz < 0 ? "Kimse oynayamıyor. Elinde en az nokta kalan kazandı." : `${ad(o.kaz)} bütün taşlarını bitirdi.`,
  ciz(el, o, c) {
    const Y = c.yerel, k = c.ben, bn = o.sira === k && !o.bit, l = bn ? oynar(o, k) : [], s = o.m.length; if (!l.includes(Y.sec)) Y.sec = null;
    el.innerHTML = `<div class="dm-yol">${o.m.map((t, i) => `<span class="dm ${i === 0 || i === s - 1 ? "uc" : ""}">${dTas(t)}</span>`).join("") || "<p>İlk taşı koyan başlar.</p>"}</div>
      <p class="ms-yaz">${o.bit ? "" : !bn ? `Sıra: <b>${esc(c.ad(o.sira))}</b>` : !l.length ? "Uygun taşın yok, <b>pas</b> geçiyorsun…" : Y.sec !== null ? "Hangi uca koyacaksın?" : `<b>Sıra sende.</b> Uçlardaki sayılardan birine uyan taşı oyna.`}</p>
      ${Y.sec !== null ? `<div class="row ms-alt"><button type="button" class="pri" data-u="0">◀ Başa (${uclar(o)[0]})</button><button type="button" class="pri" data-u="1">Sona (${uclar(o)[1]}) ▶</button></div>` : ""}
      <div class="dm-el">${o.e[k].map(t => `<button type="button" class="dm ${l.includes(t) ? "al" : ""} ${t === Y.sec ? "sec" : ""}" data-t="${t}" ${l.includes(t) ? "" : "disabled"} aria-label="${DT[t][0]} ${DT[t][1]} taşı">${dTas(DT[t])}</button>`).join("")}</div><p class="not">Taşını ilk bitiren kazanır. Oynayacak taşı olmayan pas geçer.</p>`;
    el.onclick = ev => { const b = ev.target.closest("button"); if (!b) return; if (b.dataset.u) { const i = Y.sec; Y.sec = null; return c.oyna({ t: "o", i, u: +b.dataset.u }); } const t = +b.dataset.t, u = uyar(o, t), a = uclar(o); if (u[0] && u[1] && a[0] !== a[1]) { Y.sec = t; c.ciz(); } else c.oyna({ t: "o", i: t, u: u[1] ? 1 : 0 }); };
  }
};

// ---- Sırayla Eşini Bul: aynı kartlar, sıra eşi bulanda kalır.
const esli = {
  sure: 15,
  kur(z) { const tema = R.sec(Object.keys(ESLER)), l = R.kar(R.kar(ESLER[tema].split("|")).slice(0, [8, 10, 12][z]).flatMap((x, i) => x.split("=").map(t => [t, i]))); return { tema, t: l.map(x => x[0]), c: l.map(x => x[1]), s: l.map(() => -1), ac: [], gor: [], p: [0, 0, 0, 0], sira: R.say(0, 3) }; },
  hamle(o, k, h) {
    const i = h.i; if (!Number.isInteger(i) || !(i >= 0 && i < o.t.length) || o.s[i] >= 0 || o.ac.includes(i) || o.ac.length > 1) return false;
    o.ac.push(i); if (!o.gor.includes(i)) o.gor.push(i); if (o.ac.length < 2) return true; const [a, b] = o.ac;
    if (o.c[a] === o.c[b]) { o.s[a] = o.s[b] = k; o.p[k]++; o.ac = []; if (o.s.every(x => x >= 0)) o.bit = 1; } return true;
  },
  adim(o, dt) { if (o.ac.length < 2) return false; if (dt < 1500) return 0; o.ac = []; o.sira = sonraki(o.sira); return true; },
  robot(o, k, z) {
    const kap = o.t.map((_, i) => i).filter(i => o.s[i] < 0 && !o.ac.includes(i)), bil = o.gor.filter(i => kap.includes(i) && R() < [.3, .6, .92][z]);
    if (o.ac.length) { const e = bil.find(i => o.c[i] === o.c[o.ac[0]]); if (e !== undefined) return { i: e }; } else { const e = bil.find(i => bil.some(j => j !== i && o.c[j] === o.c[i])); if (e !== undefined) return { i: e }; }
    const y = kap.filter(i => !o.gor.includes(i)); return { i: R.sec(y.length ? y : kap) };
  },
  puan: o => o.p, bilgi: (o, k) => `${o.p[k]} eş`, birim: "eş", son: () => "Bütün eşler bulundu.",
  ciz(el, o, c) {
    const bn = o.sira === c.ben && !o.bit && o.ac.length < 2;
    el.innerHTML = `<p class="ms-yaz">${o.bit ? "" : o.ac.length > 1 ? "Eş değiller. Yerlerini aklında tut!" : bn ? `<b>Sıra sende.</b> ${o.ac.length ? "Eşini bul." : "Bir kart aç."}` : `Sıra: <b>${esc(c.ad(o.sira))}</b>`}</p>
      <div class="oy-kart">${o.t.map((t, i) => { const a = o.s[i] >= 0 || o.ac.includes(i); return `<button type="button" data-h="${i}" class="${a ? "ac" : ""}" ${o.s[i] >= 0 ? `style="border-color:${RENK[o.s[i]]};box-shadow:inset 0 0 0 2px ${RENK[o.s[i]]};opacity:.75"` : ""} ${bn && !a ? "" : "disabled"} aria-label="${a ? esc(t) : "Kapalı kart " + (i + 1)}">${a ? esc(t) : "?"}</button>`; }).join("")}</div><p class="not"><b>${esc(o.tema)}:</b> birbirine uyan iki kartı bulan bir daha oynar. Kartın kenarı, onu bulan oyuncunun rengidir.</p>`;
    el.onclick = ev => { const b = ev.target.closest("[data-h]"); if (b) c.oyna({ i: +b.dataset.h }); };
  }
};

// ---- Aynı anda: soru herkese birlikte gelir, süre bitince ya da herkes cevaplayınca açılır.
const DALLAR = [null, ["matematik", "fen"], ["turkce", "sosyal", "ingilizce", "din", "insan", "trafik", "sanat"]];
const konudan = dal => () => { const d = R.sec(DERS.filter(x => !dal || dal.includes(x.id))); let q; do q = R.sec(R.sec(R.sec(d.u).k).s); while (q.q.length > 170 || q.o.length < 3 || /\[\[/.test(q.q)); return { k: q.k, s: R.kar(q.o.map((_, i) => i)) }; };
const islemden = z => { const t = R.sec(["+", "−", "×", ...(z ? ["÷"] : [])]); let a, b, c; if (t === "×") { a = R.say(2, 9 + z * 3); b = R.say(2, 9); c = a * b; } else if (t === "÷") { b = R.say(2, 9); c = R.say(3, 10 + z * 4); a = b * c; } else { const e = [40, 200, 900][z]; a = R.say(10, e); b = R.say(5, e); if (t === "−" && b > a) [a, b] = [b, a]; c = t === "+" ? a + b : a - b; }
  const y = new Set([c]); while (y.size < 4) { const x = c + R.sec([-10, -2, -1, 1, 2, 10, R.say(3, 9)]); if (x >= 0) y.add(x); } return { m: `${a} ${t} ${b} = ?`, o: R.kar([...y]), d: c }; };
const soruAc = x => { if (x.m) return { q: `<b class="ms-is">${esc(x.m)}</b>`, o: x.o, d: x.o.indexOf(x.d), y: "" }; const q = Object.hasOwn(SORU, x.k) ? SORU[x.k] : null; if (!q) return { q: "Bu soru için uygulamayı kapatıp yeniden aç.", o: [], d: -1, y: "" }; return { q: `<small>${KONU[q.t]?.ders.ad || ""}</small><b>${App.met(q.q)}</b>`, o: x.s.map(i => App.met(q.o[i] ?? "")), d: x.s.indexOf(0), y: q.y }; };
const BASLA = ["35", "61", "7", "65"]; let merkez = null, haritam = null;
const merkezler = H => Object.fromEntries(Object.entries(H.tr.il).map(([p, [, y]]) => { const s = y.match(/-?\d+(\.\d+)?/g).map(Number); let x = 0, z = 0; for (let i = 0; i + 1 < s.length; i += 2) { x += s[i]; z += s[i + 1]; } return [p, [x * 2 / s.length, z * 2 / s.length]]; }));
/** k koltuğuna n il verir: önce kendi illerine en yakın boş iller, boş kalmadıysa en çok ili olandan */
function fethet(o, k, n) {
  while (n--) {
    const ben = o.il.flatMap((s, i) => s === k ? [i + 1] : []), uz = i => Math.min(...ben.map(b => Math.hypot(merkez[b][0] - merkez[i][0], merkez[b][1] - merkez[i][1])));
    let l = o.il.flatMap((s, i) => s < 0 ? [i + 1] : []); if (!l.length) { const c = dortlu(j => o.il.filter(s => s === j).length), en = enCok([0, 1, 2, 3].filter(j => j !== k), j => c[j]); if (c[en] < 2 || c[en] <= c[k]) return; l = o.il.flatMap((s, i) => s === en ? [i + 1] : []); }
    const y = ben.length ? enCok(l, i => -uz(i)) : R.sec(l); o.il[y - 1] = k; o.yeni.push(y);
  }
}
const soruOyunu = (n, sn, sec, guc, fetih) => ({
  ayni: true, sure: sn, hazirla: fetih && (async () => { haritam = await App.haritaVeri.yukle(); merkez ||= merkezler(haritam); }),
  kur(z) { const o = { i: 0, n, faz: 0, x: sec(z)(), c: [0, 0, 0, 0], hz: [], p: [0, 0, 0, 0], art: [0, 0, 0, 0], yeni: [] }; if (fetih) { o.il = Array(81).fill(-1); BASLA.forEach((p, i) => o.il[p - 1] = i); } o.hz = dortlu(() => R.say(sn * 250, sn * 800)); return o; },
  hamle(o, k, h, dt) { if (o.faz || o.c[k] || !(h.c >= 0 && h.c < 6)) return false; o.c[k] = [Math.floor(h.c), Math.min(dt, Math.max(300, +h.ms || dt))]; return 0; },
  adim(o, dt, rb, z) {
    if (o.faz) { if (dt < (o.x.m ? 2000 : 3800)) return false; if (++o.i >= n) { o.i = n - 1; o.bit = 1; return true; } Object.assign(o, { faz: 0, x: sec(z)(), c: [0, 0, 0, 0], art: [0, 0, 0, 0], yeni: [], hz: dortlu(() => R.say(sn * 250, sn * 800)) }); return true; }
    let ds = false; const s = soruAc(o.x);
    for (let k = 0; k < KOLTUK; k++) if (rb(k) && !o.c[k] && dt >= o.hz[k]) { const t = R() < guc[z] ? s.d : R.sec([0, 1, 2, 3].filter(i => i !== s.d && i < s.o.length)); o.c[k] = [t ?? 0, o.hz[k]]; ds = true; }
    if (!o.c.every(Boolean) && dt < sn * 1000 + 400) return ds ? 0 : false;
    const l = [0, 1, 2, 3].filter(k => o.c[k] && o.c[k][0] === s.d).sort((a, b) => o.c[a][1] - o.c[b][1]);
    l.forEach((k, i) => { if (fetih) { const e = o.yeni.length; fethet(o, k, i ? 2 : 3); o.art[k] = o.yeni.length - e; } else o.p[k] += o.art[k] = 10 + ([5, 3, 1][i] || 0); }); o.faz = 1; return true;
  },
  puan: o => fetih ? dortlu(k => o.il.filter(s => s === k).length) : o.p, birim: fetih ? "il" : "puan",
  bilgi(o, k) { const p = this.puan(o)[k]; return `${p} ${this.birim}`; }, isaret: (o, k) => o.faz ? o.art[k] ? `+${o.art[k]}` : "✗" : o.c[k] ? "✓" : "",
  son: () => fetih ? "En çok il alan Türkiye'yi fethetti." : "Bütün sorular bitti.",
  ciz(el, o, c) {
    const s = soruAc(o.x), ben = o.c[c.ben], im = o.i + "/" + o.faz, Y = c.yerel; if (Y.im !== o.i) { Y.im = o.i; Y.cevap = null; } const benim = ben ? ben[0] : Y.cevap;
    if (fetih && !el.querySelector(".ms-har")) el.innerHTML = `<div class="ms-har"><svg viewBox="${haritam.tr.kutu.join(" ")}" role="img" aria-label="Oyuncuların illeri">${Object.entries(haritam.tr.il).map(([p, [, y]]) => `<path d="${y}" data-k="${p}"></path>`).join("")}</svg></div><div class="ms-so"></div>`;
    if (fetih) el.querySelectorAll("path").forEach(p => { const i = +p.dataset.k, k = o.il[i - 1]; p.style.fill = k < 0 ? "" : RENK[k]; p.classList.toggle("yeni", o.faz === 1 && o.yeni.includes(i)); });
    (fetih ? el.querySelector(".ms-so") : el).innerHTML = o.bit ? "" : `<p class="oy-soru"><small>Soru ${o.i + 1} / ${n}</small> ${s.q}</p><div class="opts oy-sk">${s.o.map((t, i) => { const kim = o.faz ? [0, 1, 2, 3].filter(k => o.c[k] && o.c[k][0] === i) : []; return `<button type="button" data-c="${i}" class="${o.faz ? i === s.d ? "g" : benim === i ? "b" : "" : benim === i ? "ms-sec" : ""}" ${o.faz || benim !== null && benim !== undefined ? "disabled" : ""}><span>${typeof t === "number" ? t : t}</span>${kim.map(k => `<i class="ms-kim" style="--c:${RENK[k]}">${esc(c.ad(k).replace("Robot ", "").charAt(0))}</i>`).join("")}</button>`; }).join("")}</div><p class="ms-yaz">${o.faz ? esc(s.y || (benim === s.d ? "Doğru bildin!" : "Doğru cevap yeşil olan.")) : benim !== null && benim !== undefined ? "Cevabın alındı. Birazdan açılıyor…" : "<b>Herkes aynı anda oynuyor.</b> İlk doğru cevap daha çok kazandırır."}</p>`;
    el.onclick = ev => { const b = ev.target.closest("[data-c]"); if (!b || b.disabled) return; Y.cevap = +b.dataset.c; App.cevap?.(); c.oyna({ c: Y.cevap, ms: c.gecen() }); c.ciz(); };
  }
});
const MASA = { okey, domino, esli, bilgim: soruOyunu(10, 20, z => konudan(DALLAR[z]), [.6, .6, .6]), islemm: soruOyunu(15, 10, z => () => islemden(z), [.5, .7, .88]), fetih: soruOyunu(12, 20, z => konudan(DALLAR[z]), [.6, .6, .6], true) };

// ---- Masa yürütücüsü
// Başka cihazdan gelen durumda yalnız sayı, kısa yazı ve listeler kalır; yazılardan HTML işaretleri atılır.
const temiz = (v, d = 0) => typeof v === "number" ? Number.isFinite(v) ? v : 0 : typeof v === "string" ? v.replace(/[<>&"'`]/g, "").slice(0, 40) : v === true ? 1 : !v || typeof v !== "object" || d > 5 ? 0 : Array.isArray(v) ? v.slice(0, 120).map(x => temiz(x, d + 1)) : Object.fromEntries(Object.entries(v).slice(0, 24).filter(([k]) => /^\w{1,8}$/.test(k)).map(([k, x]) => [k, temiz(x, d + 1)]));
/** ops: { id, z, tur, ben: {k, ad, uid}, kisiler(): masadakiler, ev(): bu cihaz mı yürütüyor, yolla(olay, veri), resim(x), cik(), yeniden(), degis(), bitti(kazandi), alt } */
function masa(el, ops) {
  const { id, z } = ops, G = MASA[id], [ad, si] = OYUN[id]; let s = null, t0 = Date.now(), bek = null, sonY = 0, kapali = false, mz = 0, sonSira = "", bildi = false;
  const yerel = {};
  document.body.classList.add("oyunda"); el.style.setProperty("--c", "#0f766e");
  el.innerHTML = `<div class="oy-ust"><b>${si} ${ad}</b><button type="button" class="oy-cik" aria-label="Masadan kalk">✕</button></div><div class="ms-kol"></div><div class="oy-saha ms ms-${id}"><p>Masa kuruluyor…</p></div><p class="oy-mesaj" aria-live="polite"></p><div class="ms-son"></div>`;
  const [ust, kol, saha, mesaj, son] = el.children;
  ust.querySelector(".oy-cik").onclick = () => { if (!s || s.o.bit || confirm("Masadan kalkılsın mı?")) { kapat(); ops.cik(); } };
  const benim = () => s ? s.k.findIndex(x => x.k === ops.ben.k) : -1, robotMu = k => !s.k[k].k, adi = k => s.k[k].k === ops.ben.k ? "Sen" : s.k[k].ad;
  const gonder = () => { sonY = Date.now(); ops.yolla?.("m", { k: ops.ben.k, s, gec: Date.now() - t0 }); };
  /** r: true = yeni aşama (süre baştan), 0 = küçük değişiklik, false = değişiklik yok */
  const isle = r => { if (r === false) return false; s.n++; if (r) { s.ev++; t0 = Date.now(); } gonder(); ciz(); return true; };
  const koltuklar = () => {
    if (!s) return; const l = ops.kisiler(); let d = false;
    s.k.forEach((x, i) => { if (x.k && !l.some(y => y.k === x.k)) { s.k[i] = { k: "", ad: ROBOT[i], uid: "", uy: 0 }; d = true; } });
    for (const y of l) if (!s.k.some(x => x.k === y.k)) { const i = s.k.findIndex(x => !x.k); if (i < 0) break; s.k[i] = { k: y.k, ad: y.ad, uid: y.uid || "", uy: 0 }; d = true; }
    if (d) isle(0);
  };
  const kur = async () => {
    try { await G.hazirla?.(); } catch { if (!kapali) saha.innerHTML = "<p>Harita yüklenemedi. İnternete bağlanıp yeniden dene.</p>"; return; }
    if (kapali || s || !ops.ev()) return; const l = R.kar(ops.kisiler()).slice(0, KOLTUK), yer = R.kar([0, 1, 2, 3]).slice(0, l.length);
    s = { id, z, tur: ops.tur, n: 1, ev: 1, k: dortlu(i => { const y = l[yer.indexOf(i)]; return y ? { k: y.k, ad: y.ad, uid: y.uid || "", uy: 0 } : { k: "", ad: ROBOT[i], uid: "", uy: 0 }; }), o: G.kur(z) }; t0 = Date.now(); gonder(); ciz();
  };
  const c = {
    yerel, ad: adi, ciz: () => ciz(), gecen: () => Date.now() - t0, get ben() { return Math.max(0, benim()); },
    say(m) { mesaj.textContent = m; mesaj.className = "oy-mesaj gor"; clearTimeout(mz); mz = setTimeout(() => mesaj.className = "oy-mesaj", 1800); },
    oyna(h) { const k = benim(); if (k < 0 || s.o.bit) return; if (!G.ayni && s.o.sira !== k) return; if (ops.ev()) { uygula(k, h); return; } bek = { h, ev: s.ev, n: 0 }; ilet(); }
  };
  const ilet = () => { bek.t = Date.now(); bek.n++; ops.yolla("h", { k: ops.ben.k, h: bek.h, ev: bek.ev, tur: s.tur }); };
  function uygula(k, h) { if (s.o.bit || !G.ayni && s.o.sira !== k) return; const r = G.hamle(s.o, k, h, Date.now() - t0); if (r !== false) { s.k[k].uy = 0; isle(r); } }
  function yurut() {
    if (!s) { if (!kur.is) { kur.is = kur(); kur.is.finally(() => kur.is = null); } return; } const dt = Date.now() - t0; if (s.o.bit) { if (Date.now() - sonY > 3000) gonder(); return; }
    const a = G.adim?.(s.o, dt, robotMu, z); if (a !== undefined && a !== false && (a || !G.ayni ? a : true)) return void isle(a);
    if (a === 0 && !G.ayni) return; // eş değilse kartlar görünürken beklenir
    if (!G.ayni) {
      const k = s.o.sira, r = robotMu(k), uy = s.k[k].uy; if (dt > (r ? (750 + s.ev * 397 % 800) * (G.hiz || 1) : (uy > 1 ? 3 : G.sure) * 1000 + 300)) { const x = G.hamle(s.o, k, G.robot(s.o, k, r ? z : 1), dt); if (x !== false) { if (!r) s.k[k].uy = uy + 1; isle(x); return; } }
    }
    if (Date.now() - sonY > 2500) gonder();
  }
  const tik = setInterval(() => {
    if (!el.isConnected) return kapat();
    if (ops.ev()) yurut(); else if (bek) { if (!s || s.ev !== bek.ev || bek.n > 6) bek = null; else if (Date.now() - bek.t > 1100 && !(G.ayni && s.o.c[benim()])) ilet(); }
    if (s && !s.o.bit) { const o = Math.max(0, 1 - (Date.now() - t0) / (G.sure * 1000)), f = kol.querySelector(".ms-sure"); if (f) { f.style.width = (G.ayni && s.o.faz ? 0 : o * 100) + "%"; f.classList.toggle("az", o < .25); } }
  }, 250);
  function ciz() {
    if (kapali || !s || yerel.sur) return; const o = s.o, b = benim(), P = G.puan(o); if (b < 0) { saha.innerHTML = "<p>Masaya oturuyorsun…</p>"; return; }
    if (G.hazirla && !haritam) { G.hazirla().then(ciz, () => { saha.innerHTML = "<p>Harita yüklenemedi. İnternetini kontrol et.</p>"; }); return; }
    const sr = G.ayni || o.bit ? -1 : o.sira;
    kol.innerHTML = dortlu(i => { const k = i, x = s.k[k]; return `<div class="ms-k ${k === sr ? "sira" : ""} ${k === b ? "ben" : ""}" style="--c:${RENK[k]}"><span class="ms-r">${x.k ? ops.resim(x) : `<span class="av">🤖</span>`}${G.isaret && !o.bit && G.isaret(o, k) ? `<em>${G.isaret(o, k)}</em>` : ""}</span><b>${esc(adi(k))}</b><small>${G.bilgi(o, k)}</small>${k === sr ? `<i class="ms-sure"></i>` : ""}</div>`; }).join("") + (G.ayni && !o.bit ? `<i class="ms-sure tum"></i>` : "");
    G.ciz(saha, o, c); el.classList.toggle("ms-benim", sr === b);
    const si2 = s.tur + "-" + sr; if (si2 !== sonSira) { sonSira = si2; if (sr === b) titre(45); }
    if (!o.bit) { son.innerHTML = ""; return; }
    const l = [0, 1, 2, 3].sort((x, y) => P[y] - P[x]), kz = l.filter(k => P[k] === P[l[0]]), ben = kz.includes(b), im = JSON.stringify([s.tur, s.k.map(x => x.k), ops.ev()]);
    if (!bildi) { bildi = true; App.oyunSay(id, ben && kz.length === 1); document.body.classList.remove("oyunda"); ops.bitti?.(ben && kz.length === 1); setTimeout(() => son.scrollIntoView({ block: "center", behavior: "smooth" }), 400); } if (son.dataset.i === im && son.innerHTML) return; son.dataset.i = im;
    son.innerHTML = `<div class="oy-son"><i>${kz.length > 1 && ben ? "🤝" : ben ? "🏆" : "👏"}</i><h2>${kz.length > 1 ? "Berabere!" : ben ? "Kazandın!" : esc(adi(kz[0])) + " kazandı!"}</h2><p>${esc(G.son(o, k => s.k[k].ad))}</p></div><ol class="oda-s">${l.map((k, i) => `<li style="--c:${RENK[k]}"><i>${["🥇", "🥈", "🥉", "4."][i]}</i>${s.k[k].k ? ops.resim(s.k[k]) : `<span class="av">🤖</span>`}<b>${esc(adi(k))}</b><span>${G.yaz ? G.yaz(P[k]) : `${P[k]} ${G.birim}`}</span></li>`).join("")}</ol><div class="row">${ops.ev() ? `<button type="button" class="pri" data-s="y">Yeniden oyna</button>${ops.degis ? `<button type="button" data-s="d">Oyunu değiştir</button>` : ""}` : "<p>Yeni eli masanın kurucusu başlatır.</p>"}<button type="button" data-s="c">Masadan kalk</button></div>`;
    son.onclick = e => { const d = e.target.closest("[data-s]")?.dataset.s; if (!d) return; kapat(); d === "y" ? ops.yeniden() : d === "d" ? ops.degis() : ops.cik(); };
  }
  function kapat() { kapali = true; clearInterval(tik); clearTimeout(mz); document.body.classList.remove("oyunda"); }
  if (ops.ev()) yurut(); scrollTo(0, 0);
  return {
    kapat, koltuklar: () => { if (ops.ev()) { koltuklar(); if (s) gonder(); } if (s?.o.bit) ciz(); },
    hamle(x) { if (!s || !ops.ev() || !x || x.tur !== s.tur || !x.h || typeof x.h !== "object") return; const k = s.k.findIndex(y => y.k && y.k === x.k); if (k < 0 || x.ev !== s.ev) return; uygula(k, { t: String(x.h.t || "").slice(0, 2), i: +x.h.i, u: +x.h.u || 0, c: +x.h.c, ms: +x.h.ms }); },
    al(x) {
      const y = temiz(x?.s); if (!y || y.id !== id || y.tur !== ops.tur || !Array.isArray(y.k) || y.k.length !== KOLTUK || !y.o || typeof y.o !== "object" || y.k.some(q => !q || typeof q !== "object")) return;
      if (s && y.n < s.n) { if (!al.t || Date.now() - al.t > 1000) { al.t = Date.now(); gonder(); } return; } if (s && y.n === s.n) return;
      const ev = !s || y.ev !== s.ev; y.k.forEach(q => { q.k = q.k || ""; q.ad = String(q.ad || "Oyuncu"); q.uid = q.uid || ""; }); s = y; if (ev) t0 = Date.now() - Math.max(0, Math.min(60000, +x.gec || 0)); try { ciz(); } catch (e) { console.warn("masa", e); }
      if (ops.ev()) koltuklar();
    }
  };
}
const al = {};
/** Tek başına: üç robotla hemen başlar. */
function tekMasa(id, z) {
  app.innerHTML = `<div class="w nar oy oyz"></div>`; const u = App.uye, ben = { k: "ben", ad: (u?.ad || "Sen").split(" ")[0], uid: u?.id || "" };
  masa(app.firstChild, { id, z, tur: 1, ben, kisiler: () => [ben], ev: () => true, resim: x => App.kisi?.avatar && u ? App.kisi.avatar(u.id, x.ad) : `<span class="av">🙂</span>`, cik: () => App.oyun.oyunS(id), yeniden: () => tekMasa(id, z) });
}
App.masa = { MASA, masa, tekMasa, KOLTUK, RENK, _: { perle, bitiren, ciftMi, temiz, okeyMi, tRenk, tSayi, deger, yakinlik, dortlu, sonraki, onceki, enCok, R, T_AD, ROBOT } };
}
