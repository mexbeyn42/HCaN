<?php

namespace TekBilgin\Etiket;

/** Konu başlığından, insanların aramada yazdığı biçimde 4-5 anahtar cümle çıkarır. Dış servis kullanmaz. */
class Uretici
{
	/** Edilgen soru fiili => arama biçimi ("değiştirilir" => "değiştirme"). Listede olmayanları fiil() kuralla çevirir. */
	const FIIL = ['kullanılır' => 'kullanımı', 'çalışır' => 'çalışma', 'girilir' => 'girme', 'yapılır' => 'yapma', 'edilir' => 'etme', 'alınır' => 'alma', 'bulunur' => 'bulma', 'olunur' => 'olma', 'yüklenir' => 'yükleme', 'anlaşılır' => 'anlama', 'yapabilirsiniz' => 'yapma', 'yaparım' => 'yapma', 'açarım' => 'açma', 'gelir' => 'gelme', 'olur' => 'olma', 'izlenir' => 'izleme', 'gizlenir' => 'gizleme', 'temizlenir' => 'temizleme', 'güncellenir' => 'güncelleme', 'engellenir' => 'engelleme'];
	/** Aramada işe yaramayan dolgu sözler. */
	const DOLGU = ['nasıl', 'neden', 'nedir', 'nelerdir', 'kesin', 'çözüm', 'çözümü', 'çözümleri', 'yöntem', 'yöntemi', 'yöntemleri', 'rehber', 'rehberi', 'adım', 'detaylı', 'ayrıntılı', 'anlatım', 'anlatımı', 'resimli', 'tüm', 'bütün', 'tam', 'en', 'iyi', 'güncel', 'yeni', 'hızlı kolay', 'kolay', 'kolayca', 'basit', 've', 'veya', 'ile', 'için', 'bir', 'bu', 'şu', 'da', 'de', 'mi', 'mı', 'mu', 'mü', 'ne', 'nerede', 'hangi', 'olarak', 'hakkında', 'gibi', 'daha', 'çok', 'türkçe', 'indir', 'sürüm', 'sürümler', 'sürümleri', 'özellikleri', 'avantajları', 'riskleri', 'ipuçları', 'yardım', 'yardımcı olun', 'lütfen', 'acil', 'merhaba', 'selam', 'arkadaşlar'];
	const PLATFORM = ['android', 'ios', 'iphone', 'ipad', 'windows', 'mac', 'macos', 'linux', 'samsung', 'xiaomi', 'galaxy', 'chrome', 'pc', 'telefon', 'whatsapp', 'instagram', 'google', 'youtube', 'huawei', 'oppo', 'pixel'];

	public static function kucuk(string $s): string
	{
		return mb_strtolower(strtr($s, ['I' => 'ı', 'İ' => 'i']), 'UTF-8');
	}

	/** Türkçe yazımda büyük I, İngilizce adlarda (WiFi, iOS, ADB) i olur; ASCII yazılmış kısa adları bozmaz. */
	protected static function baslik(string $s): string
	{
		return preg_replace_callback('~\S+~u', function ($m)
		{
			$w = $m[0];
			$ing = !preg_match('~[çğıöşüÇĞİÖŞÜ]~u', $w) && (preg_match('~^[A-Z0-9.\-+]{2,}$~', $w) || preg_match('~^(Internet|Instagram|Image|Install|Intel|Import|Icon|Island)~', $w) || preg_match('~[a-z][A-Z]~', $w));
			return $ing ? strtolower($w) : self::kucuk($w);
		}, $s);
	}

	protected static function fiil(string $w): string
	{
		if (isset(self::FIIL[$w]))
		{
			return self::FIIL[$w];
		}
		if (preg_match('~^(.{2,}?)(?:[ıiuü]l|[ıiuü]n|n)([ıiuü])r$~u', $w, $m) && preg_match('~(l|n)[ıiuü]r$~u', $w))
		{
			return $m[1] . (preg_match('~[aıou][^aıoueiöü]*$~u', $m[1]) ? 'ma' : 'me');
		}
		return $w;
	}

	protected static function fiilMi(string $w): bool
	{
		return self::fiil($w) !== $w;
	}

	/** Kesme işareti ve hâl eki atılır: "Android'de" => "android". */
	protected static function sade(string $s): string
	{
		$s = preg_replace("~['’‘`´][\p{L}]+~u", '', $s);
		$s = preg_replace('~[^\p{L}\p{N}\s.+\-]~u', ' ', $s);
		return trim(preg_replace(['~(?<!\d)\.|\.(?!\d)~u', '~\s-+\s|\s-+$|^-+\s~u', '~\s+~u'], [' ', ' ', ' '], $s));
	}

