<?php

namespace TekBilgin\Urun;

/**
 * Cihaz bilgisini mağazanın herkese açık ürün sayfalarından okur. Adresler sitenin kendi haritasından gelir, robots.txt'nin
 * kapattığı sayfalara (arama, sıralama, sayfa numarası) girilmez, bir turda en çok birkaç sayfa istenir.
 */
class Oku
{
	const EV = 'https://www.vatanbilgisayar.com/';

	const MARKA = ['APPLE' => 'Apple', 'SAMSUNG' => 'Samsung', 'XIAOMI' => 'Xiaomi', 'HONOR' => 'Honor', 'VIVO' => 'Vivo', 'VİVO' => 'Vivo', 'OPPO' => 'Oppo', 'HUAWEI' => 'Huawei', 'TECNO' => 'Tecno', 'GENERAL MOBILE' => 'General Mobile', 'REALME' => 'Realme', 'MOTOROLA' => 'Motorola',
		'ASUS' => 'Asus', 'LENOVO' => 'Lenovo', 'MSI' => 'MSI', 'ACER' => 'Acer', 'HP' => 'HP', 'DELL' => 'Dell', 'CASPER' => 'Casper', 'MONSTER' => 'Monster', 'EXPER' => 'Exper'];

	/** Mağazanın alan adı => [bölüm, bizim adımız]. Sıra, sayfadaki sıradır. */
	const ALAN = [
		'telefon' => [
			'Ekran' => ['Ekran Boyutu (inch)' => 'Ekran boyutu', 'Ekran' => 'Panel', 'Çözünürlük (Piksel)' => 'Çözünürlük', 'Ekran Yenileme Hızı' => 'Yenileme hızı', 'Ekran / Gövde Oranı' => 'Ekran/gövde oranı', 'Ekran Özellikleri' => 'Ekran özellikleri'],
			'Performans' => ['İşlemci Türü' => 'İşlemci', 'İşlemci Hızı' => 'İşlemci hızı', 'İşlemci Sayısı' => 'Çekirdek', 'Mobil Ram Boyutu (GB)' => 'RAM', 'Dahili Hafıza' => 'Depolama', 'Arttırılabilir Hafıza' => 'Hafıza kartı', 'İşletim Sistemi' => 'İşletim sistemi', 'Yapay Zeka' => 'Yapay zekâ özellikleri'],
			'Kamera' => ['Kamera Çözünürlük' => 'Arka kamera', 'Arka Kamera Sayısı' => 'Arka kamera sayısı', 'Optik Zoom' => 'Optik yakınlaştırma', 'Digital Zoom' => 'Dijital yakınlaştırma', 'Arka Kamera Özelliği' => 'Arka kamera özellikleri', 'Video Kayıt Çözünürlüğü' => 'Video kaydı', 'Ağır Çekim Video Kaydı' => 'Ağır çekim', 'Ön Kamera Çözünürlüğü' => 'Ön kamera', 'Ön Kamera Özelliği' => 'Ön kamera özellikleri'],
			'Batarya' => ['Pil Gücü' => 'Batarya', 'Hızlı Şarj' => 'Hızlı şarj', 'Kablosuz Şarj' => 'Kablosuz şarj', 'Şarj Girişi' => 'Şarj girişi'],
			'Bağlantı' => ['Mobil Veri Hızı' => 'Mobil ağ', 'Wi-Fi' => 'Wi-Fi', 'Bluetooth' => 'Bluetooth', 'NFC' => 'NFC', 'GPS' => 'GPS', 'Çift Hat' => 'Çift hat', 'eSIM' => 'eSIM', 'Kulaklık Girişi' => 'Kulaklık'],
			'Tasarım' => ['Yükseklik' => 'Yükseklik', 'Genişlik' => 'Genişlik', 'Kalınlık' => 'Kalınlık', 'Ağırlık' => 'Ağırlık', 'Gövde Malzemesi (Kapak)' => 'Arka kapak', 'Gövde Malzemesi (Çerçeve)' => 'Çerçeve', 'Suya Dayanıklılık' => 'Suya dayanıklılık'],
			'Güvenlik ve diğer' => ['Parmak İzi Okuyucusu' => 'Parmak izi okuyucu', 'Yüz Tanıma' => 'Yüz tanıma', 'Sensörler' => 'Sensörler', 'Kutu İçeriği' => 'Kutu içeriği', 'Garanti' => 'Garanti'],
		],
		'bilgisayar' => [
			'Performans' => ['İşlemci' => 'İşlemci', 'İşlemci Nesli' => 'İşlemci nesli', 'İşlemci Hızı' => 'İşlemci hızı', 'İşlemci Çekirdek Sayısı' => 'Çekirdek', 'İşlemci Ön Bellek' => 'Ön bellek', 'Ram (Sistem Belleği)' => 'RAM', 'Ram Tipi' => 'RAM türü', 'Ram Hafıza Bus Hızı' => 'RAM hızı', 'Disk Kapasitesi' => 'Depolama', 'Disk Türü' => 'Depolama türü', 'Disk Desteği' => 'Depolama türü', 'Anakart' => 'Anakart'],
			'Ekran kartı' => ['Ekran Kartı Chipseti' => 'Ekran kartı', 'Ekran Kartı Tipi' => 'Türü', 'Ekran Kartı Hafızası' => 'Ekran kartı belleği', 'Ekran Kartı Bellek Tipi' => 'Bellek türü', 'Ekran Kartı Gücü (TGP)' => 'Güç (TGP)'],
			'Ekran' => ['Ekran Boyutu (inch)' => 'Ekran boyutu', 'Çözünürlük (Piksel)' => 'Çözünürlük', 'Panel Tipi' => 'Panel', 'Ekran Tipi' => 'Panel', 'Ekran Yenileme Hızı' => 'Yenileme hızı', 'Dokunmatik Ekran' => 'Dokunmatik ekran'],
			'Bağlantı' => ['USB teknolojisi ve sayısı' => 'USB', 'Bağlantı Özellikleri' => 'Bağlantılar', 'HDMI' => 'HDMI', 'Ethernet' => 'Ethernet', 'Wi-Fi' => 'Wi-Fi', 'Bluetooth Teknolojisi' => 'Bluetooth', 'Bluetooth versiyonu' => 'Bluetooth', 'Kart Yuvası' => 'Kart yuvası', 'Kulaklık Çıkışı' => 'Kulaklık çıkışı'],
			'Tasarım ve klavye' => ['Cihaz Ağırlığı' => 'Ağırlık', 'Ağırlık' => 'Ağırlık', 'Yükseklik' => 'Kalınlık', 'Genişlik' => 'Genişlik', 'Klavye Düzeni' => 'Klavye', 'Aydınlatmalı Klavye' => 'Aydınlatmalı klavye', 'Kamera' => 'Web kamerası'],
			'Diğer' => ['İşletim Sistemi' => 'İşletim sistemi', 'Pil Hücre Sayısı' => 'Pil', 'Hızlı Şarj' => 'Hızlı şarj', 'Parmak İzi Okuyucu' => 'Parmak izi okuyucu', 'Kullanım Amacı' => 'Kullanım amacı', 'Kutu İçeriği' => 'Kutu içeriği', 'Garanti' => 'Garanti'],
		],
	];

