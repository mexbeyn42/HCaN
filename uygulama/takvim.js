// Takvim: iftar ve imsak vakti hesabı, dinî ve resmî günler, uyku saati, bildirim planı. Vakitler cihazda hesaplanır; seçili yer hiçbir yere gönderilmez.
{
const R = Math.PI / 180, sn = Math.sin, cs = Math.cos;
/** Güneşin verilen açıya geldiği an (akşam: +1, sabah: -1), dakikaya yuvarlanmamış Date. */
function gunes(e, b, g, aci, yon) {
  let t = Date.UTC(g.y, g.a - 1, g.g, 12) - b * 24e4;
  for (let i = 0; i < 4; i++) {
    const n = t / 864e5 + 2440587.5 - 2451545, L = (280.46 + .9856474 * n) * R, m = (357.528 + .9856003 * n) * R, l = L + (1.915 * sn(m) + .02 * sn(2 * m)) * R, eg = (23.439 - 4e-7 * n) * R, sap = Math.asin(sn(eg) * sn(l));
    let za = (L - Math.atan2(cs(eg) * sn(l), cs(l))) / R; za = ((za + 180) % 360 + 360) % 360 - 180; // zaman denklemi, derece
    const c = (sn(aci * R) - sn(e * R) * sn(sap)) / (cs(e * R) * cs(sap)); if (Math.abs(c) > 1) return null;
    t = Date.UTC(g.y, g.a - 1, g.g, 12) - b * 24e4 - za * 24e4 + yon * Math.acos(c) / R * 24e4;
  }
  return t;
}
const dk = t => t && new Date(Math.round(t / 6e4) * 6e4);
/** Diyanet'in yöntemi: imsak 18 derece, akşam gün batımı + 7 dakika. Yayımlanan saatlerle karşılaştırıldı (İstanbul, Ankara, Erzurum). */
const vakit = (e, b, g) => ({ imsak: dk(gunes(e, b, g, -18, -1)), aksam: dk(gunes(e, b, g, -.833, 1) + 7 * 6e4) });
App.vakitAl = vakit;

// ---- Günler. Dinî günler Diyanet'in 2027 takvimindendir; her yıl yenisi eklenir (sonrası tahmin edilmez).
const { ayar, esc, zeka: Z } = App, sec = l => l[Math.floor(Math.random() * l.length)], iki = n => String(n).padStart(2, "0");
const RAMAZAN = [["2027-02-08", "2027-03-08"]];
/** tarih: [ad, tür, bildirim yazısı] */
const DINI = {
  "2027-01-04": ["Miraç Kandili", "kandil"], "2027-01-22": ["Berat Kandili", "kandil"], "2027-03-05": ["Kadir Gecesi", "kandil"], "2027-08-13": ["Mevlit Kandili", "kandil"],
  "2027-03-08": ["Ramazan Bayramı arifesi", "arife"], "2027-03-09": ["Ramazan Bayramı", "seker", 1], "2027-03-10": ["Ramazan Bayramı", "seker", 2], "2027-03-11": ["Ramazan Bayramı", "seker", 3],
  "2027-05-15": ["Kurban Bayramı arifesi", "arife"], "2027-05-16": ["Kurban Bayramı", "kurban", 1], "2027-05-17": ["Kurban Bayramı", "kurban", 2], "2027-05-18": ["Kurban Bayramı", "kurban", 3], "2027-05-19": ["Kurban Bayramı", "kurban", 4],
};
const RESMI = { "01-01": ["Yeni yıl", "yilbasi"], "12-31": ["Yılbaşı gecesi", "yilbasi"], "04-23": ["23 Nisan Ulusal Egemenlik ve Çocuk Bayramı", "milli"], "05-01": ["Emek ve Dayanışma Günü", "emek"], "05-19": ["19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı", "milli"], "07-15": ["Demokrasi ve Millî Birlik Günü", "resmi"], "08-30": ["30 Ağustos Zafer Bayramı", "milli"], "10-29": ["29 Ekim Cumhuriyet Bayramı", "milli"], "11-10": ["10 Kasım", "anma"] };
const gunu = d => ({ y: d.getFullYear(), a: d.getMonth() + 1, g: d.getDate() }), anah = d => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`, ekle = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const ramazanMi = d => RAMAZAN.find(([a, b]) => anah(d) >= a && anah(d) <= b), kacinci = d => { const r = ramazanMi(d); return r ? Math.round((Date.UTC(...anah(d).split("-").map((x, i) => i === 1 ? x - 1 : +x)) - Date.parse(r[0])) / 864e5) + 1 : 0; };
/** O günün özel günleri: [{ ad, tur, gun }] */
const gunler = d => [DINI[anah(d)], RESMI[anah(d).slice(5)]].filter(Boolean).map(([ad, tur, gun]) => ({ ad, tur, gun }));
const yeri = () => App.konumAl?.() || { ad: "", e: 39.93, b: 32.86 }, saat = d => d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
const kac = dk => dk >= 60 ? `${Math.floor(dk / 60)} saat${dk % 60 ? ` ${dk % 60} dakika` : ""}` : `${Math.max(1, dk)} dakika`;
const secim = () => ayar.get("bilgin-takvim") || "", bugunV = d => vakit(yeri().e, yeri().b, gunu(d)), ogr = () => !App.uye || App.uye.rol === "ogrenci";
const gece = d => d.getHours() >= 21 || d.getHours() < 5, tatilMi = d => { const y = d.getHours() < 5 ? d : ekle(d, 1); return [0, 6].includes(y.getDay()) || d.getMonth() === 6 || d.getMonth() === 7 || gunler(y).some(x => /seker|kurban|milli|yilbasi/.test(x.tur)); };

// ---- Bildirim planı: önümüzdeki 30 gün; "ic" yalnız uygulama açıkken söylenir (gece yarısı telefon çalmaz). Yazılar yalnız bu cihazda durur; sunucuya yalnız saatler gider.
function plan(simdi = new Date()) {
  const L = [], s = secim(), at = (t, b, m, y, ic) => { if (t > simdi) L.push({ t: Math.round(+t / 1000), b, m, y, ...(ic && { ic }) }); }; if (s === "kapali") return L;
  const yad = yeri().ad;
  for (let i = 0; i < 31; i++) {
    const d = ekle(simdi, i), sa = (h, m) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
    if (ramazanMi(d)) {
      const v = bugunV(d); at(new Date(v.aksam - 30 * 6e4), "İftara 30 dakika kaldı", `${yad}: Akşam ezanı ${saat(v.aksam)}.`, "iftar"); at(new Date(v.aksam - 5 * 6e4), "İftara 5 dakika kaldı", "Sofraya buyurun!", "iftar"); at(v.aksam, "Akşam ezanı okunuyor", `${yad}, ${saat(v.aksam)}. Hayırlı iftarlar!`, "iftar");
      if (s === "sahur") { at(new Date(v.imsak - 50 * 6e4), "Sahur vakti", `${yad}: İmsak ${saat(v.imsak)}.`, "sahur"); at(new Date(v.imsak - 10 * 6e4), "İmsaka 10 dakika kaldı", `${yad}, ${saat(v.imsak)}.`, "sahur"); }
    }
    for (const x of gunler(d)) {
      if (x.tur === "kandil") at(sa(18, 0), x.ad, x.ad === "Kadir Gecesi" ? "Kadir Gecen mübarek olsun!" : "Kandilin mübarek olsun!", "gun");
      else if (/seker|kurban/.test(x.tur) && x.gun === 1) at(sa(9, 30), `${x.ad} kutlu olsun!`, "Büyüklerini aramayı unutma.", "gun");
      else if (x.tur === "milli") at(sa(10, 0), `${x.ad} kutlu olsun!`, "Bayrağını astın mı?", "gun");
      else if (x.tur === "anma") at(sa(9, 0), "10 Kasım", "Saat 09.05'te Atatürk'ü saygı ve özlemle anıyoruz.", "gun");
      else if (x.ad === "Yeni yıl") at(sa(0, 0), "Mutlu yıllar!", `Hoş geldin ${d.getFullYear()}!`, "yil", 1), at(sa(10, 0), "Mutlu yıllar!", `${d.getFullYear()} sana sağlık, neşe ve bol bol bilgi getirsin.`, "yil");
    }
  }
  return L.sort((a, b) => a.t - b.t);
}
/** Planı hizmet betiği okuyabilsin diye önbelleğe, saatlerini de (telefon bildirimi açıksa) sunucuya yazar. */
async function planYaz(zorla) {
  if (!("caches" in window) || !("serviceWorker" in navigator)) return; const L = plan().filter(x => !x.ic), im = JSON.stringify(L.map(x => [x.t, x.b]));
  try { await (await caches.open("bilgin-plan")).put("plan.json", new Response(JSON.stringify(L))); } catch { return; }
  try {
    if (!App.uye || !App.parca?.SB || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const a = await (await navigator.serviceWorker.getRegistration())?.pushManager?.getSubscription(); if (!a) return;
    const iz = App.uye.id + a.endpoint.slice(-24) + im; if (!zorla && ayar.get("bilgin-plan") === iz) return;
    const { error } = await App.parca.SB.rpc("emir_bildirim", { i: "plan", v: { e: a.endpoint, z: L.map(x => x.t) } }); if (!error) ayar.set("bilgin-plan", iz);
  } catch {}
}
App.takvimPlan = plan; App.takvimYaz = planYaz; setTimeout(planYaz, 9000); setInterval(planYaz, 36e5); addEventListener("bilgin-takvim", () => planYaz(true));

// ---- Uygulama açıkken: vakti gelince Ataç söyler; sayfa arka plandaysa telefona bildirim düşer.
const OKU = [["Hayırlı iftarlar", ["Allah kabul etsin! Afiyet olsun.", "Sana da! Bir hurma da benim için."], "gulen"]];
// Yerini seçmemiş kullanıcıya hatırlatılır: iftar her yerde başka saattedir.
const yerD = d => ayar.get("emir-konum") ? d : [["Yerimi seç", "#gorunum"], ...d];
const planSoz = x => x.y === "iftar" ? { s: `<b>${x.b}${/kaldı/.test(x.b) ? "!" : "."}</b> ${esc(x.m)}`, sahne: "ramazan", r: "", d: /ezan/.test(x.b) ? OKU : [["Sofra hazır mı?", ["Ben kaşıkları dizdim! Küçük bir yardım büyük sevaptır."], "gulen"]] } : x.y === "yil" ? { s: `<b>${x.b}</b> ${esc(x.m)}`, sahne: "yilbasi", r: "", d: [["Mutlu yıllar Ataç!", ["Sana da! Bu yıl da birlikteyiz."], "ask"]] } : x.y === "sahur" ? { s: `<b>${x.b}.</b> ${esc(x.m)}`, giy: { sapka: "uyku", gozluk: 0, giysi: "pijama", pelerin: false }, r: "uyku" } : null;
let sonDenk = Date.now();
setInterval(() => {
  const s = Date.now(), L = plan(new Date(Math.max(sonDenk, s - 12e4))).filter(x => x.t * 1000 <= s); sonDenk = s; const x = L.at(-1); if (!x) return;
  if (document.hidden) { if (!x.ic && typeof Notification !== "undefined" && Notification.permission === "granted") navigator.serviceWorker?.getRegistration().then(r => r?.showNotification(x.b, { body: x.m, icon: "ikon/okul3-192.png", badge: "ikon/okul3-192.png", tag: "plan-" + x.t })).catch(() => {}); return; }
  const y = planSoz(x) || soz(); if (y && App.atacUygun?.()) { App.haber?.cal("mesaj"); App.atacYaz(y); }
}, 15e3);

// ---- Ataç'ın takvim sözleri
const NOEL = { sapka: "noel", gozluk: 0, giysi: "noel", pelerin: false }, YATAK = { sapka: "uyku", gozluk: 0, giysi: "pijama", pelerin: false };
const yatti = ["Aferin! Tatlı rüyalar. Yarın kaldığımız yerden devam ederiz.", "İyi geceler! Ben de yorganı çekiyorum. Zzz…"];
let uyari = 0;
/** 21.00'den sonra öğrenciyi uykuya yollar; saat ilerledikçe ve söz dinlenmedikçe ısrar eder. */
function uyku(d = new Date()) {
  if (!ogr() || !gece(d)) return null; const h = d.getHours(), t = tatilMi(d), gec = h >= 23 || h < 5, u = uyari++, sa = saat(d), dd = [["Tamam, yatıyorum", () => { uyari = 0; ayar.set("bilgin-yatti", String(Date.now())); return { s: sec(yatti), giy: YATAK, r: "uyku", h: "" }; }], ["Beş dakika daha", () => ({ s: sec(["Beş dakika dedin, saatimi kurdum! Tık tık…", "Hıh, o beş dakikaları bilirim ben! Sayıyorum.", "Peki. Ama dişlerini fırçalayarak geçir!"]), r: u > 1 ? "kizgin" : "saskin", h: "" })]];
  const L = gec ? [`Saat <b>${sa}</b>! Bu saatte baykuşlar bile esniyor. Haydi yatağa!`, `Çok geç oldu, <b>${sa}</b>. Ekranı kapat, gözlerini de kapat!`, `Hâlâ burada mısın? Saat <b>${sa}</b>. Uykusuz beyin öğrendiklerini unutur!`, `Işığı söndürüyorum! Üç… iki… bir… Yatak seni bekliyor.`]
    : t ? [`Saat <b>${sa}</b>. Yarın tatil ama uykunun tatili olmaz! Yavaş yavaş hazırlan.`, `Tatilde bile erken yatan, güne neşeli başlar. Saat <b>${sa}</b> oldu.`, `Dişler fırçalandı mı? Saat <b>${sa}</b>, uyku yaklaşıyor.`]
    : u < 1 ? [`Saat <b>${sa}</b> oldu. Artık uyku vakti, yarın okul var!`, `Haaaf… Saat <b>${sa}</b>. Çantanı hazırla, dişlerini fırçala, doğru yatağa!`]
    : [`Yine ben! Saat <b>${sa}</b>. Hani yatıyordun?`, `Saat geç oldu, <b>${sa}</b>. Yarın gözlerin kapanmasın, artık uyu!`, `Uyku saatin geçiyor! Senin yaşında 9-12 saat uyku gerekir.`, `Bak, pijamalarımı giydim, seni bekliyorum. Saat <b>${sa}</b>!`];
  return { s: sec(L), giy: YATAK, r: u > 2 && !t ? "kizgin" : gec ? "kizgin" : "uyku", h: "", d: dd, hep: 1, tur: "uyku" };
}
function gunSoz(d = new Date()) {
  const L = [], G = gunler(d), a = d.getMonth() + 1, g = d.getDate(), v = ramazanMi(d) && bugunV(d), n = kacinci(d), kl = v && Math.ceil((v.aksam - d) / 6e4), yad = esc(yeri().ad);
  for (const x of G) {
    if (x.tur === "milli") L.push({ s: `${x.ad} kutlu olsun!`, sahne: "milli", d: [["Kutlu olsun!", ["Yaşasın! Bayrağımız hep dalgalansın.", "Birlikte marş söyleyelim mi?"], "heyecan"]] }, { s: /23/.test(x.ad) ? "Atatürk bu bayramı çocuklara armağan etti. Dünyada çocuklara armağan edilen ilk bayramdır!" : /19 M/.test(x.ad) ? "Mustafa Kemal 19 Mayıs 1919'da Samsun'a çıktı ve Millî Mücadele başladı." : /30/.test(x.ad) ? "Büyük Taarruz 30 Ağustos 1922'de zaferle sonuçlandı." : "Cumhuriyet 29 Ekim 1923'te ilan edildi. Yönetimi millet seçer!", sahne: "milli" });
    if (x.tur === "anma") L.push({ s: "Bugün 10 Kasım. Atatürk'ü saygı ve özlemle anıyoruz.", sahne: "anma" }, { s: "Atatürk 10 Kasım 1938'de, saat dokuzu beş geçe aramızdan ayrıldı. Fikirleri bizimle.", sahne: "anma" }, { s: "“Yurtta sulh, cihanda sulh.” Mustafa Kemal Atatürk", sahne: "anma" });
    if (x.tur === "kandil") L.push({ s: `Bugün <b>${x.ad}</b>. ${x.ad === "Kadir Gecesi" ? "Gecen" : "Kandilin"} mübarek olsun!`, sahne: "kandil", d: [["Senin de", ["Sağ ol! Kandil simidini bölüşelim mi?"], "sev"]] }, { s: "Bugün büyüklerini arayıp kandilini kutladın mı? Çok sevinirler!", sahne: "kandil", d: [["Aradım", ["Ne güzel! Gönülleri aldın."], "gulen"], ["Şimdi ararım", ["Haydi, ben beklerim."], "gulen"]] });
    if (x.tur === "seker") L.push({ s: `Ramazan Bayramı'n kutlu olsun! ${x.gun}. gün.`, sahne: "bayram", d: [["Şeker ver", ["Buyur! Ama akşam dişler fırçalanacak."], "gulen"], ["Bayramın kutlu olsun", ["Senin de! Elini değil, gözlerinden öperim."], "ask"]] }, { s: "Kaç kapı çaldın, kaç şeker topladın? Ben üç tane yedim, telim yapış yapış!", sahne: "bayram" });
    if (x.tur === "kurban") L.push({ s: `Kurban Bayramı'n kutlu olsun! Paylaşmak ne güzel.`, sahne: "bayram", d: [["Kutlu olsun!", ["Sofralar bol, gönüller hoş olsun!"], "ask"]] }, { s: "Bayram, uzaktakini aramak, küsleri barıştırmak demek. Bugün kimi mutlu ettin?", sahne: "bayram" });
    if (x.tur === "arife") L.push({ s: `Bugün ${x.ad}. Bayramlıklar hazır mı? Ben üç şapka denedim!`, giy: true, h: "don", d: [["Hazır", ["Yarın çok şık olacağız!"], "heyecan"]] });
    if (x.tur === "emek") L.push({ s: "Bugün Emek ve Dayanışma Günü. Çalışan bütün büyüklerin eline sağlık!", kr: "usta" });
    if (x.tur === "resmi") L.push({ s: `Bugün ${x.ad}, resmî tatil.`, h: "selam" });
  }
  if (a === 12 && g >= 20) { const k = 31 - g; L.push(k ? { s: `Ho ho ho! Yeni yıla <b>${k + 1}</b> gün kaldı. Bir dilek tuttun mu?`, giy: NOEL, h: "zipla", d: [["Tuttum", ["Kimseye söyleme, yıldızlara fısılda!"], "gulen"], ["Hediyem nerede?", ["Çuvalıma bakıyorum… Bir ataç, bir silgi, bir kucak sevgi!"], "ask"]] } : { s: `Yılın son günü! ${d.getFullYear() + 1}'e <b>${kac(Math.ceil((new Date(d.getFullYear() + 1, 0, 1) - d) / 6e4))}</b> kaldı.`, sahne: "yilbasi", d: [["Heyecanlıyım", ["Ben de! Geri sayımı birlikte yapalım."], "heyecan"]] }, { s: "Noel Baba kılığına girdim! Bacadan inerken sıkıştım, telimi açtılar.", giy: NOEL, h: "don", d: [["Ho ho ho!", ["Ho ho ho! Çok iyi yaptın."], "gulen"]] }, { s: "Bu yıl öğrendiğin en güzel şey neydi? Yaz bana!", giy: NOEL, h: "dusun" }); }
  if (a === 1 && g <= 2) L.push({ s: `Mutlu yıllar! <b>${d.getFullYear()}</b> sana sağlık ve neşe getirsin.`, sahne: "yilbasi", d: [["Sana da!", ["Teşekkürler! İlk dileğim: Bol bol sohbet."], "ask"]] }, { s: "Yeni yıl kararım: Günde bir konu, bir gülümseme. Seninki ne?", giy: NOEL, h: "dusun" });
  if (v) {
    if (kl > 0 && kl <= 180) L.push({ s: `İftara <b>${kac(kl)}</b> kaldı. ${yad}, akşam ezanı <b>${saat(v.aksam)}</b>.`, sahne: "ramazan", hep: 1, d: yerD(OKU) });
    else if (kl <= 0 && kl > -90) L.push({ s: "Hayırlı iftarlar! Çorba içildi mi? Pideden bir lokma bana!", sahne: "ramazan", d: OKU });
    L.push({ s: `Bugün Ramazan'ın <b>${n}.</b> günü. Oruç tutan da tutmayan da aynı sofrada buluşur!`, sahne: "ramazan" }, { s: "Ramazan'da sofrayı kurmaya yardım et, pideyi sıcak getir. En tatlı görev!", sahne: "ramazan" }, { s: "Mahya, minareler arasına ışıklarla yazılan yazıdır. Sen olsan ne yazardın?", sahne: "kandil", d: [["Hoş geldin Ramazan", ["En klasik, en güzel!"], "gulen"], ["Seni seviyorum", ["Bütün şehir gülümserdi!"], "ask"]] }); if (kl > 180) L.push({ s: `Bugün iftar <b>${saat(v.aksam)}</b>'de, ${yad}.`.replace("'de", ""), h: "selam" });
  }
  // Yaklaşan gün
  for (let i = 1; i <= 7; i++) { const y = gunler(ekle(d, i))[0]; if (y && !/anma|arife|resmi|emek|yilbasi/.test(y.tur) && !(y.gun > 1)) { L.push({ s: `<b>${y.ad}</b> ${i === 1 ? "yarın" : i + " gün sonra"}! Hazır mısın?`, h: "zipla" }); break; } }
  const r = RAMAZAN[0], kr = Math.round((Date.parse(r[0]) - Date.parse(anah(d))) / 864e5); if (kr > 0 && kr <= 50) L.push({ s: `Ramazan'a <b>${kr}</b> gün kaldı. İftar saatini sana ben haber vereceğim!`, h: "selam", d: [["Telefonuma da gelsin", bildirimAc]] });
  return L;
}
function bildirimAc() { return typeof Notification !== "undefined" && Notification.permission === "granted" && ayar.get("bilgin-plan") ? { s: "Telefon bildirimin zaten açık. Vakti gelince haber veririm!", r: "gulen" } : { s: App.uye ? "Mesajlar sayfasında “Bildirimleri aç” düğmesine bas. İftarı, kandili, bayramı telefonuna yollarım." : "Önce giriş yapmalısın; sonra telefonuna haber yollarım.", h: "selam", d: App.uye ? [["Oraya git", "#sohbet"]] : [] }; }
/** Şu anki saate ve güne göre söylenecek söz; yoksa null. */
function soz(d = new Date()) { const l = gunSoz(d).filter(x => x.hep || Z.taze(x.s)); return l.length ? sec(l) : null; }
App.takvim = {
  soz, uyku, plan, gunler, vakit: bugunV, ramazan: kacinci, bildirimAc,
  /** 10 Kasım'da şaka, kılık ve oyun sahnesi yapılmaz. */
  ciddi: (d = new Date()) => gunler(d).some(x => x.tur === "anma"), gece: () => ogr() && gece(new Date()) && Date.now() - (+ayar.get("bilgin-yatti") || 0) > 9e5, ozel: () => gunler(new Date()).length > 0 || kacinci(new Date()) > 0,
  /** “Saat kaç”, “bugün ne günü”, “iftar kaçta”, “bayram ne zaman” gibi soruların cevabı. */
  cevap(s) {
    const d = new Date(), v = bugunV(d), yad = esc(yeri().ad), kalan = t => kac(Math.ceil((t - d) / 6e4));
    if (/iftar|akşam ezanı|ezan (kaçta|ne zaman|okun)/.test(s)) { const w = v.aksam > d ? v : bugunV(ekle(d, 1)); return { s: `${v.aksam > d ? "Bugün" : "Yarın"} akşam ezanı <b>${saat(w.aksam)}</b> (${yad}). ${v.aksam > d ? `${kalan(w.aksam)} var.` : ""} Hesapla bulunur, bir dakika oynayabilir; camiden ezanı da dinle.`, ...(ramazanMi(d) ? { sahne: "ramazan" } : { h: "selam" }), d: yerD([["Telefonuma haber ver", bildirimAc]]) }; }
    if (/sahur|imsak/.test(s)) { const w = v.imsak > d ? v : bugunV(ekle(d, 1)); return { s: `İmsak <b>${saat(w.imsak)}</b> (${yad}).`, h: "selam" }; }
    if (/saat kaç/.test(s)) return gece(d) && ogr() ? uyku(d) : { s: `Saat <b>${saat(d)}</b>. ${sec(["Zaman ne çabuk geçiyor!", "Tam konuşma vakti!", "Yelkovanı ben ittim."])}`, h: "selam" };
    if (/(bugün (günlerden ne|ayın kaçı|ne günü|hangi gün)|tarih ne|günlerden ne)/.test(s)) { const g = gunler(d)[0]; return { s: `Bugün <b>${d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" })}</b>.${g ? ` ${g.ad}!` : ""}`, h: "selam" }; }
    if (/(ne zaman|kaç gün)/.test(s)) {
      const ara = /ramazan bayram|şeker bayram/.test(s) ? /^Ramazan Bayramı$/ : /kurban/.test(s) ? /^Kurban Bayramı$/ : /kadir/.test(s) ? /Kadir/ : /mevli[dt]/.test(s) ? /Mevlit/ : /mira/.test(s) ? /Miraç/ : /berat/.test(s) ? /Berat/ : /kandil/.test(s) ? /Kandili|Kadir/ : /23 nisan|çocuk bayram/.test(s) ? /^23/ : /19 mayıs/.test(s) ? /^19/ : /30 ağustos|zafer/.test(s) ? /^30/ : /cumhuriyet|29 ekim/.test(s) ? /^29/ : /yılbaşı|yeni yıl/.test(s) ? /^Yeni yıl/ : /10 kasım/.test(s) ? /^10/ : /bayram|tatil/.test(s) ? /Bayramı$/ : null;
      const yaz = (ad, t, n) => ({ s: n ? `<b>${ad}</b> ${t.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" })}. <b>${n}</b> gün kaldı.` : `<b>${ad}</b> bugün!`, h: "zipla" });
      if (/ramazan/.test(s) && !/bayram/.test(s)) { if (ramazanMi(d)) return { s: `Ramazan'dayız! Bugün <b>${kacinci(d)}.</b> gün.`, sahne: "ramazan" }; for (let i = 0; i < 400; i++) if (ramazanMi(ekle(d, i))) return yaz("Ramazan", ekle(d, i), i); return null; }
      if (ara) { for (let i = 0; i < 366; i++) { const x = gunler(ekle(d, i)).find(x => ara.test(x.ad)); if (x) return yaz(x.ad, ekle(d, i), i); } return { s: "O günün tarihi daha bende yok. Diyanet'in yeni takvimi çıkınca öğreneceğim.", h: "dusun" }; }
    }
    return null;
  },
};
}
