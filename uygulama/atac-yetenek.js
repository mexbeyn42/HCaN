// Ataç'ın yetenekleri: günün görevleri, odak sayacı, küçük oyunlar, mola hareketleri, başkentler, gezegenler, rekorlar, birim ve Roma rakamı.
{
const { ayar, zeka: Z } = App, sec = l => l[Math.floor(Math.random() * l.length)], ar = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), kar = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const buyuk = s => s.toLocaleUpperCase("tr"), kucuk = s => s.toLocaleLowerCase("tr"), bas = s => buyuk(s[0]) + s.slice(1);

// ---- Günün görevleri (cihazda durur, her gün yenilenir)
const GOREV = { konu: ["Yeni bir konu oku", "#ana", 1], test: ["Bir test çöz", "#deneme", 1], test2: ["İki test çöz", "#deneme", 2], oyun: ["Bir oyunu bitir", "#oyunlar", 1], yanlis: ["Üç yanlışını temizle", "#yanlislar", 3] };
const gun = () => new Date().toLocaleDateString("sv"), okunan = () => Object.values(App.durumS().t || {}).filter(x => x.o).length, yanlis = () => Object.values(App.durumS().w || {}).filter(x => x[1]).length;
const oku = () => { try { return JSON.parse(ayar.get("bilgin-gorev")) || {}; } catch { return {}; } }, yaz = g => ayar.set("bilgin-gorev", JSON.stringify(g));
function gorevler() {
  let g = oku(); const u = App.uye?.id || "";
  if (g.g !== gun() || g.u !== u) { const l = ["konu", sec(["test", "test2"]), yanlis() > 2 ? sec(["oyun", "yanlis"]) : "oyun"]; g = { g: gun(), u, l, konu: okunan(), y: yanlis(), test: 0, oyun: 0, ok: [] }; yaz(g); }
  const n = { konu: okunan() - g.konu, test: g.test, test2: g.test, oyun: g.oyun, yanlis: g.y - yanlis() };
  return { g, L: g.l.map(k => ({ k, ad: GOREV[k][0], adres: GOREV[k][1], n: Math.max(0, Math.min(GOREV[k][2], n[k])), hedef: GOREV[k][2] })) };
}
const say = k => { if (!App.uye) return; gorevler(); const g = oku(); g[k]++; yaz(g); setTimeout(gorevBak, 2500); };
for (const [ad, k] of [["test", "test"], ["oyunSay", "oyun"]]) { const eski = App[ad]; if (eski) App[ad] = (...a) => { const r = eski(...a); say(k); return r; }; }
/** Biten görevi kutlar; üçü birden bitince ayrıca sevinir. */
function gorevBak() {
  if (!App.uye || App.uye.rol !== "ogrenci") return; const { g, L } = gorevler(), yeni = L.filter(x => x.n >= x.hedef && !g.ok.includes(x.k)); if (!yeni.length || !App.atacUygun?.()) return;
  g.ok.push(...yeni.map(x => x.k)); yaz(g); const kalan = L.length - g.ok.length;
  App.atacYaz(kalan ? { s: `Görev tamam: <b>${yeni[0].ad}</b>! ✓<br>Geriye <b>${kalan}</b> görev kaldı.`, r: "gururlu", h: "zipla", d: [["Kalanlar", gorevSoz]] } : { s: "<b>Üç görev de bitti!</b> Bugünün yıldızı sensin. Şimdi keyfine bak!", kr: "kahraman", r: "heyecan", h: "don", d: [["Yaşasın!", ["Seninle gurur duyuyorum, patron!"], "ask"]] });
}
setInterval(gorevBak, 2e4);
const gorevSoz = () => { const { L } = gorevler(), k = L.find(x => x.n < x.hedef); return { s: `<b>Bugünün görevleri</b><br>${L.map(x => `${x.n >= x.hedef ? "✅" : "⬜"} ${x.ad}${x.hedef > 1 ? ` (${x.n}/${x.hedef})` : ""}`).join("<br>")}`, giy: true, h: k ? "selam" : "zipla", r: k ? "" : "gururlu", uzun: 1, d: k ? [["Başlayalım", k.adres], ["Sonra", ["Olur, liste bende duruyor."]]] : [["Harikayım!", ["Öylesin! Yarın yenileri gelecek."], "gulen"]] }; };

