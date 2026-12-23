// Büyük haritalar: fiziki, siyasi, coğrafi; il sayfaları ve ilçe haritaları. Veri yalnız açılınca yüklenir (arac/harita2.py üretir).
{
const { $, app, esc } = App, V = App.haritaVeri;
let veri = null; const yukle = () => veri ||= new Promise((ok, hata) => { const s = document.createElement("script"); s.src = "harita2-veri.js"; s.onload = () => ok(HARITA2); s.onerror = () => { veri = null; s.remove(); hata(); }; document.head.append(s); });
const ilceler = {}, ilceAl = p => ilceler[p] ||= fetch(`harita/${p}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete ilceler[p]; throw e; });
const kucuk = s => s.toLocaleLowerCase("tr"), say = n => n.toLocaleString("tr-TR"), kar = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pn = p => String(+p);
const mer = e => Math.log(Math.tan(Math.PI / 4 + e * Math.PI / 360)) * 180 / Math.PI;
const nokta = (H, e, b) => { const k = H.kutu[0] / (H.b[1] - H.b[0]); return [(b - H.b[0]) * k, (mer(H.b[3]) - mer(e)) * k]; };

// Yer şekilleri: ad, enlem, boylam, önem, bilgi
const DAG = [["Ağrı Dağı", 39.702, 44.298, 9, "Türkiye'nin en yüksek dağıdır (5137 m). Sönmüş bir yanardağdır."], ["Süphan Dağı", 38.931, 42.832, 7, "Van Gölü'nün kuzeyinde bir yanardağdır (4058 m)."], ["Kaçkar Dağı", 40.838, 41.161, 8, "Doğu Karadeniz'in en yüksek dağıdır (3937 m)."], ["Erciyes Dağı", 38.532, 35.447, 9, "Kayseri'de sönmüş bir yanardağdır (3917 m)."], ["Hasan Dağı", 38.127, 34.167, 6, "Aksaray yakınında bir yanardağdır (3268 m)."], ["Uludağ", 40.071, 29.222, 9, "Bursa'da kış sporlarıyla tanınır (2543 m)."], ["Cilo Dağı", 37.487, 44.002, 7, "Hakkâri'dedir. Reşko Tepesi ülkemizin ikinci en yüksek noktasıdır; üzerinde buzullar vardır."], ["Nemrut Dağı (Adıyaman)", 37.981, 38.741, 7, "Tepesindeki dev heykellerle ünlüdür; UNESCO Dünya Mirası'dır."], ["Nemrut Dağı (Bitlis)", 38.62, 42.23, 5, "Yanardağın ağzında bir krater gölü vardır."], ["Aladağlar", 37.8, 35.15, 6, "Orta Toroslar'ın yüksek, kayalık dağlarıdır; dağcılar tırmanır."], ["Palandöken Dağı", 39.79, 41.26, 6, "Erzurum'da bir kayak merkezidir."], ["Ilgaz Dağı", 41.07, 33.73, 6, "Kastamonu ile Çankırı arasındadır; ormanlarıyla ünlüdür."], ["Kaz Dağı", 39.7, 26.83, 6, "Balıkesir ile Çanakkale arasındadır; bol oksijenli ormanları vardır."], ["Bozdağ", 38.33, 28.1, 4, "İzmir'in doğusunda, Ege Bölgesi'ndedir."], ["Tendürek Dağı", 39.36, 43.87, 4, "Ağrı ile Van arasında bir yanardağdır."], ["Karacadağ", 37.67, 39.83, 5, "Şanlıurfa ile Diyarbakır arasında geniş, yayvan bir yanardağdır."], ["Bolkar Dağları", 37.39, 34.62, 5, "Orta Toroslar'da, Mersin ile Niğde arasındadır."], ["Istranca (Yıldız) Dağları", 41.83, 27.6, 5, "Trakya'nın kuzeydoğusunda, Karadeniz kıyısına koşut uzanır."]];
const SIRA = [["KUZEY ANADOLU DAĞLARI", 40.72, 36.9, 9, "Karadeniz kıyısına koşut uzanan sıradağlardır. Kıyı ile iç kesim arasında ulaşımı zorlaştırır."], ["TOROS DAĞLARI", 37.0, 32.7, 9, "Akdeniz kıyısına koşut uzanan sıradağlardır."], ["GÜNEYDOĞU TOROSLAR", 38.25, 40.6, 6, "Doğu Anadolu ile Güneydoğu Anadolu'yu ayırır."]];
const OVA = [["Çukurova", 36.95, 35.3, 9, "Seyhan ve Ceyhan ırmaklarının oluşturduğu delta ovasıdır."], ["Konya Ovası", 37.75, 32.9, 9, "Ülkemizin en geniş ovalarındandır; tahıl ambarı denir."], ["Bafra Ovası", 41.6, 35.95, 6, "Kızılırmak'ın deltasıdır."], ["Çarşamba Ovası", 41.24, 36.68, 6, "Yeşilırmak'ın deltasıdır."], ["Harran Ovası", 36.95, 39.0, 8, "GAP ile sulanan verimli bir ovadır."], ["Gediz Ovası", 38.6, 27.6, 7, "Üzümüyle tanınır."], ["Büyük Menderes Ovası", 37.75, 27.75, 6, "İncir ve pamuk yetişir."], ["Ergene Ovası", 41.3, 26.95, 6, "Trakya'dadır; ayçiçeği yetişir."], ["Iğdır Ovası", 39.95, 43.95, 5, "Çevresinden alçak olduğu için ılıktır; pamuk ve kayısı yetişir."], ["Muş Ovası", 38.8, 41.45, 5, "Dağlar arasında geniş bir düzlüktür."], ["Erzurum-Kars Platosu", 40.45, 42.6, 7, "Yüksek düzlüktür; büyükbaş hayvancılık yapılır."], ["Taşeli Platosu", 36.6, 33.0, 6, "Toroslarda kireçli, yüksek bir düzlüktür."], ["Haymana Platosu", 39.35, 32.5, 5, "Ankara'nın güneyinde yüksek bir düzlüktür; tahıl ekilir."]];
const SU = { "Kızılırmak": "Ülkemizde doğup denize dökülen en uzun ırmaktır (1355 km); Karadeniz'e dökülür.", "Fırat": "Doğu Anadolu'da doğar; üzerinde Keban, Karakaya ve Atatürk barajları vardır. Suriye'ye geçer.", "Dicle": "Güneydoğu Anadolu'dan Irak'a geçer.", "Sakarya": "İç Anadolu'dan geçip Karadeniz'e dökülür.", "Yeşilırmak": "Amasya'dan geçer, Çarşamba Ovası'ndan Karadeniz'e dökülür.", "Büyük Menderes": "Ege Denizi'ne dökülür; kıvrımlarıyla ünlüdür.", "Küçük Menderes": "Ege Denizi'ne dökülür.", "Gediz": "Manisa'dan geçip Ege Denizi'ne dökülür.", "Seyhan": "Adana'dan geçer, Akdeniz'e dökülür.", "Ceyhan": "Çukurova'yı sular, Akdeniz'e dökülür.", "Meriç": "Yunanistan sınırımızı çizer, Ege Denizi'ne dökülür.", "Ergene": "Trakya'yı sular, Meriç'e karışır.", "Aras": "Doğu sınırımızdan geçer, Hazar Denizi'ne ulaşır.", "Kura": "Ardahan'dan doğar, Gürcistan'a geçer; Hazar Denizi'ne ulaşır.", "Çoruh": "Artvin'den Gürcistan'a geçip Karadeniz'e dökülür; çok hızlı akar.", "Murat": "Fırat'ın en önemli kollarındandır.", "Kelkit": "Yeşilırmak'ın bir koludur.", "Göksu": "Toroslardan doğar, Silifke'de Akdeniz'e dökülür.", "Porsuk Çayı": "Eskişehir'in içinden geçer, Sakarya'ya karışır.", "Susurluk": "Marmara Denizi'ne dökülür.", "Simav Çayı": "Susurluk Çayı'nın kaynağıdır." };
const GOL = { "Van Gölü": "Türkiye'nin en büyük gölüdür; suyu sodalıdır.", "Tuz Gölü": "İkinci büyük gölümüzdür; tuzumuzun önemli bölümü buradan elde edilir.", "Beyşehir Gölü": "En büyük tatlı su gölümüzdür.", "Eğirdir Gölü": "Isparta'da bir tatlı su gölüdür.", "İznik Gölü": "Bursa'dadır.", "Sapanca Gölü": "Sakarya ile Kocaeli arasındadır.", "Burdur Gölü": "Suyu tuzludur; kuşların uğrak yeridir.", "Salda Gölü": "Burdur'dadır; beyaz kıyılarıyla ünlüdür.", "Hazar Gölü": "Elazığ'dadır.", "Çıldır Gölü": "Ardahan ile Kars arasındadır; kışın üstü donar.", "Kuş Gölü": "Balıkesir'dedir; Kuş Cenneti Millî Parkı buradadır.", "Atatürk Barajı": "Fırat üzerindeki en büyük baraj gölümüzdür.", "Keban Barajı": "Elazığ'da, Fırat üzerinde bir baraj gölüdür.", "Karakaya Barajı": "Fırat üzerinde bir baraj gölüdür." };
const DENIZ = [["KARADENİZ", 41.95, 34.4], ["AKDENİZ", 35.95, 31.4], ["EGE DENİZİ", 38.6, 25.95], ["MARMARA", 40.72, 28.1]], ULKE = [["BULGARİSTAN", 42.15, 26.2], ["YUNANİSTAN", 41.15, 25.75], ["GÜRCİSTAN", 41.9, 43.4], ["ERMENİSTAN", 40.35, 44.55], ["İRAN", 38.3, 44.85], ["IRAK", 36.5, 43.2], ["SURİYE", 36.1, 38.6]];
const BUYUK = "34 6 35 7 1 42 27 21 55 61 25 65 38 16 63 33 26 58 44 48 20 10 17 36".split(" ");
const SIYASI = ["#f2b8a2", "#f6dc8f", "#b9dba0", "#a9cfe8", "#d3bce3", "#f3c0d3", "#c9d6b0"];
/** Komşu olan iki yere aynı renk düşmez. */
function boya(l, komsu) { const r = {}; for (const p of [...l].sort((a, b) => komsu(b).length - komsu(a).length)) { const d = new Set(komsu(p).map(k => r[k])), u = SIYASI.map((_, i) => i).filter(i => !d.has(i)), s = i => Object.values(r).filter(x => x === i).length; r[p] = u.length ? u.sort((a, b) => s(a) - s(b))[0] : 0; } return r; }
const kademe = (ad, birim, al, E, R) => ({ ad, birim, al, renk: v => R[E.filter(e => v >= e).length], acik: R.map((c, i) => [c, i === 0 ? `${say(E[0])} ${birim} altı` : i === E.length ? `${say(E.at(-1))} ${birim} ve üstü` : `${say(E[i - 1])} – ${say(E[i])} ${birim}`]) });
const YESIL = ["#e8f3d6", "#bfdf9f", "#84bf72", "#46945a", "#1d6245"], KAHVE = ["#8fc27a", "#d5dd8d", "#ecc878", "#d0935a", "#9b5c3d"], MAVI = ["#dcecf8", "#a9cfee", "#6ba6db", "#3a78b8", "#1d4b86"];
const KAT = { bolge: ["Bölgeler", V.BOLGE, p => V.ILBOLGE[p]], iklim: ["İklim", V.IKLIM, p => V.ILIKLIM[p] || "karasal"], bitki: ["Bitki örtüsü", V.BITKI, p => V.ILBITKI[p] || "bozkir"],
  yuk: kademe("Yükseklik", "m", x => x.y, [500, 1000, 1500, 2000], KAHVE), alan: kademe("Yüzölçümü", "km²", x => x.km, [5000, 10000, 15000, 25000], YESIL), ilce: kademe("İlçe sayısı", "ilçe", x => x.i.split("|").length, [8, 13, 18, 25], MAVI) };
const TUR = { fiziki: ["Fiziki harita", "Dağlar, ovalar, ırmaklar, göller", "#7a4a26", "dag"], siyasi: ["Siyasi harita", "81 il, sınırlar ve komşular", "#8b2f3f", "bayrak"], cografi: ["Coğrafi harita", "Bölge, iklim, bitki örtüsü, yükseklik", "#1f6f5c", "katman"] };
let katman = "bolge", goster = { dag: 1, ova: 1, su: 1, gol: 1, il: 0 }, ara = "";
const ilAd = (H, p) => H.il[p].ad, sirasi = (H, p) => Object.values(H.il).filter(x => x.km > H.il[p].km).length + 1;

// ---- Yakınlaşan harita kutusu: düğmeyle, iki parmakla ya da fare tekerleğiyle büyür; yazılar aynı boyda kalır.
/** yazilar: [x, y, yazı, önem, sınıf, boy, simge]; sığmayan yazı, harita büyüyünce görünür. */
function kutuKur(el, [w, h], ic, yazilar, ad, ilk = 1, orta = .5) {
  el.innerHTML = `<div class="hb"><div class="hb-ic"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${ad}">${ic}<g class="yz"></g></svg></div><div class="hb-dg"><button type="button" data-z="+" aria-label="Yakınlaş">+</button><button type="button" data-z="-" aria-label="Uzaklaş">−</button><button type="button" data-z="t" aria-label="Tam ekran">⛶</button></div></div>`;
  const hb = el.firstChild, k = hb.firstChild, svg = k.firstChild, yz = svg.querySelector(".yz"); let z = ilk;
  const L = [...yazilar].sort((a, b) => b[3] - a[3]);
  const yaz = () => {
    const o = svg.clientWidth / w || 1, dolu = []; svg.style.setProperty("--o", 1 / o);
    yz.innerHTML = L.map(([x, y, t, on, sinif = "", b = 11, si = ""]) => {
      const g = t.length * b * .6 / o, yk = b * 1.15 / o, c = si ? 9 / o : 0, q = [x - g / 2, y - yk + c * 1.6, x + g / 2, y + c * 1.6 + yk * .15], m = si ? [x - 5 / o, y - 5 / o, x + 5 / o, y + 5 / o] : null;
      if (o * w < 90 * (10 - on) || q[0] < 0 && !si) return ""; const car = r => dolu.some(d => r[0] < d[2] && r[2] > d[0] && r[1] < d[3] && r[3] > d[1]);
      if (car(q) || m && car(m)) return ""; dolu.push(q); if (m) dolu.push(m);
      return (si ? `<path class="im ${sinif}" d="${si === "u" ? `M${x - 5 / o} ${y + 4 / o}L${x} ${y - 5 / o}L${x + 5 / o} ${y + 4 / o}z` : `M${x - 3 / o} ${y}a${3 / o} ${3 / o} 0 1 0 ${6 / o} 0a${3 / o} ${3 / o} 0 1 0 ${-6 / o} 0z`}"/>` : "") + `<text x="${x}" y="${y + c * 1.6}" class="${sinif}" style="font-size:calc(${b}px*var(--o))">${esc(t)}</text>`;
    }).join("");
  };
  const olc = (y, cx = k.clientWidth / 2, cy = k.clientHeight / 2) => { const enb = 9; y = Math.min(enb, Math.max(1, y)); if (y === z) return; const o = y / z, sx = (k.scrollLeft + cx) * o - cx, sy = (k.scrollTop + cy) * o - cy; z = y; svg.style.width = z * 100 + "%"; k.scrollLeft = sx; k.scrollTop = sy; yaz(); };
  svg.style.width = z * 100 + "%"; k.scrollLeft = (k.scrollWidth - k.clientWidth) * orta; k.scrollTop = (k.scrollHeight - k.clientHeight) / 2; yaz();
  const yer = (x, y) => { const r = k.getBoundingClientRect(), zm = r.width / k.offsetWidth || 1; return [(x - r.left) / zm, (y - r.top) / zm]; };
  let ip = null; const ara2 = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  k.addEventListener("touchstart", e => { if (e.touches.length === 2) ip = [ara2(e.touches), z]; }, { passive: true });
  k.addEventListener("touchmove", e => { if (!ip || e.touches.length !== 2) return; e.preventDefault(); const t = e.touches; olc(ip[1] * ara2(t) / ip[0], ...yer((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2)); }, { passive: false });
  k.addEventListener("touchend", e => { if (e.touches.length < 2) ip = null; }, { passive: true });
  k.addEventListener("wheel", e => { if (!e.ctrlKey && !hb.classList.contains("tam")) return; e.preventDefault(); olc(z * (e.deltaY < 0 ? 1.2 : 1 / 1.2), ...yer(e.clientX, e.clientY)); }, { passive: false });
  hb.querySelector(".hb-dg").onclick = e => { const d = e.target.closest("[data-z]")?.dataset.z; if (d === "+") olc(z * 1.5); else if (d === "-") olc(z / 1.5); else if (d) { const t = hb.classList.toggle("tam"); document.documentElement.classList.toggle("hb-kilit", t); e.target.textContent = t ? "✕" : "⛶"; e.target.setAttribute("aria-label", t ? "Tam ekrandan çık" : "Tam ekran"); if (t) olc(Math.max(1, k.clientHeight / (k.clientWidth * h / w))); yaz(); } };
  const ro = new ResizeObserver(() => { if (!hb.isConnected) ro.disconnect(); else yaz(); }); ro.observe(k);
  return { svg, git(x, y, en = 3) { olc(Math.max(z, en)); const o = svg.clientWidth / w; k.scrollTo({ left: x * o - k.clientWidth / 2, top: y * o - k.clientHeight / 2, behavior: "smooth" }); } };
}
const cik = () => document.documentElement.classList.remove("hb-kilit"); addEventListener("hashchange", cik);

// ---- Bilgi kutuları
const baglar = (H, l) => l.map(p => `<a class="chip" href="#il-${p}">${ilAd(H, p)}</a>`).join("");
function ilBilgi(H, p, sayfada) {
  const x = H.il[p], b = V.BOLGE[V.ILBOLGE[pn(p)]], i = V.IKLIM[V.ILIKLIM[pn(p)] || "karasal"], v = V.BITKI[V.ILBITKI[pn(p)] || "bozkir"], n = x.i.split("|").length;
  return `${sayfada ? "" : `<h3>${x.ad}</h3>`}<div class="hb-ol"><span><small>Plaka</small><b>${p}</b></span><span><small>Bölge</small><b>${b[0]}</b></span><span><small>İlçe</small><b>${n}</b></span><span><small>Yüzölçümü</small><b>${say(x.km)} km²</b></span><span><small>Ortalama yükseklik</small><b>${say(x.y)} m</b></span><span><small>Büyüklük sırası</small><b>${sirasi(H, p)}.</b></span></div>
    <p><b>İklim:</b> ${i[0]}. ${i[2]}</p><p><b>Bitki örtüsü:</b> ${v[0]}. ${v[2]}</p><p><b>Bölgenin ekonomisi:</b> ${b[3]}</p><p><b>Komşu iller:</b></p><div class="hb-ch">${baglar(H, x.k)}</div>${sayfada ? "" : `<div class="row"><a class="btn pri" href="#il-${p}">${x.ad} ilçelerini aç</a></div>`}`;
}
const yerBilgi = (tur, ad, not) => `<h3>${tur} ${esc(ad)}</h3><p>${not || "Haritadaki yerine bak: hangi illerden geçiyor, çevresinde neler var?"}</p>`;
const bilgiYaz = (h, kaydir) => { const b = $("#hbilgi"); if (!b) return; b.innerHTML = h; b.hidden = false; if (kaydir) b.scrollIntoView({ block: "nearest", behavior: "smooth" }); };

// ---- Haritada bul: [ad, eşleşme(öğe, x, y), x, y]
function bulmaca(K, sorular, baslik, bitince) {
  const S = kar(sorular).slice(0, 10), el = $("#hoyun"); let i = 0, d = 0, h = 0; $("#hbilgi").hidden = true;
  const sor = m => { if (i >= S.length) { App.test?.({ ad: "Haritada bul: " + baslik, d, n: S.length }); App.oyun?.say?.("harita2", d === S.length); el.innerHTML = `<div class="oy-son"><i>${d >= S.length * .7 ? "🏆" : "👏"}</i><h2>${S.length} sorudan ${d} tanesini ilk seferde buldun!</h2><div class="row"><button type="button" class="pri" id="hy">Yeniden oyna</button><button type="button" id="hk">Bitir</button></div></div>`; $("#hy").onclick = () => bulmaca(K, sorular, baslik, bitince); $("#hk").onclick = () => { el.innerHTML = ""; bitince(); }; K.svg.onclick = null; return; }
    el.innerHTML = `<div class="tip"><b>${i + 1}/${S.length} · Haritada bul: ${esc(S[i][0])}</b><p class="fb ${m ? "g" : ""}" aria-live="polite">${m || "Yakınlaşmak için + düğmesini ya da iki parmağını kullan."}</p></div>`; };
  K.svg.onclick = e => {
    if (i >= S.length) return; const r = K.svg.getBoundingClientRect(), o = K.svg.viewBox.baseVal.width / r.width, x = (e.clientX - r.left) * o, y = (e.clientY - r.top) * o, f = el.querySelector(".fb");
    if (S[i][1](e.target, x, y, o)) { if (!h) d++; App.cevap?.(); const m = S[i][0] + ": doğru!"; i++; h = 0; sor(m); }
    else { h++; f.className = "fb b"; f.textContent = h > 2 ? "Bak, burada!" : "Orası değil, yeniden dene."; if (h > 2) { K.git(S[i][2], S[i][3], 2.5); const p = K.svg.querySelector(`[data-p="${S[i][4]}"]`); p?.classList.add("goster"); setTimeout(() => p?.classList.remove("goster"), 2500); } }
  };
  sor(); el.scrollIntoView({ block: "nearest" });
}

// ---- Büyük harita sayfaları
const yuklenemedi = () => { app.innerHTML = `<div class="w"><h1>Harita</h1><p class="tip">Harita yüklenemedi. İnternete bağlanıp yeniden dene.</p><button class="pri" id="hyn">Yeniden dene</button></div>`; $("#hyn").onclick = () => App.git(); };
const bekle = ad => { app.innerHTML = `<div class="w"><h1>${ad}</h1><p>Harita yükleniyor…</p></div>`; };
async function buyuk(tur) {
  const adres = location.hash; if (!veri) bekle(TUR[tur][0]); let H; try { H = await yukle(); } catch { return location.hash === adres && yuklenemedi(); } if (location.hash !== adres) return;
  const N = (e, b) => nokta(H, e, b), dg = (l, ad, sec) => l.map(([k, a]) => `<button type="button" data-${ad}="${k}" aria-pressed="${!!sec(k)}">${a}</button>`).join("");
  app.innerHTML = `<div class="w"><h1>${TUR[tur][0]}</h1><div class="arac"><div class="serit">${tur === "cografi" ? dg(Object.entries(KAT).map(([k, v]) => [k, v.ad || v[0]]), "kt", k => k === katman) : tur === "fiziki" ? dg([["dag", "Dağlar"], ["ova", "Ovalar"], ["su", "Irmaklar"], ["gol", "Göller"], ["il", "İl sınırları"]], "gs", k => goster[k]) : `<a class="btn" href="#iller">İl ara</a>`}</div><div class="alt"><span>Bir yere dokun, bilgisi açılsın.</span><button type="button" class="pri" id="hbul">Haritada bul</button></div></div><div id="hoyun"></div><div id="hkutu"></div><div id="hbilgi" class="kut" hidden></div><div id="hacik"></div></div>`;
  const kt = KAT[katman], P = Object.keys(H.il), yazi = [], renk = tur === "siyasi" ? boya(P, p => H.il[p].k) : null, KN = tur === "fiziki" ? null : p => tur === "siyasi" ? SIYASI[renk[p]] : kt.ad ? kt.renk(kt.al(H.il[p])) : kt[1][kt[2](pn(p))][1];
  for (const [a, e, b] of DENIZ) yazi.push([...N(e, b), a, a === "MARMARA" ? 7 : 8.5, "su", a === "MARMARA" ? 10 : 13]); for (const [a, e, b] of ULKE) yazi.push([...N(e, b), a, 7.5, "ul", 10]);
  const cizer = () => {
    const y = [...yazi]; let ic = `<rect width="${H.kutu[0]}" height="${H.kutu[1]}" class="deniz"/>`;
    if (tur === "fiziki") {
      ic += `<image href="harita/kabartma.webp" width="${H.kutu[0]}" height="${H.kutu[1]}"/><g class="ily ${goster.il ? "var" : ""}">${P.map(p => `<path data-p="${p}" d="${H.il[p].d}"/>`).join("")}</g>`;
      if (goster.gol) { ic += `<g class="gl">${H.gol.map(([a, d]) => `<path d="${d}" ${a ? `data-gol="${esc(a)}"` : ""}/>`).join("")}</g>`; for (const [a, , x, z] of H.gol) if (a) y.push([x, z, a, ["Van Gölü", "Tuz Gölü"].includes(a) ? 8 : GOL[a] ? 6 : 4, "su", 10.5]); }
      if (goster.su) { ic += `<g class="ir">${H.irmak.map(([, d]) => `<path d="${d}"/>`).join("")}</g><g class="irg">${H.irmak.filter(x => x[0]).map(([a, d]) => `<path d="${d}" data-su="${esc(a)}"/>`).join("")}</g>`; for (const [a, e, b, o] of [["Kızılırmak", 40.1, 33.75, 8], ["Fırat", 38.9, 38.6, 7], ["Dicle", 37.75, 41.1, 7], ["Sakarya", 39.6, 31.6, 7], ["Yeşilırmak", 40.55, 36.0, 6], ["Büyük Menderes", 37.95, 28.7, 6], ["Seyhan", 37.6, 35.5, 5], ["Ceyhan", 37.6, 36.6, 5], ["Meriç", 41.1, 26.4, 5], ["Aras", 40.1, 43.0, 6], ["Çoruh", 40.55, 41.2, 5], ["Gediz", 38.65, 28.3, 5], ["Murat", 39.0, 41.6, 5]]) y.push([...N(e, b), a, o, "su", 10.5]); }
      if (goster.dag) { for (const [a, e, b, o] of DAG) y.push([...N(e, b), a, o, "dg", 10.5, "u"]); for (const [a, e, b, o] of SIRA) y.push([...N(e, b), a, o - .5, "sr", 11]); }
      if (goster.ova) for (const [a, e, b, o] of OVA) y.push([...N(e, b), a, o - .2, "ov", 10.5, "o"]);
      if (goster.il) for (const p of P) y.push([...H.il[p].m, H.il[p].ad, 3, "il", 10]);
    } else {
      ic += `<path class="ulk" d="${H.ulke.join("")}"/><g class="ila">${P.map(p => `<path data-p="${p}" fill="${KN(p)}" d="${H.il[p].d}"><title>${H.il[p].ad}</title></path>`).join("")}</g><g class="gl">${H.gol.map(([, d]) => `<path d="${d}"/>`).join("")}</g>`;
      for (const p of P) y.push([...H.il[p].m, H.il[p].ad, p === "06" ? 9.9 : BUYUK.includes(pn(p)) ? 8.4 - BUYUK.indexOf(pn(p)) / 40 : 7 + H.il[p].km / 1e5, p === "06" ? "il bas" : "il", 10.5]);
    }
    const dar = innerWidth < 700; return kutuKur($("#hkutu"), H.kutu, ic, y, TUR[tur][0], dar ? 1.9 : 1, .45);
  };
  let K = cizer();
  const sec = o => { K.svg.querySelectorAll(".sec2").forEach(x => x.classList.remove("sec2")); o?.classList.add("sec2"); };
  // Fiziki haritada önce yakındaki dağ, ova; sonra göl, ırmak; hiçbiri değilse il.
  const dokun = e => {
    const r = K.svg.getBoundingClientRect(), o = K.svg.viewBox.baseVal.width / r.width, x = (e.clientX - r.left) * o, y = (e.clientY - r.top) * o;
    if (tur === "fiziki") {
      const gor = new Set([...K.svg.querySelectorAll(".yz text")].map(t => t.textContent)), l = [...(goster.dag ? [...DAG, ...SIRA].map(q => ["⛰️", q]) : []), ...(goster.ova ? OVA.map(q => ["🌾", q]) : [])].filter(q => gor.has(q[1][0])).map(([s, q]) => { const [a, b] = N(q[1], q[2]); return [Math.hypot(a - x, b - y), s, q]; }).sort((a, b) => a[0] - b[0])[0];
      const d = e.target.dataset; if (l && l[0] < 20 * o) { sec(); return bilgiYaz(yerBilgi(l[1], l[2][0], l[2][4]), 1); } if (d.gol) { sec(e.target); return bilgiYaz(yerBilgi("💧", d.gol, GOL[d.gol] || "Ülkemizin göllerinden biridir."), 1); } if (d.su) { sec(e.target); return bilgiYaz(yerBilgi("🏞️", d.su, SU[d.su] || "Ülkemizin akarsularından biridir."), 1); }
    }
    const p = e.target.closest?.("[data-p]"); if (p) { sec(p); bilgiYaz(ilBilgi(H, p.dataset.p), 1); }
  };
  K.svg.onclick = dokun;
  app.querySelectorAll("[data-kt]").forEach(b => b.onclick = () => { katman = b.dataset.kt; buyuk(tur); });
  app.querySelectorAll("[data-gs]").forEach(b => b.onclick = () => { goster[b.dataset.gs] ^= 1; b.setAttribute("aria-pressed", !!goster[b.dataset.gs]); $("#hoyun").innerHTML = ""; K = cizer(); K.svg.onclick = dokun; });
  $("#hbul").onclick = () => {
    const ilS = l => l.map(p => [H.il[p].ad, t => t.dataset?.p === p, ...H.il[p].m, p]); let S;
    if (tur === "fiziki") S = [...DAG, ...OVA].filter(q => q[3] > 5).map(q => { const [a, b] = N(q[1], q[2]); return [q[0], (t, x, y, o) => Math.hypot(a - x, b - y) < Math.max(22, 26 * o), a, b]; }).concat(H.gol.filter(g => GOL[g[0]] && ["Van Gölü", "Tuz Gölü", "Beyşehir Gölü", "Atatürk Barajı", "İznik Gölü"].includes(g[0])).map(g => [g[0], (t, x, y, o) => t.dataset?.gol === g[0] || Math.hypot(g[2] - x, g[3] - y) < Math.max(14, 20 * o), g[2], g[3]]));
    else if (tur === "siyasi" || kt.ad) S = ilS(P); else S = Object.entries(kt[1]).map(([k, v]) => { const l = P.filter(p => kt[2](pn(p)) === k), m = H.il[l[Math.floor(l.length / 2)]].m; return [v[0], t => !!t.dataset?.p && kt[2](pn(t.dataset.p)) === k, ...m]; });
    K.svg.classList.add("gizle"); bulmaca(K, S, TUR[tur][0], () => { K.svg.classList.remove("gizle"); K.svg.onclick = dokun; });
  };
  const BAND = [["#76b06e", "0 m"], ["#acd084", "300 m"], ["#eed68a", "1000 m"], ["#c88c52", "2000 m"], ["#8c543c", "3000 m"], ["#faf6f0", "5000 m"]];
  $("#hacik").innerHTML = tur === "fiziki" ? `<div class="hb-ren"><b>Yükseklik</b><i style="background:linear-gradient(90deg,${BAND.map(x => x[0])})"></i><span>${BAND.map(x => `<small>${x[1]}</small>`).join("")}</span></div><div class="kut"><h3>Fiziki harita nasıl okunur?</h3><p>Yeşil yerler alçak ovalar, sarı ve turuncu yerler yüksek düzlükler, kahverengi yerler dağlardır. Mavi çizgiler ırmakları, mavi alanlar gölleri gösterir. Doğuya gidildikçe rengin koyulaştığına bak: ülkemiz batıdan doğuya doğru yükselir.</p></div>`
    : tur === "siyasi" ? `<div class="kut"><h3>Siyasi harita nedir?</h3><p>Ülkelerin ve illerin sınırlarını gösteren haritadır. Renklerin özel bir anlamı yoktur; yan yana iller karışmasın diye farklı boyanır. Ülkemizde 81 il ve 973 ilçe vardır. Başkentimiz Ankara'dır.</p></div>`
    : kt.ad ? `<div class="hb-ac">${kt.acik.map(([c, a]) => `<span><i style="background:${c}"></i>${a}</span>`).join("")}</div>` + sira(H, kt) : `<div class="list">${Object.values(kt[1]).map(v => `<div class="cl" style="margin-top:8px"><span class="renk" style="background:${v[1]}"></span> <b>${v[0]}</b><br>${v[2]}</div>`).join("")}</div>`;
  $("#hacik").insertAdjacentHTML("beforeend", `<p class="not">Sınırlar: © OpenStreetMap katkıcıları, Overture Maps. Irmak ve göller: Natural Earth. Yükseklik: AWS Terrain Tiles. ${tur === "cografi" && !kt.ad ? "Katmanlar il il, genel hatlarıyla gösterilir." : ""}</p>`);
}
const sira = (H, kt) => { const l = Object.entries(H.il).sort((a, b) => kt.al(b[1]) - kt.al(a[1])), s = x => x.map(([p, v]) => `<li><a href="#il-${p}">${v.ad}</a> <b>${say(kt.al(v))} ${kt.birim}</b></li>`).join(""); return `<div class="hb-iki"><div class="kut"><h3>En çok</h3><ol>${s(l.slice(0, 5))}</ol></div><div class="kut"><h3>En az</h3><ol>${s(l.slice(-5).reverse())}</ol></div></div>`; };

// ---- İller listesi: il ve ilçe arama
async function iller() {
  const adres = location.hash; if (!veri) bekle("İller ve ilçeler"); let H; try { H = await yukle(); } catch { return location.hash === adres && yuklenemedi(); } if (location.hash !== adres) return;
  const L = Object.entries(H.il).sort((a, b) => a[1].ad.localeCompare(b[1].ad, "tr"));
  app.innerHTML = `<div class="w"><h1>İller ve ilçeler</h1><div class="arac"><input type="search" id="hara" placeholder="İl, ilçe ya da plaka yaz" aria-label="İl ya da ilçe ara" value="${esc(ara)}"></div><div id="hlis"></div></div>`;
  const ciz = () => {
    const q = kucuk(ara.trim()), il = L.filter(([p, x]) => !q || kucuk(x.ad).includes(q) || pn(p) === q || p === q), ic = q.length > 1 ? L.flatMap(([p, x]) => x.i.split("|").filter(i => i !== "Merkez" && kucuk(i).includes(q)).map(i => [p, x.ad, i])).slice(0, 40) : [];
    $("#hlis").innerHTML = (ic.length ? `<h2>İlçeler</h2><div class="ilk">${ic.map(([p, a, i]) => `<a href="#il-${p}" data-ic="${esc(i)}"><b>${esc(i)}</b><small>${a}</small></a>`).join("")}</div>` : "") + (il.length ? `<h2>İller</h2><div class="ilk">${il.map(([p, x]) => `<a href="#il-${p}" style="--c:${V.BOLGE[V.ILBOLGE[pn(p)]][1]}"><i>${p}</i><b>${x.ad}</b><small>${x.i.split("|").length} ilçe</small></a>`).join("")}</div>` : "") || "<p>Bu adla il ya da ilçe bulunamadı.</p>";
  };
  ciz(); $("#hara").oninput = e => { ara = e.target.value; ciz(); }; $("#hlis").onclick = e => { const a = e.target.closest("[data-ic]"); if (a) secIlce = a.dataset.ic; };
}
let secIlce = "";

// ---- Bir ilin sayfası
async function ilS(p) {
  const adres = location.hash; bekle(veri && typeof HARITA2 === "object" ? HARITA2.il[p]?.ad || "İl" : "İl haritası"); let H, D; try { [H, D] = await Promise.all([yukle(), ilceAl(p)]); } catch { return location.hash === adres && yuklenemedi(); } if (location.hash !== adres) return;
  const x = H.il[p], P = Object.keys(H.il), i = P.indexOf(p), R = D.l.map((_, j) => SIYASI[j * 3 % SIYASI.length]), en = Math.max(...D.l.map(q => q[4]));
  app.innerHTML = `<div class="w"><h1>${x.ad}</h1><div class="arac"><div class="alt"><span class="ikili"><a class="btn" href="#il-${P.at(i - 1)}" aria-label="Önceki il">‹</a><a class="btn" href="#il-${P[(i + 1) % 81]}" aria-label="Sonraki il">›</a></span><button type="button" class="pri" id="hbul">İlçeyi bul</button></div></div><div id="hoyun"></div><div id="hkutu"></div><div id="hbilgi" class="kut" hidden></div><section class="kut"><h3>${x.ad} hakkında</h3>${ilBilgi(H, p, 1)}</section><h2>${D.l.length} ilçe</h2><div class="ilk">${D.l.map((q, j) => `<button type="button" data-ij="${j}" style="--c:${R[j]}"><b>${esc(q[0])}</b><small>${say(q[4])} km²</small></button>`).join("")}</div><p class="not">Sınırlar: © OpenStreetMap katkıcıları, Overture Maps. Yüzölçümleri sınırlardan hesaplanmıştır; yaklaşıktır.</p></div>`;
  const ic = `<g class="ila">${D.l.map((q, j) => `<path data-p="${j}" d="${q[1]}" fill="${R[j]}"><title>${esc(q[0])}</title></path>`).join("")}</g>`, K = kutuKur($("#hkutu"), D.k, ic, D.l.map(q => [q[2], q[3], q[0], 9.5 + q[4] / en / 3, "il", 11]), x.ad + " ilçe haritası");
  const sec = (j, k) => { K.svg.querySelectorAll(".sec2").forEach(y => y.classList.remove("sec2")); K.svg.querySelector(`[data-p="${j}"]`).classList.add("sec2"); const q = D.l[j]; bilgiYaz(`<h3>${q[0] === "Merkez" ? x.ad + " Merkez" : esc(q[0])}</h3><p>${x.ad} ilinin ${q[0] === "Merkez" ? "merkez ilçesidir" : "bir ilçesidir"}. Yüzölçümü yaklaşık <b>${say(q[4])} km²</b>; ilin ${D.l.filter(y => y[4] > q[4]).length + 1}. büyük ilçesidir.</p>`); if (k) $("#hkutu").scrollIntoView({ block: "center", behavior: "smooth" }); };
  const dokun = e => { const q = e.target.closest?.("[data-p]"); if (q) sec(+q.dataset.p); }; K.svg.onclick = dokun;
  app.querySelectorAll("[data-ij]").forEach(b => b.onclick = () => sec(+b.dataset.ij, 1));
  $("#hbul").onclick = () => { K.svg.classList.add("gizle"); bulmaca(K, D.l.map((q, j) => [q[0], t => t.dataset?.p === String(j), q[2], q[3], j]), x.ad + " ilçeleri", () => { K.svg.classList.remove("gizle"); K.svg.onclick = dokun; }); };
  if (secIlce) { const j = D.l.findIndex(q => q[0] === secIlce); secIlce = ""; if (j >= 0) sec(j); }
}
const kapi = App.kapi;
App.kapi = h => { if (kapi(h)) return true; if (!App.uye && App.parca?.SB) return false; const m = h.match(/^il-(\d\d)$/); if (m && +m[1] > 0 && +m[1] < 82) { ilS(m[1]); return true; } const t = h.match(/^harita-(\w+)$/); if (t && Object.hasOwn(TUR, t[1])) { buyuk(t[1]); return true; } return false; };
App.sayfa.iller = iller;
(App.konumEk ||= []).push(h => h === "iller" ? { yol: [["harita", "Haritalar"]], ad: "İller ve ilçeler" } : /^il-/.test(h) ? { yol: [["harita", "Haritalar"], ["iller", "İller"]], ad: app.querySelector("h1")?.textContent } : TUR[h.slice(7)] && h.startsWith("harita-") ? { yol: [["harita", "Haritalar"]], ad: TUR[h.slice(7)][0] } : null);
App.harita2 = { TUR };
}
