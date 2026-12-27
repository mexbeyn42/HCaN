<?php

namespace TekBilgin\Bot;

/**
 * thecustomrom.com'daki ROM + cihaz sayfalarını kaynak olarak okur. Cihaza özel kurulum LineageOS'un kendi belgesinden,
 * özellikler ROM'un tanıtım sayfasından gelir. Bölüm, başlık, sürüm, kod adı, modeller ve indirme adresi
 * yapay zekâya bırakılmaz, sayfadan okunup kodla yazılır.
 */
class Rom
{
	protected const KOK = 'https://thecustomrom.com';
	protected const WIKI = 'https://wiki.lineageos.org';

	protected const BELGE = 'Bu cihaz için resmî kurulum belgesi';

	/** "Rom" ön eki */
	public const ONEK = 8;

	/** Seçim ekranındaki markalar: ad, sitedeki adları, konunun açılacağı bölüm */
	public const MARKA = [
		1 => ['Samsung', ['samsung'], 36],
		2 => ['Xiaomi, Redmi, POCO', ['xiaomi', 'redmi', 'poco'], 71],
		3 => ['OnePlus', ['oneplus'], 50],
		4 => ['Huawei', ['huawei'], 21],
		5 => ['Oppo', ['oppo'], 48],
		6 => ['Honor', ['honor'], 49],
		7 => ['Google, Motorola, Realme, Nothing, Sony', ['google', 'motorola', 'realme', 'nothing', 'sony'], 51],
	];

	public static function mi(string $adres): bool
	{
		return (bool) preg_match('~^https?://(?:www\.)?thecustomrom\.com(?:[/?#]|$)~i', $adres);
	}

	/** @return ?array{0:string,1:string} ROM ve cihazın kod adı */
	public static function sayfa(string $adres): ?array
	{
		return self::mi($adres) && preg_match('~/roms/([\w-]+)/([\w.-]+)/?(?:[?#]|$)~', $adres, $m) && $m[2] !== 'brand' ? [$m[1], $m[2]] : null;
	}

	/** Kod adı => marka */
	protected static function markalar(): array
	{
		preg_match_all('~/devices/([\w-]+)/([\w.-]+)</loc>~', (string) Oku::al(self::KOK . '/sitemap-devices.xml'), $m);
		return array_combine($m[2], $m[1]);
	}

	/** Yeni yapısı çıkanlar önce. Bir cihaz iki haftada bir kez gelir ki liste aynı telefonla dolmasın. */
	public static function liste(string $adres, int $sayfa, array $kat): array
	{
		if ($sayfa > 1)
		{
			return [];
		}
		if ($s = self::sayfa($adres))
		{
			return [['adres' => $adres, 'baslik' => "$s[0] $s[1]", 'wp' => 0]];
		}
		$al = [];
		foreach (array_intersect_key(self::MARKA, array_flip($kat ?: [1, 2])) AS $m)
		{
			$al = array_merge($al, $m[1]);
		}
		$marka = self::markalar();
		preg_match_all('~<loc>(' . preg_quote(self::KOK) . '/roms/([\w-]+)/([\w.-]+))</loc>\s*<lastmod>(\d{4}-\d\d-\d\d)~', (string) Oku::al(self::KOK . '/sitemap-rom-devices.xml'), $m, PREG_SET_ORDER);
		$son = [];
		foreach (\XF::db()->fetchAllColumn('SELECT adres FROM xf_tb_bot_is WHERE adres LIKE ? AND tarih > ?', [self::KOK . '/roms/%', \XF::$time - 14 * 86400]) AS $a)
		{
			$son[basename($a)] = 1;
		}
		$m = array_filter($m, fn($x) => $x[2] === 'lineageos' && in_array($marka[$x[3]] ?? '', $al, true) && !isset($son[$x[3]]) && strtotime($x[4]) > \XF::$time - 90 * 86400);
		usort($m, fn($a, $b) => $b[4] <=> $a[4]);
		return array_map(fn($x) => ['adres' => $x[1], 'baslik' => "$x[2] $x[3]", 'wp' => 0], array_slice($m, 0, 80));
	}

	protected static function govde(string $h): string
	{
		return preg_match('~<main\b.*?</main>~is', $h, $m) ? $m[0] : $h;
	}

	/** Başlığı verilen bölümün HTML'i */
	protected static function parca(string $h, string $bas, string $son): string
	{
		$i = strpos($h, $bas);
		$j = $i === false ? false : strpos($h, $son, $i + strlen($bas));
		return $i === false ? '' : substr($h, $i, ($j === false ? strlen($h) : $j) - $i);
	}

