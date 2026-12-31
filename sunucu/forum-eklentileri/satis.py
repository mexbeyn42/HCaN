"""Satılık/başka siteye kurulacak paketler. Canlı sürüme dokunmaz.
Kullanım: python3 satis.py <kaynak: Kalkan, Download, var/ olan klasör> <çıktı klasörü>
Önce: python3 hazirla.py (zip'siz) çalışmış olmalı. Siteye özel adres, numara, reklam ve sayaç kimlikleri çıkarılır."""
import glob, json, os, re, shutil, sys, zipfile
K = os.path.dirname(os.path.abspath(__file__)); KAY, C = sys.argv[1:3]; JS = K + '/js/'; V = KAY + '/var/'
shutil.rmtree(C, ignore_errors=True); G = C + '/g/'; os.makedirs(G)
ok = lambda y: open(y, encoding='utf-8').read()
def yz(y, s): os.makedirs(os.path.dirname(y), exist_ok=True); open(y, 'w', encoding='utf-8').write(s)
class D:
    """Bir dosyada kesin değişiklik: bulunamayan parça hatadır."""
    def __init__(s, y): s.y = G + y; s.t = ok(s.y)
    def __enter__(s): return s
    def __exit__(s, h, *_): h or yz(s.y, s.t)
    def d(s, a, b, n=1):
        if s.t.count(a) < 1 or (n and s.t.count(a) != n): raise SystemExit(f'{s.y}: {s.t.count(a)} kez: {a[:90]}')
        s.t = s.t.replace(a, b)
    def r(s, a, b, n=1):
        s.t, k = re.subn(a, lambda m: m.expand(b) if '\\g<' in b else b, s.t, flags=re.S)
        if k < 1 or (n and k != n): raise SystemExit(f'{s.y}: {k} kez: {a[:90]}')
    def ayar(s, ad, v): s.r(r'(option_id="%s"[^>]*>\s*<default_value>)(.*?)(?=</default_value>)' % ad, r'\g<1>' + v.replace('\\', '\\\\'))
YER = {}  # eklenti -> [(yerel, pakette)]
for a in sorted(set(os.listdir(K + '/TekBilgin')) - {'Satis'}): shutil.copytree(f'{K}/TekBilgin/{a}', G + a)
for a in ('Kalkan', 'Download'): shutil.copytree(f'{KAY}/{a}', G + a)
j = lambda a, *l: YER.setdefault(a, []).extend((y, 'js/tekbilgin/' + os.path.basename(y)) for y in l)
TUR, BNZ = '#e8890c', '#1f73b7'
ADR = "parse_url((string) \\XF::options()->boardUrl, PHP_URL_HOST)"
KOK = "rtrim((string) \\XF::options()->boardUrl, '/')"

# ---- Tema: şablonlar pakete girer
SAB = 'tb_tema.less tb_govde.less tb_giris.less tb_hesap.less tb_bas.html tb_kisisel.html tb_cihaz.html tb_tema_ek.html tb_tema_mod.html tb_alt.html tb_foto.html tb_uye.html'.split()
t = {s: ok(f'{K}/sablon/{s}') for s in SAB}
def de(s, a, b, n=1):
    if t[s].count(a) != n: raise SystemExit(f'{s}: {t[s].count(a)} kez: {a[:80]}')
    t[s] = t[s].replace(a, b)
