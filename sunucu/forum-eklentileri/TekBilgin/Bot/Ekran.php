<?php

namespace TekBilgin\Bot;

/**
 * Galaxy S24 Ultra üstünde One UI ekranı çizer: ekran görüntüsü gibi düz, gerçek menü adlarıyla, dokunulacak yer kırmızıyla işaretli.
 * Ölçüler dp (360 genişlik), her dp iki piksel. Bilinen ekranların satırları MENU dizisindedir; bilinmeyen ekranda yalnız verilen satırlar yazılır.
 */
class Ekran extends Gorsel
{
	protected const EN = 360;
	protected const BOY = 780;
	protected const U = 2;
	protected const KIRMIZI = [229, 50, 45];

	/** Son çizilen işaretin ortası (dp); açıklama kartının çizgisi buraya bağlanır */
	protected static float $yer = 390;

	/** One UI Türkçe menüleri: ekran => [[ad, alt yazı, simge, renk], ...]; boş dizi yeni kart demektir */
	protected const MENU = [
		'ayarlar' => [['Bağlantılar', 'Wi-Fi  •  Bluetooth  •  SIM yöneticisi', 'wifi', '3b82f6'], ['Bağlı cihazlar', 'Hızlı Paylaşım  •  Android Auto', 'tablet', '3b82f6'], [], ['Modlar ve Rutinler', 'Modlar  •  Rutinler', 'circle-check-big', '7c5cf0'], ['Sesler ve titreşim', 'Ses modu  •  Zil sesi', 'volume-2', 'e0559a'], ['Bildirimler', 'Durum çubuğu  •  Rahatsız etme', 'bell', 'f0693a'], [], ['Ekran', 'Parlaklık  •  Göz rahatlığı kalkanı', 'sun', '4caf50'], ['Pil', 'Güç tasarrufu  •  Şarj', 'battery-charging', '14a37f'], ['Duvar kağıdı ve stil', 'Duvar kağıtları  •  Renk paleti', 'palette', 'e0559a'], ['Ana ekran', 'Düzen  •  Uygulama simgesi rozetleri', 'layout-grid', '3b82f6'], ['Kilit ekranı ve AOD', 'Ekran kilidi türü  •  Always On Display', 'lock', '7c5cf0'], [], ['Güvenlik ve gizlilik', 'Biyometri  •  İzin yöneticisi', 'shield-check', '2563eb'], ['Konum', 'Konum istekleri', 'map-pin', '16a34a'], ['Google', 'Google hizmetleri', 'globe', '4285f4'], ['Gelişmiş özellikler', 'S Pen  •  Yan tuş', 'zap', 'f59e0b'], ['Cihaz bakımı', 'Depolama  •  RAM', 'battery-charging', '14a37f'], ['Uygulamalar', 'Varsayılan uygulamalar  •  Uygulama ayarları', 'layers', '3b82f6'], [], ['Genel yönetim', 'Dil ve klavye  •  Tarih ve saat', 'settings', '64748b'], ['Erişilebilirlik', 'TalkBack  •  Görünürlük geliştirmeleri', 'user-round', '16a34a'], ['Yazılım güncelleme', 'İndir ve yükle', 'download', '7c5cf0'], ['Telefon hakkında', 'Durum  •  Yasal bilgiler  •  Telefon adı', 'smartphone', '64748b'], ['Geliştirici seçenekleri', 'USB hata ayıklama  •  OEM kilidi', 'code', '64748b']],
		'telefon hakkında' => [['Durum bilgileri'], ['Yasal bilgiler'], ['Yazılım bilgileri'], ['Pil bilgileri']],
		'yazılım bilgileri' => [['One UI sürümü'], ['Android sürümü'], ['Google Play sistemi güncellemesi'], ['Ana bant sürümü'], ['Kernel sürümü'], ['Yapım numarası'], ['Android güvenlik yaması seviyesi']],
		'yazılım güncelleme' => [['İndir ve yükle'], ['Wi-Fi üzerinden otomatik indir', 'Kablosuz ağa bağlandığında güncellemeleri kendiliğinden indir.', '', '', 1], ['Son güncelleme']],
		'geliştirici seçenekleri' => [['Açık', '', '', '', 2], [], ['Bellek'], ['Hata raporu'], ['Masaüstü yedekleme parolası'], ['Uyanık kal', 'Şarj olurken ekran hiçbir zaman uykuya geçmez.', '', '', 1], ['OEM kilidini açma', 'Önyükleyicinin kilidinin açılmasına izin ver.', '', '', 1], ['Çalışan hizmetler'], ['USB hata ayıklama', 'USB bağlandığında hata ayıklama modu.', '', '', 1], ['Kablosuz hata ayıklama', '', '', '', 1]],
		'bağlantılar' => [['Wi-Fi', '', '', '', 1], ['Bluetooth', '', '', '', 1], ['NFC ve temassız ödemeler', '', '', '', 1], [], ['Uçak modu', '', '', '', 1], [], ['SIM yöneticisi'], ['Mobil ağlar'], ['Veri kullanımı'], ['Mobil Erişim Noktası ve İnternet Paylaşımı'], [], ['Diğer bağlantı ayarları']],
		'genel yönetim' => [['Dil'], ['Uygulama dilleri'], ['Metinden sese'], ['Tarih ve saat'], [], ['Samsung Klavye ayarları'], ['Klavye listesi ve varsayılan'], ['Fiziksel klavye'], ['Fare ve dokunmatik yüzey'], [], ['Parolalar, geçiş anahtarları ve otomatik doldurma'], [], ['Sıfırla']],
		'sıfırla' => [['Tüm ayarları sıfırla'], ['Ağ ayarlarını sıfırla'], ['Erişilebilirlik ayarlarını sıfırla'], [], ['Fabrika verilerine sıfırla']],
		'pil' => [['Güç tasarrufu', '', '', '', 1], ['Arka planda kullanım sınırları'], ['Pil koruması'], ['Kablosuz güç paylaşımı'], [], ['Şarj ayarları'], ['Pil bilgileri']],
		'ekran' => [['Açık'], ['Karanlık'], [], ['Parlaklık'], ['Uyarlanabilir parlaklık', '', '', '', 1], ['Hareket akıcılığı'], ['Göz rahatlığı kalkanı', '', '', '', 1], [], ['Yazı tipi boyutu ve stili'], ['Ekran yakınlaştırması'], ['Ekran çözünürlüğü'], ['Tam ekran uygulamalar'], ['Ekran zaman aşımı'], ['Gezinti çubuğu']],
		'bildirimler' => [['Uygulama bildirimleri'], ['Kilit ekranı bildirimleri'], ['Bildirim açılır penceresi stili'], [], ['Rahatsız etme'], ['Gelişmiş ayarlar']],
		'cihaz bakımı' => [['Pil'], ['Depolama'], ['RAM'], [], ['Otomatik iyileştirme'], ['Yazılım güncelleme'], ['Tanılama']],
	];

	protected static function tt(int $k): string
	{
		return __DIR__ . '/varlik/Roboto-' . ['Regular', 'Medium', 'Bold'][$k] . '.ttf';
	}

