<?php

namespace TekBilgin\Bot;

use XF\Entity\Forum;

/**
 * Multimedya konuları: duvar kâğıdı, zil sesi, çıkartma. Günde bir konu, tür sırayla değişir.
 * Bütün dosyaları bot kendisi üretir (Duvar, Ses, cikartma); telif sorunu olmaz, dış servise ve yapay zekâ kotasına gerek yoktur.
 */
class Medya
{
	public const BOLUM = ['mobil' => 30, 'pc' => 31, 'zil' => 32, 'cikartma' => 93, 'hareketli' => 30];
	protected const ADET = 8;
	/** Tür => ön ek numarası */
	protected const ONEK = ['mobil' => 9, 'pc' => 9, 'hareketli' => 28, 'zil' => 26, 'cikartma' => 27];

	/** Hazır hareketli duvar kâğıtları: her seri bir klasör */
	protected static function hareketliKlasor(): string
	{
		return \XF::getRootDirectory() . '/internal_data/tb_medya/hareketli';
	}

	/** stil => [ad, giriş, simge] */
	protected const DUVAR = [
		'dag' => ['Dağ ve Gün Batımı', 'Sisin içinde kat kat uzanan dağlar, ufka inen güneş ve en önde çam ormanı. Üst kısım sade bırakıldı; saat ve bildirimler rahat okunur.', 'sun'],
		'gece' => ['Gece ve Dolunay', 'Yıldızlı gökyüzü, dolunay ve karanlık dağ silüetleri. Koyu tonlar gece gözü yormaz, AMOLED ekranda pil dostudur.', 'zap'],
		'neon' => ['AMOLED Neon', 'Tam siyah zeminde ince neon çizgiler. AMOLED ekranda siyah bölgeler ışık vermediği için pil tüketimi azalır, çizgiler daha canlı görünür.', 'zap'],
		'dalga' => ['Yumuşak Dalgalar', 'Açıktan koyuya geçen katmanlı dalgalar. Simgelerin arkasında dikkat dağıtmayan, dingin bir zemin arayanlar için.', 'layers'],
		'gezegen' => ['Uzay ve Gezegen', 'Yıldızların ortasında tek başına bir gezegen; bazılarında halkası da var. Karanlık zemin widget ve simgeleri öne çıkarır.', 'globe'],
		'sehir' => ['Şehir Silüeti', 'Işıkları yanan yüksek binalar ve akşam göğü. Her resimde günün başka bir saati ve başka bir renk var.', 'layout-grid'],
		'kum' => ['Çöl ve Kum Tepeleri', 'Rüzgârın biçim verdiği kum tepeleri, sıcak ve soğuk renk seçenekleriyle. Alt kısmı koyu olduğu için uygulama simgeleri net görünür.', 'sun'],
		'motif' => ['Selçuklu Yıldızı Motifli', 'Sekiz köşeli Selçuklu yıldızından örülmüş çini deseni. Geleneksel süslemeyi ekrana taşımak isteyenler için sekiz ayrı renk takımı.', 'palette'],
		'renk' => ['Renk Geçişli Minimal', 'Desensiz, yumuşak renk geçişleri. Kalabalık ana ekranlarda simgeler ve yazılar en rahat bu tür zeminde okunur.', 'palette'],
		'bokeh' => ['Işık Yansımalı (Bokeh)', 'Karanlıkta süzülen yumuşak ışık yuvarlakları. Kilit ekranında özellikle hoş durur.', 'lightbulb'],
		'katman' => ['Kâğıt Kesme Katmanlı', 'Üst üste konmuş renkli kâğıt halkaları andıran, gölgeli ve derinlikli çizimler.', 'layers'],
	];