	public static function yazi(string $adres): ?array
	{
		$y = self::sayfa($adres);
		$h = $y ? self::govde((string) Oku::al(self::KOK . "/roms/$y[0]/$y[1]")) : '';
		if (!$h || !preg_match('~<h1\b[^>]*>(.*?) for the (.*?)</h1>~is', $h, $b))
		{
			return null;
		}
		$ust = self::parca($h, '</h1>', 'Other phones on');
		// Yalnız geliştiricisinin hâlâ güncellediği yapılar: eski ve bırakılmış olanlara konu açılmaz
		if (strpos(Oku::duz($ust), 'Current build') === false || !preg_match('~href="/download\?url=([^&"]+)&amp;name=([^&"]+)~', $ust, $i))
		{
			return null;
		}
		$alan = [];
		preg_match_all('~<dt>(.*?)</dt>\s*<dd[^>]*>(.*?)</dd>~is', $ust, $m, PREG_SET_ORDER);
		foreach ($m AS $x)
		{
			$alan[Oku::duz($x[1])] = Oku::duz(preg_replace('~<(small|button)\b.*?</\1>~is', '', $x[2]));
		}
		$ms = self::markalar()[$y[1]] ?? '';
		$bolum = 0;
		foreach (self::MARKA AS $x)
		{
			$bolum = in_array($ms, $x[1], true) ? $x[2] : $bolum;
		}
		$indir = urldecode($i[1]);
		if (!$bolum || !preg_match('~^https://[\w.-]+/~', $indir) || self::mi($indir) || empty($alan['Android']))
		{
			return null;
		}
		$r = [
			'rom' => Oku::duz($b[1]), 'cihaz' => Oku::duz($b[2]), 'kod' => $y[1], 'bolum' => $bolum, 'indir' => $indir,
			'android' => $alan['Android'], 'surum' => $alan['Version'] ?? '', 'tarih' => strtotime($alan['Last build'] ?? '') ?: 0, 'boyut' => $alan['Size'] ?? '',
			'gapps' => $alan['Variant'] ?? '', 'yapan' => $alan['Maintainer'] ?? '', 'dosya' => ($n = urldecode($i[2])) === 'download' ? '' : $n,
			'sha' => preg_match('~\b[0-9a-f]{64}\b~', $ust, $s) ? $s[0] : '', 'yazilim' => $alan['Required firmware'] ?? '', 'modeller' => [],
		];

		// Cihaza özel bilgi: LineageOS belgesi. Birden çok adı olan cihazda her adın sayfası ayrıdır.
		$w = (string) Oku::al(self::WIKI . "/devices/$y[1]/");
		preg_match_all('~href="(/devices/' . preg_quote($y[1]) . '/variant\d+)/?"~', $w, $v);
		$yol = array_slice(array_unique($v[1]), 0, 4) ?: ["/devices/$y[1]"];
		$bilgi = '';
		foreach ($yol AS $n => $p)
		{
			$s = $v[1] ? (string) Oku::al(self::WIKI . $p . '/') : $w;
			if (preg_match('~Supported models(.*?)</tr>~is', $s, $x))
			{
				preg_match_all('~<li[^>]*>(.*?)</li>~is', $x[1], $l);
				$r['modeller'] = array_merge($r['modeller'], array_filter(array_map([Oku::class, 'duz'], $l[1] ?: preg_split('~<br\s*/?>|,~i', preg_replace('~<a\b.*?</a>~is', '', $x[1])))));
			}
			$bilgi = $n ? $bilgi : self::parca($s, 'Special boot modes', 'Known quirks');
		}
		$r['modeller'] = array_values(array_unique(array_filter($r['modeller'], fn($x) => mb_strlen($x) < 40 && strpos($x, 'help_outline') === false)));
		$lin = $y[0] === 'lineageos';
		$kur = '';
		if ($lin)
		{
			$kur = self::govde((string) Oku::al(self::WIKI . "/devices/$y[1]/install/" . ($v[1] ? basename($yol[0]) . '/' : '')));
			$kur = strpos($kur, 'Basic requirements') ? $kur : '';
			$r['surum'] = $r['surum'] ?: (preg_match('~instructions are for LineageOS (\d+(?:\.\d+)?)~', $kur, $x) ? $x[1] : '');
		}
		$t = self::govde((string) Oku::al(self::KOK . "/roms/$y[0]"));
		// Cihaza özel resmî kurulumu olmayan ROM'a konu açılmaz: ortak rehberdeki komut yanlış telefonda cihazı bozabilir
		if ($kur === '')
		{
			return null;
		}
		$e = fn($x) => htmlspecialchars((string) $x, ENT_QUOTES, 'UTF-8');
		$g = '<h2>Kesin bilgiler</h2>' . implode('', array_map(fn($a, $d) => '<p>' . $e("$a: $d") . '</p>', array_keys($o = self::ozet($r)), $o));
		$oz = self::parca($t, 'features and review', 'Verdict.');
		$g .= $ust . ($oz === '' ? self::parca($t, 'What is ', 'Which phones does') : '<h2>ROM ' . $oz) . ($bilgi === '' ? '' : '<h2>' . $bilgi)
			. '<h2>' . self::BELGE . '</h2>' . $kur;
		$k = Oku::coz(preg_replace('~<a\b[^>]*href="/[^"]*"[^>]*>(.*?)</a>~is', '$1', $g), 'thecustomrom.com');
		// Cümle içindeki dış bağlantı ziyaretçide "giriş yap" kutusuna döner ve metni böler: hepsi İndirme bölümünde toplanır
		foreach ($k['baglanti'] AS $x)
		{
			if (preg_match('~^https://github\.com/[\w-]+/([\w.-]+)/releases~', $x[0], $m) && stripos($kur, $m[1]) !== false && count($r['arac'] ?? []) < 3)
			{
				$r['arac'][$m[1]] = $x[0];
			}
			elseif (preg_match('~^https://[\w.-]+\.lineageos\.org/[\w./-]+/([\w.-]+\.zip)$~', $x[0], $m))
			{
				$r['arac'][$m[1]] = $x[0];
			}
		}
		$k = ['metin' => preg_replace('~ ?\{B\d+\}~', '', $k['metin']), 'baglanti' => []];
		return $k + ['tur' => 'rom', 'rom' => $r, 'baslik' => self::baslik($r)];
	}