// ---- Odak sayacı
let odak = 0, odakZ = 0;
const kalanDk = () => Math.max(1, Math.ceil((odak - Date.now()) / 6e4));
function odakla(dk) {
  dk = Math.min(60, Math.max(1, dk)); odak = Date.now() + dk * 6e4; clearTimeout(odakZ);
  odakZ = setTimeout(() => { odak = 0; App.haber?.cal("mesaj"); App.atacYaz({ s: `Süre doldu: <b>${dk} dakika</b> odaklandın! Şimdi beş dakika mola.`, r: "gururlu", h: "zipla", d: [["Çay ver", cay], ["Mola hareketi", mola], ["Bir tur daha", () => odakla(dk)]] }); }, dk * 6e4);
  return { s: `Saati kurdum: <b>${dk} dakika</b>. Ben sessizce bekliyorum, sen çalış. Dağılırsan bana bakma!`, giy: { sapka: 0, gozluk: "yuvarlak", giysi: "hirka", pelerin: false }, h: "oku", d: [["Vazgeçtim", () => { clearTimeout(odakZ); odak = 0; return { s: "Peki, saati durdurdum. Hazır olunca yeniden kurarız." }; }]] };
}
const odakSor = () => odak ? { s: `Odak sürüyor: <b>${kalanDk()} dakika</b> kaldı. Devam!`, h: "oku" } : { s: "Kaç dakika odaklanalım? Süre bitince ben haber veririm.", h: "dusun", d: [["10 dakika", () => odakla(10)], ["15 dakika", () => odakla(15)], ["20 dakika", () => odakla(20)]] };
/** Odak sürerken Ataç kendiliğinden konuşmaz. */
App.atacOdak = () => odak > Date.now();

// ---- Mola: kısa beden ve nefes hareketleri
const MOLA = ["<b>Nefes:</b> 4'e kadar sayarak burnundan al, 4 saniye tut, 4 saniyede ver. Üç kez yapalım.", "<b>Göz molası:</b> Pencereden en uzaktaki şeye 20 saniye bak. Gözlerin dinlensin.", "<b>Esneme:</b> Kollarını yukarı uzat, tavana dokunacakmış gibi gerin. Ona kadar say.", "<b>Omuz çemberi:</b> Omuzlarını beş kez öne, beş kez arkaya çevir.", "<b>Leylek:</b> Tek ayak üstünde on saniye dur, sonra öbür ayağa geç.", "<b>Su molası:</b> Kalk, bir bardak su iç. Beynin teşekkür eder!", "<b>Yerinde koşu:</b> Yirmi adım yerinde koş. Dizler yukarı!", "<b>Parmak dansı:</b> Yumruk yap, parmaklarını tek tek aç. On kez.", "<b>Boyun:</b> Başını yavaşça sağa, sonra sola eğ. Üçer kez.", "<b>Sırt:</b> Dik otur, ellerini dizine koy, omuzlarını geriye al. Benim gibi kıvrılma!"];
const mola = () => ({ s: sec(MOLA.filter(x => Z.taze(x)).concat(MOLA[0])), kr: "sporcu", h: "zipla", d: [["Yaptım", ["Harika! Şimdi daha dinç oldun.", "Süper! Ben de yaptım, telim açıldı."], "gulen"], ["Bir tane daha", mola]] });