	/** [ad, giriş, dosya adı, beste ayarı] */
	protected const ZIL = [
		['Marimba Zil Sesleri', 'Tahta tuşların tok ve neşeli sesi. Kısa ezgiler, kalabalıkta kolay fark edilir ama kulağı tırmalamaz.', 'Marimba', ['calgi' => 'marimba', 'dizi' => 'major', 'hiz' => 116, 'tur' => 'ezgi']],
		['Kısa Bildirim Sesleri', 'Mesaj ve uygulama bildirimleri için bir iki saniyelik çan sesleri. Her uygulamaya ayrı ses vererek ekrana bakmadan kimin yazdığını anlayabilirsiniz.', 'Bildirim', ['calgi' => 'can', 'dizi' => 'major', 'hiz' => 100, 'tur' => 'bildirim', 'kok' => 72]],
		['Klasik Telefon Zil Sesleri', 'Ev telefonlarının metal çanından esinlenen, çalıp susan klasik ziller. Gürültülü yerde en kolay duyulan türdür.', 'Klasik Zil', ['calgi' => 'can', 'dizi' => 'major', 'hiz' => 100, 'tur' => 'telefon', 'kok' => 74]],
		['Bağlama Tınılı Hicaz Zil Sesleri', 'Telli çalgı tınısıyla Hicaz dizisinde kısa ezgiler. Bizden bir ses arayanlar için.', 'Hicaz', ['calgi' => 'tel', 'dizi' => 'hicaz', 'hiz' => 104, 'tur' => 'ezgi', 'kok' => 57]],
		['8 Bit Retro Oyun Zil Sesleri', 'Eski oyun konsollarını hatırlatan 8 bit ezgiler. Kısa, hızlı ve eğlenceli.', 'Retro', ['calgi' => 'kare', 'dizi' => 'minor', 'hiz' => 136, 'tur' => 'arpej', 'kok' => 64]],
		['Piyano Zil Sesleri', 'Sakin piyano ezgileri. İş yerinde ya da evde ani ve sert bir ses istemeyenler için.', 'Piyano', ['calgi' => 'piyano', 'dizi' => 'major', 'hiz' => 88, 'tur' => 'ezgi']],
		['Yükselen Alarm Sesleri', 'Kısık başlayıp yavaş yavaş yükselen alarm sesleri. Sabahları sıçratmadan uyandırır.', 'Alarm', ['calgi' => 'yumusak', 'dizi' => 'major', 'hiz' => 110, 'tur' => 'alarm', 'kok' => 67]],
		['Müzik Kutusu Zil Sesleri', 'Kurmalı müzik kutusu tınısında ince ve masalsı ezgiler.', 'Müzik Kutusu', ['calgi' => 'kutu', 'dizi' => 'major', 'hiz' => 108, 'tur' => 'ezgi', 'kok' => 72]],
		['Gitar Zil Sesleri', 'Akustik gitar tınısında, tek tek çekilen tellerle kurulmuş kısa ezgiler.', 'Gitar', ['calgi' => 'tel', 'dizi' => 'major', 'hiz' => 100, 'tur' => 'arpej', 'kok' => 55]],
		['Elektronik Zil Sesleri', 'Dijital tınılı, ritmik zil sesleri. Modern telefon arayüzlerine yakışır.', 'Elektronik', ['calgi' => 'elektrik', 'dizi' => 'dorian', 'hiz' => 124, 'tur' => 'arpej', 'kok' => 62]],
	];