	protected static function gen(string $t, float $p, int $k): int
	{
		$b = imagettfbbox($p, 0, self::tt($k), $t);
		return $b[2] - $b[0];
	}

	protected static function sigdir(string $t, float $p, int $k, int $en): string
	{
		if (self::gen($t, $p, $k) <= $en)
		{
			return $t;
		}
		while ($t !== '' && self::gen($t . '…', $p, $k) > $en)
		{
			$t = rtrim(mb_substr($t, 0, -1));
		}
		return $t . '…';
	}

	/** Yazı, punto dp cinsinden; $y yazının taban çizgisi. hiza: 0 sol, 1 orta, 2 sağ */
	protected static function y(\GdImage $i, string $t, float $dp, float $x, float $y, array $c, int $k = 0, int $hiza = 0, int $en = 0): void
	{
		$u = self::U;
		$p = $dp * $u * 0.75;
		if ($en)
		{
			$t = self::sigdir($t, $p, $k, $en * $u);
		}
		$x = $x * $u - ($hiza ? self::gen($t, $p, $k) / (3 - $hiza) : 0);
		imagettftext($i, $p, 0, (int) $x, (int) ($y * $u), self::renk($i, $c), self::tt($k), $t);
	}

	/** Uzun yazıyı en çok $sat satıra böler */
	protected static function bol(string $t, float $dp, int $k, int $en, int $sat): array
	{
		$p = $dp * self::U * 0.75;
		$l = [''];
		foreach (preg_split('~\s+~u', trim($t)) AS $s)
		{
			$n = count($l) - 1;
			$d = trim($l[$n] . ' ' . $s);
			if ($l[$n] !== '' && self::gen($d, $p, $k) > $en * self::U)
			{
				$l[] = $s;
			}
			else
			{
				$l[$n] = $d;
			}
		}
		if (count($l) > $sat)
		{
			$l = array_merge(array_slice($l, 0, $sat - 1), [implode(' ', array_slice($l, $sat - 1))]);
		}
		return array_map(fn($x) => self::sigdir($x, $p, $k, $en * self::U), $l);
	}

	protected static function k(\GdImage $i, float $x, float $y, float $x2, float $y2, float $r, array $c, int $s = 0): void
	{
		$u = self::U;
		self::yuvarlak($i, (int) ($x * $u), (int) ($y * $u), (int) ($x2 * $u), (int) ($y2 * $u), (int) ($r * $u), self::renk($i, $c, $s));
	}

	protected static function s(\GdImage $i, string $ad, float $x, float $y, float $b, array $c): void
	{
		$ad = is_file(__DIR__ . "/varlik/simge/$ad.png") ? $ad : 'settings';
		self::ikon($i, $ad, (int) ($x * self::U), (int) ($y * self::U), (int) ($b * self::U), $c);
	}

	protected static function norm(string $t): string
	{
		return trim(preg_replace('~[^\p{L}\d]+~u', ' ', mb_strtolower(strtr($t, ['I' => 'ı', 'İ' => 'i']))));
	}

	/** Aranan satırın listedeki yeri, yoksa -1 */
	protected static function bulSatir(array $l, string $h): int
	{
		$h = self::norm($h);
		foreach ([0, 1] AS $tur)
		{
			foreach ($l AS $n => $x)
			{
				$a = $x ? self::norm($x[0]) : '';
				if ($a !== '' && $h !== '' && ($tur ? (mb_strlen($h) > 3 && (str_contains(" $a ", " $h ") || str_contains(" $h ", " $a "))) : $a === $h))
				{
					return $n;
				}
			}
		}
		return -1;
	}

	/** Durum çubuğu: saat, kablosuz, çekim, pil */
	protected static function durum(\GdImage $i, array $c, int $r): void
	{
		self::y($i, sprintf('%02d:%02d', 9 + $r % 11, 10 + $r % 47), 13, 24, 23, $c, 1);
		self::s($i, 'wifi', 271, 11, 14, $c);
		foreach ([5, 7, 9, 12] AS $n => $h)
		{
			self::k($i, 290 + $n * 3.500, 24 - $h, 292 + $n * 3.500, 24, 0.5, $c);
		}
		self::k($i, 309, 12, 334, 25, 6, $c);
		self::y($i, (string) (41 + $r % 57), 10, 321.500, 22, array_sum($c) > 380 ? [20, 20, 22] : [255, 255, 255], 2, 1);
	}

	/** Dokunulacak yerin kırmızı işareti */
	protected static function isaret(\GdImage $i, float $x, float $y, float $x2, float $y2, float $r): void
	{
		$u = self::U;
		self::$yer = ($y + $y2) / 2;
		$k = (int) ceil(($y2 - $y + 6) * $u);
		$g = (int) ceil(($x2 - $x + 6) * $u);
		$m = self::katman($g, $k);
		self::yuvarlak($m, 0, 0, $g - 1, $k - 1, (int) ($r * $u), self::renk($m, self::KIRMIZI));
		imagealphablending($m, false);
		$bos = imagecolorallocatealpha($m, 0, 0, 0, 127);
		$t = (int) (2.600 * $u);
		$ic = max(2, (int) ($r * $u) - $t);
		for ($s = $t; $s < $k - $t; $s++)
		{
			$d = min($s - $t, $k - $t - 1 - $s);
			$b = $d < $ic ? (int) round($ic - sqrt($ic * $ic - ($ic - $d) ** 2)) : 0;
			imageline($m, $t + $b, $s, $g - $t - $b - 1, $s, $bos);
		}
		imagecopy($i, $m, (int) (($x - 3) * $u), (int) (($y - 3) * $u), 0, 0, $g, $k);
	}

