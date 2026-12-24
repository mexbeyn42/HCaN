/* Vitrin: seçili sekmeyi hatırlar ve açık sekmeyi belirli aralıkla tazeler. Yalnız bu ayarlardan biri açıksa yüklenir. */
(function () {
	'use strict';
	// Forumun sekme betiği sayfadan biraz sonra hazır olur; o âna kadar yeniden denenir
	function sec(s, kalan) {
		if (s.classList.contains('is-active') || !kalan) return;
		s.click();
		setTimeout(function () { sec(s, kalan - 1); }, 150);
	}
	function kur() {
		var k = document.getElementById('tbv'); if (!k || k.dataset.kuruldu) return; k.dataset.kuruldu = '1';
		var anahtar = 'tbvSekme', sn = parseInt(k.dataset.yenile, 10) || 0;
		if (k.dataset.hatirla === '1') {
			try {
				var s = document.getElementById(localStorage.getItem(anahtar) || '-');
				if (s && k.contains(s)) sec(s, 25);
			} catch (e) {}
			k.addEventListener('click', function (e) {
				var t = e.target.closest('.tabs-tab');
				if (t) try { localStorage.setItem(anahtar, t.id); } catch (x) {}
			});
		}
		if (sn > 0) setInterval(function () {
			var p = k.querySelector('.tbv-p > .is-active');
			// Arka plandaki sekmede ve fare listenin üstündeyken tazelenmez
			if (document.hidden || !p || p.dataset.href || p.matches(':hover') || p.contains(document.activeElement)) return;
			XF.ajax('get', p.dataset.adres, {}, function (d) {
				if (d.html) XF.setupHtmlInsert(d.html, function (h) { p.replaceChildren(); XF.append ? XF.append(p, h) : p.append(h); XF.activate(p); return false; });
			}, { skipDefault: true, global: false });
		}, Math.max(30, sn) * 1000);
	}
	// Sekmelerin kendi betiği hazır olduktan sonra çalışır
	if (window.XF && XF.on) XF.on(document, 'xf:page-load-complete', kur);
	if (document.readyState === 'complete') setTimeout(kur, 0); else window.addEventListener('load', kur);
})();
