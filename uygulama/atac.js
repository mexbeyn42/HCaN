// Ataç: konu sayfasında ara sıra sağ altta çıkan küçük yardımcı. Vektör çizimdir, resim dosyası kullanmaz. Görünmediği zaman sayfada hiçbir öğesi yoktur, bir zamanlayıcıdan başka iş yapmaz.
{
const { $, ayar, met } = App, HAREKET = ["selam", "zipla", "don", "dusun", "oku"],
  TEL = "M23.200 53C22.800 64 23 80 32.600 80 42 80 39.500 68 38.500 60 37.500 48 41 32 44.500 20 47 10 41 3.400 31.400 3.400 21 3.400 18 12 15 22 10 34 9 44 9.400 54 10 76 18 103.600 35 103.600 50 103.600 52 90 51 78 50 66 48 58 55.600 48.400", CIZIM = `<svg viewBox="-5 -4 72 112" width="68" height="106" aria-hidden="true"><defs><radialGradient id="at-gz" cx=".4" cy=".32" r=".75"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#cfcfd4"/></radialGradient></defs><g class="at-b"><g fill="none" stroke-linecap="round"><path d="${TEL}" stroke="#6f7076" stroke-width="6"/><path d="${TEL}" stroke="#96979d" stroke-width="4.400"/><path d="${TEL}" stroke="#b9babf" stroke-width="1.500" transform="translate(-.8 -.5)"/></g>
<g class="at-g"><circle cx="12.8" cy="30.6" r="11.700" fill="url(#at-gz)" stroke="#b9b9bd" stroke-width=".6"/><g class="at-p"><circle cx="14.2" cy="30.6" r="7.600" fill="#3a2828"/><circle cx="11.8" cy="27.8" r="1.500" fill="#fff" opacity=".55"/></g></g><g class="at-g"><circle cx="40.6" cy="37.8" r="11.700" fill="url(#at-gz)" stroke="#b9b9bd" stroke-width=".6"/><g class="at-p"><circle cx="39.4" cy="37.8" r="7.600" fill="#3a2828"/><circle cx="37.0" cy="35.0" r="1.500" fill="#fff" opacity=".55"/></g></g>
<g class="at-k" fill="none" stroke="#3f2d2d" stroke-width="6" stroke-linecap="round"><path d="M10.500 11.800q7-2.200 14-.2"/><path d="M39.500 17.500q7 .8 11.500 6"/></g>
<g class="at-o"><path d="M5 82q14-6 27 2 13-8 27-2v23q-14-5-27 3-13-8-27-3z" fill="#fff" stroke="#176b4a" stroke-width="3" stroke-linejoin="round"/><path d="M32 84v24M12 89q7-2 14 1M12 96q7-2 14 1M38 90q7-3 14-1M38 97q7-3 14-1" fill="none" stroke="#3aa976" stroke-width="2" stroke-linecap="round"/></g></g>
<g class="at-s" fill="#f5a524" font-family="sans-serif" font-weight="800" font-size="24"><text x="54" y="18">?</text></g></svg>`;
let saat, kapat, sessiz = false, sira = 0, sonKonu = "";
const konu = () => { const k = KONU[location.hash.slice(1)]; return k && $("#app .konu #ic .mak:not(.bekle)") ? k : null; };
const uygun = () => !sessiz && !document.hidden && ayar.get("bilgin-atac") !== "kapali" && konu() && !document.querySelector("#kps,#zp,#cagri,.acik#dig") && !window.speechSynthesis?.speaking && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
const kisa = l => (l || []).filter(x => typeof x === "string" && x.length > 15 && x.length < 150 && !x.includes("[["));
/** Sıradaki söz: konunun ipuçları ve notları; arada bir de teste çağrı ya da kendini tanıtma. */
function soz(k) {
  if (sonKonu !== k.id) { sonKonu = k.id; sira = Math.floor(Math.random() * 2); }
  const n = sira++, l = [...kisa(k.ip), ...kisa(k.a)]; if (n % 4 === 2) return ["Bu konuyu okuduysan kendini deneyelim mi?", "test"]; if (n % 9 === 7) return ["Ben Ataç! Bilgisayarlarda yardım eden ilk ünlü ataç Office 97 programındaydı. Asıl işimiz kâğıtları bir arada tutmak."];
  return l.length ? ["<b>Aklında olsun:</b> " + met(l[(n * 7 + 3) % l.length])] : ["Takıldığın yeri bir kez daha oku, sonra çalışmaya geç.", "calis"];
}
function git_() { clearTimeout(kapat); const e = $("#atac"); if (!e) return; e.classList.add("git"); setTimeout(() => e.remove(), 420); }
function goster() {
  const k = konu(), [s, sek] = soz(k), h = HAREKET[Math.floor(Math.random() * HAREKET.length)]; $("#atac")?.remove();
  document.body.insertAdjacentHTML("beforeend", `<div id="atac" data-h="${h}"><div class="at-m"><p>${s}</p>${sek ? `<button type="button" data-at="${sek}">${sek === "test" ? "Teste geç" : "Çalışmaya geç"}</button>` : ""}<button type="button" class="at-x" data-at="kapat" aria-label="Ataç'ı kapat">✕</button></div><button type="button" class="at-c" data-at="oyna" aria-label="Ataç: başka bir bilgi söyle">${CIZIM}</button></div>`);
  clearTimeout(kapat); kapat = setTimeout(git_, 11000);
}
const kur = sn => { clearTimeout(saat); if (sessiz || !KONU[location.hash.slice(1)]) return; saat = setTimeout(() => { if (uygun()) { goster(); kur(100 + Math.random() * 60); } else kur(20); }, sn * 1000); };
document.addEventListener("click", e => {
  const b = e.target.closest?.("[data-at]"); if (!b) { if (e.target.closest?.("#app [data-s]")) git_(); return; }
  const i = b.dataset.at; if (i === "kapat") { sessiz = true; clearTimeout(saat); git_(); } else if (i === "oyna") { if (konu()) goster(); } else { git_(); $(`#app .tabs [data-s=${i}]`)?.click(); scrollTo(0, 0); }
});
addEventListener("hashchange", () => { clearTimeout(kapat); $("#atac")?.remove(); kur(20); });
kur(20); App.atac = () => konu() && goster();
}
