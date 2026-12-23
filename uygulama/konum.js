// Her sayfanın üstündeki konum yolu ve başlık kutusu; konulardaki beğen (kalp) düğmesi.
{
const app_ = document.getElementById("app");
let kutu = document.getElementById("konum"); if (!kutu) { kutu = document.createElement("div"); kutu.id = "konum"; kutu.hidden = true; app_.before(kutu); }
const AD = { deneme: "Deneme sınavları", sozluk: "Sözlük", harita: "Haritalar", oyunlar: "Oyunlar", sor: "Sor Bilgin", yanlislar: "Yanlışlarım", ilerleme: "İlerlemem", gorunum: "Ayarlar", profil: "Profil", hesap: "Profil", panel: "Admin", iletisim: "İletişim", istek: "İstek", sohbet: "Mesajlar", cevrim: "Çevrim içi", uyeler: "Üyeler", rehber: "Üyeler", tarih: "Tarihte bugün", canli: "Şu anki ziyaretçiler", kilavuz: "Kullanım rehberi", yenilikler: "Güncellemeler", bildirim: "Bildirimler", kitaplar: "Kitaplarım", duyurular: "Bildirimler ve duyurular", yayinla: "Bildirim yayınla", yukle: "Uygulamayı yükle", gizlilik: "Gizlilik" };
const KALP = `<svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5C5 16 2.5 12.4 2.5 8.9A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 9.5 2.3c0 3.5-2.5 7.1-9.5 11.6z"/></svg>`;

// ---- Beğeniler
let say = {}, benim = new Set(), sunucu = false, son = 0;
const sakla = () => { try { localStorage.setItem("bilgin-begeni", JSON.stringify([...benim])); } catch {} };
try { benim = new Set(JSON.parse(localStorage.getItem("bilgin-begeni")) || []); const s = JSON.parse(localStorage.getItem("bilgin-begeni-say")); if (s) { say = s; sunucu = true; } } catch {}
async function begeni(i, konu) {
  if (!App.parca?.SB || !App.uye) return;
  const { data, error } = await App.parca.SB.rpc("emir_begeni", { i, v: konu ? { konu } : {} });
  if (error) return; // sunucuda kurulmadıysa beğeni yalnız bu cihazda durur
  sunucu = true; say = data.l; benim = new Set(data.ben); sakla(); try { localStorage.setItem("bilgin-begeni-say", JSON.stringify(say)); } catch {} ciz();
}
const adet = id => sunucu ? +say[id] || 0 : benim.has(id) ? 1 : 0;
function kalpler() {
  app_.querySelectorAll("button[data-begen]").forEach(b => {
    const id = b.dataset.begen, s = benim.has(id), n = adet(id), d = `${s}|${n}`;
    if (b.dataset.d === d) return;
    b.dataset.d = d; b.setAttribute("aria-pressed", s); b.setAttribute("aria-label", (s ? "Beğenmekten vazgeç" : "Beğen") + (n ? `, ${n} beğeni` : ""));
    b.innerHTML = KALP + (n ? `<b>${n.toLocaleString("tr-TR")}</b>` : "");
  });
}
document.addEventListener("click", e => {
  const b = e.target.closest?.("button[data-begen]"); if (!b) return; e.preventDefault();
  const id = b.dataset.begen, vardi = benim.has(id);
  vardi ? benim.delete(id) : benim.add(id); if (sunucu) say[id] = Math.max(0, (+say[id] || 0) + (vardi ? -1 : 1));
  sakla(); ciz(); begeni(vardi ? "geri" : "begen", id);
});

// ---- Konum yolu ve başlık kutusu
const yazi = e => e ? (e.querySelector(":scope > span:last-child") || e).textContent.trim() : "";
// Admin çerçevesinde "Ana Sayfa" Admin'in ana sayfasıdır; uygulamaya sağ üstteki "Uygulama" düğmesiyle dönülür.
function bilgi() {
  const x = bilgi_(); if (!x || !document.documentElement.classList.contains("yonet")) return x;
  if (location.hash === "#panel") return { ...x, yol: [], ad: "Ana Sayfa", alt: "Admin", renk: "#0f578a" };
  return { ...x, yol: [["panel", "Ana Sayfa"], ...x.yol.filter(y => y[0] !== "panel" && y[0] !== "ana")] };
}
function bilgi_() {
  const h = location.hash.slice(1), ders = DERS.find(d => d.id === h), t = Object.hasOwn(KONU, h) ? KONU[h] : null;
  if (!App.uye) return null;
  let ek = null; if (!ders && !t) for (const f of App.konumEk || []) if (ek = f(h)) break;
  if ((!h || h === "ana") && !app_.querySelector("#soru, #tek")) return null; // ana sayfada yol kutusu yok
  const yol = [["ana", "Ana Sayfa"]];
  let h1 = app_.querySelector(".band h1") || app_.querySelector(".w > h1:first-child");
  let goz = 0, ad = yazi(h1), alt = "", rozet = "", renk = "#f2930d";
  // Test ya da sonuç ekranı: yol, testin başladığı yere döner.
  if (app_.querySelector("#soru, #tek")) {
    const d = t?.ders || ders; if (d) yol.push([d.id, d.ad]); if (t) yol.push([t.id, t.ad]);
    return { yol, ad: "Test", alt: app_.querySelector(".w > .row > b, .w > p")?.textContent || "", rozet, renk: d?.renk || renk, h1: null };
  }
  if (t) {
    const d = t.ders, u = d.u.find(u => u.k.includes(t)), n = App.goruntuSay?.(t.id);
    yol.push([d.id, d.ad]); if (u) yol.push([d.id, u.ad]);
    ad = t.ad; rozet = d.ad; renk = d.renk;
    alt = `${t.s.length} soru`; goz = n || 0;
  } else if (ders) {
    const k = ders.u.flatMap(u => u.k); ad = ders.ad; renk = ders.renk;
    alt = `${ders.u.length} ünite · ${k.length} konu · ${k.reduce((n, x) => n + x.s.length, 0)} soru`;
  } else if (ek) {
    yol.push(...ek.yol); ad = ek.ad || "Bilgin"; alt = ek.alt || ""; renk = ek.renk || renk;
  } else {
    const uye = h.startsWith("uye-"), ic = /^sohbet[-/]/.test(h), kok = uye ? "rehber" : ic ? "sohbet" : h;
    // Üye sayfasında yol, geldiğin listeye döner; konuşmada Mesajlar'a.
    if (uye) { yol.push(App.uye.rol === "yonetici" ? ["panel", "Admin"] : ["rehber", "Üyeler"]); ad = app_.querySelector(".pk h2 .nk")?.textContent || "Üye"; }
    if (ic) yol.push(["sohbet", "Mesajlar"]);
    if (ic) ad = h === "sohbet-denetim" ? "Mesaj denetimi" : app_.querySelector("#sb .pk h2")?.textContent || "Konuşma";
    // Sözlük ve harita içindeki alt sayfa: bir üstü, o bölümün girişidir.
    if (app_.querySelector("#sg, #hg")) yol.push([kok, AD[kok], app_.querySelector("#sg") ? "#sg" : "#hg"]);
    ad ||= AD[kok] || "Bilgin";
    const p = h1?.nextElementSibling; if (p?.tagName === "P" && !p.className && !p.id) alt = p.textContent;
  }
  return { yol, ad, alt, rozet, renk, h1, goz };
}
function ciz() {
  kalpler();
  const x = bilgi();
  if (kutu.hidden !== !x) kutu.hidden = !x;
  if (!x) { if (kutu.dataset.k) { kutu.dataset.k = ""; kutu.innerHTML = ""; } return; }
  // Sayfanın kendi başlığı ve geri düğmesi gizlenir; kutu onların yerine geçer.
  if (x.h1) { x.h1.classList.add("konum-gizli"); const p = x.h1.nextElementSibling; if (x.alt && p?.tagName === "P" && p.textContent === x.alt) p.classList.add("konum-gizli"); }
  const band = app_.querySelector(".band");
  if (band) band.classList.toggle("bos", !band.querySelector(".geri > :not(a):not(#sg):not(#hg)"));
  const k = JSON.stringify([x.yol, x.ad, x.alt, x.rozet, x.renk, x.goz]);
  if (kutu.dataset.k === k) return;
  kutu.dataset.k = k; kutu.style.setProperty("--c", x.renk);
  // Yolun son adımı bulunulan yerdir (konuda ünite; başlık zaten alttaki kutudadır).
  const burada = !Object.hasOwn(KONU, location.hash.slice(1)) || app_.querySelector("#soru, #tek");
  const adim = x.yol.map(([h, ad, d]) => `<a href="#${h}"${d ? ` data-d="${d}"` : ""}>${App.esc(ad)}</a>`);
  if (burada) adim.push(`<b aria-current="page">${App.esc(x.ad)}</b>`);
  kutu.innerHTML = `<nav aria-label="Neredesin">${adim.join(`<i aria-hidden="true">»</i>`)}</nav>` + `
    <div class="bk"><div><h1>${x.rozet ? `<em>${App.esc(x.rozet)}</em> ` : ""}${App.esc(x.ad)}</h1>${x.alt ? `<p>${App.esc(x.alt)}${x.goz ? ` · <span class="gz">${App.GOZ}${x.goz.toLocaleString("tr-TR")}<span class="gizli"> görüntülenme</span></span>` : ""}</p>` : ""}</div></div>`;
  const n = kutu.querySelector("nav"); n.scrollLeft = n.scrollWidth;
}
kutu.addEventListener("click", e => {
  const a = e.target.closest("a"); if (!a) return;
  const d = a.dataset.d && app_.querySelector(a.dataset.d);
  if (d) { e.preventDefault(); d.click(); } // sözlük/harita girişine dön
  else if (a.getAttribute("href") === location.hash) { e.preventDefault(); App.git(); } // testten aynı sayfaya dön
});
let kare = 0;
const iste = () => { if (!kare) kare = requestAnimationFrame(() => { kare = 0; ciz(); }); };
new MutationObserver(iste).observe(app_, { childList: true, subtree: true });
const yenile = () => { iste(); if (App.uye && Date.now() - son > 3e4) { son = Date.now(); begeni("liste"); } };
App.konumCiz = iste;
addEventListener("hashchange", yenile); setTimeout(yenile, 800); setInterval(yenile, 45e3);
}
