// Forum ve blogdaki Kişiselleştirme paneli (Bilgin uygulamasındakiyle aynı düzen). İlk dokunuşta yüklenir; seçimler bu tarayıcıda "tbKisi" adıyla durur.
(() => {
const K = window.tbKisi;
const RENK = [["mavi", "Mavi", "#215c8c", "#2f8ad0"], ["amber", "Turuncu", "#a85d00", "#f2930d"], ["yesil", "Yeşil", "#176b4a", "#3aa976"], ["mor", "Mor", "#5b3fa0", "#8d6fd6"], ["turkuaz", "Turkuaz", "#0d5f69", "#1fa3b2"], ["kirmizi", "Kırmızı", "#8f2323", "#d9534f"], ["pembe", "Pembe", "#97245c", "#d9558f"], ["gri", "Gri", "#2b2b2b", "#6b6b6b"], ["lacivert", "Lacivert", "#1f3a7a", "#5577cc"], ["zeytin", "Zeytin", "#55601a", "#93a33a"], ["kahve", "Kahve", "#6b4226", "#b07a50"], ["celik", "Çelik", "#3b5266", "#6f8ea8"]];
const TEMA = [["auto", "Cihazla aynı", '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 7h4M12 12h9M12 17h5"/>'], ["light", "Açık", '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'], ["dark", "Koyu", '<path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14z"/>'], ["saat", "Gece koyu", '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'], ["amoled", "AMOLED (tam siyah)", '<rect x="6" y="2" width="12" height="20" rx="2.5" fill="currentColor"/><path d="M10.500 5h3" stroke="var(--bas)"/>']];
const AYARLAR = [
  ["Yazı ve simge boyutu", "boy", [["k", "Küçük"], ["n", "Normal"], ["b", "Büyük"], ["c", "Çok büyük"]]],
  ["Yazı tipi", "font", [["", "Yuvarlak"], ["sade", "Sade"], ["rahat", "Rahat okuma"]]],
  ["Yazı kalınlığı", "kalin", [["", "Normal"], ["var", "Kalın"]]],
  ["Satır aralığı", "satir", [["sik", "Sık"], ["", "Normal"], ["ferah", "Geniş"]]],
  ["Arka plan", "zemin", [["", "Renkli desen"], ["duz", "Açık mavi", "#eaf0f7"], ["gri", "Gri", "#d9dce0"], ["krem", "Krem", "#f5ecd9"], ["yesil", "Açık yeşil", "#e0ece1"], ["kareli", "Kareli"], ["cizgili", "Çizgili"], ["beyaz", "Beyaz / siyah", "linear-gradient(135deg,#fff 50%,#000 50%)"]]],
  ["Köşeler", "kose", [["keskin", "Keskin"], ["", "Az yuvarlak"], ["yuvarlak", "Yuvarlak"]]],
  ["Üst çubuk", "cubuk", [["", "Hep üstte"], ["kay", "Sayfayla kayar"]]],
  ["Bağlantılar", "bag", [["", "Sade"], ["cizgi", "Altı çizili"]]],
  ["Sayfa genişliği (bilgisayar)", "en", [["", "Normal"], ["genis", "Tam ekran"]]],
  ["Özel gün süsleri", "sus", [["", "Açık"], ["yok", "Kapalı"]]],
  ["Hareketler", "hareket", [["", "Açık"], ["az", "Kapalı"]]],
  ["Alt bar reklam", "altbar", [["", "Açık"], ["kapali", "Kapalı"]], 2, "Bu ayarı yalnız yönetim görür. Seçim yeni açılan sayfada geçerli olur."],
  ["Avatarlar", "avatar", [["", "Kare"], ["daire", "Yuvarlak"]], 1],
  ["Rozet ve giriş simgeleri", "simge", [["", "Göster"], ["yok", "Gizle"]], 1],
  ["İmzalar", "imza", [["", "Göster"], ["yok", "Gizle"]], 1]
];
const CSS = `#tbg{position:fixed;inset:0;z-index:100000;background:#0008}
#tbk{--card:#fff;--ink:#161616;--soft:#575757;--line:#cbd7e4;--bas:#dbe7f3;--kact:var(--tb-act,#215c8c);--vur:var(--tb-v,#2f8ad0);color-scheme:light;position:fixed;inset:0 0 0 auto;z-index:100001;display:grid;grid-template-columns:52px minmax(0,1fr);width:min(372px,94%);background:var(--card);color:var(--ink);font-size:14px;line-height:1.45;transform:translateX(102%);transition:transform .22s;text-align:left}
#tbk.koyu{color-scheme:dark;--card:#1d2127;--ink:#f4f4f4;--soft:#b4b4b4;--line:#343c46;--bas:#262e38;--kact:var(--tb-act-g,#2a6da5)}html[data-amoled] #tbk.koyu{--card:#000;--bas:#0d0d0f;--line:#26282c}#tbk.acik{transform:none;box-shadow:-4px 0 26px #0007}
#tbk *{box-sizing:border-box}#tbk button{margin:0;box-shadow:none;font-family:inherit;cursor:pointer;text-transform:none;letter-spacing:0;-webkit-tap-highlight-color:transparent}#tbk button:focus-visible{outline:2px solid var(--vur);outline-offset:2px}
#tbk svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;width:19px;height:19px;flex:none}
#tbk .tbk-s{display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px 0;background:var(--bas);border-right:1px solid var(--line)}#tbk .tbk-s button{display:flex;align-items:center;flex-direction:column;justify-content:center;gap:2px;width:48px;height:46px;padding:0;border:1px solid transparent;border-radius:9px;background:none;color:var(--ink)}#tbk .tbk-s svg{width:21px;height:21px}#tbk .tbk-s small{font-size:10px;font-weight:700;line-height:1}#tbk .tbk-s [data-kap]{margin-bottom:8px;border-color:var(--line);background:var(--card)}#tbk .tbk-s [aria-pressed=true]{background:var(--kact);color:#fff}
#tbk .tbk-i{display:flex;flex-direction:column;min-height:0;min-width:0}#tbk .tbk-i>h2{margin:0;padding:13px 15px 10px;font-size:20px;font-weight:800;line-height:1.3;color:var(--ink);background:none;border:0}
#tbk .tbk-t{display:grid;grid-template-columns:1fr 1fr;border-block:1px solid var(--line)}#tbk .tbk-t button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0;border:0;border-bottom:3px solid transparent;border-radius:0;background:none;color:var(--ink);font-size:15px;font-weight:700}#tbk .tbk-t [aria-pressed=true]{border-color:var(--vur);background:var(--bas);background:color-mix(in srgb,var(--vur) 12%,var(--card))}
#tbk .tbk-g{flex:1;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--soft) transparent;overscroll-behavior:contain;padding:13px 15px}#tbk .tbk-g h3{margin:16px 0 8px;padding:0;font-size:15.5px;font-weight:800;color:var(--ink);background:none;border:0}#tbk .tbk-g h3:first-child{margin-top:0}#tbk .tbk-g>p{margin:0 0 11px;color:var(--soft);font-size:14px}
#tbk .tbk-n{margin:0;padding:9px 15px calc(9px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--bas);color:var(--soft);font-size:12.5px;line-height:1.4}
#tbk .tbk-r{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 8px}#tbk .tbk-r button{display:block;padding:0;border:0;background:none;color:var(--ink);font-size:12px;font-weight:700;text-align:center;white-space:nowrap}#tbk .tbk-r span{position:relative;display:flex;height:47px;margin-bottom:4px;border:2px solid var(--line);border-radius:10px;overflow:hidden}#tbk .tbk-r i{flex:1;display:block}#tbk .tbk-r [aria-pressed=true] span{border-color:var(--ink)}#tbk .tbk-r [aria-pressed=true] span::after{content:"✓";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:22px;font-weight:900;text-shadow:0 1px 3px #000c}
#tbk .tbk-d{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#tbk .tbk-d button,#tbk .tbk-z{display:flex;align-items:center;justify-content:center;gap:8px;min-height:42px;padding:4px 6px;border:1px solid var(--line);border-radius:9px;background:var(--bas);color:var(--ink);font-size:14px;font-weight:700;line-height:1.2}#tbk .tbk-d [aria-pressed=true]{background:var(--kact);border-color:var(--kact);color:#fff}#tbk .tbk-z{width:100%;margin-top:18px}
#tbk .tbk-o{flex:none;width:16px;height:16px;border:1px solid #8893a0;border-radius:50%}
html[data-hareket=az] #tbk{transition:none}`;
const sv = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
// Alt bar reklamın bu sayfadaki durumu; satırı yalnız yönetim görür.
const altDurum = () => {
  let t = 0; try { t = +localStorage.getItem("tbAlt2") || 0; } catch {}
  const s = document.querySelector('script[src*="adsbygoogle.js"]'), i = document.querySelector("ins[data-anchor-status]");
  if (K.oku().altbar === "kapali") return "ayardan kapalı.";
  if (i) return i.getAttribute("data-ad-status") === "unfilled" ? "istendi, Google şu an reklam vermedi." : i.getAttribute("data-anchor-status") === "dismissed" ? "kulaktan kapatıldı." : "Google reklamı hazırladı.";
  const k = Math.ceil((t + 864e5 - Date.now()) / 36e5); if (k > 0) return `kulaktan kapatılmış; ${k} saat sonra yeniden istenir. Hemen açmak için "Açık"a dokunun.`;
  if (!s) return "reklam kodu yok (giriş, hata gibi sayfalarda reklam bulunmaz).";
  if (!window.adsbygoogle?.loaded) return "reklam betiği inemedi; reklam engelleyici ya da özel DNS açık olabilir.";
  return s.dataset.overlays ? "istendi, Google bu sayfa için henüz alt reklam vermedi." : "istenmedi; sayfayı yenileyin.";
};
let sekme = "renk", donus = null, dug = null;
const koyu = () => { const h = document.documentElement.dataset; return K.xf ? h.variation === "alternate" || !h.variation && matchMedia("(prefers-color-scheme:dark)").matches : h.theme === "dark"; };
const al = k => K.oku()[k] || (k === "tema" ? koyu() ? "dark" : "light" : k === "boy" ? "k" : "");
const p_ = () => document.getElementById("tbk");
function ciz() {
  const p = p_(); if (!p) return; p.classList.toggle("koyu", koyu());
  const dg = (k, v, ic, ek = "") => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${al(k) === v}" ${ek}>${ic}</button>`;
  p.querySelector(".tbk-s").innerHTML = `<button type="button" data-kap aria-label="Kapat">${sv('<path d="M5 12h12M12 7l5 5-5 5M21 5v14"/>')}</button>` + TEMA.map(([v, a, i]) => dg("tema", v, sv(i) + `<small>${({ auto: "Cihaz", saat: "Gece", amoled: "Amoled" })[v] || a}</small>`, `aria-label="Tema: ${a}" title="${a}"`)).join("");
  p.querySelectorAll("[data-skm]").forEach(b => b.setAttribute("aria-pressed", b.dataset.skm === sekme));
  p.querySelector(".tbk-g").innerHTML = sekme === "renk"
    ? `<h3>Rengini seç</h3><p>Düğmeler, başlıklar ve zemin bu renge uyar. Seçmezsen sitenin kendi renkleri kalır.</p><div class="tbk-r">${RENK.map(([v, a, x, y]) => dg("renk", v, `<span><i style="background:${x}"></i><i style="background:${y}"></i></span>${a}`)).join("")}</div>`
    : AYARLAR.filter(a => a[3] === 2 ? window.tbYet : K.xf || !a[3]).map(([a, k, l, , n]) => `<h3>${a}</h3>${n ? `<p>${n}</p>` : ""}${k === "altbar" ? `<p><b>Bu sayfada:</b> ${altDurum()}</p>` : ""}<div class="tbk-d">${l.map(([v, x, r]) => dg(k, v, (r ? `<b class="tbk-o" style="background:${r}"></b>` : "") + x)).join("")}</div>`).join("") + '<button type="button" class="tbk-z" data-sifir>Hepsini ilk hâline getir</button>';
}
function kapat() { const p = p_(); if (!p) return; p.remove(); document.getElementById("tbg").remove(); dug?.setAttribute("aria-expanded", "false"); donus?.isConnected && donus.focus({ preventScroll: true }); }
K.ac = b => {
  if (p_()) return kapat(); dug = b || null; donus = document.activeElement;
  if (!document.getElementById("tbks")) document.head.insertAdjacentHTML("beforeend", `<style id="tbks">${CSS}</style>`);
  document.body.insertAdjacentHTML("beforeend", `<div id="tbg"></div><aside id="tbk" role="dialog" aria-modal="true" aria-label="Kişiselleştirme"><div class="tbk-s"></div><div class="tbk-i"><h2>Kişiselleştirme</h2><div class="tbk-t"><button type="button" data-skm="ayar">${sv('<path d="M4 7h10M18 7h2M4 17h2M10 17h10M4 12h4M12 12h8"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/><circle cx="10" cy="12" r="2"/>')}Ayarlar</button><button type="button" data-skm="renk">${sv('<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.2-.8-1.5-.8-2.5 0-.9.7-1.5 1.8-1.500h2a4 4 0 0 0 4-4C21 6.500 17 3 12 3z"/><circle cx="7.5" cy="11.500" r=".8"/><circle cx="11" cy="7.500" r=".8"/><circle cx="16" cy="9" r=".8"/>')}Renkler</button></div><div class="tbk-g"></div><p class="tbk-n">Seçimlerin bu cihazda saklanır; forumda ve blogda aynı görünür.</p></div></aside>`);
  ciz(); const p = p_(); void p.offsetWidth; p.classList.add("acik"); dug?.setAttribute("aria-expanded", "true"); p.querySelector("[data-kap]").focus({ preventScroll: true });
};
document.addEventListener("click", e => {
  if (e.target.id === "tbg") return kapat(); const b = e.target.closest?.("#tbk button"); if (!b) return; const d = b.dataset;
  if ("kap" in d) return kapat();
  if (d.skm) { sekme = d.skm; ciz(); p_().querySelector(".tbk-g").scrollTop = 0; return; }
  if ("sifir" in d) { ["renk", "tema", ...AYARLAR.map(a => a[1])].forEach(k => K.yaz(k, k === "tema" ? "light" : "")); ciz(); const z = p_().querySelector("[data-sifir]"); z.textContent = "İlk hâline döndü"; z.focus({ preventScroll: true }); return; }
  // Seçili renge yeniden dokunmak seçimi kaldırır.
  if (d.k === "altbar" && !d.v) try { localStorage.removeItem("tbAlt2"); } catch {}
  K.yaz(d.k, d.k === "renk" && al("renk") === d.v ? "" : d.v); const g = p_().querySelector(".tbk-g").scrollTop, y = b.closest(".tbk-s") ? ".tbk-s" : ".tbk-g"; ciz(); p_().querySelector(".tbk-g").scrollTop = g; p_().querySelector(`${y} [data-k="${d.k}"][data-v="${d.v}"]`)?.focus({ preventScroll: true });
});
document.addEventListener("keydown", e => {
  const p = p_(); if (!p) return; if (e.key === "Escape") return kapat(); if (e.key !== "Tab") return;
  const l = [...p.querySelectorAll("button")], i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l.at(e.shiftKey ? -1 : 0).focus(); }
});
})();
