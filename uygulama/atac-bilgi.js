// Ataç'ın bildikleri: iller, özel günler, ilginç bilgiler (elle yazıldı) ve günün gündemi (deprem: USGS, Süper Lig: TheSportsDB).
// Genel haber sitelerinden başlık çekilmez: çocuklara uygun olmayan haber çıkabilir.
{
const IL = `Adana|Adana, Çukurova'nın en büyük şehridir; Seyhan Nehri ortasından geçer.
Adıyaman|Nemrut Dağı'ndaki dev taş heykeller Adıyaman'dadır.
Afyonkarahisar|Afyonkarahisar; kaymağı, sucuğu, mermeri ve kaplıcalarıyla tanınır.
Ağrı|Türkiye'nin en yüksek dağı Ağrı Dağı'dır; yüksekliği 5137 metredir.
Aksaray|Ihlara Vadisi Aksaray'dadır; kayalara oyulmuş kiliseleriyle ünlüdür.
Amasya|Amasya, elması ve Yeşilırmak kıyısındaki eski evleriyle tanınır.
Ankara|Ankara 13 Ekim 1923'te başkent oldu. Anıtkabir de buradadır.
Antalya|Antalya'daki Aspendos Tiyatrosu yaklaşık 1900 yıllıktır, hâlâ gösteri yapılır.
Ardahan|Çıldır Gölü kışın donar; üstünde atlı kızaklarla gezilir.
Artvin|Artvin, ormanları, Karagöl'leri ve Kafkas arılarıyla bilinir.
Aydın|Aydın, Türkiye'de en çok incir yetiştirilen yerdir.
Balıkesir|Kaz Dağları'nın bir bölümü ve Kuş Cenneti Balıkesir'dedir.
Bartın|Amasra, Bartın'ın denize uzanan eski liman kasabasıdır.
Batman|Tarihî Hasankeyf Batman'dadır. Türkiye'de petrol ilk kez Raman Dağı'nda bulundu.
Bayburt|Baksı Müzesi, Bayburt'un bir köyünde tepenin üstünde kurulmuştur.
Bilecik|Osmanlı Devleti'nin kurulduğu Söğüt, Bilecik'in ilçesidir.
Bingöl|Bingöl'deki Yüzen Adalar, gölün üstünde gerçekten hareket eder.
Bitlis|Nemrut Krater Gölü Bitlis'tedir; sönmüş bir yanardağın içindedir.
Bolu|Abant Gölü ve Yedigöller Bolu'dadır. Bolu, aşçılarıyla da ünlüdür.
Burdur|Salda Gölü Burdur'dadır; beyaz kumsalı ve turkuaz suyuyla tanınır.
Bursa|Bursa, Osmanlı'nın ilk başkentlerindendir. Uludağ, kayak merkeziyle ünlüdür.
Çanakkale|Truva Antik Kenti ve Gelibolu Yarımadası Çanakkale'dedir.
Çankırı|Çankırı'daki tuz mağarası binlerce yıldır kullanılır.
Çorum|Hititlerin başkenti Hattuşa Çorum'dadır. Leblebisi de meşhurdur.
Denizli|Pamukkale'nin bembeyaz travertenleri Denizli'dedir.
Diyarbakır|Diyarbakır Surları dünyanın en uzun surlarındandır; bazalt taşından yapılmıştır.
Düzce|Düzce'nin fındığı ve Güzeldere Şelalesi ünlüdür.
Edirne|Mimar Sinan'ın “ustalık eserim” dediği Selimiye Camii Edirne'dedir.
Elazığ|Harput Kalesi Elazığ'dadır. Keban Barajı Fırat'ın üstündedir.
Erzincan|Erzincan; tulum peyniri, bakır işleri ve Girlevik Şelalesi ile bilinir.
Erzurum|Erzurum Kongresi 23 Temmuz 1919'da toplandı. Palandöken'de kayak yapılır.
Eskişehir|Lületaşı Eskişehir'de çıkar. Nasreddin Hoca da Sivrihisar'da doğmuştur.
Gaziantep|Çingene Kızı mozaiği Gaziantep'teki Zeugma Müzesi'ndedir.
Giresun|Kirazın adının Giresun'un eski adı Kerasus'tan geldiği söylenir.
Gümüşhane|Karaca Mağarası Gümüşhane'dedir; sarkıt ve dikitleriyle ünlüdür.
Hakkâri|Hakkâri'de Cilo Dağları'nda buzullar vardır.
Hatay|Hatay 1939'da Türkiye'ye katıldı. Mozaikleri ve mutfağıyla ünlüdür.
Iğdır|Iğdır üç ülkeye komşudur: Ermenistan, Nahçıvan yoluyla Azerbaycan ve İran.
Isparta|Isparta, gül bahçeleri ve lavanta tarlalarıyla tanınır.
İstanbul|İstanbul iki kıtada kurulu bir şehirdir: Asya ve Avrupa.
İzmir|Efes Antik Kenti İzmir'dedir. Saat Kulesi de şehrin simgesidir.
Kahramanmaraş|Kahramanmaraş, dövme dondurmasıyla ünlüdür. “Kahraman” unvanını Kurtuluş Savaşı'ndan alır.
Karabük|Safranbolu evleri Karabük'tedir ve Dünya Mirası'dır.
Karaman|Karamanoğlu Mehmet Bey, 1277'de Türkçenin kullanılmasını buyurmuştur.
Kars|Ani Antik Kenti Kars'tadır. Kaşarı ve balı da ünlüdür.
Kastamonu|Ilgaz Dağı ve derin Valla Kanyonu Kastamonu'dadır.
Kayseri|Kayseri'nin simgesi Erciyes Dağı 3917 metredir. Mantısı da meşhurdur.
Kırıkkale|Kırıkkale, Kızılırmak kıyısında kurulu bir sanayi şehridir.
Kırklareli|Dupnisa Mağarası ve İğneada'nın su basar ormanları Kırklareli'dedir.
Kırşehir|Ahi Evran Kırşehir'de yaşadı; esnafa dürüstlüğü ve yardımlaşmayı öğretti.
Kilis|Kilis; katmeri, zeytinyağı ve tarihî taş evleriyle bilinir.
Kocaeli|Kocaeli, Türkiye'nin en önemli sanayi şehirlerindendir. Pişmaniyesi ünlüdür.
Konya|Konya, yüzölçümü en büyük ilimizdir. Çatalhöyük yaklaşık 9 bin yıllıktır.
Kütahya|Kütahya, el boyaması çinileriyle dünyaca tanınır.
Malatya|Dünyadaki kuru kayısının büyük bölümü Malatya'da üretilir.
Manisa|Mesir macunu Manisa'da her yıl camiden halka saçılır.
Mardin|Mardin, sarı taş evleriyle bir müze gibidir.
Mersin|Kızkalesi Mersin'dedir; denizin ortasındaki küçük bir adadadır.
Muğla|Muğla, kıyısı en uzun ilimizdir. Bodrum ve Fethiye onun ilçeleridir.
Muş|Muş Ovası ilkbaharda lalelerle kaplanır. Malazgirt de Muş'tadır.
Nevşehir|Kapadokya'nın peribacaları Nevşehir'dedir. Yerin altında bile şehir vardır!
Niğde|Aladağlar ve Bolkar Dağları Niğde'dedir. Patatesi de boldur.
Ordu|Ordu, en çok fındık yetiştirilen illerimizdendir.
Osmaniye|Osmaniye denince akla yer fıstığı gelir.
Rize|Türkiye'de çayın çoğu Rize'de yetişir. Rize en çok yağmur alan ilimizdir.
Sakarya|Sapanca Gölü Sakarya'dadır. Sakarya Nehri Karadeniz'e burada dökülür.
Samsun|Atatürk, Millî Mücadele'yi başlatmak için 19 Mayıs 1919'da Samsun'a çıktı.
Siirt|Siirt; fıstığı, büryanı ve battaniyesiyle ünlüdür.
Sinop|Türkiye'nin en kuzey ucu Sinop'taki İnceburun'dur.
Sivas|Sivas Kongresi 4 Eylül 1919'da toplandı. Kangal köpekleri de Sivaslıdır.
Şanlıurfa|Göbeklitepe Şanlıurfa'dadır; yaklaşık 12 bin yıllıktır.
Şırnak|Cudi Dağı Şırnak'tadır.
Tekirdağ|Tekirdağ, köftesi ve ayçiçeği tarlalarıyla bilinir.
Tokat|Ballıca Mağarası Tokat'tadır; içinde farklı biçimli damlataşlar vardır.
Trabzon|Sümela Manastırı Trabzon'da dik bir kayalığa kurulmuştur.
Tunceli|Munzur Vadisi Tunceli'dedir; çok sayıda özel bitkiye ev sahipliği yapar.
Uşak|Uşak halıları yüzyıllardır dünyaca tanınır.
Van|Türkiye'nin en büyük gölü Van Gölü'dür. Van kedisinin gözleri farklı renkte olabilir.
Yalova|Yalova, yüzölçümü en küçük ilimizdir.
Yozgat|Türkiye'nin ilk millî parkı, Yozgat Çamlığı'dır.
Zonguldak|Türkiye'nin taş kömürü Zonguldak'tan çıkarılır.`.split("\n").map(x => x.split("|"));
const sade = s => String(s || "").toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, c => "cgiosuaiu"["çğıöşüâîû".indexOf(c)]).replace(/ (ili|province)$/, "");
App.ilBilgi = (...ad) => { for (const a of ad) { const s = sade(a), x = IL.find(x => sade(x[0]) === s); if (x) return x[1]; } return null; };
App.ilListesi = IL;