RKL, RKP = '$xf.visitor.isMemberOf($xf.options.tbReklamGizli.forum)', '$xf.visitor.isMemberOf(split($xf.options.tbReklamsiz, \',\'))'
KIM = '{$xf.options.tbReklamKimlik}'
s = t['tb_bas.html']
s = re.sub(r'<meta name="google-adsense-account"[^\n]*\n', '<xf:if is="$xf.options.tbReklamKimlik"><meta name="google-adsense-account" content="' + KIM + '" /></xf:if>\n', s)
s = s.replace('<xf:if is="!' + RKL, '<xf:if is="$xf.options.tbReklamKimlik && !' + RKP).replace('ca-pub-7173821337229444', KIM)
s, n = re.subn(r'<xf:comment>Yandex ve Clarity.*?(?=<xf:if is="is_addon_active\(\'TekBilgin/Asistan)', '', s, flags=re.S); assert n == 1
s = re.sub(r'/indir/yazi/([a-z0-9-]+\.woff2)', r"{{ base_url('styles/tektema/yazi/\1') }}", s); t['tb_bas.html'] = s
YER['Tema'] = [(f, 'styles/tektema/yazi/' + os.path.basename(f)) for f in glob.glob(V + 'yazi/*')]
l = t['tb_kisisel.html'].split('\n'); b = next(i for i, x in enumerate(l) if 'X=h.id==="XF"' in x); s = '<script>' + '\n'.join(l[b:])
s = re.sub(r'"/forum/js/tekbilgin/(gun|kisisel)\.js\?v=\w+"', r'''"{{ base_url('js/tekbilgin/\1.js')|escape('js') }}"''', s)
# Ön yükleme: yalnız forumun kendi klasörü; hesap, giriş ve yönetim adresleri dışında
s, n = re.subn(r'\{href_matches:"/\*"\},\{not:\{href_matches:\[.*?\]\}\}', '''{href_matches:"{{ base_url('')|escape('js') }}*"},{not:{href_matches:["/*\\\\\\\\?(.+)","/*admin.php*","/*/log*","/*/attachments/*","/*/account/*","/*/data/*","/*/tb-*"]}}''', s); assert n == 1
t['tb_kisisel.html'] = s
s, n = re.subn(r'<a class="tba-o".*?</a>', '''<a class="tba-o" href="{{ link('index') }}"><xf:if is="property_variation('publicLogoUrl', 'default')"><img src="{{ base_url(property_variation('publicLogoUrl', 'default')) }}" height="44" alt="{$xf.options.boardTitle}" loading="lazy" /><xf:else />{$xf.options.boardTitle}</xf:if></a>''', t['tb_alt.html'], flags=re.S); assert n == 1
t['tb_alt.html'] = s.replace('aria-label="Tek Bilgin {$x.ad}"', 'aria-label="{$x.ad}"')
de('tb_tema.less', '/forum/js/tekbilgin/asistan.svg?v=3', "{{ base_url('js/tekbilgin/asistan.svg?v=3') }}")
s = t['tb_govde.less']; s, n = re.subn(r'\n\.p-nav \.p-nav-smallLogo a\{position:relative;display:block;width:82px.*?(?=\n\n\.p-nav \.p-nav-menuTrigger\{)', '\n.p-nav .p-nav-smallLogo img{display:block;width:auto;height:30px;max-width:150px}', s, flags=re.S); assert n == 1
s, n = re.subn(r'\.p-nav \.p-nav-smallLogo a\{width:74px;height:25px\}', '', s); assert n == 1; t['tb_govde.less'] = s
# Özel gün süsü logoya göre yerleşir; yazı çıkarken alıcının logosu gizlenir. XenForo'nun beyaz yazılı hazır logosu açık zeminde koyu çizilir
t['tb_govde.less'] += """
.p-nav .p-nav-smallLogo a{position:relative;display:block}
.p-nav .p-nav-smallLogo img[src*="xenforo-logo"],.tba-o img[src*="xenforo-logo"]{filter:brightness(0);opacity:.75}
html[data-variation="alternate"] .p-nav .p-nav-smallLogo img[src*="xenforo-logo"],html[data-variation="alternate"] .tba-o img[src*="xenforo-logo"]{filter:brightness(0) invert(1)}
"""
t['tb_giris.less'] += '\n.tbu-bos + .block{display:none}\n'
# İstatistik kutusu yan sütunda da durabilir (XenForo'nun hazır yeri orasıdır)
# Az konulu forumda 900px tahmini yer ayırmak sayfayı zıplatır; üye adlarının dokunma alanı 24px olur
t['tb_tema.less'], n = re.subn(r'content-visibility:\s*auto;\s*contain-intrinsic-size:\s*auto 900px', 'content-visibility:visible', t['tb_tema.less']); assert n == 1
t['tb_tema.less'] += '\n.tbon-u .username{display:block;padding:6px 0}.tbk-b > .username{padding:6px 0;margin:-2px 0}.structItem-minor .tbl-u .username,.structItem-cell--latest > a{display:inline-block;padding:6px 0;margin:-2px 0;min-height:28px}.message-attribution .tbi-l a{display:inline-flex;align-items:center;justify-content:center;min-width:28px !important;min-height:28px !important}.bbCodeBlock-title{color:@xf-textColor}\n'
t['tb_tema.less'] += '\n.p-body-sidebar .tbo-i{grid-template-columns:minmax(0,1fr);gap:8px}\n'
de('tb_uye.html', 'title="Tek Bilgin yıldızı" aria-label="Tek Bilgin yıldızı"', 'title="Yönetim yıldızı" aria-label="Yönetim yıldızı"')
s = t['tb_tema_ek.html'].replace('TekBilgin\\Kalkan\\Bolum', 'TekBilgin\\Tema\\Bolum'); t['tb_tema_ek.html'] = s
for s in SAB: t[s] = t[s].replace('tbReklamGizli', 'tbReklamsiz')
aj = json.load(open(G + 'Tema/addon.json'))
yz(G + 'Tema/_data/templates.xml', '<?xml version="1.0" encoding="utf-8"?>\n<templates>\n' + '\n'.join(f'  <template type="public" title="{s.removesuffix(".html")}" version_id="{aj["version_id"]}" version_string="{aj["version_string"]}"><![CDATA[{t[s].replace("]]>", "]]]]><![CDATA[>")}]]></template>' for s in SAB) + '\n</templates>\n')
with D('Tema/_data/template_modifications.xml') as d:
    d.d('!' + RKL, "$xf.options.tbReklamKimlik && $xf.options.tbRkListe && !" + RKP, 0); d.t = d.t.replace(RKL, RKP)
    d.t = d.t.replace('ca-pub-7173821337229444', KIM).replace('data-ad-slot="1851241787"', 'data-ad-slot="{$xf.options.tbRkListe}"')
    d.r(r'  <modification [^>]*modification_key="tb_uygulama".*?</modification>\n', ''); d.r(r'  <modification [^>]*modification_key="tb_logo".*?</modification>\n', '')
    d.d('| Tek Bilgin<xf:else /><xf:title formatter="%s | Tek Bilgin" fallback="Tek Bilgin Forum: Android, Samsung Root, ROM ve TWRP"', '| {$xf.options.boardTitle}<xf:else /><xf:title formatter="%s | %s" fallback="{$xf.options.boardTitle}"')
    d.d('indirme bilgileri Tek Bilgin Forum’da.', 'indirme bilgileri.')
    d.r(r"tb_seo_ana\(\[.*?\]\)", 'tb_seo_ana([])'); d.t = d.t.replace('TekBilgin\\Kalkan\\Bolum', 'TekBilgin\\Tema\\Bolum')
    d.d("k{{ in_array($node.node_id, [1,10,26,29,33,68,14,79,18,5,40,23,94,105]) ? $node.node_id : 0 }}", 'k{{ tb_kat_simge($node.node_id) }}')
with D('Tema/_data/template_modifications.xml') as d:  # üye unvanı başlık etiketi olmasın (erişilebilirlik)
    d.d('</template_modifications>', '''  <modification type="public" template="message_macros" modification_key="tb_unvan_etiket" description="[Tek Tema]" execution_order="10" enabled="1" action="str_replace">
    <find><![CDATA[tag="h5" class="message-userTitle"]]></find>
    <replace><![CDATA[tag="div" class="message-userTitle"]]></replace>
  </modification>
</template_modifications>''')
yz(G + 'Tema/Bolum.php', ok(KAY + '/Kalkan/Bolum.php').replace('namespace TekBilgin\\Kalkan;', 'namespace TekBilgin\\Tema;').replace("apcu_fetch('tbk:okuma2', $var)", "Bolum::al('okuma', $var)").replace("apcu_store('tbk:okuma2', $say, 3600)", "Bolum::koy('okuma', $say, 3600)").replace("apcu_fetch('tbk:cevrimici', $var)", "Bolum::al('cevrimici', $var)").replace("apcu_store('tbk:cevrimici', $n, 60)", "Bolum::koy('cevrimici', $n, 60)").rstrip().rstrip('}') + '''
	/** APCu yoksa her sayfada bir kez sayılır; çalışır, yalnız biraz yavaş olur */
	public static function al(string $ad, &$var)
	{
		$var = false;
		return function_exists('apcu_enabled') && apcu_enabled() ? apcu_fetch('tbt:' . md5(__DIR__) . $ad, $var) : false;
	}

	public static function koy(string $ad, $deger, int $sn): void
	{
		if (function_exists('apcu_enabled') && apcu_enabled())
		{
			apcu_store('tbt:' . md5(__DIR__) . $ad, $deger, $sn);
		}
	}
}
''')
with D('Tema/Listener.php') as d:
    d.d("		$templater->addFunction('tb_sira',", '''		// Kategori simgesi: "12=5" yazılanlar kendi simgesini, ötekiler sırayla birini alır
		$templater->addFunction('tb_kat_simge', function ($t, &$escape, $no)
		{
			$l = [1, 10, 26, 29, 33, 68, 14, 79, 18, 5, 40, 23];
			$x = preg_match('~(?:^|[\\\\s,])' . (int) $no . '\\\\s*=\\\\s*(\\\\d+)~', (string) (\\XF::options()->tbKatSimgeler ?? ''), $m) ? (int) $m[1] : (int) $no;
			return $l[max(0, $x - 1) % 12];
		});
		$templater->addFunction('tb_sira',''')
    d.t = d.t.replace('\\\\', '\\')