	public static function baslik(array $r): string
	{
		return $r['rom'] . ($r['surum'] !== '' ? " $r[surum]" : '') . " - $r[cihaz] ($r[kod]) Android $r[android] Kurulumu";
	}

	/** Konunun başındaki tablo */
	public static function ozet(array $r): array
	{
		return array_filter([
			'ROM' => trim("$r[rom] $r[surum]"),
			'Android sürümü' => $r['android'],
			'Cihaz' => $r['cihaz'],
			'Kod adı' => $r['kod'],
			'Desteklenen modeller' => implode(', ', $r['modeller']),
			'Gereken resmî yazılım' => preg_match('~^(?:Stock )?(Android \d+(?:\.\d+)?|HyperOS [\d.]+|MIUI [\d.]+)~', $r['yazilim'], $x) ? $x[1] : '',
			'Son yapı' => $r['tarih'] ? \XF::language()->date($r['tarih'], 'j F Y') : '',
			'Dosya boyutu' => $r['boyut'],
			'Google uygulamaları' => $r['gapps'] === '' ? '' : (stripos($r['gapps'], 'with google') !== false ? 'İçinde var' : (preg_match('~without|vanilla|no g~i', $r['gapps']) ? 'İçinde yok' : $r['gapps'])),
			'Geliştirici' => str_replace(' and ', ', ', $r['yapan']),
		], 'strlen');
	}

	/** Konunun İndirme bölümü */
	public static function indir(array $r): array
	{
		$u = str_replace(["'", '[', ']', ' '], ['%27', '%5B', '%5D', '%20'], $r['indir']);
		$l = ['[B]' . strtr($r['dosya'] ?: "$r[rom] $r[kod] dosyaları", '[]', '()') . "[/B] · [URL='$u']resmî indirme sayfası[/URL]" . ($r['boyut'] !== '' ? " ($r[boyut])" : '')];
		if ($r['sha'] !== '')
		{
			$l[] = "SHA-256 doğrulama kodu: [ICODE]$r[sha][/ICODE]";
		}
		foreach ($r['arac'] ?? [] AS $ad => $a)
		{
			$l[] = "[B]{$ad}[/B] · [URL='$a']resmî indirme sayfası[/URL]";
		}
		$l[] = "Dosya yalnız [B]$r[kod][/B] kod adlı cihaz içindir. Yeni yapılar aynı sayfada yayınlanır.";
		return $l;
	}

	/** Aynı ROM aynı cihaz için daha önce açılmışsa o konunun başlığı */
	public static function varMi(array $r, array $basliklar): ?string
	{
		$ad = array_map(fn($x) => preg_replace('~(?<=\p{L})\s*(?=\d)|\s+~u', '\s*', preg_quote(trim(preg_replace('~^(samsung|xiaomi|google|motorola)\s+|\s*5G$~i', '', trim($x))), '~')), explode('/', $r['cihaz']));
		$d = '~(?:\b' . preg_quote($r['kod'], '~') . '\b|(?:' . implode('|', $ad) . ')(?!\s*(?:\+|plus|ultra|pro|lite|fe|max|note|\d)))~iu';
		foreach ($basliklar AS $b)
		{
			if (mb_stripos($b, $r['rom']) !== false && preg_match($d, $b))
			{
				return $b;
			}
		}
		return null;
	}

