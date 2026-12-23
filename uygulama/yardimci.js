// "Sor Bilgin": anahtarlı API kullanmaz. Cevabı önce işlem, sözlük ve ders notlarından bulur; yoksa Vikipedi'ye bakar.
{
const sade = s => String(s).toLocaleLowerCase("tr").replace(/[âîû]/g, c => ({ "â": "a", "î": "i", "û": "u" })[c]).replace(/\[\[.*?\]\]/g, " ");
const sozcukler = s => sade(s).replace(/['’]\p{L}+/gu, "").match(/[\p{L}\d]+/gu) || [];
const BOS = new Set("ne neden nedir nelerdir nasıl niçin niye kim kimdir hangi hangisi hangisidir kaç mi mı mu mü midir mıdır bir bu şu o ve ile de da için gibi demek demektir anlamı anlama gelir anlat anlatır mısın bana olan olarak denir şey var yok en çok az ya veya ben sen biz hakkında bilgi ver söyle lütfen acaba soru neyi neyin neye nelere nerede nereye zaman hesaplanır hesaplarız bulunur bulunuz yapılır yapar olur oldu eder".split(" "));
// Türkçe ekler yüzünden sözcüklerin ilk 5 harfi karşılaştırılır.
const kokler = s => [...new Set(sozcukler(s).filter(k => k.length > 1 && !BOS.has(k)).map(k => k.slice(0, 5)))];

// ---- İşlem
function hesapla(m) {
  let s = sade(m).replace(/(\d)\.(?=\d{3}\b)/g, "$1").replace(/(\d),(\d)/g, "$1.$2")
    .replace(/çarpı|kere|×/g, "*").replace(/(\d\s*)x(?=\s*\d)/g, "$1*").replace(/bölü|÷|:/g, "/").replace(/artı/g, "+").replace(/eksi|−/g, "-")
    .replace(/kaç(tır| eder| yapar)?|işleminin|işlemi|sonucu|nedir|hesapla|[?=]/g, "").trim();
  if (!/^[\d\s.+\-*/()]{3,60}$/.test(s) || !/\d\s*[+\-*/]\s*[\d(]/.test(s)) return;
  const l = s.match(/\d+(\.\d+)?|[+\-*/()]/g); let i = 0;
  const birim = () => { const t = l[i++]; if (t === "(") { const v = toplam(); if (l[i++] !== ")") throw 0; return v; } if (t === "-") return -birim(); if (!/^\d/.test(t)) throw 0; return +t; };
  const carpim = () => { let v = birim(); while (l[i] === "*" || l[i] === "/") { const o = l[i++], b = birim(); if (o === "/" && !b) throw 1; v = o === "*" ? v * b : v / b; } return v; };
  const toplam = () => { let v = carpim(); while (l[i] === "+" || l[i] === "-") { const o = l[i++], b = carpim(); v = o === "+" ? v + b : v - b; } return v; };
  const yaz = v => v.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
  try {
    const v = toplam(); if (i < l.length || !isFinite(v)) return;
    const ifade = l.map(t => ({ "*": "×", "/": "÷" })[t] || (/^\d/.test(t) ? yaz(+t) : t)).join(" ");
    const b = l.length === 3 && l[1] === "/" && Number.isInteger(+l[0]) && Number.isInteger(+l[2]) && +l[0] % +l[2];
    return { m: `${ifade} = ${b ? Math.floor(+l[0] / +l[2]) + ", kalan " + b : yaz(v)}` + (/[*\/]/.test(s) && /[+\-]/.test(s) ? "\nÖnce çarpma ve bölme, sonra toplama ve çıkarma yapılır. Parantez varsa o en önce yapılır." : "") };
  } catch (x) { if (x === 1) return { m: "Bir sayı sıfıra bölünemez." }; }
}

// ---- Sözlük
let sozler;
function sozluktenBul(m) {
  sozler ||= Object.entries(SOZLUK).flatMap(([tur, t]) => t.trim().split("\n").map(l => { const i = l.indexOf("="); return { tur, k: l.slice(0, i), v: l.slice(i + 1) }; }));
  const s = sade(m).replace(/[?!"“”.]/g, "").trim(), ing = /ingilizce/.test(s), turkce = /türkçe/.test(s);
  const ara = s.replace(/\b(ne demek(tir)?|ne anlama gelir|anlamı( ne(dir)?)?|ingilizce(si)?( ne demek(tir)?| ne(dir)?| nasıl (denir|söylenir))?|türkçe(si)?( ne demek(tir)?| ne(dir)?)?|sözcüğü(nün)?|kelimesi(nin)?|deyimi(nin)?|atasözü(nün)?|nedir|ne)\b/gu, " ").replace(/(^|[^\p{L}])(ingilizcesi?|türkçesi?|anlamı|sözcüğünün|kelimesinin)(?![\p{L}])/gu, "$1 ").replace(/['’]\p{L}+/gu, "").replace(/\s+/g, " ").trim();
  if (!ara) return;
  const es = /eş anlam/.test(s), zit = /(zıt|karşıt) anlam/.test(s);
  if (es || zit) {
    const k = s.replace(/(eş|zıt|karşıt) anlam\p{L}*|sözcüğünün|kelimesinin|nedir|ne\b|['’]\p{L}+/gu, " ").replace(/\s+/g, " ").trim(), tur = es ? "esanlam" : "zit";
    const x = sozler.find(x => x.tur === tur && (sade(x.k) === k || sade(x.v) === k));
    if (x) return { m: `"${k}" sözcüğünün ${es ? "eş" : "zıt"} anlamlısı: ${sade(x.k) === k ? x.v : x.k}`, baglar: [["sozluk", "Sözlüğü aç"]] };
    return;
  }
  const sonsuz = x => sade(x).replace(/\.$/, "");
  const bul = ing ? sozler.find(x => x.tur === "ingilizce" && sonsuz(x.v).split(", ").includes(ara)) || sozler.find(x => x.tur === "ingilizce" && sonsuz(x.k) === ara)
    : sozler.find(x => x.tur !== "esanlam" && x.tur !== "zit" && sonsuz(x.k) === ara && (turkce ? x.tur === "ingilizce" : true));
  if (bul) return { m: bul.tur === "ingilizce" ? `İngilizce "${bul.k}" = Türkçe "${bul.v}"` : `${bul.k}: ${bul.v}` };
}

// ---- Ders notları
let notlar, agirlik, kalan = [];
function hazirla() {
  notlar = [];
  for (const t of Object.values(KONU)) {
    const ad = new Set(kokler(t.ad));
    for (const x of [...t.a, ...t.ip]) notlar.push({ t, m: x.replace(/\[\[.*?\]\]/g, "").trim(), ad, bas: kokler(x).slice(0, 2), tanim: /denir|demektir|[dt][ıiuü]r\./.test(x), k: new Set(kokler(x)) });
  }
  const say = {}; for (const n of notlar) for (const k of new Set([...n.k, ...n.ad])) say[k] = (say[k] || 0) + 1;
  agirlik = k => Math.log(1 + notlar.length / (1 + (say[k] || 0)));
}
function dersBul(m) {
  if (!notlar) hazirla();
  const q = kokler(m); if (!q.length) return;
  const tum = q.reduce((n, k) => n + agirlik(k), 0);
  const sira = notlar.map(n => { let kapsam = 0, puan = 0; for (const k of q) { const ic = n.k.has(k), ust = n.ad.has(k); if (ic || ust) kapsam += agirlik(k); puan += agirlik(k) * ((ic ? 1 : 0) + (ust ? 0.6 : 0)); } puan *= 1 + (n.bas.some(k => q.includes(k)) ? 0.5 : 0) + (n.tanim && /nedir|ne demek/.test(sade(m)) ? 0.3 : 0); return { n, kapsam: kapsam / tum, puan: puan / (1 + n.k.size / 60) }; })
    .filter(x => x.kapsam >= 0.6).sort((a, b) => b.kapsam - a.kapsam || b.puan - a.puan);
  if (!sira.length) return;
  const t = sira[0].n.t, sec = sira.filter(x => x.n.t === t).slice(0, 2);
  kalan = sira.filter(x => !sec.includes(x)).slice(0, 12).map(x => x.n);
  const diger = [...new Set(kalan.map(n => n.t).filter(x => x !== t))].slice(0, 3);
  return { m: sec.map(x => x.n.m).join("\n\n"), baglar: [[t.id, "Konuyu aç: " + t.ad], ...diger.map(x => [x.id, "İlgili: " + x.ad])] };
}

// ---- Konular, testler ve uygulama yardımı
const ADLAR = { turkce: /türkçe/, matematik: /matematik/, fen: /\bfen\b|fen bilim/, sosyal: /sosyal/, ingilizce: /ingilizce/, din: /\bdin\b|din kültür/, insan: /insan hak/, trafik: /trafik/, sanat: /sanat|spor/ };
const dersSec = s => DERS.find(d => ADLAR[d.id]?.test(s));
const sec = l => l[Math.random() * l.length | 0];
function konuBul(s) {
  const q = kokler(s.replace(/konusu\p{L}*|konu|testi?\b|soru sor\p{L}*|bana|anlat\p{L}*|aç\b|çalışmak|istiyorum|beni|sına|et\b/gu, " ")); if (!q.length) return [];
  return Object.values(KONU).map(t => { const k = kokler(t.ad); return { t, n: q.filter(x => k.includes(x)).length / q.length }; }).filter(x => x.n >= 0.6).sort((a, b) => b.n - a.n || a.t.ad.length - b.t.ad.length).map(x => x.t);
}
function soruSor(s) {
  const t = konuBul(s)[0], d = dersSec(s), havuz = t ? t.s : (d ? d.u.flatMap(u => u.k) : Object.values(KONU)).flatMap(k => k.s);
  const uygun = havuz.filter(q => !q.q.includes("[["));
  if (!uygun.length) return;
  const q = sec(uygun);
  return { m: `${KONU[q.t].ad}\n${q.q}`, soru: q.k, sik: [...q.o].sort(() => Math.random() - 0.5) };
}
const YARDIM = [
  [/şifre/, "Şifreni Profilim sayfasındaki \"Şifre değiştir\" bölümünden değiştirebilirsin. Unuttuysan yöneticiye haber ver.", [["profil", "Profilim"]]],
  [/profil|takma ad|nick|resim.*(ekle|koy|değiş)|fotoğraf/, "Profilim sayfasından kare profil resmi, nick (takma ad), şube, sevdiğin ders, hedefin ve hakkında yazını ekleyebilirsin.", [["profil", "Profilim"]]],
  [/koyu tema|açık tema|karanlık|yazı boyu|yazıyı büyüt|görünüm/, "Tema ve yazı boyunu Profilim sayfasındaki Görünüm bölümünden seçebilirsin.", [["profil", "Profilim"]]],
  [/yanlış(larım| yaptığım)/, "Yanlış yaptığın sorular Yanlışlarım sayfasında toplanır. Doğru çözünce listeden çıkar.", [["yanlislar", "Yanlışlarım"]]],
  [/deneme/, "Deneme sayfasında hazır genel denemeler, ders denemeleri ve kendi hazırlayacağın denemeler var.", [["deneme", "Deneme"]]],
  [/harita/, "Haritalar sayfasında Türkiye bölgeleri, iklim, bitki örtüsü, komşularımız ve dünya haritası var.", [["harita", "Haritalar"]]],
  [/sözlük|sözlükte/, "Sözlükte Türkçe, deyim ve atasözü, İngilizce, teknoloji ve coğrafya terimleri, eş anlamlı, zıt anlamlı ve ders terimleri var. Sözcük testi de çözebilirsin.", [["sozluk", "Sözlük"]]],
  [/yönetici(ye|yle)|iletişim|mesaj|şikayet|öneri/, "Yöneticiye İletişim bölümünden mesaj yazabilirsin.", [["iletisim", "İletişim"]]],
  [/takip kodu|velim|annem.*gör|öğretmenim.*gör/, "Öğretmeninin ya da velinin verdiği takip kodunu Profilim sayfasına yazarsan çalışmalarını görebilir.", [["profil", "Profilim"]]],
  [/yükle|ana ekran|telefona (kur|indir)/, "Android'de Chrome menüsünden \"Ana ekrana ekle\", iPhone'da Safari'de Paylaş > \"Ana Ekrana Ekle\" seç.", [["profil", "Profilim"]]],
  [/sesli|seslendir|dinle(mek|yebilir)|okusun/, "Her konunun başında \"Sesli dinle\" düğmesi var; ders notunu Türkçe okur.", []],
  [/neler (sorabilirim|yapabilirsin)|ne yapabilirsin|yardım|kimsin/, "Ben Bilgin'in yardımcısıyım. Ders sorusu, işlem, birim çevirme, çevre ve alan, sözcük anlamı, eş ve zıt anlam sorabilirsin. \"Matematik testi\", \"fen konuları\", \"ne kadar çalıştım\" da yazabilirsin.", []]
];
const BIRIM = { mm: ["u", 1], milimetre: ["u", 1], cm: ["u", 10], santimetre: ["u", 10], m: ["u", 1000], metre: ["u", 1000], km: ["u", 1e6], kilometre: ["u", 1e6], g: ["k", 1], gram: ["k", 1], kg: ["k", 1000], kilogram: ["k", 1000], kilo: ["k", 1000], ton: ["k", 1e6], ml: ["s", 1], mililitre: ["s", 1], l: ["s", 1000], litre: ["s", 1000], saniye: ["z", 1], dakika: ["z", 60], saat: ["z", 3600], gün: ["z", 86400], hafta: ["z", 604800], kuruş: ["p", 1], lira: ["p", 100], tl: ["p", 100] };
const sayi = x => x.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
const YAZI1 = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"], YAZI10 = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
const uclu = n => [n > 99 ? (n > 199 ? YAZI1[n / 100 | 0] + " " : "") + "yüz" : "", YAZI10[n / 10 % 10 | 0], YAZI1[n % 10]].filter(Boolean).join(" ");
const okunus = n => !n ? "sıfır" : [n >= 1e6 ? uclu(n / 1e6 | 0) + " milyon" : "", n >= 1000 ? ((n / 1000 % 1000 | 0) === 1 ? "bin" : (n / 1000 % 1000 | 0) ? uclu(n / 1000 % 1000 | 0) + " bin" : "") : "", uclu(n % 1000)].filter(Boolean).join(" ");
function pratik(s) {
  let m;
  s = s.replace(/(\d)\.(?=\d{3}\b)/g, "$1");
  if ((m = s.match(/^(\d+(?:[.,]\d+)?) ?(\p{L}+) kaç (\p{L}+)(?:dir|tır|dır| eder| yapar)?\??$/u))) {
    const a = BIRIM[m[2]], b = BIRIM[m[3]]; if (a && b && a[0] === b[0]) return { m: `${sayi(+m[1].replace(",", "."))} ${m[2]} = ${sayi(+m[1].replace(",", ".") * a[1] / b[1])} ${m[3]}` };
  }
  if (/(kare|dikdörtgen)/.test(s) && /(çevre|alan)/.test(s)) {
    const n = (s.match(/\d+/g) || []).map(Number), kare = /kare/.test(s), a = n[0], b = kare ? n[0] : n[1];
    if (a && b) return { m: (/çevre/.test(s) ? `Çevre = ${kare ? `4 × ${a}` : `2 × (${a} + ${b})`} = ${sayi(2 * (a + b))} birim` : `Alan = ${a} × ${b} = ${sayi(a * b)} birimkare`) };
  }
  if ((m = s.match(/(\d+) ?(?:'?l[ea]r)? çarpım tablosu|(\d+)['’]?(?:ler|lar) çarpım/))) { const n = +(m[1] || m[2]); if (n <= 100) return { m: Array.from({ length: 10 }, (_, i) => `${n} × ${i + 1} = ${n * (i + 1)}`).join("\n") }; }
  if ((m = s.match(/^(\d{1,9}) .*(tek mi|çift mi)/))) return { m: `${m[1]} ${+m[1] % 2 ? "tek" : "çift"} sayıdır. Birler basamağı ${m[1].slice(-1)}.` };
  if ((m = s.match(/(\d{1,9}).*en yakın (onluğa|yüzlüğe|binliğe)/))) { const k = { onluğa: 10, yüzlüğe: 100, binliğe: 1000 }[m[2]]; return { m: `${sayi(+m[1])} sayısı en yakın ${m[2]} ${sayi(Math.round(+m[1] / k) * k)} olarak yuvarlanır.` }; }
  if ((m = s.match(/^(\d{1,9}) ?(sayısı)?.*(nasıl okunur|okunuşu|yazıyla|yazılışı)/))) return { m: `${sayi(+m[1])}: ${okunus(+m[1])}` };
  if ((m = s.match(/(\d+)['’]?\p{L}* (yarısı|çeyreği|iki katı|üç katı)/u))) { const k = { yarısı: 0.5, çeyreği: 0.25, "iki katı": 2, "üç katı": 3 }[m[2]]; return { m: `${m[1]} sayısının ${m[2]} ${sayi(+m[1] * k)}` }; }
  if (/saat kaç\??$/.test(s) && !/\d/.test(s)) return { m: "Şu an saat " + new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) };
  if (/bugün (günlerden|hangi gün|ayın kaçı|tarih)/.test(s)) return { m: "Bugün " + new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" }) };
}
// Kişinin kendi kayıtları; yöneticide üyelerle ilgili sorular da cevaplanır.
async function kayit(s) {
  const u = App.uye, { SB, dkYaz } = App.parca || {}; if (!u || !SB) return;
  const rpc = async i => { const { data, error } = await SB.rpc("emir", { i, v: {} }); if (error) throw error; return data; };
  try {
    if (/(kaç soru çözdüm|ne kadar (ders )?(çalıştım|dinledim)|kaç test çözdüm|başarım|durumum|istatistik)/.test(s)) {
      const o = (await rpc("ozet")).o;
      return { m: `Bugün çalışma: ${dkYaz(o.bugun)}\nToplam çalışma: ${dkYaz(o.sn)}\nDers dinleme: ${dkYaz(o.dinle)}\nCevaplanan soru: ${+o.cevap}\nÇözülen test: ${+o.test}\nBaşarı: ${+o.soru ? "%" + Math.round(o.dogru / o.soru * 100) : "henüz yok"}`, baglar: [["ilerleme", "İlerlemem"]] };
    }
    if (u.rol !== "yonetici") return;
    const sayim = /kaç (üye|öğrenci|veli|öğretmen)|üye sayısı|çevrim ?içi|onay bekle/.test(s), adli = /ne kadar|kaç (soru|test)|çalış|durum|başarı|kimdir|hakkında/.test(s);
    if (!sayim && !adli) return;
    const j = await rpc("uyeler"), L = j.l, acik = L.filter(x => j.simdi - x.son < 150);
    if (adli) {
      const x = L.filter(x => x.ad.length > 2 && s.includes(sade(x.ad).split(" ")[0])).sort((a, b) => s.includes(sade(b.ad)) - s.includes(sade(a.ad)));
      if (x.length) return { m: x.slice(0, 3).map(x => `${x.ad} (${x.rol}): bugün ${dkYaz(x.bugun)}, toplam ${dkYaz(x.sn)} çalışma, ${+x.cevap} soru, ${+x.test} test`).join("\n"), baglar: x.slice(0, 3).map(x => ["uye-" + x.id, x.ad + " ayrıntıları"]) };
    }
    if (/çevrim ?içi/.test(s)) return { m: acik.length ? `Şu an ${acik.length} kişi çevrim içi: ${acik.map(x => x.ad).join(", ")}` : "Şu an kimse çevrim içi değil.", baglar: [["cevrim", "Çevrim içi"]] };
    if (/onay bekle/.test(s)) { const b = L.filter(x => x.durum === "bekliyor"); return { m: b.length ? `${b.length} kişi onay bekliyor: ${b.map(x => x.ad).join(", ")}` : "Onay bekleyen yok.", baglar: [["panel", "Admin"]] }; }
    if (sayim) return { m: `Toplam ${L.length} üye: ${["ogrenci", "ebeveyn", "ogretmen", "yonetici"].map(r => `${L.filter(x => x.rol === r).length} ${{ ogrenci: "öğrenci", ebeveyn: "veli", ogretmen: "öğretmen", yonetici: "yönetici" }[r]}`).join(", ")}.`, baglar: [["panel", "Admin"]] };
  } catch { return { m: "Kayıtlara şu an ulaşılamadı." }; }
}
function uygulama(s) {
  if (/tarihte bugün/.test(s)) {
    const b = new Date(), k = String(b.getMonth() + 1).padStart(2, "0") + "-" + String(b.getDate()).padStart(2, "0");
    const L = [...App.tarih("turkiye"), ...App.tarih("dunya")].filter(o => o[0] === k);
    return { m: L.length ? L.map(o => o[1] + ": " + o[2]).join("\n") : "Bugün için kayıtlı bir olay yok. Yakın günlerdekilere sayfadan bakabilirsin.", baglar: [["tarih", "Tarihte bugün sayfası"]] };
  }
  if (/^(devam|daha( fazla)?|başka( bir şey)?)( anlat| bilgi)?[.!?]?$/.test(s)) {
    if (!kalan.length) return { m: "Bu konuda başka bilgi kalmadı. Yeni bir şey sorabilirsin." };
    const l = kalan.splice(0, 2); return { m: l.map(n => n.m).join("\n\n"), baglar: l.map(n => [n.t.id, "Konuyu aç: " + n.t.ad]) };
  }
  if (/(beni (test et|sına)|soru sor|testi? çöz|testi?\??$|quiz)/.test(s)) return soruSor(s);
  if (/kaç (konu|soru|ders) var/.test(s)) { const T = Object.values(KONU); return { m: `Uygulamada ${DERS.length} ders, ${T.length} konu ve ${T.reduce((n, t) => n + t.s.length, 0)} soru var.` }; }
  const d = dersSec(s);
  if (d && /(konu(lar)?ı?\b|üniteler|neler)/.test(s)) return { m: `${d.ad} dersinde ${d.u.flatMap(u => u.k).length} konu var:`, baglar: d.u.flatMap(u => u.k).map(t => [t.id, t.ad]) };
  if (/^dersler( neler)?\??$|hangi dersler/.test(s)) return { m: "Dersler:", baglar: DERS.map(d => [d.id, d.ad]) };
  if (/(konusu(nu)?|konu anlat|anlatır mısın|anlat$)/.test(s)) { const t = konuBul(s)[0]; if (t) return { m: t.a.slice(0, 4).join("\n").replace(/\[\[.*?\]\]/g, ""), baglar: [[t.id, "Konunun tamamı: " + t.ad]] }; }
}
// Soru bankasında neredeyse aynı soru varsa doğru cevabını verir.
function bankadan(s) {
  const q = kokler(s); if (q.length < 2) return;
  for (const t of Object.values(KONU)) for (const x of t.s) {
    if (/hangi|aşağıda|\[\[|___/i.test(x.q)) continue;
    const k = kokler(x.q); if (q.filter(a => k.includes(a)).length >= Math.max(2, q.length, k.length * 0.75)) return { m: `${x.q}\nCevap: ${x.o[0]}${x.y ? "\n" + x.y : ""}`, baglar: [[t.id, "Konuyu aç: " + t.ad]] };
  }
}

const TEHLIKE = /kendime zarar|kendimi (öldür|kes|as)|öldür(mek isti|eceğim|ücem|ecem|meyi)|öldürürüm|intihar|ölmek isti|ölsem|keşke ölse|yaşamak istemi|canıma kıy|zarar ver(mek|eceğ|iyor)|kaçırıl|takip ediyor|beni (döv|vur)|dövüyor|dövdü|bana vur|zorbalı|korkuyorum|dokunuyor|dokundu|tehdit/;
// ---- İnternet: uygulamada cevap yoksa Vikipedi ve Vikisözlük'ten bakar. Google sonuçları için güvenli arama bağlantısı verir.
// Aramaya yalnızca sorunun anahtar sözcükleri gider; kişisel bilgi içeren soru hiç gönderilmez.
const UYGUNSUZ = /(?:^|[^\p{L}])(seks(?!ek)|porn|erotik|mastürb|penis|vajina|tecavüz|fuhuş|uyuşturucu|esrar(?!\p{L})|eroin|kokain|kumar|bahis|bomba yap|silah yap|intihar)/u;
const google = q => "https://www.google.com/search?safe=active&hl=tr&q=" + encodeURIComponent(q);
function aramaSozu(m) {
  const s = sade(m).trim();
  if (TEHLIKE.test(s) || UYGUNSUZ.test(s) || /@|\d[\d ().-]{7,}\d/.test(s)) return "";
  const ad = sade(App.uye?.ad || "").split(" ").filter(x => x.length > 2);
  const k = sozcukler(s).filter(x => x.length > 1 && !BOS.has(x));
  return k.some(x => ad.includes(x)) ? "" : k.slice(0, 8).join(" ");
}
async function getir(site, q, ek) {
  const u = `https://${site}/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=3&gsrsearch=${encodeURIComponent(q)}&prop=extracts&explaintext=1&exlimit=3${ek}`;
  const d = new AbortController(), t = setTimeout(() => d.abort(), 7000);
  try { const j = await (await fetch(u, { signal: d.signal, referrerPolicy: "no-referrer", credentials: "omit" })).json(); return Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index); }
  finally { clearTimeout(t); }
}
App.internet = async m => {
  const q = aramaSozu(m);
  if (!q) return { m: "Bu soruyu internette aramıyorum. Bir büyüğüne sorabilirsin." };
  const dis = [[google(q), "Google'da ara (güvenli arama)"]];
  try {
    const k = kokler(q), ilgili = p => p.extract && !UYGUNSUZ.test(sade(p.title + " " + p.extract)) && k.some(x => sade(p.title + " " + p.extract.slice(0, 600)).includes(x));
    const p = (await getir("tr.wikipedia.org", q, "&exintro=1&exsentences=4")).find(ilgili);
    if (p) return { m: `${p.title}\n${p.extract.trim().slice(0, 700)}\n\nKaynak: Vikipedi. İnternet bilgisi yanlış olabilir; ders kitabınla karşılaştır.`, dis: [["https://tr.wikipedia.org/wiki/" + encodeURIComponent(p.title.replace(/ /g, "_")), "Vikipedi'de oku"], ...dis] };
    return { m: "Vikipedi'de uygun bir sonuç bulamadım. Google'da bir büyüğünle birlikte bakabilirsin.", dis };
  } catch { return { m: "İnternete şu an ulaşılamadı.", dis }; }
};
App.aranabilir = m => !!aramaSozu(m);
App.tarih = k => TARIH[k].trim().split("\n").map(l => l.split("|"));
App.tehlikeli = m => TEHLIKE.test(sade(m)) || UYGUNSUZ.test(sade(m));
App.cevapla = async m => {
  const s = sade(m).trim();
  if (TEHLIKE.test(s)) return { m: "Bunu yazman çok iyi oldu. Yalnız değilsin ve bu senin suçun değil. Hemen güvendiğin bir büyüğüne (annene, babana ya da öğretmenine) anlat. Acil bir tehlike varsa 112'yi ara." };
  if (UYGUNSUZ.test(s)) return { m: "Bu konuda konuşamam. Merak ettiğin bir şey varsa annene, babana ya da öğretmenine sor." };
  if (/^(merhaba|selam|günaydın|iyi günler|iyi akşamlar)[\s!.,]*(emir)?[\s!.]*$/.test(s)) return { m: "Merhaba! Ders sorusu, işlem ya da sözcük sorabilirsin. \"Neler sorabilirim\" yazarsan anlatırım." };
  if (/^(teşekkür|sağ ?ol)/.test(s)) return { m: "Rica ederim. Başka sorun olursa buradayım." };
  const yardim = () => { const y = /(nasıl|nerede|nereden|unuttum|değiş|ekle|neler|kimsin|yardım|nedir bu|yapabilir)/.test(s) && YARDIM.find(x => x[0].test(s)); return y ? { m: y[1], baglar: y[2] } : null; };
  await App.sozlukYukle?.();
  return await kayit(s) || pratik(s) || hesapla(m) || yardim() || uygulama(s) || sozluktenBul(m) || bankadan(s) || dersBul(m) ||
    (t => t.length ? { m: "Bununla ilgili konular:", baglar: t.slice(0, 5).map(t => [t.id, t.ad]) } : null)(konuBul(s)) ||
    { bulunamadi: 1, m: "Bunu uygulamada bulamadım. Daha kısa yazmayı dene (örnek: \"kesir nedir\"). İstersen İletişim bölümünden sorabilirsin.", baglar: [["iletisim", "İletişim"]] };
};
}
