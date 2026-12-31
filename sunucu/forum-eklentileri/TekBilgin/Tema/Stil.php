<?php

namespace TekBilgin\Tema;

/**
 * Misafire giden sayfada ilk çizimi bekleten istekleri kaldırır: sayfada karşılığı olan stil kuralları
 * sayfanın içine yazılır; tam stil dosyaları ilk dokunma, kaydırma ya da tuşta (en geç 7 saniyede) iner. Kurallar canlı stil dosyasından
 * her stil değişiminde kendiliğinden yeniden çıkarılır; elle bakım istemez. Bir aksilikte sayfa eski hâliyle gider.
 */
class Stil
{
	protected const SURUM = 6;

	/**
	 * Tam stil ilk gerçek harekette iner; bakıp çıkan ziyaretçi hiç indirmez. Sayılmayanlar: tarayıcının açılışta
	 * kendiliğinden bildirdiği yerinde imleç hareketi, betiğin yaptığı olaylar, sayfa içindeki kutuların kayması.
	 */
	/** Dosyalar ayrı ayrı uygulanırsa satırlar arada büyüyüp küçülür (CLS); hepsi inince birlikte açılır */
	protected const BEKLET = "<script>(function(d,w){var o=['pointerdown','pointermove','touchstart','wheel','scroll','keydown','focusin','beforeprint'],y=function(e){if(!o||!e.isTrusted||e.type==='pointermove'&&!e.movementX&&!e.movementY||e.type==='scroll'&&(e.target!==d||w.scrollY<2))return;o.forEach(function(x){w.removeEventListener(x,y,true)});o=0;var L=[].slice.call(d.querySelectorAll('link[rel=tb-stil]')),n=L.length,z=function(){if(!--n){L.forEach(function(l){l.media='all'});w.dispatchEvent(new Event('resize'))}};L.forEach(function(l){l.media=e.type==='beforeprint'?'all':'print';l.addEventListener('load',z,{once:true});l.addEventListener('error',z,{once:true});l.href=l.dataset.href;l.rel='stylesheet'})};o.forEach(function(x){w.addEventListener(x,y,{capture:true,passive:true})})})(document,window)</script>";

	/** Sayfa kaynağında olmayan, açılırken betiğin eklediği adlar */
	protected const SONRADAN = ['.is-active', '.is-calculated', '.hScroller-action', '.hScroller-action--start', '.hScroller-action--end', '.tb-yok'];

	/** app_pub_complete: sayfa önbelleğinden sonra çalışır, kişiye göre karar verilebilir */
	public static function tamamla(\XF\App $app, \XF\Http\Response &$response): void
	{
		$h = $response->body();
		if (\XF::visitor()->user_id || $response->httpCode() !== 200 || $response->contentType() !== 'text/html' || !is_string($h))
		{
			return;
		}
		try
		{
			$response->body(self::sayfa($app, $h));
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Tek Tema stil: ');
		}
	}

	public static function sayfa(\XF\App $app, string $h): string
	{
		$bas = strpos($h, '</head>');
		if (!$bas || !preg_match_all('~<link rel="stylesheet" href="([^"]*/css\.php\?css=[^"]*)" />~', substr($h, 0, $bas), $m) || count($m[0]) > 4)
		{
			return $h;
		}
		// Stil dosyası bu tarayıcıda zaten varsa sayfa büyütülmez
		$iz = substr(md5($m[1][0]), 0, 10);
		if (($_COOKIE['tb_stil'] ?? '') === $iz)
		{
			return $h;
		}
		$ek = self::kurallar($app, array_map('html_entity_decode', $m[1]), $h);
		if ($ek === null)
		{
			return $h;
		}
		$son = count($m[0]) - 1;
		foreach ($m[0] AS $n => $link)
		{
			$is = $n ? '' : ";document.cookie='tb_stil=" . $iz . ";path=/;max-age=2592000;SameSite=Lax;Secure'";
			$is .= $n === $son ? ";dispatchEvent(new Event('resize'))" : '';
			$yeni = '<link rel="tb-stil" data-href="' . $m[1][$n] . '" onload="this.onload=null' . $is . '" /><noscript>' . $link . '</noscript>' . ($n === $son ? self::BEKLET : '');
			$h = self::degis($h, $link, ($n ? '' : '<style>' . $ek . '</style>') . $yeni);
		}
		return self::onbetik($h);
	}