	/** Bir adımın ekranı. $e: ekran, hedef, tur, satirlar (o ekrandaki öbür satırlar) */
	public static function telefon(array $e, bool $koyu, int $r): \GdImage
	{
		[$w, $h, $u] = [self::EN, self::BOY, self::U];
		$i = self::katman($w * $u, $h * $u);
		$z = $koyu ? [0, 0, 0] : [246, 246, 248];
		$kart = $koyu ? [23, 23, 26] : [255, 255, 255];
		$yz = $koyu ? [250, 250, 250] : [18, 18, 20];
		$gri = $koyu ? [160, 160, 166] : [118, 118, 124];
		$cz = $koyu ? [44, 44, 48] : [232, 232, 236];
		$mavi = $koyu ? [94, 145, 255] : [56, 114, 240];
		$tur = (string) ($e['tur'] ?? 'menu');
		$hedef = trim((string) ($e['hedef'] ?? ''));
		$ad = trim((string) ($e['ekran'] ?? '')) ?: 'Ayarlar';
		if ($tur === 'komut')
		{
			imagefilledrectangle($i, 0, 0, $w * $u, $h * $u, self::renk($i, [0, 0, 0]));
			self::durum($i, [240, 240, 240], $r);
			$yy = 58;
			foreach (self::bol('$ ' . $hedef, 14, 1, $w - 32, 8) AS $s)
			{
				self::y($i, $s, 14, 14, $yy, [236, 236, 236], 1);
				$son = self::gen($s, 14 * $u * 0.75, 1) / $u;
				$yy += 22;
			}
			self::k($i, 18 + $son, $yy - 34, 26 + $son, $yy - 18, 0, [236, 236, 236]);
			self::isaret($i, 8, 40, $w - 8, $yy - 12, 8);
			self::klavye($i, true, true);
			return $i;
		}
		if ($tur === 'tus')
		{
			// Kapalıya yakın kilit ekranı: tuşlar cihazın kenarında işaretlenir
			for ($y = 0; $y < $h; $y += 2)
			{
				imagefilledrectangle($i, 0, $y * $u, $w * $u, ($y + 2) * $u, self::renk($i, self::karis([20, 22, 34], [70, 62, 104], $y / $h)));
			}
			self::durum($i, [255, 255, 255], $r);
			self::s($i, 'lock', $w / 2 - 9, 74, 18, [255, 255, 255]);
			self::y($i, sprintf('%02d:%02d', 9 + $r % 11, 10 + $r % 47), 66, $w / 2, 170, [255, 255, 255], 1, 1);
			self::y($i, 'Salı, 14 Ekim', 16, $w / 2, 200, [235, 235, 240], 0, 1);
			self::y($i, 'Açmak için kaydırın', 14, $w / 2, $h - 70, [225, 225, 232], 0, 1);
			return $i;
		}
		imagefilledrectangle($i, 0, 0, $w * $u, $h * $u, self::renk($i, $z));
		self::durum($i, $yz, $r);
		$ana = self::norm($ad) === 'ayarlar';
		$bx = 24;
		if (!$ana)
		{
			imagesetthickness($i, 2 * $u);
			imageline($i, 27 * $u, 66 * $u, 20 * $u, 73 * $u, self::renk($i, $yz));
			imageline($i, 20 * $u, 73 * $u, 27 * $u, 80 * $u, self::renk($i, $yz));
			$bx = 42;
		}
		self::y($i, $ad, 21, $bx, 80.500, $yz, 2, 0, $w - $bx - 60);
		// Büyüteç
		imagesetthickness($i, 2 * $u);
		imagearc($i, ($w - 32) * $u, 71 * $u, 14 * $u, 14 * $u, 0, 360, self::renk($i, $yz));
		imageline($i, ($w - 27) * $u, 76 * $u, ($w - 22) * $u, 81 * $u, self::renk($i, $yz));
		$yy = 104;
		if ($tur === 'yazi')
		{
			self::k($i, 12, $yy, $w - 12, $yy + 48, 24, $kart);
			self::y($i, $hedef, 17, 30, $yy + 30, $yz, 0, 0, $w - 90);
			$g = min($w - 60, 32 + self::gen($hedef, 17 * $u * 0.75, 0) / $u);
			self::k($i, $g, $yy + 13, $g + 1.500, $yy + 35, 0, $mavi);
			self::isaret($i, 12, $yy, $w - 12, $yy + 48, 25);
			self::klavye($i, $koyu, false);
			return $i;
		}
		$l = null;
		foreach (self::MENU AS $a => $x)
		{
			if (self::norm($a) === self::norm($ad))
			{
				$l = $x;
			}
		}
		if ($l === null)
		{
			$l = array_map(fn($x) => array_map('trim', explode('|', (string) $x, 2)), array_slice(array_values(array_filter($e['satirlar'] ?? [], fn($x) => trim((string) $x) !== '')), 0, 8));
		}
		$n = $tur === 'dugme' ? -1 : self::bulSatir($l, $hedef);
		if ($n < 0 && $tur !== 'dugme' && $hedef !== '')
		{
			$n = min(count($l), 2);
			array_splice($l, $n, 0, [[$hedef, '', $ana ? 'settings' : '', '64748b']]);
		}
		if ($n >= 0 && $tur === 'anahtar')
		{
			$l[$n] += ['', '', '', '', 0];
			$l[$n][4] = 1;
		}
		// Hedef ekranın üst yarısına gelsin diye liste kaydırılır
		$boy = fn($x) => !$x ? 12 : (empty($x[1]) ? 58 : 70);
		$ust = array_sum(array_map($boy, array_slice($l, 0, max(0, $n))));
		$bas = 0;
		while ($n >= 0 && $ust > 400 && $bas < $n)
		{
			$ust -= $boy($l[$bas++]);
		}
		while ($bas < count($l) && !$l[$bas])
		{
			$bas++;
		}
		$hd = null;
		for ($q = $bas; $q < count($l) && $yy < $h; $q++)
		{
			if (!$l[$q])
			{
				$yy += 12;
				continue;
			}
			$x = $l[$q] + ['', '', '', '', 0];
			$b = $boy($l[$q]);
			$ilk = $q === $bas || !$l[$q - 1];
			$son = $q === count($l) - 1 || !$l[$q + 1];
			self::k($i, 10, $yy, $w - 10, $yy + $b, 24, $kart);
			$ilk || self::k($i, 10, $yy, $w - 10, $yy + 26, 0, $kart);
			$son || self::k($i, 10, $yy + $b - 26, $w - 10, $yy + $b, 0, $kart);
			$sol = 26;
			if ($x[2] !== '')
			{
				imagefilledellipse($i, 41 * $u, (int) (($yy + $b / 2) * $u), 30 * $u, 30 * $u, self::renk($i, self::rgb($x[3])));
				self::s($i, $x[2], 33, $yy + $b / 2 - 8, 16, [255, 255, 255]);
				$sol = 68;
			}
			$ilk || self::k($i, $sol, $yy, $w - 26, $yy + 0.5, 0, $cz);
			$g = $w - $sol - ($x[4] ? 92 : 28);
			if ($x[1] !== '')
			{
				self::y($i, $x[0], 17, $sol, $yy + 32, $yz, 1, 0, $g);
				self::y($i, $x[1], 12.500, $sol, $yy + 51, $gri, 0, 0, $g);
			}
			else
			{
				self::y($i, $x[0], 17, $sol, $yy + $b / 2 + 6, $yz, 1, 0, $g);
			}
			if ($x[4])
			{
				$ac = $q === $n || $x[4] === 2;
				$m = $yy + $b / 2;
				self::k($i, $w - 68, $m - 12, $w - 26, $m + 12, 12, $ac ? $mavi : ($koyu ? [84, 84, 90] : [180, 180, 186]));
				imagefilledellipse($i, (int) (($ac ? $w - 38 : $w - 56) * $u), (int) ($m * $u), 19 * $u, 19 * $u, self::renk($i, [255, 255, 255]));
			}
			if ($q === $n)
			{
				$hd = [10, $yy, $w - 10, $yy + $b, $ilk || $son ? 24 : 10];
			}
			$yy += $b;
		}
		if ($hd)
		{
			self::isaret($i, ...$hd);
			$o = ($hd[1] + $hd[3]) / 2;
			$tur === 'anahtar' ? self::ok($i, $w - 118, $o + 62, $w - 72, $o + 14) : self::ok($i, 190, $o + 84, 142, $o + 24);
		}
		if ($tur === 'dugme')
		{
			// Sayfanın altındaki tek düğme (One UI yerleşimi)
			$t = $h - 116;
			imagefilledrectangle($i, 0, ($t - 16) * $u, $w * $u, $h * $u, self::renk($i, $z));
			$g = min($w - 40, max(180, self::gen($hedef, 17 * $u * 0.75, 2) / $u + 56));
			self::k($i, ($w - $g) / 2, $t, ($w + $g) / 2, $t + 48, 24, $mavi);
			self::y($i, $hedef, 17, $w / 2, $t + 30, [255, 255, 255], 2, 1, (int) $g - 24);
			self::isaret($i, ($w - $g) / 2, $t, ($w + $g) / 2, $t + 48, 26);
		}
		// Gezinti düğmeleri
		imagefilledrectangle($i, 0, ($h - 42) * $u, $w * $u, $h * $u, self::renk($i, $z));
		$c = self::renk($i, $yz);
		foreach ([-6, 0, 6] AS $x)
		{
			self::k($i, 92 + $x, $h - 28, 93.500 + $x, $h - 15, 0, $yz);
		}
		self::cerceve($i, $w / 2 - 7, $h - 28, $w / 2 + 7, $h - 14, 3.500, $yz, $z);
		imagesetthickness($i, (int) (1.500 * $u));
		imageline($i, 271 * $u, ($h - 28) * $u, 264 * $u, ($h - 21) * $u, $c);
		imageline($i, 264 * $u, ($h - 21) * $u, 271 * $u, ($h - 14) * $u, $c);
		return $i;
	}

