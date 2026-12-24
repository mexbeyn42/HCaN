// "Ben insanım" kutusu (TekBilgin\Kalkan\Captcha\Insan)
((window, document) =>
{
	'use strict'
	XF.TbInsan = XF.Element.newHandler({
		options: { soru: '', zorluk: 14, url: '' },
		hata: 0,
		init ()
		{
			this.kutu = this.target.querySelector('input[type=checkbox]')
			this.yazi = this.target.querySelector('[role=status]')
			this.alan = this.target.querySelector('input[name=tb_insan]')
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
			this.kutu.checked = true
			this.yaz('Kontrol ediliyor…', 'Birkaç saniye sürer')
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
				this.yaz('Teşekkürler, insansın ✓', 'Devam edebilirsin', '#2b8a3e')
			}
			catch (e)
			{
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