	protected static function degis(string $h, string $a, string $b): string
	{
		$i = strpos($h, $a);
		return $i === false ? $h : substr_replace($h, $b, $i, strlen($a));
	}

	/** Dört kilobaytlık açılış betiği ayrı istek yerine sayfanın içinde gider */
	protected static function onbetik(string $h): string
	{
		if (preg_match('~<script src="[^"]*/js/xf/preamble\.min\.js\?_v=(\w+)"></script>~', $h, $m))
		{
			$a = 'tbStilOn' . $m[1];
			$j = self::oku($a) ?: (string) @file_get_contents(\XF::getRootDirectory() . '/js/xf/preamble.min.js');
			if ($j !== '' && strlen($j) < 8000 && stripos($j, '</script') === false)
			{
				self::sakla($a, $j);
				$h = self::degis($h, $m[0], '<script>' . $j . '</script>');
			}
		}
		return $h;
	}

	protected static function oku(string $a)
	{
		if (!function_exists('apcu_fetch'))
		{
			return false;
		}
		$r = apcu_fetch($a, $ok);
		if (!$ok || !is_string($r))
		{
			return false;
		}
		// APCu yükünü düşürmek için değer sıkıştırılarak saklanır
		$d = @gzinflate($r);
		return $d === false ? false : @unserialize($d, ['allowed_classes' => false]);
	}

	protected static function sakla(string $a, $v): void
	{
		if (function_exists('apcu_store'))
		{
			apcu_store($a, gzdeflate(serialize($v), 6), 7 * 86400);
		}
	}

	/** Stil dosyalarının bu sayfa türünde kullanılan kuralları; yeni öğeyle karşılaşınca genişler */
	protected static function kurallar(\XF\App $app, array $adresler, string $h): ?string
	{
		$ad = 'tbStil' . self::SURUM . md5(implode('|', $adresler) . (preg_match('~<html[^>]*\sdata-template="([\w-]+)"~', $h, $t) ? $t[1] : ''));
		$c = self::oku($ad);
		$var = self::adlar($h);
		if (is_array($c))
		{
			$yeni = array_intersect_key($var, $c['soz']);
			if (!array_diff_key($yeni, $c['var']))
			{
				return $c['css'];
			}
			$var = $yeni + $c['var'];
		}
		$y = '';
		$soz = [];
		foreach ($adresler AS $adres)
		{
			parse_str((string) parse_url($adres, PHP_URL_QUERY), $q);
			$css = !empty($q['css']) && !empty($q['k']) && is_string($q['css']) ? self::dosya($app, $q) : null;
			if ($css === null)
			{
				return null;
			}
			$y .= self::ayikla($css, $var, $soz);
		}
		preg_match_all('~--[\w-]+~', $y, $m);
		$soz += array_fill_keys($m[0], 1);
		$var = array_intersect_key($var, $soz);
		$y = self::degisken($y, $h . implode(' ', array_keys($var)));
		self::sakla($ad, ['css' => $y, 'soz' => $soz, 'var' => $var]);
		return $y;
	}

	protected static function dosya(\XF\App $app, array $q): ?string
	{
		$s = $app->extendClass(\XF\CssRenderer::class);
		$r = new $s($app, $app->templater(), $app->cache('css'));
		$w = $app->extendClass(\XF\CssWriter::class);
		// CssWriter ortak cevap nesnesine "text/css" ve bir yıllık önbellek başlığı yazar; sayfanınki bozulmasın diye kopyası verilir
		$kap = $app->container();
		$asil = $app->response();
		$kap['response'] = clone $asil;
		try
		{
			$y = (new $w($app, $r))->run(explode(',', $q['css']), (int) ($q['s'] ?? 0), (int) ($q['l'] ?? 0), $q['k']);
		}
		finally
		{
			$kap['response'] = $asil;
		}
		$b = $y->body();
		return $y->httpCode() === 200 && is_string($b) && strlen($b) > 1000 ? $b : null;
	}

