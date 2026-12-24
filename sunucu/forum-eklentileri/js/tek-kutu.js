// Editördeki "Açılır kutu" penceresi (XenForo'nun gizli metin düğmesi açar)
(() => {
	const D = XF.EditorHelpers && XF.EditorHelpers.dialogs && XF.EditorHelpers.dialogs.spoiler;
	if (!D || D.tb) return;
	D.tb = 1;
	const f = () => document.querySelector('#editor_spoiler_form'), hepsi = (s, k = f()) => [...k.querySelectorAll(s)], e = XF.htmlspecialchars;
	const temiz = s => s.replace(/["|[\]]/g, ' ').replace(/\s+/g, ' ').trim();
	const satirlar = () => hepsi('.tbkp-s').map(s => { const [y, b] = s.querySelectorAll('input'); let u = b.value.trim(); if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u; return { y: y.value.replace(/[[\]]/g, ' ').trim() || u, u: u.replace(/["'\s[\]]/g, m => encodeURIComponent(m)) }; }).filter(s => s.y);
	const oku = () => { const r = {}; hepsi('[data-renk]').forEach(i => r[i.dataset.renk] = i.dataset.bos ? '' : i.value.slice(1)); return { b: temiz(f().querySelector('#editor_spoiler_title').value), s: f().querySelector('[name=tbks]:checked').value, r }; };
	const ekle = () => {
		const k = f().querySelector('.js-tbkSatirlar'), n = +f().dataset.satir;
		if (k.children.length >= n) return;
		k.insertAdjacentHTML('beforeend', '<div class="tbkp-s"><input class="input" placeholder="Yazı" aria-label="Satır yazısı" maxlength="150"><input class="input" inputmode="url" autocapitalize="off" placeholder="https:// (isteğe bağlı)" aria-label="Satır bağlantısı"><button type="button" class="js-tbkCikar" aria-label="Satırı çıkar">×</button></div>');
		f().querySelector('.js-tbkEkle').hidden = k.children.length >= n;
	};
	const ciz = () => {
		const { b, r } = oku(), s = oku().s || f().dataset.vs, l = satirlar();
		const yazi = z => z && [0, 2, 4].reduce((a, i) => a + parseInt(z.substr(i, 2), 16) * [.299, .587, .114][i / 2], 0) > 150 ? '#15181c' : '#f4f5f7';
		const stil = Object.entries(r).filter(x => x[1]).map(x => '--' + x[0] + ':#' + x[1]).join(';') + (r.kz && !r.ky ? ';--ky:' + yazi(r.kz) : ''), t = yazi(r.kk);
		f().querySelector('.js-tbkOn').innerHTML = `<div class="bbCodeSpoiler tbku${r.kz ? ' tbku--d' : ''}${r.kk ? ' tbku--k' : ''}" style="${stil};--kt:${t}"><button type="button" class="button bbCodeSpoiler-button is-active"><span class="button-text">${s && s !== 'yok' ? `<svg class="tbku-s" aria-hidden="true"><use href="${f().dataset.simge}#${s}"></use></svg>` : ''}<span class="bbCodeSpoiler-button-title">${e(b || f().dataset.by || 'Daha fazla gör')}</span></span></button><div class="bbCodeSpoiler-content is-active"><div class="bbCodeBlock bbCodeBlock--spoiler"><div class="bbCodeBlock-content">${l.length ? l.map(x => `<div class="tbku-r"><span>${e(x.y)}</span></div>`).join('') : 'Gizli yazı'}</div></div></div></div>`;
	};
	const sifirla = () => hepsi('[data-renk]').forEach(i => { i.value = i.defaultValue; i.dataset.bos = 1; });

	D._beforeShow = () => { f().reset(); sifirla(); f().querySelector('.js-tbkSatirlar').innerHTML = ''; ekle(); ciz(); };
	D._init = function () {
		const k = f();
		k.addEventListener('submit', this.submit.bind(this));
		k.addEventListener('input', o => { if (o.target.dataset.renk) delete o.target.dataset.bos; ciz(); });
		k.addEventListener('click', o => {
			const h = o.target.closest('button');
			if (!h) return;
			if (h.matches('.js-tbkEkle')) ekle();
			else if (h.matches('.js-tbkCikar')) { h.parentNode.remove(); k.querySelector('.js-tbkEkle').hidden = false; }
			else if (h.matches('.js-tbkSil')) sifirla();
			else return;
			ciz();
		});
	};
	D.submit = function (o) {
		o.preventDefault();
		const ed = this.ed, { b, s, r } = oku(), l = satirlar(), suslu = s || Object.values(r).some(Boolean);
		const ad = suslu ? [b, s, r.kz, r.ky, r.kk, r.kc].join('|') : b, ac = ad ? `[SPOILER="${ad}"]` : '[SPOILER]';
		const alt = l.map(x => '[SATIR]' + (x.u ? `[URL="${x.u}"]${x.y}[/URL]` : x.y) + '[/SATIR]');
		ed.selection.restore();
		if (!alt.length) XF.EditorHelpers.wrapSelectionText(ed, ac, '[/SPOILER]', true);
		else {
			ed.undo.saveStep();
			const secili = ed.selection.isCollapsed() ? '' : ed.html.getSelected();
			ed.html.insert([ac, null, ...alt, '[/SPOILER]'].map(x => x === null ? secili : `<p>${e(x)}</p>`).join('') + '<p><br></p>');
			ed.undo.saveStep();
			XF.EditorHelpers.normalizeAfterInsert(ed);
		}
		this.overlay.hide();
	};
})();