with D('Tema/Seo.php') as d:
    d.d("'name' => 'Tek Bilgin'", "'name' => $o->boardTitle"); d.r(r"\n\s*'logo' => \['@type'.*?\],", "\n\t\t\t\t'logo' => \\XF::app()->style()->getPropertyVariation('publicLogoUrl', 'default') ? ['@type' => 'ImageObject', 'url' => \\XF::canonicalizeUrl(\\XF::app()->style()->getPropertyVariation('publicLogoUrl', 'default'))] : null,".replace('\\', '\\'))
    d.t = d.t.replace('/forum/', '/'); d.d('#pars-organization', '#organization', 0)
with D('Tema/Reklam.php') as d:
    d.d("$o->tekDlReklamMusteri ?? 'ca-pub-7173821337229444'", '$o->tbReklamKimlik'); d.d("$o->tbRkBirim ?? '6911996771'", '$o->tbRkBirim')
    d.d("!($o->tbRk ?? true)", "!($o->tbRk ?? true) || !($o->tbReklamKimlik ?? '') || !($o->tbRkBirim ?? '')"); d.d("$o->tbReklamGizli['forum'] ?? []", "explode(',', (string) ($o->tbReklamsiz ?? ''))")
with D('Tema/_data/options.xml') as d:
    d.ayar('tbPaylasResim', ''); d.ayar('tbRkBirim', ''); d.ayar('tbAltBaslik', ''); d.ayar('tbAltYazi', 'Bu yazıyı Seçenekler, Tek Tema bölümünden değiştirin.'); d.ayar('tbAltSosyal', '')
    d.ayar('tbAltSon', '© {yil} · Bütün hakları saklıdır.'); d.ayar('tbAltListe', '# Forum\nRSS | {rss}\nYardım | {yardim}\nİletişim | {iletisim}\n# Kurallar\nForum kuralları | {kurallar}\nGizlilik | {gizlilik}\nÇerezler | {cerezler}')
    ek = [('tbReklamKimlik', 'AdSense yayıncı numarası', 'ca-pub- ile başlayan numaranız. Boşsa temada hiç reklam kodu çıkmaz.'), ('tbRkListe', 'Konu listesindeki reklam birimi', 'Akış içi (in-feed) birim numarası. Boşsa listede reklam çıkmaz.'), ('tbReklamsiz', 'Reklam görmeyecek gruplar', 'Grup numaraları, virgülle. Örnek: 5'), ('tbKatSimgeler', 'Kategori simgeleri', 'Kategori numarası=simge (1-12). Örnek: 4=2, 9=7. Boşsa sırayla verilir.')]
    r = re.search(r'<relation [^>]*/>', d.t).group(0)
    d.d('</options>', ''.join(f'  <option option_id="{i}" edit_format="textbox" data_type="string" advanced="0">\n    <default_value></default_value>\n    {re.sub(chr(100)+"isplay_order=\"[0-9]+\"", f"display_order=\"{900 + n}\"", r)}\n  </option>\n' for n, (i, *_) in enumerate(ek)) + '</options>')
with D('Tema/_data/phrases.xml') as d: d.d('</phrases>', ''.join(f'  <phrase title="option.{i}" version_id="1"><![CDATA[{a}]]></phrase>\n  <phrase title="option_explain.{i}" version_id="1"><![CDATA[{b}]]></phrase>\n' for i, a, b in ek) + '</phrases>')
ESK, YNI = 'Tek Bilgin temasının çalışan kodu: hız, cihaz simgeleri, reklam yerleri, arama motoru verileri. Görünüm şablonları, renkler ve ölçüler temanın kendisindedir (Görünüm ve diller, Temalar, Tek Bilgin).', 'Hızlı ve sade forum teması: koyu ve AMOLED mod, kişiselleştirme, cihaz simgeleri, reklam yerleri, arama motoru verileri. Renkler ve ölçüler Tema özellikleri sayfasındadır.'
for f in ('phrases', 'style_property_groups'):
    with D(f'Tema/_data/{f}.xml') as d: d.d(ESK, YNI, 0)
s = ok(G + 'Tema/addon.json'); assert ESK in s; yz(G + 'Tema/addon.json', s.replace(ESK, YNI))
with D('Tema/_data/templates.xml') as d: d.t = d.t.replace('// Tek Bilgin teması', '// Tek Tema').replace('Tema özellikleri > Tek Bilgin sayfasında', 'Tema özellikleri > Tek Tema sayfasında')
with D('Tema/Baglanti.php') as d: d.d(r"!preg_match('~(^|\.)tkbilgin\.com$~i', $d[1])", f"strcasecmp($d[1], (string) {ADR})")
with D('Tema/_data/style_properties.xml') as d: d.d('Tek Bilgin’e hoş geldiniz', 'Hoş geldiniz')
j('Tema', K + '/../forum-gorunum/kategori.svg', JS + 'uye.svg', JS + 'robot.svg', V + 'js/asistan.svg', V + 'js/kisisel.js', V + 'js/gun.js', JS + 'rozet.svg')
YER['Tema'] = [(y, p.replace('kategori.svg', 'bolum.svg')) for y, p in YER['Tema']] + [(K + '/veri/ulke4.bin', 'src/addons/TekBilgin/Tema/ulke4.bin')] + [(f, 'js/tekbilgin/cihaz/' + os.path.basename(f)) for f in glob.glob(JS + 'cihaz/*')]
if os.path.exists(V + 'google.ico'): YER['Tema'].append((V + 'google.ico', 'styles/google.ico'))

# ---- Başka eklentinin rengine ve ayarına bağlı yerler
for a in ('Benzer', 'Vitrin', 'Dil'):
    with D(f'{a}/_data/templates.xml') as d: d.t = d.t.replace('@xf-tbTuruncu', TUR).replace('@xf-tbBenzerRenk', BNZ)
with D('Onek/_data/templates.xml') as d: d.d("property('tbOynat')", "property('tbOynat') !== '0'")
with D('Download/_data/options.xml') as d: d.ayar('tekDlReklam', '0'); d.ayar('tekDlReklamMusteri', ''); d.ayar('tekDlReklamYer', '')
for f in ('templates.xml', 'template_modifications.xml', 'tek_dl.html'):
    y = G + 'Download/_data/' + f; s = ok(y); yz(y, s.replace(RKL, '$xf.visitor.is_admin'))
