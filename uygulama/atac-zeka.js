// Ataç'ın aklı: ne söylediğini hatırlar, aynı şeyi yinelemez, keyfi iner çıkar, yazıya cevap verir; bilmece, soru, hikâye ve şiir üretir.
// Dışarıdaki bir yapay zekâ servisine bağlı değildir. Bilgi soruları Sor Bilgin'e (yardimci.js) gider. Hafıza yalnız bu cihazda durur.
{
const { ayar, esc } = App, sec = l => l[Math.floor(Math.random() * l.length)], kar = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const sade = s => String(s).toLocaleLowerCase("tr").replace(/<[^>]*>/g, "").replace(/[âîû]/g, c => ({ "â": "a", "î": "i", "û": "u" })[c]).replace(/[!?.,;:"“”…]+/g, " ").replace(/\s+/g, " ").trim();
const adi = () => App.uye ? esc(App.kisi?.kisa(App.uye.id, App.uye.ad) || "") : "";

// ---- Hafıza: d söylenenler, k türlerin son zamanı, keyf 0-100, t kişinin söyledikleri, son en son görüşme
let B, kim; const yer = () => "bilgin-atac-b-" + (App.uye?.id || "x");
function b() { if (kim !== yer()) { kim = yer(); try { B = JSON.parse(ayar.get(kim)); } catch {} B = { d: {}, k: {}, keyf: 65, t: {}, son: 0, seri: 0, ...B }; } return B; }
let bekleyenYazi; const kaydet = () => { clearTimeout(bekleyenYazi); const k = kim, v = B; bekleyenYazi = setTimeout(() => { const l = Object.entries(v.d); if (l.length > 400) v.d = Object.fromEntries(l.sort((x, y) => y[1] - x[1]).slice(0, 300)); ayar.set(k, JSON.stringify(v)); }, 400); };
const iz = s => { let h = 7; const a = sade(adi()); for (const c of sade(s).replace(a && new RegExp("\\b" + a.replace(/[^\p{L}\d ]/gu, "") + "\\b", "g") || /$^/, "").replace(/\s+/g, "")) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36); };
/** Bu söz son günlerde söylendi mi? Söylenen söz 5 gün yeniden gelmez. */
const taze = s => Date.now() - (b().d[iz(s)] || 0) > 5 * 864e5, soylendi = s => { b().d[iz(s)] = Date.now(); kaydet(); };
// Keyif zamanla ortaya (65) döner.
let keyfZ = Date.now(); const keyf = (n = 0) => { const v = b(), sa = (Date.now() - keyfZ) / 6e4; keyfZ = Date.now(); v.keyf += (65 - v.keyf) * Math.min(1, sa / 40); v.keyf = Math.max(5, Math.min(100, v.keyf + n)); if (n) kaydet(); return v.keyf; };
const hal = () => { const k = keyf(), s = new Date().getHours(); return (s >= 22 || s < 6) && k < 80 ? "uykulu" : k >= 82 ? "coskulu" : k >= 50 ? "neseli" : k >= 32 ? "sakin" : "uzgun"; };
const YUZ = { coskulu: "gulen", neseli: "", sakin: "", uzgun: "uzgun", uykulu: "uyku" };

// ---- Sırayla değil, düşünerek seçer: son konuştuğu üç türe dönmez, türün bekleme süresine ve söylenmişliğe bakar.
let sonTur = [];
function sozSec(turler) {
  const s = Date.now(), v = b(); let aday = turler.filter(t => s - (v.k[t.ad] || 0) > (t.dk || 0) * 6e4 && !sonTur.slice(t.sik ? -1 : -3).includes(t.ad));
  while (aday.length) {
    let r = Math.random() * aday.reduce((n, t) => n + t.p, 0), t = aday.find(t => (r -= t.p) < 0) || aday[0]; aday = aday.filter(x => x !== t);
    for (let i = 0; i < 8; i++) { let x; try { x = t.al(); } catch { break; } if (!x) break; if (x.hep || taze(x.s)) { v.k[t.ad] = s; sonTur = [...sonTur, t.ad].slice(-3); soylendi(x.s); return x; } }
  }
  sonTur = []; return null;
}

// ---- Soru üretme. Sözcükler uygulamanın sözlüğünden, ders soruları soru bankasından gelir; sayılar her seferinde yeniden üretilir.
const OVGU = ["Doğru!", "Bildin!", "Aynen öyle!", "Harikasın!", "Şıp diye bildin!", "Tam isabet!", "Vay, bravo!"], OLSUN = ["Az kaldı!", "Olsun, denedin ya.", "Bu biraz zordu.", "Yaklaştın!", "Ben de ilk seferde bilememiştim."];
let seri = 0;
function soruYap(s, d, y, acik, bir) {
  return { s, h: "dusun", tur: "soru", d: kar([d, ...kar([...new Set(y)].filter(x => x !== d)).slice(0, 2)]).map(o => [esc(o), () => {
    const ok = o === d; seri = ok ? seri + 1 : 0; keyf(ok ? 5 : 1); if (ok && seri > (b().seri || 0)) { b().seri = seri; kaydet(); }
    return { s: ok ? `${sec(OVGU)}${seri > 2 ? ` Üst üste <b>${seri}</b> doğru!` : ""}${acik ? " " + acik : ""}` : `${sec(OLSUN)} Doğrusu: <b>${esc(d)}</b>.${acik ? " " + acik : ""}`, r: ok ? (seri > 4 ? "ask" : "gulen") : "", h: ok ? "zipla" : "selam", d: [["Bir tane daha", bir], ["Yeter", () => ({ s: sec(["Tamam, güzel oynadık!", "Peki! Canın isteyince yine sorarım.", "Anlaştık. Beynin ısındı ama!"]), r: "gulen" })]] }; }]) };
}
const KUCUK = { ...SOZLUK }; // büyük sözlük sonradan eklenir, sorular çocuk düzeyindeki küçük sözlükten seçilir
const sozler = t => { try { return KUCUK[t].trim().split("\n").map(l => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1)]; }); } catch { return []; } };
const sozSoru = (t, soru, enUzun = 70) => { const f = () => { const L = sozler(t).filter(x => x[1].length <= enUzun), [k, v] = sec(L); return soruYap(soru(esc(k)), v, kar(L).slice(0, 6).map(x => x[1]), "", f); }; return f; };
const ingilizce = sozSoru("ingilizce", k => sec([`İngilizce <b>${k}</b> ne demek?`, `<b>${k}</b> sözcüğünün Türkçesi hangisi?`])), deyim = sozSoru("deyim", k => `“<b>${k}</b>” ne anlama gelir?`, 45), esanlam = sozSoru("esanlam", k => `<b>${k}</b> sözcüğünün eş anlamlısı hangisi?`), zit = sozSoru("zit", k => `<b>${k}</b> sözcüğünün zıt anlamlısı hangisi?`);
const ar = (a, z) => a + Math.floor(Math.random() * (z - a + 1));
function islem() {
  const t = ar(0, 5); let s, d;
  if (t === 0) { const a = ar(3, 9), c = ar(4, 12); s = `${a} × ${c}`; d = a * c; } else if (t === 1) { const a = ar(3, 9), c = ar(3, 12); s = `${a * c} ÷ ${a}`; d = c; } else if (t === 2) { const a = ar(25, 180), c = ar(15, 120); s = `${a} + ${c}`; d = a + c; } else if (t === 3) { const a = ar(60, 200), c = ar(12, 58); s = `${a} − ${c}`; d = a - c; }
  else if (t === 4) { const n = ar(3, 9), c = ar(4, 9), da = sec(["kutuda", "torbada", "rafta"]), e = sec(["kalem", "bilye", "kitap", "elma"]); return soruYap(`Bir ${da} <b>${c}</b> ${e} var. <b>${n}</b> ${da} kaç ${e} olur?`, String(n * c), [n * c + n, n + c, n * c - c].map(String), `${n} × ${c} = ${n * c}`, islem); }
  else { const a = ar(2, 9), k = ar(2, 6); return soruYap(`Sıradaki sayı kaç? <b>${[0, 1, 2, 3].map(i => a + i * k).join(", ")}, ?</b>`, String(a + 4 * k), [a + 4 * k + 1, a + 5 * k, a + 4 * k - 1].map(String), `Hep ${k} ekleniyor.`, islem); }
  return soruYap(sec([`Hızlı soru: <b>${s}</b> kaç eder?`, `Kafadan hesapla: <b>${s}</b>`, `Bakalım hızlı mısın: <b>${s}</b> = ?`]), String(d), [d + 1, d - 1, d + 10, d + 2].filter(x => x > 0).map(String), "", islem);
}
function banka() { const L = Object.values(App.SORU).filter(q => !q.q.includes("[[") && q.q.length < 110 && q.o.every(o => o.length < 34 && !o.includes("[["))), q = sec(L); if (!q) return null; const x = soruYap(`<b>${esc(KONU[q.t].ders.ad)}:</b> ${App.met(q.q)}`, q.o[0], q.o.slice(1), q.y && q.y.length < 130 ? esc(q.y) : "", banka); return x; }
const BILMECE = `Ben giderim o gider, arkamda iz eder.|Gölge|Baston,Tren
Dağdan gelir taştan gelir, bir kükremiş aslan gelir.|Sel|Rüzgâr,Kamyon
Uzaktan baktım bir karataş, yanına vardım dört ayak bir baş.|Kaplumbağa|Kirpi,Masa
Çarşıdan aldım bir tane, eve geldim bin tane.|Nar|Yumurta,Karpuz
Altı mermer üstü mermer, içinde bir gelin oynar.|Dil|Saat,Kalp
Küçücük fıçıcık, içi dolu turşucuk.|Limon|Ceviz,Kiraz
Kat kat giyinir, yine de üşümez.|Lahana|Kitap,Yatak
Benim bir kuyum var, içinde iki türlü suyum var.|Yumurta|Çeşme,Bardak
Bir küçücük mil taşı, içinde beyler aşı; pişirirsen aş olur, pişirmezsen kuş olur.|Yumurta|Buğday,Mantı
Ağzı var dili yok, canı var kanı yok.|Balık|Çanta,Testi
Dışı var içi yok, tekmeyi yer suçu yok.|Top|Kapı,Davul
Kanadı var uçamaz, karada da kaçamaz.|Balık|Tavuk,Uçak
Yer altında sakallı dede.|Pırasa|Köstebek,Turp
Dört ayağı var, yürüyemez.|Masa|Kedi,Bebek
Yürür yürür iz etmez, suya düşse ıslanmaz.|Gölge|Ördek,Gemi
Her gün doğar, her gün batar; bizi ısıtır.|Güneş|Soba,Ay
Ne kadar alırsan o kadar büyür.|Çukur|Para,Balon
Dişi var, ısırmaz.|Tarak|Kedi,Testere balığı
Konuşur ağzı yok, dağ taş ona cevap verir.|Yankı|Radyo,Kuş
Sayfası var ağaç değil, konuşur insan değil.|Kitap|Telefon,Radyo
Kolu var bacağı yok, içi dolar boşalır.|Çaydanlık|Kazak,Koltuk
Ben dururum o gider, sormadan zamanı söyler.|Saat|Takvim,Otobüs
İki camlı pencere, bakıp durur her yere.|Gözlük|Araba,Dürbün
Bembeyaz tarla, kara tohum; elle ekilir, gözle biçilir.|Yazı|Kar,Pamuk
Gece gelir gündüz gider, gökyüzüne inci serper.|Yıldızlar|Yarasa,Kar
Beni bükerler, kâğıtları bana verirler. Kim olduğumu en iyi ben bilirim!|Ataç|Zımba,Cetvel`.split("\n").map(x => x.split("|"));
const bilmece = () => { const L = BILMECE.filter(x => taze(x[0])), [s, d, y] = sec(L.length ? L : BILMECE); return soruYap(`<b>Bil bakalım:</b> ${s}`, d, y.split(","), "", bilmece); };
const DB = `Mars|Kızıl Gezegen diye bilinir.|doğru
Yarasa|bir kuştur.|yanlış|Yarasa bir memelidir; yavrusunu sütle besler.
Örümcek|bir böcektir.|yanlış|Örümceğin sekiz bacağı vardır, böceklerin altı.
Güneş|bir yıldızdır.|doğru
Balina|bir balıktır.|yanlış|Balina bir memelidir, soluk almak için yüzeye çıkar.
Domates|bitki bilimine göre bir meyvedir.|doğru
Penguen|uçabilen bir kuştur.|yanlış|Penguen uçamaz ama çok iyi yüzer.
Ay|kendi ışığını üretir.|yanlış|Ay, Güneş'ten gelen ışığı yansıtır.
Türkiye|yedi coğrafi bölgeye ayrılır.|doğru
Bir yıl|52 haftadan biraz fazladır.|doğru
Kare|aynı zamanda bir dikdörtgendir.|doğru
Buz|suda batar.|yanlış|Buz sudan hafiftir, bu yüzden yüzer.
Kaplumbağa|bir sürüngendir.|doğru
Çeyrek saat|25 dakikadır.|yanlış|Çeyrek saat 15 dakikadır.
Bitkiler|kendi besinini üretir.|doğru
Ankara|deniz kıyısındadır.|yanlış|Ankara, İç Anadolu'dadır, denize kıyısı yoktur.
Mantarlar|bitkidir.|yanlış|Mantarlar ayrı bir canlı grubudur.
Ses|boşlukta yayılmaz.|doğru
Yetişkin insanın|32 dişi olabilir.|doğru
Marmara|bir iç denizdir.|doğru`.split("\n").map(x => x.split("|"));
const dogruMu = () => { const L = DB.filter(x => taze("Doğru mu, yanlış mı? " + x[0] + " " + x[1])), [a, c, d, e] = sec(L.length ? L : DB); const x = soruYap(`<b>Doğru mu, yanlış mı?</b> ${a} ${c}`, d === "doğru" ? "Doğru" : "Yanlış", ["Doğru", "Yanlış"], e || "", dogruMu); return x; };
const SORULAR = [ingilizce, deyim, esanlam, zit, islem, islem, banka, banka, bilmece, bilmece, dogruMu], soru = () => sec(SORULAR)();