	/** [ad, giriş, [emoji kodu => yazı]] */
	protected const CIKARTMA = [
		['Komik Cevaplar', 'Yazmaya üşenilen anlar için hazır cevaplar.', ['1f602' => 'Koptum!', '1f644' => 'Hadi canım', '1f926' => 'Yok artık!', '1f60e' => 'Hallederiz', '1f914' => 'Bi düşüneyim', '1f631' => 'Şaka mı bu?', '1f937' => 'Ne bileyim', '1f921' => 'Aynen aynen', '1f634' => 'Uyudum ben', '1f440' => 'Gördüm onu', '1f92f' => 'Beynim yandı', '1f643' => 'Çok normal']],
		['Günaydın ve İyi Geceler', 'Aile ve arkadaş grupları için her saate bir selam.', ['1f31e' => 'Günaydın!', '2615' => 'Kahve hazır', '1f950' => 'Kahvaltı?', '1f971' => 'Beş dakika daha', '1f324-fe0f' => 'Hayırlı sabahlar', '1f319' => 'İyi geceler', '1f634' => 'Tatlı rüyalar', '1f31f' => 'Güzel bir gün olsun', '1f917' => 'Selam!', '1f44b' => 'Görüşürüz', '1f375' => 'Çay koydum', '1f6cc' => 'Yatıyorum']],
		['Okul ve Sınav', 'Sınıf grubunun vazgeçilmezleri.', ['1f4da' => 'Ders mi vardı?', '1f4dd' => 'Sınav ne zaman?', '1f62d' => 'Çalışmadım', '1f913' => 'Çalıştığım yerden', '1f4af' => 'Yüz aldım!', '1f3c3' => 'Geç kaldım', '1f6cc' => 'Derse gelmiyorum', '1f389' => 'Tatil!', '1f9e0' => 'Kafam doldu', '1f4a4' => 'İlk ders...', '1f64f' => 'Notları atar mısın?', '1f393' => 'Mezunum!']],
		['Tebrik ve Kutlama', 'Doğum günü, bayram ve güzel haberler için.', ['1f382' => 'İyi ki doğdun!', '1f389' => 'Tebrikler!', '1f973' => 'Kutluyoruz', '1f36c' => 'İyi bayramlar', '1f490' => 'Senin için', '1f3c6' => 'Şampiyon', '1f44f' => 'Bravo!', '1f381' => 'Hediyen var', '2764-fe0f' => 'Nice yıllara', '1f64f' => 'Allah tamamına erdirsin', '1f37e' => 'Hayırlı olsun', '1f525' => 'Efsane!']],
		['Yemek ve Çay', 'Acıkanlar ve çayı eksik etmeyenler için.', ['1f375' => 'Çay var mı?', '1f355' => 'Pizza söyledim', '1f354' => 'Acıktım!', '1f60b' => 'Ellerine sağlık', '1f924' => 'Canım çekti', '1f32f' => 'Dürüm molası', '1f957' => 'Diyetteyim', '1f370' => 'Yarın başlarım', '1f37d-fe0f' => 'Sofra hazır', '1f349' => 'Karpuz kestim', '2615' => 'Kahve içelim', '1f922' => 'Çok yedim']],
		['Sevgi ve Dostluk', 'Sevdiğinize kısa ve tatlı mesajlar.', ['1f970' => 'Çok tatlısın', '1f618' => 'Öptüm', '2764-fe0f' => 'Seviyorum seni', '1f917' => 'Sarıl bana', '1f97a' => 'Özledim', '1f491' => 'Biz', '1f339' => 'Sana', '1f48c' => 'Mesajın var', '1f60d' => 'Bayıldım!', '1f91d' => 'Dostum', '1f622' => 'Küstüm', '1f49e' => 'Barışalım']],
		['Futbol ve Maç Günü', 'Maç sohbetleri için taraf tutmayan çıkartmalar.', ['26bd' => 'GOOOL!', '1f3df-fe0f' => 'Maç başlıyor', '1f624' => 'Ofsayt yok!', '1f7e5' => 'Kırmızı kart!', '1f7e8' => 'Uyarı aldın', '1f3c6' => 'Kupa bizim', '1f62d' => 'Son dakika...', '1f9e4' => 'Kaleci uçtu', '1f4fa' => 'Yayın dondu', '1f64c' => 'Kazandık!', '1f926' => 'O kaçar mı?', '1f945' => 'Direkten döndü']],
		['Teknoloji ve Telefon', 'Forum ahalisine özel: şarj, internet ve güncelleme dertleri.', ['1f50b' => 'Şarjım bitiyor', '1f4f1' => 'Yeni telefon!', '1f4f6' => 'Çekmiyor burası', '1f916' => 'Bot musun?', '1f41b' => 'Hata bende değil', '1f4be' => 'Yedek aldın mı?', '1f504' => 'Kapat aç düzelir', '1f4a5' => 'Tuğla oldu', '1f512' => 'Şifremi unuttum', '1f4bb' => 'Güncelleme geldi', '1f310' => 'Modeme reset at', '1f525' => 'Telefon yandı']],
	];

	protected const HAREKETLI = ['neon' => 'Neon Dalgalar', 'yildiz' => 'Yıldızlar Arasında Yolculuk', 'gezegen' => 'Dönen Gezegen', 'bokeh' => 'Süzülen Işıklar', 'aurora' => 'Kuzey Işıkları', 'deniz' => 'Ay Işığında Deniz'];