if os.path.exists(G + 'Download/_data/tek_dl.html'): os.remove(G + 'Download/_data/tek_dl.html')
j('Download', V + 'js/tek-yukle.js', V + 'js/tek-serit.js'); YER['Download'].append((V + 'ikon.svg', 'styles/tekdownload/ikon.svg'))
j('Kutu', JS + 'kutu.svg', JS + 'tek-kutu.js'); j('Dil', JS + 'tek-dil.js'); j('Vitrin', JS + 'tek-vitrin.js'); j('Onek', JS + 'onek.svg'); j('Rozet', JS + 'rozet.svg'); j('Destek', JS + 'onek.svg')
with D('Baglanti/_data/phrases.xml') as d: d.d('tkbilgin.com zaten doğrudan açılır.', 'Kendi siteniz zaten doğrudan açılır.'); d.d('Kapalıyken tkbilgin.com bağlantıları', 'Kapalıyken kendi sitenizin bağlantıları')
with D('Asistan/Cevap.php') as d:
    d.d("forumu Tek Bilgin'in yapay", "forumu \" . \\XF::options()->boardTitle . \" sitesinin yapay"); d.r(r"(\t\t\$l = \[\];\n\t\ttry\n\t\t\{\n\t\t\t\$r = \\XF::app\(\)->http\(\)->client\(\)->get\()'https://www\.tkbilgin\.com/wp-json/wp/v2/posts'", "\t\t$l = [];\n\t\t$blog = rtrim(trim((string) (\\XF::options()->tbAsBlog ?? '')), '/');\n\t\tif ($blog === '')\n\t\t{\n\t\t\treturn $l;\n\t\t}\n\t\ttry\n\t\t{\n\t\t\t$r = \\XF::app()->http()->client()->get($blog . '/wp-json/wp/v2/posts'")
def yeni(a, i, ad, ac):
    with D(f'{a}/_data/options.xml') as d:
        r = re.search(r'<relation [^>]*/>', d.t).group(0); d.d('</options>', f'  <option option_id="{i}" edit_format="textbox" data_type="string" advanced="0">\n    <default_value></default_value>\n    {r}\n  </option>\n</options>')
    with D(f'{a}/_data/phrases.xml') as d: d.d('</phrases>', f'  <phrase title="option.{i}" version_id="1"><![CDATA[{ad}]]></phrase>\n  <phrase title="option_explain.{i}" version_id="1"><![CDATA[{ac}]]></phrase>\n</phrases>')
yeni('Asistan', 'tbAsBlog', 'WordPress blogunuzun adresi', 'İsteğe bağlı. Yazılırsa asistan cevap verirken bloğunuzdaki yazılara da bakar. Örnek: https://www.siteniz.com')
yeni('Dil', 'tbDlAnahtar', 'Gemini anahtarı', 'Google AI Studio sayfasından alınır. Tek Konu Botu kuruluysa boş bırakılabilir, onun anahtarı kullanılır.')
with D('Asistan/_data/options.xml') as d: d.ayar('tbAsAd', 'Asistan'); d.ayar('tbAsHaric', ''); d.ayar('tbAsAcik', '0')
with D('Bot/_data/options.xml') as d: d.ayar('tbKbYazar', ''); d.ayar('tbKbHaric', ''); d.ayar('tbKbPaylas', '0')
with D('Tarih/_data/options.xml') as d: d.ayar('tbTrBolum', '1'); d.ayar('tbTrYazar', ''); d.ayar('tbTrAcik', '0')
with D('Destek/_data/options.xml') as d: d.ayar('tbDsBolum', ''); d.ayar('tbDsAsistan', '0')
with D('Bot/Oku.php') as d: d.d("'Mozilla/5.0 (compatible; TekBilginBot/1.0; +https://www.tkbilgin.com/forum/)'", "'Mozilla/5.0 (compatible; ForumBot/1.0; +' . \\XF::options()->boardUrl . ')'")
with D('Urun/Oku.php') as d: d.d("'Mozilla/5.0 (compatible; TekBilginBot/1.0; +https://www.tkbilgin.com/)'", "'Mozilla/5.0 (compatible; ForumBot/1.0; +' . \\XF::options()->boardUrl . ')'")
with D('Bot/Ara.php') as d: d.d('tkbilgin\\.com|', ''); d.d("$ev === '' ||", "$ev === '' || $ev === strtolower((string) " + ADR + ') ||')
for f in ('Bot/Gorsel.php', 'Bot/Ekran.php'):
    with D(f) as d: d.t = d.t.replace("'www.tkbilgin.com'", '(string) ' + ADR).replace("'Tek Bilgin'", 'mb_substr((string) \\XF::options()->boardTitle, 0, 18)')
with D('Bot/Medya.php') as d:
    d.t = d.t.replace('Tek Bilgin için', 'bu forum için').replace("'Tek Bilgin - '", "\\XF::options()->boardTitle . ' - '").replace('"tkbilgin-', '"').replace("'tkbilgin-", "'")
with D('Bot/Dosya.php') as d: d.t = d.t.replace("'TekBilginBot'", "'ForumBot'")
with D('Backlink/Denet.php') as d: d.d('+https://www.tkbilgin.com/', 'site-denetimi')
with D('Backlink/Liste.php') as d:
    d.d("self::F . 'konu/twrp-recovery-nasil-kurulur-en-iyi-kurulum-ve-kullanim-kilavuzu-tum-cihazlar.85/'", "self::F"); d.d("self::F . 'konular/android-nasil-yapilir.28/'", 'self::F')
    d.d("'https://www.tkbilgin.com/forum/'", "'{forum}'"); d.d("protected const B = 'https://www.tkbilgin.com/'", "protected const B = '{site}'")
    d.t = d.t.replace('https://www.tkbilgin.com/forum/sitemap.xml', '{forum}sitemap.xml').replace('https://www.tkbilgin.com/forum/', '{forum}').replace('https://www.tkbilgin.com/', '{site}').replace('Tek Bilgin', '{ad}').replace('tkbilgin.com', '{alan}').replace("2016'dan beri ", '')
    d.d("foreach (self::hepsi() AS [$ad,", "$f = " + KOK + " . '/';\n\t\t$h = " + ADR + ";\n\t\t$cevir = ['{forum}' => $f, '{site}' => parse_url($f, PHP_URL_SCHEME) . '://' . $h . '/', '{alan}' => $h, '{ad}' => \\XF::options()->boardTitle];\n\t\tforeach (array_map(fn($x) => array_map(fn($y) => is_string($y) ? strtr($y, $cevir) : $y, $x), self::hepsi()) AS [$ad,")

# ---- Kalkan: motoru paketin içinde; sunucu paneli ayrı eklenti
os.remove(G + 'Kalkan/Sunucu.php'); os.remove(G + 'Kalkan/Yedek.php'); os.remove(G + 'Kalkan/Bolum.php'); os.remove(G + 'Kalkan/Admin/Controller/Reklam.php')
KT = ok(G + 'Kalkan/_data/templates.xml')
for ad in ('tb_kalkan_sunucu', 'tb_reklam_gorunurluk'):
    KT2, n = re.subn(r'  <template [^>]*title="%s".*?</template>\n' % ad, '', KT, flags=re.S); assert n <= 1; globals()['KT_' + ad] = re.search(r'title="%s"[^>]*><!\[CDATA\[(.*?)\]\]></template>' % ad, KT, re.S); KT = KT2