	/** @return array<string,array{0:int,1:string}> adres => [durum kodu, sayfa] */
	public static function al(array $l): array
	{
		$m = curl_multi_init();
		$h = [];
		foreach ($l AS $u)
		{
			$c = curl_init($u);
			curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3, CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_TIMEOUT => 18, CURLOPT_ENCODING => '',
				CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; TekBilginBot/1.0; +https://www.tkbilgin.com/)']);
			curl_multi_add_handle($m, $c);
			$h[$u] = $c;
		}
		do
		{
			curl_multi_exec($m, $n);
			curl_multi_select($m, 1);
		}
		while ($n);
		return array_map(fn($c) => [(int) curl_getinfo($c, CURLINFO_RESPONSE_CODE), (string) curl_multi_getcontent($c)], $h);
	}

	/** Site haritasındaki yeni cihaz adreslerini sıraya yazar */
	public static function harita(): int
	{
		$u = self::EV . 'sitemap.axd';
		[$k, $x] = self::al([$u])[$u];
		if ($k !== 200 || !preg_match_all('~<loc>(' . preg_quote(self::EV) . '[a-z0-9-]+\.html)</loc>~', $x, $m))
		{
			return -1;
		}
		$l = [];
		foreach (array_unique($m[1]) AS $a)
		{
			$t = self::tur(basename($a));
			$t && $l[] = ['ozet' => md5($a), 'adres' => $a, 'tur' => $t, 'renk' => '', 'surum' => ''];
		}
		return $l ? \XF::db()->insertBulk('xf_tb_urun_kaynak', $l, false, false, 'IGNORE') : 0;
	}