	/** İçi dolu, kenarı çizgili kutu */
	protected static function cerceve(\GdImage $i, float $x, float $y, float $x2, float $y2, float $r, array $c, array $ic, float $k = 1.500): void
	{
		self::k($i, $x, $y, $x2, $y2, $r, $c);
		self::k($i, $x + $k, $y + $k, $x2 - $k, $y2 - $k, max(1, $r - $k), $ic);
	}

	/** Kırmızı ok: (x,y) noktasından (x2,y2) ucuna */
	protected static function ok(\GdImage $i, float $x, float $y, float $x2, float $y2): void
	{
		$u = self::U;
		$c = self::renk($i, self::KIRMIZI);
		$b = hypot($x2 - $x, $y2 - $y);
		[$dx, $dy] = [($x2 - $x) / $b, ($y2 - $y) / $b];
		$n = fn(float $ileri, float $yan) => [(int) (($x + $dx * $ileri - $dy * $yan) * $u), (int) (($y + $dy * $ileri + $dx * $yan) * $u)];
		imagefilledpolygon($i, array_merge($n(0, 0.8), $n($b - 14, 2.800), $n($b - 17, 8.500), $n($b, 0), $n($b - 17, -8.500), $n($b - 14, -2.800), $n(0, -0.8)), $c);
	}

	/** Türkçe Q klavye */
	protected static function klavye(\GdImage $i, bool $koyu, bool $terminal): void
	{
		[$w, $h, $u] = [self::EN, self::BOY, self::U];
		$t = $h - 262;
		$z = $koyu ? [26, 26, 29] : [236, 238, 242];
		$tus = $koyu ? [58, 58, 64] : [255, 255, 255];
		$yz = $koyu ? [245, 245, 245] : [20, 20, 22];
		imagefilledrectangle($i, 0, $t * $u, $w * $u, $h * $u, self::renk($i, $z));
		$l = ['1234567890', 'qwertyuıopğü', 'asdfghjklşi', 'zxcvbnmöç'];
		foreach ($l AS $n => $s)
		{
			$s = mb_str_split($s);
			$en = $n < 3 ? ($w - 8) / count($s) : 30;
			$x = $n < 3 ? 4 : 45;
			$y = $t + 12 + $n * 44;
			foreach ($s AS $q => $c)
			{
				self::k($i, $x + $q * $en + 2, $y, $x + ($q + 1) * $en - 2, $y + 38, 7, $tus);
				self::y($i, $c, 18, $x + ($q + 0.5) * $en, $y + 25, $yz, 0, 1);
			}
		}
		$y = $t + 12 + 3 * 44;
		self::k($i, 6, $y, 43, $y + 38, 7, $tus, 40);
		self::k($i, 317, $y, 354, $y + 38, 7, $tus, 40);
		self::y($i, '×', 20, 335.500, $y + 26, $yz, 1, 1);
		// Büyük harf oku
		imagefilledpolygon($i, array_map(fn($n) => (int) ($n * $u), [24.500, $y + 10, 33, $y + 19, 28, $y + 19, 28, $y + 27, 21, $y + 27, 21, $y + 19, 16, $y + 19]), self::renk($i, $yz));
		$y += 44;
		self::k($i, 6, $y, 56, $y + 38, 7, $tus, 40);
		self::y($i, '!#1', 15, 31, $y + 25, $yz, 0, 1);
		self::k($i, 62, $y, 92, $y + 38, 7, $tus);
		self::y($i, ',', 18, 77, $y + 23, $yz, 0, 1);
		self::k($i, 98, $y, 252, $y + 38, 7, $tus);
		self::y($i, 'Türkçe', 13, 175, $y + 24, $yz, 0, 1);
		self::k($i, 258, $y, 288, $y + 38, 7, $tus);
		self::y($i, '.', 18, 273, $y + 23, $yz, 0, 1);
		self::k($i, 294, $y, 354, $y + 38, 7, $terminal ? $tus : [56, 114, 240], $terminal ? 40 : 0);
		self::y($i, $terminal ? 'Enter' : 'Ara', 14, 324, $y + 24, $terminal ? $yz : [255, 255, 255], 1, 1);
	}

	/** Galaxy S24 Ultra ana ekranı (kapaklar için) */
	public static function ana(int $r, array $a, array $b): \GdImage
	{
		[$w, $h, $u] = [self::EN, self::BOY, self::U];
		$i = self::katman($w * $u, $h * $u);
		for ($y = 0; $y < $h * $u; $y++)
		{
			imageline($i, 0, $y, $w * $u, $y, self::renk($i, self::karis(self::karis([14, 16, 30], $a, 0.45), self::karis([14, 16, 30], $b, 0.62), $y / $h / $u)));
		}
		$ak = [255, 255, 255];
		foreach ([[0.95, 0.24, 520], [0.05, 0.62, 640], [0.8, 0.98, 700]] AS $q => [$x, $y, $c])
		{
			imagefilledellipse($i, (int) ($x * $w * $u), (int) ($y * $h * $u), $c, $c, self::renk($i, $q === 1 ? $a : $b, 100));
		}
		self::durum($i, $ak, $r);
		self::y($i, sprintf('%02d:%02d', 9 + $r % 11, 10 + $r % 47), 60, $w / 2, 150, $ak, 1, 1);
		self::y($i, 'Salı, 14 Ekim', 15, $w / 2, 178, $ak, 0, 1);
		self::k($i, 20, 330, $w - 20, 378, 24, $ak, 6);
		self::y($i, 'Google\'da ara', 15, 66, 359.500, [90, 94, 104]);
		self::y($i, 'G', 20, 42, 361, [66, 133, 244], 2, 1);
		$uy = [['Galaxy Store', 'gamepad-2', 'e0559a'], ['Galeri', 'image', 'e9406a'], ['Play Store', 'download', '16a34a'], ['Ayarlar', 'settings', '6b7a90'], ['Takvim', 'bell', '14a37f'], ['Müzik', 'music', '7c5cf0'], ['Haritalar', 'map-pin', '3b82f6'], ['Dosyalarım', 'folder', 'f59e0b'], ['', 'smartphone', '22b45a'], ['', 'message-square', '3b82f6'], ['', 'globe', '6d5bd0'], ['', 'camera', 'e5484d']];
		foreach ($uy AS $n => [$ad, $s, $c])
		{
			$x = 20 + ($n % 4) * 80 + 40;
			$y = [430, 530, 690][intdiv($n, 4)];
			self::k($i, $x - 28, $y, $x + 28, $y + 56, 18, self::rgb($c));
			self::s($i, $s, $x - 14, $y + 14, 28, $ak);
			$ad === '' || self::y($i, $ad, 12, $x, $y + 74, $ak, 0, 1);
		}
		return $i;
	}

