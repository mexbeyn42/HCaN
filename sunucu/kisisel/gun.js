// Özel günlerde logonun üstünde ve altında küçük süs. Yalnız o gün iner (tarihler on.js içinde). Yer kaplamaz, tıklamayı kesmez, birkaç turdan sonra durur.
(() => {
const m = document.currentScript.dataset.gun;
const AY = (x, y, r, z = "#e30a17", c = "#fff") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x + r * .28}" cy="${y}" r="${r * .8}" fill="${z}"/>`;
const YIL = (x, y, r, c = "#fff") => `<path fill="${c}" d="M${[0, 1, 2, 3, 4].map(i => { const a = Math.PI * (i * .8 - .5); return (x + r * Math.cos(a)).toFixed(2) + " " + (y + r * Math.sin(a)).toFixed(2); }).join("L")}z"/>`;
const HILAL = (x, y, r, c) => `<path fill="${c}" d="M${x + r * .5} ${y - r * .87}a${r} ${r} 0 1 0 0 ${r * 1.74}a${r * .87} ${r * .87} 0 1 1 0-${r * 1.74}z"/>`;
const BAYRAK = (x, y, i) => `<g class="tg-s" style="transform-origin:${x + 7}px ${y}px;animation-delay:-${i * .37}s"><path d="M${x} ${y}h14v9.3h-14z" fill="#e30a17"/>${AY(x + 5, y + 4.65, 2.4)}${YIL(x + 8.900, y + 4.65, 1.35)}</g>`;
const IP = '<path d="M4 42.500Q42 47 82 42.500" fill="none" stroke="#8a93a0" stroke-width=".8"/>';
const BAYRAKLAR = IP + [6, 21.500, 37, 52.500, 68].map((x, i) => BAYRAK(x, [43, 44, 44.600, 44, 43][i], i)).join("");
const ISIK = IP + [8, 19, 30, 41, 52, 63, 74].map((x, i) => `<circle class="tg-p" style="animation-delay:-${i * .5}s" cx="${x + 1}" cy="${[45, 46, 46.700, 47, 46.700, 46, 45][i]}" r="2" fill="${["#ffc833", "#ff8a3d"][i % 2]}"/>`).join("");
const AYYIL = HILAL(9, 7, 5.500, "#e8a200") + `<g class="tg-p">${YIL(15.500, 6, 2.700, "#e8a200")}</g>`;
const UCAN = (r, s) => r.map((c, i) => `<g class="tg-u" style="animation-delay:-${i * .9}s">${s(12 + i * 15, 40, c)}</g>`).join("");
const BALON = (x, y, c) => `<path d="M${x} ${y + 4}q1 3-.5 6" fill="none" stroke="#8a93a0" stroke-width=".6"/><ellipse cx="${x}" cy="${y}" rx="3.400" ry="4.200" fill="${c}"/>`;
const KAR = [6, 22, 35, 47, 60, 72, 84].map((x, i) => `<circle class="tg-k" style="animation-delay:-${(i * 1.3) % 4}s" cx="${x}" cy="3" r="${1 + i % 3 * .3}" fill="#9ccdf2"/>`).join("");
const ADAM = '<g class="tg-s" style="transform-origin:79px 53px"><g fill="#fff" stroke="#7f9bb5" stroke-width=".9"><circle cx="79" cy="46.500" r="6.500"/><circle cx="79" cy="36" r="4.700"/></g><path d="M74 31.500l1.500-5.500q4-2.500 7 0l1.500 5.500z" fill="#d9222a"/><path d="M73.300 31.700h11.400" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><circle cx="83.500" cy="25.500" r="1.700" fill="#fff" stroke="#c9d6e2" stroke-width=".4"/><circle cx="77.300" cy="35.500" r=".7" fill="#222"/><circle cx="80.700" cy="35.500" r=".7" fill="#222"/><path d="M79 36.800l3.500.8-3.500.7z" fill="#f28a1e"/><path d="M74.800 40.300q4.200 2 8.400 0" stroke="#2a9d5c" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="79" cy="45" r=".7" fill="#222"/><circle cx="79" cy="48" r=".7" fill="#222"/></g>';
const SAPKA = '<g class="tg-s" style="transform-origin:12px 15px"><path d="M3.500 14Q5 4 13 3.500q7 .5 8.500 6.500-3.500-2.500-5.500-1.500l3 5.500z" fill="#d9222a"/><path d="M3.800 14.300h15" stroke="#7f9bb5" stroke-width="4.600" stroke-linecap="round"/><path d="M3.800 14.300h15" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/><circle cx="21.500" cy="10.800" r="2.300" fill="#fff" stroke="#7f9bb5" stroke-width=".5"/></g>';
const KARANFIL = '<path d="M9 45q8 6 17 3.500" fill="none" stroke="#2f7d46" stroke-width="1.300"/><path d="M15 48.500q2-4 5-3.500-1 3-5 3.500z" fill="#2f7d46"/><path d="M9.500 47l-5.500 1-2-2.500 1.200-1-1.700-1.800 2.200-.6-.2-2.300 2.300.8 1.200-1.900 2 2.300z" fill="#c4161c"/>';
const YAZI = t => `<text x="32" y="51.500" class="tg-y">${t}</text>`;
const LAMBA = '<g class="tg-s" style="transform-origin:80px 0"><path d="M80-1V7M76 11l4-4 4 4" fill="none" stroke="#b98200" stroke-width=".9"/><path d="M75.500 11h9l-1.500 8q-3 2.500-6 0z" fill="#ffd766" stroke="#b98200" stroke-width=".9"/><path class="tg-p" d="M80 12q2.500 3 0 5.500-2.500-2.500 0-5.500z" fill="#ff7a1a"/></g>';
const SEKER = (x, c) => `<g class="tg-p"><path d="M${x - 5} 45.500l3 2.500-3 2.500zM${x + 5} 45.500l-3 2.500 3 2.500z" fill="${c}"/><circle cx="${x}" cy="48" r="2.700" fill="${c}"/><path d="M${x - 1} 46q1.500 2 0 4" stroke="#fff" stroke-width=".8" fill="none"/></g>`;
const KOYUN = '<g class="tg-s" style="transform-origin:77px 53px"><path d="M73 48v5M80 48v5" stroke="#4a3b33" stroke-width="1.500"/><g fill="#fff" stroke="#9aa4af" stroke-width=".7"><circle cx="72.500" cy="45" r="3.400"/><circle cx="81" cy="45" r="3.400"/><circle cx="74.500" cy="42.500" r="3.200"/><circle cx="79" cy="42.500" r="3.200"/></g><path d="M73 42.500h8v5h-8z" fill="#fff"/><ellipse cx="69.500" cy="42.500" rx="2.500" ry="3.100" fill="#4a3b33"/><circle cx="68.800" cy="41.800" r=".6" fill="#fff"/></g>';
const kandil = ad => [LAMBA + AYYIL + ISIK, ad, "mübarek olsun", "#a86a00"], bayram = ad => [ad, "kutlu olsun", "#d3111d"];
const GUN = {
  y: [SAPKA + ADAM + KAR, "Mutlu yıllar", "2027".replace(/.*/, () => { const d = new Date(Date.now() + 108e5); return d.getUTCFullYear() + (d.getUTCMonth() ? 1 : 0); }), "#c4161c"],
  p: [BAYRAKLAR, "Çanakkale", "geçilmez", "#d3111d"],
  c: [BAYRAKLAR + UCAN(["#2f8ad0", "#f2930d", "#3aa976", "#d9558f", "#8d6fd6"], BALON), "23 Nisan", "kutlu olsun", "#d3111d"],
  i: [BAYRAKLAR, "1 Mayıs", "kutlu olsun", "#d3111d"],
  a: [BAYRAKLAR + UCAN(["#e30a17", "#f2930d", "#e30a17", "#f2930d"], (x, y, c) => YIL(x, y, 3, c)), "19 Mayıs", "kutlu olsun", "#d3111d"],
  t: [BAYRAKLAR, "15 Temmuz", "anıyoruz", "#d3111d"],
  z: [BAYRAKLAR + UCAN(["#e30a17", "#e8a200", "#e30a17", "#e8a200"], (x, y, c) => YIL(x, y, 3, c)), "30 Ağustos", "kutlu olsun", "#d3111d"],
  n: [BAYRAKLAR + UCAN(["#e30a17", "#e8a200", "#e30a17", "#e8a200", "#e30a17"], (x, y, c) => YIL(x, y, 3, c)), "29 Ekim", "kutlu olsun", "#d3111d"],
  o: [KARANFIL + YAZI("1881 - 193∞"), "10 Kasım", "saygı ve özlemle", ""],
  e: [KARANFIL + YAZI("Öğretmenim"), "24 Kasım", "kutlu olsun", "#1f6fb0"],
  r: [LAMBA + AYYIL + ISIK, "Hoş geldin", "Ramazan", "#a86a00"],
  s: [AYYIL + SEKER(14, "#d9558f") + SEKER(31, "#2f8ad0") + SEKER(48, "#e8a200") + SEKER(65, "#3aa976") + SEKER(81, "#8d6fd6"), ...bayram("Ramazan Bayramı")],
  k: [AYYIL + ISIK + KOYUN, ...bayram("Kurban Bayramı")],
  g: kandil("Regaib Kandili"), m: kandil("Miraç Kandili"), b: kandil("Berat Kandili"), d: kandil("Kadir Gecesi"), v: kandil("Mevlid Kandili")
}[m];
if (!GUN) return;
const [sus, a1, a2, renk] = GUN, matem = m === "o";
function kur() {
  const l = document.querySelector(".p-nav-smallLogo a,.tb-logo"); if (!l || l.querySelector(".tb-gun")) return;
  // Yazı on dakikada bir kez görünür; her sayfada logonun yerine geçmesin.
  let yaz = 1; try { yaz = Date.now() - (sessionStorage.getItem("tbGun") || 0) > 6e5; yaz && sessionStorage.setItem("tbGun", Date.now()); } catch (e) {}
  document.head.insertAdjacentHTML("beforeend", `<style>.tb-gun{position:absolute;left:-4px;top:-13px;width:90px;height:54px;overflow:visible;pointer-events:none;z-index:2}
.tg-y{font:700 9.500px/1 Georgia,"Times New Roman",serif;fill:#333}:is([data-variation=alternate],[data-theme=dark]) .tg-y{fill:#e6e6e6}
.tg-s{animation:tg-s 2.600s ease-in-out 6}.tg-p{animation:tg-p 2s ease-in-out 8}.tg-k{opacity:0;animation:tg-k 4s linear 5}.tg-u{opacity:0;animation:tg-u 4.500s ease-out 3}
@keyframes tg-s{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}@keyframes tg-p{50%{opacity:.35}}
@keyframes tg-k{0%{opacity:0;transform:none}12%,80%{opacity:1}100%{opacity:0;transform:translate(5px,48px)}}@keyframes tg-u{0%{opacity:0;transform:none}15%,65%{opacity:1}100%{opacity:0;transform:translateY(-38px)}}
.tg-t{position:absolute;inset:-1px -4px -1px 0;display:grid;align-content:center;font:700 ${Math.max(a1.length, a2.length) > 13 ? 9.5 : 11}px/14px Poppins,system-ui,sans-serif;text-align:center;letter-spacing:-.02em;white-space:nowrap;opacity:0;z-index:3;pointer-events:none;color:${renk || "#333"}}
:is([data-variation=alternate],[data-theme=dark]) .tg-t{color:${renk ? `color-mix(in srgb,${renk} 55%,#fff)` : "#e6e6e6"}}
.tg-a .tg-t{animation:tg-t 5s 1.500s}.p-nav .p-nav-smallLogo .tg-a.tg-a:before,.p-nav .p-nav-smallLogo .tg-a.tg-a:after{animation:tg-l 5s 1.500s}.tb-logo.tg-a>i{animation:tg-l 5s 1.500s}
@keyframes tg-t{0%,100%{opacity:0;transform:scale(.8)}10%,90%{opacity:1;transform:none}}@keyframes tg-l{10%,90%{opacity:0}}
${matem ? ".p-nav .p-nav-smallLogo a:before,.p-nav .p-nav-smallLogo a:after,.tb-logo>i{filter:grayscale(1)!important}" : ""}
html[data-sus=yok] .tb-gun{display:none}@media(prefers-reduced-motion:reduce){.tb-gun *,.tg-t{animation:none!important}}</style>`);
  l.insertAdjacentHTML("beforeend", `<svg class="tb-gun" viewBox="0 0 90 54" aria-hidden="true">${sus}</svg>${yaz ? `<span class="tg-t" aria-hidden="true"><span>${a1}</span><span>${a2}</span></span>` : ""}`);
  l.title = `${a1} ${a2}`; yaz && l.classList.add("tg-a");
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", kur) : kur();
})();
