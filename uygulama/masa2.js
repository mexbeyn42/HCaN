// 101 Okey ve Kızma Birader. Masayı masa.js yürütür; burada yalnız kurallar ve çizim var.
{
const { esc } = App, { MASA, RENK, _ } = App.masa, { okeyMi, tRenk, tSayi, deger, yakinlik, dortlu, sonraki, onceki, enCok, R, T_AD } = _;

// ---- 101 Okey. Yerdeki per: { k: açan, y: 0 seri / 1 aynı sayı / 2 çift, r: renk, s: ilk sayı, t: taşlar }
/** Elden, sayı toplamı en büyük perleri bulur: { en: toplam, l: [per] } */
let sonG = ["", null];
function perler(o, T) {
  const im = o.g + ":" + T; if (sonG[0] === im) return sonG[1];
  const J = [], yer = {}, G = T.map(() => []), var_ = new Map();
  T.forEach((t, i) => { const v = deger(o, t); if (v) (yer[v[0] * 20 + v[1]] ||= []).push(i); else J.push(i); });
  const ekle = (yuva, w, b, m = 0, i = 0, gercek = 0, l = []) => {
    if (i === yuva.length) { if (gercek && !(var_.get(m) >= w)) { var_.set(m, w); G[31 - Math.clz32(m & -m)].push([m, w, { ...b, t: l.map(x => T[x]) }]); } return; }
    for (const x of (yer[yuva[i]] || []).slice(0, 2)) if (!(m & 1 << x)) { ekle(yuva, w, b, m | 1 << x, i + 1, 1, [...l, x]); if (i) break; }
    for (const x of J) if (!(m & 1 << x)) { ekle(yuva, w, b, m | 1 << x, i + 1, gercek, [...l, x]); break; }
  };
  for (let r = 0; r < 4; r++) for (let n = 3; n < 6; n++) for (let s = 1; s + n - 1 <= 13; s++) ekle(Array.from({ length: n }, (_, i) => r * 20 + s + i), n * (2 * s + n - 1) / 2, { y: 0, r, s });
  for (let s = 1; s < 14; s++) for (const l of [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3], [0, 1, 2, 3]]) ekle(l.map(r => r * 20 + s), s * l.length, { y: 1, r: 0, s });
  const bel = new Map([[0, [0, null]]]);
  const bak = m => { let x = bel.get(m); if (x) return x; const i = 31 - Math.clz32(m & -m); x = [bak(m & m - 1)[0], null]; for (const g of G[i]) if ((g[0] & m) === g[0]) { const n = g[1] + bak(m & ~g[0])[0]; if (n > x[0]) x = [n, g]; } bel.set(m, x); return x; };
  let m = (1 << T.length) - 1; const c = { en: bak(m)[0], l: [] }; while (m) { const g = bak(m)[1]; if (g) { c.l.push(g[2]); m &= ~g[0]; } else m &= m - 1; } sonG = [im, c]; return c;
}
function ciftler(o, T) { const s = {}, l = [], J = []; for (const t of T) { const v = deger(o, t); if (!v) { J.push(t); continue; } const k = v[0] * 20 + v[1]; if (s[k] !== undefined) { l.push({ y: 2, r: v[0], s: v[1], t: [s[k], t] }); delete s[k]; } else s[k] = t; } const tek = Object.values(s).sort((a, b) => deger(o, b)[1] - deger(o, a)[1]); while (J.length && tek.length) { const t = tek.shift(), v = deger(o, t); l.push({ y: 2, r: v[0], s: v[1], t: [t, J.pop()] }); } return l; }
/** Taşın yerdeki hangi perlere, hangi uca uyduğu: [[per sırası, 0 baş / 1 son]] */
function uyan(o, t) {
  const v = deger(o, t), l = [];
  o.m.forEach((p, i) => { const n = p.t.length; if (p.y === 0) { if (p.s + n <= 13 && (!v || v[0] === p.r && v[1] === p.s + n)) l.push([i, 1]); else if (p.s > 1 && (!v || v[0] === p.r && v[1] === p.s - 1)) l.push([i, 0]); } else if (p.y === 1 && n < 4 && (!v || v[1] === p.s && !p.t.some(x => deger(o, x)?.[0] === v[0]))) l.push([i, 1]); });
  return l;
}
const isle = (o, t, [i, uc]) => { const p = o.m[i]; if (uc) p.t.push(t); else { p.t.unshift(t); p.s--; } };
/** Perleri masaya koyar; atmak için elde en az bir taş kalır. */
function koy(o, k, l) {
  const e = o.e[k]; l = l.map(p => ({ ...p, k, t: [...p.t] })); if (l.reduce((n, p) => n + p.t.length, 0) >= e.length) { const u = l.find(p => p.y !== 2 && p.t.length > 3); if (u) u.t.pop(); else l.pop(); }
  for (const p of l) { for (const t of p.t) e.splice(e.indexOf(t), 1); o.m.push({ k: p.k, y: p.y, r: p.r, s: p.s, t: p.t }); } return l.length;
}
const yeniler = (o, k) => o.ac[k] === 2 ? ciftler(o, o.e[k]) : perler(o, o.e[k]).l;
/** Yandaki taş alınabilir mi: elini açtırıyorsa ya da hemen yere konabiliyorsa. */
function alinir(o, k) {
  const y = o.at[onceki(k)].at(-1); if (y === undefined) return null; const e = [...o.e[k], y];
  if (!o.ac[k]) { const p = perler(o, e); if (p.en >= o.es && p.l.some(x => x.t.includes(y))) return { y, ac: 1, l: p.l }; const c = ciftler(o, e); return c.length > 4 && c.some(x => x.t.includes(y)) ? { y, ac: 2, l: c } : null; }
  const u = uyan(o, y); if (u.length) return { y, u: u[0] }; const l = (o.ac[k] === 2 ? ciftler(o, e) : perler(o, e).l).filter(p => p.t.includes(y)); return l.length ? { y, l } : null;
}
const okey101 = {
  sure: 45,
  kur(z) {
    const d = R.kar(Array.from({ length: 106 }, (_, i) => i)), g = d.splice(d.findIndex(t => t < 104), 1)[0], sira = R.say(0, 3);
    return { d, g, es: [51, 81, 101][z], e: dortlu(i => d.splice(0, i === sira ? 22 : 21)), at: dortlu(() => []), ac: [0, 0, 0, 0], m: [], sira, faz: 1, kaz: -1, ok: 0 };
  },
  hamle(o, k, h) {
    const e = o.e[k];
    if (h.t === "c" && !o.faz && o.d.length) { e.push(o.d.pop()); o.faz = 1; return true; }
    if (h.t === "y" && !o.faz) { const a = alinir(o, k); if (!a) return false; o.at[onceki(k)].pop(); e.push(a.y); o.faz = 1; if (a.u) { e.pop(); isle(o, a.y, a.u); } else { koy(o, k, a.l); if (a.ac) o.ac[k] = a.ac; } return true; }
    if (!o.faz) return false;
    if (h.t === "s" && !o.ac[k]) { const p = perler(o, e); if (p.en < o.es) return false; koy(o, k, p.l); o.ac[k] = 1; return true; }
    if (h.t === "f" && !o.ac[k]) { const c = ciftler(o, e); if (c.length < 5) return false; koy(o, k, c); o.ac[k] = 2; return true; }
    if (h.t === "k" && o.ac[k]) { let n = 0; const l = yeniler(o, k); if (l.length) n += koy(o, k, l); for (let d = true; d;) { d = false; for (const t of [...e]) { if (e.length < 2) break; if (okeyMi(o, t) && e.length > 2) continue; const u = uyan(o, t); if (u.length) { e.splice(e.indexOf(t), 1); isle(o, t, u[0]); n++; d = true; } } } return n ? true : false; }
    const i = e.indexOf(h.i); if (i < 0) return false;
    if (h.t === "i" && o.ac[k] && e.length > 1) { const u = uyan(o, h.i).find(x => x[0] === h.u); if (!u) return false; e.splice(i, 1); isle(o, h.i, u); return true; }
    if (h.t !== "a") return false;
    e.splice(i, 1); o.at[k].push(h.i); if (!e.length) { o.kaz = k; o.ok = okeyMi(o, h.i) ? 1 : 0; o.bit = 1; return true; } o.sira = sonraki(k); o.faz = 0; if (!o.d.length) o.bit = 1; return true;
  },
  robot(o, k, z) {
    const e = o.e[k]; if (!o.faz) return z || o.ac[k] ? alinir(o, k) ? { t: "y" } : { t: "c" } : { t: "c" };
    const p = perler(o, e); if (!o.ac[k]) { if (p.en >= o.es) return { t: "s" }; if (ciftler(o, e).length > 4) return { t: "f" }; }
    else if (e.length > 1 && (yeniler(o, k).some(x => x.t.length < e.length || x.t.length > 3) || e.some(t => (!okeyMi(o, t) || e.length < 3) && uyan(o, t).length))) return { t: "k" };
    const ic = new Set(p.l.flatMap(x => x.t)), l = e.filter(t => !okeyMi(o, t)); if (!l.length) return { t: "a", i: e[0] };
    return { t: "a", i: enCok(l, t => (ic.has(t) ? -60 : 0) - yakinlik(o, e, t) * 4 + (o.ac[k] ? deger(o, t)[1] : 0) - (o.m.length && uyan(o, t).length ? 12 : 0) - R() * (z ? 2 : 14)) };
  },
  ceza: (o, k) => !o.ac[k] ? 202 : o.e[k].reduce((n, t) => n + (deger(o, t)?.[1] ?? 101), 0) * (o.ac[k] === 2 ? 2 : 1),
  puan: o => dortlu(k => o.kaz === k ? 101 : -okey101.ceza(o, k) * (o.ok ? 2 : 1)), yaz: p => p > 0 ? "Elini bitirdi" : `${-p} ceza`,
  bilgi: (o, k) => o.bit ? "" : `${o.e[k].length} taş${o.ac[k] ? o.ac[k] === 2 ? " · çift" : " · açtı" : ""}`,
  son: (o, ad) => o.kaz < 0 ? "Taşlar bitti. En az cezası olan kazandı." : `${ad(o.kaz)} elini bitirdi${o.ok ? " ve okey attı: cezalar iki katı!" : "."}`,
  ciz(el, o, c) {
    const Y = c.yerel, k = c.ben, e = o.e[k], bn = o.sira === k && !o.bit, on = o.at[onceki(k)].at(-1), sag = o.at[k].at(-1), y = Y.yuva ||= Array(27).fill(null), p = perler(o, e), cf = ciftler(o, e);
    y.forEach((t, i) => { if (t !== null && !e.includes(t)) y[i] = null; }); const yeni = e.filter(t => !y.includes(t)); if (yeni.length > 1) okey101.diz(o, e, y, Y.cf); else if (yeni.length) y[y.lastIndexOf(null)] = Y.son = yeni[0];
    if (!e.includes(Y.sec)) Y.sec = null; if (!o.faz) Y.son = null;
    const iyi = new Set((Y.cf ? cf : p.l).flatMap(x => x.t)), okT = [tRenk(o.g), tSayi(o.g) % 13 + 1], al = bn && !o.faz ? alinir(o, k) : null, oy = bn && o.faz, uy = oy && o.ac[k] && Y.sec !== null && e.length > 1 ? uyan(o, Y.sec).map(x => x[0]) : [];
    const koyar = oy && o.ac[k] && e.length > 1 && (yeniler(o, k).length || e.some(t => uyan(o, t).length));
    const tas = (t, ek = "") => `<span class="tas r${t > 103 ? "s" : tRenk(t)} ${ek}">${t > 103 ? "★" : tSayi(t)}<i></i></span>`, kay = el.querySelector(".y1-yer")?.scrollTop || 0;
    el.innerHTML = `<div class="ok-orta">
      <button type="button" class="ok-y ${al ? "al" : ""}" data-is="y" ${al ? "" : "disabled"}><small>${esc(c.ad(onceki(k)))} attı</small>${on === undefined ? `<span class="tas bos"></span>` : tas(on)}</button>
      <button type="button" class="ok-y ${bn && !o.faz ? "al" : ""}" data-is="c" ${bn && !o.faz ? "" : "disabled"}><small>Desteden çek</small><span class="tas arka">${o.d.length}</span></button>
      <span class="ok-y"><small>Okey taşı</small><span class="tas r${okT[0]} okt">${okT[1]}<i></i></span></span>
      <button type="button" class="ok-y ${oy ? "al" : ""}" data-is="at" ${oy ? "" : "disabled"}><small>Buraya at</small>${sag === undefined ? `<span class="tas bos">↓</span>` : tas(sag)}</button></div>
      <div class="y1-yer">${o.m.map((m, i) => `<button type="button" class="y1-m ${uy.includes(i) ? "al" : ""}" data-m="${i}" style="--c:${RENK[m.k]}" ${uy.includes(i) ? "" : "disabled"} aria-label="Yerdeki per">${m.t.map(t => tas(t, okeyMi(o, t) ? "okt" : "")).join("")}</button>`).join("") || `<p>Henüz elini açan yok. Açmak için perlerinin toplamı <b>${o.es}</b> olmalı ya da <b>5 çiftin</b> olmalı.</p>`}</div>
      <p class="ms-yaz">${o.bit ? "" : !bn ? `Sıra: <b>${esc(c.ad(o.sira))}</b>` : !o.faz ? al ? "<b>Sıra sende.</b> Yandaki taş işine yarıyor; al ya da desteden çek." : "<b>Sıra sende.</b> Desteden taş çek." : uy.length ? "Parlayan pere dokun ya da <b>“Buraya at”</b>." : Y.sec !== null ? "<b>“Buraya at”</b>a ya da yeni yerine dokun." : koyar ? "Yere koyacak taşın var!" : "<b>Atacağın taşı</b> seç."}</p>
      <div class="ista">${y.map((t, i) => `<button type="button" data-y="${i}" aria-label="${t === null ? "Boş yer" : t > 103 ? "Sahte okey" : T_AD[tRenk(t)] + " " + tSayi(t)}">${t === null ? "" : tas(t, `${t === Y.sec ? "sec " : ""}${iyi.has(t) ? "per " : ""}${okeyMi(o, t) ? "okt " : ""}${t === Y.son ? "yeni" : ""}`)}</button>`).join("")}</div>
      <div class="y1-dg">${o.ac[k] ? `<button type="button" class="${koyar ? "pri" : ""}" data-is="k" ${koyar ? "" : "disabled"}>Uyanları yere koy</button>` : Y.cf ? `<button type="button" class="${cf.length > 4 && oy ? "pri" : ""}" data-is="f" ${cf.length > 4 && oy ? "" : "disabled"}>Çift aç (${cf.length}/5)</button>` : `<button type="button" class="${p.en >= o.es && oy ? "pri" : ""}" data-is="s" ${p.en >= o.es && oy ? "" : "disabled"}>Elini aç (${p.en}/${o.es})</button>`}<button type="button" data-is="d" aria-pressed="${!Y.cf}">Seri diz</button><button type="button" data-is="g" aria-pressed="${!!Y.cf}">Çift diz</button></div>
      <p class="not">Aynı renkte ardışık ya da farklı renklerde aynı sayıdan en az 3 taş bir perdir. Perlerinin sayı toplamı ${o.es} olunca elini açarsın; sonra herkesin perine taş ekleyebilirsin. Yandaki taşı ancak hemen yere koyacaksan alabilirsin. Son taşını atan kazanır; elini açamayan 202 ceza alır.</p>`;
    el.querySelector(".y1-yer").scrollTop = kay;
    const at = t => { Y.sec = null; c.oyna({ t: "a", i: t }); }, isl = (t, m) => { Y.sec = null; c.oyna({ t: "i", i: t, u: m }); };
    el.onclick = ev => {
      if (Y.sur) return; const b = ev.target.closest("button"); if (!b || b.disabled) return; const is = b.dataset.is;
      if (is === "d" || is === "g") { Y.cf = is === "g"; okey101.diz(o, e, y, Y.cf); return c.ciz(); } if (b.dataset.m) return isl(Y.sec, +b.dataset.m);
      if (is === "at") return Y.sec === null ? c.say("Önce atacağın taşa dokun.") : at(Y.sec); if (is) { Y.sec = null; return c.oyna({ t: is }); }
      const i = +b.dataset.y; if (Y.sec !== null && y[i] !== Y.sec) { const j = y.indexOf(Y.sec); [y[i], y[j]] = [y[j], y[i]]; Y.sec = null; } else Y.sec = y[i] === Y.sec ? null : y[i]; c.ciz();
    };
    el.onpointerdown = ev => {
      const b = ev.target.closest("[data-y]"), t = b && y[+b.dataset.y]; if (!b || t === null) return; const x0 = ev.clientX, y0 = ev.clientY, zm = parseFloat(getComputedStyle(document.documentElement).zoom) || 1; let g = null;
      const git = v => { if (!g) { if (Math.hypot(v.clientX - x0, v.clientY - y0) < 9) return; Y.sur = true; g = b.firstElementChild.cloneNode(true); g.classList.add("ucan"); document.body.append(g); b.classList.add("bosal"); } g.style.left = v.clientX / zm + "px"; g.style.top = v.clientY / zm + "px"; };
      const birak = v => { removeEventListener("pointermove", git); removeEventListener("pointerup", birak); removeEventListener("pointercancel", birak); if (!g) return; g.remove(); setTimeout(() => { Y.sur = false; c.ciz(); }, 0); if (v.type !== "pointerup") return;
        const h = document.elementFromPoint(v.clientX, v.clientY)?.closest?.("[data-y],[data-m],[data-is=at]"); if (!h || !el.contains(h)) return; if (h.dataset.is) { if (!h.disabled) at(t); return; } if (h.dataset.m) { if (oy && o.ac[k] && e.length > 1 && uyan(o, t).some(u => u[0] === +h.dataset.m)) isl(t, +h.dataset.m); return; } const i = +h.dataset.y, j = y.indexOf(t); [y[i], y[j]] = [y[j], y[i]]; };
      addEventListener("pointermove", git); addEventListener("pointerup", birak); addEventListener("pointercancel", birak);
    };
  },
  diz(o, e, y, cf) {
    const G = (cf ? ciftler(o, e) : perler(o, e).l).map(p => p.t), ic = new Set(G.flat()), kl = e.filter(t => !ic.has(t)).sort((a, b) => { const v = deger(o, a) || [9, 0], w = deger(o, b) || [9, 0]; return v[0] - w[0] || v[1] - w[1]; });
    y.fill(null); let bos = 27 - e.length, i = 0; for (const g of G) { for (const t of g) y[i++] = t; if (bos > 0 && i % 9) { i++; bos--; } } for (const t of kl) y[i++] = t;
  }
};

