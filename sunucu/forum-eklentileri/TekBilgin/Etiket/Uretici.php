<?php

namespace TekBilgin\Etiket;

/** Konu başlığından, insanların aramada yazdığı biçimde anahtar cümleler çıkarır; Google önerileri verilirse konuya uyanları öne alır. */
class Uretici
{
	/** Edilgen soru fiili => arama biçimi ("değiştirilir" => "değiştirme"). Listede olmayanları fiil() kuralla çevirir. */
	const FIIL = ['kullanılır' => 'kullanımı', 'çalışır' => 'çalışma', 'girilir' => 'girme', 'yapılır' => 'yapma', 'edilir' => 'etme', 'alınır' => 'alma', 'bulunur' => 'bulma', 'olunur' => 'olma', 'yüklenir' => 'yükleme', 'anlaşılır' => 'anlama', 'yapabilirsiniz' => 'yapma', 'yaparım' => 'yapma', 'açarım' => 'açma', 'gelir' => 'gelme', 'olur' => 'olma', 'izlenir' => 'izleme', 'gizlenir' => 'gizleme', 'temizlenir' => 'temizleme', 'güncellenir' => 'güncelleme', 'engellenir' => 'engelleme'];
	/** Aramada işe yaramayan dolgu sözler. */
	const DOLGU = ['nasıl', 'neden', 'nedir', 'nelerdir', 'kesin', 'çözüm', 'çözümü', 'çözümleri', 'yöntem', 'yöntemi', 'yöntemleri', 'rehber', 'rehberi', 'adım', 'detaylı', 'ayrıntılı', 'anlatım', 'anlatımı', 'resimli', 'tüm', 'bütün', 'tam', 'en', 'iyi', 'güncel', 'yeni', 'hızlı kolay', 'kolay', 'kolayca', 'basit', 've', 'veya', 'ile', 'için', 'bir', 'bu', 'şu', 'da', 'de', 'mi', 'mı', 'mu', 'mü', 'ne', 'nerede', 'hangi', 'olarak', 'hakkında', 'gibi', 'daha', 'çok', 'türkçe', 'indir', 'sürüm', 'sürümler', 'sürümleri', 'özellikleri', 'avantajları', 'riskleri', 'ipuçları', 'yardım', 'yardımcı olun', 'lütfen', 'acil', 'merhaba', 'selam', 'arkadaşlar', 'her', 'şey', 'bilmeniz', 'gereken', 'gerekenler', 'yolu', 'yolları', 'işte', 'özelliği', 'özelliğini', 'özelliğinin', 'serisi', 'resmi', 'listesi', 'muhteşem', 'yapay', 'zeka', 'herhangi', 'devam', 'ediyor', 'eden', 'etmesini', 'gelişmiş', 'benzeri', 'çalışan', 'zaman', 'gelecek', 'aldı', 'oldu', 'belli', 'ama', 'fakat', 'muhtemel', 'olası', 'hangisini', 'hangisi', 'detaylar', 'hepsi', 'artık', 'sonra', 'önce', 'and', 'the', 'for', 'with', 'hak.', 'hk.', 'hk'];
	/** "Android telefonlarda" gibi aramada yazılmayan yer sözleri. */
	const YER = '~^(?:cihaz|telefon|akıllı|mobil cihaz)(?:lar)?(?:ı|ın|ını|ınız)?(?:n?da|n?dan|ın|a|na|nda|larda|ınızda|ınızdaki|daki)$|^serisinde$~u';
	const PLATFORM = ['android', 'ios', 'iphone', 'ipad', 'windows', 'mac', 'macos', 'linux', 'samsung', 'xiaomi', 'galaxy', 'chrome', 'pc', 'telefon', 'whatsapp', 'instagram', 'google', 'youtube', 'huawei', 'oppo', 'pixel'];