// ---- İkram: Ataç gerçekten çay koyar, yudum yudum içilir. Çocuğa kahve verilmez.
const cocuk = () => !App.uye || App.uye.rol === "ogrenci", say2 = () => cocuk() ? "" : "patron, ";
const ADI = { cay: "demli çay", acik: "açık çay", ihlamur: "ıhlamur", kahve: "Türk kahvesi", sut: "ılık süt", limonata: "limonata" };
let bardak = null;
const cay = () => ({ s: sec(["Hemen geliyor! Ne içersin?", "Emrin olur! Bugün ne koyayım?", "Çaydanlık fokurduyor, seç bakalım:"]), giy: { sapka: "asci", gozluk: 0, giysi: "onluk", pelerin: false }, h: "zipla", r: "gulen", d: (cocuk() ? ["acik", "ihlamur", "sut", "limonata"] : ["cay", "acik", "kahve", "ihlamur"]).map(k => [bas(ADI[k]), () => /cay|acik|kahve/.test(k) ? seker(k) : koy(k, 0)]) });
const seker = k => ({ s: k === "kahve" ? "Kahven nasıl olsun?" : "Kaç şeker atayım?", h: "dusun", d: (k === "kahve" ? ["Sade", "Orta", "Şekerli"] : ["Şekersiz", "Bir şeker", "İki şeker"]).map((a, n) => [a, () => koy(k, n)]) });
function koy(k, n) {
  bardak = { ne: k, dolu: 1, seker: n, yan: "", n: 0, k: App.atacGiyin({ sapka: "asci", gozluk: 0, giysi: "onluk", pelerin: false }) }; App.atacBardak = { ...bardak, ilk: 1 }; Z.keyf(3);
  return { s: `${sec(["Buyur", "Al bakalım", "İşte geldi"])}, ${say2()}<b>${ADI[k]}</b>${n === 0 && /cay|acik/.test(k) ? ", şekersiz" : ""}! ${k === "limonata" ? "Buz gibi." : sec(["Üfleyerek iç, sıcak!", "Taze demledim.", "Dikkat, dumanı üstünde."])}`, sahne: "ikram", r: "", d: [["Bir yudum al", yudum], ["Yanına bir şey?", yanina], ["Sen de iç", ["Şerefe! Ben bir damla içerim, yoksa paslanırım.", "Sağ ol! Çın çın! Bardakları tokuşturduk."], "gulen"]] };
}
const goster = (s, d, r = "") => { App.atacBardak = { ...bardak }; return { s, sahne: "ikram", r, d }; };
function yudum() {
  if (!bardak) return cay(); bardak.n++; bardak.dolu = Math.max(0, 1 - bardak.n / 3); const k = bardak.ne;
  if (bardak.n >= 3) return goster(sec(["Bardak bitti! Afiyet olsun. Dinlendin mi?", "Son yudum en tatlısıydı. Bir bardak daha?"]), [["Doldur", () => koy(k, bardak.seker)], ["Eline sağlık", ["Afiyet şeker olsun! Bu söz bana bir haftalık enerji verdi.", "Elim yok ama telim var, telim sağ olsun!"], "sev"], ...(k === "kahve" ? [["Falıma bak", fal]] : [["İşe devam", ["Haydi bakalım, dinç kafayla devam!", "Çay bitti, güç geldi. Başlayalım!"], "gulen"]])]);
  return goster(bardak.n === 1 ? sec(["Ohh! Nasıl olmuş?", "Hüüp! Tadı yerinde mi?"]) : sec(["Yarısını geçtik. Şimdi derin bir nefes al.", "Çay içerken acele olmaz. Anlat, günün nasıl geçiyor?"]), bardak.n === 1 ? [["Nefis!", () => goster(sec(["Sırrım: Sevgiyle demlemek.", "Beğendin ya, belim doğruldu!"]), [["Bir yudum daha", yudum]], "gulen")], ["Biraz acı", () => { bardak.seker = Math.min(2, bardak.seker + 1); return goster("Hemen bir şeker daha! Karıştır, karıştır… Şimdi dene.", [["Şimdi oldu", yudum]]); }], ["Bir yudum daha", yudum]] : [["İyi geçiyor", () => goster("Buna içilir! Son yudum kaldı.", [["Bitir", yudum]], "gulen")], ["Yoruldum", () => goster("Emeğine sağlık. Omuzlarını indir, beş dakika hiçbir şey düşünme. Ben buradayım.", [["Son yudum", yudum]])], ["Son yudum", yudum]]);
}
const yanina = () => ({ s: "Yanına ne koyayım?", h: "dusun", d: [["🥯", "Simit"], ["🍪", "Kurabiye"], ["🍰", "Kek"]].map(([e, a]) => [`${e} ${a}`, () => { bardak ||= { ne: "acik", dolu: 1, seker: 0, n: 0, k: App.atacGiyin({ sapka: "asci", gozluk: 0, giysi: "onluk", pelerin: false }) }; bardak.yan = e; return goster(`${a} de geldi! ${a === "Simit" ? "Susamları ben saydım: çok." : a === "Kurabiye" ? "Bir tane de bana ayır!" : "Fırından yeni çıktı."}`, [["Bir yudum al", yudum]], "gulen"); }]) });
const fal = () => ({ s: `Bakıyorum… ${sec(["Bir yol görüyorum; sonunda kocaman bir gülümseme var.", "Fincanda bir kuş var: Güzel bir haber geliyor!", "Burada bir ataç görüyorum. Aa, o benim yansımam!", "Üç vakte kadar… üç bardak çay içeceksin."])} (Şaka tabii, fal gerçek değildir!)`, r: "gulen", h: "dusun" });
const TABAK = { "🍲": "Çorba", "🥙": "Dürüm", "🍕": "Pizza", "🍝": "Makarna", "🍉": "Karpuz", "🍦": "Dondurma" };
const yemekVer = () => ({ s: sec(["Karnın mı acıktı? Şef Ataç emrinde! Ne yapayım?", "Mutfak açık! Ne istersin?"]), giy: { sapka: "asci", gozluk: 0, giysi: "onluk", pelerin: false }, h: "zipla", d: kar(Object.entries(TABAK)).slice(0, 4).map(([e, a]) => [`${e} ${a}`, () => { App.atacTabak = e; return { s: `<b>${a}</b> hazır! ${sec(["Üstüne bir tutam sevgi serptim.", "Tabağı süsledim, bak!", /Dondurma|Karpuz/.test(a) ? "Buz gibi, buyur." : "Dumanı üstünde, buyur."])}`, sahne: "yemek", r: "", d: [["Afiyetle yedim", ["Ellerine değil, midene sağlık! Bulaşıklar bende."], "sev"], ["Üstüne çay", cay], ["Sana da bir lokma", ["Ham! Hımm… Tel kıvamında, harika!"], "gulen"]] }; }]) });
const HEDIYE = [["🌟", "bir yıldız! Bugün çok parladın."], ["🌻", "bir ayçiçeği! Yüzün hep güneşe dönük olsun."], ["🏅", "bir madalya! Vazgeçmeyenlere verilir."], ["🎈", "bir balon! Dertlerini bağla, uçsun."], ["📎", "minik bir ataç! Bizi bir arada tutsun."], ["🧸", "bir ayıcık! Sarılmak serbest."], ["🍀", "dört yapraklı bir yonca! Şans seninle."], ["💌", "bir mektup: “İyi ki varsın!”"]];
const hediye = () => { App.atacKutu = ""; return { s: "Sana bir şey getirdim! Açsana.", sahne: "hediye", r: "", d: [["Paketi aç", () => { const [e, a] = sec(HEDIYE); App.atacKutu = e; return { s: `Sürpriz: ${a}`, sahne: "hediye", r: "", d: [["Çok teşekkürler!", ["Rica ederim! Yüzün güldü ya, bana yeter."], "sev"], ["Bir tane daha", hediye]] }; }], ["Sallayıp dinle", () => ({ s: "Tıkır tıkır! Kırılacak bir şey değil. Tahminin ne?", h: "don", r: "saskin", d: [["Aç artık!", hediye]] })]] }; };
const beslik = () => ({ s: "Çak bir beşlik! ✋", h: "zipla", r: "gulen", d: [["Çaktım!", () => { Z.keyf(4); return { s: sec(["Şaak! Elim sızladı, harikaydı!", "Pat! Bütün sınıf duydu."]), r: "heyecan", h: "don", d: [["Bir daha", beslik]] }; }]] });
/** Kendiliğinden gelen ikram ve hareketler: “olur” deyince gerçekten yapar. */
const teklif = () => sec([() => ({ s: sec(["Çok çalıştın. Bir çay molası hak ettin!", "Canım çay çekti. Sana da koyayım mı?"]), h: "selam", d: [["İyi fikir", cay], ["Sonra", ["Tamam, çaydanlık ocakta bekler."]]] }), () => ({ s: "Karnın acıktı mı? Bir şeyler hazırlayayım!", h: "selam", d: [["Olur", yemekVer], ["Tokum", ["O zaman bir bardak su iç, o da iyi gelir."]]] }), hediye, beslik])();