	/** Cihazı bozabilecek yanlışlar: kaynakta olmayan model, komut ve sürüm. @return string[] */
	public static function yanlis(string $metin, array $komut, array $k): array
	{
		// Örnek dosya yolu (/path/to/…) belgede de yer tutucudur, adı fark etmez
		$d = fn($x) => preg_replace('~/path/to/[\w.-]+~', '/path/to/zip', mb_strtolower(preg_replace('~[\s`*]+~u', ' ', $x)));
		$kay = $d($k['metin']);
		$l = [];
		preg_match_all('~\bSM-[A-Z]\d{3,4}\w*~', $metin, $m);
		preg_match_all('~\b(?:Android|One UI|HyperOS|MIUI|' . preg_quote($k['rom']['rom'], '~') . ')\s+v?\d+(?:\.\d+)*~iu', $metin, $s);
		foreach (array_unique(array_merge($m[0], $s[0])) AS $x)
		{
			if (!preg_match('~' . preg_quote($d($x), '~') . '(?![\w]|\.\d)~u', $kay))
			{
				$l[] = "\"$x\" kaynakta yok, çıkar.";
			}
		}
		preg_match_all('~`((?:fastboot|adb|samloader|heimdall)\s[^`]+)`~i', $metin, $m);
		foreach (array_unique(array_merge($m[1], preg_split('~\n~', implode("\n", $komut)))) AS $x)
		{
			$x = trim($x);
			if (preg_match('~^(fastboot|adb|samloader|heimdall)\s~i', $x) && strpos($kay, $d($x)) === false)
			{
				$l[] = "\"$x\" komutu kaynaktakiyle aynı değil; aynen yaz ya da çıkar.";
			}
		}
		// Adım atlanmasın: belgedeki her yükleme komutu konuda da bulunmalı
		$yaz = $d($metin . "\n" . implode("\n", $komut));
		foreach (self::komutlar($k['metin']) AS $x)
		{
			if (strpos($yaz, $d($x)) === false)
			{
				$l[] = "Belgedeki \"$x\" adımı eksik; yerine ve sırasına uygun ekle.";
			}
		}
		if (strpos($metin, $k['rom']['kod']) === false)
		{
			$l[] = 'Cihazın kod adı metinde geçmeli.';
		}
		return $l;
	}

	/** Belgedeki bölgeye göre yazılım sürümü tablosu konuya kodla konur: model atlarsa ya da yanlış yazarsa okuyan yanlış sürümle yükler */
	public static function yazilimTablosu(array $c, string $metin): array
	{
		if (!preg_match('~^[^|\n]+\| *Firmware Version *\|?\h*\n((?:\s*[^|\n]+\|[^|\n]+\|?\h*(?:\n|$))+)~m', $metin, $m))
		{
			return $c;
		}
		$sat = array_map(fn($x) => array_map('trim', array_slice(explode('|', $x), 0, 2)), array_filter(array_map('trim', explode("\n", $m[1]))));
		$t = ['tur' => 'tablo', 'metin' => '', 'sutunlar' => ['Model', 'Gereken yazılım sürümü'], 'satirlar' => array_values($sat)];
		$yer = null;
		foreach ($c['bolumler'] AS $i => &$b)
		{
			// Modelin kendi yazdığı sürüm tablosu gider, doğrusu konur
			$b['parcalar'] = array_values(array_filter($b['parcalar'] ?? [], fn($p) => $p['tur'] !== 'tablo' || !array_filter($sat, fn($x) => strpos(json_encode($p['satirlar'] ?? []), $x[1]) !== false)));
			foreach ($b['parcalar'] AS $j => $p)
			{
				if ($yer === null && preg_match('~firmware|yazılım sürüm~iu', $p['metin'] ?? ''))
				{
					$yer = [$i, $j + 1];
				}
			}
		}
		unset($b);
		[$i, $j] = $yer ?? [min(1, count($c['bolumler']) - 1), 0];
		array_splice($c['bolumler'][$i]['parcalar'], $j, 0, [$t]);
		return $c;
	}

	/** Kurulum belgesindeki yükleme komutları. @return string[] */
	public static function komutlar(string $metin): array
	{
		$b = strstr($metin, self::BELGE) ?: '';
		preg_match_all('~^\s*`?((?:fastboot|samloader|heimdall)\s+(?:\S+\s+)?flash\s[^`\n]+|adb\s+(?:-d\s+)?sideload\s[^`\n]+)`?\s*$~mi', $b, $m);
		return array_values(array_unique(array_map('trim', $m[1])));
	}
}
