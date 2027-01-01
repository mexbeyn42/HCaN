// İnsan doğrulaması: "Ben insanım" kutusu ve resimdeki güvenlik kodu (TekBilgin\Kalkan\Captcha\Insan)
((window, document) =>
{
	'use strict'
	XF.TbInsan = XF.Element.newHandler({
		options: { soru: '', zorluk: 14, url: '' },
		hata: 0,
		init ()
		{
			const t = this.target, form = t.closest('form')
			this.kutu = t.querySelector('input[type=checkbox]')
			this.kod = t.querySelector('input[name=tb_kod]')
			this.alan = t.querySelector('input[name=tb_insan]')
			// Hesap kutuya dokununca başlar; kutu kapatılmışsa kişi formla ilgilenince arkada başlar
			const basla = () => { if (!this.calisiyor && !this.alan.value) this.coz() }
			this.kutu?.addEventListener('click', (e) =>
			{
				if (!e.isTrusted || this.calisiyor || this.alan.value) { e.preventDefault(); return }
				basla()
			})
			this.kod?.addEventListener('input', () => this.durum('Resimdeki beş rakamı yazın.'))
			t.querySelector('.tbi-k button')?.addEventListener('click', () => this.yenile())
			if (!form) return
			if (!this.kutu) form.addEventListener('focusin', basla, { once: true })
			form.addEventListener('submit', (e) =>
			{
				if (!t.isConnected) return
				const dur = () => { e.preventDefault(); e.stopImmediatePropagation() }
				if (this.kod && !/^\d{5}$/.test(this.kod.value.trim()))
				{
					dur(); this.durum('Resimdeki beş rakamı yazın.', 'kotu'); this.kod.focus()
				}
				else if (!this.alan.value)
				{
					dur()
					if (this.kutu && !this.calisiyor)
					{
						this.yaz('Önce bu kutuya dokunun', 'Sonra yeniden gönderin', 'kotu')
						t.scrollIntoView({ block: 'center', behavior: 'smooth' })
						return
					}
					// Hesap sürüyor: bitince form kendiliğinden gider
					this.bekleyen = e.submitter || true; basla()
				}
			}, true)
			XF.on(form, 'ajax-submit:error', () => { if (t.isConnected && ++this.hata % 3 === 0) this.yenile() })
		},
		durum (y, tur)
		{
			const s = this.target.querySelector('.tbi-d')
			if (s) { s.textContent = y; s.className = 'tbi-d' + (tur ? ' is-' + tur : '') }
		},
		yaz (a, b, tur)
		{
			const k = this.target.querySelector('.tbi-i')
			if (!k) { if (tur === 'kotu') this.durum(a + '. ' + b + '.', tur); return }
			k.className = 'tbi-i is-' + tur
			k.querySelector('b').textContent = a; k.querySelector('small').textContent = b
		},
		async coz ()
		{
			this.calisiyor = true
			if (this.kutu) this.kutu.checked = true
			this.yaz('Kontrol ediliyor…', 'Birkaç saniye sürer', 'bak')
			try
			{
				if (navigator.webdriver) throw new Error()
				const ust = 1 << (16 - this.options.zorluk), y = new TextEncoder(), s = this.options.soru + '.', bas = Date.now()
				let i = 0
				for (;; i++)
				{
					const h = new Uint8Array(await crypto.subtle.digest('SHA-256', y.encode(s + i)))
					if (h[0] === 0 && h[1] < ust) break
				}
				await new Promise((t) => setTimeout(t, Math.max(0, 2500 - (Date.now() - bas))))
				if (!this.target.isConnected) return
				this.alan.value = s + i
				this.calisiyor = false
				this.yaz('Doğrulandı', 'Teşekkürler, devam edebilirsiniz', 'iyi')
				const g = this.bekleyen
				if (g) { this.bekleyen = null; this.target.closest('form').requestSubmit(g === true ? undefined : g) }
			}
			catch (e)
			{
				this.calisiyor = false; this.bekleyen = null
				if (this.kutu) this.kutu.checked = false
				this.yaz('Doğrulanamadı', 'Sayfayı yenileyip yeniden deneyin', 'kotu')
			}
		},
		yenile ()
		{
			XF.ajax('get', this.options.url, {}, (d) =>
			{
				if (d.html) XF.setupHtmlInsert(d.html, (h) => { const e = this.target; e.replaceWith(h); XF.activate(h) })
			})
		},
	})
	XF.Element.register('tb-insan', 'XF.TbInsan')
})(window, document)