// ---- Küçük oyunlar
const TKM = ["Taş", "Kâğıt", "Makas"], SIM = ["✊", "✋", "✌️"], skor = [0, 0];
const tkm = () => ({ s: `Taş, kâğıt, makas! Seç bakalım.${skor[0] + skor[1] ? `<br>Sen <b>${skor[0]}</b>, ben <b>${skor[1]}</b>` : ""}`, h: "zipla", d: TKM.map((a, i) => [SIM[i] + " " + a, () => {
  const b = ar(0, 2), f = (i - b + 3) % 3; if (f === 1) skor[0]++; if (f === 2) skor[1]++;
  return { s: `Ben <b>${SIM[b]} ${TKM[b]}</b> yaptım. ${f === 1 ? sec(["Sen kazandın!", "Aldın bu eli!"]) : f === 2 ? sec(["Ben kazandım! Hihi.", "Bu el benim!"]) : "Berabere!"}<br>Sen <b>${skor[0]}</b>, ben <b>${skor[1]}</b>`, r: f === 1 ? "saskin" : f === 2 ? "gulen" : "", h: "", d: [["Yine", tkm], ["Yeter", ["Güzel oyundu! Bileğim yoruldu, tek bileğim var."]]] }; }]) });
const KELIME = "atatürk kitap defter silgi pencere bayrak çiçek deniz yıldız kelebek öğretmen sincap portakal karpuz bisiklet uçurtma gökkuşağı mıknatıs pusula harita orman şelale yanardağ gezegen kardeş arkadaş merdiven tarak kurbağa penguen zürafa dondurma kütüphane sandalye bulut".split(" ");
let km = null;
const kmGor = () => [...km.k].map(h => km.b.includes(h) ? buyuk(h) : "_").join(" ");
const kelimeBil = () => { km = { k: sec(KELIME.filter(x => x !== km?.k)), b: [], can: 6 }; return { s: `<b>Kelime bil!</b> ${km.k.length} harfli bir sözcük tuttum:<br><b class="at-km">${kmGor()}</b><br>Bir harf ya da sözcüğün tamamını yaz. 6 canın var.`, h: "dusun" }; };
function kelimeTahmin(s) {
  if (/^(bırak|vazgeç|pes|çık)/.test(s)) { const k = km.k; km = null; return { s: `Sözcük <b>${buyuk(k)}</b> idi. Yine oynarız!` }; }
  if (!/^\p{L}+$/u.test(s) || s.length > 1 && s.length !== km.k.length) return null;
  if (s.length === 1 && km.b.includes(s)) return { s: `<b>${buyuk(s)}</b> harfini söylemiştin.<br><b class="at-km">${kmGor()}</b>` };
  const var_ = s.length > 1 ? s === km.k : km.k.includes(s); if (var_) km.b.push(...s); else { km.can--; if (s.length === 1) km.b.push(s); }
  if ([...km.k].every(h => km.b.includes(h))) { const k = km.k; km = null; Z.keyf(8); return { s: `Bildin! <b>${buyuk(k)}</b>!`, r: "heyecan", d: [["Yeni sözcük", kelimeBil]] }; }
  if (!km.can) { const k = km.k; km = null; return { s: `Canın bitti. Sözcük <b>${buyuk(k)}</b> idi.`, r: "uzgun", d: [["Yeniden", kelimeBil]] }; }
  return { s: `${var_ ? sec(["Var!", "Doğru harf!"]) : sec(["Yok!", "O harf yok."])} Kalan can: <b>${km.can}</b><br><b class="at-km">${kmGor()}</b>`, r: var_ ? "gulen" : "" };
}
const zar = () => { const a = ar(1, 6), b = ar(1, 6); return { s: `🎲 <b>${a}</b> ve <b>${b}</b> geldi! Toplamı kaç?`, h: "don", d: kar([a + b, a + b + 1, Math.max(1, a + b - 1)]).map(n => [String(n), () => n === a + b ? { s: "Doğru! Hızlısın.", r: "gulen", d: [["Yine at", zar]] } : { s: `Az kaldı: ${a} + ${b} = <b>${a + b}</b>`, r: "", d: [["Yine at", zar]] }]) }; };
const para = () => ({ s: `Parayı havaya attım… <b>${sec(["Yazı", "Tura"])}</b>!`, h: "zipla", d: [["Bir daha", para]] });