	/** Galaxy S24 Ultra gövdesi: neredeyse dik köşeler, ince çerçeve, titanyum kenar, sağda ses ve güç tuşu. $bas: [aç, kıs, güç] işaretlenecek tuşlar */
	public static function s24(\GdImage $e, array $bas = []): \GdImage
	{
		$w = imagesx($e);
		$h = imagesy($e);
		[$k, $yan] = [20, 70];
		$gw = $w + 2 * $k;
		$i = self::katman($gw + $yan * 2, $h + 2 * $k);
		$ti = [150, 147, 141];
		foreach ([[0.185, 0.245], [0.247, 0.307], [0.36, 0.43]] AS $n => [$a, $b])
		{
			$y1 = (int) ($h * $a);
			$y2 = (int) ($h * $b);
			self::yuvarlak($i, $yan + $gw - 4, $y1, $yan + $gw + 6, $y2, 3, self::renk($i, [112, 110, 105]));
			if (!empty($bas[$n]))
			{
				$o = intdiv($y1 + $y2, 2);
				$c = self::renk($i, self::KIRMIZI);
				self::yuvarlak($i, $yan + $gw - 4, $y1, $yan + $gw + 8, $y2, 4, $c);
				imagefilledpolygon($i, [$yan + $gw + 14, $o, $yan + $gw + 40, $o - 20, $yan + $gw + 40, $o + 20], $c);
				imagefilledrectangle($i, $yan + $gw + 38, $o - 8, $yan + $gw + 66, $o + 8, $c);
			}
		}
		self::yuvarlak($i, $yan, 0, $yan + $gw - 1, $h + 2 * $k - 1, 34, self::renk($i, $ti));
		self::yuvarlak($i, $yan + 3, 3, $yan + $gw - 4, $h + 2 * $k - 4, 31, self::renk($i, [186, 183, 177]));
		self::yuvarlak($i, $yan + 9, 9, $yan + $gw - 10, $h + 2 * $k - 10, 26, self::renk($i, [6, 6, 8]));
		$r = 16;
		for ($y = 0; $y < $h; $y++)
		{
			$u = min($y, $h - 1 - $y);
			$g = $u < $r ? (int) round($r - sqrt($r * $r - ($r - $u) ** 2)) : 0;
			imagecopy($i, $e, $yan + $k + $g, $k + $y, $g, $y, $w - 2 * $g, 1);
		}
		// Ön kamera
		imagefilledellipse($i, $yan + intdiv($gw, 2), $k + 36, 24, 24, self::renk($i, [4, 4, 6]));
		imagefilledellipse($i, $yan + intdiv($gw, 2), $k + 36, 9, 9, self::renk($i, [26, 32, 52]));
		return $i;
	}

	/** Windows 11 penceresi: komutta uçbirim, öbürlerinde programın kendi adı ve dokunulacak düğme */
	public static function pencere(array $e, int $r): \GdImage
	{
		$u = self::U;
		[$w, $h] = [520, 330];
		$i = self::katman($w * $u, $h * $u);
		$ko = $e['tur'] === 'komut';
		$z = $ko ? [12, 12, 12] : [243, 243, 243];
		$ust = $ko ? [32, 32, 32] : [243, 243, 243];
		$c = $ko ? [235, 235, 235] : [28, 28, 30];
		self::k($i, 0, 0, $w - 0.5, $h - 0.5, 8, [150, 154, 162]);
		self::k($i, 0.5, 0.5, $w - 1, $h - 1, 8, $z);
		self::k($i, 0.5, 0.5, $w - 1, 32, 8, $ust);
		self::k($i, 0.5, 20, $w - 1, 32, 0, $ust);
		self::y($i, $ko ? 'Komut İstemi' : (string) $e['ekran'], 12.500, 14, 21, $c, 0, 0, 340);
		$q = self::renk($i, $c);
		imagesetthickness($i, 2);
		imageline($i, ($w - 112) * $u, 16 * $u, ($w - 102) * $u, 16 * $u, $q);
		imagerectangle($i, ($w - 68) * $u, 11 * $u, ($w - 58) * $u, 21 * $u, $q);
		imageline($i, ($w - 26) * $u, 11 * $u, ($w - 16) * $u, 21 * $u, $q);
		imageline($i, ($w - 16) * $u, 11 * $u, ($w - 26) * $u, 21 * $u, $q);
		$hedef = (string) $e['hedef'];
		if ($ko)
		{
			$y = 58;
			foreach (self::bol('C:\platform-tools>' . $hedef, 15, 0, $w - 36, 8) AS $s)
			{
				self::y($i, $s, 15, 14, $y, [236, 236, 236]);
				$y += 22;
			}
			self::isaret($i, 8, 39, $w - 9, $y - 13, 6);
			return $i;
		}
		$l = array_slice(array_values(array_filter($e['satirlar'] ?? [], fn($x) => trim((string) $x) !== '')), 0, 5);
		$dug = $e['tur'] === 'dugme';
		$n = $dug ? -1 : self::bulSatir(array_map(fn($x) => [$x], $l), $hedef);
		if (!$dug && $n < 0)
		{
			$n = min(1, count($l));
			array_splice($l, $n, 0, [$hedef]);
		}
		$y = 46;
		foreach ($l AS $s => $x)
		{
			self::k($i, 14, $y, $w - 15, $y + 40, 5, [255, 255, 255]);
			self::y($i, $x, 14.500, 28, $y + 25.500, [28, 28, 30], 0, 0, $w - 110);
			if ($e['tur'] === 'anahtar')
			{
				self::k($i, $w - 66, $y + 11, $w - 28, $y + 29, 9, $s === $n ? [0, 95, 184] : [150, 150, 156]);
				imagefilledellipse($i, ($s === $n ? $w - 38 : $w - 56) * $u, (int) (($y + 20) * $u), 12 * $u, 12 * $u, self::renk($i, [255, 255, 255]));
			}
			if ($s === $n)
			{
				$hd = $y;
			}
			$y += 45;
		}
		if (isset($hd))
		{
			self::isaret($i, 14, $hd, $w - 15, $hd + 40, 7);
		}
		if ($dug)
		{
			$g = max(110, self::gen($hedef, 14.500 * $u * 0.75, 1) / $u + 40);
			self::k($i, $w - 20 - $g, $h - 52, $w - 20, $h - 18, 5, [0, 95, 184]);
			self::y($i, $hedef, 14.500, $w - 20 - $g / 2, $h - 30, [255, 255, 255], 1, 1);
			self::isaret($i, $w - 20 - $g, $h - 52, $w - 20, $h - 18, 7);
		}
		return $i;
	}