	/** Sıradaki konu: [tür, sıra, seri] ya da null. Aynı tür arka arkaya gelmez. */
	public static function sira(): ?array
	{
		$say = \XF::db()->fetchPairs("SELECT SUBSTRING_INDEX(SUBSTRING_INDEX(adres, ':', 2), ':', -1), COUNT(*) FROM xf_tb_bot_is WHERE adres LIKE 'medya:%' GROUP BY 1");
		$son = \XF::db()->fetchPairs("SELECT SUBSTRING_INDEX(SUBSTRING_INDEX(adres, ':', 2), ':', -1), MAX(tarih) FROM xf_tb_bot_is WHERE adres LIKE 'medya:%' GROUP BY 1");
		$l = ['mobil' => count(self::DUVAR), 'zil' => count(self::ZIL), 'pc' => count(self::DUVAR), 'cikartma' => count(self::CIKARTMA), 'hareketli' => count(glob(self::hareketliKlasor() . '/*', GLOB_ONLYDIR) ?: [])];
		foreach (['cikartma', 'hareketli'] AS $t)
		{
			if (($say[$t] ?? 0) >= $l[$t])
			{
				unset($l[$t]); // hazır olanlar bir kez kullanılır
			}
		}
		$en = null;
		foreach ($l AS $t => $n)
		{
			if ($en === null || ($son[$t] ?? 0) < ($son[$en] ?? 0))
			{
				$en = $t;
			}
		}
		$s = (int) ($say[$en] ?? 0);
		return [$en, $s % $l[$en], intdiv($s, $l[$en])];
	}

	/** Bugünün medya konusu açıldı mı, saati geldi mi */
	public static function bekliyor(): bool
	{
		$o = \XF::options();
		if (empty($o->tbKbMedya))
		{
			return false;
		}
		if (($z = Zaman::ozel()) && \XF::$time < $z[0] && $z[2])
		{
			$gelen = count(array_filter($z[2], fn($t) => $t <= \XF::$time));
			return (int) \XF::db()->fetchOne("SELECT COUNT(*) FROM xf_tb_bot_is WHERE adres LIKE 'medya:%' AND tarih >= ?", $z[1][0] ?? $z[2][0]) < $gelen;
		}
		$g = new \DateTime('now', new \DateTimeZone('Europe/Istanbul'));
		$g->setTime(0, 0);
		$gun = $g->getTimestamp();
		$saat = $gun + 16 * 3600 + crc32((string) $gun) % 10800; // 16.00-19.00 arası, her gün başka dakika
		return \XF::$time >= $saat && !\XF::db()->fetchOne("SELECT 1 FROM xf_tb_bot_is WHERE adres LIKE 'medya:%' AND tarih >= ?", $gun);
	}

	/** Üretilecek dosya sayısı */
	public static function adet(array $s): int
	{
		return match ($s[0])
		{
			'cikartma' => count(self::CIKARTMA[$s[1]][2]),
			'hareketli' => count(self::hareketli($s[1])),
			default => self::ADET,
		};
	}

	protected static function hareketli(int $q): array
	{
		$k = glob(self::hareketliKlasor() . '/*', GLOB_ONLYDIR) ?: [];
		return isset($k[$q]) ? (glob($k[$q] . '/*.mp4') ?: []) : [];
	}

	/** $n. dosyayı üretir. @return array{0:string,1:string,2:string} yol, dosya adı, görünen ad */
	public static function uret(array $s, int $n): array
	{
		[$t, $q, $seri] = $s;
		$no = $seri * self::ADET + $n;
		if ($t === 'cikartma')
		{
			$l = self::CIKARTMA[$q][2];
			$k = array_keys($l)[$n];
			return [self::cikartma((string) $k, $l[$k], $n), sprintf('cikartma-%02d.webp', $n + 1), $l[$k]];
		}
		if ($t === 'hareketli')
		{
			$y = self::hareketli($q)[$n];
			$d = \XF\Util\File::getTempFile();
			copy($y, $d);
			return [$d, 'tkbilgin-hareketli-' . ($q + 1) . '-' . ($n + 1) . '.mp4', self::HAREKETLI[preg_replace('~^\d+-|\.mp4$~', '', basename($y))] ?? 'Hareketli ' . ($n + 1)];
		}
		if ($t === 'zil')
		{
			[, , $ad, $a] = self::ZIL[$q];
			[$y, $sure] = Ses::beste($a, $no);
			return [$y, 'Tek Bilgin - ' . $ad . ' ' . ($no + 1) . '.wav', "$ad " . ($no + 1) . ' · ' . max(1, (int) round($sure)) . ' sn'];
		}
		$stil = array_keys(self::DUVAR)[$q];
		[$w, $h] = $t === 'pc' ? [2560, 1440] : [1440, 3120];
		// Renk takımı her resimde değişir: 12 takımla ortak böleni olmayan adım
		return [Duvar::ciz($stil, $w, $h, $no * 5 + $q * 7 + ($t === 'pc' ? 1000 : 0)), "tkbilgin-$stil-" . ($t === 'pc' ? 'pc-' : '') . ($no + 1) . '.jpg', self::DUVAR[$stil][0] . ' ' . ($no + 1)];
	}