// ---- Bilgi: başkentler, gezegenler, rekorlar
const BASKENT = "Türkiye|Ankara,Yunanistan|Atina,Bulgaristan|Sofya,Gürcistan|Tiflis,Ermenistan|Erivan,Azerbaycan|Bakü,İran|Tahran,Irak|Bağdat,Suriye|Şam,Almanya|Berlin,Fransa|Paris,İtalya|Roma,İspanya|Madrid,Portekiz|Lizbon,İngiltere|Londra,İrlanda|Dublin,Hollanda|Amsterdam,Belçika|Brüksel,Avusturya|Viyana,İsviçre|Bern,Polonya|Varşova,Macaristan|Budapeşte,Romanya|Bükreş,Ukrayna|Kiev,Rusya|Moskova,Norveç|Oslo,İsveç|Stockholm,Finlandiya|Helsinki,Danimarka|Kopenhag,İzlanda|Reykjavik,Arnavutluk|Tiran,Bosna Hersek|Saraybosna,Sırbistan|Belgrad,Hırvatistan|Zagreb,Kazakistan|Astana,Özbekistan|Taşkent,Türkmenistan|Aşkabat,Kırgızistan|Bişkek,Çin|Pekin,Japonya|Tokyo,Güney Kore|Seul,Hindistan|Yeni Delhi,Pakistan|İslamabad,Afganistan|Kabil,Endonezya|Cakarta,Tayland|Bangkok,Suudi Arabistan|Riyad,Katar|Doha,Ürdün|Amman,Lübnan|Beyrut,Mısır|Kahire,Libya|Trablus,Tunus|Tunus,Cezayir|Cezayir,Fas|Rabat,Kenya|Nairobi,Etiyopya|Addis Ababa,Amerika Birleşik Devletleri|Washington,Kanada|Ottawa,Meksika|Meksiko,Brezilya|Brasília,Arjantin|Buenos Aires,Küba|Havana,Peru|Lima,Avustralya|Kanberra,Yeni Zelanda|Wellington".split(",").map(x => x.split("|"));
const baskentSor = () => { const [u, b] = sec(BASKENT.slice(1)); return Z.soruYap(`<b>${u}</b> ülkesinin başkenti hangisidir?`, b, kar(BASKENT.map(x => x[1]).filter(x => x !== b)).slice(0, 2), `${u}: ${b}.`, baskentSor); };
const GEZ = { merkür: ["Merkür", "Güneş'e en yakın ve en küçük gezegendir. Bir yılı yalnızca 88 Dünya günü sürer."], venüs: ["Venüs", "en sıcak gezegendir. Kalın bulutları ısıyı içeride tutar."], mars: ["Mars", "Kızıl Gezegen diye bilinir; rengini demir pasından alır. İki uydusu vardır."], jüpiter: ["Jüpiter", "en büyük gezegendir. Büyük Kırmızı Leke, yüzyıllardır süren dev bir fırtınadır."], satürn: ["Satürn", "buz ve kaya parçalarından oluşan halkalarıyla tanınır."], uranüs: ["Uranüs", "yan yatmış gibi döner. Mavi yeşil rengini metan gazından alır."], neptün: ["Neptün", "Güneş'e en uzak gezegendir. Rüzgârları çok hızlıdır."], plüton: ["Plüton", "2006'dan beri cüce gezegen sayılır."] };
const REKOR = [
  [/en yüksek dağ/, s => /türkiye|ülkemiz/.test(s) ? "Türkiye'nin en yüksek dağı <b>Ağrı Dağı</b>, 5137 metre." : "Dünyanın en yüksek dağı <b>Everest</b>, yaklaşık 8849 metre."],
  [/en uzun (nehi?r|ırma[kğ]|akarsu)/, s => /türkiye|ülkemiz/.test(s) ? "Türkiye'nin en uzun akarsuyu <b>Kızılırmak</b>, 1355 kilometre." : "Dünyanın en uzun nehri <b>Nil</b> kabul edilir, yaklaşık 6650 kilometre."],
  [/en büyük göl/, s => /türkiye|ülkemiz/.test(s) ? "Türkiye'nin en büyük gölü <b>Van Gölü</b>'dür." : "Dünyanın en büyük gölü <b>Hazar</b>'dır; o kadar büyük ki adına deniz de denir."],
  [/en büyük okyanus/, () => "En büyük okyanus <b>Büyük Okyanus</b> (Pasifik) tur."], [/en büyük kıta/, () => "En büyük kıta <b>Asya</b>, en küçüğü <b>Okyanusya</b>'dır."], [/en küçük kıta/, () => "En küçük kıta <b>Okyanusya</b>'dır."],
  [/en büyük ülke/, () => "Yüz ölçümü en büyük ülke <b>Rusya</b>'dır."], [/en küçük ülke/, () => "Dünyanın en küçük ülkesi <b>Vatikan</b>'dır; Roma şehrinin içindedir."],
  [/en hızlı (hayvan|kara hayvanı|koşan)/, () => "Karada en hızlı koşan hayvan <b>çita</b>dır. Dalışa geçen <b>gökdoğan</b> ise hepsinden hızlıdır."], [/en büyük hayvan/, () => "Dünyanın en büyük hayvanı <b>mavi balina</b>dır; boyu 30 metreye ulaşabilir."], [/en uzun (boylu )?hayvan/, () => "En uzun boylu hayvan <b>zürafa</b>dır."], [/en büyük kuş/, () => "En büyük kuş <b>deve kuşu</b>dur. Uçamaz ama çok hızlı koşar."],
  [/en kalabalık (il|şehir)/, s => /dünya/.test(s) ? null : "Türkiye'nin en kalabalık ili <b>İstanbul</b>'dur."], [/en büyük il\b/, () => "Yüz ölçümü en büyük ilimiz <b>Konya</b>, en küçüğü <b>Yalova</b>'dır."], [/en büyük gezegen/, () => "En büyük gezegen <b>Jüpiter</b>'dir."], [/en küçük gezegen/, () => "En küçük gezegen <b>Merkür</b>'dür."], [/en sıcak gezegen/, () => "En sıcak gezegen <b>Venüs</b>'tür."],
  [/(kaç|hangi) kıta/, () => "Yedi kıta vardır: Asya, Afrika, Kuzey Amerika, Güney Amerika, Antarktika, Avrupa ve Okyanusya."], [/(kaç|hangi) (gezegen|gezegenler)/, () => "Sekiz gezegen vardır: Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs, Neptün."],
  [/(istiklal marşı.*(kim|yazar|şair)|(kim|şairi).*istiklal marşı)/, () => "İstiklal Marşı'nı <b>Mehmet Âkif Ersoy</b> yazdı; bestesi <b>Osman Zeki Üngör</b>'ündür."], [/(^| )(ay'?a|ay'?da) ilk/, () => "Ay'a ilk ayak basan insan <b>Neil Armstrong</b>'dur, 20 Temmuz 1969."], [/uzaya ilk (çıkan|giden)/, s => /türk/.test(s) ? "Uzaya giden ilk Türk astronot <b>Alper Gezeravcı</b>'dır (Ocak 2024)." : "Uzaya çıkan ilk insan <b>Yuri Gagarin</b>'dir (1961)."],
];
// ---- Dil ve sayı
const ROMA = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]], roma = n => { let o = ""; for (const [v, h] of ROMA) while (n >= v) { o += h; n -= v; } return o; };
const hece = k => { const o = []; let s = k; while (s) { const m = s.match(/^[^aeıioöuüâîû]*[aeıioöuüâîû]([^aeıioöuüâîû]*(?=[^aeıioöuüâîû][aeıioöuüâîû])|[^aeıioöuüâîû]*$)?/); if (!m) { o.length ? o[o.length - 1] += s : o.push(s); break; } o.push(m[0]); s = s.slice(m[0].length); } return o; };