App.ilginc = `Bal arıları birbirine çiçeklerin yerini dans ederek anlatır.
Bal çok az su içerdiği için ağzı kapalı kavanozda yıllarca bozulmaz.
Zürafanın boynunda da insanın boynunda da yedi omur vardır.
Mavi balinanın kalbi yüzlerce kilogram gelebilir.
Venüs'ün bir günü, bir yılından daha uzundur.
Ay'da rüzgâr olmadığı için ayak izleri çok uzun süre bozulmaz.
Işık, Güneş'ten Dünya'ya yaklaşık 8 dakikada gelir.
Muz bitkisi aslında ağaç değil, dev bir ottur.
Deniz yıldızının beyni yoktur ama kopan kolunu yeniden çıkarabilir.
Yunuslar uyurken beyinlerinin bir yarısı uyanık kalır.
Yıldırım, Güneş'in yüzeyinden daha sıcaktır.
Bir insanın vücudunda yetişkinken 206 kemik vardır; bebekken daha fazladır.
En küçük kemiğin kulağının içindedir; adı üzengi kemiğidir.
Baykuşlar gözlerini oynatamaz, bu yüzden başlarını çok geniş çevirirler.
Kelebekler yiyeceklerin tadını ayaklarıyla alır.
Deve hörgücünde su değil, yağ depolar.
Penguenler yalnız Güney Yarım Küre'de değil, ekvatordaki Galapagos'ta da yaşar.
Jüpiter o kadar büyüktür ki içine bin üç yüz kadar Dünya sığar.
Kâğıt, yaklaşık iki bin yıl önce Çin'de geliştirildi.
Sesin suda ilerleyişi havadakinden yaklaşık dört kat hızlıdır.
Türkiye üç yanı denizlerle çevrili bir yarımadadır.
Karıncalar kendi ağırlıklarının kat kat fazlasını taşıyabilir.
Dünya'daki suyun yaklaşık yüzde 97'si tuzludur.
Sıfırı kullanmasaydık büyük sayıları yazmak çok zor olurdu!
Türk alfabesinde 29 harf vardır: 8 ünlü, 21 ünsüz.
Ağaçların yaşını gövdesindeki halkalardan anlayabilirsin.
Fillerin hortumunda hiç kemik yoktur, on binlerce kas demeti vardır.
Gökkuşağını görmek için Güneş'in arkanda olması gerekir.`.split("\n");

