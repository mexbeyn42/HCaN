// İnsan doğrulaması: güvenlik kodu ya da "Ben insanım" kutusu (TekBilgin\Kalkan\Captcha\Insan)
((window, document) =>
{
	'use strict'
	XF.TbInsan = XF.Element.newHandler({
		options: { soru: '', zorluk: 14, url: '', kod: '' },
		hata: 0,
		init ()
		{
			this.kutu = this.target.querySelector('input[type=checkbox]')
			this.yazi = this.target.querySelector('[role=status]')
			this.alan = this.target.querySelector('input[name=tb_insan]')
			if (this.options.kod) { this.kodKur(); return }
			this.kutu.addEventListener('click', (e) =>
			{
				if (!e.isTrusted || this.calisiyor || this.alan.value) { e.preventDefault(); return }
				this.coz()
			})
			const form = this.target.closest('form')
			// Kutu işaretlenmeden gönderilirse önce onu hatırlat.
			if (form) form.addEventListener('submit', (e) =>
			{
				if (this.alan.value || !this.target.isConnected) return
				e.preventDefault(); e.stopImmediatePropagation()
				this.yaz('Önce bu kutuya dokun', this.calisiyor ? 'Kontrol bitmek üzere…' : 'Sonra yeniden gönder', '#d03b3b')
				this.target.scrollIntoView({ block: 'center', behavior: 'smooth' })
			}, true)
			if (form) XF.on(form, 'ajax-submit:error', () => { if (this.target.isConnected && ++this.hata > 4) this.yenile() })
		},
		/** Rakamları kişi yazar; hesap o sırada arkada kendiliğinden biter */
		kodKur ()
		{
			this.giris = this.target.querySelector('input[name=tb_kod]')
			const form = this.target.closest('form')
			const basla = () => { if (!this.calisiyor && !this.alan.value) this.coz() }
			this.target.querySelector('button').addEventListener('click', () => this.yenile())
			this.giris.addEventListener('focus', basla)
			if (!form) return
			form.addEventListener('focusin', basla, { once: true })
			form.addEventListener('submit', (e) =>
			{
				if (!this.target.isConnected) return
				if (!/^\d{5}$/.test(this.giris.value.trim()))
				{
					e.preventDefault(); e.stopImmediatePropagation()
					this.durum('Resimdeki beş rakamı yazın.', 'kotu'); this.giris.focus()
				}
				else if (!this.alan.value)
				{
					// Hesap bitince form kendiliğinden gider
					e.preventDefault(); e.stopImmediatePropagation()
					this.bekleyen = e.submitter || true; this.durum('Kontrol ediliyor…'); basla()
				}
			}, true)
			XF.on(form, 'ajax-submit:error', () => { if (this.target.isConnected && ++this.hata % 3 === 0) this.yenile() })
		},
		durum (y, tur)
		{
			const s = this.target.querySelector('.tbi-d')
			s.textContent = y; s.className = 'tbi-d' + (tur ? ' is-' + tur : '')
		},
		yaz (a, b, renk)
		{
			this.yazi.innerHTML = '<b></b><br /><small></small>'
			this.yazi.firstChild.textContent = a
			this.yazi.lastChild.textContent = b
			this.yazi.firstChild.style.color = renk || ''
		},
		async coz ()
		{
			this.calisiyor = true
			if (!this.options.kod) { this.kutu.checked = true; this.yaz('Kontrol ediliyor…', 'Birkaç saniye sürer') }
			try
			{
				if (navigator.webdriver) throw new Error()
				const ust = 1 << (16 - this.options.zorluk), y = new TextEncoder(), s = this.options.soru + '.'
				const bas = Date.now()
				let i = 0
				for (;; i++)
				{
					const h = new Uint8Array(await crypto.subtle.digest('SHA-256', y.encode(s + i)))
					if (h[0] === 0 && h[1] < ust) break
				}
				await new Promise((t) => setTimeout(t, Math.max(0, 2500 - (Date.now() - bas))))
				this.alan.value = s + i
				if (this.options.kod)
				{
					this.calisiyor = false
					const g = this.bekleyen
					if (g) { this.bekleyen = null; this.target.closest('form').requestSubmit(g === true ? undefined : g) }
					return
				}
				this.yaz('Teşekkürler, insansın ✓', 'Devam edebilirsin', '#2b8a3e')
			}
			catch (e)
			{
				if (this.options.kod) { this.calisiyor = false; this.bekleyen = null; this.durum('Doğrulanamadı, sayfayı yenileyip yeniden deneyin.', 'kotu'); return }
				this.kutu.checked = false
				this.yaz('Doğrulanamadı', 'Sayfayı yenileyip yeniden dene', '#d03b3b')
			}
			this.calisiyor = false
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
