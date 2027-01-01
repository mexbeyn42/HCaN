// "İndirenler" düğmesi: tabloyu kartın altında açar, ikinci basışta kapatır. Liste yalnız istenince yüklenir.
document.addEventListener("click", async e => {
	const d = e.target.closest?.("[data-tekdl]")
	if (!d) return
	e.preventDefault()
	const kart = d.closest(".tekdl"), yer = d.closest(".tekdl-serit") || kart
	const acik = yer.nextElementSibling?.matches(".tekdl-acilir") ? yer.nextElementSibling : null, benim = acik?.tekDugme === d
	if (acik) { acik.tekDugme.setAttribute("aria-expanded", "false"); acik.remove() }
	if (benim) return
	const el = (t, x, y, c) => { const n = document.createElement(t); if (y) n.textContent = y; if (c) n.className = c; x?.append(n); return n }
	const k = el("span", null, "", "tekdl-acilir")
	k.tekDugme = d
	k.setAttribute("role", "region")
	k.setAttribute("aria-label", "İndirenler")
	const bas = el("span", k, "", "tekdl-acilir-bas"), not = el("span", k, "Yükleniyor...", "tekdl-acilir-not")
	el("b", bas, kart.querySelector(".tekdl-ad").textContent)
	d.setAttribute("aria-expanded", "true")
	yer.after(k)
	try {
		const j = await (await fetch(d.dataset.tekdl + (window.XF?.config?.csrf ? "&_xfToken=" + encodeURIComponent(XF.config.csrf) : ""), { credentials: "same-origin", headers: { "X-Requested-With": "XMLHttpRequest" } })).json()
		if (!j.liste) { not.textContent = "Bu listeyi görme iznin yok."; return }
		if (!j.liste.length) { not.textContent = "Henüz indiren üye kaydı yok."; return }
		not.remove()
		el("small", bas, j.toplam > j.liste.length ? `Son ${j.liste.length} / ${j.toplam} üye` : `${j.toplam} üye`)
		const t = el("table", k), h = el("tr", el("thead", t)), g = el("tbody", t)
		for (const x of ["Kullanıcı", "Üye Grubu", "İndirme Tarihi"]) el("th", h, x).scope = "col"
		for (const x of j.liste) {
			const s = el("tr", g), a = el("td", s), r = x.resim ? el("img", a, "", "tekdl-av") : el("i", a, x.ad.slice(0, 2).toLocaleUpperCase("tr"), "tekdl-av")
			if (x.resim) { r.src = x.resim; r.alt = ""; r.loading = "lazy" }
			const l = el(x.url ? "a" : "span", a, x.ad)
			if (x.url) l.href = x.url
			l.title = `${x.t}${x.n > 1 ? ` · ${x.n} kez indirdi` : ""}`
			el("em", el("td", s), x.grup)
			el("td", s, x.t)
		}
	} catch { not.textContent = "Liste açılamadı. Biraz sonra yeniden dene." }
})
