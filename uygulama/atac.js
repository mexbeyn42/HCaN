// Ataç: ara sıra sağ altta çıkan küçük arkadaş. Bilgi verir, hâl hatır sorar, dokununca sevinir. Admin sayfalarında ve oyun sürerken çıkmaz.
// Vektör çizimdir, resim dosyası kullanmaz. Görünmediği zaman sayfada hiçbir öğesi yoktur, bir zamanlayıcıdan başka iş yapmaz.
{
const { $, ayar, met, esc } = App, HAREKET = ["selam", "zipla", "don", "dusun", "oku"], sec = l => l[Math.floor(Math.random() * l.length)],
  TEL = "M23.200 53C22.800 64 23 80 32.600 80 42 80 39.500 68 38.500 60 37.500 48 41 32 44.500 20 47 10 41 3.400 31.400 3.400 21 3.400 18 12 15 22 10 34 9 44 9.400 54 10 76 18 103.600 35 103.600 50 103.600 52 90 51 78 50 66 48 58 55.600 48.400", CIZIM = `<svg viewBox="-5 -4 72 112" width="68" height="106" aria-hidden="true"><defs><radialGradient id="at-gz" cx=".4" cy=".32" r=".75"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#cfcfd4"/></radialGradient></defs><g class="at-b"><g fill="none" stroke-linecap="round"><path d="${TEL}" stroke="#6f7076" stroke-width="6"/><path d="${TEL}" stroke="#96979d" stroke-width="4.400"/><path d="${TEL}" stroke="#b9babf" stroke-width="1.500" transform="translate(-.8 -.5)"/></g>
<g class="at-g"><circle cx="12.8" cy="30.6" r="11.700" fill="url(#at-gz)" stroke="#b9b9bd" stroke-width=".6"/><g class="at-p"><circle cx="14.2" cy="30.6" r="7.600" fill="#3a2828"/><circle cx="11.8" cy="27.8" r="1.500" fill="#fff" opacity=".55"/></g></g><g class="at-g"><circle cx="40.6" cy="37.8" r="11.700" fill="url(#at-gz)" stroke="#b9b9bd" stroke-width=".6"/><g class="at-p"><circle cx="39.4" cy="37.8" r="7.600" fill="#3a2828"/><circle cx="37.0" cy="35.0" r="1.500" fill="#fff" opacity=".55"/></g></g>
<g class="at-y" fill="#ff5d7e"><ellipse cx="9" cy="47" rx="8" ry="5"/><ellipse cx="45" cy="54.500" rx="8" ry="5"/></g><g class="at-u" fill="none" stroke="#3a2828" stroke-width="3.600" stroke-linecap="round"><path d="M5 33q7.800-10 15.600 0"/><path d="M33 40q7.800-10 15.600 0"/></g>
<g class="at-k" fill="none" stroke="#3f2d2d" stroke-width="6" stroke-linecap="round"><path d="M10.500 11.800q7-2.200 14-.2"/><path d="M39.500 17.500q7 .8 11.500 6"/></g>
<g class="at-o"><path d="M5 82q14-6 27 2 13-8 27-2v23q-14-5-27 3-13-8-27-3z" fill="#fff" stroke="#176b4a" stroke-width="3" stroke-linejoin="round"/><path d="M32 84v24M12 89q7-2 14 1M12 96q7-2 14 1M38 90q7-3 14-1M38 97q7-3 14-1" fill="none" stroke="#3aa976" stroke-width="2" stroke-linecap="round"/></g></g>
<g class="at-s" fill="#f5a524" font-family="sans-serif" font-weight="800" font-size="24"><text x="54" y="18">?</text></g></svg>`;
let saat, kapat, susma = 0, sira = Math.floor(Math.random() * 4), sonKonu = "", cevap = [], sevgi = 0, sevZ = 0, bekleyen = null, sonSoz = "";
const yol = () => location.hash.slice(1), adi = () => esc(App.uye ? App.kisi?.kisa(App.uye.id, App.uye.ad) || "" : ""), hitap = () => adi() ? ", " + adi() : "";
const konu = () => { const k = KONU[yol()]; return k && $("#app .konu #ic .mak:not(.bekle)") ? k : null; };
const acik = () => ayar.get("bilgin-atac") !== "kapali" && !document.documentElement.classList.contains("kapida") && !/^(panel|uye-|uyeler|cevrim)/.test(yol()) && (!/^(oyun|oda)-/.test(yol()) || !!$("#app :is(.oy-mod,.oy-son)"));
const uygun = () => acik() && !document.hidden && Date.now() > susma && !(KONU[yol()] && !konu()) && !document.querySelector("#kps,#zp,#cagri,.acik#dig,dialog[open]") && !window.speechSynthesis?.speaking && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
const kisa = l => (l || []).filter(x => typeof x === "string" && x.length > 15 && x.length < 150 && !x.includes("[["));

// ---- Sözler. Bir söz: { s: yazı, h: hareket, d: [[düğme, cevap ya da "#sayfa" ya da işlev], ...] }
const SOHBET = [
  () => ({ s: `Nasılsın${hitap()}?`, h: "selam", d: [["İyiyim", ["Buna çok sevindim! Hadi güzel bir şey öğrenelim.", "Harika! Senin neşen bana da geçti."]], ["Şöyle böyle", ["Olur öyle günler. Bir bardak su iç, biraz esne, iyi gelir.", "Küçük bir oyun keyfini yerine getirir belki."]], ["Kötüyüm", ["Üzüldüm. Bunu annenle, babanla ya da öğretmeninle konuşmak iyi gelir. Ben de buradayım.", "Geçecek. Güvendiğin bir büyüğüne anlatırsan yükün hafifler."]]] }),
  () => ({ s: "Günün güzel geçiyordur umarım!", h: "zipla", d: [["Güzel geçiyor", ["Ne güzel! Hep böyle geçsin."]], ["Pek değil", ["Gün daha bitmedi. Birlikte güzelleştirelim!"]]] }),
  () => ({ s: "Öyle boş boş bakma! Bir soru çözelim mi?", h: "dusun", d: [["Çözelim", "#deneme"], ["Bakıyorum işte", ["Peki, bak bakalım. Ben de sana bakarım!", "Göz kırpmama yarışı mı bu? Ben kazanırım!"]]] }),
  () => ({ s: "Bir şey mi arıyorsun? Üstteki büyüteç her şeyi bulur.", h: "dusun" }),
  () => ({ s: "Sıkıldın mı? Oyunlar seni bekliyor.", h: "zipla", d: [["Oyunlara git", "#oyunlar"], ["Sıkılmadım", ["Süper! O zaman devam."]]] }),
  () => ({ s: "Bugün su içtin mi? Beyin suyu çok sever.", h: "selam", d: [["İçtim", ["Aferin! Beynin sana teşekkür ediyor."]], ["Unuttum", ["Hadi bir bardak iç, ben seni beklerim."]]] }),
  () => ({ s: "Bugün yeni bir şey öğrendin mi?", h: "dusun", d: [["Öğrendim", ["Bravo! Birine anlatırsan hiç unutmazsın."]], ["Henüz değil", ["O zaman bir konu seçelim. En kısasından başla!"]]] }),
  () => ({ s: "Dik otur bakalım! Ben ataçım ama sen bükülme.", h: "don" }),
  () => ({ s: "Beni sevmek istersen üzerime dokun. Utanırım ama hoşuma gider.", h: "selam" }),
  () => ({ s: "Ben Ataç! Bilgisayarlarda yardım eden ilk ünlü ataç, Office 97 programındaydı. Büyük amcam sayılır.", h: "oku" }),
  () => ({ s: "Şaka zamanı! Matematik kitabı neden üzgünmüş?", h: "dusun", d: [["Neden?", ["Çünkü çok problemi varmış!"]]] }),
  () => ({ s: "Şaka zamanı! Kalem silgiye ne demiş?", h: "dusun", d: [["Ne demiş?", ["Hatalarımı örttüğün için sağ ol!"]]] }),
  () => ({ s: "Yanlış yapmaktan korkma. Her yanlış, doğruya giden bir basamaktır.", h: "selam" }),
  () => ({ s: "Uzun süredir ekrana mı bakıyorsun? 20 saniye uzağa bak, gözlerin dinlensin.", h: "dusun", d: [["Baktım", ["Gözlerin parladı!"]]] })];
const CAN = [
  () => ({ s: "Bu uygulamayı <b>CaN</b> yaptı. Beğendin mi?", h: "selam", d: [["Çok beğendim", ["Yaşasın! CaN duyarsa çok sevinir."], "sev"], ["Fena değil", ["Daha iyi olsun diye fikrini yaz, CaN okur."], "istek"]] }),
  () => ({ s: "CaN beni de bu uygulamayı da özenle yaptı. Aklına gelen bir fikir var mı?", h: "zipla", d: [["Fikrim var", "#istek"], ["Böyle güzel", ["Sağ ol! Bunu duymak ne hoş."], "sev"]] })];
const SAAT = () => { const s = new Date().getHours(), a = hitap(); return s < 5 || s >= 22 ? { s: `Saat geç oldu${a}. Uyku, öğrendiklerini aklına yerleştirir.`, h: "dusun", d: [["Birazdan yatarım", ["Şimdiden iyi geceler!"]]] } : s < 11 ? { s: `Günaydın${a}! Kahvaltını yaptın mı?`, h: "selam", d: [["Yaptım", ["Süper, enerjin tamam!"]], ["Yapmadım", ["Önce kahvaltı, sonra ders!"]]] } : s < 17 ? { s: `İyi günler${a}! Nasıl gidiyor?`, h: "selam", d: [["İyi gidiyor", ["Böyle devam!"]], ["Zorlanıyorum", ["Küçük adımlarla git: önce bir konu, sonra bir test."]]] } : { s: `İyi akşamlar${a}! Bugünün tekrarını yaptın mı?`, h: "oku", d: [["Yaptım", ["Aferin sana!"]], ["Yapmadım", ["On dakika bile yeter. Hadi!"]]] }; };
/** Konu sayfasında o konunun, başka yerde rastgele bir konunun bilgisi. */
function bilgi(k) {
  if (k) { const l = [...kisa(k.ip), ...kisa(k.a)]; return l.length ? { s: "<b>Aklında olsun:</b> " + met(l[(sira * 7 + 3) % l.length]) } : { s: "Takıldığın yeri bir kez daha oku, sonra çalışmaya geç.", d: [["Çalışmaya geç", "calis"]] }; }
  for (let i = 0; i < 12; i++) { const t = KONU[sec(Object.keys(KONU))], l = [...kisa(t.a), ...kisa(t.ip)].filter(x => x.length > 40 && /^[A-ZÇĞİÖŞÜ][^=]*[.!]$/.test(x) && !/^(Örnek|Konu|Kural)/.test(x)); if (l.length) return { s: "<b>Biliyor muydun?</b> " + met(sec(l)), h: "oku", d: [["Konuyu aç", "#" + t.id]] }; }
  return SOHBET[0]();
}
function soz() {
  const k = konu(); if (sonKonu !== (k?.id || "")) sonKonu = k?.id || "";
  const n = sira++; if (n % 9 === 5) return sec(CAN)(); if (n % 7 === 3) return SAAT(); if (k && n % 4 === 2) return { s: "Bu konuyu okuduysan kendini deneyelim mi?", d: [["Teste geç", "test"]] };
  return n % 2 ? bilgi(k) : sec(SOHBET)();
}
function karsila() {
  const yeni = !ayar.get("bilgin-tanisti"); ayar.set("bilgin-tanisti", "1");
  return { s: yeni ? `Hoş geldin${hitap()}! Ben Ataç. İyi vakit geçir, ben buralardayım.` : `Hoş geldin${hitap()}! İyi vakit geçir, ben buralardayım.`, h: "selam", d: [["Hoş bulduk", ["Hadi başlayalım!", "Seni görmek ne güzel!"], "sev"]] };
}

// ---- Görünme
function git_() { clearTimeout(kapat); clearTimeout(sevZ); const e = $("#atac"); if (!e) return; e.classList.add("git"); setTimeout(() => e.remove(), 420); }
const sure = (sn = 13) => { clearTimeout(kapat); kapat = setTimeout(git_, sn * 1000); };
function yaz(x) {
  let e = $("#atac:not(.git)"); cevap = x.d || []; sonSoz = x.s;
  if (!e) { $("#atac")?.remove(); document.body.insertAdjacentHTML("beforeend", `<div id="atac"><div class="at-m" aria-live="polite"></div><button type="button" class="at-c" aria-label="Ataç'ı sev">${CIZIM}</button></div>`); e = $("#atac"); if (/^sohbet-|^iletisim/.test(yol())) e.classList.add("yuk"); }
  e.dataset.h = ""; void e.offsetWidth; e.dataset.h = x.h || sec(HAREKET);
  const m = e.querySelector(".at-m"); m.innerHTML = `<p>${x.s}</p>${cevap.length ? `<div class="at-d">${cevap.map(([a], i) => `<button type="button" data-at="${i}">${a}</button>`).join("")}</div>` : ""}<button type="button" class="at-x" data-at="kapat" aria-label="Ataç'ı gönder">✕</button>`;
  sure(cevap.length > 1 ? 16 : 13);
}
const kur = sn => { clearTimeout(saat); saat = setTimeout(() => { if (uygun() && !$("#atac")) { yaz(bekleyen ? karsila() : soz()); bekleyen = null; kur(45 + Math.random() * 30); } else kur($("#atac") ? 15 : 8); }, sn * 1000); };
/** Sevilince: yanakları kızarır, gözleri kısılır, kalpler uçar. */
const SEVGI = ["Hihi, gıdıklandım!", "Ay, utandım şimdi!", "Çok hoşuma gitti!", "Biraz daha, biraz daha!", "Sen ne tatlısın!", "En sevdiğim arkadaşım sensin!", "Kıpkırmızı oldum, bak!"];
function sev(sozlu = true) {
  const e = $("#atac:not(.git)"); if (!e) return; clearTimeout(sevZ); e.classList.add("mutlu"); e.style.setProperty("--kiz", Math.min(1, .55 + ++sevgi * .1));
  if (sozlu) { const p = SEVGI[(sevgi - 1) % SEVGI.length]; cevap = []; e.querySelector(".at-m").innerHTML = `<p>${p}</p>`; e.dataset.h = "sevin"; }
  if (e.querySelectorAll(".at-kalp").length < 8) for (let i = 0; i < 3; i++) { const k = document.createElement("i"); k.className = "at-kalp"; k.textContent = "♥"; k.style.cssText = `--x:${Math.round(Math.random() * 56 - 28)}px;--g:${(i * .13).toFixed(2)}s;right:${22 + Math.random() * 24}px`; k.onanimationend = () => k.remove(); setTimeout(() => k.remove(), 1800); e.append(k); }
  sevZ = setTimeout(() => { sevgi = 0; e.classList.remove("mutlu"); }, 3200); sure(6);
}
// Parmağı ya da fareyi üzerinde gezdirmek de sevmektir.
let iz = 0, sonSev = 0;
document.addEventListener("pointermove", e => { if (!$("#atac") || !e.target.closest?.(".at-c") || e.pointerType === "mouse" && !e.buttons && iz > 1e4) { iz = 0; return; } iz += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0); if (iz > 60 && Date.now() - sonSev > 900) { iz = 0; sonSev = Date.now(); sev(); } }, { passive: true });
document.addEventListener("click", e => {
  if (e.target.closest?.(".at-c")) { if (Date.now() - sonSev > 350) { sonSev = Date.now(); sev(); } return; }
  const b = e.target.closest?.("[data-at]"); if (!b) { if (e.target.closest?.("#app [data-s]")) git_(); return; }
  if (b.dataset.at === "kapat") { if (Date.now() < susma) return git_(); susma = Date.now() + 6e5; kur(610); yaz({ s: "Böyle yapma ama! Peki, biraz susuyorum. Sonra yine gelirim.", h: "dusun" }); sure(3.5); return; }
  const [, y, ek] = cevap[b.dataset.at] || []; if (!y) return;
  if (Array.isArray(y)) { yaz({ s: sec(y), h: ek === "sev" ? "zipla" : "selam", d: ek === "istek" ? [["Fikrimi yaz", "#istek"]] : [] }); if (ek === "sev") sev(false); sure(6); }
  else if (y[0] === "#") { git_(); location.hash = y.slice(1); } else { git_(); $(`#app .tabs [data-s=${y}]`)?.click(); scrollTo(0, 0); }
});
// Sayfa değişince eski söz gider (cevap beklenen karşılama kalır), kısa süre sonra yenisi gelebilir.
let son = 0; addEventListener("hashchange", () => { if (!acik() || konu() || sonKonu) git_(); if (Date.now() - son > 4e4 && Date.now() > susma) { son = Date.now(); kur(9); } });
App.atac = () => acik() && yaz(soz()); App.atacSev = sev;
/** Giriş yapınca hemen, uygulama günün ilk açılışında biraz sonra karşılar. */
App.atacKarsila = giris => { if (ayar.get("bilgin-atac") === "kapali") return; const g = new Date().toDateString() + (App.uye?.id || ""); if (!giris && ayar.get("bilgin-selam") === g) return; ayar.set("bilgin-selam", g); bekleyen = true; susma = 0; kur(giris ? 1.5 : 4); };
kur(12);
}