KT = re.sub(r'\n\t\t\t<tr><td class="sayi"><label[^\n]*id="tbk_bilgin"[^\n]*', '', KT).replace('forum, blog ve Bilgin için', 'bütün site için')
yz(G + 'Kalkan/_data/templates.xml', KT); assert 'Bilgin\'' not in KT
with D('Kalkan/Admin/Controller/Kalkan.php') as d: d.d("'kayit_ulke' => 'bool', 'bilgin' => 'bool',", "'kayit_ulke' => 'bool',"); d.r(r"\n\t*'bilgin' => \(int\) \$g\['bilgin'\],", ''); d.d('Kurallar bilgin-kalkan/ayar.json dosyasına yazılır.', 'Kurallar motor/ayar.json dosyasına yazılır.')
with D('Kalkan/_data/template_modifications.xml') as d:
    for k in ('tb_kalkan_sunucu', 'tb_yonetim_kaldir'): d.r(r'  <modification [^>]*modification_key="%s".*?</modification>\n' % k, '')
    d.d('Ben insanım kutusu (Tek Bilgin)', 'Ben insanım kutusu')
with D('Kalkan/_data/admin_navigation.xml') as d: d.r(r'  <admin_navigation_entry navigation_id="tbReklam"[^\n]*\n', '')
with D('Kalkan/_data/routes.xml') as d: d.r(r'  <route [^\n]*tb-reklam[^\n]*\n', '')
with D('Kalkan/_data/phrases.xml') as d: d.r(r'  <phrase [^\n]*tbReklam[^\n]*\n', '', 0)
with D('Kalkan/_data/code_event_listeners.xml') as d: d.r(r'  <listener [^\n]*Yedek[^\n]*\n', '')
os.remove(G + 'Kalkan/_data/options.xml')
for f in ('geo.php', 'ulkeler.json'): os.makedirs(G + 'Kalkan/motor', exist_ok=True); shutil.copy(f'{K}/../kalkan/{f}', G + 'Kalkan/motor/' + f)
s = ok(K + '/../kalkan/kalkan.php'); s, n = re.subn(r"if \( is_file\( __DIR__ \. '/olcer\.php' \) \) \{.*?\n\}\n", '', s, count=1, flags=re.S); assert n == 1
s, n = re.subn(r"\t/\*\* Bilgin'in sunucusu çağırır.*?(?=\n\t/\*\*[^\n]*\n\tstatic function yasaklar|\n\t// ----|\n\tstatic function yasaklar)", '', s, count=1, flags=re.S); assert n == 1
s = re.sub(r"\n\t\t'bilgin' *=>[^\n]*", '', s).replace("0 === stripos( (string) ( $_SERVER['HTTP_HOST'] ?? '' ), 'bilgin.' ) || ", '').replace('<small>Tek Bilgin Kalkan</small>', '<small>Tek Kalkan</small>').replace("^/+forum/.*\\blogin/login\\b|^/+forum/+install/", "\\blogin/login\\b|^/+(?:[^/]+/)?install/").replace('^/forum/(job|api|oembed)', '^/(?:[^/]+/)?(job|api|oembed)')
s = s.replace(" . ' | Tek Bilgin</title>", " . '</title>").replace('Tek Bilgin Kalkan', 'Tek Kalkan').replace(" && 0 === strpos( $yol, '/forum/' )", ''); yz(G + 'Kalkan/motor/kalkan.php', s); yz(G + 'Kalkan/motor/.htaccess', 'Require all denied\n'); yz(G + 'Kalkan/motor/geo/.htaccess', 'Require all denied\n')
j('Kalkan', V + 'js/tek-insan.js')

# ---- Panel
os.makedirs(G + 'Panel', exist_ok=True); shutil.copytree(K + '/satis/Panel', G + 'Panel', dirs_exist_ok=True)
s = ok(KAY + '/Kalkan/Sunucu.php')
def ps(a, b, n=1):
    global s
    if s.count(a) != n: raise SystemExit(f'Panel: {s.count(a)} kez: {a[:80]}')
    s = s.replace(a, b)
ps('namespace TekBilgin\\Kalkan;', 'namespace TekBilgin\\Panel;'); ps(' Verileri bilgin-kalkan/olcer.php toplar.', ' Verileri Olcer sınıfı toplar.')
ps("['forum' => 'Forum', 'wp' => 'Blog', 'bilgin' => 'Bilgin']", "['forum' => 'Forum']")
ps(" || !class_exists('TB_Olcer', false)", ''); ps("\t\ttry\n\t\t{\n\t\t\t// Sonuç", "\t\tif (!Olcer::var())\n\t\t{\n\t\t\treturn '<div class=\"blockMessage blockMessage--warning\">Tek Sunucu Paneli için sunucuda PHP APCu eklentisi açık olmalı. Hosting panelinizde PHP eklentileri bölümünden açabilirsiniz.</div>';\n\t\t}\n\t\ttry\n\t\t{\n\t\t\t// Sonuç")
s = s.replace("'tbk:sunucu6'", "'tbp:veri' . md5(__DIR__)"); ps('\\TB_Olcer::canli()', 'Olcer::canli()')
s, n = re.subn(r"'adres' => [^\n]*", "'adres' => \\\\XF::app()->router('admin')->buildLink('tb-panel/canli', null, ['_xfResponseType' => 'json', '_xfToken' => \\\\XF::app()['csrf.token']]),", s); assert n == 1
ps("'js/tekbilgin/sunucu.'", "'js/tekbilgin/panel.'"); ps('admin:tb_kalkan_sunucu', 'admin:tb_panel_sunucu')
s, n = re.subn(r"\t\tif \(apcu_add\('tbk:olcbos'.*?\$sinir = [^\n]*\n", "\t\tOlcer::bosalt();\n\t\t$o = Olcer::oku('olcum');\n\t\t$boyut = ['forum' => Olcer::oku('boyut')];\n\t\t$sinir = [];\n", s, flags=re.S); assert n == 1
ps("foreach ($v[$ad] ?? [] AS $k => $n)", 'foreach ($v AS $k => $n)')
s, n = re.subn(r"\n\t\t\t\t\$satir\('(?:Bütün istekler|Gönderilen veri)'[^\n]*", '', s); assert n == 2
s = s.replace('TBK_YOL', '\\XF::getRootDirectory()'); ps("'posta, kayıt ve yedekler ' . self::boy($boyut['diger']['disk'] ?? 0)", "'forum klasörü ve veritabanı'")
a = s.index('\t\t// ---- Tekil ziyaretçiler'); b = s.index("\t\treturn [\n\t\t\t'dosya'")
s = s[:a] + '''		// ---- Tekil ziyaretçiler
		$gunler = $ziyaret = $z3 = [];
		$dil = \\XF::language();
		foreach (['Bugün', 'Dün', 'Önceki gün'] AS $i => $ad)
		{
			$g = (new \\DateTime('now', $dil->getTimeZone()))->modify("-$i day");
			$v = $o['z'][$g->format('Ymd')] ?? null;
			$z3[$i] = $v ? $v + ['insan' => 0, 'bot' => 0, 'uye' => 0, 'sayfa' => 0] : null;
			$gunler[$i] = [
				'ad' => $ad, 'kisa' => $ad, 'insan' => $z3[$i] ? self::s($z3[$i]['insan']) : '–',
				'alt' => $dil->date($g->getTimestamp(), 'j F') . ($i ? '' : ', şu ana kadar'),
				'serit' => $z3[$i] ? ['q1' => $z3[$i]['insan'], 'q3' => $z3[$i]['bot']] : [],
			];
		}
		if (array_filter($z3))
		{
			foreach ([['Gerçek ziyaretçi', 'kisi', 'insan', 'q1'], ['Giriş yapan üye', 'hesap', 'uye', 'q4'], ['Bilinen bot', 'bot', 'bot', 'q3'], ['Açılan sayfa (botsuz)', 'sayfa', 'sayfa', 'q5']] AS [$ad, $ikon, $k, $q])
			{
				$ziyaret[] = ['ad' => $ad, 'ikon' => $ikon, 'ic' => false, 'q' => $q, 'd' => array_map(fn($v) => $v ? self::s($v[$k]) : '–', $z3)];
			}
		}
		else
		{
			$gunler = [];
		}

''' + s[b:]
s = s.replace("new \\DateTimeZone('Europe/Istanbul')", '\\XF::language()->getTimeZone()'); kal = [x for x in s.split(chr(10)) if 'TB_' in x or 'ilgin' in x.replace('TekBilgin', '').replace('tekbilgin', '')]; assert not kal, kal
yz(G + 'Panel/Sunucu.php', s)
P = KT_tb_kalkan_sunucu.group(1)
for a, b in (('<span class="is-wp"><i></i>Blog</span><span class="is-bilgin"><i></i>Bilgin</span>', ''), ('Forum, Blog ve Bilgin <small>', 'Forumun kaynak kullanımı <small>'), (' .is-wp { --r: var(--w); } .is-bilgin { --r: var(--b); }', ''), ('js/tekbilgin/sunucu.svg', 'js/tekbilgin/panel.svg'), ('@media (max-width: 480px) { .tbs-izgara {', '.tbs-hizlar { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n@media (max-width: 480px) { .tbs-izgara {'), ('colspan="4"', 'colspan="2"'), ('hem foruma hem bloga giren toplamda birdir. "Bot olabilir": sayfayı açıp resim ve stillerini hiç istemeyen ya da sunucu ağından gelen. ', 'IP adresleri saklanmaz. ')):
    assert a in P, a; P = P.replace(a, b)
