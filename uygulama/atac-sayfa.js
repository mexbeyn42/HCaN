// Ataç sayfayı okur: açık sayfanın içeriğinden bilgi verir, soru sorar, yorum yapar. Mesajlara, profillere ve üye listelerine bakmaz.
{
const { esc, zeka: Z } = App, sec = l => l[Math.floor(Math.random() * l.length)], kar = l => [...l].sort(() => Math.random() - .5), A = s => [...document.querySelectorAll("#app " + s)], yaz = e => (e?.textContent || "").replace(/\s+/g, " ").trim();
const yol = () => location.hash.slice(1), gorunur = e => { const r = e.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight; };
const soru = (s, d, y, a, f) => new Set(y.filter(x => x !== d)).size ? Z.soruYap(s, d, y, a, f) : null;
const giy = (sapka, gozluk, giysi) => ({ sapka, gozluk, giysi, pelerin: false });
const KIYAFET = [[/^sozluk/, giy("mezun", "okuma", "hirka")], [/^(harita|il-|iller)/, giy("kovboy", 0, "kasif")], [/^tarih/, giy(0, "tek", "smokin")], [/^(kitap|oku-)/, giy(0, "okuma", "hirka")], [/^oyun/, giy("kep", 0, "tisort")], [/^(deneme|yanlislar|ilerleme)/, giy("mezun", 0, "papyon")]];
const DERSKIY = { fen: giy(0, "yuvarlak", "bilim"), matematik: giy("mezun", "kare", 0), sosyal: giy("kovboy", 0, "kasif"), ingilizce: giy("silindir", 0, "smokin"), trafik: giy("baret", 0, "yagmurluk"), sanat: giy("kulaklik", "yildiz", "salopet"), turkce: giy(0, "okuma", "kazak") };

// ---- Konu ve ders
const bankaSor = (l, on = "") => { const f = () => { const q = sec(l.filter(q => !q.q.includes("[[") && q.q.length < 130 && q.o.every(o => o.length < 44 && !o.includes("[[")))); return q && Z.soruYap(on + App.met(q.q), q.o[0], q.o.slice(1), q.y && q.y.length < 150 ? esc(q.y) : "", f); }; return f; };
function konuda(t) {
  const h = A(".mak h2,.mak h3").filter(gorunur), b = h.length ? yaz(h[0]) : "", p = A(".mak p,.mak li").filter(e => gorunur(e) && !e.querySelector("img,svg")).map(yaz).filter(x => x.length > 35 && x.length < 170 && /[.!]$/.test(x));
  return [bankaSor(t.s, sec(["Bu konudan soruyorum: ", "Hadi bakalım: ", "Okuduysan bilirsin: "])), bankaSor(t.s), () => p.length && { s: `${sec(["Şu cümle önemli:", "Tam buraya dikkat:", "Altını çizdim:"])} <b>${esc(sec(p))}</b>`, h: "oku", d: [["Anladım", ["Süper! Kendi cümlenle anlatabilir misin?", "Harika, devam edelim!"], "gulen"], ["Soru sor", bankaSor(t.s)]] },
    () => b && b.length < 60 && { s: `“${esc(b)}” bölümüne geldik. ${sec(["Burası en sevdiğim yer!", "Yavaş yavaş oku, acele yok.", "Bitince bana anlatır mısın?"])}`, h: "oku", d: [["Soru sor", bankaSor(t.s)]] },
    () => ({ s: `<b>${esc(t.ad)}</b> konusundasın. ${sec(["Bunu bir arkadaşına anlatsan hiç unutmazsın.", "Örnekleri defterine yazarsan daha kalıcı olur.", "Bitirince teste geçelim mi?"])}`, h: "selam", d: [["Teste geç", "test"], ["Bana sor", bankaSor(t.s)]] })];
}
function derste(d) {
  const L = d.u.flatMap(u => u.k), t = sec(L), o = A("a.bas").map(e => [e.hash, yaz(e)]).filter(x => x[1]);
  return [bankaSor(L.flatMap(k => k.s), `<b>${esc(d.ad)}:</b> `), () => ({ s: `${esc(d.ad)} dersinde ${L.length} konu var. Bugün <b>${esc(t.ad)}</b> okuyalım mı?`, h: "oku", d: [["Olur", "#" + t.id], ["Başka öner", () => { const y = sec(L); return { s: `Peki ya <b>${esc(y.ad)}</b>?`, d: [["Bunu aç", "#" + y.id]] }; }]] }), () => { const x = sec(o); return x && { s: `Listede <b>${esc(x[1])}</b> gözüme çarptı. Merak ettin mi?`, h: "dusun", d: [["Açalım", x[0]]] }; }];
}
// ---- Sözlük
function sozlukte() {
  const m = A(".madde").map(e => { const b = yaz(e.querySelector("b")), c = e.querySelector("span").cloneNode(true); c.querySelector("b")?.remove(); c.querySelector("small")?.remove(); return [b, yaz(c), gorunur(e)]; }).filter(x => x[0] && x[1] && x[1].length < 90);
  if (m.length > 3) {
    const f = () => { const g = m.filter(x => x[2]), x = sec(g.length ? g : m); return soru(`Sayfadaki sözcüklerden: <b>${esc(x[0])}</b> ne demek?`, x[1], kar(m).slice(0, 6).map(y => y[1]), "Cevap sayfada yazıyordu!", f); }, ters = () => { const x = sec(m); return soru(`“${esc(x[1])}” Bu hangi sözcüğün karşılığı?`, x[0], kar(m).slice(0, 6).map(y => y[0]), "", ters); };
    return [f, ters, () => { const x = sec(m); return { s: `<b>${esc(x[0])}</b> sözcüğünü bir cümlede kullan bakalım. İpucu: ${esc(x[1])}`, h: "dusun", d: [["Kullandım", ["Bravo! Artık o sözcük senin.", "Harika! Sözcük hazinen büyüdü."], "gulen"]] }; }, () => ({ s: "Beğendiğin sözcüğün yıldızına dokun, Sakladıklarım'a girsin.", h: "selam" })];
  }
  const g = yaz(A(".kut p")[0]);
  return [() => g && { s: `<b>Günün sözü:</b> ${esc(g)}`, h: "oku", d: [["Güzelmiş", ["Bugün bir cümlede kullan!"], "gulen"]] }, Z.ingilizce, Z.deyim, Z.esanlam, Z.zit, () => ({ s: "Hangi sözlüğe bakalım? Ben deyimleri çok severim, “etekleri zil çalmak” gibi!", h: "zipla", d: [["O ne demek?", ["Çok sevinmek demek. Tıpkı seni görünce olduğum gibi!"], "ask"]] })];
}
// ---- Haritalar
const YER = `Türkiye'nin en yüksek dağı hangisidir?|Ağrı Dağı|Erciyes Dağı,Uludağ|Yüksekliği 5137 metredir.
Türkiye'nin en büyük gölü hangisidir?|Van Gölü|Tuz Gölü,Beyşehir Gölü|Suyu sodalıdır.
Türkiye topraklarındaki en uzun ırmak hangisidir?|Kızılırmak|Sakarya,Gediz|Uzunluğu 1355 kilometredir ve Karadeniz'e dökülür.
Haritada mavi renk neyi gösterir?|Suları|Dağları,Ormanları|Koyulaştıkça derinlik artar.
Fiziki haritada kahverengi neyi gösterir?|Yüksek yerleri|Denizleri,Ovaları|Yeşil ise alçak yerlerdir.
Türkiye'nin yüzölçümü en büyük ili hangisidir?|Konya|Ankara,Sivas|
Türkiye'nin yüzölçümü en küçük ili hangisidir?|Yalova|Kilis,Bartın|
Dünyanın en büyük kıtası hangisidir?|Asya|Afrika,Avrupa|
Dünyanın en büyük okyanusu hangisidir?|Büyük Okyanus|Atlas Okyanusu,Hint Okyanusu|
İstanbul Boğazı hangi iki denizi birleştirir?|Karadeniz ile Marmara|Ege ile Akdeniz,Marmara ile Ege|
Çanakkale Boğazı hangi iki denizi birleştirir?|Ege ile Marmara|Karadeniz ile Marmara,Akdeniz ile Ege|
Çukurova hangi bölgemizdedir?|Akdeniz|Karadeniz,Marmara|
Peribacaları en çok hangi yörede görülür?|Kapadokya|Trakya,Çukurova|Nevşehir ve çevresindedir.`.split("\n").map(x => x.split("|"));
function haritada(k) {
  const H = App.haritaVeri || {}, B = Object.values(H.BOLGE || {}), C = Object.values(H.KOMSU || {});
  const yer = () => { const [s, d, y, a] = sec(YER); return soru(s, d, y.split(","), a, yer); }, bas = () => { const x = sec(C); return x && soru(`Komşumuz <b>${x[0]}</b>. Başkenti neresi?`, x[1], C.map(c => c[1]), "", bas); }, yon = () => { const x = sec(C); return x && { s: `<b>${x[0]}</b> ülkemizin ${x[2]}; başkenti ${x[1]}.`, h: "oku", d: [["Başkent sor", bas]] }; }, bolge = () => { const x = sec(B); return x && { s: `<b>${x[0]} Bölgesi:</b> ${x[2]}`, h: "oku", d: [["Ne yetişir?", () => ({ s: `Burada öne çıkanlar: ${x[3]}`, h: "selam" })]] }; }, bil = () => { const x = sec(B); return x && soru(`Hangi bölgemiz? “${x[2].replaceAll(x[0], "…")}”`, x[0], B.map(b => b[0]), "", bil); };
  const il = ilSor(App.ilListesi?.map(x => x[0]) || []);
  return [yer, yer, ...(/fiziki/.test(k) ? [] : [bas, yon]), bolge, bil, () => ({ s: sec(["Haritada kuzey yukarıdadır. Yolunu kaybedersen bana sor!", "Haritayı iki parmağınla büyütebilirsin. Köyünü bulabilir misin?", "Pusulamı aldım, matarayı doldurdum. Nereye gidiyoruz?"]), h: "selam", d: [["İl sor", il], ["Komşuları say", () => ({ s: `Sekiz kara komşumuz var: ${C.map(c => c[0]).join(", ")}.`, h: "oku" })]] })];
}
function ilSor() { const f = () => { const l = (App.ilListesi || []).filter(x => !x[1].includes(x[0].slice(0, 5))), x = sec(l); return x && soru(`Hangi ilimiz? “${esc(x[1])}”`, x[0], kar(App.ilListesi).slice(0, 5).map(y => y[0]), "", f); }; return f; }
function illerde() {
  const m = A(".ilk a").map(a => [yaz(a.querySelector("i")), yaz(a.querySelector("b")), parseInt(yaz(a.querySelector("small"))) || 0, a.hash]);
  const plaka = () => { const x = sec(m); return x && soru(`<b>${x[1]}</b> ilinin plaka kodu kaçtır?`, x[0], kar(m).slice(0, 5).map(y => y[0]), "", plaka); }, cok = () => { const [x, y] = kar(m).slice(0, 2); return x && x[2] !== y[2] ? soru(`Hangisinin ilçesi daha çok: <b>${x[1]}</b>, <b>${y[1]}</b>?`, x[2] > y[2] ? x[1] : y[1], [x[1], y[1]], `${x[1]} ${x[2]}, ${y[1]} ${y[2]} ilçe.`, cok) : null; };
  return [plaka, cok, ilSor(), () => { const x = sec(m); return x && { s: `Bugünün gezisi: <b>${x[1]}</b>! ${x[2]} ilçesi var. Uçak kalkıyor!`, h: "zipla", d: [["Gidelim", x[3]]] }; }];
}
function ilde() {
  const ad = yaz(A("section.kut h3").find(e => /hakkında/.test(yaz(e)))).replace(/ hakkında$/, ""), D = Object.fromEntries(A(".hb-ol span").map(s => [yaz(s.querySelector("small")), yaz(s.querySelector("b"))])), bilgi = App.ilListesi?.find(x => x[0] === ad)?.[1]; if (!ad) return haritada("");
  const n = +D["Plaka"], ilce = +D["İlçe"], B = Object.values(App.haritaVeri?.BOLGE || {}).map(b => b[0]);
  return [() => bilgi && { s: esc(bilgi), h: "oku", d: [["Başka il öner", () => { const x = sec(App.ilListesi); return { s: `<b>${esc(x[0])}:</b> ${esc(x[1])}`, h: "oku", d: [["İlleri aç", "#iller"]] }; }]] }, () => n && soru(`<b>${esc(ad)}</b> ilinin plakası kaçtır?`, D["Plaka"], [n + 1, n + 10, Math.abs(n - 3) || 7].map(x => String(Math.min(x, 81)).padStart(2, "0")), "", ilSor()), () => D["Bölge"] && soru(`<b>${esc(ad)}</b> hangi bölgemizdedir?`, D["Bölge"], kar(B), "", ilSor()),
    () => ilce && { s: `${esc(ad)}, ${ilce} ilçesi ve ${esc(D["Yüzölçümü"] || "")} yüzölçümüyle karşında! Haritada hangi ilçeyi tanıyorsun?`, h: "selam", d: [["Hepsini", ["Vay, gezgin mi oldun sen?"], "saskin"], ["Hiçbirini", ["Bir ilçeye dokun, birlikte öğrenelim!"], "gulen"]] }, () => ({ s: `Yolun hiç <b>${esc(ad)}</b> tarafına düştü mü?`, h: "dusun", d: [["Bulundum", ["Ne güzel! En çok neyi sevdin? Bana yaz!"], "gulen"], ["Hayır", ["Bir gün birlikte gideriz. Cebine sığarım!"], "gulen"]] })];
}
// ---- Tarih, kitaplar, oyunlar
function tarihte() {
  const l = A("ul.les li").map(yaz).map(x => x.match(/^(.*?\d{3,4})\s*(.{15,150})$/)).filter(Boolean);
  const kac = () => { const x = sec(l); if (!x) return null; const y = +x[1].match(/\d{3,4}$/)[0]; return soru(`Hangi yıl? ${esc(x[2])}`, String(y), [y + 3, y - 4, y + 8].map(String), "", kac); };
  return [kac, kac, () => { const x = sec(l); return x && { s: `<b>${esc(x[1])}:</b> ${esc(x[2])}`, h: "oku", d: [["Yıl sor", kac]] }; }, () => ({ s: "Zaman makinem olsa ilk nereye gideriz?", h: "dusun", d: [["Dinozorlara", ["Cesursun! Ben tel olduğum için beni yemezler."], "saskin"], ["Çanakkale'ye", ["Kahramanlara teşekkür etmeye gidelim."], "gulen"], ["Geleceğe", ["Belki sen orada bilim insanısın!"], "gulen"]] })];
}
function kitaplarda() {
  const m = A("a.kk").map(a => [yaz(a.querySelector(".kp b")), yaz(a.querySelector(".kp small")), a.hash]).filter(x => x[0] && x[1]);
  const kim = () => { const x = sec(m.filter(y => !y[0].includes(y[1].split(" ").pop()))); return x && soru(`<b>${esc(x[0])}</b> kimindir?`, x[1], m.map(y => y[1]), "", kim); };
  return [kim, () => { const x = sec(m); return x && { s: `Bugün <b>${esc(x[0])}</b> okuyalım mı? Ben sayfaları tutarım!`, h: "oku", d: [["Olur", x[2]], ["Başka zaman", ["Tamam, ayracını hazırlıyorum."], "gulen"]] }; }, () => ({ s: "En son hangi kitabı bitirdin? Kahramanı sen olsan ne yapardın?", h: "dusun", d: [["Aynısını", ["Demek ki yazar seni tanıyor!"], "gulen"], ["Başka şey", ["O zaman kendi hikâyeni yaz!"], "gulen"]] })];
}
function kitapta() { const ad = yaz(A("h1")[0]), y = yaz(A(".ktan p b")[0]); return [() => ({ s: `<b>${esc(ad)}</b>${y ? `, ${esc(y)}` : ""}… Güzel seçim! Okuyalım mı, dinleyelim mi?`, h: "oku", d: [["Okuyalım", location.hash.replace("kitap-", "oku-")]] }), () => ({ s: "Kapağına bakıp konusunu tahmin et. Bitince tahminini kontrol et!", h: "dusun" })]; }
let sozMap = null;
function okurken() {
  sozMap ||= new Map(Z.sozler("turkce").filter(x => x[0].length > 4 && x[1].length < 90 && !/^(artık|kadar|sonra|önce|başka|böyle|şöyle|doğru|büyük|küçük|güzel|zaman|şimdi|yalnız|ancak|bütün|birden|karşı|üzere|yukarı|aşağı|içeri|dışarı|tekrar)$/.test(x[0]))); const w = A("p[data-p]").filter(gorunur).flatMap(e => yaz(e).toLocaleLowerCase("tr").match(/[a-zçğıöşüâîû]{4,}/g) || []), b = [...new Set(w)].filter(x => sozMap.has(x));
  return [() => { const x = sec(b); return x && { s: `Bu sayfada “<b>${esc(x)}</b>” geçiyor. Sözlükte şöyle yazıyor: ${esc(sozMap.get(x))}`, h: "oku" }; }, () => ({ s: sec(["Şşş, çok heyecanlı! Sence şimdi ne olacak?", "Bu sayfayı bitirince bana bir cümleyle anlat.", "Gözlerini dinlendir, sonra devam edelim."]), h: "oku" })];
}
function oyunlarda() {
  const m = A("a.oy-karo").map(a => [yaz(a.querySelector("b")), yaz(a.querySelector("small")), a.hash]), x = sec(m), f = () => { const x = sec(m); return x && soru(`Hangi oyun? “${esc(x[1])}”`, x[0], kar(m).slice(0, 5).map(y => y[0]), "", f); }; if (!x) { const p = yaz(A(".oy-kapak p")[0]); return [() => p && { s: `${sec(["Kural basit:", "Hatırlatayım:"])} ${esc(p)} ${sec(["Hazırsan başla!", "Rekor senin olsun!", "Ben tezahürata hazırım!"])}`, h: "zipla" }, () => ({ s: "Ben hakem olayım mı? Torpil yapmam… Belki azıcık!", r: "gulen", d: [["Torpil yok", ["Adaletli oyuncu! Saygı duydum."], "gulen"], ["Yap", ["Hakem kurulu beni atar!"], "saskin"]] })]; }
  return [() => ({ s: `Bugün <b>${esc(x[0])}</b> oynayalım mı? ${esc(x[1])}`, h: "zipla", d: [["Oyna", x[2]], ["Başka öner", () => { const y = sec(m); return { s: `O zaman <b>${esc(y[0])}</b>! ${esc(y[1])}`, h: "zipla", d: [["Oyna", y[2]]] }; }]] }), f];
}
// ---- Çalışma sayfaları
const yuzdeler = () => A(".cl").map(e => yaz(e).match(/^(.+?)\s*%(\d+)/)).filter(Boolean).map(x => [x[1], +x[2]]).sort((a, b) => b[1] - a[1]);
const SABIT = {
  ilerleme: () => { const y = yuzdeler(), s = y.at(-1); return [() => y[0] && { s: `En ileride olduğun ders <b>${esc(y[0][0])}</b>, %${y[0][1]}. Alkışlar sana!`, r: "gururlu", h: "zipla" }, () => { const d = s && DERS.find(d => d.ad === s[0]); return d && { s: `<b>${esc(s[0])}</b> biraz seni bekliyor, %${s[1]}. Bugün bir konu okuyalım mı?`, h: "dusun", d: [["Dersi aç", "#" + d.id]] }; }]; },
  yanlislar: () => { const l = Object.entries(App.durumS().w || {}).filter(x => x[1]?.[1]).map(x => App.SORU[x[0]]).filter(Boolean); return l.length ? [bankaSor(l, "Bunu daha önce kaçırmıştın: "), () => ({ s: `Listende ${l.length} soru var. Her gün üç tanesini çözsen kısa sürede biter!`, h: "selam", d: [["Bana sor", bankaSor(l)]] })] : [() => ({ s: "Listen bomboş! Ya hiç yanlışın yok ya da hepsini düzelttin.", r: "gururlu" })]; },
  deneme: () => [() => ({ s: sec(["Denemede takıldığın soruyu bekletme, geç; sonra dön.", "Başlamadan su iç, derin nefes al. Hazırsın!", "Süreyi görünce heyecanlanma. Saat de senden heyecanlı!"]), h: "selam" }), Z.banka],
  sor: () => [() => { const s = sec(["Yanardağ nasıl patlar?", "Gökkuşağı neden oluşur?", "Atatürk nerede doğdu?", "Kesir nedir?", "Balinalar nasıl nefes alır?"]); return { s: `Ne soracağını bulamadın mı? Şunu dene: <b>${s}</b>`, h: "dusun" }; }, () => ({ s: "Aklına takılan her şeyi yazabilirsin. Saçma soru yoktur!", h: "selam" })],
  sohbet: () => [() => ({ s: sec(["Mesaj yazarken kibar ol; karşında gerçek bir insan var.", "Adresini, telefonunu ve şifreni kimseye yazma. Bana bile!", "Biri seni üzerse öğretmenine ya da ailene söyle; şikâyet düğmesi de var."]), h: "selam" })],
  profil: () => [() => ({ s: sec(["Profil resmini değiştirmek ister misin? Ben her gün kıyafet değiştiriyorum!", "Rozetlerin çoğalıyor mu? Ben vitrin olsam kıskanırdım."]), h: "don", giy: true })],
  istek: () => [() => ({ s: "Aklındaki yeniliği yaz, CaN okusun. Ben de bir istek yazdım: Daha çok şapka!", h: "zipla" })],
  kilavuz: () => [() => ({ s: "Kılavuzu okuyan ilk kişi sen olabilirsin. Madalya hazırlıyorum!", r: "gururlu" })],
  yenilikler: () => [() => { const x = sec(A("li").map(yaz).filter(x => x.length > 30 && x.length < 170)); return x && { s: `Bunu gördün mü? ${esc(x)}`, h: "zipla" }; }],
  gorunum: () => [() => ({ s: "Renkleri değiştir bakalım, hangisi bana yakışıyor?", h: "don", giy: true, d: [["Ayarı aç", "kis"]] })],
};
SABIT.uyeler = SABIT.rehber = SABIT.canli = () => [() => ({ s: "Arkadaşına bir selam yolla. Bir “merhaba” günü güzelleştirir!", h: "selam" })];
function anada() {
  const a = document.querySelector("#app .hk.ana"), k = KONU[a?.hash?.slice(1)], g = A(".dugum a,a.dugum").map(e => [e.hash, KONU[e.hash.slice(1)]]).filter(x => x[1]), d = sec(DERS);
  return [() => k && { s: `En son <b>${esc(k.ad)}</b> konusundaydık. Kaldığımız yerden devam edelim mi?`, h: "oku", d: [["Devam", "#" + k.id], ["Bana sor", bankaSor(k.s)]] }, () => ({ s: `Rafta <b>${esc(d.ad)}</b> kitabı bana göz kırptı!`, h: "zipla", d: [["Aç bakalım", "#" + d.id], ["Soru sor", bankaSor(d.u.flatMap(u => u.k).flatMap(t => t.s), `<b>${esc(d.ad)}:</b> `)]] }), () => { const x = sec(g); return x && { s: `Şu konu dikkatimi çekti: <b>${esc(x[1].ad)}</b>. Sen ne dersin?`, h: "dusun", d: [["Bakalım", x[0]]] }; }];
}
function uretec() {
  const y = yol(), t = KONU[y], d = DERS.find(x => x.id === y);
  if (t) return konuda(t); if (d) return derste(d); if (!y || y === "ana") return anada();
  if (y === "sozluk") return sozlukte(); if (y === "iller") return illerde(); if (/^il-/.test(y)) return ilde(); if (/^harita/.test(y)) return haritada(y); if (y === "tarih") return tarihte();
  if (y === "kitaplar") return kitaplarda(); if (/^kitap-/.test(y)) return kitapta(); if (/^oku-/.test(y)) return okurken(); if (/^oyun/.test(y)) return oyunlarda();
  return SABIT[y.split("-")[0]]?.() || [];
}
/** Açık sayfaya uygun kıyafet. */
const kiyafet = () => { const y = yol(), d = KONU[y]?.ders || DERS.find(x => x.id === y); return d ? DERSKIY[d.id] : KIYAFET.find(x => x[0].test(y))?.[1]; };
/** Açık sayfadan bir söz ya da soru; sayfada uygun bir şey yoksa null. */
App.sayfaSoz = () => { for (const f of kar(uretec())) { let x; try { x = f(); } catch { continue; } if (x?.s && (x.tur === "soru" || Z.taze(x.s))) { const g = kiyafet(); return { ...x, giy: x.giy || g || undefined, hep: x.tur === "soru" }; } } return null; };
App.sayfaVar = () => uretec().length > 0;
// ---- Yapılanlara tepki
const TEPKI = [
  ['#kps [data-k="sinif4-tema"][data-v="dark"]', ["Işıkları kim kapattı? Gözlerim parlıyor mu?", "Gece modu! Fısıldayarak konuşayım."], "saskin"], ['#kps [data-k="sinif4-tema"][data-v=""]', ["Oh, güneş açtı!", "Gözlerim kamaştı! Güneş gözlüğüm nerede?"], "gulen"], ['#kps [data-k="sinif4-renk"]', ["Bu renk sana çok yakıştı!", "Vay, içim açıldı! Ben de boyanayım mı?"], "gulen"],
  [".madde [data-f]", ["Güzel sözcük! Sakladım.", "Sözcük hazinene bir tane daha!"], "gulen"], [".pay", ["Paylaşmak güzeldir! Arkadaşın da öğrensin."], "gulen"], ["#ist-y,#istek-gonder", ["Fikrin CaN'a uçuyor!"], "gulen"], [".sira [data-t],.serit.harfler button", ["Hımm, bu harfte neler varmış bakalım!"], ""],
];
let sonTepki = 0;
document.addEventListener("click", e => {
  const x = TEPKI.find(t => e.target.closest?.(t[0])); if (!x || Date.now() - sonTepki < 45e3) return;
  setTimeout(() => { if (App.atacUygun?.()) { sonTepki = Date.now(); App.atacYaz({ s: sec(x[1]), r: x[2], h: "zipla" }); } }, 350);
});
}