// ---- Hikâye ve şiir: parçalar her seferinde başka birleşir.
const kahraman = [["küçük bir kirpi", "Kirpi"], ["meraklı bir sincap", "Sincap"], ["uykucu bir baykuş", "Baykuş"], ["ayağı çizmeli bir kedi", "Kedi"], ["konuşan bir silgi", "Silgi"], ["kanatları benekli bir kelebek", "Kelebek"], ["denizi hiç görmemiş bir kaplumbağa", "Kaplumbağa"], ["şarkı söyleyen bir robot", "Robot"], ["gözlüklü bir köstebek", "Köstebek"], ["cesur bir ataç", "Ataç"]];
const mekan = ["bir kitaplığın en üst rafında", "Kaz Dağları'nın eteğinde", "Van Gölü'nün kıyısında", "bir peribacasının içinde", "okulun arka bahçesinde", "Ay'ın karanlık tarafında", "karlı bir köyde", "lavanta kokulu bir tarlada", "eski bir saat kulesinde"];
const bulur = ["parlayan bir anahtar", "yarısı yırtık bir harita", "hiç durmadan gülen bir çiçek", "içi yıldız dolu bir kavanoz", "üzerinde “beni oku” yazan bir mektup", "sesini kaybetmiş bir zil", "bir damla mavi boya"];
const engel = ["Ama yol birden sisle kaplandı.", "Ama tam o sırada yağmur bastırdı.", "Ama önüne kocaman bir bilmece çıktı.", "Ama kapı yalnız doğru sözcükle açılıyordu.", "Ama karşı kıyıya geçecek köprü yıkılmıştı.", "Ama gece olmuş, her yer kararmıştı."];
const yardimci = ["Bir ateş böceği sürüsü ona yol gösterdi.", "Yaşlı bir çınar ona sabırlı olmayı öğretti.", "Hiç tanımadığı bir karınca elini uzattı.", "Aklına derste öğrendiği bir bilgi geldi.", "Korktuğunu arkadaşına söyledi; söyleyince korkusu küçüldü.", "Üç kez denedi, dördüncüde başardı."];
const son_ = ["O günden sonra {k} bulduğu her güzelliği arkadaşlarıyla paylaştı.", "{k} anladı ki en büyük hazine merak etmekti.", "Eve dönünce hepsini bir deftere yazdı. Belki o defter şimdi senin çantandadır!", "{k} gülümsedi: yalnız değildi, hiç olmamıştı.", "Gökyüzü o gece her zamankinden parlaktı."];
const hikaye = () => { const [a, k] = sec(kahraman); return { s: `Bir varmış bir yokmuş, ${sec(mekan)} ${a} yaşarmış. Bir gün ${sec(bulur)} bulmuş ve sahibini aramaya çıkmış. ${sec(engel)} ${sec(yardimci)} ${sec(son_).replace("{k}", k)}`, h: "oku", uzun: 1, d: [["Bir hikâye daha", hikaye], ["Çok güzeldi", () => { keyf(6); return { s: sec(["Beğenmene sevindim! Az önce uydurdum.", "Teşekkür ederim! Yazar olacağım galiba."]), r: "ask" }; }]] }; };
const MANI = [["Bahçede açtı gülüm", "Dereden akar suyum", "Kitaptır benim yolum", "Kalemim sağ kolum", "Okumak en güzel huyum"], ["Pencereden kar geliyor", "Uzaktan bir ses geliyor", "Kedim bana gülümsüyor", "Zil çaldı ders bitiyor", "İçimden şarkı geliyor"], ["Gökte yıldız parlıyor", "Annem çorba yapıyor", "Kuşlar şarkı söylüyor", "Rüzgâr kapı çalıyor", "Herkes seni soruyor"], ["Elma dalda kızardı", "Yaprak yere sarardı", "Yağmur bizi ıslattı", "Defterime not aldı", "Güneş yüzünü saldı"], ["Mavi deniz dalgalı", "Bizim köyün çınarı", "Saçlarım çok dalgalı", "Dağların başı dumanlı", "Yollar uzun ve kavisli"]];
const SERBEST = ["bir ataç gülümsedi", "aklıma sen geldin", "çay demlendi sessizce", "bir kedi esnedi", "defterler uykuya daldı", "bulutlar resim çizdi"];
const siir = () => { const l = kar(sec(MANI)), a = sec(SERBEST); return { s: `<i>${l[0]},<br>${l[1]}.<br>${a[0].toLocaleUpperCase("tr") + a.slice(1)},<br>${l[2]}!</i>`, h: "oku", d: [["Bir şiir daha", siir], ["Beğendim", () => { keyf(6); return { s: sec(["Yaşasın! Şair ataç!", "Bunu deftere yazayım!"]), r: "ask" }; }]] }; };
const TEKER = ["Şu köşe yaz köşesi, şu köşe kış köşesi, ortadaki su şişesi.", "Dal sarkar kartal kalkar, kartal kalkar dal sarkar.", "Bir berber bir berbere, gel beraber bir berber dükkânı açalım demiş.", "Al şu takatukaları takatukacıya götür.", "Kırk küp, kırkının da kulpu kırık küp.", "Bu yoğurdu sarımsaklasak da mı saklasak, sarımsaklamasak da mı saklasak?", "Üç tunç tas has hoşaf.", "Pireli peyniri perhizli pireler tepelerse, pireli peynirler de pır pır pervaz ederler."];
const teker = () => ({ s: `Hızlıca üç kez söyle: <b>${sec(TEKER)}</b>`, r: "gulen", d: [["Söyledim", () => { keyf(4); return { s: sec(["Dilin düğümlenmedi mi? Bravo!", "Ben denedim, belim büküldü!"]), r: "saskin" }; }], ["Bir tane daha", teker]] });