	/** Tuş adından basılacak tuşlar: [ses açma, ses kısma, güç] */
	protected static function tuslar(string $h): array
	{
		$t = self::norm($h);
		return [(bool) preg_match('~ses.{0,12}(aç|yük|art)|volume up~u', $t), (bool) preg_match('~ses.{0,12}(kıs|azalt|düş)|volume down~u', $t), (bool) preg_match('~güç|power|yan tuş|kapatma tuş~u', $t)];
	}

	/** Adımın cihaz içindeki hâli */
	public static function adim(array $x, bool $pc, bool $koyu, int $r): \GdImage
	{
		return $pc ? self::pencere($x, $r) : self::s24(self::telefon($x, $koyu, $r), $x['tur'] === 'tus' ? self::tuslar($x['hedef']) : []);
	}

	protected const KART = ['bilgi' => ['2f6fed', 'message-square', 'Bilgi'], 'ipucu' => ['7a4fd0', 'lightbulb', 'İpucu'], 'dikkat' => ['e2483d', 'triangle-alert', 'Dikkat'], 'oneri' => ['3a9d3a', 'circle-check-big', 'Öneri']];
	protected const ADIM = ['3a9d3a', 'f07a1c', '2f6fed'];

	protected static function buyuk(string $t): string
	{
		return mb_strtoupper(strtr($t, ['i' => 'İ', 'ı' => 'I']));
	}

	/** Kesik çizgi: noktalar arası dik köşeli yol, iki ucunda nokta */
	protected static function bag(\GdImage $i, array $p, array $c): void
	{
		$u = self::U;
		$k = self::renk($i, $c);
		for ($n = 1; $n < count($p); $n++)
		{
			[[$x, $y], [$x2, $y2]] = [$p[$n - 1], $p[$n]];
			$b = hypot($x2 - $x, $y2 - $y);
			for ($s = 0; $s < $b; $s += 7)
			{
				$t = min($b, $s + 4);
				imagesetthickness($i, (int) (1.500 * $u));
				imageline($i, (int) (($x + ($x2 - $x) * $s / $b) * $u), (int) (($y + ($y2 - $y) * $s / $b) * $u), (int) (($x + ($x2 - $x) * $t / $b) * $u), (int) (($y + ($y2 - $y) * $t / $b) * $u), $k);
			}
		}
		foreach ([$p[0], end($p)] AS [$x, $y])
		{
			imagefilledellipse($i, (int) ($x * $u), (int) ($y * $u), 7 * $u, 7 * $u, $k);
		}
	}

	/** Açıklama kartının yüksekliği ve satırları */
	protected static function kartOlc(array $k, float $g): array
	{
		$dar = $g < 330;
		[$b, $y] = $dar ? [13, 12.500] : [16, 15];
		$en = (int) ($g - ($dar ? 66 : 92));
		$bl = self::bol(self::buyuk($k['baslik']), $b, 2, $en, 2);
		$yl = self::bol($k['yazi'], $y, 0, $en, $dar ? 6 : 4);
		return ['bl' => $bl, 'yl' => $yl, 'b' => $b, 'y' => $y, 'h' => max($dar ? 58 : 72, count($bl) * ($b + 5) + count($yl) * ($y + 5.500) + 24)] + $k;
	}

	protected static function kart2(\GdImage $i, array $k, float $x, float $y, float $g): void
	{
		$c = self::rgb($k['renk']);
		$ak = [255, 255, 255];
		$dar = $g < 330;
		self::cerceve($i, $x, $y, $x + $g, $y + $k['h'], 10, self::karis($c, $ak, 0.6), self::karis($c, $ak, 0.93), 1.200);
		$r = $dar ? 19 : 25;
		$m = $x + ($dar ? 30 : 42);
		$o = $y + $k['h'] / 2;
		imagefilledellipse($i, (int) ($m * self::U), (int) ($o * self::U), $r * 2 * self::U, $r * 2 * self::U, self::renk($i, $c));
		if (isset($k['no']))
		{
			self::y($i, (string) $k['no'], $dar ? 20 : 26, $m, $o + ($dar ? 7 : 9), $ak, 2, 1);
		}
		else
		{
			self::s($i, $k['simge'], $m - $r * 0.55, $o - $r * 0.55, $r * 1.1, $ak);
		}
		$t = $x + ($dar ? 57 : 80);
		$yy = $y + ($k['h'] - count($k['bl']) * ($k['b'] + 5) - count($k['yl']) * ($k['y'] + 5.500)) / 2 + $k['b'];
		foreach ($k['bl'] AS $s)
		{
			self::y($i, $s, $k['b'], $t, $yy, self::karis($c, [0, 0, 0], 0.12), 2);
			$yy += $k['b'] + 5;
		}
		$yy += 1;
		foreach ($k['yl'] AS $s)
		{
			self::y($i, $s, $k['y'], $t, $yy, [45, 52, 66]);
			$yy += $k['y'] + 5.500;
		}
	}

	/** Beyaz zemin, köşelerde pastel biçimler ve nokta kümeleri */
	protected static function acikZemin(int $w, int $h, int $r): \GdImage
	{
		$u = self::U;
		$i = imagecreatetruecolor($w * $u, $h * $u);
		imagefilledrectangle($i, 0, 0, $w * $u, $h * $u, self::renk($i, [253, 254, 255]));
		$l = [['dff0d8', 'dbe8fd', 'fde8d3'], ['dbe8fd', 'fde8d3', 'dff0d8'], ['e8e0fa', 'dff0d8', 'dbe8fd'], ['fde8d3', 'dbe8fd', 'e8e0fa']][$r % 4];
		foreach ([[-0.02, -0.04, 330, 250], [1.03, 0.98, 420, 300], [-0.03, 1.05, 400, 190], [1.02, -0.06, 260, 190]] AS $n => [$x, $y, $g, $b])
		{
			$c = self::rgb($l[$n % 3]);
			imagefilledellipse($i, (int) ($x * $w * $u), (int) ($y * $h * $u), (int) ($g * 1.25 * $u), (int) ($b * 1.3 * $u), self::renk($i, self::karis($c, [255, 255, 255], 0.55)));
			imagefilledellipse($i, (int) ($x * $w * $u), (int) ($y * $h * $u), $g * $u, $b * $u, self::renk($i, $c));
		}
		foreach ([[28, 28, '8fbf7f'], [$w - 92, 26, '8aaee8'], [28, $h - 74, 'f0b27a']] AS [$x, $y, $c])
		{
			for ($n = 0; $n < 24; $n++)
			{
				imagefilledellipse($i, (int) (($x + $n % 6 * 11) * $u), (int) (($y + intdiv($n, 6) * 11) * $u), 3 * $u, 3 * $u, self::renk($i, self::rgb($c), 30));
			}
		}
		return $i;
	}