	protected static function temizle(string $s): string
	{
		$w = array_values(array_filter(explode(' ', self::baslik(self::sade($s))), 'strlen'));
		return implode(' ', $w);
	}

	/** Dolgular atılır, fiil arama biçimine çevrilir, en çok $n kelime kalır. */
	protected static function oz(string $s, int $n = 6): string
	{
		$c = [];
		foreach (explode(' ', self::temizle($s)) AS $w)
		{
			if ($w === '' || in_array($w, self::DOLGU, true) || preg_match('~^m[ıiuü](?:s[ıiuü]n[ıiuü]z|y[ıiuü]m|d[ıiuü]r)$|m[ae]l[ıi]$~u', $w))
			{
				continue;
			}
			$c[] = self::fiil($w);
		}
		if (count($c) > $n)
		{
			// Sondaki fiil anlamı taşır: baştan ve sondan alınır.
			$c = array_merge(array_slice($c, 0, $n - 2), array_slice($c, -2));
		}
		return implode(' ', array_values(array_unique($c)));
	}

	public static function kokler(string $s): array
	{
		$k = [];
		foreach (explode(' ', self::temizle($s)) AS $w)
		{
			if (mb_strlen($w) >= 3 && !in_array($w, self::DOLGU, true))
			{
				$k[mb_substr(self::fiil($w), 0, 5)] = true;
			}
		}
		return array_keys($k);
	}

	protected static function platform(string $metin): string
	{
		foreach (['iphone' => 'iphone', 'ios' => 'iphone', 'windows' => 'windows', 'macos' => 'mac', 'mac' => 'mac', 'samsung' => 'samsung', 'galaxy' => 'samsung', 'xiaomi' => 'xiaomi', 'android' => 'android'] AS $k => $v)
		{
			if (preg_match('~(?<!\p{L})' . $k . '(?!\p{L})~u', $metin))
			{
				return $v;
			}
		}
		return '';
	}

