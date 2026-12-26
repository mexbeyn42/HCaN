// Konuların altındaki yorumlar (forumdaki mesaj düzeni). Liste, yorum yeri ekrana yaklaşınca istenir; konu açılışını yavaşlatmaz.
{
const app_ = document.getElementById("app"), esc = App.esc, ROL_AD = { ogrenci: "Öğrenci", ogretmen: "Öğretmen", ebeveyn: "Veli", yonetici: "Yönetici", asistan: "Asistan" };
const cagir = async (i, v = {}) => { const { data, error } = await App.parca.SB.rpc("emir_yorum", { i, v }); if (error) throw new Error(/^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene."); return data; };
const ik = d => `<svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IK = { yorum: ik('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'), bot: ik('<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M10 16h4M2 13v2M22 13v2"/>'), begen: ik('<path d="M7 11v9H3v-9zM7 11l4-8a2.500 2.500 0 0 1 2.500 3L13 9h6a2 2 0 0 1 2 2.300l-1.200 7a2 2 0 0 1-2 1.700H7"/>'), yanit: ik('<path d="m9 5-6 6 6 6M3 11h11a7 7 0 0 1 7 7v1"/>'), uyari: ik('<path d="M12 3 2 20h20zM12 10v4M12 17h.01"/>'), kalem: ik('<path d="m4 20 1-4L16 5l3 3L8 19zM14 7l3 3"/>'), sil: ik('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'), saat: ik('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), yuz: ik('<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500a4.500 4.500 0 0 0 7 0M9 9.500h.01M15 9.500h.01"/>'), tamam: ik('<path d="m5 12 5 5 9-10"/>') };
const { bas, duz: sade_ } = App.yazi;
const once = z => { const f = Math.max(0, Date.now() / 1e3 - z); return f < 60 ? "Az önce" : f < 3600 ? Math.floor(f / 60) + " dakika önce" : f < 86400 ? Math.floor(f / 3600) + " saat önce" : f < 6048e2 ? Math.floor(f / 86400) + " gün önce" : new Date(z * 1e3).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }); };
const bag = m => m.uye ? `#${App.uye.rol === "yonetici" ? "uye" : "profil"}-${esc(m.uye)}` : "";
const serit = (k, a, i = "") => `<i class="srt srt-${k}">${i}${a}</i>`;
const RIK = { kurucu: ik('<path d="M4 18h16M4 15 3 6l5 4 4-6 4 6 5-4-1 9z"/>'), yonetici: ik('<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6zM9 12l2 2 4-4"/>'), ogretmen: ik('<path d="M4 4h16v11H4zM8 21l4-6 4 6M8 8h8"/>'), ebeveyn: ik('<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>'), ogrenci: ik('<path d="m2 9 10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/>') };
// Kurdeleler: kurucu, rol ve (ilk basamaktan sonra) rütbe.
App.serit = (rol, sahip, id) => { const r = App.rutbe(id); return (sahip ? serit("kurucu", "Kurucu", RIK.kurucu) : "") + serit(rol, ROL_AD[rol] || rol, RIK[rol] || "") + (r?.s ? `<i class="srt" style="background:${r.renk}">${r.ik}${r.ad}</i>` : ""); };
// Rütbeler sonradan gelirse (ilk açılış) ekrandaki kurdeleler tamamlanır.
App.seritTaze = () => { for (const e of document.querySelectorAll("[data-srt]")) { const h = App.serit(e.dataset.rol, e.dataset.sahip, e.dataset.srt), c = App.rutbe(e.dataset.srt)?.renk; if (e.son !== h) { e.son = h; e.innerHTML = h; } if (c) e.closest(".ym")?.style.setProperty("--cv", c); } };
App.rozetYeri = (id, n) => `<span class="rzs" data-rz="${esc(id)}" data-n="${n}">${App.rozetSira(id, n)}</span>`;
const kart = (m, no) => {
  const bot = !m.uye, ben = m.uye === App.uye.id, yon = App.uye.rol === "yonetici", taze = Date.now() / 1e3 - m.zaman < 900;
  return `<article class="ym${bot ? " ybot" : ""}${m.gizli ? " ygiz" : ""}" id="y-${m.id}" data-i="${m.id}" style="--cv:${App.rutbe(m.uye)?.renk || "#5b4bc4"}"><header>${bot ? `<span class="av yav">${IK.bot}</span>` : `<a href="${bag(m)}" tabindex="-1" aria-hidden="true">${App.kisi.avatar(m.uye, m.ad)}</a>`}
<div><b>${bot ? `<span class="nk yb-ad">${esc(m.ad)}</span>` : `<a href="${bag(m)}">${App.kisi.yalin(m.uye, m.ad, m.rol, m.ad)}</a>`}</b><p${bot ? "" : ` data-srt="${esc(m.uye)}" data-rol="${m.rol}" data-sahip="${m.sahip ? 1 : ""}"`}>${bot ? serit("asistan", "Asistan", IK.bot) + serit("zeka", "Yapay zekâ") : App.serit(m.rol, m.sahip, m.uye)}</p>${bot ? "" : App.rozetYeri(m.uye, 4)}</div></header>
<div class="yz"><span>${IK.saat}<time datetime="${new Date(m.zaman * 1e3).toISOString()}">${once(m.zaman)}</time>${m.duzen ? " · düzenlendi" : ""}</span>${m.gizli ? serit("kurucu", "Gizlendi") : ""}${m.sikayet ? serit("uyari", m.sikayet + " şikâyet") : ""}<b>${no ? "#" + no : ""}</b></div>
<div class="yg">${panelde() ? `<p class="yko">Konu: <a href="#${esc(m.konu)}">${esc(KONU[m.konu]?.ad || m.konu)}</a></p>` : ""}${m.ust ? `<blockquote><b>${esc(m.ust.ad)}</b> ${esc(m.ust.metin)}</blockquote>` : ""}<div class="yt">${bas(m.metin).replace(/@tek asistan\b/gi, x => `<b class="yb-ad">${x}</b>`)}</div></div>
<footer>${ben ? `<span class="ysy">${IK.begen}<b>${m.begeni || 0}</b></span>` : `<button type="button" data-y="begen" aria-pressed="${!!m.ben}" aria-label="Beğen">${IK.begen}<span>Beğen</span><b>${m.begeni || ""}</b></button>`}${ben || yon ? (ben && (taze || yon) || yon && !bot ? `<button type="button" data-y="duzenle">${IK.kalem}Düzenle</button>` : "") + `<button type="button" data-y="sil">${IK.sil}Sil</button>` : `<button type="button" data-y="sikayet">${IK.uyari}Rapor</button>`}${m.sikayet || m.gizli && yon ? `<button type="button" data-y="uygun">${IK.tamam}Uygun</button>` : ""}<button type="button" data-y="yanit" class="yyn">${IK.yanit}Yanıtla</button></footer>
${m.bekle ? `<p class="ybk">${IK.bot}<span>Tek Asistan cevap yazıyor<i>.</i><i>.</i><i>.</i></span></p>` : ""}</article>`;
};
const D = {}; let gozcu, duzEd = null;
function kur(k, kok) {
  const b = document.createElement("section"); b.className = "yrm"; b.id = "yorumlar"; b.dataset.k = k; b.innerHTML = `<h2>${IK.yorum}Yorumlar <span class="ysa"></span></h2><div class="yl"></div>`; kok.append(b);
  if (D[k]) ciz(b, k); gozcu?.disconnect();
  gozcu = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { gozcu.disconnect(); al(b, k); } }, { rootMargin: "500px" }); gozcu.observe(b);
}
async function al(b, k) {
  if (!D[k]) b.querySelector(".yl").innerHTML = `<p class="ybos">Yorumlar yükleniyor…</p>`;
  try { D[k] = await cagir("liste", { konu: k }); } catch (x) { if (b.isConnected && !D[k]) { b.querySelector(".yl").innerHTML = `<p class="ybos">${esc(navigator.onLine ? x.message : "Yorumlar için internet gerekir.")}</p><p class="row"><button type="button" data-y="tekrar">Yeniden dene</button></p>`; } return; }
  if (b.isConnected) ciz(b, k); if (D[k].l.some(x => x.bekle)) bekle(b, k);
}
function ciz(b, k) {
  if (k === "*") return panelCiz(b); const d = D[k], ilk = d.top - d.l.length; b.querySelector(".ysa").textContent = d.top ? `(${d.top})` : "";
  if (d.kapali) { b.querySelector(".yl").innerHTML = `<p class="ybos">Yorumlar sana kapalı. Yöneticiye sorabilirsin.</p>`; return; }
  b.querySelector(".yl").innerHTML = (d.eski ? `<button type="button" class="yes" data-y="eski">Önceki yorumları göster</button>` : "") + (d.l.map((m, i) => kart(m, ilk + i + 1)).join("") || `<p class="ybos">Henüz yorum yok. İlk yorumu sen yaz!</p>`);
  if (!b.querySelector("form")) form(b, k);
}
const ED = new WeakMap();
function form(b, k) {
  const f = document.createElement("form"); f.className = "yf"; f.innerHTML = `<div class="yc" hidden></div><div class="yed"></div><div class="ya">${D[k].asistan ? `<button type="button" data-y="asistan">${IK.bot}Tek Asistan'a sor</button>` : ""}<button class="pri">${IK.yanit}Yorum yaz</button></div><p class="yn">Adını, telefonunu, adresini yazma. Kibar ol.<span></span></p><div class="fb" aria-live="polite"></div>`;
  b.append(f); const n = f.querySelector(".yn span"); let eski = ""; try { eski = sessionStorage.getItem("yorum-" + k) || ""; } catch {}
  let ed = null; ed = App.editor(f.querySelector(".yed"), { metin: eski, yer: "Bu alana bir yorum yazın…", degis: () => { if (!ed) return; const m = ed.al(); n.textContent = m.length > 700 ? ` ${m.length} / 1000` : ""; try { sessionStorage.setItem("yorum-" + k, m); } catch {} } }); ED.set(f, ed);
  f.onsubmit = async e => {
    e.preventDefault(); const p = f.querySelector(".fb"), d = f.querySelector(".pri"); if (d.disabled) return; if (ed.bos()) return ed.odak(); d.disabled = true; p.textContent = "";
    try {
      const m = await cagir("yaz", { konu: k, metin: ed.al(), ust: f.dataset.ust ? +f.dataset.ust : null }); D[k].l.push(m); D[k].top++; ed.yaz(""); yanit(f); ciz(b, k); p.className = "fb g"; p.textContent = m.uyari || "Yorumun yayınlandı.";
      b.querySelector("#y-" + m.id)?.scrollIntoView({ block: "center", behavior: "smooth" }); if (m.bekle) bekle(b, k);
    } catch (x) { p.className = "fb b"; p.textContent = x.message; } d.disabled = false;
  };
}
function yanit(f, m) { const c = f.querySelector(".yc"); if (m) f.dataset.ust = m.id; else delete f.dataset.ust; c.hidden = !m; c.innerHTML = m ? `<span><b>${esc(m.ad)}</b> yorumuna yanıt: ${esc(sade_(m.metin).slice(0, 90))}</span><button type="button" data-y="vazgec" aria-label="Yanıtlamaktan vazgeç">×</button>` : ""; }
// Asistanın cevabı arkada hazırlanır; seyrek seyrek sorulur, sayfa değişince durur.
async function bekle(b, k) {
  if (b.bek) return; b.bek = 1;
  for (const s of [5, 5, 7, 10, 15, 25, 40]) {
    await new Promise(r => setTimeout(r, s * 1e3)); if (!b.isConnected || document.hidden) { if (!b.isConnected) return; continue; }
    try { const y = (await cagir("bir", { konu: k, son: Math.max(0, ...D[k].l.map(x => x.id)) })).l; if (!y.length) continue; for (const m of y) if (!D[k].l.some(x => x.id === m.id)) { D[k].l.push(m); D[k].top++; if (m.rol === "asistan" && m.ust) { const s = D[k].l.find(x => x.id === m.ust.id); if (s) delete s.bekle; } } ciz(b, k); if (!D[k].l.some(x => x.bekle)) break; } catch {}
  }
  b.bek = 0; if (D[k].l.some(x => x.bekle)) { D[k].l.forEach(x => delete x.bekle); if (b.isConnected) ciz(b, k); }
}
app_.addEventListener("click", async e => {
  const d = e.target.closest(".yrm [data-y]"); if (!d) return; const b = d.closest(".yrm"), k = b.dataset.k, f = b.querySelector("form"), a = d.closest(".ym"), m = a && D[k]?.l.find(x => x.id === +a.dataset.i), is = d.dataset.y;
  if (is === "asistan") { const ed = ED.get(f); if (!/@\s*tek asistan/i.test(ed.al())) { ed.basa(); ed.ekle("@Tek Asistan "); } return ed.sona(); }
  if (is === "yanit" && k === "*") return void (location.hash = m.konu);
  if (is === "yanit") { yanit(f, m); f.scrollIntoView({ block: "center", behavior: "smooth" }); ED.get(f).odak(); return; }
  if (is === "vazgec") return yanit(f);
  if (is === "tekrar") return al(b, k);
  if (is === "duz-vaz") return ciz(b, k);
  if (is === "duzenle") { a.querySelector(".yt").innerHTML = `<div class="yed"></div><p class="row"><button type="button" class="pri" data-y="duz-tamam">Kaydet</button><button type="button" data-y="duz-vaz">Vazgeç</button></p>`; duzEd = App.editor(a.querySelector(".yed"), { metin: m.metin, ad: "Yorumu düzenle" }); duzEd.sona(); return; }
  if ((is === "sil" || is === "sikayet") && !d.dataset.emin) { d.dataset.emin = 1; const y = d.innerHTML; d.textContent = is === "sil" ? "Silinsin mi?" : "Rapor edilsin mi?"; setTimeout(() => { if (d.isConnected && d.dataset.emin) { delete d.dataset.emin; d.innerHTML = y; } }, 4000); return; }
  if (d.disabled) return; d.disabled = true;
  try {
    if (is === "eski" && k === "*") { const j = await cagir("panel", { tur: D[k].tur, son: D[k].l.at(-1).id }); D[k].l.push(...j.l); D[k].eski = j.eski; panelCiz(b); }
    else if (is === "eski") { const j = await cagir("liste", { konu: k, son: D[k].l[0].id }), y = document.documentElement.scrollHeight; D[k].l.unshift(...j.l); D[k].eski = j.eski; ciz(b, k); scrollBy(0, document.documentElement.scrollHeight - y); }
    else if (is === "begen") { const j = await cagir("begen", { id: m.id }); m.begeni = j.begeni; m.ben = j.ben; d.setAttribute("aria-pressed", j.ben); d.querySelector("b").textContent = j.begeni || ""; }
    else if (is === "duz-tamam") { m.metin = (await cagir("duzenle", { id: m.id, metin: duzEd.al() })).metin; m.duzen = 1; ciz(b, k); }
    else if (is === "sil") { await cagir("sil", { id: m.id }); D[k].l = D[k].l.filter(x => x !== m); D[k].top--; ciz(b, k); }
    else if (is === "sikayet") { await cagir("sikayet", { id: m.id }); delete d.dataset.emin; d.textContent = "Rapor edildi"; return; }
    else if (is === "uygun") { await cagir("uygun", { id: m.id }); delete m.sikayet; delete m.gizli; ciz(b, k); }
  } catch (x) { const p = a?.querySelector(".yhata") || document.createElement("p"); p.className = "yhata"; p.textContent = x.message; (a || b).append(p); setTimeout(() => p.remove(), 5000); }
  if (d.isConnected) d.disabled = false;
});
// ---- Admin: bütün yorumlar tek yerde; rapor edilenler ayrı süzülür
const panelde = () => location.hash.startsWith("#panel-yorum");
function panelCiz(b) {
  const d = D["*"]; b.querySelector(".yl").innerHTML = (d.l.map(m => kart(m, 0)).join("") || `<p class="ybos">${d.tur ? "Rapor edilen yorum yok." : "Henüz yorum yok."}</p>`) + (d.eski ? `<button type="button" class="yes" data-y="eski">Daha eski yorumlar</button>` : "");
}
async function panel(yp) {
  const ac = async tur => {
    const j = await cagir("panel", { tur }); if (!yp.isConnected) return; D["*"] = { ...j, tur }; await App.kisi.yukle(); if (!yp.isConnected) return;
    yp.innerHTML = `<div class="say">${[["Toplam yorum", j.top], ["Bugün", j.bugun], ["Rapor edilen", j.sikayet]].map(([a, n]) => `<div><b>${(+n).toLocaleString("tr-TR")}</b>${a}</div>`).join("")}</div><div class="row yps"><button type="button" data-t="" aria-pressed="${!tur}">Bütün yorumlar</button><button type="button" data-t="sikayet" aria-pressed="${!!tur}">Rapor edilenler</button></div><section class="yrm" data-k="*"><div class="yl"></div></section><p class="not">Üç farklı üyenin rapor ettiği yorum kendiliğinden gizlenir. "Uygun" dersen raporlar silinir ve yorum yeniden görünür.</p>`;
    yp.querySelector(".yps").onclick = e => { const x = e.target.closest("[data-t]"); if (x) ac(x.dataset.t).catch(y => alert(y.message)); }; panelCiz(yp.querySelector(".yrm"));
  };
  await ac("");
}
// ---- Ana sayfa: forumdaki gibi son yorumlar; yalnız ekrana yaklaşınca istenir
let sonG;
function sonKur() {
  const o = app_.querySelector("#syc"); if (!o || app_.querySelector("#sny") || !App.uye) return; const b = document.createElement("section"); b.className = "blok"; b.id = "sny"; b.hidden = !sonV; o.before(b); if (sonV) sonCiz(b); sonG?.disconnect();
  sonG = new IntersectionObserver(async e => { if (!e.some(x => x.isIntersecting)) return; sonG.disconnect(); await sonAl(); if (sonV && b.isConnected) sonCiz(b); }, { rootMargin: "300px" }); sonG.observe(o);
}
let sonV = null, ySay = {}; try { ySay = JSON.parse(localStorage.getItem("bilgin-ysay")) || {}; } catch {}
// Satırlardaki sayılar: görüntülenme ve yorum. Sayılar gelince yalnız yazıları değişir, sayfa kaymaz.
const kisaSay = n => n < 1000 ? String(n) : (n / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + "K";
App.sayYaz = () => { const g = App.goruntuSay; app_.querySelectorAll("[data-gz]").forEach(e => { const id = e.dataset.gz, d = DERS.find(x => x.id === id), top = l => l.reduce((n, t) => n + g(t.id), 0), n = id === "*" ? top(Object.values(KONU)) : d ? top(d.u.flatMap(u => u.k)) : id.startsWith("y:") ? D[id.slice(2)]?.top ?? ySay[id.slice(2)] ?? 0 : g(id), y = kisaSay(+n); if (e.textContent !== y) e.textContent = y; }); };
const eskiCiz = App.konumCiz; App.konumCiz = (...a) => { App.sayYaz(); return eskiCiz?.(...a); };
function sonCiz(b) { b.hidden = !sonV.length; b.innerHTML = `<h2>${IK.yorum}Son yorumlar</h2><ul class="pyo">${sonV.map(m => `<li><a href="#${esc(m.konu)}">${m.uye ? App.kisi.avatar(m.uye, m.ad) : `<span class="av yav">${IK.bot}</span>`}<span><b>${esc(KONU[m.konu]?.ad || "Konu")}</b><span>${esc(m.metin)}</span><small>${m.uye ? App.kisi.yalin(m.uye, m.ad, m.rol, m.ad) : `<span class="yb-ad">${esc(m.ad)}</span>`} · ${once(m.zaman)}</small></span></a></li>`).join("")}</ul>`; }
// Son yorumlar ve konu başına yorum sayısı; iki dakikada bir yenilenir.
let sonZ = 0;
async function sonAl() { if (Date.now() - sonZ < 12e4) return; sonZ = Date.now(); try { const j = await cagir("son"); sonV = j.l; ySay = j.say; try { localStorage.setItem("bilgin-ysay", JSON.stringify(ySay)); } catch {} App.sayYaz(); } catch { sonZ = 0; } }
// Tarihte Bugün: forumdaki bar (takvim yaprağı, sırayla dönen olaylar, ok düğmesi)
function gunBar(t) {
  const o = [...t.querySelectorAll(".tarih p")].map(p => p.querySelector("b") ? [p.querySelector("b").textContent.replace(/^.*?,\s*|:$/g, ""), p.lastChild.textContent.trim()] : ["", p.textContent]), b = new Date();
  t.innerHTML = `<a class="tbgun tbgun--${o.length}" href="#tarih"><span class="tbgun-t" aria-hidden="true"><i>${b.toLocaleDateString("tr-TR", { month: "long" })}</i><b>${b.getDate()}</b></span><span class="tbgun-g"><strong>Tarihte Bugün Ne Oldu?</strong><span class="tbgun-l">${o.map(([y, m], i) => `<span class="tbgun-o"${i ? ' aria-hidden="true"' : ""}><em>${esc(y)}</em> ${esc(m)}</span>`).join("")}</span></span><span class="tbgun-d">${ik('<path d="m9 5 7 7-7 7"/>')}</span></a>`;
}
// Üst çubuktaki büyüteç ve sağ alttaki yukarı / aşağı düğmeleri: forumdaki yerlerinde
const araAc = () => { const a = app_.querySelector("#ap"); if (!a) return; a.hidden = !a.hidden; if (!a.hidden) { scrollTo(0, 0); a.querySelector("input").focus(); } };
const eskiAda = App.ada; App.ada = () => { const a = eskiAda(); if (!a.querySelector("#arb")) { a.insertAdjacentHTML("afterbegin", `<button type="button" id="arb" aria-label="Ara" title="Ara">${ik('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>')}</button>`); a.querySelector("#arb").onclick = () => { if (app_.querySelector("#ap")) return araAc(); location.hash = "ana"; setTimeout(araAc, 120); }; } return a; }; if (App.uye) App.ada();
{ const y = document.createElement("div"); y.id = "yas"; y.hidden = true; y.innerHTML = `<button type="button" aria-label="Yukarı çık">${ik('<path d="M12 20V4M5 11l7-7 7 7"/>')}</button><button type="button" aria-label="Aşağı in">${ik('<path d="M12 4v16M5 13l7 7 7-7"/>')}</button>`; document.body.append(y); y.children[0].onclick = () => scrollTo({ top: 0, behavior: "smooth" }); y.children[1].onclick = () => scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  let z, e = 0; addEventListener("scroll", () => { const s = scrollY; if (s < 300) y.hidden = true; else if (s < e - 8) y.hidden = false; e = s; clearTimeout(z); z = setTimeout(() => y.hidden = true, 3000); }, { passive: true }); }
const bak = () => { if (App.uye && app_.querySelector(".nod.satir")) sonAl(); const t = app_.querySelector(".tarih")?.parentElement, v = app_.querySelector("#vt"); if (t && v && v.nextElementSibling !== t) { v.after(t); t.className = "tb-w"; gunBar(t); } sonKur(); const k = location.hash.slice(1), w = app_.querySelector('.tabs [data-s=anlat][aria-pressed=true]')?.closest(".w.konu"); /* yorumlar yalnız Konu sekmesinde */ if (w && App.uye && Object.hasOwn(KONU, k) && !app_.querySelector(".yrm")) kur(k, w); };
new MutationObserver(bak).observe(app_, { childList: true }); bak();
App.yorum = { panel, cagir, once, kart, IK, serit, unut: () => { for (const k in D) delete D[k]; } };
}
// Profil: forumdaki üye kartı. Kurdeleler, kazanılan rozetler, yorum / beğeni / puan kutuları ve son yorumlar.
{
const app_ = document.getElementById("app"), esc = App.esc, { cagir, once, serit } = App.yorum; let z;
const kimin = () => { const h = location.hash.slice(1); return h === "profil" || h === "hesap" ? App.uye?.id : /^profil-[0-9a-f-]{36}$/.test(h) ? h.slice(7) : null; };
// Son cevap saklanır: profil yeniden açılınca kart beklemeden dolar, arkada tazelenir.
const bellek = new Map(), istek = {}, sor = id => (istek[id] ||= cagir("benim", { id }).then(j => { bellek.set(id, j); if (id === App.uye?.id) try { sessionStorage.setItem("bilgin-pf-" + id, JSON.stringify(j)); } catch {} return j; }).finally(() => setTimeout(() => delete istek[id], 15e3)));
const eskisi = id => { if (!bellek.has(id) && id === App.uye?.id) try { const j = JSON.parse(sessionStorage.getItem("bilgin-pf-" + id)); if (j) bellek.set(id, j); } catch {} return bellek.get(id); };
App.profilOn = id => { sor(id).catch(() => {}); App.rozetOn(id).catch(() => {}); };
App.profilTaze = () => { const id = kimin(), pk = id && app_.querySelector("#pr .pk.pf"), j = pk && eskisi(id); if (j) doldur(pk, id, j); if (pk && !app_.querySelector("#nsn-yuva,#pr .rzb")) { const h = App.rozetBlok(id); if (h) pk.parentElement.insertAdjacentHTML("beforeend", h); } };
function doldur(pk, id, j) {
  const r = App.rutbe(id), g = pk.lastElementChild, yaz = (e, h) => { if (e.son !== h) { e.son = h; e.innerHTML = h; } };
  pk.style.setProperty("--cv", r?.renk || "#5d6779"); yaz(g.querySelector(".srtler"), App.serit(j.rol, j.sahip, id));
  yaz(g.querySelector(".pr-t"), (r ? `<b>${esc(r.ad)}</b><br>` : "") + "Katılım: <b>" + new Date(j.kayit * 1e3).toLocaleDateString("tr-TR") + "</b>");
  const s = pk.nextElementSibling.querySelectorAll("b"); [j.n, j.b, j.puan].forEach((x, i) => s[i].textContent = (+x).toLocaleString("tr-TR"));
  let b = app_.querySelector("#pr .pson"); if (!j.l.length) return b?.remove(); if (!b) { b = document.createElement("section"); b.className = "blok pson"; const u = app_.querySelector("#nsn-yuva,#pr .rzb:last-of-type"); u ? u.after(b) : (app_.querySelector("#t-ozet") || app_.querySelector("#pr")).append(b); }
  yaz(b, `<h2>Son yorumları</h2><ul class="pyo">${j.l.map(m => `<li><a href="#${esc(m.konu)}"><b>${esc(KONU[m.konu]?.ad || "Konu")}</b><br>${esc(m.metin)}<small>${once(m.zaman)}${m.begeni ? ` · ${m.begeni} beğeni` : ""}</small></a></li>`).join("")}</ul>`);
}
function ek() {
  const id = kimin(), pk = id && app_.querySelector("#pr .pk"); if (!pk) return; const pr = app_.querySelector("#pr");
  if (!pk.classList.contains("pf")) {
    pk.classList.add("pf"); const g = pk.lastElementChild, y = document.createElement("div"); y.className = "srtler"; g.querySelector("p")?.replaceWith(y); if (!y.isConnected) g.append(y);
    y.insertAdjacentHTML("afterend", App.rozetYeri(id, 10) + '<p class="pr-t"></p>'); pk.insertAdjacentHTML("afterend", '<div class="pf-s"><div><b>·</b>Yorum</div><div><b>·</b>Beğeni</div><div><b>·</b>Puan</div></div>');
    if (app_.querySelector("#t-ozet")) pr.prepend(pk, pk.nextElementSibling); // forumda sekmeler kartın altındadır
    else if (!app_.querySelector("#nsn-yuva")) { const h = App.rozetBlok(id); if (h) pr.insertAdjacentHTML("beforeend", h); } // yalnız kartı görülebilen üye
    const e = eskisi(id); if (e) doldur(pk, id, e); sor(id).then(j => { if (pk.isConnected) doldur(pk, id, j); }).catch(() => {});
  }
  // Kendi özetinde bilgi kutuları: Bilgilerim sekmesindekilerle aynı değerler
  const oz = app_.querySelectorAll("#t-bilgi>.ozet>div"), yv = app_.querySelector("#t-ozet"); if (oz.length && yv) { let k = yv.querySelector(".pbk"); if (!k) { k = document.createElement("section"); k.className = "blok pbk"; yv.prepend(k); } const h = `<h2>Bilgileri</h2><ul class="pbil">${[...oz].map(d => `<li><b>${esc(d.lastChild.data)}</b> ${esc(d.firstChild.textContent)}</li>`).join("")}</ul>`; if (k.son !== h) { k.son = h; k.innerHTML = h; } }
  for (const l of app_.querySelectorAll("#pr ul.les:not(.pbil)")) if (l.children.length && [...l.children].every(x => /^<b>[^<]+:<\/b>/.test(x.innerHTML))) { l.className = "pbil"; for (const x of l.children) { const b = x.firstElementChild; b.textContent = b.textContent.replace(/:$/, ""); if (x.textContent.endsWith(" -")) x.lastChild.data = " Yazılmamış"; } }
}
new MutationObserver(() => { clearTimeout(z); z = setTimeout(ek, 0); }).observe(app_, { childList: true, subtree: true });
}