	/** Sayfadaki etiket, sınıf ve kimlik adları: "a", ".sinif", "#kimlik" */
	public static function adlar(string $h): array
	{
		preg_match_all('~--[\w-]+~', $h, $m);
		$l = ['*' => 1, 'html' => 1, 'tbody' => 1, '.has-js' => 1] + array_fill_keys(self::SONRADAN, 1) + array_fill_keys($m[0], 1);
		$h = preg_replace('~<(script|style|noscript)\b.*?</\1>~s', '<$1>', $h) ?? $h;
		preg_match_all('~<([a-z][a-z0-9-]*)~i', $h, $m);
		foreach ($m[1] AS $x)
		{
			$l[strtolower($x)] = 1;
		}
		preg_match_all('~\s(class|id)=(?:"([^"]*)"|\'([^\']*)\')~', $h, $m, PREG_SET_ORDER);
		foreach ($m AS $x)
		{
			foreach (preg_split('~\s+~', $x[2] . ($x[3] ?? ''), -1, PREG_SPLIT_NO_EMPTY) AS $y)
			{
				$l[($x[1] === 'class' ? '.' : '#') . $y] = 1;
			}
		}
		return $l;
	}

	/** @param array $soz dışarı: stil dosyasında geçen bütün adlar */
	public static function ayikla(string $css, array $var, array &$soz): string
	{
		$css = preg_replace(['~/\*.*?\*/~s', '~@charset[^;]*;~i'], '', $css);
		$i = 0;
		return self::blok($css, $i, strlen($css), $var, $soz);
	}

	protected static function blok(string $s, int &$i, int $son, array $var, array &$soz): string
	{
		$y = '';
		while ($i < $son)
		{
			$n = strcspn($s, '{};"\'', $i);
			$j = $i + $n;
			// Seçicideki tırnaklı yazı ([href="a;b"]) atlanır
			while ($j < $son && ($s[$j] === '"' || $s[$j] === "'"))
			{
				$j = self::tirnak($s, $j, $son);
				$j += strcspn($s, '{};"\'', $j);
			}
			if ($j >= $son)
			{
				$i = $son;
				break;
			}
			$bas = trim(substr($s, $i, $j - $i));
			$i = $j + 1;
			if ($s[$j] === '}')
			{
				break;
			}
			if ($s[$j] === ';')
			{
				continue;
			}
			if ($bas !== '' && $bas[0] === '@' && preg_match('~^@(media|supports|layer|container)\b~i', $bas))
			{
				$ic = self::blok($s, $i, $son, $var, $soz);
				if ($ic !== '' && !preg_match('~^@media\s+print\s*$~i', $bas))
				{
					$y .= preg_replace('~\s+~', ' ', $bas) . '{' . $ic . '}';
				}
				continue;
			}
			$b = $i;
			$der = 1;
			while ($der && $i < $son)
			{
				$i += strcspn($s, '{}"\'', $i);
				if ($i >= $son)
				{
					break;
				}
				if ($s[$i] === '"' || $s[$i] === "'")
				{
					$i = self::tirnak($s, $i, $son);
					continue;
				}
				$der += $s[$i] === '{' ? 1 : -1;
				$i++;
			}
			$ic = trim(preg_replace('~\s+~', ' ', substr($s, $b, $i - $b - 1)));
			if ($ic === '')
			{
				continue;
			}
			if ($bas !== '' && $bas[0] === '@')
			{
				$y .= $bas . '{' . $ic . '}'; // @font-face, @keyframes
				continue;
			}
			$sec = self::secici($bas, $var, $soz);
			if ($sec !== '')
			{
				$y .= $sec . '{' . rtrim($ic, '; ') . '}';
			}
		}
		return $y;
	}

	protected static function tirnak(string $s, int $i, int $son): int
	{
		$t = $s[$i++];
		while ($i < $son && $s[$i] !== $t)
		{
			$i += $s[$i] === '\\' ? 2 : 1;
		}
		return $i + 1;
	}

