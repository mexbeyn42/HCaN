// Profil resmi: profilde dokununca büyür. Listelerde küçük resim (256) kalır; büyüğü (en çok 1024) ayrı durur ve yalnız açılınca istenir.
{ const app_ = document.getElementById("app"), SB = { rpc: (...a) => App.parca.SB.rpc(...a) }, B = {}; let hazir = null;
/** kare() (profil.js) her seçilen resmin büyük halini buraya verir; profil kaydedilince fotoYaz sunucuya yollar. */
App.fotoHazir = (img, kucuk) => { hazir = null; const e = Math.min(img.naturalWidth, img.naturalHeight), n = Math.min(1024, e); if (n <= 256) return;
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = n; g.imageSmoothingQuality = "high"; g.fillStyle = "#fff"; g.fillRect(0, 0, n, n); g.drawImage(img, (img.naturalWidth - e) / 2, (img.naturalHeight - e) / 2, e, e, 0, 0, n, n);
  for (const q of [0.9, 0.8, 0.7, 0.55]) { const d = c.toDataURL("image/jpeg", q); if (d.length < 680000) { hazir = { kucuk, d }; return; } } };
App.fotoYaz = async (id, kucuk) => { delete B[id]; const h = hazir; if (!h || h.kucuk !== kucuk) return; const { error } = await SB.rpc("emir_foto", { v: { yaz: id, foto: h.d } }); if (!error) { hazir = null; B[id] = [kucuk, h.d]; } };
const al = async (id, kucuk) => { if (B[id]?.[0] === kucuk) return B[id][1]; const { data, error } = await SB.rpc("emir_foto", { v: { buyuk: id } }); if (error) return ""; B[id] = [kucuk, data?.foto || ""]; return B[id][1]; };
function ac(kutu) {
  const k = kutu.querySelector("img.av"), id = kutu.querySelector("[data-u]")?.dataset.u; if (!k) return;
  const d = document.createElement("dialog"), r = new Image(), x = document.createElement("button"), ad = app_.querySelector("#pr .pk h2")?.textContent || "Profil resmi";
  d.className = "fbk"; d.setAttribute("aria-label", "Profil resmi"); r.alt = ad; r.src = k.src; x.type = "button"; x.setAttribute("aria-label", "Kapat"); x.textContent = "×"; d.append(r, x); document.body.append(d); d.showModal();
  // Telefonun geri tuşu sayfadan çıkarmaz, resmi kapatır.
  let geri = false; history.pushState({ foto: 1 }, ""); const pop = () => { geri = true; d.close(); }; addEventListener("popstate", pop);
  d.onclick = () => d.close(); d.onclose = () => { removeEventListener("popstate", pop); d.remove(); if (!geri && history.state?.foto) history.back(); };
  if (id) al(id, k.src).then(async b => { if (!b || !d.isConnected) return; const y = new Image(); y.src = b; await y.decode(); r.src = b; }).catch(() => {});
}
app_.addEventListener("click", e => { const p = e.target.closest?.("#pa"); if (p) ac(p); });
app_.addEventListener("keydown", e => { if (e.target.id === "pa" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); ac(e.target); } });
// ---- Sınıf seçimi: tarayıcının kendi listesi her cihazda başka göründüğü için kendi listemiz
const kapat = () => document.querySelectorAll(".sfm.sfm-a").forEach(m => { m.classList.remove("sfm-a"); m.firstElementChild.setAttribute("aria-expanded", "false"); });
App.sinifListe = s => `<div class="sfm"><button type="button" class="sfm-d" aria-expanded="false" aria-label="Sınıf seç, şu an ${s}. sınıf">${s}. sınıf${simge("asagi")}</button><div class="sfm-l">${[["İlkokul", 1], ["Ortaokul", 5], ["Lise", 9]].map(([a, b]) => `<section aria-label="${a}"><b>${a}</b><div>${[0, 1, 2, 3].map(i => `<button type="button" data-snf="${b + i}" aria-label="${b + i}. sınıf"${b + i === +s ? ' aria-current="true"' : ""}>${b + i}</button>`).join("")}</div></section>`).join("")}</div></div>`;
document.addEventListener("click", e => { const m = e.target.closest?.(".sfm"), n = e.target.closest?.("[data-snf]"); if (!m) return kapat();
  if (n) { if (n.hasAttribute("aria-current")) return kapat(); m.querySelectorAll("button").forEach(b => b.disabled = true); return App.sinifSec(n.dataset.snf).catch(x => { m.querySelectorAll("button").forEach(b => b.disabled = false); alert(x.message); }); }
  const d = e.target.closest(".sfm-d"); if (d) d.setAttribute("aria-expanded", m.classList.toggle("sfm-a")); });
document.addEventListener("keydown", e => { if (e.key !== "Escape") return; const m = document.querySelector(".sfm.sfm-a"); if (m) { kapat(); m.firstElementChild.focus(); } });
}