	/**
	 * @param string   $baslik konu başlığı
	 * @param string   $onek   konu öneki (Nasıl Yapılır?, Rom, Uygulama …)
	 * @param string   $bolum  bölüm adı
	 * @param string[] $havuz  sitede kullanılan, başlığa yakın etiketler (çok kullanılan önce)
	 */
	public static function uret(string $baslik, string $onek = '', string $bolum = '', array $havuz = [], int $adet = 5, int $enUzun = 60): array
	{
		$baslik = trim(html_entity_decode($baslik, ENT_QUOTES, 'UTF-8'));
		$baslik = preg_replace('~[\x{1F000}-\x{1FFFF}\x{2600}-\x{27BF}\x{FE0F}]~u', ' ', $baslik);
		$o = self::kucuk($onek);
		$tum = self::temizle($baslik);
		$pl = self::platform($tum . ' ' . self::kucuk($bolum));
		$var = fn(string $s) => $pl === '' || self::platform($s) !== '';
		$a = [];

		$son = [];
		$dosya = preg_match('~rom|uygulama|program|twrp|kernel|magisk|driver|fix|root~u', $o) && !preg_match('~\?|nasıl|nedir~ui', $baslik);
		$surumlu = preg_match('~^(.{2,60}?)\s*[-–|:]?\s*\bv?(\d+(?:\.\d+)+)~iu', $baslik, $s);
		$nedir = preg_match('~^(.{2,70}?)\s+(?:nedir|ne demek|ne işe yarar)~iu', $baslik, $m);
		$fark = !$nedir && preg_match('~^(.{2,40}?)\s+(?:ve|ile|vs\.?|-)\s+(.{2,40}?)\s+(?:arasındaki\s+)?fark~iu', $baslik, $f);
		$soru = trim(preg_split('~[?!|:(]|\s[-–]\s~u', $baslik)[0]);
		// Üyenin kendi ağzından yazdığı başlık ("giremiyorum", "yardım"): dosya konusu sayılmaz, sözler ayıklanır
		$destek = preg_match('~(?<!\p{L})(?:yardım|sorun|lütfen|acil)|[aeıiuü]m[ıiuü]yor~u', $tum) && !preg_match('~nasıl|neden|çözüm|düzelt~u', $tum);
		$kisisel = $destek || preg_match('~yorum(?!\p{L})|\p{L}{2,}[dt][ıiuü]m(?!\p{L})|(?<!\p{L})hk\.?(?!\p{L})~u', $tum);

		if ($nedir)
		{
			$x = self::temizle(preg_replace('~^.*[:|]\s*~u', '', $m[1]));
			array_push($a, "$x nedir", "$x ne işe yarar", ($var($x) ? '' : "$pl ") . $x, "$x nasıl çalışır", "$x özellikleri");
		}
		else if ($fark)
		{
			[$x, $y] = [self::temizle($f[1]), self::temizle($f[2])];
			array_push($a, "$x ve $y farkı", "$x nedir", "$y nedir", "$x $y arasındaki fark", "$x $y karşılaştırma");
		}
		else if ($kisisel)
		{
			$k = array_values(array_filter(array_unique(explode(' ', $tum)), fn($w) => $w !== '' && !preg_match('~yor(?:um|uz|lar)?$|\p{L}{2,}[dt][ıiuü](?:m|k)$|^(?:hk\.?|ama|fakat|ve|ile|bir|bu|çok|yardım\p{L}*|lütfen|acil\p{L}*|arkadaşlar|hakkında|sorun\p{L}*|hata\p{L}*)$~u', $w)));
			$x = implode(' ', array_slice($k, 0, 4));
			$a[] = $x;
			if ($destek && $x !== '')
			{
				array_push($a, "$x sorunu", "$x çözümü", "$x yardım");
			}
			count($k) > 3 && $a[] = implode(' ', array_slice($k, -3));
			$var($x) || $x === '' || $a[] = "$pl $x";
		}
		else if ($dosya || ($surumlu && !preg_match('~nasıl|neden|\?~ui', $baslik)))
		{
			$ad = self::temizle($surumlu ? $s[1] : preg_split('~[|(:]|\s[-–]\s~u', $baslik)[0]);
			$ad = trim(preg_replace('~\b(v|android|apk|indir)\s*$~u', '', $ad)) ?: $ad;
			$ad = preg_replace('~^(.{4,}?)\s+için\s.*$~u', '$1', $ad);
			$ad = implode(' ', array_slice(explode(' ', $ad), 0, 5));
			$cihaz = preg_match('~(galaxy\s+)?\b((?:s|a|m|note|tab|z fold|z flip)\s?\d{1,2}[a-z]{0,2}(?:\s?(?:plus|ultra|fe|\+))?)(?![\p{L}\d])~u', $tum, $c) ? 'samsung galaxy ' . str_replace(' +', '+', trim($c[2])) : (preg_match('~\b((?:redmi|poco|xiaomi)(?:\s[a-z]*\d+\w*(?:\s(?:pro|ultra|plus))?)?)~u', $tum, $c) ? $c[1] : '');
			$as = preg_match('~android\s*(\d{1,2})~u', $tum, $v) ? 'android ' . $v[1] : '';
			$ui = preg_match('~(one\s?ui\s*\d(?:\.\d)?|hyperos\s*\d?(?:\.\d)?)~u', $tum, $u) ? $u[1] : '';
			if (preg_match('~rom|kernel|twrp~u', $o, $t) && $t)
			{
				$tur = strpos($o, 'kernel') !== false ? 'kernel' : (strpos($o, 'twrp') !== false ? 'twrp' : 'rom');
				$adt = strpos($ad, $tur) === false && $ad !== $cihaz ? "$ad $tur" : $ad;
				$a[] = $adt;
				$cihaz && $a[] = "$cihaz $tur";
				$cihaz && $as && $a[] = "$cihaz $as" . ($tur == 'rom' ? ' rom' : '');
				$ui && $a[] = $cihaz ? "$cihaz $ui" : "$ui $tur";
				$ad !== $cihaz && $a[] = $tur === 'rom' ? "$adt kurulumu" : "$adt yükleme";
				$cihaz && $a[] = $tur == 'rom' ? "$cihaz özel rom" : "$cihaz root";
			}
			else
			{
				$pc = strpos($o, 'program') !== false || strpos($o, 'driver') !== false || $pl === 'windows';
				array_push($a, $pc || preg_match('~\b(rom|modül|modülü|kernel|recovery|twrp)\b~u', $ad) ? "$ad indir" : "$ad apk indir", "$ad nedir", $surumlu ? "$ad v" . $s[2] : "$ad son sürüm", "$ad nasıl kullanılır", $pc ? "$ad kurulumu" : "$ad " . ($pl === 'android' || $pl === '' ? 'android' : $pl));
			}
		}
		else
		{
			$q = self::temizle($soru);
			$oz = self::oz($soru);
			$hata = preg_match('~hata|sorun|çalışm|açılm|yüklenm|gelm|görünm|bağlanm~u', $q);
			$kisaSoru = mb_strlen($q) <= $enUzun ? $q : '';
			if (preg_match('~nasıl|neden~u', $q) && $kisaSoru)
			{
				$a[] = $kisaSoru;
			}
			$bol = preg_match('~^(.*?\S+\s+olmadan|.*?\p{L}{3,}ken)\s+(.+)$~u', $q, $p) && ($as = self::oz($p[2])) !== '';
			$bol || $a[] = $oz;
			if (!$bol && $oz && !$var($oz) && $pl !== "")
			{
				$a[] = "$pl $oz";
			}
			$k = explode(' ', $oz);
			// "… olmadan / açıkken" kısmı ayrı bir arama cümlesidir: "root olmadan" + asıl iş
			if ($bol)
			{
				$a[] = ($var($as) ? '' : "$pl ") . $as;
				$kos = self::oz($p[1], 4);
				$a[] = $kos . ' ' . implode(' ', array_slice(explode(' ', $as), -3));
			}
			else if (count($k) > 3)
			{
				$a[] = ($var(implode(' ', array_slice($k, -3))) ? '' : "$pl ") . implode(' ', array_slice($k, -3));
			}
			$ad = self::fiilMi(explode(' ', $q)[count(explode(' ', $q)) - 1]) ? array_slice($k, 0, -1) : $k;
			!$bol && count($ad) >= 2 && count($ad) <= 4 && $a[] = implode(' ', $ad);
			$ad = array_values(array_filter($bol ? explode(' ', $as) : $ad, fn($w) => !in_array($w, self::FIIL, true) && !preg_match('~[^\s]{2,}(?:l[ae]|tir|t[iı]r|n|k|ş|ç|d)m[ae]$|[ıiuü]yor$~u', $w)));
			$ad = array_map(fn($w) => preg_replace('~(?<=[ıiuüae])n[ıiuü]n$~u', '', $w), $ad);
			// Sayı tamamlanmazsa sıraya girer: konunun adı geçen kısa öbekler
			$son = count($ad) >= 3 ? [implode(' ', array_slice($ad, 0, 3)), ($var(implode(' ', array_slice($ad, -3))) ? '' : "$pl ") . implode(' ', array_slice($ad, -3))] : [implode(' ', $ad)];
			$hata && $a[] = trim(preg_replace('~\s(çözümü|düzeltme)$~u', '', $oz)) . ' çözümü';
			$kalan = preg_replace('~^[\s?!|:()–-]+|[\s?!|:()–-]+$~u', '', mb_substr($baslik, mb_strlen($soru)));
			if ($kalan !== '')
			{
				$ek = self::oz($kalan, 4);
				$say = count(explode(' ', $ek));
				$say >= 2 && $a[] = ($var($ek) || $say > 3 ? '' : "$pl ") . $ek;
			}
		}

		// Sitede kullanılan yakın etiketler: aynı etiket sayfasında buluşan konular birbirini güçlendirir.
		$kb = self::kokler($baslik);
		$yakin = [];
		foreach ($havuz AS $h)
		{
			$kh = self::kokler($h);
			$ortak = count(array_intersect($kh, $kb));
			if (count($kh) >= 2 && $ortak === count($kh) && strpos(' ' . $tum . ' ', ' ' . $h) !== false)
			{
				$yakin[] = $h;
			}
		}
		usort($yakin, fn($p, $q) => count(self::kokler($q)) <=> count(self::kokler($p)));
		array_splice($a, 2, 0, array_slice($yakin, 0, 2));

		return self::sec(array_merge($a, $son), $adet, $enUzun, $nedir || $fark || $dosya || $surumlu);
	}

	/** Boş, çok uzun, tek harfli ve birbirinin aynısı olanlar elenir. */
	protected static function sec(array $a, int $adet, int $enUzun, bool $tek = true): array
	{
		$r = [];
		$gorulen = [];
		foreach ($a AS $s)
		{
			$s = trim(preg_replace('~\s+~u', ' ', $s), " \t\n-.,+");
			$kel = $s === '' ? 0 : count(explode(' ', $s));
			if (mb_strlen($s) < 4 || mb_strlen($s) > $enUzun || $kel > 8 || ($kel === 1 && (!$tek || mb_strlen($s) < 6 || in_array($s, self::PLATFORM, true))))
			{
				continue;
			}
			$k = explode(' ', $s);
			sort($k);
			$im = implode(' ', array_map(fn($w) => mb_substr($w, 0, 6), $k));
			if (isset($gorulen[$im]))
			{
				continue;
			}
			$gorulen[$im] = true;
			$r[] = $s;
			if (count($r) >= $adet)
			{
				break;
			}
		}
		return $r;
	}
}