	/** Seçici listesinden sayfada karşılığı olabilecekler */
	protected static function secici(string $bas, array $var, array &$soz): string
	{
		if (strpbrk($bas, '(["\'') === false)
		{
			$l = explode(',', $bas);
		}
		else
		{
			// Virgülden böl; parantez, köşeli parantez ve tırnak içindekiler sayılmaz
			preg_match_all('~(?:[^,()\[\]"\']|"[^"]*"|\'[^\']*\'|\[(?:[^\]"\']|"[^"]*"|\'[^\']*\')*\]|(\((?:[^()]|(?1))*\)))+~', $bas, $m);
			$l = $m[0];
		}
		$kal = [];
		foreach ($l AS $x)
		{
			// Koşul içindeki adlar (:not, :is, :has) ve [özellik] sınamaları "uyabilir" sayılır
			$d = preg_replace(['~\[[^\]]*\]~', '~(\((?:[^()]|(?1))*\))~', '~(?<!\\\\)::?-?[a-zA-Z-]+~'], '', $x);
			preg_match_all('~[.#]?(?:[\w-]|\\\\.|[^\x00-\x7F])+~', $d, $m);
			$uy = true;
			foreach ($m[0] AS $a)
			{
				$a = str_replace('\\', '', $a[0] === '.' || $a[0] === '#' ? $a : strtolower($a));
				$soz[$a] = 1;
				$uy = $uy && isset($var[$a]);
			}
			if ($uy)
			{
				$kal[] = trim($x);
			}
		}
		if (!$kal)
		{
			return '';
		}
		// Tarayıcıya özel bir parça bütün listeyi geçersiz kılabilir; öyleyse liste olduğu gibi kalır
		if (count($kal) < count($l) && preg_match('~:-(?:webkit|moz|ms|o)-~', $bas))
		{
			return $bas;
		}
		// Üzerine gelme ve basma görünümleri tam dosyadan gelir
		if (!preg_match('~:-(?:webkit|moz|ms|o)-~', $bas))
		{
			$kal = array_filter($kal, fn($x) => !preg_match('~:(?:hover|active|visited|focus(?:-visible|-within)?)(?![\w-])(?![^(]*\))~', $x));
		}
		return preg_replace('~\s*([>,+])\s*~', '$1', preg_replace('~\s+~', ' ', implode(',', $kal)));
	}

	/** Kullanılmayan değişken ve hareket tanımlarını atar */
	public static function degisken(string $css, string $h): string
	{
		$tan = '~(?<=[{; ])(--[\w-]+)\s*:((?:[^;{}"\'()]|"[^"]*"|\'[^\']*\'|(\((?:[^()"\']|"[^"]*"|\'[^\']*\'|(?3))*\)))*)(?:;|(?=\}))~';
		preg_match_all($tan, $css, $m, PREG_SET_ORDER);
		$bag = [];
		foreach ($m AS $x)
		{
			preg_match_all('~--[\w-]+~', $x[2], $r);
			$bag[$x[1]] = array_merge($bag[$x[1]] ?? [], $r[0]);
		}
		preg_match_all('~--[\w-]+~', preg_replace($tan, '', $css) . $h, $r);
		$kul = [];
		$sira = $r[0];
		while ($sira)
		{
			$a = array_pop($sira);
			if (!isset($kul[$a]))
			{
				$kul[$a] = 1;
				foreach ($bag[$a] ?? [] AS $b)
				{
					$sira[] = $b;
				}
			}
		}
		$css = preg_replace_callback($tan, fn($x) => isset($kul[$x[1]]) ? $x[0] : '', $css) ?? $css;
		$css = preg_replace_callback('~@(?:-webkit-)?keyframes\s+([\w-]+)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}~', fn($x) => preg_match('~animation(?:-name)?:[^;}]*(?<![\w-])' . preg_quote($x[1], '~') . '(?![\w-])~', $css . $h) ? $x[0] : '', $css) ?? $css;
		return preg_replace(['~[^{}]+\{\s*\}~', '~;\s+~', '~:\s+(?=[^{}]*[;}])~'], ['', ';', ':'], $css) ?? $css;
	}
}
