// Pars'ın main.css dosyasından yeni temada kullanılan kuralları ayırır (ince.css). Pars lisanslı olduğu için çıktı depoya konmaz, yalnız sunucuya gider.
// Kullanım: npm i purgecss; node suz.js <pars klasörü> <örnek sayfaların klasörü> <çıktı>
const { PurgeCSS } = require(process.env.PURGE || 'purgecss'), fs = require('fs'), c = require('crypto');
(async () => {
	const [, , P, H, C] = process.argv, asil = fs.readFileSync(P + '/assets/css/main.css');
	const r = await new PurgeCSS().purge({
		content: [H + '/*.html', P + '/assets/js/{main,footer,single}.js', P + '/{header,footer,single,404}.php', P + '/softinays/header/*.php', P + '/softinays/footer/*.php', P + '/softinays/tickers/*.php', P + '/softinays/single/*.php', P + '/softinays/widgets/pars-{hikaye-2,kategoriler-1,sidebar-post-modul-*,sosyal-medya-*,etiketler-2,sidebar-reklam-1}.php', P + '/__ust/*', __dirname + '/ek/*.{php,js}'],
		css: [{ raw: asil.toString() }], defaultExtractor: s => s.match(/[\w-]+/g) || [],
		safelist: { greedy: [/data-theme/, /is-active|active|open|show|visible/] },
	});
	const k = r[0].css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/;\}/g, '}');
	fs.writeFileSync(C, '/*' + c.createHash('md5').update(asil).digest('hex') + '*/' + k.replace(/url\((['"]?)\.\.\//g, 'url($1assets/'));
	console.log(asil.length, '->', fs.statSync(C).size);
})();
