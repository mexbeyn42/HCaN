/* Konu dili: English seçilince iner. Bölme kuralları TekBilgin/Dil/Parca.php ile aynıdır, ikisi birlikte değişmeli. */
(function () {
	var IC = ' b i u s strong em span a font sub sup small mark time img svg del ins ', AT = ' script style pre code textarea iframe video audio noscript template button svg select ',
		liste = null, soz = null, acik = 'tr', mesgul = 0,
		ad = function (e) { return ' ' + e.nodeName.toLowerCase() + ' '; },
		sn = function (e, c) { return e.classList.contains(c); },
		yok = function (e) { return sn(e, 'lbContainer-zoomer'); },
		duz = function (t) { return t.replace(/[\s\u00a0\u200b\ufeff]+/g, ' ').replace(/^ | $/g, ''); };

	function cevrilir(t) { var y = t.replace(/<\/?\d+\/?>/g, '').trim(); return /\p{L}{2}/u.test(y) && !/^\S*(?::\/\/|www\.|[\w-]+\.[a-z0-9]{2,5}$)\S*$/iu.test(y); }
	function satirIci(e) {
		if (IC.indexOf(ad(e)) < 0 || sn(e, 'adsbygoogle')) return false;
		return [].every.call(e.querySelectorAll('*'), function (x) { return IC.indexOf(ad(x)) >= 0 || x.parentNode.closest('svg') || yok(x); });
	}
	function yaz(c, l) {
		if (c.nodeType === 3) return c.nodeValue.replace(/</g, '‹').replace(/>/g, '›');
		if (c.nodeType !== 1 || yok(c)) return '';
		var n = l.push(c);
		if (/^(img|svg)$/i.test(c.nodeName) || duz(c.textContent) === '') return '<' + n + '/>';
		return '<' + n + '>' + [].map.call(c.childNodes, function (x) { return yaz(x, l); }).join('') + '</' + n + '>';
	}
	function gez(n, son) {
		var s = [], bitir = function () {
			var l = [], t = duz(s.map(function (c) { return yaz(c, l); }).join(''));
			if (cevrilir(t)) son.push({ t: t, e: l, tr: s, en: null });
			s = [];
		};
		[].slice.call(n.childNodes).forEach(function (c) {
			if (c.nodeType === 3) return s.push(c);
			if (c.nodeType !== 1 || yok(c)) return;
			if (satirIci(c)) return s.push(c);
			bitir();
			if (AT.indexOf(ad(c)) < 0 && !sn(c, 'tb-rk') && !sn(c, 'bbCodeBlock--code') && !sn(c, 'adsbygoogle')) gez(c, son);
		});
		bitir();
		return son;
	}
	/* Çevrilen satırı, asıl satırdaki bağlantı ve resimlerin kopyasıyla kurar */
	function kur(p, t) {
		var kok = document.createDocumentFragment(), y = [kok], var_ = {}, r = /<(\/?)(\d+)(\/?)>|([^<]+|<)/g, m;
		while ((m = r.exec(t))) {
			var u = y[y.length - 1], e = p.e[m[2] - 1];
			if (m[4]) u.appendChild(document.createTextNode(m[4]));
			else if (m[1]) { if (y.length > 1) y.pop(); }
			else if (e) {
				var bos = /^(img|svg)$/i.test(e.nodeName) || duz(e.textContent) === '', k = e.cloneNode(bos);
				k.removeAttribute('id');
				u.appendChild(k); var_[m[2]] = 1;
				if (!m[3]) y.push(k);
			}
		}
		/* Çeviride düşen resim kaybolmasın */
		p.e.forEach(function (e, i) { if (!var_[i + 1] && /^img$/i.test(e.nodeName)) kok.appendChild(e.cloneNode(true)); });
		return [].slice.call(kok.childNodes);
	}
	function degis(eski, yeni) {
		var i = eski.filter(function (n) { return n.parentNode; });
		if (!i.length || !yeni.length) return;
		yeni.forEach(function (n) { i[0].parentNode.insertBefore(n, i[0]); });
		i.forEach(function (n) { n.remove(); });
	}
	function goster(k, d) {
		var g = govde(k);
		if (!g || d === acik) return isaret(k, d);
		if (!liste || !liste.g.isConnected) {
			liste = gez(g, []); liste.g = g;
			var h = document.querySelector('h1.p-title-value .tb-bs') || document.querySelector('h1.p-title-value'), b = h && [].filter.call(h.childNodes, function (n) { return n.nodeType === 3 && duz(n.nodeValue); }).pop();
			liste.h = b ? { n: b, tr: b.nodeValue, en: soz.baslik } : null;
		}
		liste.forEach(function (p) {
			var c = soz.l[p.t];
			if (!c || c === p.t) return;
			p.en = p.en || kur(p, c);
			d === 'en' ? degis(p.tr, p.en) : degis(p.en, p.tr);
		});
		if (liste.h && liste.h.en) liste.h.n.nodeValue = d === 'en' ? liste.h.en : liste.h.tr;
		d === 'en' ? g.setAttribute('lang', 'en') : g.removeAttribute('lang');
		acik = d;
		isaret(k, d);
	}
	function govde(k) { var m = k.closest('.message'); return m && m.querySelector('.message-body .bbWrapper'); }
	function isaret(k, d, not) {
		k.querySelectorAll('button').forEach(function (b) { var a = b.dataset.dil === d; b.classList.toggle('is-acik', a); b.setAttribute('aria-pressed', a); });
		k.querySelector('.tbdl-n').textContent = not || '';
	}
	function sor(k, n) {
		mesgul = 1;
		var bitti = 0, son = function (d) {
			if (bitti++) return;
			var s = d && d.durum;
			if (s === 'tamam') { mesgul = 0; soz = d; return goster(k, k.dataset.istek); }
			if ((s === 'bekle' || !s) && n < 40) return setTimeout(function () { sor(k, n + (s ? 1 : 15)); }, s ? 1200 : 3000);
			mesgul = 0; k.dataset.istek = 'tr';
			isaret(k, 'tr', k.dataset.oto ? '' : s === 'dolu' ? 'The translation limit is reached, please try later.' : s === 'hata' ? 'The translation is being prepared, please try again in a few minutes.' : 'The translation is not available right now.');
		};
		var r = XF.ajax('post', k.dataset.url, { id: k.dataset.id }, son, { skipDefault: true, skipError: true, global: false, timeout: 110000 });
		if (r && r.then) r.then(function () { setTimeout(son, 300); }, function () { son(); });
	}
	window.tbDil = function (k, d) {
		if (d === 'tr' || soz) return goster(k, d);
		isaret(k, 'en', 'Translating…');
		if (!mesgul) sor(k, 0);
	};
	window.tbDilBol = function (g) { return gez(g, []).map(function (p) { return p.t; }); };
	var k = document.getElementById('tbdl');
	k && k.dataset.istek === 'en' && tbDil(k, 'en');
})();