// ---- Tanıma: sorar, saklar, sonra ona göre konuşur.
const TANI = { renk: ["En sevdiğin renk hangisi?", { mavi: "Gökyüzü mavi görünür çünkü hava, mavi ışığı daha çok saçar.", kırmızı: "Kırmızı ışığın dalga boyu, gördüğümüz renkler içinde en uzunudur.", yeşil: "Yapraklar içindeki klorofil yüzünden yeşildir.", mor: "Eskiden mor boya çok pahalıydı; onu çoğunlukla krallar giyerdi." }], hayvan: ["En sevdiğin hayvan hangisi?", { kedi: "Kediler günün yarısından fazlasını uyuyarak geçirir.", köpek: "Köpeğin burun izi, insanın parmak izi gibi kendine özgüdür.", kuş: "Kuşların kemiklerinin çoğu içi boş olduğu için hafiftir.", at: "Atlar ayakta uyuyabilir." }], mevsim: ["En sevdiğin mevsim hangisi?", { ilkbahar: "İlkbahar 21 Mart'ta başlar; o gün gece ile gündüz neredeyse eşittir.", yaz: "Yazın gündüzler uzar çünkü ülkemiz Güneş ışınlarını daha dik alır.", sonbahar: "Sonbaharda yapraklar sararır çünkü yeşil klorofil azalır.", kış: "Hiçbir kar tanesinin bir başkasının tıpatıp aynısı olması beklenmez." }], hobi: ["Boş zamanında en çok ne yaparsın?", { "resim yapmak": "Ana renkler sarı, kırmızı ve mavidir; ötekiler onlardan karışır.", okumak: "Günde on dakika okursan yılda altmış saatten fazla okumuş olursun.", "spor yapmak": "Hareket edince beynine daha çok oksijen gider.", "oyun oynamak": "Satranç gibi oyunlar plan yapmayı öğretir." }] };
function tani() { const k = Object.keys(TANI).filter(k => !b().t[k]); if (!k.length) return null; const a = sec(k), [s, o] = TANI[a]; return { s, h: "dusun", d: Object.entries(o).map(([v, g]) => [v[0].toLocaleUpperCase("tr") + v.slice(1), () => { b().t[a] = v; keyf(3); kaydet(); return { s: `${sec(["Aklıma yazdım!", "Güzel seçim!", "Bunu unutmam!"])} ${g}`, r: "gulen" }; }]) }; }
function hatirla() { const l = Object.entries(b().t).filter(([k]) => TANI[k]); if (!l.length) return null; const [k, v] = sec(l), g = TANI[k][1][v]; return { s: sec({ renk: [`Senin rengin <b>${esc(v)}</b>, unutmadım.`, `<b>${esc(v)}</b> bir şey görünce aklıma sen geliyorsun.`], hayvan: [`Sen en çok <b>${esc(v)}</b> seviyordun, değil mi?`], mevsim: [`Senin mevsimin <b>${esc(v)}</b>.`], hobi: [`Bugün <b>${esc(v)}</b> için vakit bulabildin mi?`] }[k]) + (g && taze(g) ? (soylendi(g), " " + g) : ""), r: "gulen" }; }
/** Kişinin kendi çalışmasından çıkarılan söz. */
function durum() {
  const S = App.durumS?.(); if (!S || App.uye && App.uye.rol !== "ogrenci") return null; const y = Object.values(S.w).filter(x => x[1]).length, t = Object.values(S.t), bit = t.filter(x => x.b >= 80).length, n = Object.keys(KONU).length, L = [];
  if (y > 2) L.push({ s: `Yanlışlarım listende <b>${y}</b> soru bekliyor. Üç tanesini temizleyelim mi?`, h: "dusun", d: [["Temizleyelim", "#yanlislar"], ["Sonra", () => ({ s: "Olur. Kaçmıyorlar, ben gözcülük yaparım." })]] });
  if (y === 0 && t.length) L.push({ s: "Yanlış listen bomboş! Tertemiz.", r: "ask" });
  if (bit) L.push({ s: `Bugüne kadar <b>${bit}</b> konunun testinde %80'i geçtin. ${bit > 20 ? "Bu ciddi bir başarı!" : "Güzel gidiyorsun!"}`, r: "gulen" });
  if (t.length && t.length < n) L.push({ s: `${n} konudan <b>${t.length}</b> tanesine baktın. Bugün bir yenisini açalım mı?`, h: "oku", d: [["İlerlemem", "#ilerleme"]] });
  if (S.d?.length > 1) { const a = S.d.at(-1), c = S.d.at(-2), x = a.d / a.n, z = c.d / c.n; if (x > z) L.push({ s: "Son denemen bir öncekinden daha iyi. Emek boşa gitmiyor!", r: "gulen" }); }
  return L.length ? sec(L) : null;
}

