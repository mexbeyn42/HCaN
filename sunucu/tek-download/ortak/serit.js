// Tek Download şeridi: sığmayınca kendiliğinden kayar; oklar hızlı ilerletir. Dokununca otomatik kayma durur.
(() => {
	const az = matchMedia("(prefers-reduced-motion: reduce)").matches
	const kur = s => {
		const u = s.querySelector(".tekdl-ray")
		if (!u || s.tekHazir) return
		s.tekHazir = 1
		let sayac = 0, dur = az, gorunur = false, ustunde = false
		const sigdi = () => u.scrollWidth <= u.clientWidth + 2
		const git = y => {
			const son = u.scrollWidth - u.clientWidth, x = u.scrollLeft, adim = (u.firstElementChild?.offsetWidth || 200) + 8
			const h = y > 0 && x >= son - 4 ? 0 : y < 0 && x <= 4 ? son : x + y * adim
			u.scrollTo({ left: h, behavior: az ? "auto" : "smooth" })
		}
		const ayarla = () => {
			s.classList.toggle("tekdl-serit--kayar", !sigdi())
			clearInterval(sayac)
			if (!dur && gorunur && !sigdi()) sayac = setInterval(() => { ustunde || document.hidden || git(1) }, 3000)
		}
		const birak = () => { if (!dur) { dur = true; ayarla() } }
		s.addEventListener("click", e => { const o = e.target.closest(".tekdl-ok"); if (o) { birak(); git(o.matches(".tekdl-ok--sol") ? -1 : 1) } })
		u.addEventListener("pointerdown", birak, { passive: true })
		u.addEventListener("wheel", e => { if (e.deltaX) birak() }, { passive: true })
		s.addEventListener("focusin", birak)
		s.addEventListener("pointerenter", e => { ustunde = e.pointerType === "mouse" })
		s.addEventListener("pointerleave", () => { ustunde = false })
		new IntersectionObserver(l => { gorunur = l[l.length - 1].isIntersecting; ayarla() }, { threshold: .4 }).observe(u)
		new ResizeObserver(ayarla).observe(u)
		u.addEventListener("load", ayarla, true)
	}
	// Yazının içine art arda konan dosya kartları da tek satırlık şeride girer.
	const topla = k => k.querySelectorAll?.(".bbWrapper .tekdl").forEach(a => {
		if (a.closest(".tekdl-serit")) return
		const l = [a], ara = []
		for (let n = a.nextSibling, b = []; n; n = n.nextSibling) {
			if (n.nodeName === "BR" || n.nodeType === 3 && !n.data.trim()) b.push(n)
			else if (n.matches?.(".tekdl")) { l.push(n); ara.push(...b); b = [] }
			else break
		}
		if (l.length < 2) return
		const s = document.createElement("span"), u = document.createElement("span")
		s.className = "tekdl-serit"; u.className = "tekdl-ray"
		for (const [y, ad, yol] of [["sol", "Önceki", "m15 5-7 7 7 7"], ["sag", "Sonraki", "m9 5 7 7-7 7"]])
			s.insertAdjacentHTML("beforeend", `<button type="button" class="tekdl-ok tekdl-ok--${y}" aria-label="${ad}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="${yol}"/></svg></button>`)
		a.before(s); s.append(u); u.append(...l); ara.forEach(n => n.remove())
	})
	const bul = k => { topla(k); k.querySelectorAll?.(".tekdl-serit").forEach(kur) }
	const basla = () => { bul(document); document.addEventListener("xf:reinit", e => bul(e.element || document)) }
	document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", basla) : basla()
})()