/** Yazılana yetenekle verilecek cevap; konu dışıysa null. */
App.atacYetenek = (s, ham = s) => {
  if (km) { const x = kelimeTahmin(s); if (x) return x; km = null; }
  if (/(görev(ler)?im|günün görev|bugün(kü)? görev|^görev(ler)?$)/.test(s)) return App.uye && App.uye.rol !== "ogrenci" ? { s: "Görevler öğrenciler için. Sana görevim: Bir çay iç, dinlen!", r: "gulen" } : gorevSoz();
  let m = s.match(/(\d{1,2}) ?(dakika|dk) ?(çalış|odak|sayaç|kur|say)/); if (m) return odakla(+m[1]); if (/(odaklan|odak sayacı|çalışma saati|pomodoro|sayaç kur)/.test(s)) return odakSor(); if (odak && /(kaç dakika kaldı|ne kadar kaldı)/.test(s)) return odakSor();
  if (/(çay|kahve|[ıi]hlamur|limonata|içecek|susadım)/.test(s) && (/(ver|iste|ısmarla|koy|doldur|iç(elim|er|mek|eyim)|getir|var mı|yap|mola|demle|susadım)/.test(s) || s.split(" ").length < 2) && !/(nedir|nerede|neden|nasıl yap|yetiş)/.test(s)) return cay();
  if (/(acıktım|karnım aç|yemek (ver|yap|ısmarla|iste)|bana yemek)/.test(s)) return yemekVer(); if (/(hediye|sürpriz)/.test(s)) return hediye(); if (/(beşlik|çak bir)/.test(s)) return beslik();
  if (/(mola (ver|yap|hareket)|nefes|egzersiz|esneme|gözlerim (ağrı|yorul))/.test(s)) return mola();
  if (/taş.*k[aâ]ğıt|k[aâ]ğıt.*makas/.test(s)) return tkm(); if (/(adam asmaca|kelime (bil|tahmin|tut)|sözcük tut)/.test(s)) return kelimeBil(); if (/zar at/.test(s)) return zar(); if (/(yazı tura|para at)/.test(s)) return para();
  if (/başkent.*(sor|yarış|oyna)/.test(s)) return baskentSor();
  if (/başkent/.test(s)) { const t = kucuk(s), u = BASKENT.filter(x => new RegExp("(^|\\s)" + kucuk(x[0])).test(t)).sort((a, b) => b[0].length - a[0].length)[0]; if (u) return { s: `<b>${u[0]}</b> ülkesinin başkenti <b>${u[1]}</b>.`, h: "oku", d: [["Bana sor", baskentSor]] }; const b = BASKENT.find(x => new RegExp("(^|\\s)" + kucuk(x[1])).test(t)); if (b && /(nere|hangi|kimin)/.test(t)) return { s: `<b>${b[1]}</b>, <b>${b[0]}</b> ülkesinin başkentidir.`, h: "oku", d: [["Bana sor", baskentSor]] }; }
  for (const [d, f] of REKOR) if (d.test(s)) { const x = f(s); if (x) return { s: x, h: "oku" }; }
  if (/(gezegen|nedir|anlat|hakkında|bilgi ver)/.test(s) || s.split(" ").length === 1) { const g = Object.keys(GEZ).find(k => new RegExp("(^|\\s)" + k).test(s)); if (g) return { s: `<b>${GEZ[g][0]}</b>, ${GEZ[g][1]}`.replace("Plüton</b>, 2006", "Plüton</b> 2006"), kr: "astronot", h: "oku" }; }
  m = s.match(/(\d{1,4}).{0,12}rom[ae]n?/) || s.match(/rom[ae]n?.{0,14}?(\d{1,4})/); if (m && +m[1] > 0 && +m[1] < 4000) return { s: `<b>${+m[1]}</b> Roma rakamıyla <b>${roma(+m[1])}</b> yazılır.`, h: "oku" };
  m = s.match(/^(\p{L}{2,20}) (kelimesi |sözcüğü )?(kaç hece|hecele|kaç harf|tersten|ters yaz)/u); if (m) { const k = m[1], h = hece(k); return /ters/.test(m[3]) ? { s: `Tersten: <b>${bas([...k].reverse().join(""))}</b>${[...k].reverse().join("") === k ? ". Aynı çıktı, buna palindrom denir!" : ""}`, r: "saskin" } : { s: `<b>${bas(k)}</b>: ${k.length} harf, ${h.length} hece (${h.join("-")}).`, h: "oku" }; }
  return null;
};
App.yetenek = { cay, yemekVer, hediye, beslik, teklif, gorevSoz, odakSor, mola, tkm, kelimeBil, baskentSor, zar, gorevler, gorevBak, roma, hece, BASKENT };
App.ilginc.push(...`Ahtapotun üç kalbi vardır ve kanı mavimsidir.
Su, 100 derecede kaynar; ama yüksek dağlarda daha düşük sıcaklıkta kaynar.
Parmak izi gibi dil izi de her insanda farklıdır.
Bir yılda 365 gün 6 saat vardır; o 6 saatler dört yılda bir 29 Şubat olur.
Gökkuşağı aslında tam bir çemberdir; yerden yalnız yarısını görürüz.
Kutup ayılarının derisi siyahtır, tüyleri saydamdır.
Penguenler uçamaz ama suyun içinde uçar gibi yüzer.
Yarasalar uçabilen tek memelidir.
Karınca, kendi ağırlığının kat kat fazlasını taşıyabilir.
Sesin havadaki hızı saniyede yaklaşık 340 metredir.
Şimşeği önce görür, gürültüsünü sonra duyarız; çünkü ışık sesten çok hızlıdır.
Güneş ışığı Dünya'ya yaklaşık 8 dakikada gelir.
Ay'da hava olmadığı için ayak izleri çok uzun süre bozulmaz.
Bambu, en hızlı büyüyen bitkilerdendir.
Muz, botanikte bir meyve olarak üzümsü meyveler arasında sayılır; çilek ise sayılmaz.
Yunuslar uyurken beyinlerinin bir yarısı uyanık kalır.
Kelebekler tadı ayaklarıyla alır.
Salyangozların binlerce minik dişi vardır.
Deve hörgücünde su değil, yağ depolar.
Baykuş gözlerini oynatamaz; bu yüzden başını çevirir.
Deniz atlarında yavruları baba taşır.
Türkiye üç yanı denizlerle çevrili bir yarımadadır.
İstanbul, iki kıtada toprağı olan bir şehirdir.
Lale, Hollanda'ya Osmanlı topraklarından gitti.
Türkçede hiçbir sözcük ğ harfiyle başlamaz.
Alfabemizde 8 ünlü, 21 ünsüz harf vardır.
Sıfırın çarpma işlemindeki sonucu her zaman sıfırdır.
Bir sayının 9'a bölünüp bölünmediğini rakamlarını toplayarak anlayabilirsin.
Domino taşı takımında 28 taş bulunur.
Satrançta tahtada 64 kare vardır.
Bir kâğıt geri dönüştürülürse yeniden defter olabilir.
Cam, tekrar tekrar geri dönüştürülebilir.
Kalbin günde yaklaşık yüz bin kez atar.
Yetişkin bir insanda 206 kemik bulunur; bebekte daha fazladır.
Vücudunun en büyük organı derindir.
Hapşırırken gözlerin kendiliğinden kapanır.`.split("\n"));
}