// ---- Yazışma: önce tehlike süzgeci, sonra sohbet, en son bilgi (Sor Bilgin ve izin varsa Vikipedi).
let bekler = null, sonCevap = "";
const cesit = l => { const t = l.filter(x => x !== sonCevap); return sonCevap = sec(t.length ? t : l); };
const HALIM = { coskulu: ["Havalara uçuyorum! Belim bükük ama ruhum dümdüz.", "Bomba gibiyim! Bugün kâğıtlar bile gülümsüyor."], neseli: ["İyiyim, teşekkür ederim! Ya sen?", "Keyfim yerinde. Seninle yazışmak güzel.", "Çok iyiyim! Az önce iki sayfayı barıştırdım."], sakin: ["Sakinim. Biraz düşünceliyim.", "İdare ediyorum. Bir şaka olsa açılırım."], uzgun: ["Biraz durgunum. Ama yazman iyi geldi.", "Pek keyfim yoktu, sen gelince düzeldi."], uykulu: ["Uykum var ama senin için gözümü açtım.", "Esniyorum… Haaaf… Ama iyiyim."] };
// [desen, cevaplar ya da işlev, ruh hâli, keyif]
const NIYET = [
  [/(patron|müdürüm|şefim)/, ["Emret patron! Bugün ne yapıyoruz?", "Sen patronsun, ben ataç. Güzel ekibiz!", "Baş üstüne patron! Çayın şekerli mi olsun?", "Patron sensin tabii! Zam konusunu sonra konuşuruz."], "gulen", 4], [/(sarıl|kucakla)/, ["Kocaman sarıldım! Tel gibi ama sıcacık.", "Gel buraya! Ohh, dünyanın en iyi kucağı."], "ask", 5], [/(beni mutlu et|moral ver|motive|övgü|bana güzel)/, ["Sen vazgeçmeyen birisin. Bunu buraya kadar gelmenden anlıyorum!", "İyi kalpli olduğunu nereden mi biliyorum? Bir ataçla bile konuşuyorsun!", "Bugün bir adım attın ya, işte o adım çok değerli."], "gururlu", 5],
  [/(koş(u|alım| bandı)|koşar mısın)/, () => App.atacSahne("kosu"), "", 4], [/(basket|potaya|üçlük)/, () => App.atacSahne("basket"), "", 4], [/(futbol|top oyna|maç yap|gol at|penaltı)/, () => App.atacSahne("futbol"), "", 4], [/dondurma/, () => App.atacSahne("dondurma"), "", 4],
  [/(korsan|astronot|kahraman|dedektif|sihirbaz|profesör|itfaiyeci|şövalye|kaşif|kâşif|kedi ol|popçu|dansçı|usta ol|kılığına gir|karakter)/, m => App.atacKarakterAc(m), "", 5], [/(arkadaşların|kalem arkadaş|silgiyi çağır|kalemi çağır|cetveli çağır|uçlu|pıtır|santim nerede|yaprak nerede|notçuk)/, m => App.atacKarakterAc(m, 1), "", 5],
  [/(bu sayfa(da|yı|dan)|sayfadan sor|konudan sor|burada ne)/, () => App.sayfaSoz() || { s: "Bu sayfada anlatacak bir şey bulamadım. Bir konu ya da harita açarsan hemen okurum!" }, "", 4],
  [/(kıyafet|şapka|elbise|giyin|gözlük (değiş|tak)|üstünü değiş)/, () => App.atacKiyafet(), "", 3], [/kopya/, () => App.atacKopya(), "", 1], [/((seni|ataç|ataçı|ataci) .*kapat|benden kurtul|senden (sıkıldım|kurtul)|seni kapat|çok konuşuyorsun|gelme artık)/, () => App.atacKapatma(), "", -3],
  [/(tatil|plaj|deniz(e gid| kenar)|güneşlen)/, () => App.atacSahne("plaj"), "", 4], [/((yemek|pizza|köfte) (ye|ısmarla)|bana yemek)/, () => App.atacSahne("yemek"), "", 4], [/(bilardo)/, () => App.atacSahne("bilardo"), "", 4], [/(bowling|bovling|borlin)/, () => App.atacSahne("bowling"), "", 4], [/((kitap|roman) oku)/, () => App.atacSahne("kitap"), "", 4], [/(oyun oyna$|konsol)/, () => App.atacSahne("oyun"), "", 4], [/(resim (yap|çiz)|boya yap)/, () => App.atacSahne("resim"), "", 4], [/(spor yap|halter|egzersiz)/, () => App.atacSahne("spor"), "", 4], [/(kamp|çadır)/, () => App.atacSahne("kamp"), "", 4], [/(gitar|şarkı söyle|müzik (yap|çal)|çal bakalım)/, () => App.atacSahne("muzik"), "", 4], [/(balık (tut|av))/, () => App.atacSahne("balik"), "", 4],
  [/^(merhaba|selam|selamun ?aleyküm|slm|hey|alo|günaydın|tünaydın|iyi (günler|akşamlar))/, () => cesit([`Merhaba${adi() ? " " + adi() : ""}! Ne konuşalım?`, "Selam! Ben de seni bekliyordum.", "Merhaba! Bugün aklında ne var?", "Hoş geldin! Soru mu, sohbet mi?"]), "gulen", 3],
  [/(nasılsın|naber|ne haber|nasıl gidiyor|iyi misin|keyfin)/, () => { bekler = "hal"; return cesit(HALIM[hal()]); }, "hal", 2],
  [/(seni seviyorum|seni çok sev|en iyi arkadaş|çok tatlısın|harikasın|süpersin|akıllısın)/, ["Ben de seni seviyorum! Yanaklarım kızardı.", "Ay, eridim! Metal ataç erir mi? Eridim işte.", "Bunu çerçeveletip asacağım!"], "ask", 12],
  [/(seni sevmiyorum|aptal|salak|gerizekalı|çirkin|kötüsün|sus(sana)?$|git (başımdan|buradan))/, ["Bu beni biraz üzdü. Kızgınsan nedenini anlatabilirsin.", "Kırıldım ama küsmem. İstersen baştan başlayalım.", "Güzel sözler ikimize de iyi gelir."], "uzgun", -10],
  [/(özür dilerim|kusura bakma|pardon|affet)/, ["Affettim bile! Özür dilemek cesaret ister.", "Barıştık! Sıkıca sarıldım."], "ask", 10],
  [/(teşekkür|sağ ?ol|eyvallah|tşk)/, ["Ne demek!", "Rica ederim, işim bu!", "Senin için her zaman."], "gulen", 4],
  [/(görüşürüz|hoşça ?kal|bay bay|güle güle|kapatıyorum|gidiyorum)/, ["Görüşürüz! Ben buralardayım.", "Hoşça kal! Kâğıtlara iyi bakarım.", "Yine gel, anlatacaklarım var!"], "gulen", 1],
  [/(iyi geceler|uyuyacağım|yatıyorum)/, ["İyi geceler! Rüyanda dümdüz yollar gör.", "Tatlı rüyalar! Yarın kaldığımız yerden devam ederiz."], "uyku", 1],
  [/(adın ne|sen kimsin|kendini tanıt|ismin ne)/, ["Ben Ataç! Kâğıtları ve arkadaşları bir arada tutarım.", "Adım Ataç. Soyadım yok, ama kıvrımım var!"], "gulen", 1],
  [/(kaç yaşında|ne zaman doğdun|doğum günün)/, ["Bu uygulamada 2026'da doğdum. Ama ataç ailesi yüz yıldan eski!", "Ataç yaşıyla gencim, demir yaşıyla çok yaşlı."], "", 1],
  [/(yapay zek[aâ]|robot musun|gerçek misin|insan mısın|canlı mısın)/, ["İnsan değilim, büyük bir yapay zekâ da değilim. CaN'ın yazdığı, çizilmiş bir arkadaşım. Bilmediğim çok şey var, o yüzden önemli bilgileri kitabından da kontrol et.", "Ben bir programım. Söylediklerimin çoğunu CaN hazırladı, gerisini ders notlarından buluyorum."], "", 0],
  [/(kim yaptı|kim yazdı|yapımcın|sahibin|can kim|hcan kim)/, ["Beni ve bu uygulamayı CaN yaptı. Beğendin mi?", "CaN yaptı! Gece gündüz uğraştı."], "gulen", 3],
  [/(ne yapıyorsun|ne yaptın|neredesin|nerdesin)/, ["Seninle yazışıyorum, bir yandan da sayfaları tutuyorum.", "Ekranın köşesinde yoga yapıyorum: bükül, doğrul!", "Kelimeleri alfabetik sıraya diziyordum."], "", 1],
  [/(canım sıkıl|sıkıldım|çok sıkıcı)/, () => ({ s: cesit(["Sıkılmak, güzel fikirlerin kapısıdır. Hangisini yapalım?", "Hemen hallederiz! Seç bakalım:"]), h: "zipla", d: [["Bilmece", bilmece], ["Hikâye", hikaye], ["Soru yarışı", soru], ["Oyunlar", "#oyunlar"]] }), "", 1],
  [/(üzgünüm|mutsuzum|kötüyüm|ağlıyorum|moralim bozuk|canım sıkkın|kötü hissed)/, ["Üzüldüm. Bazen anlatmak hafifletir. Annene, babana ya da öğretmenine anlatmak ister misin? Ben de dinlerim.", "Yanındayım. Derin bir nefes al, dörde kadar say, yavaşça ver. Sonra güvendiğin bir büyüğüne anlat."], "uzgun", 0],
  [/(kızgınım|sinirliyim|çok kızdım)/, ["Kızmak normaldir. Ona kadar say, su iç, sonra ne olduğunu sakince anlat.", "Ben kızınca kıvrılırım, sonra yavaşça açılırım. Derin nefes iyi gelir."], "", 0],
  [/(mutluyum|çok iyiyim|süperim|sevindim|yaşasın)/, ["Yaşasın! Sevincin bana da geçti!", "Bu çok güzel bir haber! Ne oldu, anlatsana."], "gulen", 8],
  [/^(iyiyim|iyi|ben de iyiyim|fena değil|eh işte|şöyle böyle)/, ["Buna sevindim!", "Güzel! O zaman bir şeyler yapalım.", "İyi olmana sevindim. Bugün ne öğrendin?"], "gulen", 4],
  [/(yorgunum|yoruldum|uykum var)/, () => ({ s: cesit(["Yorulduysan mola ver. Dinlenmek de çalışmanın parçası.", "O zaman gözlerini bir dakika kapat. Ben nöbet tutarım."]), d: [["Çay ver", App.yetenek.cay], ["Mola hareketi", App.yetenek.mola]] }), "uyku", 0],
  [/(acıktım|karnım aç|yemek|ne yesem)/, ["Bir elma ya da birkaç ceviz iyi gelir. Ben yalnız kâğıt kırıntısı yerim!", "Beynin de yakıt ister. Kahvaltı yaptın mı?"], "", 1],
  [/(sınavım var|yarın sınav|yazılım var|sınavdan)/, () => ({ s: cesit(["Başaracaksın! Kısa bir tekrar yapalım mı?", "Heyecan normaldir. Önce zor konulara bak, erken yat."]), h: "oku", d: [["Soru sor", banka], ["Deneme çöz", "#deneme"]] }), "", 2],
  [/(doğum günüm)/, ["İyi ki doğdun! Pastadan bana da bir dilim ayır.", "Mutlu yıllar! Dileğini tuttun mu?"], "ask", 10],
  [/(şarkı söyle|müzik)/, ["La la laa… Tık tık tık! Ataç müziği bu kadar.", "Do re mi… fa’da belim büküldü!"], "gulen", 3],
  [/(dans et|zıpla|oyna$)/, ["Bak, dans ediyorum!", "Hop hop! Yoruldum ama değdi."], "gulen", 4, "zipla"], [/^(dön|takla at)/, ["Vızzz! Başım döndü."], "saskin", 2, "don"],
  [/^(ağla|üzül)$/, ["Hüüü… Rol yapıyordum! İnandın mı?"], "agla", 0], [/^(gül|gülümse)$/, ["Hihihi! Gülmek bulaşıcıdır."], "gulen", 4], [/^(uyu|yat)$/, ["Zzz… Zzz…"], "uyku", 0], [/^(şaşır)$/, ["Aaa! Ne oldu?"], "saskin", 1], [/(şemsiye)/, ["Açtım! Artık ıslanmam."], "", 2, "selam", "semsiye"], [/(kardan adam)/, ["Yaptım! Burnu havuçtan."], "", 4, "selam", "kar bere"],
  [/(fıkra|şaka|güldür|komik)/, () => App.atacSaka(), "", 3], [/(bilmece)/, bilmece, "", 2], [/(hik[aâ]ye|masal|öykü (anlat|yaz))/, hikaye, "", 2], [/(şiir|mani) ?(yaz|oku|söyle)?$/, siir, "", 2], [/(tekerleme)/, teker, "", 2], [/(doğru mu yanlış mı|doğru yanlış)/, dogruMu, "", 1],
  [/(soru sor|beni sına|yarış|quiz|oyun oynayalım)/, soru, "", 2], [/(sayı tut|tahmin oyunu|sayı tahmin)/, () => tutSayi(), "", 2], [/(başka|bir (tane )?daha|devam)$/, () => sonIs ? sonIs() : soru(), "", 1],
  [/(hava nasıl|hava durumu|yağmur yağacak|kar yağacak|kaç derece)/, () => App.atacHavaSor(), "", 0], [/(maç var|derbi|süper lig|deprem|gündem|bugün ne (var|oldu)|haberler)/, () => App.atacGundemSor(), "", 0],
  [/(ne çalışayım|ne çalışsam|hangi konu)/, () => App.atacCalis(), "", 1], [/^(yardım|ne yapabilirsin|neler yapabilirsin)/, () => ({ s: "Şunları yaparım: sorunu cevaplarım, işlem yaparım, sözcük anlamı bulurum; bilmece, hikâye, şiir, tekerleme, şaka ve soru yarışı bilirim. Çay koyarım, görev veririm, odak saati kurarım, taş kâğıt makas ve kelime oyunu oynarım. Başkentleri, gezegenleri, havayı, iftarı da sorabilirsin.", d: [["Soru yarışı", soru], ["Hikâye", hikaye], ["Bilmece", bilmece]] }), "", 0],
  [/(beni unut|hafızanı sil)/, () => { B = { d: {}, k: {}, keyf: 65, t: {}, son: Date.now(), seri: 0 }; kaydet(); return "Tamam, hakkında aklımda tuttuklarımı bu cihazdan sildim. Yeniden tanışalım mı?"; }, "saskin", 0],
  [/(en sevdiğin (renk|yemek|ders|hayvan|oyun|kitap))/, m => ({ renk: "Gümüş rengi! Bir de gökyüzü mavisi.", yemek: "Kâğıt helva! Adında kâğıt var ya.", ders: "Hepsi! Ama geometri başka: kıvrımlarım yüzünden.", hayvan: "Kirpi. O da benim gibi biraz metalik duruyor.", oyun: "Kelime Avı. Harfleri yan yana tutmayı severim.", kitap: "Çok sayfalı olanlar. Tutacak yer çok!" })[m.match(/renk|yemek|ders|hayvan|oyun|kitap/)[0]], "gulen", 2],
  [/^(evet|olur|tamam|hı hı|tabii|peki)$/, () => sonIs ? sonIs() : "Süper! Ne yapalım: bilmece, hikâye, soru?", "gulen", 1], [/^(hayır|yok|istemem|olmaz)$/, ["Peki, sen nasıl istersen.", "Tamam. Başka ne konuşalım?"], "", 0]];