// Özel günler: ay-gün|söz|ruh hâli. Yıla bağlı olanlar yıl-ay-gün yazılır (2027 dinî günler: Diyanet takvimi).
const GUN = `12-12|Tutum, Yatırım ve Türk Malları Haftası başladı! Kumbarana bir şey attın mı?
12-21|Bu gece yılın en uzun gecesi. Yarından sonra günler uzamaya başlar.
12-27|Atatürk 27 Aralık 1919'da Ankara'ya geldi.
12-31|Yılın son günü! Yeni yılın için bir dilek tut.|gulen
01-01|Mutlu yıllar! Yeni yılda bol bol gülelim.|ask
02-28|Bugün Sivil Savunma Günü. Acil durumda aranacak numara: 112.
03-08|Bugün Dünya Kadınlar Günü. Annenin, ablanın, öğretmeninin gününü kutla!|ask
03-12|İstiklal Marşı 12 Mart 1921'de kabul edildi. Şairi Mehmet Âkif Ersoy'dur.
03-14|Bugün Pi Günü! Pi sayısı 3,14 diye başlar: üçüncü ayın on dördü.|gulen
03-18|Bugün Çanakkale Zaferi ve Şehitleri Anma Günü. Kahramanlarımızı saygıyla anıyoruz.
03-21|Bugün Dünya Ormancılık Günü. Bir fidan dikmek harika olur!
03-22|Bugün Dünya Su Günü. Dişini fırçalarken musluğu kapatmayı unutma.
04-02|Bugün Dünya Otizm Farkındalık Günü. Farklılıklar bizi zenginleştirir.
04-07|Bugün Dünya Sağlık Günü. Ellerini yıkadın mı?
04-22|Bugün Dünya Günü! Gezegenimiz için bugün bir çöpü geri dönüşüme at.
04-23|23 Nisan Ulusal Egemenlik ve Çocuk Bayramı'n kutlu olsun! Bugün senin günün!|ask
05-01|Bugün Emek ve Dayanışma Günü. Çalışan herkesin eline sağlık!
05-19|19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı kutlu olsun!|ask
06-05|Bugün Dünya Çevre Günü. Doğaya bir iyilik yapalım!
06-21|Bugün yılın en uzun gündüzü. Güneş hiç batmak istemiyor!|gulen
07-15|Bugün Demokrasi ve Millî Birlik Günü.
08-30|30 Ağustos Zafer Bayramı kutlu olsun!|ask
10-04|Bugün Hayvanları Koruma Günü. Sokaktaki dostlarına bir kap su koy.|ask
10-13|Ankara 13 Ekim 1923'te başkent oldu. Bugün onun yıl dönümü!
10-29|29 Ekim Cumhuriyet Bayramı kutlu olsun!|ask
11-10|Bugün 10 Kasım. Atatürk'ü saygı ve özlemle anıyoruz.|uzgun
11-20|Bugün Dünya Çocuk Hakları Günü. Oynamak, öğrenmek ve korunmak senin hakkın!|gulen
11-24|Bugün Öğretmenler Günü! Öğretmenine teşekkür etmeyi unutma.|ask
12-03|Bugün Dünya Engelliler Günü. Engelleri birlikte kaldıralım.
12-10|Bugün Dünya İnsan Hakları Günü. Herkes eşit haklarla doğar.
2027-01-22|Bugün karne günü! Kaç aldığın değil, ne kadar çabaladığın önemli.|gulen
2027-02-08|İkinci dönem ve Ramazan ayı bugün başlıyor. Hayırlı, başarılı günler!|gulen
2027-03-09|Ramazan Bayramı'n kutlu olsun! Büyüklerini aramayı unutma.|ask
2027-03-10|Ramazan Bayramı'n kutlu olsun! Şekerleri yedikten sonra dişlerini fırçala.|gulen
2027-03-11|Ramazan Bayramı'n kutlu olsun!|ask
2027-05-16|Kurban Bayramı'n kutlu olsun! Paylaşmak ne güzel.|ask
2027-05-17|Kurban Bayramı'n kutlu olsun!|ask
2027-05-18|Kurban Bayramı'n kutlu olsun!|ask
2027-06-25|Bugün karne günü ve yaz tatili başlıyor! Yaşasın!|gulen`.split("\n").map(x => x.split("|"));
const ag = d => String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"), pazar = (d, ay, n) => d.getMonth() === ay && d.getDay() === 0 && Math.ceil(d.getDate() / 7) === n;
App.ozelGun = (d = new Date()) => {
  const l = GUN.filter(x => x[0] === ag(d) || x[0] === d.getFullYear() + "-" + ag(d)); if (pazar(d, 4, 2)) l.push(["", "Bugün Anneler Günü! Annene sarılmayı unutma.", "ask"]); if (pazar(d, 5, 3)) l.push(["", "Bugün Babalar Günü! Babana güzel bir söz söyle.", "ask"]);
  return l.map(([, s, r]) => ({ s, r: r || "", h: r ? "" : "oku" }));
};