P = re.sub(r'\t\t\t\t\t<tr class="tbs-grup"><th colspan="2"><xf:macro id="ikon" arg-ad="islemci" />İşlemci payı</th></tr>\n.*?</xf:foreach></tr>\n\t\t\t\t\t</xf:foreach>\n', '', P, count=1, flags=re.S)
SU = 'version_id="1000070" version_string="1.0.0"'
xm = lambda ad, l: yz(f'{G}Panel/_data/{ad}.xml', f'<?xml version="1.0" encoding="utf-8"?>\n<{ad}>\n' + '\n'.join(l) + f'\n</{ad}>\n')
cd = lambda s: '<![CDATA[' + s.replace(']]>', ']]]]><![CDATA[>') + ']]>'
CB = '<xf:callback class="TekBilgin\\Panel\\Sunucu" method="renderBolum"></xf:callback>'
xm('templates', [f'  <template type="admin" title="tb_panel_sunucu" {SU}>{cd(P)}</template>', f'  <template type="admin" title="tb_panel_index" {SU}>{cd("<xf:title>Sunucu paneli</xf:title>" + chr(10) + CB)}</template>'])
xm('template_modifications', [f'  <modification type="admin" template="index" modification_key="tb_panel_sunucu" description="Yönetim ana sayfasının başına sunucu panelini koyar" execution_order="10" enabled="1" action="preg_replace">\n    <find>{cd("#(<xf:if is=" + chr(34) + chr(92) + "$stats is not empty" + chr(34) + ">.*?</xf:if>)(.*)$#s")}</find>\n    <replace>{cd("<xf:if is=" + chr(34) + "$xf.options.tbPnAna" + chr(34) + ">" + CB + "</xf:if>$1$2")}</replace>\n  </modification>'])
xm('admin_navigation', ['  <admin_navigation_entry navigation_id="tbPanel" parent_navigation_id="tools" display_order="5" link="tb-panel" icon="fa-server" admin_permission_id="viewLogs" debug_only="0" development_only="0" hide_no_children="0"/>'])
xm('routes', ['  <route route_type="admin" route_prefix="tb-panel" controller="TekBilgin\\Panel:Panel" context="tbPanel"/>'])
xm('code_event_listeners', ['  <listener event_id="app_setup" execute_order="1" callback_class="TekBilgin\\Panel\\Olcer" callback_method="basla" active="1" description="Ölçümü başlatır"/>'])
xm('cron', ['  <entry entry_id="tbPanelBoyut" cron_class="TekBilgin\\Panel\\Cron\\Boyut" cron_method="calis" active="1">' + cd('{"day_type":"dom","dom":[-1],"hours":[-1],"minutes":[24]}') + '</entry>'])
xm('option_groups', ['  <group group_id="tbPanel" icon="fa-server" display_order="5010" debug_only="0"/>'])
xm('options', ['  <option option_id="tbPnAna" edit_format="onoff" data_type="boolean" advanced="0">\n    <default_value>1</default_value>\n    <relation group_id="tbPanel" display_order="10"/>\n  </option>'])
xm('phrases', [f'  <phrase title="{k}" {SU}>{cd(v)}</phrase>' for k, v in {'admin_navigation.tbPanel': 'Sunucu paneli', 'cron_entry.tbPanelBoyut': 'Tek Sunucu Paneli: klasör ve veritabanı boyutu', 'option_group.tbPanel': 'Tek Sunucu Paneli', 'option_group_description.tbPanel': 'Yönetim panelindeki canlı sunucu durumu.', 'option.tbPnAna': 'Yönetim ana sayfasında göster', 'option_explain.tbPnAna': 'Kapalıyken yalnız Araçlar, Sunucu paneli sayfasında açılır.'}.items()])
x = json.load(open(G + 'Kalkan/addon.json')); x |= dict(title='Tek Kalkan', description='Zararlı botları, sahte ziyaretçiyi ve şifre denemelerini forum açılmadan durdurur. Ülke ve bot kuralları, "Ben insanım" kutusu, yönetim panelinde canlı durum.'); json.dump(x, open(G + 'Kalkan/addon.json', 'w'), ensure_ascii=False, indent=4)
z = json.load(open(G + 'Kutu/addon.json')); z |= dict(title='Tek Sunucu Paneli', description='Yönetim panelinde canlı sunucu durumu: yanıt süresi, işlemci, bellek, disk, yavaş sayfalar, tekil ziyaretçi, PHP ve veritabanı raporu.', version_id=1000070, version_string='1.0.0'); json.dump(z, open(G + 'Panel/addon.json', 'w'), ensure_ascii=False, indent=4)
s = ok(K + '/../kalkan/forum-eklentisi/js/tekbilgin/sunucu.js'); s2 = s.replace('A = ["forum", "wp", "bilgin"], AD = { forum: "Forum", wp: "Blog", bilgin: "Bilgin" }', 'A = ["forum"], AD = { forum: "Forum" }').replace(', wp: "var(--w)", bilgin: "var(--b)"', '').replace('  // Bir dakikalık satır: [dakika, forum n w c y, blog n w c y, bilgin n w c y]', '  // Bir dakikalık satır: [dakika, istek, süre, işlemci, yavaş]').replace(', timeZone: "Europe/Istanbul"', '').replace('{ timeZone: "Europe/Istanbul" }', '{}'); assert 'bilgin' not in s2 and 'Istanbul' not in s2
yz(C + '/panel.js', s2); YER['Panel'] = [(C + '/panel.js', 'js/tekbilgin/panel.js'), (K + '/../kalkan/forum-eklentisi/js/tekbilgin/sunucu.svg', 'js/tekbilgin/panel.svg')]
if os.path.exists(K + '/satis/panel.png'): shutil.copy(K + '/satis/panel.png', G + 'Panel/simge.png')

