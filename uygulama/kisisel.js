// Kişiselleştirme paneli: tema, renk, yazı, zemin, köşe, hareket ve hava durumu konumu tek yerde. Seçimler hesaba da yazılır, her cihazda aynı görünür.
{
const { $ } = App, AY = App.ayar;
const RENK = [["", "Mavi", "#215c8c", "#2f8ad0"], ["amber", "Turuncu", "#a85d00", "#f2930d"], ["yesil", "Yeşil", "#176b4a", "#3aa976"], ["mor", "Mor", "#5b3fa0", "#8d6fd6"], ["turkuaz", "Turkuaz", "#0d5f69", "#1fa3b2"], ["kirmizi", "Kırmızı", "#8f2323", "#d9534f"], ["pembe", "Pembe", "#97245c", "#d9558f"], ["gri", "Gri", "#2b2b2b", "#6b6b6b"]];
const TEMA = [["auto", "Cihazla aynı", '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 7h4M12 12h9M12 17h5"/>'], ["", "Açık", '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>'], ["dark", "Koyu", '<path d="M20.500 14A8.500 8.500 0 0 1 10 3.500 8.500 8.500 0 1 0 20.500 14z"/>'], ["saat", "Gece koyu", '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>']];
const AYARLAR = [
  ["Ataç (konuşan arkadaş)", "bilgin-atac", [["", "Sık gelsin"], ["az", "Arada bir"], ["kapali", "Kapalı"]], "Sayfalarda gezen, konuşan, soru soran Ataç. Sıkılırsan buradan kapat; istediğin zaman geri çağır."],
  ["İftar, kandil ve bayram haberi", "bilgin-takvim", [["", "Açık"], ["sahur", "Sahur da olsun"], ["kapali", "Kapalı"]], "Saatler seçtiğin yere göre hesaplanır. Uygulama kapalıyken de gelmesi için Mesajlar sayfasından telefon bildirimini aç."],
  ["Yazı ve simge boyutu", "sinif4-yazi", [["k", "Küçük"], ["", "Normal"], ["b", "Büyük"], ["c", "Çok büyük"]]],
  ["Yazı tipi", "bilgin-font", [["", "Yuvarlak"], ["sade", "Sade"], ["rahat", "Rahat okuma"]]],
  ["Zemin", "bilgin-zemin", [["", "Renkli desen"], ["duz", "Düz renk"], ["beyaz", "Beyaz / siyah"]]],
  ["Köşeler", "bilgin-kose", [["keskin", "Keskin"], ["", "Az yuvarlak"], ["yuvarlak", "Yuvarlak"]]],
  ["Bildirim sesi", "bilgin-ses", [["", "Açık"], ["kapali", "Kapalı"]]],
  ["Hareketler", "bilgin-hareket", [["", "Açık"], ["az", "Kapalı"]]]
];
const sv = p => `<svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const al = k => { const v = AY.get(k) || ""; return k === "sinif4-renk" && !RENK.some(r => r[0] === v) || k === "sinif4-tema" && v === "light" ? "" : v; };
let sekme = "renk", donus = null;
function ciz() {
  const p = $("#kps"); if (!p) return; const dg = (k, v, ic, ek = "") => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${al(k) === v}" ${ek}>${ic}</button>`;
  p.querySelector(".kps-s").innerHTML = `<button type="button" data-kap aria-label="Kapat">${sv('<path d="M5 12h12M12 7l5 5-5 5M21 5v14"/>')}</button>` + TEMA.map(([v, a, i]) => dg("sinif4-tema", v, sv(i), `aria-label="Tema: ${a}" title="${a}"`)).join("");
  p.querySelectorAll("[data-skm]").forEach(b => b.setAttribute("aria-pressed", b.dataset.skm === sekme));
  const g = p.querySelector(".kps-g"); g.scrollTop = 0;
  g.innerHTML = sekme === "renk" ? `<h3>Rengini seç</h3><p>Düğmeler, başlıklar ve zemin bu renge uyar.</p><div class="kps-r">${RENK.map(([v, a, x, y]) => dg("sinif4-renk", v, `<span><i style="background:${x}"></i><i style="background:${y}"></i></span>${a}`)).join("")}</div><h3>Tema</h3><div class="kps-d">${TEMA.map(([v, a, i]) => dg("sinif4-tema", v, sv(i) + a)).join("")}</div>`
    : AYARLAR.map(([a, k, l, n]) => `<h3>${a}</h3>${n ? `<p>${n}</p>` : ""}<div class="kps-d">${l.map(([v, x]) => dg(k, v, x)).join("")}</div>`).join("") + `<div class="kps-h" data-hava-ayar></div><button type="button" class="kps-z" data-sifir>Hepsini ilk hâline getir</button>`;
  const h = g.querySelector("[data-hava-ayar]"); if (h) App.konumKutu?.(h);
}
function ac(s) {
  if ($("#kps")) return; if (s) sekme = s; donus = document.activeElement; App.menuAc?.(false);
  document.body.insertAdjacentHTML("beforeend", `<div id="kpg"></div><aside id="kps" role="dialog" aria-modal="true" aria-label="Kişiselleştirme"><div class="kps-s"></div><div class="kps-i"><h2>Kişiselleştirme</h2><div class="kps-t"><button type="button" data-skm="ayar">${simge("ayarla")}Ayarlar</button><button type="button" data-skm="renk">${simge("palet")}Renkler</button></div><div class="kps-g"></div><p class="kps-n">${App.uye ? "Seçimlerin hesabına kaydedilir; telefon, tablet ve bilgisayarda aynı görünür." : "Seçimlerin bu cihazda saklanır."}</p></div></aside>`);
  ciz(); void $("#kps").offsetWidth; $("#kps").classList.add("acik"); $("#kpg").classList.add("acik"); $("#kis")?.setAttribute("aria-expanded", "true"); $("#kps [data-kap]").focus({ preventScroll: true });
}
function kapat() { const p = $("#kps"); if (!p) return; p.remove(); $("#kpg").remove(); $("#kis")?.setAttribute("aria-expanded", "false"); donus?.isConnected && donus.focus({ preventScroll: true }); }
const uygula = () => { App.gorunum(); const k = $("#kis"); if (k) { k.classList.remove("don"); void k.offsetWidth; k.classList.add("don"); } };
document.addEventListener("click", e => {
  const t = e.target; if (t.closest?.("[data-kis]")) { e.preventDefault(); return $("#kps") ? kapat() : ac(); } if (t.id === "kpg") return kapat();
  const b = t.closest?.("#kps button"); if (!b) return;
  if ("kap" in b.dataset) kapat(); else if (b.dataset.skm) { sekme = b.dataset.skm; ciz(); }
  else if ("sifir" in b.dataset) { for (const k of ["sinif4-tema", "sinif4-renk", ...AYARLAR.map(a => a[1]), "emir-konum", "emir-hava"]) AY.set(k, ""); App.ayarYaz(); uygula(); ciz(); $("#kps [data-sifir]").textContent = "İlk hâline döndü"; }
  else if (b.dataset.k) { AY.set(b.dataset.k, b.dataset.v); App.ayarYaz(); if (b.dataset.k === "bilgin-takvim") App.takvimYaz?.(true); if (b.dataset.k === "bilgin-atac") App.atacAyar?.(b.dataset.v); if (b.dataset.k === "bilgin-ses" && !b.dataset.v) App.haber?.cal("mesaj", true); uygula(); $("#kps").querySelectorAll("[data-k]").forEach(x => x.setAttribute("aria-pressed", al(x.dataset.k) === x.dataset.v)); }
});
document.addEventListener("keydown", e => {
  const p = $("#kps"); if (!p) return; if (e.key === "Escape") return kapat(); if (e.key !== "Tab") return;
  const l = [...p.querySelectorAll("button,input")], i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l.at(e.shiftKey ? -1 : 0).focus(); }
});
addEventListener("hashchange", kapat);
App.kisisel = { ac, ciz };
}