// ---- Kızma Birader: 40 karelik yol, 4 karelik ev yolu. Piyon: -1 kümeste, 0-39 yolda, 40-43 evde.
const YOL = (() => { const l = [], git = (x, y, dx, dy, n) => { for (let i = 0; i < n; i++) l.push([x + dx * i, y + dy * i]); }; git(0, 4, 1, 0, 5); git(4, 3, 0, -1, 4); git(5, 0, 1, 0, 1); git(6, 0, 0, 1, 5); git(7, 4, 1, 0, 4); git(10, 5, 0, 1, 1); git(10, 6, -1, 0, 5); git(6, 7, 0, 1, 4); git(5, 10, -1, 0, 1); git(4, 10, 0, -1, 5); git(3, 6, -1, 0, 4); git(0, 5, 0, 1, 1); return l; })();
const EV = [i => [1 + i, 5], i => [5, 1 + i], i => [9 - i, 5], i => [5, 9 - i]], KUMES = [[0, 0], [9, 0], [9, 9], [0, 9]];
const yeri = (k, i, p) => p < 0 ? [KUMES[k][0] + i % 2, KUMES[k][1] + (i >> 1)] : p > 39 ? EV[k](p - 40) : YOL[(p + k * 10) % 40];
const olur = (o, k) => o.p[k].map((p, i) => i).filter(i => { const p = o.p[k][i], y = p < 0 ? o.zar === 6 ? 0 : -1 : p + o.zar; return y >= 0 && y < 44 && y !== p && !o.p[k].includes(y); });
const yolda = (o, k) => o.p[k].some(p => p >= 0 && p < 40), siraVer = (o, k) => { o.sira = k; o.faz = 0; o.hak = yolda(o, k) ? 0 : 2; };
const NOK = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const kizma = {
  sure: 14, hiz: .6,
  kur(z) { const o = { p: dortlu(() => Array.from({ length: 2 + z }, (_, i) => i ? -1 : 0)), zar: 0, n: 0, sira: 0, faz: 0, hak: 0, kaz: -1, v: -1 }; siraVer(o, R.say(0, 3)); return o; },
  hamle(o, k, h) {
    if (h.t === "z" && !o.faz) { o.zar = R.say(1, 6); o.n++; o.v = -1; o.faz = olur(o, k).length ? 1 : 2; return true; }
    if (h.t !== "p" || o.faz !== 1 || !olur(o, k).includes(h.i)) return false;
    const y = o.p[k][h.i] < 0 ? 0 : o.p[k][h.i] + o.zar; o.p[k][h.i] = y;
    if (y < 40) { const yer = (y + k * 10) % 40; for (let r = 0; r < 4; r++) if (r !== k) o.p[r].forEach((p, i) => { if (p >= 0 && p < 40 && (p + r * 10) % 40 === yer) { o.p[r][i] = -1; o.v = r; } }); }
    if (o.p[k].every(p => p > 39)) { o.kaz = k; o.bit = 1; } else if (o.zar === 6) { o.faz = 0; o.hak = 0; } else siraVer(o, sonraki(k)); return true;
  },
  adim(o, dt) {
    if (o.faz === 2) { if (dt < 950) return false; if (o.zar === 6 || o.hak > 0) { if (o.zar !== 6) o.hak--; o.faz = 0; } else siraVer(o, sonraki(o.sira)); return true; }
    if (o.faz === 1 && dt > 600) { const l = olur(o, o.sira); if (l.length === 1) return kizma.hamle(o, o.sira, { t: "p", i: l[0] }); } return false;
  },
  robot(o, k, z) {
    if (o.faz !== 1) return { t: "z" }; const l = olur(o, k); if (!z && R() < .5) return { t: "p", i: R.sec(l) };
    const tehlike = y => y > 39 || y < 0 ? 0 : [0, 1, 2, 3].filter(r => r !== k).reduce((n, r) => n + o.p[r].filter(p => { const f = ((y + k * 10) - (p + r * 10) + 80) % 40; return p >= 0 && p < 40 && f > 0 && f < 7; }).length, 0);
    return { t: "p", i: enCok(l, i => { const p = o.p[k][i], y = p < 0 ? 0 : p + o.zar, vur = y < 40 && [0, 1, 2, 3].some(r => r !== k && o.p[r].some(q => q >= 0 && q < 40 && (q + r * 10) % 40 === (y + k * 10) % 40)); return (vur ? 50 : 0) + (p < 40 && y > 39 ? 40 : 0) + (p < 0 ? 30 : 0) + (z > 1 ? (tehlike(p) - tehlike(y)) * 12 : 0) + y / 4; }) };
  },
  puan: o => dortlu(k => o.p[k].filter(p => p > 39).length * 1000 + o.p[k].reduce((n, p) => n + p + 1, 0)), yaz: p => `${Math.floor(p / 1000)} piyon evde`,
  bilgi: (o, k) => `🏠 ${o.p[k].filter(p => p > 39).length}/${o.p[k].length}`, son: (o, ad) => `${ad(o.kaz)} bütün piyonlarını eve götürdü.`,
  ciz(el, o, c) {
    const k = c.ben, bn = o.sira === k && !o.bit, l = bn && o.faz === 1 ? olur(o, k) : [];
    if (!el.querySelector(".kz-t")) el.innerHTML = `<svg class="kz-t" viewBox="-.7 -.7 12.400 12.400" role="img" aria-label="Kızma Birader tahtası"><rect class="ze" x="-.6" y="-.6" width="12.200" height="12.200" rx=".5"/>${dortlu(r => `<rect x="${KUMES[r][0] - .15}" y="${KUMES[r][1] - .15}" width="2.300" height="2.300" rx=".4" fill="${RENK[r]}" opacity=".28"/>${[0, 1, 2, 3].map(i => `<circle cx="${KUMES[r][0] + i % 2 + .5}" cy="${KUMES[r][1] + (i >> 1) + .5}" r=".4" fill="#fff" stroke="${RENK[r]}" stroke-width=".06"/>`).join("")}`).join("")}${YOL.map(([x, y], i) => `<circle class="yo" cx="${x + .5}" cy="${y + .5}" r=".43" ${i % 10 ? "" : `style="fill:${RENK[i / 10]};fill-opacity:.55"`}/>`).join("")}${dortlu(r => [0, 1, 2, 3].map(i => { const [x, y] = EV[r](i); return `<circle cx="${x + .5}" cy="${y + .5}" r=".41" fill="${RENK[r]}" fill-opacity=".5" stroke="${RENK[r]}" stroke-width=".06"/>`; }).join("")).join("")}<text x="5.500" y="5.820" text-anchor="middle" font-size=".9">🏠</text><g class="kz-p"></g></svg><div class="kz-a"><button type="button" class="kz-z" aria-label="Zar at"></button><p class="ms-yaz"></p></div><p class="not">Kümesten çıkmak için 6 at. 6 atan bir daha oynar. Rakibinin üstüne gelirsen onu kümesine yollarsın. Kendi renginin yolundan eve gir; bütün piyonlarını eve götüren kazanır.</p>`;
    const P = el.querySelector(".kz-p"), n = o.p[0].length; if (P.childElementCount !== n * 4) P.innerHTML = dortlu(r => Array.from({ length: n }, (_, i) => `<g class="py" data-b="${r}-${i}"><circle class="hal" r=".47" fill="none" style="stroke:none"/><circle r=".34" fill="${RENK[r]}"/><path d="M-.18-.1a.2.2 0 0 1 .3-.1l-.1.1a.1.1 0 0 0-.1.05z"/></g>`).join("")).join("");
    P.querySelectorAll(".py").forEach(g => { const [r, i] = g.dataset.b.split("-").map(Number), [x, y] = yeri(r, i, o.p[r][i]), al = r === k && l.includes(i); g.style.transform = `translate(${x + .5}px,${y + .5}px)`; g.classList.toggle("al", al); g.firstChild.style.stroke = al ? "" : "none"; });
    const z = el.querySelector(".kz-z"), at = bn && !o.faz; z.style.setProperty("--c", RENK[o.sira]); z.disabled = !at; z.classList.toggle("al", at);
    if (z.dataset.n !== String(o.n)) { z.dataset.n = o.n; z.innerHTML = `<svg viewBox="0 0 30 30">${o.zar ? NOK[o.zar].map(i => `<circle cx="${6 + i % 3 * 9}" cy="${6 + Math.floor(i / 3) * 9}" r="2.900"/>`).join("") : `<text x="15" y="21" font-size="17" text-anchor="middle">🎲</text>`}</svg>`; z.classList.remove("don"); void z.offsetWidth; if (o.n) z.classList.add("don"); }
    el.querySelector(".ms-yaz").innerHTML = o.bit ? "" : o.faz === 2 ? `${bn ? "Oynayacak piyonun yok" : esc(c.ad(o.sira)) + " oynayamıyor"}.${o.hak ? " Bir hak daha!" : ""}` : !bn ? `${o.v >= 0 ? `<b>${esc(c.ad(o.v))}</b> kümese döndü! ` : ""}Sıra: <b>${esc(c.ad(o.sira))}</b>` : !o.faz ? "<b>Sıra sende.</b> Zara dokun!" : l.length > 1 ? "Yürüteceğin piyona dokun." : "Piyonun yürüyor…";
    el.onclick = ev => { if (ev.target.closest(".kz-z")) return at && c.oyna({ t: "z" }); const g = ev.target.closest(".py"); if (g) { const [r, i] = g.dataset.b.split("-").map(Number); if (r === k && l.includes(i)) c.oyna({ t: "p", i }); } };
  }
};
Object.assign(MASA, { okey101, kizma }); Object.assign(_, { perler, uyan, alinir, YOL });
}