# ---- Gereksinimler: birlikte çalışanlar
GER = {'Asistan': ['Bot', 'Destek', 'Onek'], 'Tarih': ['Bot'], 'Destek': ['Onek']}
ajo = {a: json.load(open(f'{G}{a}/addon.json')) for a in os.listdir(G)}
for a, l in GER.items():
    for b in l: ajo[a]['require']['TekBilgin/' + b] = [ajo[b]['version_id'], f"{ajo[b]['title']} {ajo[b]['version_string']}+"]
for a, x in ajo.items():
    if a in ('Panel', 'Kalkan'): x['require']['php-ext/apcu'] = ['*', 'PHP APCu eklentisi']
    x['icon'] = 'simge.png'; json.dump(x, open(f'{G}{a}/addon.json', 'w'), ensure_ascii=False, indent=4)

# ---- Lisans kilidi: Kalkan, Download, Panel (yalnız satış paketinde; canlıya dokunulmaz)
_ltpl = ok(K + '/lisans/sablon.php')
LACIK = '7fa293272301f7d0474c53c3d9141881bc14c12753efd5161bb6e998dc2b6bbf'
def lisans_yaz(a):
    yz(G + f'{a}/Lisans.php', _ltpl.replace('__NS__', a).replace('__URUN__', a).replace('__AYAR__', 'tbLisans' + a).replace('__CID__', 'TekBilgin/' + a).replace('__ACIK__', LACIK))
def gard(path, imza, ret=''):
    y = G + path; t = ok(y); ns = path.split('/')[0]
    g = f"\n\t\tif (!\\TekBilgin\\{ns}\\Lisans::acik()) {{ return{ret}; }}"
    t2, n = re.subn(re.escape(imza) + r'(\s*\n\s*\{)', lambda m: imza + m.group(1) + g, t, count=1)
    if n != 1: raise SystemExit('gard bulunamadi: ' + path + ' :: ' + imza)
    yz(y, t2)
for a in ('Download', 'Kalkan', 'Panel'): lisans_yaz(a)
gard('Download/Listener.php', 'public static function sablon(\\XF\\Container $container, Templater &$templater)')
gard('Download/Cron/Saatlik.php', 'public static function calis()')
yeni('Download', 'tbLisansDownload', 'Lisans anahtarı', 'Satın alırken aldığınız, alan adınıza özel anahtarı buraya girin. Boşsa dosya kartları çalışmaz.')
for act in ('actionIndex', 'actionAyar', 'actionKaydet', 'actionAdres'):
    gard('Kalkan/Admin/Controller/Kalkan.php', 'public function ' + act + '()', " $this->error('Tek Kalkan için lisans anahtarı girilmemiş ya da geçersiz. Seçenekler, Tek Kalkan bölümünden anahtarınızı girin.')")
gard('Kalkan/Captcha/Insan.php', 'public function renderInternal(Templater $templater)', " ''")
gard('Kalkan/Captcha/Insan.php', 'public function isValid()', ' true')
gard('Kalkan/Sikistir.php', 'public static function tamamla(\\XF\\App $app, \\XF\\Http\\Response &$response): void')
yz(G + 'Kalkan/_data/options.xml', '<?xml version="1.0" encoding="utf-8"?>\n<options>\n  <option option_id="tbLisansKalkan" edit_format="textbox" data_type="string" advanced="0">\n    <default_value></default_value>\n    <relation group_id="tbKalkan" display_order="10"/>\n  </option>\n</options>\n')
yz(G + 'Kalkan/_data/option_groups.xml', '<?xml version="1.0" encoding="utf-8"?>\n<option_groups>\n  <group group_id="tbKalkan" icon="fa-shield" display_order="5020" debug_only="0"/>\n</option_groups>\n')
with D('Kalkan/_data/phrases.xml') as d: d.d('</phrases>', '  <phrase title="option.tbLisansKalkan" version_id="1"><![CDATA[Lisans anahtarı]]></phrase>\n  <phrase title="option_explain.tbLisansKalkan" version_id="1"><![CDATA[Satın alırken aldığınız, alan adınıza özel anahtarı buraya girin. Boşsa yönetim paneli ve koruma ayarları açılmaz.]]></phrase>\n  <phrase title="option_group.tbKalkan" version_id="1"><![CDATA[Tek Kalkan]]></phrase>\n  <phrase title="option_group_description.tbKalkan" version_id="1"><![CDATA[Lisans anahtarı ve koruma ayarları.]]></phrase>\n</phrases>')
gard('Panel/Sunucu.php', 'public static function renderBolum($icerik, array $params, Templater $templater)', ' \'<div class="blockMessage blockMessage--error">Tek Sunucu Paneli için lisans anahtarı girilmemiş ya da geçersiz. Seçenekler, Tek Sunucu Paneli bölümünden girin.</div>\'')
with D('Panel/_data/options.xml') as d: d.d('</options>', '  <option option_id="tbLisansPanel" edit_format="textbox" data_type="string" advanced="0">\n    <default_value></default_value>\n    <relation group_id="tbPanel" display_order="20"/>\n  </option>\n</options>')
with D('Panel/_data/phrases.xml') as d: d.d('</phrases>', '  <phrase title="option.tbLisansPanel" version_id="1000070"><![CDATA[Lisans anahtarı]]></phrase>\n  <phrase title="option_explain.tbLisansPanel" version_id="1000070"><![CDATA[Satın alırken aldığınız, alan adınıza özel anahtarı buraya girin.]]></phrase>\n</phrases>')