	/** Öneride başlıkta olmayan söz ancak buradaysa kabul edilir: konuyu değiştirmeyen arama niyetleri. */
	const NIYET = ['nedir', 'ne', 'demek', 'işe', 'yarar', 'nasıl', 'kullanılır', 'yapılır', 'açılır', 'kapatılır', 'yüklenir', 'kaldırılır', 'güvenli', 'mi', 'mı', 'apk', 'indir', 'indirme', 'uygulaması', 'programı', 'komutları', 'türkçe', 'kurulumu', 'yükleme', 'kurma', 'custom', 'rom', 'özel', 'alanı', 'kilidi', 'ayarı', 'ayarları', 'sorunu', 'çözümü', 'hatası', 'kapatma', 'açma', 'kaldırma', 'görme', 'bulma', 'gösterme', 'düzeltme', 'değiştirme', 'geri', 'getirme', 'yapma', 'yapmak', 'sınırsız', 'olmadan', 'gelmiyor', 'çalışmıyor', 'açılmıyor', 'görünmüyor', 'farkı', 'özellikleri', 'son', 'sürüm', 'android', 'telefonda'];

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
			$ing = !preg_match('~[çğıöşüÇĞİÖŞÜ]~u', $w) && (preg_match('~^[A-Z0-9.\-+]{2,}$~', $w) || preg_match('~^I(?!rak|rmak|slak|zgara|sparta|lgaz|lıca)[a-z]+$~', $w) || preg_match('~[a-z][A-Z]~', $w));
			return $ing ? strtolower($w) : self::kucuk($w);
		}, $s);
	}

	protected static function fiil(string $w): string
	{
		if (preg_match('~[ae]bilir$~u', $w))
		{
			return $w;
		}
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
	protected static function oz(string $s, int $n = 7): string
	{
		$c = [];
		foreach (explode(' ', self::temizle($s)) AS $w)
		{
			if ($w === '' || in_array($w, self::DOLGU, true) || preg_match(self::YER, $w) || preg_match('~^m[ıiuü](?:s[ıiuü]n[ıiuü]z|y[ıiuü]m|d[ıiuü]r)$|m[ae]l[ıi]$~u', $w))
			{
				continue;
			}
			// Haber fiili ("tanıtıldı", "alıyor") aramada yazılmaz; "sorununu" sözü "sorunu" olur
			if (preg_match('~\p{L}{4,}[dt][ıiuü]$|\p{L}{3,}yor$~u', $w) && !preg_match('~m[ıiuü]yor$~u', $w))
			{
				continue;
			}
			$w = preg_replace(['~(m[ae])n[ıi]n$~u', '~(\p{L}{3,}m[ae]m[ae])s[ıi](?:n[ıi])?$~u'], ['$1', '$1'], $w);
			$w = preg_match('~^(?:kanunu|oyunu|yakını|kadını|satını|altını|yayını)$|^sorun~u', $w) ? $w : preg_replace('~^(\p{L}{3,}[ıiuü])n[ıiuü]$~u', '$1', $w);
			$c[] = preg_match('~^(sorun|hata)[ıu]n(?:[ıu]n?)?$~u', $w, $z) ? $z[1] . ($z[1] === 'sorun' ? 'u' : 'sı') : self::fiil($w);
		}
		if (count($c) > $n)
		{
			// Sondaki fiil anlamı taşır: baştan ve sondan alınır ("… ısınma sorunu düzeltme" bölünmez).
			$son = preg_match('~^(?:sorunu|hatası|dışı)$~u', $c[count($c) - 2]) ? 3 : 2;
			$c = array_merge(array_slice($c, 0, max(1, $n - $son)), array_slice($c, -$son));
		}
		return implode(' ', array_values(array_unique($c)));
	}

	/** Sondan alınacak söz sayısı (eksi): "devre dışı bırakma" tek fiil sayılır. */
	protected static function birim(string $s, int $n): int
	{
		return -($n + (preg_match('~\sdevre dışı \S+$~u', $s) ? 1 : 0));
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
	 * @param string[] $oneri  Google arama önerileri
	 * @param string[] $eski   konunun eski etiketleri (yenilemede konuya uyanları korunur)
	 */
	public static function uret(string $baslik, string $onek = '', string $bolum = '', array $havuz = [], int $adet = 4, int $enUzun = 60, array $oneri = [], array $eski = []): array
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
		$destek = preg_match('~(?<!\p{L})(?:yardım|sorun|lütfen|acil)|[aeıiuü]m[ıiuü]yor~u', $tum) && !preg_match('~nasıl|neden|çöz|düzelt|bitir|gider~u', $tum);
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
		else if ($dosya || ($surumlu && !preg_match('~nasıl|neden|\?|rehber|yayınla|tanıt|güncelleme~ui', $baslik) && !preg_match('~haber|ipuç|nasıl|nedir|duyuru|fark~u', $o)))
		{
			$ad = self::temizle(preg_split('~[|(:]|\s[-–]\s~u', $surumlu ? $s[1] : $baslik)[0]);
			$ad = trim(preg_replace('~\b(v|android|apk|indir)\s*$~u', '', $ad)) ?: $ad;
			$ad = preg_replace('~^(.{4,}?)\s+için\s.*$~u', '$1', $ad);
			$ad = explode(' ', $ad);
			$ad = implode(' ', count($ad) > 7 ? array_slice($ad, 0, 3) : $ad);
			$cihaz = !preg_match('~redmi|poco|xiaomi|huawei|honor|oppo|realme|infinix|tecno~u', $tum) && preg_match('~(galaxy\s+)?\b((?:s|a|m|note|tab|z fold|z flip)\s?\d{1,2}[a-z]{0,2}(?:\s?(?:plus|ultra|fe|\+))?)(?![\p{L}\d])~u', $tum, $c) ? 'samsung galaxy ' . str_replace(' +', '+', trim($c[2])) : (preg_match('~\b((?:redmi|poco|xiaomi)(?:\s[a-z]*\d+\w*(?:\s(?:pro|ultra|plus))?)?)~u', $tum, $c) ? $c[1] : '');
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
			$bol || array_push($a, implode(' ', array_slice(explode(' ', $oz), self::birim($oz, 5))), $oz);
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
			else if (count($k) > 5)
			{
				$a[] = ($var(implode(' ', array_slice($k, $z = self::birim($oz, 4)))) ? '' : "$pl ") . implode(' ', array_slice($k, $z));
			}
			$ad = self::fiilMi(explode(' ', $q)[count(explode(' ', $q)) - 1]) ? array_slice($k, 0, -1) : $k;
			!$bol && count($ad) >= 2 && count($ad) <= 4 && $a[] = implode(' ', $ad);
			$ad = array_values(array_filter($bol ? explode(' ', $as) : $ad, fn($w) => !in_array($w, self::FIIL, true) && !preg_match('~[^\s]{2,}(?:l[ae]|tir|t[iı]r|n|k|ş|ç|d)m[ae]$|[ıiuü]yor$~u', $w)));
			$ad = array_map(fn($w) => preg_replace('~(?<=[ıiuüae])n[ıiuü]n$~u', '', $w), $ad);
			// Sayı tamamlanmazsa sıraya girer: konunun adı geçen kısa öbekler
			$son = count($ad) >= 3 ? [implode(' ', array_slice($ad, 0, 3)), ($var(implode(' ', array_slice($ad, -3))) ? '' : "$pl ") . implode(' ', array_slice($ad, -3))] : [implode(' ', $ad)];
			$hata && $a[] = trim(preg_replace('~\s(çözümü|çözme|düzeltme|giderme)$~u', '', $oz)) . ' çözümü';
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

		$on = $kisisel ? [] : self::uygun($oneri, $tum, self::kucuk($bolum), $o);
		$a = array_merge(array_slice($on, 0, 3), self::iyi($eski, $tum), $a, $son, array_slice($on, 3));
		return self::sec(array_values(array_filter($a, fn($s) => !self::ayni($s, $tum, self::temizle($soru)))), $adet, $enUzun, $nedir || $fark || $dosya || $surumlu);
	}

	/** Bütün sözlerin ilk beş harfi, sırasız: "mesajlar görme" ile "mesajları görme" aynı sayılır. */
	protected static function im(string $s): array
	{
		$k = array_map(fn($w) => mb_substr(self::fiil($w), 0, 5), array_filter(explode(' ', $s), fn($w) => $w !== '' && !in_array($w, ['ve', 'ile', 'için', 'bir', 'nasıl'], true)));
		sort($k);
		return array_values(array_unique($k));
	}

	/** Etiket başlığın kendisi ya da yalnız eki değişmiş hâli mi? */
	protected static function ayni(string $s, string $tum, string $soru): bool
	{
		foreach ([$tum, $soru] AS $b)
		{
			$ib = self::im($b);
			if ($s === $b || self::im($s) === $ib || (count($ib) >= 4 && !array_diff($ib, self::im($s))))
			{
				return true;
			}
		}
		return false;
	}

	/** "access" ile "accessories" aynı söz değildir: ek dört harfi geçmez. */
	protected static function yakin(string $w, string $metin): bool
	{
		foreach (explode(' ', $metin) AS $b)
		{
			if (mb_substr(self::fiil($b), 0, 5) === mb_substr(self::fiil($w), 0, 5) && abs(mb_strlen($b) - mb_strlen($w)) <= 4)
			{
				return true;
			}
		}
		return false;
	}

	/** Önerilerden konuyla gerçekten ilgili olanlar, en yakın olan önce. */
	protected static function uygun(array $oneri, string $tum, string $bolum, string $onek): array
	{
		$kb = self::im($tum . ' ' . $onek);
		$yer = self::im($bolum);
		$puan = [];
		foreach (array_values($oneri) AS $i => $s)
		{
			$s = self::temizle(strtr($s, ['ı̇' => 'i']));
			$say = count(explode(' ', $s));
			// "… çalışmıyor" yalnız konu bir sorunla ilgiliyse uyar
			if (preg_match('~m[ıiuü]yor$|sorunu|hatası~u', $s) && !preg_match('~sorun|hata|m[ıiuü]yor|mam[ae]|mem[ae]~u', $tum))
			{
				continue;
			}
			if ($say < 2 || $say > 6 || preg_match('~[^\p{Latin}\p{N}\s.+\-]~u', $s))
			{
				continue;
			}
			$ortak = 0;
			$ek = 0;
			foreach (explode(' ', $s) AS $w)
			{
				$k = mb_substr(self::fiil($w), 0, 5);
				if (in_array($k, $kb, true) && self::yakin($w, $tum . ' ' . $onek))
				{
					$ortak++;
				}
				else if (in_array($w, self::PLATFORM, true) ? in_array($k, $yer, true) : in_array($w, self::NIYET, true))
				{
					$ek++;
				}
				else
				{
					continue 2;
				}
			}
			if ($ortak < min(2, count(self::kokler($tum))) || $ek > 2)
			{
				continue;
			}
			$puan[$s] = max($puan[$s] ?? 0, $ortak * 2 + ($ek ? 1.5 : 0) - $i * 0.05);
		}
		arsort($puan);
		return array_keys($puan);
	}

	/** Arama önerisi istenecek kısa sözler: konunun özü, sonra daha kısası. */
	public static function tohum(string $baslik): array
	{
		$baslik = trim(html_entity_decode($baslik, ENT_QUOTES, 'UTF-8'));
		$ilk = trim(preg_split('~[?!|:(]|\s[-–]\s~u', $baslik)[0]);
		$k = array_values(array_filter(explode(' ', self::oz(mb_strlen($ilk) >= 8 ? $ilk : $baslik, 7)), fn($w) => $w !== '' && !preg_match('~^v?\d+(\.\d+)+$~', $w)));
		$t = [];
		foreach ([4, 3, 2] AS $n)
		{
			count($k) >= $n && $t[] = implode(' ', array_slice($k, 0, $n));
		}
		// "android ..." ile başlayan başlıkta asıl konu ikinci sözden başlar
		if (count($k) >= 3 && in_array($k[0], self::PLATFORM, true))
		{
			$t[count($t) - 1] = implode(' ', array_slice($k, 1, 2));
		}
		return $t ?: ($k ? [$k[0]] : []);
	}

	/** Eski etiketlerden iki ile altı sözlü olup sözlerinin çoğu başlıkta geçenler. */
	protected static function iyi(array $eski, string $tum): array
	{
		$kb = self::im($tum);
		$r = [];
		foreach ($eski AS $s)
		{
			$s = self::temizle(preg_replace('~(?<!\p{L})ı(?=n(?:te|st|pu|tr))~u', 'i', $s));
			$w = array_filter(explode(' ', $s), 'strlen');
			$im = self::im($s);
			$ortak = count(array_intersect($im, $kb));
			count($w) >= 2 && count($w) <= 6 && $ortak >= min(2, count($kb)) && $ortak * 2 >= count($im) && $r[] = $s;
		}
		return $r;
	}

	/** Boş, çok uzun, tek harfli ve birbirinin aynısı olanlar elenir. */
	protected static function sec(array $a, int $adet, int $enUzun, bool $tek = true): array
	{
		$r = [];
		$yedek = [];
		$gorulen = [];
		foreach ($a AS $s)
		{
			$s = preg_replace('~^(?:(?:ve|ile|için)\s+)+|(?:\s+(?:ve|ile|için|v))+$~u', '', trim(preg_replace('~(?:\s\+)?\s+~u', ' ', $s), " \t\n-.,"));
			$kel = $s === '' ? 0 : count(explode(' ', $s));
			if (mb_strlen($s) < 4 || mb_strlen($s) > $enUzun || $kel > 8 || ($kel === 1 && (!$tek || mb_strlen($s) < 6 || in_array($s, self::PLATFORM, true))))
			{
				continue;
			}
			$im = implode(' ', self::im(str_replace('apk indir', 'apk', $s)));
			// "3 helio g200", "15 16" gibi yarım öbekler etiket olmaz
			if (isset($gorulen[$im]) || preg_match('~(?:l[ae]r[ıi]n|m[ae]n[ıi]n)$~u', $s) || preg_match('~^\d+\.\d|\s(?:and|the|for|to|of|with|ama|ne|en)$|(?:lar|ler|telefon|cihaz)(?:[ıi]n)?d[ae]$|^(?:dan|den|and|to|of|ama)\s|^(?:yeni yöntem|kutlu olsun|(?:android|iphone) (?:ios|benzeri)|(?:iphone|android) (?:android|iphone))$~u', $s) || preg_match('~^\d{1,2}\s(?!ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)~u', $s) || preg_match_all('~\p{L}{2,}~u', $s) < min(2, $kel))
			{
				continue;
			}
			$gorulen[$im] = true;
			// Birinin içinde geçen kısa öbek sona kalır: etiketler aynı sözün dilimleri olmasın
			$dilim = false;
			foreach ($r AS $v)
			{
				$dilim = $dilim || strpos(" $v ", " $s ") !== false || (strpos(" $s ", " $v ") !== false && $kel - count(explode(' ', $v)) < 2 && !in_array(explode(' ', $s)[$kel - 1], self::NIYET, true));
			}
			$dilim ? $yedek[] = $s : $r[] = $s;
			if (count($r) >= $adet)
			{
				break;
			}
		}
		// Yarım öbekle sayı doldurulmaz: üç düzgün etiket yeter
		return array_slice(array_merge($r, $yedek), 0, max(count($r), min(3, $adet)));
	}
}
