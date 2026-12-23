// Ataç: konu sayfasında ara sıra sağ altta çıkan küçük yardımcı. Çizimi bize aittir. Görünmediği zaman sayfada hiçbir öğesi yoktur, bir zamanlayıcıdan başka iş yapmaz.
{
const { $, ayar, met } = App, HAREKET = ["selam", "zipla", "don", "dusun", "oku"];
const CIZIM = `<svg viewBox="0 0 76 116" width="68" height="104" aria-hidden="true"><g class="at-b"><path d="M27 52v28a10 10 0 0 0 20 0V38a18 18 0 0 0-36 0v46a26 26 0 0 0 52 0V54" fill="none" stroke="#164a78" stroke-width="9.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 52v28a10 10 0 0 0 20 0V38a18 18 0 0 0-36 0v46a26 26 0 0 0 52 0V54" fill="none" stroke="#3fa2ea" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.500 36a16.500 16.500 0 0 1 9-13" fill="none" stroke="#bfe3ff" stroke-width="2" stroke-linecap="round"/>
<g class="at-k" fill="none" stroke="#5a3413" stroke-width="4" stroke-linecap="round"><path d="M8 27q6-5 12-2"/><path d="M38 24q6-4 12 1"/></g>
<g class="at-g"><circle cx="16" cy="40" r="10.500" fill="#fff" stroke="#164a78" stroke-width="1.600"/><circle cx="43" cy="40" r="10.500" fill="#fff" stroke="#164a78" stroke-width="1.600"/><g class="at-p"><circle cx="17" cy="41" r="5" fill="#20262c"/><circle cx="42" cy="41" r="5" fill="#20262c"/><circle cx="19" cy="39" r="1.600" fill="#fff"/><circle cx="44" cy="39" r="1.600" fill="#fff"/></g></g>
<g><path d="M29 3 53 11 30 20 6 11z" fill="#f5a524" stroke="#8a5200" stroke-width="1.400" stroke-linejoin="round"/><path class="at-u" d="M52 11v11" fill="none" stroke="#e5484d" stroke-width="2.600" stroke-linecap="round"/></g>
<g class="at-o"><path d="M10 82q14-6 27 2 13-8 27-2v23q-14-5-27 3-13-8-27-3z" fill="#fff" stroke="#176b4a" stroke-width="3" stroke-linejoin="round"/><path d="M37 84v24M17 89q7-2 14 1M17 96q7-2 14 1M43 90q7-3 14-1M43 97q7-3 14-1" fill="none" stroke="#3aa976" stroke-width="2" stroke-linecap="round"/></g></g>
<g class="at-s" fill="#f5a524" font-family="sans-serif" font-weight="800" font-size="24"><text x="60" y="26">?</text></g></svg>`;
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