	protected static function tur(string $s): string
	{
		if (preg_match('~kilif|cam-|koruyucu|sarj-|kablo|aksesuar|gimbal|tutucu|canta|yenilenmis~', $s))
		{
			return '';
		}
		if (preg_match('~^(?!zhiyun|kingjoy|insta360).*(?:akilli-telefon|cep-telefonu)~', $s))
		{
			return 'telefon';
		}
		if (preg_match('~\baio\b|masaustu|imac|mac-mini|^(?:amd|intel)-(?:ryzen|r\d|core|i\d|ultra).*(?:rtx|gtx|rx|arc).*ram~', $s))
		{
			return 'masaustu';
		}
		return preg_match('~^(?:macbook|asus|msi|casper|acer|lenovo|hp|dell|monster|huawei|honor|exper|apple).*(?:ssd|\d(?:gb|tb))~', $s) && !preg_match('~tablet|monitor|telefon|ipad~', $s) ? 'laptop' : '';
	}

	protected static function sade(string $t): string
	{
		return trim(preg_replace('~\s+~u', ' ', html_entity_decode(strip_tags($t), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
	}

	/** Ürün sayfasından marka, ad, fiyat, stok ve özellikler. Tanınmayan sayfada null. */
	public static function coz(string $h, string $tur): ?array
	{
		$i = strpos($h, '"@type": "Product"');
		if ($i === false)
		{
			// Toplama sistemlerin sayfasında yapısal veri yoktur
			return $tur === 'masaustu' && preg_match('~og:title" content="([^"]+?) fiyatı,~u', $h, $m) && preg_match('~productPrice="(\d+)~', $h, $f) && (int) $f[1] > 5000
				? self::bilgisayar(['ad' => self::sade($m[1]), 'marka' => 'AMD', 'sku' => 0, 'fiyat' => (int) $f[1], 'stok' => 1, 'renk' => 'Siyah'], [], $tur) : null;
		}
		$p = substr($h, $i, 6000);
		$al = fn(string $a) => preg_match('~"' . $a . '": "((?:[^"\\\\]|\\\\.)*)"~', $p, $m) ? self::sade((string) json_decode('"' . $m[1] . '"')) : '';
		$ad = $al('name');
		preg_match('~"brand": \{[^}]*"name": "([^"]+)"~', $p, $m);
		$m = trim((string) json_decode('"' . ($m[1] ?? '') . '"'));
		$marka = self::MARKA[mb_strtoupper($m)] ?? $m;
		$fiyat = (int) $al('price');
		$ham = [];
		if (preg_match_all('~<td class="product-key[^>]*>(.*?)</td>\s*<td[^>]*>(.*?)</td>~s', $h, $m, PREG_SET_ORDER))
		{
			foreach ($m AS $x)
			{
				$a = self::sade($x[1]);
				$d = trim(self::sade(str_replace(['</p>', '<br>', '<br/>', '<br />', '</li>'], ', ', $x[2])), ' ,');
				if ($d !== '' && !preg_match('~^(?:belirtilmemi|paylaşılm|bilinmiyor|-$)~iu', $d) && !in_array($d, $ham[$a] ?? [], true))
				{
					$ham[$a][] = $d;
				}
			}
		}
		$v = array_map(fn($l) => implode(', ', $l), $ham);
		// "Yok" yazması çoğu zaman bilginin girilmediğini gösterir
		foreach (['Digital Zoom', 'İşlemci Hızı', 'Çözünürlük (Piksel)'] AS $a)
		{
			if (($v[$a] ?? '') === 'Yok')
			{
				unset($v[$a]);
			}
		}
		if ($ad === '' || $fiyat < 1000 || $marka === '')
		{
			return null;
		}
		$r = ['ad' => $ad, 'marka' => $marka, 'sku' => (int) $al('sku'), 'fiyat' => $fiyat, 'stok' => (int) (strpos($al('availability'), 'InStock') !== false), 'renk' => mb_substr(self::renkAd($v['Renk'] ?? ''), 0, 40)];
		return $tur === 'telefon' ? self::telefon($r, $v) : self::bilgisayar($r, $v, $tur);
	}

	protected static function renkAd(string $r): string
	{
		return trim(explode(',', $r)[0]);
	}

	/** "6.3 inch" => 6.3 */
	public static function sayi(string $t): float
	{
		return preg_match('~\d+(?:[.,]\d+)?~', $t, $m) ? (float) strtr($m[0], ',', '.') : 0.0;
	}

	protected static function bicim(string $a, string $d): string
	{
		$d = preg_replace(['~(\d+)[.,](\d+)\s*(?:inch|inç|")?$~iu', '~^(\d+)\s*(?:inch|")$~iu'], ['$1,$2', '$1'], $d) . (in_array($a, ['Ekran boyutu'], true) ? ' inç' : '');
		$d = preg_replace(['~\binch\b~iu', '~(\d)\s*gr\b~iu', '~(\d)(GB|TB|MP|W|Hz|mAh|mm|MHz)\b~u', "~\\s*Kg\\.?\\s*'?\\w* başlar\\.?~u", '~^(?:VAR|var|Evet)$~u', '~(?<=\d)\s*[xX]\s*(?=\d)~u', '~\s*Çekirdek$~u'], ['inç', '$1 g', '$1 $2', ' kg’dan başlar', 'Var', ' x ', ' çekirdek'], $d);
		$d = $a === 'Çekirdek' && ctype_digit($d) ? $d . ' çekirdek' : $d;
		$d = $a === 'Optik yakınlaştırma' || $a === 'Dijital yakınlaştırma' ? preg_replace('~\s*x$~i', ' kat', $d) : $d;
		return mb_substr(trim($d, " .,"), 0, 420);
	}

	protected static function grup(array $v, string $t): array
	{
		$g = [];
		foreach (self::ALAN[$t] AS $b => $l)
		{
			foreach ($l AS $k => $a)
			{
				if (isset($v[$k]) && !isset($g[$b][$a]) && !(preg_match('~^(?:Yok|Hayır)\.?$~u', $v[$k]) && in_array($a, ['HDMI', 'Güç (TGP)', 'Yapay zekâ özellikleri', 'Optik yakınlaştırma', 'Bağlantılar', 'Hızlı şarj'], true)))
				{
					$g[$b][$a] = self::bicim($a, $v[$k]);
				}
			}
		}
		return $g;
	}

	protected static function telefon(array $r, array $v): ?array
	{
		$m = trim(preg_replace('~\s+~u', ' ', $v['Cep Telefonu Modeli'] ?? ''));
		$soz = $r['marka'] === 'Apple' ? 'iPhone' : $r['marka'];
		$ek = preg_replace('~\s+(?:\d+\s*(?:gb)?\s*[/-]\s*)?\d+\s*(?:gb|tb).*$|\s+(?:4\.?5g\s+)?akıllı telefon.*$~iu', '', $r['ad']);
		// Mağazanın model alanı boş ya da çok genelse ürün adı kullanılır
		$m = mb_strlen($m) < 3 || mb_stripos($r['ad'], preg_replace('~^' . preg_quote($soz, '~') . '\s+~iu', '', $m)) === false ? $ek : $m;
		$m = preg_replace('~^(?:' . preg_quote($soz, '~') . '|apple)\s+~iu', '', trim($m));
		$m = preg_replace('~\s*\b\d+\s*(?:GB|TB)\b.*$~iu', '', $m);
		// Bellek ürün adında yazıyorsa o geçerlidir; özellik tablosunda bazen başka sürümünki durur
		if (preg_match('~\b(\d{1,2})\s*(?:gb)?\s*[/-]\s*(\d+)\s*(gb|tb)~i', $r['ad'], $x))
		{
			$v['Mobil Ram Boyutu (GB)'] = $x[1] . ' GB';
			$v['Dahili Hafıza'] = $x[2] . ' ' . strtoupper($x[3]);
		}
		if (preg_match('~telefon[\s-]+([\p{L} ]{3,40})$~iu', $r['ad'], $x))
		{
			$r['renk'] = trim($x[1]);
		}
		$v['Dahili Hafıza'] = preg_replace('~\s+~', ' ', $v['Dahili Hafıza'] ?? '');
		$s = [
			'ekran' => self::sayi($v['Ekran Boyutu (inch)'] ?? ''), 'hz' => self::sayi($v['Ekran Yenileme Hızı'] ?? ''), 'ram' => self::sayi($v['Mobil Ram Boyutu (GB)'] ?? ''),
			'depo' => self::gb($v['Dahili Hafıza']), 'mah' => self::sayi(str_replace('.', '', $v['Pil Gücü'] ?? '')), 'watt' => self::sayi($v['Hızlı Şarj'] ?? ''), 'mp' => self::sayi($v['Kamera Çözünürlük'] ?? ''), 'onmp' => self::sayi($v['Ön Kamera Çözünürlüğü'] ?? ''),
			'gram' => self::sayi($v['Ağırlık'] ?? ''), 'en' => self::sayi($v['Genişlik'] ?? ''), 'boy' => self::sayi($v['Yükseklik'] ?? ''), 'kalin' => self::sayi($v['Kalınlık'] ?? ''), 'kamera' => (int) self::sayi($v['Arka Kamera Sayısı'] ?? '1'),
			'g5' => (int) (stripos($v['Mobil Veri Hızı'] ?? '', '5G') !== false), 'nfc' => self::var($v['NFC'] ?? ''), 'esim' => self::var($v['eSIM'] ?? ''), 'kablosuz' => self::var($v['Kablosuz Şarj'] ?? ''),
			'cpu' => $v['İşlemci Türü'] ?? '', 'panel' => trim(preg_replace('~\s+Ekran$~iu', '', preg_split('~[,(]~', $v['Ekran'] ?? '')[0])), 'su' => $v['Suya Dayanıklılık'] ?? '',
		];
		if ($m === '' || !$s['ekran'] || count($v) < 12)
		{
			return null;
		}
		$ad = trim(preg_replace(['~v[iİ]vo~iu', '~\bFIND\b~', '~\s\d+\+$~'], ['Vivo', 'Find', ''], $soz . ' ' . $m));
		$grup = self::grup($v, 'telefon');
		return $r + ['model' => $ad, 'anahtar' => 'telefon|' . self::anahtar(preg_replace('~\b5g\b~i', '', $ad)), 'surum' => trim(($s['ram'] ? $s['ram'] . '/' : '') . self::gbYaz($s['depo'])), 'grup' => $grup, 's' => $s];
	}

	protected static function bilgisayar(array $r, array $v, string $tur): ?array
	{
		if ($tur === 'masaustu' && count($v) < 8)
		{
			$v = self::toplama($r['ad']) + $v;
		}
		$tek = trim(preg_replace('~\b(?:intel|amd)\b|[®™]~iu', '', $v['İşlemci Teknolojisi'] ?? ''));
		$no = trim(preg_replace('~^.*\s(?=\S*\d)~u', '', $v['İşlemci Numarası'] ?? ''));
		$cpu = trim($v['İşlemci'] ?? ($tek . ($no !== '' && mb_stripos($tek, $no) === false ? (preg_match('~i\d$~i', $tek) ? '-' : ' ') . $no : '')));
		$cpu = preg_replace('~\s+~', ' ', $cpu);
		$harici = (int) preg_match('~harici|rtx|gtx|\brx\b~iu', ($v['Ekran Kartı Tipi'] ?? '') . ' ' . ($v['Ekran Kartı Chipseti'] ?? ''));
		$gpu = trim(preg_replace('~\b(?:nvidia|geforce)\b|[®™]~iu', '', $v['Ekran Kartı Chipseti'] ?? ''));
		$gpu = preg_replace(['~\b(rtx|gtx|rx)\s*(?=\d)~i', '~(?<=\d)\s*ti\b~i'], ['$1 ', ' Ti'], $gpu);
		$gpu = preg_replace_callback('~\b(?:rtx|gtx|rx)\b~i', fn($x) => strtoupper($x[0]), $gpu);
		$cpu = preg_replace('~Ryzen 5 (?=[579][78]\d0X)~', 'Ryzen 7 ', $cpu);
		$gpu !== '' && $v['Ekran Kartı Chipseti'] = $gpu;
		$v['İşlemci'] = trim((preg_match('~core|pentium|celeron|ultra~i', $cpu) ? 'Intel ' : (preg_match('~ryzen|athlon~i', $cpu) ? 'AMD ' : '')) . $cpu);
		foreach (['Panel Tipi', 'Ekran Tipi'] AS $x)
		{
			if (isset($v[$x]) && !preg_match('~ips|oled|\btn\b|\bva\b|led|retina~i', $v[$x]))
			{
				unset($v[$x]);
			}
		}
		$s = [
			'ekran' => self::sayi($v['Ekran Boyutu (inch)'] ?? ''), 'hz' => self::sayi($v['Ekran Yenileme Hızı'] ?? ''), 'ram' => self::gb($v['Ram (Sistem Belleği)'] ?? ''), 'depo' => self::gb($v['Disk Kapasitesi'] ?? ''),
			'kg' => self::sayi($v['Cihaz Ağırlığı'] ?? ($v['Ağırlık'] ?? '')), 'cekirdek' => self::sayi($v['İşlemci Çekirdek Sayısı'] ?? ''), 'cpu' => $cpu, 'gpu' => $gpu, 'harici' => $harici, 'tgp' => self::sayi($v['Ekran Kartı Gücü (TGP)'] ?? ''),
			'vram' => $harici ? self::sayi($v['Ekran Kartı Hafızası'] ?? '') : 0, 'panel' => trim(explode(',', $v['Panel Tipi'] ?? ($v['Ekran Tipi'] ?? ''))[0]), 'win' => (int) (stripos($v['İşletim Sistemi'] ?? '', 'windows') !== false), 'aio' => (int) (bool) preg_match('~\baio\b|imac|all.in~i', $r['ad']),
		];
		$s['kg'] = $s['kg'] > 60 ? round($s['kg'] / 1000, 2) : $s['kg'];
		$m = trim(preg_replace('~^' . preg_quote($r['marka'], '~') . '\s+~iu', '', preg_split('~\s+(?=\d+\.?\s*nesil\b|nesil\b|intel\b|core\b|ultra\s?\d|ryzen\b|amd\b|[iİ]\d\b|m\d\b|snapdragon\b|r\d\b|rtx|\d+\s*gb|\d+\s*çekirdek)~iu', $r['ad'])[0]), ' -');
		$m = preg_replace(['~\bideapad\b~i', '~\bthinkpad\b~i', '~\bthinkbook\b~i', '~\bvivobook\b~i', '~\bzenbook\b~i', '~\bAio\b~i', '~\bmacbook\b~i', '~\brog\b~i', '~\btuf\b~i'], ['IdeaPad', 'ThinkPad', 'ThinkBook', 'Vivobook', 'Zenbook', 'AIO', 'MacBook', 'ROG', 'TUF'], $m);
		// Apple parça kodu yerine ekran boyu yazılır; rengi değişen aynı model tek konu olur
		$m = trim(preg_replace('~\s*\bM[A-Z0-9]{4}TU/A\b\s*~', ' ', $m)) . ($r['marka'] === 'Apple' && $tur === 'laptop' ? ' ' . (int) $s['ekran'] : '');
		if ($cpu === '' || !$s['ram'] || !$s['depo'] || ($tur === 'laptop' && !$s['ekran']))
		{
			return null;
		}
		if (preg_match('~^(?:amd|intel)$~i', $r['marka']) || $m === '' || preg_match('~^(?:amd|intel)\b~i', $m))
		{
			$m = 'Hazır Sistem';
			$r['marka'] = 'Toplama PC';
		}
		$ad = $r['marka'] === 'Toplama PC' ? $m : ($r['marka'] === 'Apple' ? 'Apple ' : $r['marka'] . ' ') . $m;
		// Toplama sistemler işlemci ve ekran kartına göre tek konuda birleşir, bellek ve disk seçenek olarak yazılır
		$pc = $r['marka'] === 'Toplama PC';
		$bellek = [self::gbYaz($s['ram']), self::gbYaz($s['depo'])];
		$ayirt = implode(', ', array_filter(array_merge([preg_replace('~^Core (?=i\d)~i', '', $cpu), $harici ? $gpu : ''], $pc ? [] : $bellek)));
		return $r + ['model' => "$ad ($ayirt)", 'anahtar' => $tur . '|' . self::anahtar("$ad $ayirt" . ($s['ekran'] ? ' ' . $s['ekran'] : '')), 'surum' => $pc ? implode(' / ', $bellek) : '', 'grup' => self::grup($v, 'bilgisayar'), 's' => $s];
	}

	/** Toplama bilgisayarların sayfasında tablo yoktur; parçalar ürün adında yazar */
	protected static function toplama(string $ad): array
	{
		$v = [];
		if (preg_match('~\b(?:(?:ryzen\s*|r)(\d)\s*(\d{4}\w*)|(?:core\s*)?i(\d)[\s-]*(\d{4,5}\w*)|(?:core\s*)?ultra\s*(\d)\s*(\d{3}\w*))~i', $ad, $m))
		{
			$v['İşlemci'] = !empty($m[1]) ? "Ryzen $m[1] $m[2]" : (!empty($m[3]) ? "Core i$m[3]-" . strtoupper($m[4]) : "Core Ultra $m[5] " . strtoupper($m[6]));
		}
		if (preg_match('~\b((?:rtx|gtx|rx)\s*\d{3,4}\s*(?:ti|super|xt)?(?:\s*super)?)\s*(?:(\d+)\s*gb)?~i', $ad, $m))
		{
			$v['Ekran Kartı Chipseti'] = trim(preg_replace(['~\s+~', '~\bti\b~i', '~\bsuper\b~i'], [' ', 'Ti', 'Super'], strtoupper(trim($m[1]))));
			$v['Ekran Kartı Tipi'] = 'Harici ekran kartı';
			!empty($m[2]) && $v['Ekran Kartı Hafızası'] = $m[2] . ' GB';
		}
		preg_match('~(\d+)\s*(gb|tb)\s*(?:nvme\s*|m\.?2\s*)*ssd~i', $ad, $m) && $v['Disk Kapasitesi'] = $m[1] . ' ' . strtoupper($m[2]) . '';
		$m && $v['Disk Türü'] = 'SSD';
		preg_match('~(\d+)\s*gb\s*(ddr\d)?\s*ram~i', $ad, $m) && $v['Ram (Sistem Belleği)'] = $m[1] . ' GB';
		!empty($m[2]) && $v['Ram Tipi'] = strtoupper($m[2]);
		preg_match('~\b([ABHXZ]\d{3}[A-Z]?)\b~', $ad, $m) && $v['Anakart'] = $m[1] . ' yonga setli';
		return $v;
	}

	protected static function var(string $t): int
	{
		return (int) ($t !== '' && !preg_match('~^yok~iu', $t));
	}

	public static function gb(string $t): float
	{
		return self::sayi($t) * (stripos($t, 'TB') !== false ? 1024 : 1);
	}

	public static function gbYaz(float $n): string
	{
		return $n >= 1000 ? round($n / 1024, 1) . ' TB' : (int) $n . ' GB';
	}

	public static function anahtar(string $t): string
	{
		return mb_substr(trim(preg_replace('~[^a-z0-9]+~', '-', strtr(mb_strtolower($t), ['ı' => 'i', 'ş' => 's', 'ğ' => 'g', 'ü' => 'u', 'ö' => 'o', 'ç' => 'c', '+' => '-plus'])), '-'), 0, 170);
	}
}
