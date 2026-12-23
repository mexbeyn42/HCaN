// Ataç: ara sıra sağ altta çıkan küçük arkadaş. Bilgi verir, seçili yerin havasına göre öğüt verir, hâl hatır sorar, dokununca sevinir. Yazılanlara cevap verir. Admin sayfalarında, test ve oyun sürerken çıkmaz.
// Vektör çizimdir, resim dosyası kullanmaz. Görünmediği zaman sayfada hiçbir öğesi yoktur, bir zamanlayıcıdan başka iş yapmaz.
{
const { $, ayar, met, esc, zeka: Z } = App, HAREKET = ["selam", "zipla", "don", "dusun", "oku"], sec = l => l[Math.floor(Math.random() * l.length)],
  TEL = "M23.200 53C22.800 64 23 80 32.600 80 42 80 39.500 68 38.500 60 37.500 48 41 32 44.500 20 47 10 41 3.400 31.400 3.400 21 3.400 18 12 15 22 10 34 9 44 9.400 54 10 76 18 103.600 35 103.600 50 103.600 52 90 51 78 50 66 48 58 55.600 48.400", TELG = `<g fill="none" stroke-linecap="round"><path d="${TEL}" stroke="#6f7076" stroke-width="6"/><path d="${TEL}" stroke="#96979d" stroke-width="4.400"/><path d="${TEL}" stroke="#b9babf" stroke-width="1.500" transform="translate(-.8 -.5)"/></g>`, GOVDE = k => `<g class="at-e at-gn"><circle cx="66" cy="-14" r="9" fill="#ffc53a"/><path d="M66-29v-5M66 1v5M51-14h-5M81-14h5M55.500-24.500l-3.500-3.500M76.500-24.500l3.500-3.500M76.500-3.500l3.500 3.500" stroke="#ffc53a" stroke-width="3" stroke-linecap="round"/></g><g class="at-b">${k.arka}<g class="at-e at-sm"><path d="M31-34V66q0 7 6 7t6-6" fill="none" stroke="#7b4b2a" stroke-width="3.400" stroke-linecap="round"/><g class="at-sk"><path d="M-14-2C-12-26 8-37 31-37S74-26 76-2q-7-6-15 0-7-6-15 0-7-6-15 0-7-6-15 0-7-6-15 0-7-6-15 0z" fill="#e8425f" stroke="#a81f3b" stroke-width="1.500" stroke-linejoin="round"/><path d="M1-2C4-20 16-33 31-37 46-33 58-20 61-2q-7-6-15 0-7-6-15 0-7-6-15 0-7-6-15 0z" fill="#ff8198"/><path d="M16-2C18-18 24-31 31-37 38-31 44-18 46-2q-7-6-15 0-7-6-15 0z" fill="#e8425f"/><circle cx="31" cy="-38" r="2.500" fill="#a81f3b"/></g></g>${k.govde || TELG}
<g class="at-g"><circle cx="12.8" cy="30.6" r="11.700" fill="url(#at-gz)" stroke="#b9b9bd" stroke-width=".6"/><g class="at-p"><circle cx="14.2" cy="30.6" r="7.600" fill="#3a2828"/><circle cx="11.8" cy="27.8" r="1.500" fill="#fff" opacity=".55"/></g></g><g class="at-g"><circle cx="40.6" cy="37.8" r="11.700" fill="url(#at-gz)" stroke="#b9b9bd" stroke-width=".6"/><g class="at-p"><circle cx="39.4" cy="37.8" r="7.600" fill="#3a2828"/><circle cx="37.0" cy="35.0" r="1.500" fill="#fff" opacity=".55"/></g></g>
<g class="at-y" fill="#ff5d7e"><ellipse cx="9" cy="47" rx="8" ry="5"/><ellipse cx="45" cy="54.500" rx="8" ry="5"/></g><g class="at-u" fill="none" stroke="#3a2828" stroke-width="3.600" stroke-linecap="round"><path d="M5 33q7.800-10 15.600 0"/><path d="M33 40q7.800-10 15.600 0"/></g><g class="at-l"><path d="M.6 31.500a12.200 12.200 0 0 1 24.400 0z M28.400 38.700a12.200 12.200 0 0 1 24.400 0z" fill="#a3a4aa" stroke="#6f7076" stroke-width="1.200"/></g><g class="at-a" fill="#e8325a"><path d="M12.800 40.500C-1 31 5 20 12.800 27 20.600 20 26.600 31 12.800 40.500zM40.600 47.700C26.800 38.200 32.800 27.200 40.600 34.200 48.400 27.200 54.400 38.200 40.600 47.700z"/></g><g class="at-t" fill="#58b7f5" stroke="#2f8fd0" stroke-width=".7"><path d="M7 42q-4.500 6.500 0 9 4.500-2.500 0-9z"/><path d="M46 49q-4.500 6.500 0 9 4.500-2.500 0-9z"/></g><g class="at-z" fill="#3fa2ea" font-family="sans-serif" font-weight="800"><text x="50" y="16" font-size="16">z</text><text x="58" y="4" font-size="20">Z</text></g>
<g class="at-k" fill="none" stroke="#3f2d2d" stroke-width="6" stroke-linecap="round"><path d="M10.500 11.800q7-2.200 14-.2"/><path d="M39.500 17.500q7 .8 11.500 6"/></g>
${k.on}<g class="at-e at-br"><path d="M12 6Q13-14 31-14T50 6z" fill="#d63a4b"/><path d="M10 5q21-5 42 0v6q-21-5-42 0z" fill="#fff" stroke="#d9dbe2" stroke-width=".8"/><circle cx="31" cy="-16" r="5" fill="#fff" stroke="#d9dbe2" stroke-width=".8"/><path d="M8 57q22 9 46 1v8q-23 8-46-1z" fill="#d63a4b"/><path d="M40 64l3 22 9-2-4-22z" fill="#b92a3b"/><path d="M43 86v4M47 85v4M51 84v4" stroke="#b92a3b" stroke-width="1.600"/></g>
<g class="at-e at-gl" fill="#9fd4ff44" stroke="#23262e" stroke-width="2.600"><circle cx="12.800" cy="30.600" r="13"/><circle cx="40.600" cy="37.800" r="13"/><path d="M25 31.500q2-1.500 3.500 1M0 27l-5-3M53.500 40l5-1" fill="none" stroke-linecap="round"/></g>
<g class="at-e at-gg"><path d="M-1 22q14-4 27 1l1 7q2-1 3 0l1-5q14 0 25 6-1 20-14 20-12-2-13-16-2-1-3 0-3 11-14 10Q-1 42-1 22z" fill="#1c1f27"/><path d="M4 27l7 11M9 26l6 9M36 33l6 11" stroke="#fff" stroke-opacity=".35" stroke-width="2.500" stroke-linecap="round"/></g>
<g class="at-e at-tr" fill="#58b7f5" stroke="#2f8fd0" stroke-width=".7"><path d="M4 10q-4.500 6.500 0 9 4.500-2.500 0-9z"/><path d="M57 18q-4.500 6.500 0 9 4.500-2.500 0-9z"/><path d="M29 14q-4.500 6.500 0 9 4.500-2.500 0-9z"/></g>
<g class="at-o"><path d="M5 82q14-6 27 2 13-8 27-2v23q-14-5-27 3-13-8-27-3z" fill="#fff" stroke="#176b4a" stroke-width="3" stroke-linejoin="round"/><path d="M32 84v24M12 89q7-2 14 1M12 96q7-2 14 1M38 90q7-3 14-1M38 97q7-3 14-1" fill="none" stroke="#3aa976" stroke-width="2" stroke-linecap="round"/></g></g>
<g class="at-s" fill="#f5a524" font-family="sans-serif" font-weight="800" font-size="24"><text x="54" y="18">?</text></g><g class="at-e at-yg" stroke="#58b7f5" stroke-width="2" stroke-linecap="round"><path d="M-16-30l-3 9"/><path d="M6-46l-3 9"/><path d="M34-50l-3 9"/><path d="M62-42l-3 9"/><path d="M80-24l-3 9"/></g><g class="at-e at-kr" fill="#fff" stroke="#8fb9dc" stroke-width=".8"><circle cx="-24" cy="-8" r="3"/><circle cx="-2" cy="-30" r="2.500"/><circle cx="22" cy="-26" r="3"/><circle cx="50" cy="-30" r="2.500"/><circle cx="66" cy="-6" r="3"/></g>
<g class="at-e at-ka"><g><circle cx="-24" cy="92" r="13" fill="#fff" stroke="#a9c7de" stroke-width="1.200"/></g><g><circle cx="-24" cy="74" r="9.500" fill="#fff" stroke="#a9c7de" stroke-width="1.200"/><path d="M-33 73l-8-6M-15 73l8-6" stroke="#7b4b2a" stroke-width="1.800" stroke-linecap="round"/><circle cx="-24" cy="72" r="1.200"/><circle cx="-24" cy="77" r="1.200"/></g><g><circle cx="-24" cy="60" r="7.500" fill="#fff" stroke="#a9c7de" stroke-width="1.200"/><circle cx="-26.500" cy="58.500" r="1.100"/><circle cx="-21.500" cy="58.500" r="1.100"/><path d="M-24 60.500l7 1.500-7 1z" fill="#f28c28"/><path d="M-32 54h16M-29 53v-8h10v8z" fill="#2b2f3a" stroke="#2b2f3a" stroke-width="1.600"/></g></g>`, TANIM = `<defs><radialGradient id="at-gz" cx=".4" cy=".32" r=".75"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#cfcfd4"/></radialGradient></defs>`,
  figur = k => `<svg viewBox="-5 -4 72 112" width="68" height="106" aria-hidden="true">${TANIM}${GOVDE(k)}</svg>`, sahneSvg = x => `<svg viewBox="0 0 200 130" width="200" height="130" aria-hidden="true">${TANIM}<g class="sn-arka">${x.a}</g><g transform="${x.b}">${GOVDE(App.atacGiyin(x.k))}</g><g class="sn-on">${x.o}</g></svg>`;
let sonUyku = 0, sonTakvim = 0, sonYol = null, saat, kapat, susma = 0, sonKonu = "", cevap = [], sevgi = 0, sevZ = 0, bekleyen = null, sonSoz = "";
const yol = () => location.hash.slice(1), adi = () => esc(App.uye ? App.kisi?.kisa(App.uye.id, App.uye.ad) || "" : ""), LAKAP = ["patron", "ortak", "şampiyon", "dostum", "kaptan", "canım arkadaşım"], hitap = () => { const r = App.uye?.rol, a = adi(); return Math.random() < .5 || !a ? ", " + (r === "ogretmen" && Math.random() < .5 ? "öğretmenim" : sec(LAKAP)) : ", " + a; };
const konu = () => { const k = KONU[yol()]; return k && $("#app .konu #ic .mak:not(.bekle)") ? k : null; };
const acik = () => ayar.get("bilgin-atac") !== "kapali" && !document.documentElement.classList.contains("kapida") && !/^(panel|cevrim)/.test(yol()) && !(App.uye?.rol === "yonetici" && /^uye/.test(yol())) && (!/^(oyun|oda)-/.test(yol()) || !!$("#app :is(.oy-mod,.oy-son)"));
const uygun = () => acik() && !App.atacOdak?.() && !document.hidden && Date.now() > susma && !(KONU[yol()] && !konu()) && !document.querySelector("#soru,#kps,#zp,#cagri,.acik#dig,dialog[open]") && !window.speechSynthesis?.speaking && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
const kisa = l => (l || []).filter(x => typeof x === "string" && x.length > 15 && x.length < 150 && !x.includes("[["));

// ---- Sözler. Bir söz: { s: yazı, h: hareket, r: ruh hâli, e: aksesuar, d: [[düğme, cevap ya da "#sayfa" ya da işlev], ...] }
const ogrMi = () => !App.uye || App.uye.rol === "ogrenci";
const SOHBET = [
  () => ({ s: `Nasılsın${hitap()}?`, h: "selam", d: [["İyiyim", ["Buna çok sevindim! Neşen bol olsun.", "Harika! Senin neşen bana da geçti."]], ["Şöyle böyle", ["Olur öyle günler. Bir bardak su iç, biraz esne, iyi gelir.", "Küçük bir oyun keyfini yerine getirir belki."]], ["Kötüyüm", ogrMi() ? ["Üzüldüm. Bunu annenle, babanla ya da öğretmeninle konuşmak iyi gelir. Ben de buradayım.", "Geçecek. Güvendiğin bir büyüğüne anlatırsan yükün hafifler."] : ["Üzüldüm. Sevdiğin biriyle konuşmak iyi gelir.", "Geçmiş olsun. Biraz dinlen, işler bekler."], "uzgun"]] }),
  () => ({ s: "Günün güzel geçiyordur umarım!", h: "zipla", d: [["Güzel geçiyor", ["Ne güzel! Hep böyle geçsin."]], ["Pek değil", ["Gün daha bitmedi. Birlikte güzelleştirelim!"]]] }),
  () => ({ s: "Bir şey mi arıyorsun? Üstteki büyüteç her şeyi bulur.", h: "dusun" }),
  () => ({ s: "Bugün su içtin mi? Beyin suyu çok sever.", h: "selam", d: [["İçtim", ["Aferin! Beynin sana teşekkür ediyor."]], ["Unuttum", ["Hadi bir bardak iç, ben seni beklerim."]]] }),
  () => ({ s: "Dik otur bakalım! Ben ataçım ama sen bükülme.", h: "don" }),
  () => ({ s: "Beni sevmek istersen üzerime dokun. Utanırım ama hoşuma gider.", h: "selam" }),
  () => ({ s: "Ben Ataç! Bilgisayarlarda yardım eden ilk ünlü ataç, Office 97 programındaydı. Büyük amcam sayılır.", h: "oku" }),
  () => ({ s: "Şaka ister misin?", h: "zipla", d: [["İsterim", () => saka()], ["Şimdi değil", ["Peki, canın isteyince söyle."]]] }),
  () => ({ s: `Yardıma ihtiyacın var mı${hitap()}?`, h: "dusun", d: [["Var", () => yardim()], ["Yok, sağ ol", ["Ne demek! Ben buralardayım."], "gulen"]] }),
  () => ({ s: "Uzun süredir ekrana mı bakıyorsun? 20 saniye uzağa bak, gözlerin dinlensin.", h: "dusun", d: [["Baktım", ["Gözlerin parladı!"]]] })];
// Yalnız öğrenciye
const OGR = [
  () => ({ s: "Öyle boş boş bakma! Bir soru çözelim mi?", h: "dusun", d: [["Çözelim", "#deneme"], ["Bakıyorum işte", ["Peki, bak bakalım. Ben de sana bakarım!", "Göz kırpmama yarışı mı bu? Ben kazanırım!"]]] }),
  () => ({ s: "Sıkıldın mı? Oyunlar seni bekliyor.", h: "zipla", d: [["Oyunlara git", "#oyunlar"], ["Sıkılmadım", ["Süper! O zaman devam."]]] }),
  () => ({ s: "Bugün yeni bir şey öğrendin mi?", h: "dusun", d: [["Öğrendim", ["Bravo! Birine anlatırsan hiç unutmazsın."]], ["Henüz değil", ["O zaman bir konu seçelim. En kısasından başla!"]]] }),
  () => ({ s: "Yanlış yapmaktan korkma. Her yanlış, doğruya giden bir basamaktır.", h: "selam" })];
// Ruh hâlleri: her birinin bir de düzelten düğmesi var, Ataç hiç mutsuz kalmaz.
const HAL = [
  () => ({ s: `Seninle vakit geçirmek çok güzel${hitap()}. Azıcık utandım söylerken.`, r: "utangac", d: [["Ben de seni seviyorum", ["Yanaklarım yandı! İyi ki varsın."], "ask"]] }),
  () => ({ s: "Bugün bütün kâğıtları tek başıma tuttum. Kendimle gurur duyuyorum!", r: "gururlu", d: [["Aferin sana", ["Sen de bugün bir şeyi başardın. Düşün, bulursun!"], "gururlu"]] }),
  () => ({ s: "Sineğe kızdım! Tam burnuma kondu. Burnum olsa daha çok kızardım!", r: "kizgin", d: [["Sakin ol", ["Haklısın. Ona kadar saydım, geçti."], "gulen"], ["Kovala", ["Kışt! Tamam, barıştık."], "gulen"]] }),
  () => ({ s: "O ses neydi? Delgeç mi? Ben delgeçten korkarım!", r: "korkmus", d: [["Yanındayım", ["Oh… Yanında olunca korkmuyorum."], "sev"], ["Rüzgârdı", ["Biliyordum zaten! Hıhı…"], "utangac"]] }),
  () => ({ s: "Hapşu! Galiba üşüttüm. Paslanır mıyım?", r: "hasta", d: [["Çorba getir", ["Ohh, tavuk suyu! İyileşiyorum."], "gulen"], ["Çok yaşa", ["Sen de gör!"], "gulen"]] }),
  () => ({ s: "Bir turda çok döndüm… İki tane sen görüyorum!", r: "basdonmesi", d: [["Otur biraz", ["Teşekkürler. İkiniz de çok kibarsınız!"], "gulen"]] }),
  () => ({ s: `Çok heyecanlıyım${hitap()}! Neden bilmiyorum ama içim kıpır kıpır!`, r: "heyecan", d: [["Ben de", ["O zaman birlikte zıplayalım! Hop hop!"], "heyecan"], ["Sakin", ["Nefes al… Ver… Olmadı, yine heyecanlıyım!"], "heyecan"]] }),
  () => ({ s: "Şu an o kadar huzurluyum ki… Kuş sesi, çay kokusu, bir de sen.", r: "huzurlu", d: [["Ne güzel", ["Birlikte bir dakika susalım. Tamam, bitti!"], "gulen"]] }),
  () => ({ s: "Birazcık kıskandım. Bugün fareye benden çok dokundun!", r: "kus", d: [["Gel buraya", ["Barıştık! Ama yarın önce bana."], "sev"]] }),
  () => ({ s: "Hüüü… En sevdiğim kalemi kaybettim!", r: "agla", d: [["Birlikte arayalım", ["Buldum! Kulağımın arkasındaymış. Ama benim kulağım yok ki!"], "sev"], ["Teselli et", ["Sağ ol, şimdi daha iyiyim. Sen iyi bir arkadaşsın."], "sev"]] }),
  () => ({ s: "Kitabın sonu çok duygusaldı… Hüüü!", r: "agla", d: [["Mendil ver", ["Hıçk… Teşekkür ederim. Kitaplar insanı da ataçı da duygulandırıyor."], "sev"]] }),
  () => ({ s: "Kâğıtlarım rüzgârda uçtu gitti…", r: "uzgun", d: [["Toplayalım", ["Hepsini bulduk! Bu sefer sıkı tutacağım."], "sev"], ["Üzülme", ["Haklısın, kâğıt yine bulunur."], "gulen"]] }),
  () => ({ s: "Kutudaki ataç arkadaşlarımı özledim.", r: "uzgun", d: [["Sarıl", ["Ohh! Sıcacık oldum. Sen de arkadaşımsın."], "ask"]] }),
  () => ({ s: "Zımba bana “eski moda” dedi! Küstüm ben.", r: "kus", d: [["Sen harikasın", ["Gerçekten mi? Barıştım o zaman!"], "sev"], ["Barışın bence", ["Haklısın. Arkadaşlar konuşarak anlaşır."], "gulen"]] }),
  () => ({ s: "Haaaf… Azıcık uykum geldi.", r: "uyku", d: [["Uyan!", ["Hop! Uyandım, uyandım! Nerede kalmıştık?"], "saskin"], ["Biraz kestir", ["Beş dakikacık… Zzz…"], "uyku"]] }),
  () => ({ s: "Vay! Ahtapotun üç kalbi varmış, biliyor muydun?", r: "saskin", d: [["Biliyordum", ["Sen her şeyi biliyorsun!"], "ask"], ["Şaşırdım", ["Ben de! Hâlâ şaşkınım."], "saskin"]] }),
  () => ({ s: "Vay canına! Güneş’in içine bir milyondan fazla Dünya sığarmış.", r: "saskin" }),
  () => ({ s: "Seninle vakit geçirmeye bayılıyorum!", r: "ask", d: [["Ben de", ["Ay, kalbim ataç gibi büküldü!"], "ask"]] }),
  () => ({ s: "Bugün çok neşeliyim, sebebini ben de bilmiyorum!", r: "gulen", h: "zipla" })];
// ---- Yardım: herkesin görevine göre
const SAKA = [["Matematik kitabı neden üzgünmüş?", "Çünkü çok problemi varmış!"], ["Kalem silgiye ne demiş?", "Hatalarımı örttüğün için sağ ol!"], ["Sıfır, sekize ne demiş?", "Kemerin çok yakışmış!"], ["Duvar duvara ne demiş?", "Köşede buluşalım!"], ["Hangi ağacın meyvesi olmaz?", "Soy ağacının!"], ["Hangi tavuk uçamaz?", "Kızarmış tavuk!"], ["Ataç kâğıda ne demiş?", "Seni hiç bırakmam!"], ["Bilgisayar neden üşümüş?", "Çünkü pencereleri açık kalmış!"], ["Dişçi en çok hangi harfi sever?", "Ağzını açtıran A harfini!"], ["Tarih kitabı neden eskimiş?", "Çünkü hep geçmişten söz ediyormuş!"], ["Bulut yağmura ne demiş?", "Beni ağlatma!"], ["Lambaya neden gülmüşler?", "Çünkü çok parlak bir fikri varmış!"], ["Balıklar neden bilgilidir?", "Çünkü hep sürü hâlinde derse girerler!"], ["Merdiven basamağa ne demiş?", "Seninle yükseliyorum!"], ["Çorap ayakkabıya ne demiş?", "İçim dışım sensin!"], ["En sabırsız sayı hangisi?", "Bir! Hep en önde durur."], ["Zil neden mutluymuş?", "Çünkü herkes onu duyunca koşuyormuş!"], ["Kar tanesi yere inince ne demiş?", "Sonunda ayağım yere bastı!"], ["Virgül noktaya ne demiş?", "Sen hep son sözü söylüyorsun!"], ["Saat neden yorulmuş?", "Çünkü bütün gün koşturmuş!"], ["Cetvel neden kavga etmez?", "Çünkü hep ölçülü davranır!"], ["Harita neden kaybolmaz?", "Çünkü yolunu ezbere bilir!"], ["Üçgen daireye ne demiş?", "Senin hiç köşen yok mu?"]];
const saka = () => { const [a, b] = sakaSec(); return { s: a, h: "dusun", d: [["Söyle", () => ({ s: b, r: "gulen", h: "zipla", d: [["Bir daha", saka]] })]] }; }; const sakaSec = () => { const l = SAKA.filter(x => Z.taze(x[0])), x = sec(l.length ? l : SAKA); Z.soylendi(x[0]); return x; };
/** Yanlışı en çok olan konu; yoksa hiç açılmamış bir konu. */
function neCalis() {
  const V = App.durumS?.() || { w: {}, t: {} }, say = {}; for (const k in V.w) if (V.w[k][1]) { const t = App.soruKonu?.(k); if (t) say[t] = (say[t] || 0) + 1; }
  const [id, n] = Object.entries(say).sort((a, b) => b[1] - a[1])[0] || [];
  if (id) return { s: `<b>${esc(KONU[id].ad)}</b> konusunda ${n} yanlışın var. Oradan başlayalım.`, h: "oku", d: [["Konuyu aç", "#" + id], ["Yanlışlarım", "#yanlislar"]] };
  const l = Object.keys(KONU).filter(k => !V.t[k]), t = KONU[sec(l.length ? l : Object.keys(KONU))]; return { s: `Şuna ne dersin: <b>${esc(t.ad)}</b> (${esc(t.ders.ad)})`, h: "oku", d: [["Konuyu aç", "#" + t.id], ["Başka öner", neCalis]] };
}
const YARDIM = {
  ogrenci: [["Ne çalışsam?", neCalis], ["Sorum var", "#sor"], ["Oyun oyna", "#oyunlar"], ["Kitap oku", "#kitaplar"]],
  ebeveyn: [["Çocuğumun durumu", "#uyeler"], ["Kod nerede?", () => ({ s: "Takip kodun Hesabım sayfasında. Çocuğun bu kodu kendi Profilim sayfasına yazınca bağlanırsınız.", h: "oku", d: [["Hesabım", "#hesap"]] })], ["Mesajlar", "#sohbet"], ["Fikrim var", "#istek"]],
  ogretmen: [["Sınıfım", "#uyeler"], ["Öğrenci ekle", () => ({ s: "Hesabım sayfasındaki takip kodunu öğrencilerine ver. Onlar Profilim sayfasına yazınca sınıfında görünür.", h: "oku", d: [["Hesabım", "#hesap"]] })], ["Mesajlar", "#sohbet"], ["Fikrim var", "#istek"]],
  yonetici: [["Admin", "#panel"], ["Kimler burada?", "#canli"], ["Mesajlar", "#sohbet"], ["İstekler", "#istek"]] };
const yardim = () => ({ s: `Nasıl yardım edeyim${hitap()}?`, h: "dusun", d: YARDIM[App.uye?.rol] || YARDIM.ogrenci });
const MENU = () => [["Yazışalım", sohbetAc], ["Şaşırt beni", () => Z.sozSec(turler().filter(t => /^(ilginc|il|tarih|soru|bilmece|hikaye|siir|teker|saka)$/.test(t.ad)).map(t => ({ ...t, dk: 0 }))) || saka()], ["İkram", App.yetenek.cay], ["Yardım et", yardim], ["Şaka yap", saka]];
const ROLSOZ = {
  ebeveyn: [() => ({ s: "Çocuğun bugün neler çalışmış, birlikte bakalım mı?", h: "oku", d: [["Bakalım", "#uyeler"], ["Sonra", ["Tamam, ben buralardayım."]]] }), () => ({ s: "Çocuğuna bugün ne öğrendiğini sor. Anlatınca bilgi kalıcı olur.", h: "selam" }), () => ({ s: "Yanlış yaptığında kızmak yerine birlikte bakmak öğrenmeyi hızlandırır.", h: "selam" }), () => ({ s: "Akşamları on dakika birlikte kitap okumaya ne dersin?", h: "oku", d: [["Kitaplara bak", "#kitaplar"], ["Okuyoruz", ["Ne güzel bir aile!"], "ask"]] })],
  ogretmen: [() => ({ s: `Kolay gelsin öğretmenim! Sınıfın durumuna bakalım mı?`, h: "selam", d: [["Bakalım", "#uyeler"], ["Sonra", ["Tamam öğretmenim!"]]] }), () => ({ s: "Derse küçük bir oyunla başlamak dikkati toplar.", h: "zipla", d: [["Oyunlara bak", "#oyunlar"]] }), () => ({ s: "Öğretmenler benim kahramanım! Sizin sayenizde bu kadar çok şey biliyorum.", r: "ask", d: [["Teşekkürler", ["Asıl ben teşekkür ederim!"], "sev"]] })],
  yonetici: [() => ({ s: "Patron geldi! Her şey yolunda mı?", h: "selam", d: [["Yolunda", ["Süper! Ben de işimin başındayım."], "gulen"], ["Admin'e git", "#panel"]] }), () => ({ s: "Yeni istek var mı, bir bakalım mı?", h: "dusun", d: [["Bakalım", "#istek"], ["Sonra", ["Tamamdır!"]]] }), () => ({ s: "Çok çalışıyorsun. Bir çay molası hak ettin!", h: "selam", d: [["İyi fikir", App.yetenek.cay], ["Sonra", ["Tamam, çaydanlık ocakta bekler."]]] })] };
let sonHar = Date.now(), dalgin = 0; for (const o of ["pointerdown", "keydown", "scroll", "touchmove"]) addEventListener(o, () => { sonHar = Date.now(); dalgin = 0; }, { passive: true, capture: true });
const CAN = [
  () => ({ s: "Bu uygulamayı <b>CaN</b> yaptı. Beğendin mi?", h: "selam", d: [["Çok beğendim", ["Yaşasın! CaN duyarsa çok sevinir."], "sev"], ["Fena değil", ["Daha iyi olsun diye fikrini yaz, CaN okur."], "istek"]] }),
  () => ({ s: "CaN beni de bu uygulamayı da özenle yaptı. Aklına gelen bir fikir var mı?", h: "zipla", d: [["Fikrim var", "#istek"], ["Böyle güzel", ["Sağ ol! Bunu duymak ne hoş."], "sev"]] })];
const dilim = (s = new Date().getHours()) => s < 5 || s >= 22 ? 3 : s < 12 ? 0 : s < 17 ? 1 : 2, SELAM = ["Günaydın", "Tünaydın", "İyi akşamlar", "İyi geceler"];
const SAAT = () => { const d = dilim(), a = `${SELAM[d]}${hitap()}! `; return [
  { s: a + "Kahvaltını yaptın mı?", h: "selam", d: [["Yaptım", ["Süper, enerjin tamam!"], "gulen"], ["Yapmadım", ["Önce kahvaltı, sonra iş!"]]] },
  { s: a + "Nasıl gidiyor?", h: "selam", d: [["İyi gidiyor", ["Böyle devam!"], "gulen"], ["Zorlanıyorum", [ogrMi() ? "Küçük adımlarla git: önce bir konu, sonra bir test." : "Biraz mola ver, sonra daha kolay gelir."]]] },
  { s: a + (ogrMi() ? "Bugünün tekrarını yaptın mı?" : "Günün güzel geçti mi?"), h: "oku", d: ogrMi() ? [["Yaptım", ["Aferin sana!"], "gulen"], ["Yapmadım", ["On dakika bile yeter. Hadi!"]]] : [["Güzeldi", ["Ne güzel! Şimdi biraz dinlen."], "gulen"], ["Yorucuydu", () => ({ s: "Emeğine sağlık. Bir çay iyi gider, koyayım mı?", d: [["Koy", App.yetenek.cay], ["Sağ ol", ["Ne demek, dinlenmene bak."]]] })]] },
  { s: a + (ogrMi() ? "Uyku, öğrendiklerini aklına yerleştirir. Yatma vakti gelmiş." : "Geç oldu, kendini çok yorma."), r: "uyku", d: [["Birazdan yatarım", ["Tatlı rüyalar!"], "uyku"]] }][d]; };
// Hava: seçili yerin şu anki durumu ve yarını. Veri ekstra.js'te 30 dakikada bir yenilenir; burada yalnız yorumlanır.
let hv = null, havaZ = 0, havaKn = ""; const havaIste = () => { const kn = ayar.get("emir-konum") || ""; if (kn !== havaKn) { havaKn = kn; hv = null; havaZ = 0; } if (acik() && App.havaAl && Date.now() - havaZ > 6e5) { havaZ = Date.now(); App.havaAl().then(x => { if (kn !== havaKn) return; hv = x; if (x) gundemIste(); if (!x) havaZ -= 48e4; }); } };
const KAR = c => c >= 71 && c <= 77 || c === 85 || c === 86, YAGMUR = c => c >= 51 && c <= 67 || c >= 80 && c <= 82, FIRTINA = c => c >= 95;
const TAMAM = [["Tamam", ["Aferin! Kendine iyi bak.", "Anlaştık!", "Aklın hep başında!"]]];
// Gündem ve özel gün: sırayla, her biri oturumda bir kez.
let gnd = [], gndZ = 0; const denen = new Set(), gundemIste = () => { if (acik() && App.gundemAl && Date.now() - gndZ > 18e5) { gndZ = Date.now(); App.gundemAl(hv && { e: hv.e, b: hv.b, ad: hv.yer }).then(l => { gnd = l; }).catch(() => {}); } };
const biten = () => { try { return JSON.parse(ayar.get("bilgin-g-bitti")) || []; } catch { return []; } };
function gundem() { const x = [...(App.ozelGun?.() || []), ...gnd].filter(x => !denen.has(x.s) && !(x.bir && biten().includes(x.bir))).sort((a, b) => !!b.on - !!a.on)[0]; if (!x) return null; denen.add(x.s); if (x.bir) ayar.set("bilgin-g-bitti", JSON.stringify([...biten(), x.bir].slice(-20))); return x; }
const yerSor = () => ({ s: "Hangi şehirdesin? Seçersen oranın havasını ve bilgilerini söylerim.", h: "dusun", d: [["Şehrimi seç", "#gorunum"], ["Doğru zaten", ["Tamam, öyleyse biliyorum!"], "yer"]] });
function havaSozleri({ yer, h }) {
  const s = h.s, c = s.weather_code, d = Math.round(s.temperature_2m), his = Math.round(s.apparent_temperature ?? d), ru = s.wind_speed_10m || 0, gun = s.is_day, b = `<b>${esc(yer)}, ${d}°.</b> `, L = [], ek = (s, h, d = TAMAM, e = "", r = "") => L.push({ s: b + s, h: r ? "" : h, d, e, r });
  if (FIRTINA(c)) ek(sec(["Gök gürültülü fırtına var. İçeride kal, ağaç altında durma!", "Şimşek çakıyor! Dışarı çıkma, pencereden izlemek daha güvenli."]), "", TAMAM, "yagmur", "saskin");
  else if (KAR(c)) ek(sec(["Kar yağıyor! Bak, kardan adam yaptım! Sen de çıkarsan eldivenini, bereni ve botunu unutma.", "Kar var! Ben bir kardan adam yaptım. Sen de yapacaksan önce sıkı giyin."]), "zipla", [["Yaşasın kar!", ["Yaşasın! Ellerin üşürse hemen içeri gir."]]], "kar bere");
  else if (YAGMUR(c)) ek(sec(["Hava yağmurlu. Şemsiyeni al ve dikkatli ol, yollar kaygan.", "Yağmur yağıyor. Şemsiyen yanında mı? Karşıya geçerken iyice bak.", "Yağmur var, ben şemsiyemi açtım! Islanırsam paslanırım. Sen de şemsiyeni al."]), "dusun", [["Aldım", ["Harika! Su birikintilerine dikkat."]], ["Almadım", ["Çıkmadan almayı unutma, hasta olma!"]]], "semsiye yagmur");
  else if (c === 45 || c === 48) ek("Hava sisli. Yolda parlak renkler giy ki sürücüler seni görsün.", "dusun");
  if (!L.length || his <= 0) { // sıcaklık: yağış yoksa ya da çok soğuksa
    if (his <= 0) ek(sec([`Dışarısı buz gibi! Dışarı çıkarken kat kat giyin, bereni tak.`, "Brr, çok soğuk! Atkını, bereni ve eldivenini unutma."]), "", TAMAM, "bere", "agla");
    else if (his <= 10) ek(sec(["Hava soğuk. Dışarı çıkarken iyi giyin.", "Hava serin mi serin. Montunun fermuarını çek!"]), "selam", TAMAM, "bere");
    else if (his <= 17) ek("Hava biraz serin. Yanına bir hırka al.", "selam");
    else if (his <= 27) c <= 2 && gun ? ek(sec(["Hava çok güzel! Dersten sonra biraz dışarıda oyna.", "Güneş seni çağırıyor. Biraz hareket, zihne iyi gelir."]), "zipla", [["Çıkacağım", ["İyi eğlenceler! Büyüklerine haber vermeyi unutma."]], ["Sonra", ["Olur, ben hatırlatırım."]]], "gunes") : ek("Hava tam kıvamında: ne sıcak ne soğuk.", "selam");
    else if (his <= 33) ek(sec(["Hava sıcak. Bol su iç, şapkanı tak.", "Hava sıcak! Dışarıda gölgeyi seç."]), "selam", TAMAM, "gunes ter");
    else ek(sec(["Of, sırılsıklam terledim! Hava çok sıcak. Öğle güneşine çıkma, sık sık su iç.", "Eriyecek gibiyim! Bol su iç, gölgede kal."]), "", TAMAM, "ter", "uyku");
  }
  if (ru >= 35 && !FIRTINA(c)) ek("Rüzgâr çok kuvvetli. Şapkanı tut, ben de kâğıtları tutayım!", "don");
  const y = h.g?.weather_code?.[1], dk = h.g?.temperature_2m_min?.[1], yk = h.g?.temperature_2m_max?.[1];
  if (new Date().getHours() >= 16 && y != null && yk != null) { const a = `Yarın ${esc(yer)} için ${Math.round(dk)}° ile ${Math.round(yk)}° arası bekleniyor. `; L.push({ s: a + (FIRTINA(y) ? "Fırtına olabilir, dikkatli ol." : KAR(y) ? "Kar görünüyor! Botlarını hazırla." : YAGMUR(y) ? "Yağmur görünüyor. Şemsiyeni çantana şimdiden koy." : yk <= 10 ? "Sıcak tutan giysilerini akşamdan hazırla." : yk > 30 ? "Suluğunu doldurmayı unutma." : "Güzel bir gün olacak gibi."), h: "oku", d: TAMAM, yarin: 1 }); }
  return L;
}
// ---- Sahneler ve kibar takılmalar
const SAHNE = {
  kosu: [() => ({ s: `Beş kilometre bitti${hitap()}! Bant döndü, ben yerimde saydım ama olsun!`, d: [["Bravo!", ["Hıh hıh… Sağ ol! Su molası."], "gulen"], ["Ben de koşayım", ["Önce ısın, sonra koş. Yarışalım mı?"], "gulen"]] }), () => ({ s: "Koşunca kalbin hızlanır, kasların daha çok oksijen alır. Benimki tık tık tel gibi atıyor!" }), () => ({ s: "Bu bandın durdurma düğmesi nerede? Yardım et!", d: [["Kırmızı düğme!", ["Oh, durdu! Hayatımı kurtardın."], "sev"]] })],
  basket: [() => ({ s: `Üç, iki, bir… Şut! Gördün mü${hitap()}?`, d: [["Süper atış", ["Çemberden geçti, kalbine düştü!"], "sev"], ["Şans", ["Şans mı? Kırk yıl çalıştım!"], "kizgin"]] }), () => ({ s: "Uzaktan atılan basket 3 sayı. Dört tane atsam kaç eder?", d: [["12", ["Doğru! Hem basketçi hem matematikçi."], "gulen"], ["7", ["Çarpacaksın: 4 kere 3, 12!"], "saskin"]] }), () => ({ s: "Pota 3 metre 5 santim. Ben 5 santimim. Yine de umudum var!" })],
  futbol: [() => ({ s: "Kaleci sola, top sağa… GOOOL! Tribüne koşuyorum!", d: [["Gooool!", ["Bu gol sana gelsin!"], "sev"], ["Ofsayt!", ["VAR'a gidelim. Karar: Gol!"], "saskin"]] }), () => ({ s: "Takımda 11 kişi var, iki takım 22 eder. Top bir tane, o yüzden paylaşmak gerek!" }), () => ({ s: `Hangi mevkide oynarsın${hitap()}?`, d: [["Kaleci", ["Demek cesursun!"], "gulen"], ["Forvet", ["Golleri senden bekliyorum!"], "gulen"], ["Yedek", ["En çok tezahüratı yedekler yapar!"], "gulen"]] })],
  dondurma: [() => ({ s: `Kaç top alırsın${hitap()}? Bugün benden!`, d: [["Bir", ["Azla mutlu olan zengindir!"], "gulen"], ["Üç", ["Üç top, bir kalp!"], "sev"], ["On", ["Karnın ağrır! Üçte anlaşalım."], "saskin"]] }), () => ({ s: "Dondurma erirse ne olur? Katıdan sıvıya geçer: Hâl değişimi! Bilim çok lezzetli." }), () => ({ s: "Külahı düşürürsem ağlarım. Şimdiden söyleyeyim.", d: [["Ben tutarım", ["İşte gerçek dost!"], "ask"]] })],
  plaj: [() => ({ s: "Ben tatildeyim, sen çalış! Şaka şaka… Bir konu bitir, yanıma gel.", d: [["Kıskandım", ["Kıskanma, şezlongun yarısı senin!", "Sana limonata ayırdım!"]], ["Çalışıyorum", ["Aferin! Kremimi süreyim de seni alkışlayayım."], "gulen"]] }), () => ({ s: "Ohh, deniz, kum, güneş… Metalim ısındı biraz. Sen ne yapıyorsun?", d: [["Ders", ["Sen çalış, ben ikimizin yerine dinlenirim!"]], ["Geziniyorum", ["Gel, gölgede yer var."]]] }), () => ({ s: "Bu şemsiyenin altında bir kişilik yer daha var. Ama önce ödev!", d: [["Bitirdim", ["O zaman havlunu kap gel!"], "gulen"], ["Bitmedi", ["Hadi, ben yerini tutarım."]]] })],
  yemek: [() => ({ s: `Sofra hazır${hitap()}! Ellerini yıkadın mı?`, d: [["Yıkadım", ["Buyur, baş köşe senin!"], "gulen"], ["Unuttum", ["20 saniye sabunla, bekliyorum!"], "saskin"]] }), () => ({ s: "Tabağımı renkli yapıyorum: Yeşil, kırmızı, turuncu. Gökkuşağı yiyorum!", d: [["Sebze sevmem", ["Bir çatal dene, belki barışırsınız."], "utangac"], ["Bana da", ["En güzel lokma senin!"], "sev"]] }), () => ({ ...App.yetenek.yemekVer(), s: "Gel, sana yemek ısmarlayayım! Ne yersin?" }), () => ({ s: "Hımm, nefis! Ağzım dolu, sonra konuşalım mı?", d: [["Afiyet olsun", ["Sağ ol! Sana da bir tabak ayırdım."], "gulen"]] }), () => ({ s: "Hesap benden! Ama cüzdanımda yalnız raptiye var…", d: [["Ben öderim", ["Sen ne iyisin! Bir dahakine ben."], "ask"], ["Bulaşık yıkarsın", ["Eyvah! Paslanırım ben!"], "saskin"]] })],
  bilardo: [() => ({ s: "Sessiz olalım… Ustalık isteyen bir vuruş yapıyorum. Açılar çok önemli!", d: [["Bravo", ["Gördün mü? Geometri işe yarıyor!"], "gulen"]] }), () => ({ s: "Topun banda çarpıp döndüğü açı, geldiği açıya eşittir. Bilardo aslında matematiktir!", h: "" })],
  bowling: [() => ({ s: "Dikkat, top geliyor! Hepsini devireceğim!", d: [["Strike!", ["Yaşasın! Topa ben yön verdim, sen şans getirdin."], "gulen"], ["Sıra bende", ["Buyur! Ayakkabı numaran kaç?"]]] }), () => ({ s: "On lobutun üçü bende, yedisi sende. Kim kazanır?", d: [["Ben", ["7, 3'ten büyüktür. Haklısın!"], "gulen"]] })],
  kitap: [() => ({ s: "Şşş… En heyecanlı yerindeyim. Sen de bir kitap al, birlikte okuyalım.", d: [["Kitaplara bak", "#kitaplar"], ["Sonu ne oluyor?", ["Söylemem! Sürprizi kaçar."]]] }), () => ({ s: "Koltuk, ışık, kitap… Bundan güzel akşam mı olur?", d: [["Olmaz", ["Aynı fikirdeyiz!"], "gulen"], ["Ne okuyorsun?", ["“Bükülmeyen Ataç” romanını. Çok duygusal!"]]] })],
  oyun: [() => ({ s: "Bir bölüm daha, sonra bırakacağım! Söz!", d: [["Yeter artık", ["Haklısın, gözlerimi dinlendireyim."]], ["Ben de oynayayım", "#oyunlar"]] }), () => ({ s: "Rekor kırıyorum! Sen de oynamak ister misin?", d: [["Oyunlara git", "#oyunlar"], ["Önce ders", ["Vay! Sen benden olgunsun."], "saskin"]] })],
  resim: [() => ({ s: "Kıpırdama, senin resmini yapıyorum! Hımm, biraz eve benzedi.", d: [["Çok güzel", ["Müzeye asalım mı?"], "gulen"], ["Bu ben miyim?", ["Soyut resim bu, sanat böyledir!"]]] }), () => ({ s: "Mavi ile sarıyı karıştırdım, yeşil oldu! Renkler sihir gibi.", d: [["Mor nasıl olur?", ["Kırmızı ile maviden!"], "gulen"]] })],
  spor: [() => ({ s: "Bir… iki… üç… Kaslarım çelik gibi! Zaten çelikten yapıldım.", d: [["Ben de yapayım", ["Hadi! Beş kez zıpla, bekliyorum."], "gulen"], ["Yoruldum", ["Ben de! Kimseye söyleme."]]] }), () => ({ s: "Sen otururken ben seksen kez kaldırdım. Kalk, biraz esne bakalım!", d: [["Esnedim", ["Süper! Belin teşekkür ediyor."], "gulen"]] })],
  kamp: [() => ({ s: "Ateşin başında hikâye zamanı! Ama ateş olan yerde yanında bir büyük bulunmalı.", d: [["Hikâye anlat", Z.hikaye], ["Yıldızlara bak", ["Şu parlak olan bir gezegen olabilir: gezegenler göz kırpmaz!"]]] }), () => ({ s: "Çadırı kurdum ama içinde kendim kayboldum. Pusulan var mı?", d: [["Kuzey ne tarafta?", ["Kutup Yıldızı'nın olduğu tarafta!"], "gulen"]] })],
  muzik: [() => ({ s: "Bu şarkı sana gelsin: Tıngır mıngır ataç, dersini yap da yolun aç!", d: [["Bravo!", ["Teşekkürler! İmza isteyen sıraya girsin."], "gulen"], ["Biraz detone", ["Telim yeni, akort tutmuyor!"], "saskin"]] }), () => ({ s: "Kulaklarını kapatma lütfen, daha yeni öğreniyorum!", d: [["Devam et", ["Sen iyi bir dinleyicisin!"], "ask"]] })],
  balik: [() => ({ s: "Şşş, balıklar duymasın. İki saattir bekliyorum, sabır güzel şey.", d: [["Tuttun mu?", ["Bir çorap tuttum. Teki sende mi?"], "gulen"]] }), () => ({ s: "Tuttum! Çok küçük, geri bırakıyorum. Büyüsün, yine görüşürüz.", d: [["Aferin", ["Doğayı korumak hepimizin işi!"], "gulen"]] })],
};
const TAKIL = [() => ({ s: `Yine mi sen${hitap()}? Şaka şaka, gözüm yollarda kaldı!`, r: "gulen" }), () => ({ s: "Ben zaten büküğüm, senin bahanen ne? Dik otur bakalım!", h: "don" }), () => ({ s: "Bu kadar hızlı tıklarsan parmağın benden önce paslanır!", r: "gulen" }), () => ({ s: "Beni seyretmek serbest ama konu kendi kendine okunmuyor!", h: "dusun" }), () => ({ s: "Çok ciddi bakıyorsun. Bir gülümse, ekran aydınlansın!", h: "zipla", d: [["Gülümsedim", ["İşte oldu! Parlaklık yüzde yüz."], "gulen"]] }), () => ({ s: "Kıyafetimi beğendin mi? Sabahtan beri ayna karşısındayım.", giy: true, h: "don", d: [["Çok şık", ["Biliyordum! Teşekkür ederim."], "sev"], ["Değiştir", kiyafet]] }), () => ({ s: "Sana bir sır vereyim: Zımba bana imreniyor. O bir kez tutar, ben defalarca!", h: "selam" }), () => ({ s: "Seni bekledim, bekledim… Sıkıntıdan kendimi açıp yeniden büktüm!", h: "don" }), () => ({ s: "Çantanda bana yer var mı? Çok yer kaplamam, söz.", h: "zipla", d: [["Var", ["Yaşasın! Kalemlerle iyi geçinirim."], "ask"], ["Dolu", ["Cebine de sığarım!"]]] }), () => ({ s: "Hey, esnediğini gördüm! Uyku bulaşıcı, dikkat et.", r: "uyku" }), () => ({ s: "Bugün saçların çok güzel. Benim hiç yok, oradan biliyorum!", r: "gulen" }), () => ({ s: "Geçerken uğradım, seni bir kontrol edeyim dedim. Her şey yolunda, devam!", h: "selam" })];
/** Yeni kombin; her seferinde başka bir şey söyler. */
function kiyafet() { return { s: sec(["Nasıl, yakıştı mı?", "Dolabımdan bunu seçtim!", "Ta-daa! Yeni tarzım.", "Bu renk gözlerimi açtı!", "Podyuma çıkıyorum, yol açın!"]), giy: true, h: "don", r: "", d: [["Başka dene", kiyafet], ["Bu çok güzel", ["O zaman bugün böyle gezerim!"], "sev"]] }; }
const kapatma = () => ({ s: sec(["Benden sıkıldıysan Kişiselleştirme bölümünden benden kurtulabilirsin. Ama özlersin, söyleyeyim!", "Çok mu konuşuyorum? Kişiselleştirme bölümünden beni kapatabilir ya da daha seyrek çağırabilirsin."]), h: "selam", r: "", d: [["Kal, Ataç!", ["Biliyordum! Yanaklarım kızardı."], "sev"], ["Ayarı aç", "kis"]] });
// ---- Samimi sözler: kişiyi mutlu eder, sonucu değil emeği över.
const SAMIMI = [() => ({ s: `Hoş geldin${hitap()}, çayını koydum. Bugün ne yapıyoruz?`, h: "selam", d: [["Ders", ["Emrin olur, defterleri açtım!"], "gulen"], ["Oyun", "#oyunlar"], ["Hiç", ["O zaman birlikte güzelce oturalım."], "huzurlu"]] }), () => ({ s: `Emret patron! Bugünkü görevim ne?`, h: "selam", d: [["Güldür beni", saka], ["Soru sor", Z.soru], ["Dinlen", ["Sen ne iyi patronsun! Maaşım da raptiye olsun."], "sev"]] }), () => ({ s: `Seni tanıdığıma çok seviniyorum${hitap()}.`, r: "utangac" }), () => ({ s: "Bugün kendine güzel bir şey söyledin mi? Söylemediysen ben söyleyeyim: İyi ki varsın!", h: "zipla", d: [["Sen de iyi ki varsın", ["Ağlayacağım şimdi! Mutluluktan."], "ask"]] }), () => ({ s: `Emeğini görüyorum${hitap()}. Yavaş gitsen de ilerliyorsun.`, r: "gururlu" }), () => ({ s: "Canın sıkkınsa bana yazabilirsin. Bir büyüğünle konuşmak da çok iyi gelir.", h: "selam", d: [["İyiyim", ["Sevindim! Öyle kal."], "gulen"], ["Biraz sıkkın", ["Gel, yanına oturayım. Güvendiğin bir büyüğüne de anlat, olur mu?"], "uzgun"]] }), () => ({ s: `Beşlik çak${hitap()}!`, h: "zipla", d: [["✋ Çak!", ["Şap! Elim yok ama hissettim."], "heyecan"]] }), () => ({ s: "Sana bir sır: Bugün en sevdiğim kullanıcı sensin. Ötekilere söyleme!", r: "utangac", d: [["Söylemem", ["Aramızda kalsın."], "gulen"]] }), () => ({ s: "Kötü bir gün, kötü bir hayat demek değil. Yarın yeni bir sayfa!", h: "oku" }), () => ({ s: `Bugün sana kaç yıldız verelim${hitap()}?`, h: "zipla", d: [["Beş", ["Az bile! Gökyüzünün hepsi senin."], "heyecan"], ["Üç", ["İki de benden, etti beş!"], "sev"]] }), () => ({ s: "Kapıyı çalmadan girdim, kusura bakma. Seni özledim de!", r: "utangac" }), () => ({ s: `Bugün kime teşekkür ettin${hitap()}? Teşekkür, iki kişiyi birden mutlu eder.`, h: "dusun", d: [["Sana!", ["Asıl ben teşekkür ederim!"], "ask"]] })];
// ---- Takım: söylenen takımın formasını giyer ve unutmaz. Hiçbir takımı kötülemez.
const TAKIMSOZ = ["Formayı giydim, atkım nerede?", "Nasıl, yakıştı mı? Tribüne hazırım!", "Renklerin çok güzel! Maçları birlikte izleyelim.", "Bu formayla çok havalı oldum, kabul et!"];
function takimTut(ad) { const t = App.atacTakim(ad); if (!t) return null; Z.b().t.takım = t[0]; Z.keyf(6); Z.kaydet(); return { s: `<b>${t[0]}</b>! ${sec(TAKIMSOZ)}`, giy: { takim: t[0] }, h: "zipla", r: "heyecan", d: [["Çok yakıştı", ["Bugün bununla gezerim! Kazanan dostluk olsun."], "sev"], ["Gol at", () => App.atacSahne("futbol")]] }; }
const takimSor = () => ({ s: `Hangi takımlısın${hitap()}? Söyle, formasını giyeyim!`, h: "zipla", d: [...["Galatasaray", "Fenerbahçe", "Beşiktaş", "Trabzonspor", "Millî Takım"].map(t => [t, () => takimTut(t)]), ["Başka", () => { const x = sohbetAc(); return { ...x, s: "Takımının adını yaz, hemen giyineyim!" }; }], ["Tutmuyorum", ["O zaman ikimiz ataçspor'luyuz!"], "gulen"]] });
function takimSoz() { const t = App.atacTakim(); return t ? { s: sec([`Bugün <b>${t[0]}</b> formamı giydim, belli oluyor mu?`, `Takımımızın renklerini özledim: <b>${t[0]}</b>!`, "Maç günü gibi hissediyorum. Forma üstümde!"]), giy: { takim: t[0] }, h: "zipla", d: [["Yakışmış", ["Aynı takımdayız, ondan!"], "sev"], ["Takım değiştir", takimSor]] } : takimSor(); }
App.atacTakimCevap = s => {
  if (/(hangi takımlısın|takımın (hangisi|ne)|hangi takımı tutuyorsun)/.test(s)) { const t = App.atacTakim(); return t ? { s: `Senin takımın neyse benimki de o: <b>${t[0]}</b>!`, giy: { takim: t[0] }, h: "zipla" } : { ...takimSor(), s: "Ben ataçspor'luyum! Ama senin takımının formasını da giyerim. Sen hangi takımlısın?" }; }
  if (/(takım|forma)/.test(s) && /(sor|değiştir|giy|tak)/.test(s) || /l[iıuü](y[iıuü]m)$|tutuyorum|takım|^\S+(spor)?$/.test(s)) { const t = App.atacTakim(s.replace(/[’'].*$/, "")) || App.atacTakim(s); if (t && (/spor|takım|tutuyorum|l[iıuü]y[iıuü]m|galatasaray|fener|beşiktaş|göztepe|^(gs|fb|bjk|ts)$/.test(s))) return takimTut(t[0]); if (/forma|takım/.test(s) && /(sor|değiştir|giy)/.test(s)) return takimSor(); }
  return null;
};
App.atacKarakterAc = (m, ark) => { const K = App.atacKarakterler, k = Object.keys(K).filter(a => !ark || K[a].g), a = String(m || "").toLocaleLowerCase("tr"), u = { profesör: "bilimci", popçu: "yildiz", dansçı: "balerin", şövalye: "sovalye", kâşif: "kasif", kaşif: "kasif", uçlu: "kalem", pıtır: "silgi", santim: "cetvel", yaprak: "defter", notçuk: "not" }, b = Object.keys(u).find(x => a.includes(x)), z = b ? u[b] : k.find(x => a.includes(x)) || sec(k); return sec(App.atacKarakterSoz(z)); };
const secT = l => { const t = (l || []).filter(x => Z.taze(x.s)); return t.length ? sec(t) : null; };
const dersB = k => { const l = [...kisa(k.ip), ...kisa(k.a)]; return secT(l.map(x => ({ s: `<b>${["Aklında olsun:", "Küçük not:", "Unutma:", "İpucu:"][x.length % 4]}</b> ` + met(x), h: "oku" }))); };
const BILIYOR = ["Biliyor muydun?", "Bunu yeni öğrendim:", "İlginç bilgi:", "Şuna bak:", "Aklıma geldi:"];
function rastgeleDers() { for (let i = 0; i < 12; i++) { const t = KONU[sec(Object.keys(KONU))], l = [...kisa(t.a), ...kisa(t.ip)].filter(x => x.length > 40 && /^[A-ZÇĞİÖŞÜ][^=]*[.!]$/.test(x) && !/^(Örnek|Konu|Kural)/.test(x)); if (l.length) return { s: `<b>${esc(t.ders.ad)}:</b> ` + met(sec(l)), h: "oku", d: [["Konuyu aç", "#" + t.id]] }; } }
const ilSoz = (ad, y) => y.startsWith(ad) ? `<b>${esc(ad)}</b>${y.slice(ad.length)}` : `<b>${esc(ad)}:</b> ${y}`;
const hep = x => x && { ...x, hep: 1 };
const taze2 = () => hv && Date.now() - hv.h.z < 72e5;
/** Konuşabileceği türler: ad, ağırlık (p), yeniden gelmeden önceki dakika (dk), söz (al). Seçimi atac-zeka.js yapar. */
function turler() {
  const k = konu(), o = ogrMi(), rs = ROLSOZ[App.uye?.rol], keyf = Z.keyf(), b = Z.b();
  // Hava, durum ya da yer değişmedikçe 4 saatte bir söylenir.
  if (taze2()) { const a = hv.yer + "|" + (FIRTINA(hv.h.s.weather_code) ? "f" : KAR(hv.h.s.weather_code) ? "k" : YAGMUR(hv.h.s.weather_code) ? "y" : Math.round(hv.h.s.temperature_2m / 12)); if (b.hk !== a) { b.hk = a; b.k.hava = 0; } }
  const T = (ad, p, dk, al) => ({ ad, p, dk, al });
  return [T("hava", 14, 240, () => taze2() && hep(havaSozleri(hv).find(x => !x.yarin))), T("yarin", 6, 720, () => taze2() && hep(havaSozleri(hv).find(x => x.yarin))),
    T("gundem", 30, 2, () => hep(gundem())), T("selam", 5, 360, () => hep(SAAT())), T("can", 3, 300, () => hep(sec(CAN)())),
    T("yer", !ayar.get("emir-konum") && ayar.get("bilgin-yer") !== "1" && hv && b.k.hava ? 6 : 0, 2880, () => hep(yerSor())),
    T("hal", 9, 9, () => secT(HAL.map(f => f()).filter(x => keyf < 60 || !/uzgun|agla|kus/.test(x.r) || Math.random() < .35))),
    ...(k ? [T("ders", 26, 0, () => dersB(k)), T("test", 7, 15, () => hep({ s: sec(["Bu konuyu okuduysan kendini deneyelim mi?", "Teste hazır mısın? Bence hazırsın.", "Şimdi test zamanı mı, ne dersin?"]), d: [["Teste geç", "test"]] }))] : []),
    T("ilginc", 13, 0, () => secT((App.ilginc || []).map(x => ({ s: `<b>${BILIYOR[x.length % 5]}</b> ${x}`, h: "oku" })))),
    T("il", 8, 0, () => { const y = hv && App.ilBilgi?.(hv.yer, hv.il), ad = hv && (hv.il || hv.yer); if (y && Z.taze(ilSoz(ad, y))) return { s: ilSoz(ad, y), h: "oku", d: [["İlleri aç", "#iller"]] }; return secT((App.ilListesi || []).map(x => ({ s: ilSoz(x[0], x[1]), h: "oku", d: [["Haritalar", "#harita"]] }))); }),
    T("tarih", 6, 60, () => { const d = new Date(), g = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); return secT(["turkiye", "dunya"].flatMap(k => App.tarih(k)).filter(x => x[0] === g).map(x => ({ s: `<b>Tarihte bugün, ${x[1]}:</b> ${x[2]}`, h: "oku", d: [["Devamı", "#tarih"]] }))); }),
    T("dersb", 8, 0, rastgeleDers), T("soru", o ? 17 : 6, 0, Z.soru), T("bilmece", 7, 4, Z.bilmece), T("hikaye", 4, 20, Z.hikaye), T("siir", 3, 30, Z.siir), T("teker", 4, 25, Z.teker), T("saka", 7, 4, saka),
    T("gorev", o && App.uye ? 9 : 0, 60, () => hep(App.yetenek.gorevSoz())), T("ikram", 13, 12, () => hep(App.yetenek.teklif())), T("mola", 5, 45, () => hep(App.yetenek.mola())), T("baskent", 5, 10, App.yetenek.baskentSor), T("minioyun", 6, 12, () => hep(sec([App.yetenek.tkm, App.yetenek.zar])())), T("odak", o ? 3 : 0, 90, () => hep(App.yetenek.odakSor())),
    T("tani", o ? 8 : 4, 8, Z.tani), T("hatirla", 5, 90, Z.hatirla), T("durum", 8, 40, Z.durum),
    { ...T("sayfa", 42, 0, () => App.sayfaSoz()), sik: 1 }, T("karakter", 15, 4, () => { const k = Object.keys(App.atacKarakterler); for (let i = 0; i < 6; i++) { const x = secT(App.atacKarakterSoz(sec(k))); if (x) return x; } return null; }), T("takim", 5, 240, () => hep(takimSoz())), T("samimi", 11, 4, () => secT(SAMIMI.map(f => f()))),
    T("sahne", 15, 3, () => { const [ad, l] = sec(Object.entries(SAHNE)), x = secT(l.map(f => f())); return x && { ...x, sahne: ad }; }), T("takil", 9, 5, () => secT(TAKIL.map(f => f()))), T("kapatma", ayar.get("bilgin-kapatma") ? 2 : 1, 4320, () => { ayar.set("bilgin-kapatma", "1"); return hep(kapatma()); }),
    T("sohbet", 11, 2, () => secT([...SOHBET, ...(o ? OGR : [])].map(f => f()))), ...(rs ? [T("rol", 10, 6, () => secT(rs.map(f => f())))] : [])].filter(t => t.p && !(App.takvim?.ciddi() && /^(sahne|karakter|takil|saka|takim|teker|bilmece|minioyun|ikram|sohbet|kapatma)$/.test(t.ad)));
}
function soz() {
  if (Date.now() - sonHar > 9e4 && !dalgin) { dalgin = 1; return { s: `Orada mısın${hitap()}?`, r: "saskin", d: [["Buradayım", ["Oh, merak ettim!"], "gulen"], ["Dalmışım", ["Olur öyle. Biraz esneyelim mi?"], "gulen"]] }; }
  sonKonu = konu()?.id || ""; havaIste(); gundemIste();
  // Saat ve takvim önce gelir: 21.00'den sonra öğrenciye uyku, özel günde kutlama.
  const TK = App.takvim, tz = Date.now(); if (TK) {
    if (TK.gece() && tz - sonUyku > 12e4) { const x = TK.uyku(); if (x) { sonUyku = tz; return x; } }
    if (tz - sonTakvim > (TK.ozel() ? 15e4 : 9e5)) { const x = TK.soz(); if (x && (sonTakvim ? Math.random() < .75 : true)) { sonTakvim = tz; Z.soylendi(x.s); return x; } }
  }
  // Yeni açılan sayfada çoğu zaman önce o sayfadan söz eder; kitap okurken yalnız sayfadan konuşur.
  if (sonYol !== yol() || /^oku-/.test(yol())) { const ilk = sonYol !== yol(); sonYol = yol(); const x = (!ilk || Math.random() < .7) && App.sayfaSoz(); if (x) { Z.soylendi(x.s); return x; } }
  return Z.sozSec(gnd.some(x => x.on && !denen.has(x.s)) ? turler().filter(t => t.ad === "gundem").map(t => ({ ...t, dk: 0 })) : turler()) || Z.sozSec(turler()) || Z.soru();
}
function karsila() {
  const b = Z.b(), yeni = !b.son && !ayar.get("bilgin-tanisti"), d = dilim(), gun = b.son ? Math.floor((Date.now() - b.son) / 864e5) : 0; ayar.set("bilgin-tanisti", "1"); b.son = Date.now(); Z.keyf(8);
  const s = yeni ? "Hoş geldin. Ben Ataç. İyi vakit geçir, ben buralardayım." : gun >= 2 ? sec([`${gun} gündür görüşmedik, hoş geldin! Anlatacaklarım birikti.`, `Hoş geldin! ${gun} gün olmuş, kâğıtlar bile seni sordu.`]) : sec(["Hoş geldin. İyi vakit geçir, ben buralardayım.", "Hoş geldin! Ne zaman istersen bana yaz, ben buralardayım.", "Seni görmek güzel. İyi vakit geçir!", "Hoş geldin! Bugün birlikte neler öğreneceğiz bakalım."]);
  // Gece giren öğrenciyi uykuya yollar, özel günde selamdan sonra kutlar.
  const TK = App.takvim; if (TK?.gece()) { const x = TK.uyku(); if (x) { sonUyku = Date.now(); return { ...x, s: `${SELAM[d]}${hitap()}! ${x.s}` }; } }
  if (TK?.ozel()) { const x = TK.soz(); if (x) { sonTakvim = Date.now(); Z.soylendi(x.s); return { ...x, s: `${SELAM[d]}${hitap()}! ${x.s}` }; } }
  return { s: `${SELAM[d]}${hitap()}! ${s}`, h: "selam", uyan: d === 0, d: [["Hoş bulduk", ["Hadi başlayalım!", "Seni görmek ne güzel!", "İşte bu enerji!"], "sev"], ["Yazışalım", sohbetAc]] };
}
/** Sabah: önce uyur, sonra gözlerini açıp selam verir. */
function uyanarak(x) { yaz({ s: "Zzz… Hımm… Aa, biri mi geldi?", r: "uyku" }); const e = $("#atac"); setTimeout(() => { if ($("#atac") !== e || e.dataset.r !== "uyku" || e.classList.contains("git")) return; yaz({ s: "Haaaf!", r: "saskin", e: "" }); setTimeout(() => { if ($("#atac") === e && e.dataset.r === "saskin") yaz(x); }, 1100); }, 2400); }

// ---- Görünme
function git_() { clearTimeout(kapat); clearTimeout(sevZ); const e = $("#atac:not(.git)"); if (!e) return; yazisma = false; e.dataset.c = App.atacCikis(); e.classList.add("git"); setTimeout(() => e.remove(), e.dataset.c === "selam" ? 1500 : 950); }
const sure = (sn = 13) => { clearTimeout(kapat); kapat = setTimeout(git_, sn * 1000); };
let yazisma = false;
const dugme = () => cevap.length ? `<div class="at-d">${cevap.map(([a], i) => `<button type="button" data-at="${i}">${a}</button>`).join("")}</div>` : "";
function yaz(x) {
  let e = $("#atac:not(.git)"); cevap = x.d || []; sonSoz = x.s;
  const yeni = !e; if (yeni) { yazisma = false; $("#atac")?.remove(); document.body.insertAdjacentHTML("beforeend", `<div id="atac" data-g="${App.atacGiris()}"><div class="at-m" aria-live="polite"></div><button type="button" class="at-c" aria-label="Ataç'ı sev"></button></div>`); e = $("#atac"); if (/^sohbet-|^iletisim/.test(yol())) e.classList.add("yuk"); }
  // Figür: sahne, yeni kıyafet ya da olduğu gibi (cevap verirken üstü değişmez).
  const sah = x.sahne && App.atacSahneleri[x.sahne]?.(), fg = e.querySelector(".at-c");
  if (sah) { e.dataset.sn = x.sahne; fg.innerHTML = sahneSvg(sah); x = { ...x, e: sah.e || "", h: sah.h ? "" : x.h || "yok", r: x.r ?? "" }; }
  else if (yeni || x.giy || x.kr) { delete e.dataset.sn; if (!x.r) x = { ...x, r: x.r ?? (x.kr ? "" : undefined) }; fg.innerHTML = figur(x.kr ? App.atacBurun(x.kr) : App.atacGiyin(x.giy === true ? {} : x.giy || {})); e.dataset.kr = x.kr || ""; }
  // Söz bir yüz istemiyorsa keyfi yüzüne yansır.
  const r = x.r ?? (!e.dataset.sn && Math.random() < .4 ? Z.YUZ[Z.hal()] : "");
  e.dataset.h = ""; void e.offsetWidth; e.dataset.h = x.h || (r || e.dataset.sn ? "" : sec(HAREKET)); e.dataset.r = r; if (!e.dataset.sn || sah) e.dataset.e = x.e ?? ""; if (r) { clearTimeout(sevZ); e.classList.remove("mutlu"); }
  const m = e.querySelector(".at-m");
  if (yazisma) { balon(x.s, ""); m.querySelector(".at-dk").innerHTML = dugme(); sure(120); return; }
  m.classList.toggle("uzun", !!x.uzun); m.innerHTML = `${x.ad ? `<b class="at-ad">${x.ad}</b>` : ""}<p>${x.s}</p>${dugme()}<button type="button" class="at-x" data-at="kapat" aria-label="Ataç'ı gönder">✕</button>${cevap.some(c => c[1] === sohbetAc) ? "" : `<button type="button" class="at-yz" data-at="yaz">Ataç'a yaz…</button>`}`;
  sure(x.uzun ? 40 : x.tur === "soru" ? 30 : cevap.length > 2 ? 20 : cevap.length ? 16 : 13);
}
// ---- Yazışma penceresi. Konuşma saklanmaz; pencere kapanınca silinir.
function balon(s, kim) { const l = $("#atac .at-log"); if (!l) return; const p = document.createElement("p"); p.className = kim; p.innerHTML = s; l.append(p); while (l.children.length > 40) l.firstChild.remove(); l.scrollTop = p.offsetTop - 30; return p; }
function sohbetAc() {
  const e = $("#atac:not(.git)"); if (!e) { yaz({ s: "" }); return sohbetAc(); }
  yazisma = true; e.classList.add("yazis"); const m = e.querySelector(".at-m"); m.classList.remove("uzun");
  m.innerHTML = `<div class="at-log" role="log"></div><div class="at-dk"></div><form class="at-f"><input name="y" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Bana bir şey yaz" aria-label="Ataç'a yaz"><button class="pri" aria-label="Gönder">➤</button></form><button type="button" class="at-x" data-at="bitir" aria-label="Yazışmayı kapat">✕</button>`;
  setTimeout(() => m.querySelector("input")?.focus({ preventScroll: true }), 60); yerlestir();
  return { s: sec(["Dinliyorum! Sorunu yaz ya da sohbet edelim.", "Yaz bakalım, aklında ne var?", "Buradayım! Soru sor, hikâye iste, bilmece iste…"]), h: "selam", d: [["Soru yarışı", Z.soru], ["Hikâye anlat", Z.hikaye], ["Bilmece", Z.bilmece]] };
}
// Telefonda klavye açılınca pencere klavyenin üstünde kalır.
function yerlestir() { const e = $("#atac.yazis"), v = window.visualViewport; if (e && v) { const a = Math.max(0, innerHeight - v.height - v.offsetTop); e.style.bottom = a > 60 ? a + 6 + "px" : ""; e.classList.toggle("klavye", a > 60 || v.height < 460); } }
window.visualViewport?.addEventListener("resize", yerlestir);
document.addEventListener("submit", async e => {
  if (!e.target.matches?.(".at-f")) return; e.preventDefault(); const g = e.target.y, m = g.value.trim(), a = $("#atac"); if (!m || a.dataset.bekle) return;
  g.value = ""; sonHar = Date.now(); balon(esc(m), "ben"); a.dataset.bekle = 1; a.dataset.h = "dusun"; a.dataset.r = ""; sure(120); const b = balon("<i></i><i></i><i></i>", "nokta"), z = Date.now();
  let x; try { x = await Z.cevapVer(m); } catch { x = { s: "Kafam karıştı, bir daha yazar mısın?", r: "saskin" }; }
  await new Promise(r => setTimeout(r, Math.max(0, 500 - (Date.now() - z)))); delete a.dataset.bekle; b?.remove(); if (a.isConnected && yazisma) yaz(x);
});
// ---- Test çözerken ve oyun oynarken arada bir takılır. Cevap vermez; soruyu, şıkları ve oyun alanını örtmeyen bir yer yoksa hiç çıkmaz.
const ARA = {
  test: [() => ({ s: "Pişt! Kopya vereyim mi?", h: "dusun", d: [["Ver", ["Kopyam şu: Soruyu iki kez oku!", "Doğru cevap A, B, C ya da D. Kesin bilgi!", "Önce yanlış olduğunu bildiğin şıkları ele. En iyi kopya bu!", "Kopyayı kendi aklından çek. Orada hepsi var!"], "gulen"], ["Olmaz", ["Aferin! Seni deniyordum.", "Bravo, dürüstlük sınavını geçtin!"], "sev"]] }), () => ({ s: "Şşş, ben burada yokum. Sen soruna bak!", h: "" }), () => ({ s: "Kaşlarını çatma, bu soru senden korkuyor!", r: "gulen" }), () => ({ s: "Cevabı biliyorum ama ağzımı ataçladım!", r: "saskin", d: [["Söyle!", ["Mmm mmm! Gördün mü, olmuyor."], "saskin"]] }), () => ({ s: "Acele yok. Derin bir nefes al, sonra oku.", h: "selam" }), () => ({ s: "Yanındakine bakma! Yanındaki benim, ben de bilmiyorum.", r: "gulen" }), () => ({ s: "Kalemim yok ama sana güveniyorum!", h: "zipla" }), () => ({ s: "Öğretmen gelirse beni kâğıt tutuyor sansın!", h: "don" }), () => ({ s: "Son şıkkı da oku, orada tuzak olabilir!", h: "dusun" })],
  oyun: [() => ({ s: "Sana hile öğreteyim mi?", h: "dusun", d: [["Öğret", ["Hilenin adı: Çok çalışmak!", "Gözünü ekrandan ayırma. İşte bütün hile!"], "gulen"], ["Hayır", ["Hak ederek kazanan, gerçek şampiyondur!"], "sev"]] }), () => ({ s: "Ben oynasam çoktan kaybetmiştim. Harikasın!", r: "gulen" }), () => ({ s: "Dikkat, dikkat! Rekor kokusu alıyorum!", h: "zipla" }), () => ({ s: "Sağa mı baksan? Yoksa sola mı? Neyse, karışmıyorum!", h: "don" }), () => ({ s: "Sıra bende mi? Değil mi? Peki…", r: "uzgun" }), () => ({ s: "Şampiyon sensin, ben amigo! Hey hey hey!", h: "zipla", giy: { sapka: "parti" } }), () => ({ s: "Bitince bana da bir el ver, olur mu?", h: "selam" }), () => ({ s: "Patlamış mısırımı aldım, seni izliyorum!", h: "selam" })],
};
let araSon = Date.now(), araAra = 6e4;
/** Şu an test ya da oyun sürüyorsa adı. Süreli denemede ve çevrim içi odada çıkmaz. */
const araYer = () => $("#app #soru") ? ($("#sure")?.textContent ? "" : "test") : /^oyun-/.test(yol()) && $("#app .oy-ust") && !$("#app .oy-son") ? "oyun" : "";
function araBak(zorla) {
  const y = araYer(); if (!y || $("#atac") || ayar.get("bilgin-atac") === "kapali" || document.hidden || Date.now() < susma || document.querySelector("#kps,#zp,#cagri,.acik#dig,dialog[open]") || window.speechSynthesis?.speaking || !zorla && Date.now() - araSon < araAra) return false;
  yaz(secT(ARA[y].map(f => f())) || sec(ARA[y])()); const e = $("#atac"); e.classList.add("ara"); e.dataset.g = "kay"; araYerlestir(e, y);
  if (!e.isConnected) return false; araSon = Date.now(); araAra = (ayar.get("bilgin-atac") === "az" ? 24e4 : 8e4) + Math.random() * 6e4; sure(7); return true;
}
/** Soruya, düğmelere ve oyun alanına değmeyen ilk yüksekliği bulur; yoksa çıkmaz. */
function araYerlestir(e, y) {
  const g = e.offsetWidth, b = e.offsetHeight, sag = innerWidth - e.getBoundingClientRect().right, x0 = innerWidth - sag - g, x1 = innerWidth - sag;
  const dolu = [...document.querySelectorAll(y === "test" ? "#soru,#app .opts button:not(:disabled),#ile button,#so,#cik" : "#app .oy-ust,#app .oy-ust ~ *,#app canvas")].map(k => k.getBoundingClientRect()).filter(r => r.width && r.right > x0 && r.left < x1);
  for (let ust = innerHeight - b - 8; ust > 60; ust -= 12) if (!dolu.some(r => r.bottom > ust - 4 && r.top < ust + b + 4)) { e.style.bottom = `${innerHeight - ust - b}px`; return; }
  clearTimeout(kapat); e.remove();
}
// Konu ya da kitap beğenilince teşekkür eder; beğeni geri alınınca kibarca karşılar.
const TESEKKUR = ["Teşekkür ederim! Bu beğeni günümü güzelleştirdi.", "Yaşasın, beğendin! Çok teşekkürler.", "Kalbin bana ulaştı! Teşekkür ederim.", "Sağ ol! Beğenilen konu daha kolay öğrenilir.", "Teşekkürler! CaN bunu görünce çok sevinecek.", "Bir kalp daha! Defterime ataçladım, teşekkürler.", "Ne kadar naziksin! Teşekkür ederim.", "Beğenmene çok sevindim! Hadi devam edelim."];
document.addEventListener("click", e => {
  const b = e.target.closest?.("button[data-begen],#kbeg"); if (!b) return;
  setTimeout(() => {
    if (ayar.get("bilgin-atac") === "kapali" || Date.now() < susma || yazisma) return; const kt = b.id === "kbeg";
    if (b.getAttribute("aria-pressed") === "true") { Z.keyf(6); yaz({ s: sec(TESEKKUR.filter(x => x !== sonSoz)), r: "", h: "sevin", d: [["Rica ederim", ["Sen bir tanesin!", "Kibarlığın bana da bulaştı!"], "sev"], kt ? ["Başka kitaplar", "#kitaplar"] : ["Ne çalışsam?", neCalis]] }); sev(false); }
    else yaz({ s: sec(["Olsun, fikrini değiştirebilirsin. Yine de sağ ol!", "Kalbi geri aldın, küsmedim. Birazcık!"]), r: "uzgun" });
    sure(8);
  }, 80);
});
App.atacKopya = () => { const x = ARA.test[0]().d[0]; return { s: sec(x[1]), r: "gulen" }; }; App.atacUygun = () => uygun() && !yazisma && !$("#atac:is(.yazis,.ara)"); App.atacAra = () => araBak(true);
const kur = sn => { havaIste(); clearTimeout(saat); saat = setTimeout(() => { if (uygun() && !$("#atac")) { const x = bekleyen ? karsila() : soz(); x.uyan ? uyanarak(x) : yaz(x); bekleyen = null; kur(ayar.get("bilgin-atac") === "az" ? 150 + Math.random() * 90 : 26 + Math.random() * 22); } else { araBak(); kur($("#atac") ? 15 : 8); } }, sn * 1000); };
/** Sevilince: yanakları kızarır, gözleri kısılır, kalpler uçar. */
const SEVGI = ["Hihi, gıdıklandım!", "Ay, utandım şimdi!", "Çok hoşuma gitti!", "Biraz daha, biraz daha!", "Sen ne tatlısın!", "En sevdiğim arkadaşım sensin!", "Kıpkırmızı oldum, bak!", "Bir daha dokunursan mırlayacağım!", "Metalim ısındı!", "Bugün aldığım en güzel sevgi!", "Kalbim tık tık tık!", "Bu hareketi patentleyelim!", "Kâğıtlar kıskanacak!", "Ohh, belim açıldı!", "Sevilmek ne güzel şey!", "Bana mı? Hepsi bana mı?", "Gülmekten çözüleceğim!", "Seni defterime ataçladım!", "Tam oram kaşınıyordu!"];
let sevL = []; const sevSec = () => { if (!sevL.length) sevL = [...SEVGI].sort(() => Math.random() - .5); return sevL.pop(); };
function sev(sozlu = true) {
  if (yazisma) sozlu = false;
  const e = $("#atac:not(.git)"); if (!e) return; clearTimeout(sevZ); e.classList.add("mutlu"); e.style.setProperty("--kiz", Math.min(1, .55 + ++sevgi * .1));
  if (sozlu) { const don = sevgi > 9, p = don ? "Dur dur, başım döndü!" : sevSec(); Z.keyf(3); yaz({ s: p, h: don ? "don" : "sevin", d: MENU() }); if (don) sevgi = 0; }
  if (e.querySelectorAll(".at-kalp").length < 8) for (let i = 0; i < 3; i++) { const k = document.createElement("i"); k.className = "at-kalp"; k.textContent = "♥"; k.style.cssText = `--x:${Math.round(Math.random() * 56 - 28)}px;--g:${(i * .13).toFixed(2)}s;right:${22 + Math.random() * 24}px`; k.onanimationend = () => k.remove(); setTimeout(() => k.remove(), 1800); e.append(k); }
  sevZ = setTimeout(() => { sevgi = 0; e.classList.remove("mutlu"); }, 3200); sure(yazisma ? 120 : 12);
}
// Parmağı ya da fareyi üzerinde gezdirmek de sevmektir.
let iz = 0, sonSev = 0;
document.addEventListener("pointermove", e => { if (!$("#atac") || !e.target.closest?.(".at-c") || e.pointerType === "mouse" && !e.buttons && iz > 1e4) { iz = 0; return; } iz += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0); if (iz > 60 && Date.now() - sonSev > 900) { iz = 0; sonSev = Date.now(); sev(); } }, { passive: true });
document.addEventListener("click", e => {
  if (e.target.closest?.(".at-c")) { if (Date.now() - sonSev > 350) { sonSev = Date.now(); sev(); } return; }
  const b = e.target.closest?.("[data-at]"); if (!b) { if (e.target.closest?.("#app [data-s]") || $("#atac.ara") && e.target.closest?.("#app")) git_(); return; }
  if (b.dataset.at === "yaz") { const x = sohbetAc(); return yaz(x); } if (b.dataset.at === "bitir") { kur(90); return git_(); }
  if (b.dataset.at === "kapat") { Z.keyf(-8); if (Date.now() < susma) return git_(); susma = Date.now() + 6e5; kur(610); yaz({ s: sec(["Böyle yapma ama! Peki, biraz susuyorum. Sonra yine gelirim.", "Tamam tamam, köşeme çekiliyorum.", "Peki, sessizlik zamanı. On dakika sonra gelirim."]), r: "uzgun" }); sure(3.5); return; }
  const [, y, ek] = cevap[b.dataset.at] || []; if (!y) return;
  sonHar = Date.now(); if (yazisma && y[0] !== "#" && y !== "kis") balon(cevap[b.dataset.at][0], "ben"); Z.keyf(1);
  if (typeof y === "function") yaz(y());
  else if (Array.isArray(y)) { yaz({ s: sec(y), r: /^(sev|istek|yer)?$/.test(ek || "") ? "" : ek, h: ek === "sev" || ek === "gulen" ? "zipla" : /^(uzgun|uyku|saskin)$/.test(ek) ? "" : "selam", d: ek === "istek" ? [["Fikrimi yaz", "#istek"]] : [] }); if (ek === "yer") ayar.set("bilgin-yer", "1"); if (ek === "sev") sev(false); sure(yazisma ? 120 : 9); }
  else if (y === "kis") { git_(); App.kisisel?.ac("ayar"); } else if (y[0] === "#") { git_(); location.hash = y.slice(1); } else { git_(); $(`#app .tabs [data-s=${y}]`)?.click(); scrollTo(0, 0); }
});
// Sayfa değişince eski söz gider (cevap beklenen karşılama kalır), kısa süre sonra yenisi gelebilir.
let son = 0; addEventListener("hashchange", () => { if (!acik() || konu() || sonKonu) git_(); if (Date.now() - son > 3e4 && Date.now() > susma) { son = Date.now(); kur(9); } });
App.atacSahne = ad => { const l = SAHNE[ad]; return { ...sec(l)(), sahne: ad }; }; App.atacKiyafet = kiyafet; App.atacKapatma = kapatma;
/** Kişiselleştirme'deki ayar değişince. */
App.atacAyar = v => { susma = 0; if (v === "kapali") { yaz({ s: sec(["Peki, ben kaçtım! Özlersen Kişiselleştirme bölümündeyim.", "Hoşça kal! Beni buradan geri çağırabilirsin."]), r: "uzgun" }); sure(4); } else { yaz({ s: v === "az" ? "Tamam, arada bir uğrarım!" : "Geri geldim! Sık sık görüşelim.", r: "gulen", h: "zipla" }); sure(5); kur(40); } };
App.atacSohbet = () => yaz(sohbetAc()); App.atacSaka = saka; App.atacCalis = neCalis;
App.atacHavaSor = () => taze2() ? hep(havaSozleri(hv)[0]) : { s: "Hava bilgisine şu an ulaşamadım. Biraz sonra yine sor." };
App.atacGundemSor = () => { denen.clear(); return gundem() || { s: "Bugün Süper Lig maçı ya da önemli bir deprem haberi görmüyorum. Sakin bir gün!", h: "selam" }; };
App.atac = () => acik() && yaz(soz()); App.atacYaz = yaz;
/** Test bitince sonuca göre tepki verir. */
App.atacTest = (d, n) => setTimeout(() => {
  const y = d / n; Z.keyf(y >= .7 ? 10 : 1); if (!acik() || Date.now() < susma || n < 3) return;
  yaz(y === 1 ? { s: `Hepsi doğru${hitap()}! Gözlerime inanamıyorum!`, r: "ask", d: [["Yaşasın!", ["Yaşasın! Seninle gurur duyuyorum."], "sev"]] } : y >= .7 ? { s: sec(["Çok iyiydin! Az kaldı, hepsi doğru olacak.", "Bravo! Emeğinin karşılığını aldın."]), r: "gulen", h: "zipla" } : y >= .4 ? { s: "Fena değil! Yanlışlarına bakarsan bir dahakine uçarsın.", h: "selam", d: [["Yanlışlarıma bak", "#yanlislar"]] } : { s: "Olsun, üzülme. Bu konuyu birlikte bir daha okuyalım.", r: "uzgun", d: [["Tamam", ["İşte bu! Pes etmeyen kazanır."], "gulen"], ["Ne çalışsam?", neCalis]] });
}, 900);
/** Giriş yapınca hemen, uygulama günün ilk açılışında biraz sonra karşılar. */
App.atacKarsila = giris => { if (ayar.get("bilgin-atac") === "kapali") return; const g = new Date().toDateString() + (App.uye?.id || ""); if (!giris && ayar.get("bilgin-selam") === g) return; ayar.set("bilgin-selam", g); bekleyen = true; susma = 0; kur(giris ? 1.5 : 4); };
kur(12);
}