	/** Site adı, kalkan simgeleriyle */
	protected static function marka(\GdImage $i, float $x, float $y): void
	{
		$c = [58, 157, 58];
		self::cerceve($i, $x - 82, $y - 27, $x + 82, $y + 25, 11, [214, 222, 234], [255, 255, 255], 1);
		self::s($i, 'shield-check', $x - 62, $y - 21, 18, $c);
		self::s($i, 'shield-check', $x + 44, $y - 21, 18, $c);
		self::y($i, 'Tek Bilgin', 16, $x, $y - 6, [18, 24, 40], 2, 1);
		self::y($i, 'www.tkbilgin.com', 13.500, $x, $y + 14, [30, 38, 56], 1, 1);
	}

	/** Kartları verilen aralığa ortalayıp alt alta dizer. @return float[] her kartın orta yüksekliği */
	protected static function dik(\GdImage $i, array $k, float $x, float $g, float $ust, float $alt): array
	{
		$k = array_map(fn($a) => self::kartOlc($a, $g), $k);
		while (count($k) > 1 && array_sum(array_column($k, 'h')) + 12 * (count($k) - 1) > $alt - $ust)
		{
			array_pop($k);
		}
		$bos = min(26, ($alt - $ust - array_sum(array_column($k, 'h'))) / max(1, count($k)));
		$y = $ust + ($alt - $ust - array_sum(array_column($k, 'h')) - $bos * (count($k) - 1)) / 2;
		$l = [];
		foreach ($k AS $a)
		{
			self::kart2($i, $a, $x, $y, $g);
			$l[] = $y + $a['h'] / 2;
			$y += $a['h'] + $bos;
		}
		return $l;
	}

	/**
	 * Anlatım resmi, 1200x700: ekran görüntüsü, işaretli yer ve oraya bağlanan açıklama kartları.
	 * @param array $adim 1-3 adım
	 * @param array<int,array{tur:string,baslik:string,yazi:string}> $not bilgi, ipucu, dikkat, öneri kartları
	 */
	public static function dizi(string $baslik, array $adim, array $not, bool $pc, int $r): string
	{
		$u = self::U;
		[$w, $h] = [1200, 700];
		$adim = array_slice(array_values($adim), 0, $pc ? 2 : 3);
		$n = count($adim);
		$koyu = $r % 5 !== 4;
		$i = self::acikZemin($w, $h, $r);
		$ka = [];
		foreach ($adim AS $q => $x)
		{
			$ka[] = ['renk' => self::ADIM[($q + $r) % 3], 'no' => $q + 1, 'baslik' => $x['tur'] === 'komut' ? 'Komutu çalıştırın' : $x['hedef'], 'yazi' => $x['aciklama']];
		}
		$nk = [];
		foreach (array_slice($not, 0, 3) AS $x)
		{
			[$c, $s, $b] = self::KART[$x['tur'] ?? ''] ?? self::KART['bilgi'];
			trim($x['yazi'] ?? '') === '' || $nk[] = ['renk' => $c, 'simge' => $s, 'baslik' => trim($x['baslik'] ?? '') ?: $b, 'yazi' => $x['yazi']];
		}
		$bas = function (float $x, float $y, float $en, float $p) use ($i, $baslik)
		{
			$t = self::sigdir(self::buyuk($baslik), $p * self::U * 0.75, 2, (int) ($en * self::U));
			self::y($i, $t, $p, $x, $y, [20, 26, 44], 2, 1);
			self::k($i, $x - 36, $y + 12, $x, $y + 15, 1, [240, 122, 28]);
			self::k($i, $x, $y + 12, $x + 36, $y + 15, 1, [47, 111, 237]);
		};
		// Cihazı çizer; işaretin resimdeki yüksekliğini döndürür
		$koy = function (array $x, float $sol, float $ust, float $boy) use ($i, $pc, $koyu, $r): float
		{
			self::$yer = $pc ? 165 : 390;
			$e = self::adim($x, $pc, $koyu, $r);
			$o = $boy / imagesy($e);
			$g = imagesx($e) * $o;
			$pc ? self::golge($i, (int) ($sol * self::U), (int) ($ust * self::U), (int) (($sol + $g) * self::U), (int) (($ust + $boy) * self::U), 16, 30)
				: self::golge($i, (int) (($sol + 70 * $o) * self::U), (int) ($ust * self::U), (int) (($sol + $g - 70 * $o) * self::U), (int) (($ust + $boy) * self::U), 24, 30);
			imagecopyresampled($i, $e, (int) ($sol * self::U), (int) ($ust * self::U), 0, 0, (int) ($g * self::U), (int) ($boy * self::U), imagesx($e), imagesy($e));
			return $ust + (self::$yer * self::U + ($pc ? 0 : 20)) * $o;
		};
		if ($pc)
		{
			$g = $n === 1 ? 610 : 455;
			$boy = $g * 330 / 520;
			$bx = $n === 1 ? 60 : 50;
			$kx = $bx + $g + 60;
			$bas($w / 2, 58, 900, 24);
			$y = [];
			foreach ($adim AS $q => $x)
			{
				$y[] = $koy($x, $bx, $n === 1 ? 100 + (580 - $boy) / 2 : 92 + $q * ($boy + 12), $boy);
			}
			$l = self::dik($i, array_merge($ka, $nk), $kx, $w - $kx - 40, 95, 625);
			foreach ($y AS $q => $yy)
			{
				isset($l[$q]) && self::bag($i, [[$bx + $g + 4, $yy], [$kx - 28 + $q * 9, $yy], [$kx - 28 + $q * 9, $l[$q]], [$kx, $l[$q]]], self::rgb($ka[$q]['renk']));
			}
			self::marka($i, $w - 100, $h - 36);
		}
		else if ($n === 1)
		{
			$sag = $r % 2;
			$boy = 652;
			$g = 900 * $boy / 1600;
			$px = $sag ? $w - $g - 60 : 60;
			$kx = $sag ? 60 : $px + $g + 50;
			$kg = $w - $g - 170;
			$bas($kx + $kg / 2, 62, $kg, 27);
			$yy = $koy($adim[0], $px, 24, $boy);
			$l = self::dik($i, array_merge($ka, $nk), $kx, $kg, 100, 625);
			$k1 = $sag ? $px + 70 * $boy / 1600 - 4 : $px + $g - 70 * $boy / 1600 + 4;
			$k2 = $sag ? $kx + $kg : $kx;
			self::bag($i, [[$k1, $yy], [($k1 + $k2) / 2, $yy], [($k1 + $k2) / 2, $l[0]], [$k2, $l[0]]], self::rgb($ka[0]['renk']));
			self::marka($i, $sag ? $kx + 90 : $w - 100, $h - 36);
		}
		else if ($n === 2)
		{
			$boy = 590;
			$o = $boy / 1600;
			$g = 760 * $o;
			$bas($w / 2, 44, 1000, 23);
			$sut = [[$ka[0]], [$ka[1]]];
			foreach ($nk AS $q => $x)
			{
				$sut[$q % 2][] = $x;
			}
			foreach ([0, 1] AS $q)
			{
				$px = $q ? $w / 2 + 16 : $w / 2 - 16 - $g;
				$yy = $koy($adim[$q], $px - 70 * $o, 84, $boy);
				$l = self::dik($i, $sut[$q], $q ? 938 : 14, 248, 100, $q ? 620 : 660);
				[$k1, $k2] = $q ? [$px + $g + 4, 938] : [$px - 4, 262];
				$m = ($k1 + $k2) / 2;
				self::bag($i, [[$k1, $yy], [$m, $yy], [$m, $l[0]], [$k2, $l[0]]], self::rgb($ka[$q]['renk']));
			}
			self::marka($i, $w - 100, $h - 36);
		}
		else
		{
			$boy = 515;
			$o = $boy / 1600;
			$bas($w / 2, 44, 860, 23);
			foreach ($adim AS $q => $x)
			{
				$m = 205 + $q * 395;
				$koy($x, $m - 450 * $o, 76, $boy);
				$c = self::rgb($ka[$q]['renk']);
				imagefilledellipse($i, (int) (($m - 158) * $u), 632 * $u, 36 * $u, 36 * $u, self::renk($i, $c));
				self::y($i, (string) ($q + 1), 20, $m - 158, 639, [255, 255, 255], 2, 1);
				$l = self::bol($x['aciklama'], 15, 1, 290, 3);
				foreach ($l AS $z => $s)
				{
					self::y($i, $s, 15, $m - 130, 637 + ($z - (count($l) - 1) / 2) * 20, [34, 40, 56], 1);
				}
				if ($q < 2)
				{
					self::k($i, $m + 178, 328, $m + 198, 333, 2, $c);
					imagefilledpolygon($i, array_map(fn($v) => (int) ($v * $u), [$m + 196, 319, $m + 213, 330.500, $m + 196, 342]), self::renk($i, $c));
				}
			}
			self::marka($i, $w - 100, 40);
		}
		return self::kaydet($i, $w, $h);
	}