// ---- Gündem. Adresler sabittir; kullanıcının yeri ya da adı gönderilmez, uzaklık cihazda hesaplanır.
const { ayar, esc } = App, gun = z => new Date(z).toISOString().slice(0, 10);
async function al(ad, url, dk, sadelestir) {
  let c; try { c = JSON.parse(ayar.get("bilgin-g-" + ad)); } catch {}
  if (c?.u === url && Date.now() - c.z < dk * 6e4) return c.v;
  try { const r = await fetch(url, { signal: AbortSignal.timeout(8000), referrerPolicy: "no-referrer" }); if (!r.ok) throw 0; const v = sadelestir(await r.json()); ayar.set("bilgin-g-" + ad, JSON.stringify({ u: url, z: Date.now(), v })); return v; }
  catch { return c?.u === url && Date.now() - c.z < 6 * 36e5 ? c.v : []; }
}
const mac = d => al("mac" + (d === gun(Date.now()) ? "b" : "d"), `https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d=${d}&l=4339`, 120, j => (j.events || []).filter(e => e.idLeague === "4339").slice(0, 12).map(e => ({ i: e.idEvent, z: Date.parse(e.strTimestamp + "Z"), a: e.strHomeTeam, b: e.strAwayTeam, x: e.intHomeScore, y: e.intAwayScore, d: e.strStatus })));
// Son 24 saatte Türkiye'deki 4,5 ve üstü depremler
const deprem = () => al("deprem", `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minmagnitude=4.5&minlatitude=35.5&maxlatitude=42.5&minlongitude=25.5&maxlongitude=45&starttime=${gun(Date.now() - 864e5)}`, 30, j => (j.features || []).filter(f => /(Turkey|Türkiye)$/.test(f.properties.place)).slice(0, 10).map(f => ({ m: f.properties.mag, y: (f.properties.place.match(/of (.+), /) || f.properties.place.match(/^(.+), /) || [])[1] || "", z: f.properties.time, b: f.geometry.coordinates[0], e: f.geometry.coordinates[1] })));
const uzak = (e, b, e2, b2) => { const r = Math.PI / 180, x = Math.sin((e2 - e) * r / 2) ** 2 + Math.cos(e * r) * Math.cos(e2 * r) * Math.sin((b2 - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const saat = z => new Date(z).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }), BUYUK = ["Galatasaray", "Fenerbahçe", "Beşiktaş"], buyuk = m => BUYUK.includes(m.a) + BUYUK.includes(m.b);
const tahmin = () => { try { return JSON.parse(ayar.get("bilgin-tahmin")) || {}; } catch { return {}; } };
/** Gündemi Ataç'ın sözlerine çevirir. ko: seçili yer { e, b, ad } */
App.gundemSozleri = (maclar, depremler, ko, simdi = Date.now()) => {
  const L = [], t = tahmin();
  const d = depremler.filter(x => simdi - x.z < 864e5).map(x => ({ ...x, u: ko ? uzak(ko.e, ko.b, x.e, x.b) : 1e4 })).sort((a, b) => a.u - b.u || b.m - a.m)[0];
  if (d) { const b = d.m.toFixed(1).replace(".", ","), y = esc(d.y); L.push({ on: d.u < 150, s: d.u < 150 ? `${y} yakınında ${b} büyüklüğünde bir deprem oldu; ${esc(ko.ad)} buraya yaklaşık ${Math.round(d.u / 10) * 10 || 10} km. Sakin ol, büyüğünün yanında kal. Sarsıntı olursa: <b>Çök, Kapan, Tutun!</b>` : `Son bir günde ${y} yakınında ${b} büyüklüğünde bir deprem oldu. Unutma: sarsıntıda <b>Çök, Kapan, Tutun!</b>`, r: "uzgun", d: [["Deprem çantamız var", ["Harika! İçinde su, düdük ve fener olsun."], "gulen"], ["Çanta nedir?", ["Acil durumda alınan çantadır: su, yiyecek, fener, düdük ve ilk yardım malzemesi konur. Ailenle birlikte hazırlayın."]]] }); }
  for (const m of maclar.filter(m => /^(FT|AET|PEN)$/.test(m.d) && t[m.i])) { const k = +m.x > +m.y ? "a" : +m.x < +m.y ? "b" : "0", ok = t[m.i] === k; L.push({ on: true, bir: "s" + m.i, s: `${esc(m.a)} ${m.x} - ${m.y} ${esc(m.b)}. ${ok ? "Tahminin tuttu, bravo!" : "Bu sefer tahminin tutmadı. Olsun, spor eğlencedir!"}`, r: ok ? "ask" : "", h: "zipla" }); }
  const s = maclar.filter(m => m.z > simdi && gun(m.z) === gun(simdi) && !/PPD|CANC|POST/i.test(m.d || "")).sort((a, b) => buyuk(b) - buyuk(a) || a.z - b.z);
  for (const m of s.slice(0, buyuk(s[0] || {}) ? 2 : 1)) if (!t[m.i]) { const sec = (k, ad) => [ad, () => { const t = tahmin(), l = Object.entries(t).slice(-20); ayar.set("bilgin-tahmin", JSON.stringify({ ...Object.fromEntries(l), [m.i]: k })); return { s: k === "0" ? "Berabere dedin, aklımda! Maçtan sonra bakarız." : `${ad} dedin, aklımda! Maçtan sonra bakarız.`, r: "gulen", h: "zipla" }; }];
    L.push({ on: buyuk(m) === 2, s: (buyuk(m) === 2 ? "<b>Bugün derbi var!</b> " : "Bugün Süper Lig'de maç var: ") + `${esc(m.a)} - ${esc(m.b)}, saat ${saat(m.z)}. Sence sonuç ne olur?`, h: "zipla", d: [sec("a", esc(m.a)), sec("b", esc(m.b)), sec("0", "Berabere")] }); }
  const f = maclar.filter(m => /^(FT|AET|PEN)$/.test(m.d) && !t[m.i] && simdi - m.z < 1296e5).sort((a, b) => buyuk(b) - buyuk(a))[0]; if (f) L.push({ s: `Süper Lig'de sonuç: ${esc(f.a)} ${f.x} - ${f.y} ${esc(f.b)}. İki takımın da emeğine sağlık!`, h: "selam" });
  return L;
};
App.gundemAl = async ko => { const [a, b, c] = await Promise.all([mac(gun(Date.now())), mac(gun(Date.now() - 864e5)), deprem()]); return App.gundemSozleri([...a, ...b], c, ko); };
}