	/** 512x512 saydam çıkartma: Microsoft Fluent simgesi (MIT) ve beyaz kenarlı yazı */
	protected static function cikartma(string $kod, string $yazi, int $r): string
	{
		$f = __DIR__ . '/varlik/Outfit_700Bold.ttf';
		$i = imagecreatetruecolor(1024, 1024);
		imagealphablending($i, false);
		imagefill($i, 0, 0, imagecolorallocatealpha($i, 255, 255, 255, 127));
		imagealphablending($i, true);
		$s = imagecreatefromwebp(__DIR__ . "/varlik/cikartma/$kod.webp");
		$b = 640;
		$m = imagecreatetruecolor($b, $b);
		imagealphablending($m, false);
		imagecopyresampled($m, $s, 0, 0, 0, 0, $b, $b, imagesx($s), imagesy($s));
		// Beyaz kenar: aynı biçimin beyazı çevresine basılır
		$g = imagecreatetruecolor($b, $b);
		imagealphablending($g, false);
		imagecopy($g, $m, 0, 0, 0, 0, $b, $b);
		imagefilter($g, IMG_FILTER_BRIGHTNESS, 255);
		for ($a = 0; $a < 32; $a++)
		{
			imagecopy($i, $g, (int) (192 + 20 * cos($a * M_PI / 16)), (int) (34 + 20 * sin($a * M_PI / 16)), 0, 0, $b, $b);
		}
		imagecopy($i, $m, 192, 34, 0, 0, $b, $b);
		$en = fn($t, $p) => (fn($k) => $k[2] - $k[0])(imagettfbbox($p, 0, $f, preg_replace('~ +~', '  ', $t)));
		$l = [$yazi];
		if ($en($yazi, 92) > 940 && str_contains($yazi, ' '))
		{
			$k = explode(' ', $yazi);
			$iyi = PHP_INT_MAX;
			for ($q = 1; $q < count($k); $q++)
			{
				$x = [implode(' ', array_slice($k, 0, $q)), implode(' ', array_slice($k, $q))];
				if (($z = max($en($x[0], 80), $en($x[1], 80))) < $iyi)
				{
					[$iyi, $l] = [$z, $x];
				}
			}
		}
		$p = count($l) > 1 ? 80 : 104;
		while (max(array_map(fn($x) => $en($x, $p), $l)) > 940)
		{
			$p -= 4;
		}
		$renk = [[230, 57, 70], [29, 78, 216], [234, 88, 12], [21, 128, 61], [124, 58, 237], [190, 24, 93]][$r % 6];
		$beyaz = imagecolorallocate($i, 255, 255, 255);
		$c = imagecolorallocate($i, ...$renk);
		foreach ($l AS $n => $x)
		{
			$x = str_replace(' ', '  ', $x); // kenar çizgisi sözcük arasını daraltır
			$xx = (int) (512 - $en($x, $p) / 2);
			$yy = (int) (count($l) > 1 ? 830 + $n * $p * 1.42 : 880);
			for ($a = 0; $a < 32; $a++)
			{
				imagettftext($i, $p, 0, (int) ($xx + 17 * cos($a * M_PI / 16)), (int) ($yy + 17 * sin($a * M_PI / 16)), $beyaz, $f, $x);
			}
			imagettftext($i, $p, 0, $xx, $yy, $c, $f, $x);
		}
		$k = imagecreatetruecolor(512, 512);
		imagealphablending($k, false);
		imagesavealpha($k, true);
		imagecopyresampled($k, $i, 0, 0, 0, 0, 512, 512, 1024, 1024);
		$d = \XF\Util\File::getTempFile();
		imagewebp($k, $d, 88);
		return $d;
	}

