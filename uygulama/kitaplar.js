// Kitaplarım: kitaplar bölüm bölüm okunur ya da cihazın Türkçe sesiyle dinlenir. Kaldığın yer ve beğendiklerin bu cihazda saklanır.
// Kitap metinleri arac/kitap.py ile kitap/*.json olarak üretilir; yalnız açılınca yüklenir.
{
const { $, app, esc } = App;
let L = null, D = {}, tur = "", acikK = null, kilit = null;
const al = async f => { const r = await fetch("kitap/" + f + ".json"); if (!r.ok) throw 0; return r.json(); };
const liste = async () => L ||= await al("liste"), metin = async id => D[id] ||= await al(id);
const ad = () => "bilgin-kitap-" + (App.uye?.id || "konuk"), bos = () => ({ y: {}, b: [], f: 19, z: "", h: 1 });
const oku = () => { try { return { ...bos(), ...JSON.parse(localStorage.getItem(ad())) }; } catch { return bos(); } }, yaz = f => { const x = oku(); f(x); try { localStorage.setItem(ad(), JSON.stringify(x)); } catch {} return x; };
const dk = n => Math.max(1, Math.round(n / 110)), sure = n => { const d = dk(n); return d < 60 ? d + " dk" : Math.floor(d / 60) + " sa " + (d % 60 ? d % 60 + " dk" : ""); };
const kapak = (k, buyuk = "") => `<span class="kp ${buyuk}" style="--c:${k.renk}"><i>${k.simge}</i><b>${esc(k.ad)}</b><small>${esc(k.yazar.split(" · ")[0])}</small></span>`;
/** Yer: [bölüm, paragraf, bitti mi] */
const yuzde = (k, y) => !y ? 0 : y[2] ? 100 : Math.max(1, Math.min(99, Math.round((y[0] + (y[3] || 0)) / k.b * 100)));
const hataS = f => { app.innerHTML = `<div class="w nar"><h1>Kitaplarım</h1><p class="tip">Kitap yüklenemedi. İnternete bağlanıp yeniden dene.</p><button class="pri" id="kyn">Yeniden dene</button></div>`; $("#kyn").onclick = f; };

// ---- Kitaplık
async function raf() {
  const h = location.hash; if (!L) app.innerHTML = `<div class="w"><h1>Kitaplarım</h1><p>Yükleniyor…</p></div>`; try { await liste(); } catch { return location.hash === h && hataS(raf); } if (location.hash !== h) return;
  const S = oku(), T = [...new Set(L.map(k => k.tur))], suren = L.filter(k => S.y[k.id] && !S.y[k.id][2]).sort((a, b) => (S.y[b.id][4] || 0) - (S.y[a.id][4] || 0));
  const kart = k => { const p = yuzde(k, S.y[k.id]); return `<a class="kk" href="#kitap-${k.id}">${kapak(k)}<span class="kk-a"><small>${k.tur} · ${sure(k.n)}</small>${p ? `<span class="bar" style="--c:${k.renk}"><i style="width:${p}%"></i></span><small>${p === 100 ? "✓ Bitirdin" : "%" + p}</small>` : ""}</span>${S.b.includes(k.id) ? `<em aria-label="Beğendin">♥</em>` : ""}</a>`; };
  const G = L.filter(k => !tur || (tur === "♥" ? S.b.includes(k.id) : k.tur === tur));
  app.innerHTML = `<div class="w"><h1>Kitaplarım</h1>${suren.length && !tur ? `<h2>Kaldığın yerden sürdür</h2><div class="ksur">${suren.slice(0, 3).map(k => `<a href="#oku-${k.id}" style="--c:${k.renk}"><i>${k.simge}</i><span><b>${esc(k.ad)}</b><small>${S.y[k.id][0] + 1}. bölüm · %${yuzde(k, S.y[k.id])}</small></span><em>Sürdür ›</em></a>`).join("")}</div>` : ""}
    <div class="arac"><input type="search" id="kara" placeholder="Kitap ya da yazar ara" aria-label="Kitap ara"><div class="serit">${[["", "Hepsi"], ...T.map(t => [t, t]), ["♥", "♥ Beğendiklerim"]].map(([k, a]) => `<button type="button" data-t="${k}" aria-pressed="${k === tur}">${a}</button>`).join("")}</div></div>
    <div class="kraf">${G.map(kart).join("") || "<p>Burada henüz kitap yok.</p>"}</div><p class="not">Kitapların telif süresi dolmuştur ya da metinleri Bilgin için yeniden yazılmıştır; hepsi ücretsizdir. Kaynaklar her kitabın sayfasında yazar.</p></div>`;
  app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tur = b.dataset.t; raf(); });
  $("#kara").oninput = e => { const q = e.target.value.trim().toLocaleLowerCase("tr"); app.querySelectorAll(".kk").forEach((a, i) => a.hidden = !!q && !(G[i].ad + " " + G[i].yazar).toLocaleLowerCase("tr").includes(q)); };
}
// ---- Kitabın tanıtımı ve bölümleri
async function tanit(id) {
  const h = location.hash; app.innerHTML = `<div class="w nar"><h1>Kitap</h1><p>Yükleniyor…</p></div>`; let k, m; try { k = (await liste()).find(x => x.id === id); m = k && await metin(id); } catch { return location.hash === h && hataS(() => tanit(id)); } if (location.hash !== h) return; if (!k) { location.replace("#kitaplar"); return; }
  const S = oku(), y = S.y[id];
  app.innerHTML = `<div class="w nar"><h1>${esc(k.ad)}</h1><div class="ktan">${kapak(k, "buyuk")}<div><p><b>${esc(k.yazar)}</b></p><p>${esc(k.not)}</p><p class="not">${k.tur} · ${k.b} bölüm · yaklaşık ${sure(k.n)}</p></div></div>
    <div class="ktus"><a class="btn pri" href="#oku-${id}">📖 ${y && !y[2] ? "Kaldığın yerden oku" : "Oku"}</a><button type="button" id="kdin" class="pri">🎧 Dinle</button><button type="button" id="kbeg" aria-pressed="${S.b.includes(id)}">♥ Beğen</button></div>
    <h2>Bölümler</h2><ol class="kbol">${m.bol.map(([a, p], i) => `<li><a href="#oku-${id}-${i + 1}" ${y && i === y[0] && !y[2] ? 'class="simdi"' : ""}><b>${esc(a)}</b><small>${dk(p.join(" ").split(" ").length)} dk${y && (y[2] || i < y[0]) ? " · ✓" : ""}</small></a></li>`).join("")}</ol>${k.kaynak ? `<p class="not">Kaynak: ${esc(k.kaynak)}</p>` : ""}</div>`;
  $("#kdin").onclick = () => { dinle.hemen = true; location.hash = "oku-" + id; }; $("#kbeg").onclick = e => { const x = yaz(x => { x.b = x.b.includes(id) ? x.b.filter(q => q !== id) : [...x.b, id]; }); e.target.setAttribute("aria-pressed", x.b.includes(id)); };
}
// ---- Okuma sayfası
const dinle = { hemen: false };
async function okuS(id, bolum) {
  const h = location.hash; app.innerHTML = `<div class="w nar"><h1>Kitap</h1><p>Yükleniyor…</p></div>`; let k, m; try { k = (await liste()).find(x => x.id === id); m = k && await metin(id); } catch { return location.hash === h && hataS(() => okuS(id, bolum)); } if (location.hash !== h) return; if (!k) { location.replace("#kitaplar"); return; }
  const S = oku(), y = S.y[id], b = Math.min(m.bol.length, Math.max(1, bolum || (y && !y[2] ? y[0] + 1 : 1))) - 1, bas = y && !y[2] && y[0] === b ? y[1] : 0, [ba, P] = m.bol[b];
  acikK = { id, b, k, n: P.length };
  app.innerHTML = `<div class="w nar kokuw"><h1>${esc(k.ad)}</h1><div class="kust"><select id="kbs" aria-label="Bölüm">${m.bol.map(([a], i) => `<option value="${i + 1}" ${i === b ? "selected" : ""}>${i + 1}. ${esc(a)}</option>`).join("")}</select><button type="button" data-f="-1" aria-label="Yazıyı küçült">A−</button><button type="button" data-f="1" aria-label="Yazıyı büyüt">A+</button><button type="button" data-r aria-label="Kâğıt rengini değiştir">◐</button></div>
    <article class="koku ${S.z}" style="font-size:${S.f}px"><h2>${esc(ba)}</h2>${P.map((p, i) => `<p data-p="${i}">${esc(p)}</p>`).join("")}<div class="kson">${b + 1 < m.bol.length ? `<a class="btn pri" href="#oku-${id}-${b + 2}">Sonraki bölüm: ${esc(m.bol[b + 1][0])} ›</a>` : `<p><b>🎉 Kitabın sonu.</b></p><button type="button" class="pri" id="kbit">Bitirdim!</button> <a class="btn" href="#kitaplar">Kitaplığa dön</a>`}</div></article>
    <div class="kses" role="group" aria-label="Sesli dinleme"><button type="button" data-d="-" aria-label="Önceki paragraf">⏮</button><button type="button" class="pri" data-d="o"></button><button type="button" data-d="+" aria-label="Sonraki paragraf">⏭</button><label>Hız<select id="khz">${[[.8, "Yavaş"], [1, "Normal"], [1.2, "Hızlı"], [1.45, "Çok hızlı"]].map(([v, a]) => `<option value="${v}" ${v === S.h ? "selected" : ""}>${a}</option>`).join("")}</select></label><p class="kses-m" aria-live="polite"></p></div></div>`;
  const E = [...app.querySelectorAll("[data-p]")], hiz = Ses.hiz; let yer = bas;
  const kaydet = i => { if (location.hash !== h) return; yer = i; yaz(x => { if (!x.y[id]?.[2] || b < k.b - 1 || i < P.length - 1) x.y[id] = [b, i, 0, i / P.length, Date.now()]; }); };
  const tus = () => { const o = $(".kses [data-d=o]"); if (o) o.textContent = Ses.durum === "oku" ? "⏸ Duraklat" : Ses.durum === "bekle" ? "▶ Sürdür" : "🎧 Dinle"; };
  // Ekran, dinlerken kapanmasın: kapanınca cihaz sesi keser.
  const uyanik = async a => { try { if (a && !kilit) kilit = await navigator.wakeLock?.request("screen"); else if (!a) { kilit?.release(); kilit = null; } } catch {} };
  const calis = i => {
    if (!Ses.var()) { $(".kses-m").textContent = "Bu tarayıcı sesli okumayı desteklemiyor."; return; }
    i = Math.max(0, Math.min(P.length - 1, i)); Ses.hiz = +$("#khz").value; Ses.degis = m => { tus(); if (Ses.durum !== "oku") uyanik(false); if (m && $(".kses-m")) $(".kses-m").textContent = m; };
    if (Ses.sesler().length && !Ses.turkce()) $(".kses-m").textContent = "Bu cihazda Türkçe ses yok. Telefonun ayarlarından Türkçe metin okuma sesini indir."; else $(".kses-m").textContent = "";
    Ses.baslat((i ? [] : [[app.querySelector(".koku h2"), ba + "."]]).concat(E.slice(i).map(e => [e, e.textContent]))); uyanik(true); kaydet(i);
    Ses.sonra = () => { uyanik(false); if (location.hash !== h) return; if (b + 1 < m.bol.length) { dinle.hemen = true; location.hash = `oku-${id}-${b + 2}`; } else bitir(); };
  };
  const bitir = () => { yaz(x => x.y[id] = [b, P.length - 1, 1, 1, Date.now()]); const s = $(".kson"); if (s) s.innerHTML = `<p><b>🎉 Tebrikler, kitabı bitirdin!</b></p><a class="btn pri" href="#kitaplar">Yeni kitap seç</a>`; };
  const izle = setInterval(() => { if (!E[0].isConnected) { clearInterval(izle); Ses.hiz = hiz; uyanik(false); return; } if (Ses.durum === "oku") { const e = document.querySelector(".koku .oku"), i = e ? E.indexOf(e) : -1; if (i >= 0 && i !== yer) kaydet(i); } }, 700);
  // Okurken: ekranın üst yarısındaki paragraf kaldığın yerdir.
  let zam = 0; const kay = () => { if (!E[0].isConnected) return removeEventListener("scroll", kay); clearTimeout(zam); zam = setTimeout(() => { if (Ses.durum === "oku" || location.hash !== h) return; const i = E.findIndex(e => e.getBoundingClientRect().bottom > 170); if (i >= 0 && i !== yer) kaydet(i); }, 350); };
  $(".kses").onclick = e => { const d = e.target.closest("[data-d]")?.dataset.d; if (!d) return; if (d === "o") return Ses.durum === "oku" ? (Ses.duraklat(), uyanik(false)) : Ses.durum === "bekle" ? (Ses.devam(), uyanik(true)) : calis(yer); calis(yer + (d === "+" ? 1 : -1)); };
  $("#khz").onchange = e => { const v = +e.target.value; yaz(x => x.h = v); if (Ses.durum === "oku") calis(yer); }; $("#kbs").onchange = e => location.hash = `oku-${id}-${e.target.value}`;
  $(".kust").onclick = e => { const g = e.target.closest("button"); if (!g) return; const A = $(".koku"); if (g.dataset.f) { const x = yaz(x => x.f = Math.max(15, Math.min(30, x.f + 2 * g.dataset.f))); A.style.fontSize = x.f + "px"; } else { const R = ["", "sepya", "gece"], x = yaz(x => x.z = R[(R.indexOf(x.z) + 1) % 3]); A.className = "koku " + x.z; } };
  // Paragrafa dokununca oradan dinlenir.
  $(".koku").onclick = e => { const p = e.target.closest("[data-p]"); if (p && Ses.durum === "oku") calis(+p.dataset.p); }; if ($("#kbit")) $("#kbit").onclick = bitir;
  tus(); kaydet(bas); if (bas) setTimeout(() => { if (location.hash === h) E[bas].scrollIntoView({ block: "center" }); }, 60); setTimeout(() => addEventListener("scroll", kay, { passive: true }), 500);
  if (dinle.hemen) { dinle.hemen = false; calis(bas); }
}
const kapi = App.kapi;
App.kapi = h => { if (kapi(h)) return true; if (!App.uye && App.parca?.SB) return false; let m = h.match(/^kitap-([a-z0-9-]{1,50})$/); if (m) { tanit(m[1]); return true; } m = h.match(/^oku-([a-z][a-z-]{0,50}?)(?:-(\d{1,3}))?$/); if (m) { okuS(m[1], +m[2] || 0); return true; } return false; };
App.sayfa.kitaplar = raf;
(App.konumEk ||= []).push(h => { const m = h.match(/^(kitap|oku)-([a-z-]+?)(?:-\d+)?$/); if (!m) return null; const a = app.querySelector("h1")?.textContent; return { yol: [["kitaplar", "Kitaplarım"], ...(m[1] === "oku" ? [["kitap-" + m[2], a]] : [])], ad: m[1] === "oku" ? app.querySelector(".koku h2")?.textContent || a : a }; });
}