	/** Kapak zemini: ilk resmin renklerinden koyu geçiş, üstünde başlık */
	protected static function kapakZemin(\GdImage $k, string $yazi, string $alt, int $r, int $en): \GdImage
	{
		$i = imagecreatetruecolor(2400, 1400);
		// Resmin üst ve alt yarısının ortalama renginden koyu bir geçiş
		$m = imagecreatetruecolor(1, 2);
		$o = imagescale($k, 64, 64);
		imagecopyresampled($m, $o, 0, 0, 0, 0, 1, 2, 64, 64);
		[$ust, $alt2] = array_map(fn($y) => (fn($c) => self::karis([10, 12, 26], [$c >> 16 & 255, $c >> 8 & 255, $c & 255], 0.55))(imagecolorat($m, 0, $y)), [0, 1]);
		for ($y = 0; $y < 1400; $y++)
		{
			imageline($i, 0, $y, 2400, $y, self::renk($i, self::karis($ust, $alt2, $y / 1400)));
		}
		[$a, $v] = array_map([self::class, 'rgb'], self::VURGU[$r % 8]);
		$y = self::baslik($i, $yazi, '', 110, 170, $en, 700, 120, [255, 255, 255], [255, 255, 255]);
		$g = self::en($alt, 34, true) + 80;
		self::yuvarlak($i, 110, $y + 50, 110 + $g, $y + 132, 24, self::renk($i, $v));
		self::yaz($i, $alt, 34, 150, $y + 105, [255, 255, 255], true);
		self::imza($i, 2340, 1300, $a);
		return $i;
	}

	/** Duvar kâğıdı kapağı: resimler S24 Ultra'nın ya da bir ekranın üstünde */
	public static function vitrin(array $yol, bool $pc, string $yazi, string $alt, int $r): string
	{
		$o = imagecreatefromjpeg($yol[0]);
		$i = self::kapakZemin($o, $yazi, $alt, $r, $pc ? 900 : 960);
		$u = self::U;
		if ($pc)
		{
			foreach ([[$yol[2], 1500, 130, 760], [$yol[1], 1130, 330, 900], [$yol[0], 1290, 620, 960]] AS [$y, $x, $yy, $g])
			{
				$e = imagecreatefromjpeg($y);
				$h = (int) ($g * 9 / 16);
				self::golge($i, $x, $yy, $x + $g, $yy + $h, 14, 40);
				self::yuvarlak($i, $x - 10, $yy - 10, $x + $g + 10, $yy + $h + 10, 16, self::renk($i, [14, 14, 18]));
				imagecopyresampled($i, $e, $x, $yy, 0, 0, $g, $h, imagesx($e), imagesy($e));
			}
			return self::kaydet($i, 1200, 700);
		}
		foreach ([[$yol[2], 1880, 250, 440, false], [$yol[1], 1090, 250, 440, false], [$yol[0], 1455, 90, 530, true]] AS [$y, $x, $yy, $g, $saat])
		{
			$e = imagecreatefromjpeg($y);
			$k = imagecreatetruecolor(self::EN * $u, self::BOY * $u);
			imagecopyresampled($k, $e, 0, 0, 0, 0, self::EN * $u, self::BOY * $u, imagesx($e), imagesy($e));
			$or = imagecolorat($k, self::EN, 260);
			$ak = (($or >> 16 & 255) * 3 + ($or >> 8 & 255) * 6 + ($or & 255)) / 10 > 175 ? [20, 24, 34] : [255, 255, 255];
			self::durum($k, $ak, $r);
			if ($saat)
			{
				self::y($k, sprintf('%02d:%02d', 9 + $r % 11, 10 + $r % 47), 64, self::EN / 2, 150, $ak, 1, 1);
				self::y($k, 'Salı, 14 Ekim', 15, self::EN / 2, 180, $ak, 0, 1);
			}
			self::koy($i, self::s24($k), $x, $yy, $g);
		}
		return self::kaydet($i, 1200, 700);
	}

	/** Çıkartma kapağı: ilk altı çıkartma açık zeminde */
	public static function pano(array $yol, string $yazi, string $alt, int $r): string
	{
		$z = imagecreatetruecolor(64, 64);
		[$a, $b] = array_map([self::class, 'rgb'], self::VURGU[$r % 8]);
		imagefill($z, 0, 0, self::renk($z, $a));
		imagefilledrectangle($z, 0, 32, 63, 63, self::renk($z, $b));
		$i = self::kapakZemin($z, $yazi, $alt, $r + 3, 960);
		foreach (array_slice($yol, 0, 6) AS $n => $y)
		{
			$e = imagecreatefromwebp($y);
			imagecopyresampled($i, $e, 1120 + ($n % 3) * 410, 180 + intdiv($n, 3) * 480, 0, 0, 390, 390, 512, 512);
		}
		return self::kaydet($i, 1200, 700);
	}
}