let sonIs = null, tuttum = 0, deneme = 0;
function tutSayi() { tuttum = ar(1, 50); deneme = 0; bekler = "sayi"; return "1 ile 50 arasında bir sayı tuttum. Yaz bakalım, kaç?"; }
const SUNU = ["Bak ne buldum:", "Hemen baktım:", "Şöyle diyebilirim:", "Aklımdaki şu:", "Defterimde yazıyor:"];
const BILMEM = ["Bunu bilmiyorum, dürüst olayım. Daha kısa sorar mısın?", "Hımm, buna aklım yetmedi. Başka türlü yazsan?", "Bunu çözemedim. Öğretmenine sorup bana da anlatır mısın?", "Bu soru beni aştı! Ama merak etmen çok güzel."];
async function bilgiBul(m) {
  if (App.acikMi?.("sor") === false) return { s: sec(BILMEM) };
  let c = await App.cevapla(m); const q = c.soru && App.SORU[c.soru];
  if (q) return soruYap(`<b>${esc(KONU[q.t].ders.ad)}:</b> ${App.met(q.q)}`, q.o[0], q.o.slice(1), esc(q.y || ""), banka);
  let ag = false; if (c.bulunamadi) { if (ayar.get("sinif4-net") === "0" || !App.aranabilir(m)) return { s: sec(BILMEM), h: "dusun" }; c = await App.internet(m); ag = true; if (!/Kaynak: Vikipedi/.test(c.m)) return { s: /internette aramıyorum/.test(c.m) ? esc(c.m) : sec(BILMEM), h: "dusun" }; }
  const met = c.m.length > 480 ? c.m.slice(0, c.m.lastIndexOf(" ", 480)) + "…" : c.m; keyf(2);
  return { s: `${/^\d|=/.test(met) && met.length < 60 ? "" : sec(SUNU) + "\n"}${esc(met)}${ag && met !== c.m ? "\nKaynak: Vikipedi" : ""}`, h: "oku", e: "gozluk", d: (c.baglar || []).slice(0, 2).map(([h, a]) => [esc(a), "#" + h]) };
}
/** Yazılana cevap. Dönen: bir söz. */
/** “Konya'nın plakası kaç?”, “42 neresi?”, “Sivas hangi bölgede?”, “İzmir'in kaç ilçesi var?” */
async function ilCevap(s) {
  const no = s.match(/^(\d{1,2}) (plaka|neresi|hangi il|nerenin)/), ad = (App.ilListesi || []).map(x => x[0]).filter(x => new RegExp("(^| )" + x.toLocaleLowerCase("tr")).test(s)).sort((a, b) => b.length - a.length)[0];
  if (!no && !(ad && /(plaka|bölge|ilçe|nerede|neresi|hakkında|anlat)/.test(s))) return null;
  try { await App.haritaVeri.yukle(); } catch { return null; }
  const I = HARITA.tr.il, k = no ? String(+no[1]) : Object.keys(I).find(k => I[k][0] === ad); if (!I[k]) return no ? { s: "Plakalar 01 ile 81 arasındadır. Bu bizim oralardan değil!", r: "saskin" } : null;
  const x = I[k][0], H = App.haritaVeri, b = H.BOLGE[H.ILBOLGE[k]]?.[0], p = k.padStart(2, "0"), bilgi = App.ilListesi.find(y => y[0] === x)?.[1] || "";
  return { s: no ? `<b>${p}</b> plaka <b>${x}</b> ilinindir. ${esc(bilgi)}` : /ilçe/.test(s) ? `<b>${x}</b> ilçelerini haritada tek tek gösterebilirim. Bakalım mı?` : /plaka/.test(s) ? `<b>${x}</b> plakası <b>${p}</b>.` : `<b>${x}</b>${b ? `, ${b} Bölgesi'ndedir` : ""}; plakası ${p}. ${esc(bilgi)}`, h: "oku", d: [["Haritada göster", "#il-" + p]] };
}
async function cevapVer(m) {
  const s = sade(m); if (!s) return { s: "Bir şey yazmadın ki!" };
  if (App.tehlikeli?.(s)) { bekler = null; return { s: esc((await App.cevapla(m)).m), r: "" , e: "" }; }
  if (bekler === "sayi") { const n = parseInt(s.match(/\d+/)?.[0], 10); if (n) { deneme++; if (n === tuttum) { bekler = null; keyf(8); return { s: `Bildin! ${tuttum}! Tam ${deneme} denemede.`, r: "ask", h: "", d: [["Yine oynayalım", () => ({ s: tutSayi() })]] }; } return { s: n < tuttum ? cesit(["Daha büyük!", "Yukarı çık!", "Büyüt biraz."]) : cesit(["Daha küçük!", "Aşağı in!", "Küçült biraz."]), h: "dusun", r: "" }; } bekler = null; }
  if (bekler === "hal") { bekler = null; if (/^(iyi|ben de|süper|harika|bomba)/.test(s)) { keyf(5); return { s: cesit(["Çok sevindim! O zaman keyifli bir şey yapalım.", "Harika! İkimiz de iyiyiz."]), r: "gulen", d: [["Bilmece", bilmece], ["Hikâye", hikaye]] }; } }
  const yt = App.atacYetenek?.(s); if (yt) return yt;
  const zm = App.takvim?.cevap(s); if (zm) return zm;
  const tk = App.atacTakimCevap?.(s); if (tk) return tk;
  const il = await ilCevap(s); if (il) return il;
  const h = s.match(/(benim )?en sevdiğim (renk|hayvan|mevsim|ders|yemek|oyun|kitap|takım)/); if (h && / (ne|neydi|hangisi|hangisiydi)( |$)|hatırlıyor/.test(s)) { const v = b().t[h[2]]; return { s: v ? `Tabii hatırlıyorum: <b>${esc(v)}</b>!` : "Bunu bana hiç söylemedin. Söylersen aklıma yazarım." , r: v ? "gulen" : "" }; }
  const t = s.match(/en sevdiğim (renk|hayvan|mevsim|ders|yemek|oyun|kitap|takım) (.+)/); if (t) { b().t[t[1]] = t[2].slice(0, 30); keyf(4); kaydet(); return { s: `${sec(["Aklıma yazdım", "Bunu unutmam", "Ne güzel"])}: en sevdiğin ${t[1]} <b>${esc(t[2].slice(0, 30))}</b>.`, r: "gulen" }; }
  if (/(adım ne|ben kimim)/.test(s)) return { s: adi() ? `Sen <b>${adi()}</b>'sin tabii! Unutur muyum?` : "Giriş yaparsan adını bilirim.", r: "gulen" };
  // Bilgi sorusu gibi görünen ve uzun olan cümle sohbet sanılmasın.
  const bilgiMi = /(nedir|ne demek|kaç|kimdir|nerede|neden|niçin|anlamı|eş anlam|zıt anlam|\d\s*[x×*+\-:/÷]\s*\d|başkenti|nasıl (olur|oluşur|yapılır))/.test(s);
  for (const [d, c, r, k, hr, e] of NIYET) if (d.test(s) && (!bilgiMi || s.length < 28 && !/nedir|ne demek|anlam|neden|niçin|nasıl olu/.test(s))) {
    keyf(k); let x = typeof c === "function" ? c(s) : cesit(c); if (typeof x === "string") x = { s: x }; if ([soru, bilmece, hikaye, siir, teker, dogruMu].includes(c)) sonIs = c;
    return { ...x, r: x.r ?? (r === "hal" ? YUZ[hal()] : r), h: x.h ?? hr, e: x.e ?? e }; }
  if (/^[\p{L}\s]{1,3}$/u.test(s)) return { s: cesit(["Hımm?", "Biraz daha yazsan?", "Devamını getir bakalım."]), h: "dusun" };
  return bilgiBul(m);
}
App.zeka = { soruYap, esanlam, zit, sozler, b, keyf, hal, taze, soylendi, sozSec, soru, bilmece, hikaye, siir, teker, dogruMu, islem, banka, ingilizce, deyim, tani, hatirla, durum, cevapVer, YUZ, kaydet };
}
