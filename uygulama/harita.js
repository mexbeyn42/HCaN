// Haritalar: Türkiye (bölge, iklim, bitki örtüsü), komşularımız ve dünya. Veri yalnızca bu sayfa açılınca yüklenir.
{
const { $, app, esc } = App;
let veri = null, sekme = "", katman = "bolge", buyuk = 1;
const yukle = () => veri || (veri = new Promise((tamam, hata) => { const s = document.createElement("script"); s.src = "harita-veri.js"; s.onload = () => tamam(HARITA); s.onerror = () => { veri = null; s.remove(); hata(); }; document.head.append(s); }));
const ters = o => Object.fromEntries(Object.entries(o).flatMap(([k, l]) => l.split(" ").map(x => [x, k])));

// ---- Türkiye
const BOLGE = {
  marmara: ["Marmara", "#7b6fb0", "Nüfusu ve sanayisi en yoğun bölge. İstanbul ve Çanakkale boğazları buradadır.", "Ayçiçeği, zeytin; sanayi ve ticaret."],
  ege: ["Ege", "#3f93a8", "Dağlar kıyıya dik uzanır; kıyıları girintili çıkıntılıdır. Büyük Menderes ve Gediz ovaları verimlidir.", "Zeytin, incir, üzüm, pamuk; turizm."],
  akdeniz: ["Akdeniz", "#c4783f", "Toros Dağları kıyıya koşut uzanır. Çukurova büyük bir tarım ovasıdır.", "Turunçgiller, muz, pamuk, sebze; seracılık ve turizm."],
  ic: ["İç Anadolu", "#b39a3f", "Geniş düzlükleri vardır. Tuz Gölü ve Kızılırmak buradadır; başkent Ankara da bu bölgededir.", "Buğday, arpa, şeker pancarı; küçükbaş hayvancılık."],
  karadeniz: ["Karadeniz", "#3f8a5c", "Kuzey Anadolu Dağları kıyıya koşuttur. En çok yağış alan bölgedir.", "Çay, fındık, mısır; ormancılık, balıkçılık, kömür."],
  dogu: ["Doğu Anadolu", "#6f7fa0", "En yüksek ve en geniş bölgedir. Ağrı Dağı ve Van Gölü buradadır.", "Büyükbaş hayvancılık, arıcılık, kayısı."],
  guneydogu: ["Güneydoğu Anadolu", "#b0605f", "Fırat ve Dicle ırmakları geçer. GAP sulama projesi tarımı geliştirmiştir.", "Antep fıstığı, mercimek, pamuk; petrol."]
};
const ILBOLGE = ters({ marmara: "34 59 39 22 17 10 16 77 41 54 11", ege: "35 45 9 20 48 64 43 3", akdeniz: "7 32 15 33 1 80 31 46", ic: "6 42 26 18 71 40 50 51 68 38 66 58 70", karadeniz: "67 74 78 37 57 55 19 5 60 52 28 61 53 8 29 69 14 81", dogu: "25 24 4 36 75 76 44 23 12 62 49 13 65 30", guneydogu: "27 79 2 63 21 47 72 56 73" });
const IKLIM = {
  akdeniz: ["Akdeniz iklimi", "#c4783f", "Yazlar sıcak ve kurak, kışlar ılık ve yağışlıdır."],
  karadeniz: ["Karadeniz iklimi", "#3f8a5c", "Her mevsim yağışlıdır; yazlar serin, kışlar ılıktır."],
  karasal: ["Karasal iklim", "#b39a3f", "Yazlar sıcak ve kurak, kışlar soğuk ve karlıdır. Gece gündüz sıcaklık farkı büyüktür."],
  gecis: ["Marmara (geçiş) iklimi", "#7b6fb0", "Akdeniz, Karadeniz ve karasal iklimin özellikleri birlikte görülür."]
};
const ILIKLIM = ters({ akdeniz: "7 33 1 80 31 46 35 45 9 48 20", karadeniz: "67 74 57 55 52 28 61 53 8 37 81 14 78", gecis: "34 59 39 22 17 10 16 77 41 54 11" });
const BITKI = {
  maki: ["Maki", "#8d8a3c", "Kuraklığa dayanıklı, yaprak dökmeyen bodur ağaç ve çalılardır: zeytin, defne, mersin."],
  orman: ["Orman", "#2f7a4f", "Yağışın bol olduğu yerlerde gür ormanlar yetişir: kayın, gürgen, çam, ladin."],
  bozkir: ["Bozkır (step)", "#bfa65a", "İlkbaharda yeşeren, yazın sararan kısa otlardır. Yağışın az olduğu yerlerde görülür."],
  cayir: ["Dağ çayırı", "#5f9a8c", "Yüksek ve yazı yağışlı yerlerde uzun boylu, sürekli yeşil otlardır. Hayvancılığa elverişlidir."]
};
const ILBITKI = ters({ maki: "7 33 1 80 31 46 35 45 9 48 20 17 10 16 77 34", orman: "67 74 57 55 52 28 61 53 8 37 81 14 78 41 54 39 11", cayir: "25 36 75 4" });
const KATMAN = { bolge: ["Bölgeler", BOLGE, p => ILBOLGE[p]], iklim: ["İklim", IKLIM, p => ILIKLIM[p] || "karasal"], bitki: ["Bitki örtüsü", BITKI, p => ILBITKI[p] || "bozkir"] };

// ---- Komşular
const KOMSU = {
  Greece: ["Yunanistan", "Atina", "batıda", "#7b6fb0"], Bulgaria: ["Bulgaristan", "Sofya", "kuzeybatıda", "#3f8a5c"], Georgia: ["Gürcistan", "Tiflis", "kuzeydoğuda", "#3f93a8"],
  Armenia: ["Ermenistan", "Erivan", "doğuda", "#c4783f"], Azerbaijan: ["Azerbaycan", "Bakü", "doğuda; sınırımız Nahçıvan iledir", "#b39a3f"], Iran: ["İran", "Tahran", "doğuda", "#6f7fa0"],
  Iraq: ["Irak", "Bağdat", "güneydoğuda", "#b0605f"], Syria: ["Suriye", "Şam", "güneyde; en uzun kara sınırımız bu ülkeyledir", "#8d8a3c"]
};
const DIGER = { "N. Cyprus": "KKTC", Cyprus: "Güney Kıbrıs", Russia: "Rusya", Ukraine: "Ukrayna", Romania: "Romanya", Serbia: "Sırbistan", Italy: "İtalya", Egypt: "Mısır", Libya: "Libya", Israel: "İsrail", Palestine: "Filistin", Lebanon: "Lübnan", Jordan: "Ürdün", "Saudi Arabia": "Suudi Arabistan", Kuwait: "Kuveyt", Kazakhstan: "Kazakistan", Turkmenistan: "Türkmenistan", Macedonia: "Kuzey Makedonya", Albania: "Arnavutluk", Montenegro: "Karadağ", Kosovo: "Kosova", "Bosnia and Herz.": "Bosna Hersek", Croatia: "Hırvatistan", Hungary: "Macaristan", Moldova: "Moldova" };

// ---- Dünya
const KITA = {
  asya: ["Asya", "#c4783f", "En büyük ve en kalabalık kıtadır. Dünyanın en yüksek dağı Everest buradadır."],
  avrupa: ["Avrupa", "#7b6fb0", "Asya ile bitişiktir. Türkiye'nin Trakya bölümü bu kıtadadır."],
  afrika: ["Afrika", "#b39a3f", "İkinci büyük kıtadır. Sahra Çölü ve Nil Nehri buradadır."],
  kamerika: ["Kuzey Amerika", "#3f8a5c", "Kanada, ABD ve Meksika bu kıtadadır."],
  gamerika: ["Güney Amerika", "#3f93a8", "Amazon Ormanları ve And Dağları buradadır."],
  okyanusya: ["Okyanusya (Avustralya)", "#b0605f", "En küçük kıtadır. Kanguru ve koala burada yaşar."]
};
const ULKE = {
  asya: "Kazakhstan=Kazakistan|Uzbekistan=Özbekistan|Indonesia=Endonezya|Timor-Leste=Doğu Timor|Israel=İsrail|Lebanon=Lübnan|Palestine=Filistin|Jordan=Ürdün|United Arab Emirates=Birleşik Arap Emirlikleri|Qatar=Katar|Kuwait=Kuveyt|Iraq=Irak|Oman=Umman|Cambodia=Kamboçya|Thailand=Tayland|Laos=Laos|Myanmar=Myanmar|Vietnam=Vietnam|North Korea=Kuzey Kore|South Korea=Güney Kore|Mongolia=Moğolistan|India=Hindistan|Bangladesh=Bangladeş|Bhutan=Butan|Nepal=Nepal|Pakistan=Pakistan|Afghanistan=Afganistan|Tajikistan=Tacikistan|Kyrgyzstan=Kırgızistan|Turkmenistan=Türkmenistan|Iran=İran|Syria=Suriye|Armenia=Ermenistan|Sri Lanka=Sri Lanka|China=Çin|Taiwan=Tayvan|Azerbaijan=Azerbaycan|Georgia=Gürcistan|Philippines=Filipinler|Malaysia=Malezya|Brunei=Brunei|Japan=Japonya|Yemen=Yemen|Saudi Arabia=Suudi Arabistan|N. Cyprus=KKTC|Cyprus=Güney Kıbrıs|Turkey=Türkiye (Asya ve Avrupa)",
  avrupa: "Russia=Rusya (Avrupa ve Asya)|Norway=Norveç|France=Fransa|Sweden=İsveç|Belarus=Belarus|Ukraine=Ukrayna|Poland=Polonya|Austria=Avusturya|Hungary=Macaristan|Moldova=Moldova|Romania=Romanya|Lithuania=Litvanya|Latvia=Letonya|Estonia=Estonya|Germany=Almanya|Bulgaria=Bulgaristan|Greece=Yunanistan|Albania=Arnavutluk|Croatia=Hırvatistan|Switzerland=İsviçre|Luxembourg=Lüksemburg|Belgium=Belçika|Netherlands=Hollanda|Portugal=Portekiz|Spain=İspanya|Ireland=İrlanda|Italy=İtalya|Denmark=Danimarka|United Kingdom=Birleşik Krallık|Iceland=İzlanda|Slovenia=Slovenya|Finland=Finlandiya|Slovakia=Slovakya|Czechia=Çekya|Bosnia and Herz.=Bosna Hersek|Macedonia=Kuzey Makedonya|Serbia=Sırbistan|Montenegro=Karadağ|Kosovo=Kosova",
  afrika: "Tanzania=Tanzanya|W. Sahara=Batı Sahra|Dem. Rep. Congo=Demokratik Kongo|Somalia=Somali|Kenya=Kenya|Sudan=Sudan|Chad=Çad|South Africa=Güney Afrika|Lesotho=Lesotho|Zimbabwe=Zimbabve|Botswana=Botsvana|Namibia=Namibya|Senegal=Senegal|Mali=Mali|Mauritania=Moritanya|Benin=Benin|Niger=Nijer|Nigeria=Nijerya|Cameroon=Kamerun|Togo=Togo|Ghana=Gana|Côte d'Ivoire=Fildişi Sahili|Guinea=Gine|Guinea-Bissau=Gine-Bissau|Liberia=Liberya|Sierra Leone=Sierra Leone|Burkina Faso=Burkina Faso|Central African Rep.=Orta Afrika Cumhuriyeti|Congo=Kongo|Gabon=Gabon|Eq. Guinea=Ekvator Ginesi|Zambia=Zambiya|Malawi=Malavi|Mozambique=Mozambik|eSwatini=Esvatini|Angola=Angola|Burundi=Burundi|Madagascar=Madagaskar|Gambia=Gambiya|Tunisia=Tunus|Algeria=Cezayir|Morocco=Fas|Egypt=Mısır|Libya=Libya|Ethiopia=Etiyopya|Djibouti=Cibuti|Somaliland=Somaliland|Uganda=Uganda|Rwanda=Ruanda|Eritrea=Eritre|Fr. S. Antarctic Lands=Fransız Güney Toprakları|S. Sudan=Güney Sudan",
  kamerika: "Canada=Kanada|United States of America=Amerika Birleşik Devletleri|Haiti=Haiti|Dominican Rep.=Dominik Cumhuriyeti|Bahamas=Bahamalar|Greenland=Grönland|Mexico=Meksika|Panama=Panama|Costa Rica=Kosta Rika|Nicaragua=Nikaragua|Honduras=Honduras|El Salvador=El Salvador|Guatemala=Guatemala|Belize=Belize|Puerto Rico=Porto Riko|Jamaica=Jamaika|Cuba=Küba|Trinidad and Tobago=Trinidad ve Tobago",
  gamerika: "Argentina=Arjantin|Chile=Şili|Falkland Is.=Falkland Adaları|Uruguay=Uruguay|Brazil=Brezilya|Bolivia=Bolivya|Peru=Peru|Colombia=Kolombiya|Venezuela=Venezuela|Guyana=Guyana|Suriname=Surinam|Ecuador=Ekvador|Paraguay=Paraguay",
  okyanusya: "Fiji=Fiji|Papua New Guinea=Papua Yeni Gine|Vanuatu=Vanuatu|New Caledonia=Yeni Kaledonya|Solomon Is.=Solomon Adaları|New Zealand=Yeni Zelanda|Australia=Avustralya"
};
const UL = Object.fromEntries(Object.entries(ULKE).flatMap(([k, l]) => l.split("|").map(x => { const [en, ad] = x.split("="); return [en, [ad, k]]; })));

const yazi = (x, y, t, b = 18, sinif = "") => `<text x="${x}" y="${y}" font-size="${b}" class="${sinif}" text-anchor="middle">${t}</text>`;
function cizim(H) {
  if (sekme === "tr") {
    const [, T, hangi] = KATMAN[katman], [x, y, w, h] = H.tr.kutu;
    return [H.tr.kutu, Object.entries(H.tr.il).map(([p, [ad, d]]) => `<path d="${d}" fill="${T[hangi(p)][1]}" data-k="${p}" data-g="${hangi(p)}"><title>${ad}</title></path>`).join("") + yazi(x + w / 2, y + 16, "Karadeniz", 20, "su") + yazi(x + 40, y + h - 60, "Ege", 20, "su") + yazi(x + w * 0.36, y + h - 4, "Akdeniz", 20, "su")];
  }
  if (sekme === "komsu") {
    const K = 30 * Math.cos(38 * Math.PI / 180), n = (b, e) => [(b - 18) * K, (47 - e) * 30], e = (b, en, t, s, c) => yazi(...n(b, en), t, s, c);
    return [H.komsu.kutu, H.komsu.l.map(([ad, d]) => `<path d="${d}" fill="${ad === "Turkey" ? "#c0392b" : KOMSU[ad]?.[3] || "var(--kara)"}" data-k="${ad}"></path>`).join("") +
      e(34, 43.4, "KARADENİZ", 17, "su") + e(30, 33.8, "AKDENİZ", 17, "su") + e(24.9, 38, "Ege", 14, "su") + e(35, 39, "TÜRKİYE", 30, "ak") +
      [["Greece", 22.3, 39.8], ["Bulgaria", 25.3, 42.9], ["Georgia", 43.2, 42.5], ["Armenia", 44.6, 39.7], ["Azerbaijan", 48.2, 40.6], ["Iran", 50, 34.5], ["Iraq", 43.5, 33.3], ["Syria", 38.5, 35]].map(([k, b, en]) => e(b, en, KOMSU[k][0], 16, "ak")).join("")];
  }
  const n = (b, en) => [(b + 180) * 3, (84 - en) * 3], e = (b, en, t, s, c) => yazi(...n(b, en), t, s, c);
  return [H.dunya.kutu, H.dunya.l.map(([ad, d]) => `<path d="${d}" fill="${ad === "Turkey" ? "#c0392b" : KITA[UL[ad]?.[1]]?.[1] || "var(--kara)"}" data-k="${esc(ad)}"></path>`).join("") +
    e(-140, 0, "Büyük Okyanus", 15, "su") + e(-35, 25, "Atlas Okyanusu", 13, "su") + e(78, -25, "Hint Okyanusu", 14, "su") + e(0, 80, "Kuzey Buz Denizi", 12, "su")];
}
function anlat(H, k) {
  if (sekme === "tr") {
    const [ad] = H.tr.il[k], b = BOLGE[ILBOLGE[k]], i = IKLIM[ILIKLIM[k] || "karasal"], v = BITKI[ILBITKI[k] || "bozkir"];
    return `<h3>${ad} <small>(plaka ${String(k).padStart(2, "0")})</small></h3><p><b>Bölge:</b> ${b[0]}. ${b[2]}</p><p><b>Ekonomi:</b> ${b[3]}</p><p><b>İklim:</b> ${i[0]}. ${i[2]}</p><p><b>Bitki örtüsü:</b> ${v[0]}. ${v[2]}</p>`;
  }
  if (sekme === "komsu") {
    const x = KOMSU[k];
    if (k === "Turkey") return "<h3>Türkiye</h3><p>Başkenti Ankara. Üç yanı denizlerle çevrilidir; sekiz kara komşusu vardır.</p>";
    return x ? `<h3>${x[0]}</h3><p><b>Başkent:</b> ${x[1]}</p><p><b>Yeri:</b> Türkiye'ye göre ${x[2]}.</p><p>Kara komşumuzdur.</p>` : `<h3>${DIGER[k] || k}</h3><p>${k === "N. Cyprus" ? "Kuzey Kıbrıs Türk Cumhuriyeti, güneyimizdeki deniz komşumuzdur." : "Kara komşumuz değildir."}</p>`;
  }
  const u = UL[k], c = KITA[u?.[1]];
  return `<h3>${esc(u?.[0] || k)}</h3>${c ? `<p><b>Kıta:</b> ${c[0]}. ${c[2]}</p>` : ""}`;
}
// "Haritada bul" oyunu
function oyun(H) {
  const [ad, L] = sekme === "tr" ? [KATMAN[katman][0], Object.entries(KATMAN[katman][1]).map(([k, v]) => [v[0], x => KATMAN[katman][2](x) === k])]
    : sekme === "komsu" ? ["Komşular", Object.entries(KOMSU).map(([k, v]) => [v[0], x => x === k])] : ["Kıtalar", Object.entries(KITA).map(([k, v]) => [v[0], x => UL[x]?.[1] === k])];
  const S = L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); let i = 0, dogru = 0, hata = 0;
  const sor = () => {
    const el = $("#oy"); if (!el) return;
    if (i === S.length) { App.test?.({ ad: "Haritada bul: " + ad, d: dogru, n: S.length }); el.innerHTML = `<p><b>Bitti! ${S.length} sorudan ${dogru} tanesini ilk seferde buldun.</b></p>`; $("#sv").onclick = tik(H); return; }
    el.innerHTML = `<p class="q">Haritada dokun: <b>${S[i][0]}</b></p><p class="fb" aria-live="polite"></p>`;
  };
  $("#sv").onclick = e => {
    const p = e.target.closest("[data-k]"); if (!p || i >= S.length) return;
    const f = $("#oy .fb");
    if (S[i][1](p.dataset.k)) { if (!hata) dogru++; App.cevap?.(); const m = S[i][0] + " doğru!"; i++; hata = 0; sor(); const g = $("#oy .fb"); if (g) { g.className = "fb g"; g.textContent = m; } }
    else { hata++; f.className = "fb b"; f.textContent = "Orası değil, yeniden dene."; }
  };
  sor();
}
const tik = H => e => {
  const p = e.target.closest("[data-k]"); if (!p) return;
  $("#sv .sec2")?.classList.remove("sec2"); p.classList.add("sec2");
  $("#bilgi").innerHTML = anlat(H, p.dataset.k); $("#bilgi").hidden = false;
};
// ---- Coğrafi harita (Google Haritalar gömülü görünümü; yalnızca bu bölüm açılınca yüklenir)
const COGRAFI = {
  dag: ["Dağlar", [["Ağrı Dağı", 39.702, 44.298, 9, "Türkiye'nin en yüksek dağıdır (5137 m). Sönmüş bir yanardağdır."], ["Süphan Dağı", 38.931, 42.832, 9, "Van Gölü'nün kuzeyinde bir yanardağdır (4058 m)."], ["Kaçkar Dağı", 40.838, 41.161, 9, "Doğu Karadeniz'in en yüksek dağıdır (3937 m)."], ["Erciyes Dağı", 38.532, 35.447, 9, "Kayseri'de sönmüş bir yanardağdır (3917 m)."], ["Hasan Dağı", 38.127, 34.167, 9, "Aksaray yakınında bir yanardağdır (3268 m)."], ["Uludağ", 40.071, 29.222, 10, "Bursa'da kış sporlarıyla tanınır (2543 m)."], ["Toros Dağları", 37.0, 33.5, 7, "Akdeniz kıyısı boyunca uzanır."], ["Kuzey Anadolu Dağları", 40.9, 36.0, 7, "Karadeniz kıyısına koşut uzanır."]]],
  gol: ["Göller", [["Van Gölü", 38.65, 42.95, 8, "Türkiye'nin en büyük gölüdür; suyu sodalıdır."], ["Tuz Gölü", 38.75, 33.38, 8, "İkinci büyük göldür; tuz buradan elde edilir."], ["Beyşehir Gölü", 37.78, 31.52, 9, "En büyük tatlı su göllerinden biridir."], ["Eğirdir Gölü", 38.02, 30.88, 9, "Isparta'da bir tatlı su gölüdür."], ["İznik Gölü", 40.43, 29.53, 10, "Bursa'dadır."], ["Sapanca Gölü", 40.71, 30.26, 11, "Sakarya'dadır."], ["Atatürk Barajı", 37.48, 38.32, 9, "Fırat üzerindeki en büyük baraj gölümüzdür."]]],
  su: ["Akarsular", [["Kızılırmak", 40.1, 34.0, 7, "Sınırlarımız içinde doğup dökülen en uzun ırmağımızdır; Karadeniz'e dökülür."], ["Fırat", 38.0, 38.7, 7, "Doğu Anadolu'da doğar, Suriye'ye geçer."], ["Dicle", 37.8, 40.8, 7, "Güneydoğu'dan Irak'a geçer."], ["Sakarya", 40.4, 30.5, 8, "Karadeniz'e dökülür."], ["Yeşilırmak", 40.7, 36.4, 8, "Karadeniz'e dökülür."], ["Büyük Menderes", 37.8, 28.0, 8, "Ege Denizi'ne dökülür; kıvrımlarıyla ünlüdür."], ["Seyhan", 37.2, 35.3, 8, "Akdeniz'e dökülür; Çukurova'yı sular."], ["Meriç", 41.3, 26.5, 9, "Yunanistan sınırımızı çizer."]]],
  ova: ["Ovalar ve platolar", [["Çukurova", 36.95, 35.3, 9, "Seyhan ve Ceyhan'ın oluşturduğu delta ovasıdır."], ["Konya Ovası", 37.9, 32.8, 9, "Geniş bir tahıl ambarıdır."], ["Bafra Ovası", 41.6, 35.95, 10, "Kızılırmak'ın deltasıdır."], ["Çarşamba Ovası", 41.24, 36.68, 10, "Yeşilırmak'ın deltasıdır."], ["Harran Ovası", 36.95, 39.0, 9, "GAP ile sulanan verimli bir ovadır."], ["Gediz Ovası", 38.6, 27.6, 10, "Üzümüyle tanınır."], ["Taşeli Platosu", 36.6, 33.0, 8, "Toroslarda kireçli, yüksek bir düzlüktür."], ["Erzurum-Kars Platosu", 40.4, 42.6, 8, "Büyükbaş hayvancılık yapılır."]]]
};
let yer = 0, gorunum = "k";
const GIRIS = [["dag", "Dağlar", "Google uydu haritası", "dag", "#7a4a26"], ["gol", "Göller", "Göl ve barajlar", "gol", "#1f5f99"], ["su", "Akarsular", "Irmaklarımız", "akarsu", "#1d7482"], ["ova", "Ovalar ve platolar", "Düzlükler", "ova", "#6d6a1f"], ["komsu", "Komşularımız", "Sekiz kara komşusu", "bayrak", "#8b2f3f"], ["dunya", "Dünya", "Kıtalar ve ülkeler", "sosyal", "#5b4b9a"]];
const ust = () => { const g = GIRIS.find(g => g[0] === sekme); return App.band(g[4], `<button type="button" id="hg">‹ Haritalar</button>`, `${simge(g[3])}<span>${g[1]}</span>`, ""); };
const geri = () => { $("#hg").onclick = () => { sekme = ""; harita(); }; };
function giris2() {
  const karo = (k, ad, alt, sg, renk, i, bag) => `<${bag ? `a href="#${bag}"` : `button type="button" data-h="${k}"`} class="karo" style="--c:${renk};--i:${i}">${simge(sg)}<b>${ad}</b><small>${alt}</small></${bag ? "a" : "button"}>`;
  const T = Object.entries(App.harita2.TUR);
  app.innerHTML = App.band("#1f6f5c", "", `${simge("harita")}<span>Haritalar</span>`, "") + `<div class="w"><h2>Türkiye haritaları</h2><div class="karolar uc">${T.map(([k, [ad, alt, renk, sg]], i) => karo(k, ad, alt, sg, renk, i, "harita-" + k)).join("")}${karo("", "İller ve ilçeler", "81 il, 973 ilçe", "pusula", "#a36a00", 3, "iller")}</div><h2>Yer şekilleri</h2><div class="karolar uc">${GIRIS.slice(0, 4).map((g, i) => karo(...g, i)).join("")}</div><h2>Dünya</h2><div class="karolar uc">${GIRIS.slice(4).map((g, i) => karo(...g, i)).join("")}</div></div>`;
  app.querySelectorAll("[data-h]").forEach(b => b.onclick = () => { sekme = b.dataset.h; yer = 0; buyuk = sekme === "dunya" && innerWidth < 700 ? 2 : 1; harita(); scrollTo(0, 0); });
}
function cografi() {
  const [, L] = COGRAFI[sekme], [isim, en, boy, z, not] = L[yer];
  const adres = `https://maps.google.com/maps?q=${en},${boy}&t=${gorunum}&z=${z}&hl=tr&output=embed`;
  app.innerHTML = ust() + `<div class="w"><div class="arac"><div class="serit" id="yerler">${L.map((x, i) => `<button data-y="${i}" aria-pressed="${i === yer}">${x[0]}</button>`).join("")}</div>
    <div class="alt"><span class="ikili"><button data-gr="k" aria-pressed="${gorunum === "k"}">Uydu</button><button data-gr="m" aria-pressed="${gorunum === "m"}">Yol</button></span></div></div>
    ${navigator.onLine ? `<iframe class="gh" src="${adres}" title="${isim}, Google Haritalar" loading="lazy" referrerpolicy="no-referrer-when-downgrade" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" allowfullscreen></iframe>` : `<p class="tip">Coğrafi harita için internet gerekiyor.</p>`}
    <div class="kut"><h3 style="margin-top:0">${isim}</h3><p>${not}</p></div>
    <p class="not">Harita Google Haritalar'dan gelir; bu bölümü açınca cihazın Google'a bağlanır. Haritada iki parmakla yakınlaşabilirsin.</p></div>`;
  geri();
  app.querySelectorAll("[data-y]").forEach(b => b.onclick = () => { yer = +b.dataset.y; cografi(); });
  app.querySelectorAll("[data-gr]").forEach(b => b.onclick = () => { gorunum = b.dataset.gr; cografi(); });
  const se = $("#yerler"), sc = se.querySelector("[aria-pressed=true]"); se.scrollLeft = sc.offsetLeft - se.offsetLeft - (se.clientWidth - sc.offsetWidth) / 2;
}

async function harita() {
  if (!sekme) return giris2();
  if (COGRAFI[sekme]) return cografi();
  const adres = location.hash;
  const dugme = (l, secili, ad) => l.map(([k, a]) => `<button data-${ad}="${k}" aria-pressed="${k === secili}">${a}</button>`).join("");
  app.innerHTML = ust() + `<div class="w"><div class="arac">${sekme === "tr" ? `<div class="serit">${dugme(Object.entries(KATMAN).map(([k, v]) => [k, v[0]]), katman, "kt")}</div>` : ""}
    <div class="alt"><span class="ikili"><button id="kc" aria-label="Haritayı küçült">−</button><button id="yk" aria-label="Haritayı büyüt">+</button></span><button class="pri" id="bul2">Haritada bul oyunu</button></div></div>
    <div id="oy"></div><div class="hr"><p>Harita yükleniyor...</p></div><div id="bilgi" class="kut" hidden></div><div id="ac"></div></div>`;
  geri();
  app.querySelectorAll("[data-kt]").forEach(b => b.onclick = () => { katman = b.dataset.kt; harita(); });
  let H; try { H = await yukle(); } catch { const h = app.querySelector(".hr"); if (h) h.innerHTML = "<p>Harita yüklenemedi. İnternete bağlanıp yeniden dene.</p>"; return; }
  if (location.hash !== adres || !app.querySelector(".hr")) return;
  const [kutu, ic] = cizim(H);
  app.querySelector(".hr").innerHTML = `<svg id="sv" viewBox="${kutu.join(" ")}" style="width:${buyuk * 100}%" role="img" aria-label="${sekme === "tr" ? "Türkiye haritası" : sekme === "komsu" ? "Türkiye ve komşuları haritası" : "Dünya haritası"}">${ic}</svg>`;
  $("#sv").onclick = tik(H);
  // Büyütülmüş dünya haritası Türkiye ortada olacak biçimde açılır.
  if (sekme === "dunya") { const h = app.querySelector(".hr"); h.scrollLeft = h.scrollWidth * (215 / 360) - h.clientWidth / 2; }
  const olcek = k => { buyuk = Math.min(4, Math.max(1, buyuk + k)); $("#sv").style.width = buyuk * 100 + "%"; };
  $("#yk").onclick = () => olcek(0.5); $("#kc").onclick = () => olcek(-0.5);
  $("#bul2").onclick = () => { $("#bilgi").hidden = true; oyun(H); };
  const T = sekme === "tr" ? KATMAN[katman][1] : sekme === "dunya" ? KITA : null;
  $("#ac").innerHTML = (T ? `<div class="list">${Object.values(T).map(v => `<div class="cl" style="margin-top:8px"><span class="renk" style="background:${v[1]}"></span> <b>${v[0]}</b><br>${v[2]}</div>`).join("")}</div>` : `<ul class="les">${Object.values(KOMSU).map(x => `<li><b>${x[0]}</b> (başkent ${x[1]}): ${x[2]}.</li>`).join("")}</ul>`)
    + `<p class="not">Harita üzerinde bir yere dokun, bilgisi açılsın. İklim ve bitki örtüsü il il, genel hatlarıyla gösterilir.</p>`;
}
Object.assign(App.sayfa, { harita });
App.haritaVeri = { yukle, BOLGE, ILBOLGE, IKLIM, ILIKLIM, BITKI, ILBITKI, KOMSU, KITA, UL }; // oyun.js kullanır
}