	/**
	 * Konuyu açar.
	 * @param array<int,array{0:string,1:string,2:string}> $d üretilen dosyalar
	 */
	public static function yayinla(array $s, array $d): ?int
	{
		[$t, $q, $seri] = $s;
		$u = Islem::yazarKullanici();
		/** @var Forum $f */
		$f = \XF::em()->find('XF:Forum', self::BOLUM[$t], 'Node');
		if (!$u || !$f)
		{
			return null;
		}
		// Kayıt konudan önce yazılır; iş iki kez çalışsa da ikinci konu açılmaz
		$adres = "medya:$t:$q:$seri";
		if (!\XF::db()->insert('xf_tb_bot_is', ['kaynak_id' => 0, 'adres' => $adres, 'adres_ozet' => md5($adres), 'kaynak_baslik' => 'Multimedya', 'baslik' => 'Multimedya', 'asama' => 'yayinda', 'tarih' => \XF::$time, 'sonraki' => 0, 'ozgunluk' => 100, 'thread_id' => 0, 'bilgi' => 'Botun kendi üretimi', 'veri' => ''], false, false, 'IGNORE'))
		{
			return null;
		}
		$hash = md5(\XF::generateRandomString(32));
		$koy = Islem::ekleyici($u, $hash);
		$n = count($d);
		$ek = $seri ? ' · ' . ($seri + 1) . '. Seri' : '';
		$zip = \XF\Util\File::getTempFile();
		$z = new \ZipArchive();
		$z->open($zip, \ZipArchive::CREATE | \ZipArchive::OVERWRITE);
		foreach ($d AS $x)
		{
			$z->addFile($x[0], $x[1]);
			$t === 'zil' || $z->setCompressionName($x[1], \ZipArchive::CM_STORE);
		}
		$z->close();
		$boy = number_format(filesize($zip) / 1048576, 1, ',', '.') . ' MB';
		$yol = array_column($d, 0);
		if ($t === 'mobil' || $t === 'pc')
		{
			$stil = array_keys(self::DUVAR)[$q];
			[$ad, $giris, $simge] = self::DUVAR[$stil];
			$pc = $t === 'pc';
			$olcu = $pc ? '2560 x 1440' : '1440 x 3120';
			$baslik = $pc ? "$ad PC Duvar Kağıtları: 2K, $n Adet$ek" : "$ad Telefon Duvar Kağıtları: QHD+, $n Adet$ek";
			$kapak = Ekran::vitrin($yol, $pc, "$ad Duvar Kağıtları", "$n adet · $olcu", $q + $seri);
			$bol = [
				'Duvar kağıtları' => '[CENTER]' . implode(' ', array_map(fn($x) => '[ATTACH width="' . ($pc ? 340 : 170) . 'px" alt="' . $x[2] . ($pc ? ' masaüstü' : ' telefon') . ' duvar kağıdı"]' . $koy($x[0], $x[1]) . '[/ATTACH]', $d)) . "[/CENTER]\nResme dokununca tam boyu açılır.",
				'Hepsini tek seferde indirin' => "[B]{$n} resim, tek dosya[/B] · $boy\n[ATTACH]" . $koy($zip, "tkbilgin-$stil-duvar-kagitlari" . ($pc ? '-pc' : '') . '.zip') . '[/ATTACH]',
				$pc ? 'Windows’ta nasıl ayarlanır?' : 'Telefonda nasıl ayarlanır?' => $pc
					? "[LIST=1]\n[*]Resmi bilgisayara kaydedin.\n[*]Dosyaya sağ tıklayıp [B]Masaüstü arka planı olarak ayarla[/B] seçeneğine basın.\n[*]Ekranı doldurmuyorsa [B]Ayarlar > Kişiselleştirme > Arka plan[/B] bölümünde sığdırma biçimini [B]Doldur[/B] yapın.\n[/LIST]"
					: "[LIST=1]\n[*]Resmi açıp telefona kaydedin.\n[*]Galeride resmi açın, üç nokta menüsünden [B]Duvar kağıdı olarak ayarla[/B] seçeneğine dokunun.\n[*]Kilit ekranını, ana ekranı ya da ikisini birden seçip onaylayın.\n[/LIST]\nMenünün adı telefonun markasına göre biraz değişebilir.",
				'Teknik bilgiler' => "[LIST]\n[*]Çözünürlük: [B]{$olcu}[/B] piksel\n[*]Dosya türü: JPEG\n[*]" . ($pc ? '16:9 ekranlara tam oturur, daha küçük ekranlarda da net görünür.' : 'Galaxy S24 Ultra ekranıyla aynı ölçüdedir, 1080 x 2340 ekranlı telefonlarda da kırpılmadan kullanılır.') . "\n[*]Resimler Tek Bilgin için çizildi; üzerinde yazı ya da filigran yoktur, kişisel kullanım için ücretsizdir.\n[/LIST]",
			];
			$etiket = $pc ? ['pc duvar kağıdı', mb_strtolower(strtr($ad, ['I' => 'ı', 'İ' => 'i'])) . ' duvar kağıdı', 'masaüstü arka planı', '2k duvar kağıdı'] : ['telefon duvar kağıdı', mb_strtolower(strtr($ad, ['I' => 'ı', 'İ' => 'i'])) . ' duvar kağıdı', 'android duvar kağıdı', 'galaxy s24 ultra duvar kağıdı'];
		}
		else if ($t === 'hareketli')
		{
			$giris = 'Ekranınız yaşasın: kısa ve kesintisiz dönen, sessiz video duvar kağıtları. Bitişi başına bağlandığı için kesinti görünmez.';
			$baslik = 'Hareketli Telefon Duvar Kağıtları: ' . $n . ' Adet' . ($q ? ' · ' . ($q + 1) . '. Seri' : '');
			$kare = array_slice(glob(dirname(self::hareketli($q)[0]) . '/*.jpg') ?: [], 0, 3);
			$resim = glob(dirname(self::hareketli($q)[0]) . '/*.jpg') ?: [];
			$onizle = function (string $ad) use ($resim): string
			{
				$g = \XF\Util\File::getTempFile(); // eklenen dosya taşınır, asıl kalsın
				copy($resim[(int) preg_replace('~^.*-(\d+)\.mp4$~', '$1', $ad) - 1], $g);
				return $g;
			};
			$kapak = Ekran::vitrin($kare, false, 'Hareketli Duvar Kağıtları', "$n adet · Video", $q + 2);
			$bol = [
				'Duvar kağıtları' => '[CENTER]' . implode("\n\n", array_map(fn($x) => "[B]{$x[2]}[/B]\n[ATTACH width=\"170px\" alt=\"{$x[2]} hareketli duvar kağıdı\"]" . $koy($onizle($x[1]), strtr($x[1], ['.mp4' => '.jpg'])) . "[/ATTACH]\n[ATTACH type=\"full\"]" . $koy($x[0], $x[1]) . '[/ATTACH]', $d)) . '[/CENTER]',
				'Hepsini tek seferde indirin' => "[B]{$n} video, tek dosya[/B] · $boy\n[ATTACH]" . $koy($zip, 'tkbilgin-hareketli-duvar-kagitlari-' . ($q + 1) . '.zip') . '[/ATTACH]',
				'Samsung telefonda nasıl ayarlanır?' => "[LIST=1]\n[*]Videoyu telefona indirin.\n[*]Galeride videoyu açın, üç nokta menüsünden [B]Duvar kağıdı olarak ayarla[/B] seçeneğine dokunun.\n[*][B]Kilit ekranı[/B] seçip onaylayın.\n[/LIST]\nSamsung videoyu yalnız kilit ekranında oynatır. Ana ekranda da hareket isterseniz Play Store’daki video duvar kağıdı uygulamalarından birini kullanabilirsiniz.",
				'Bilgi' => "[LIST]\n[*]Çözünürlük: [B]1080 x 2340[/B], saniyede 30 kare\n[*]Dosya türü: MP4, sessiz\n[*]Videolar Tek Bilgin için hazırlandı; filigran yoktur, kişisel kullanım için ücretsizdir.\n[/LIST]\nHareketli duvar kağıdı durağan olana göre biraz daha fazla pil harcar.",
			];
			$etiket = ['hareketli duvar kağıdı', 'canlı duvar kağıdı', 'video duvar kağıdı', 'samsung kilit ekranı videosu'];
		}
		else if ($t === 'zil')
		{
			[$ad, $giris] = self::ZIL[$q];
			$baslik = "$ad: $n Adet Ücretsiz$ek";
			$kapak = Gorsel::kapak(['yazi' => $ad, 'vurgu' => explode(' ', $ad)[0], 'alt' => "$n adet · Android ve iPhone", 'simge' => 'music', 'cihaz' => 'telefon', 'adim' => ['ekran' => 'Zil sesi', 'hedef' => $d[0][2], 'tur' => 'menu', 'satirlar' => array_column($d, 2)], 'ozellik' => [['simge' => 'music', 'yazi' => "$n zil sesi"], ['simge' => 'download', 'yazi' => 'Tek dosya'], ['simge' => 'circle-check-big', 'yazi' => 'Telifsiz']]], $q * 3 + $seri);
			$bol = [
				'Dinleyin ve indirin' => implode("\n", array_map(fn($x) => "[B]{$x[2]}[/B]\n[ATTACH type=\"full\"]" . $koy($x[0], $x[1]) . '[/ATTACH]', $d)),
				'Hepsini tek seferde indirin' => "[B]{$n} ses, tek dosya[/B] · $boy\n[ATTACH]" . $koy($zip, 'tkbilgin-' . \XF::app()->router('public')->prepareStringForUrl($ad, true) . '.zip') . '[/ATTACH]',
				'Samsung telefonda nasıl ayarlanır?' => "[LIST=1]\n[*]Sesi telefona indirin.\n[*][B]Ayarlar > Sesler ve titreşim > Zil sesi[/B] yolunu izleyin. Bildirim için [B]Bildirim sesi[/B] satırını açın.\n[*]Sağ üstteki [B]+[/B] simgesine dokunup indirdiğiniz sesi seçin.\n[/LIST]\nÖbür Android telefonlarda aynı ekranda [B]Dosyalardan seç[/B] ya da [B]Zil sesi ekle[/B] satırı bulunur.",
				'Bilgi' => 'Ezgiler Tek Bilgin için üretildi, bilinen bir şarkıdan alınmadı. Zil sesi, bildirim ya da alarm olarak ücretsiz kullanabilirsiniz. Dosyalar WAV türündedir; Android ek bir program istemeden açar.',
			];
			$etiket = ['telefon zil sesi', mb_strtolower(strtr($ad, ['I' => 'ı', 'İ' => 'i'])), 'ücretsiz zil sesi', 'bildirim sesi indir'];
		}
		else
		{
			[$ad, $giris] = self::CIKARTMA[$q];
			$baslik = "$ad WhatsApp Çıkartmaları: $n Adet";
			$kapak = Ekran::pano($yol, "$ad Çıkartmaları", "$n adet · WhatsApp", $q);
			$bol = [
				'Çıkartmalar' => '[CENTER]' . implode(' ', array_map(fn($x) => '[ATTACH width="115px" alt="' . strtr($x[2], ['"' => '']) . ' çıkartması"]' . $koy($x[0], $x[1]) . '[/ATTACH]', $d)) . '[/CENTER]',
				'Hepsini tek seferde indirin' => "[B]{$n} çıkartma, tek dosya[/B] · $boy\n[ATTACH]" . $koy($zip, 'tkbilgin-' . \XF::app()->router('public')->prepareStringForUrl($ad, true) . '-cikartma.zip') . '[/ATTACH]',
				'WhatsApp’a nasıl eklenir?' => "[LIST=1]\n[*]Çıkartmayı telefona kaydedin. Hepsini istiyorsanız zip dosyasını indirip [B]Dosyalarım[/B] uygulamasında açın.\n[*]WhatsApp’ta bir sohbet açın, ifade simgesine ve ardından [B]çıkartma[/B] sekmesine dokunun.\n[*][B]Oluştur[/B] düğmesine basıp kaydettiğiniz resmi seçin ve gönderin.\n[*]Gönderdiğiniz çıkartmaya dokunup [B]Favorilere ekle[/B] derseniz sonraki seferde hazır bulunur.\n[/LIST]",
				'Bilgi' => 'Çıkartmalar 512 x 512 piksel ve saydam zeminlidir. Yazılar Tek Bilgin için hazırlandı, simgeler Microsoft’un açık lisanslı Fluent Emoji takımındandır.',
			];
			$etiket = ['whatsapp çıkartma', 'whatsapp sticker', mb_strtolower(strtr($ad, ['I' => 'ı', 'İ' => 'i'])) . ' çıkartmaları', 'komik çıkartma'];
		}
		$slug = substr(\XF::app()->router('public')->prepareStringForUrl($baslik, true), 0, 60);
		$m = "[ATTACH type=\"full\" alt=\"" . strtr($baslik, ['"' => '']) . "\"]" . $koy($kapak, "$slug.webp") . "[/ATTACH]\n\n$giris";
		foreach ($bol AS $b => $x)
		{
			$m .= "\n\n[HEADING=2]{$b}[/HEADING]\n$x";
		}
		$onek = (int) \XF::db()->fetchOne('SELECT prefix_id FROM xf_forum_prefix WHERE node_id = ? AND prefix_id = ?', [$f->node_id, self::ONEK[$t]]);
		$konu = Islem::konuAc($f, $u, mb_substr($baslik, 0, 100), $m, $onek, $hash, $etiket);
		\XF::db()->update('xf_tb_bot_is', ['baslik' => $baslik, 'thread_id' => $konu->thread_id], 'adres_ozet = ?', md5($adres));
		\XF::repository('XF:UserAlert')->alert($u, $u->user_id, $u->username, 'thread', $konu->thread_id, 'tb_bot_yayin', []);
		return $konu->thread_id;
	}
}