# ---- Boş forumda görülen eksikler (31 Aralık yerel kurulum denemesi)
# Lisans yokken şablon fonksiyonları boş değer döndürür: forum sade çalışır, günlüğe hata yazılmaz
BOS = {'tb_kat_acik': 'true', 'tb_kat_simge': '1', 'tb_okundu': '0', 'tek_tarama': 'null', 'tek_tur': "''"}
BOS.update({x: "''" for x in 'tb_cerceve tb_satir tb_destek_mesaj tb_simge'.split()})
BOS.update({x: 'false' for x in 'tb_yildiz tb_yildiz_veren tb_asistan_mi tb_asistan_sor tb_destek_mi tek_dosyali tek_reklam'.split()})
AYNI = {'tb_sira': 0, 'tb_seo_konu': 0, 'tb_cevrim': 0, 'tb_yan': 1, 'tb_reklam': 1}  # verileni aynen döndürür (1: HTML)
for f in glob.glob(G + '*/Listener.php'):
    s = ok(f); a = f.split('/')[-2]; k = f'if (!\\TekBilgin\\{a}\\Lisans::acik()) {{ return; }}'
    i = s.find('function sablon('); l = re.findall(r"addFunction\('(\w+)'", s) + (['tb_benzer', 'tb_komsu'] if a == 'Benzer' else [])
    if i < 0 or not l or k not in s[i:i + 260]: continue
    g = 'if (!\\TekBilgin\\%s\\Lisans::acik())\n\t\t{\n' % a
    for x in l:
        g += f"\t\t\t$templater->addFunction('{x}', " + (f"function ($t, &$escape, $x = '', ...$y) {{ {'$escape = false; ' if AYNI[x] else ''}return $x; }}" if x in AYNI else f"fn($t, &$escape, ...$y) => {BOS.get(x, '[]')}") + ');\n'
    yz(f, s[:i] + s[i:].replace(k, g + '\t\t\treturn;\n\t\t}', 1))
with D('Simge/Listener.php') as d: d.r(r'(function dugum\([^)]*\)\s*\{\n)\t\tif [^\n]*\n', r'\g<1>')  # sütun tanımı lisanssız da durur; yoksa bölüm sayfaları günlüğe yazar
with D('Tema/Listener.php') as d:
    # Servis dosyası forum kökünde yoksa XenForo'nunki kullanılır
    d.r(r"(public static function sablon\([^)]*\)\s*\{\n)", r"\g<1>" + "\t\t$templater->addFunction('tb_servis', fn($t, &$escape) => is_file(\\XF::getRootDirectory() . '/tb-sw.js') ? 'tb-sw.js' : 'service_worker.js');\n".replace('\\', '\\\\'))
with D('Tema/_data/template_modifications.xml') as d:
    d.d("base_url('tb-sw.js')", "base_url(tb_servis())")
    d.d('<div class="tbu-v">veya</div><div class="blocks-textJoiner">', '<xf:if is="$providers is not empty"><div class="tbu-v">veya</div></xf:if><div class="blocks-textJoiner{{ $providers is empty ? \' tbu-bos\' : \'\' }}">')
j('Tema', JS + 'tb-sw.js')
with D('Tema/Setup.php') as d:
    d.d("	/** Üye alanları kalır", """	/** Arşivden kurulumda forum köküne dosya konmaz; servis dosyası burada kopyalanır (yazılamazsa XenForo'nunki kullanılır) */
	protected function servis(): void
	{
		$k = \\XF::getRootDirectory();
		if (is_file("$k/js/tekbilgin/tb-sw.js"))
		{
			@copy("$k/js/tekbilgin/tb-sw.js", "$k/tb-sw.js");
		}
	}

	public function postInstall(array &$stateChanges)
	{
		$this->servis();
	}

	public function postUpgrade($previousVersion, array &$stateChanges)
	{
		$this->servis();
	}

	public function postUninstall()
	{
		@unlink(\\XF::getRootDirectory() . '/tb-sw.js');
	}

	/** Üye alanları kalır""")

# ---- Denetim: bize ait hiçbir şey kalmamalı
IZIN = re.compile(r'TekBilgin[\\/:\'"]|TekBilgin/|js/tekbilgin|tekbilgin/|Tek Bilgin: |dev_url|Tek Bilgin eklentileri|"Tek Bilgin"', re.I)
kotu = 0
for f in glob.glob(G + '**/*', recursive=True) + [y for l in YER.values() for y, _ in l]:
    if not os.path.isfile(f) or not re.search(r'\.(php|xml|js|svg|html|less|json)$', f): continue
    for n, x in enumerate(ok(f).split('\n'), 1):
        for m in re.finditer(r'ca-pub-\d+|\b\d{10}\b(?=")|tkbilgin|Tek ?Bilgin|bilgin\.|106291155|v2h3i0dsbs|/home/|/indir/|@gmail|AIza|sk-[a-z0-9]{20}|\bCaN\b|"/forum/|\'/forum/', x):
            c = x[max(0, m.start() - 30):m.end() + 40]
            if 'addon.json' in f or 'Marka.php' in f or IZIN.search(x[max(0, m.start() - 14):m.end() + 14]) or re.search(r'namespace|TekBilgin\\', c): continue
            kotu += 1; print('KALDI', f.replace(G, ''), n, c.strip()[:120])
print('kalan', kotu)
json.dump({a: [ajo[a]['title'], ajo[a]['version_string'], ajo[a]['description'], GER.get(a, [])] for a in ajo}, open(C + '/liste.json', 'w'), ensure_ascii=False, indent=1)

# ---- Paketler
os.makedirs(C + '/tek'); KUR = ok(K + '/satis/KURULUM.txt')
def paket(a):
    y = f'{C}/tek/TekBilgin-{a}-{ajo[a]["version_string"]}.zip'
    if not os.path.exists(y):
        with zipfile.ZipFile(y, 'w', zipfile.ZIP_DEFLATED) as z:
            for d, _, f in os.walk(G + a): [z.write(os.path.join(d, x), f'upload/src/addons/TekBilgin/' + os.path.relpath(os.path.join(d, x), G)) for x in sorted(f)]
            for yerel, p in {p: (yl, p) for yl, p in YER.get(a, [])}.values(): z.write(yerel, 'upload/' + p)
    return y
os.makedirs(C + '/sat')
for a in sorted(ajo):
    l = [b for b in ('Onek', 'Bot', 'Destek') if b in GER.get(a, [])] + [a]; ek = ok(f'{K}/satis/{a}.txt') if os.path.exists(f'{K}/satis/{a}.txt') else ''
    with zipfile.ZipFile(f'{C}/sat/{ajo[a]["title"].replace(" ", "-").translate(str.maketrans("ıİşŞğĞüÜöÖçÇ", "iIsSgGuUoOcC"))}-{ajo[a]["version_string"]}.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        for n, b in enumerate(l, 1): z.write(paket(b), (f'{n}-' if len(l) > 1 else '') + os.path.basename(paket(b)))
        z.writestr('KURULUM.txt', '\ufeff' + (f'{ajo[a]["title"]} {ajo[a]["version_string"]}\n{"=" * 40}\n\n' + KUR.replace('{sira}', ('Bu paketteki eklentileri numara sırasıyla kurun: ' + ', '.join(ajo[b]['title'] for b in l) + '.\n') if len(l) > 1 else '') + ('\n' + ek if ek else '')).replace('\n', '\r\n'))
        if a == 'Tema' and os.path.exists(C + '/../stil.xml'): z.write(C + '/../stil.xml', 'Tek-Tema-stil.xml')
print('paket', len(ajo))
