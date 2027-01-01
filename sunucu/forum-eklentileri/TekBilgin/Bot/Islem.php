<?php

namespace TekBilgin\Bot;

use XF\Entity\Forum;
use XF\Entity\User;
use XF\FileWrapper;
use XF\Repository\UserAlertRepository;
use XF\Service\Attachment\PreparerService;
use XF\Service\Thread\CreatorService;

class Islem
{
	/** Son seçimde adaylar yapay zekâya sorulup forumla karşılaştırılamadı mı */
	public static bool $bakilamadi = false;
	/** İşlenen kaydın numarası; konu kendi kaydıyla karşılaştırılmasın */
	protected static int $kendi = 0;

	/** Sıradaki kaynaktan işlenmemiş bir yazı seçer. $dilim 1 ise konu saat beklemeden yayınlanır. @return int iş numarası */
	public static function sec(int $dilim = 0, int $kaynakId = 0): int
	{
		self::$bakilamadi = false;
		$db = \XF::db();
		// Silinen taslak yedi gün geri alınabilir, sonra metni atılır
		$db->update('xf_tb_bot_is', ['veri' => null], "(asama = 'reddedildi' OR (kaynak_id = 0 AND asama IN ('atlandi', 'hata'))) AND veri IS NOT NULL AND tarih < ?", \XF::$time - 7 * 86400);
		// Yazıldıktan sonra benzeri çıkan konu listede birikmez, ertesi gün kendiliğinden silinir
		self::bosalt("i.asama = 'atlandi' AND i.thread_id = 0 AND i.bilgi LIKE 'Forumda %' AND i.tarih < ". (\XF::$time - 86400));
		$gun = (new \DateTime('today', new \DateTimeZone('Europe/Istanbul')))->getTimestamp();
		$gecti = $db->fetchPairs("SELECT kaynak_id, COUNT(*) FROM xf_tb_bot_is WHERE tarih > ? AND asama NOT IN ('atlandi', 'hata') GROUP BY kaynak_id", $gun);
		$kay = $db->fetchAll('SELECT * FROM xf_tb_bot_kaynak WHERE ' . ($kaynakId ? 'kaynak_id = ' . $kaynakId : 'aktif = 1') . ' ORDER BY son_bakis, kaynak_id');
		// Kaynaklar sırayla gezilince ROM ve başlık listesi günlük sayısına ulaşamaz: günün geçen kısmına göre geride kaldıysa öne alınır
		$pay = min(1, (\XF::$time - $gun) / 72000);
		$suren = $db->fetchAllColumn("SELECT DISTINCT kaynak_id FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle')");
		$geri = fn($k) => (Rom::mi($k['adres']) || Motor::liste($k['adres'])) && $k['gunluk'] && ($gecti[$k['kaynak_id']] ?? 0) < ceil($k['gunluk'] * $pay) ? 0 : 1;
		usort($kay, fn($a, $b) => $geri($a) <=> $geri($b));
		foreach ($kay AS $k)
		{
			if (!$kaynakId && $k['gunluk'] && ($gecti[$k['kaynak_id']] ?? 0) >= $k['gunluk'])
			{
				continue;
			}
			// Bir kaynağın yazısı beklerken sıra öbür kaynaklara geçer, takılan site günü tüketmez
			if (!$kaynakId && in_array($k['kaynak_id'], $suren))
			{
				continue;
			}
			// Okunamayan siteye her saat değil, günde bir bakılır
			if (!$kaynakId && $k['son_bakis'] > \XF::$time - 86400 && strpos($k['durum'], 'Okunamıyor') === 0)
			{
				continue;
			}
			// Forumla karşılaştırma o an yapılamıyorsa öbür siteler boşuna gezilmez; ROM'lar yapay zekâsız karşılaştırılır
			if (self::$bakilamadi && !Rom::mi($k['adres']))
			{
				continue;
			}
			if (Motor::mi($k['adres']))
			{
				[$x, $durum, $sira] = Motor::sec($k);
				$x && $db->insert('xf_tb_bot_is', ['kaynak_id' => $k['kaynak_id'], 'adres' => mb_substr($x['adres'], 0, 500), 'adres_ozet' => md5($x['adres']), 'kaynak_baslik' => $x['baslik'], 'dilim' => $dilim, 'tarih' => \XF::$time, 'veri' => '{"bak":1}']);
				$id = $x ? (int) $db->lastInsertId() : 0;
				$db->update('xf_tb_bot_kaynak', ['alt_sira' => $sira % 10000, 'son_bakis' => \XF::$time, 'durum' => $durum], 'kaynak_id = ?', $k['kaynak_id']);
				if ($id)
				{
					return $id;
				}
				continue;
			}
			$durum = 'Yeni yazı bulunamadı';
			$id = 0;
			$yas = (int) (\XF::options()->tbKbYas ?? 365);
			$kat = array_keys(json_decode($k['kategori'], true) ?: []);
			$alt = $k['altlink'] === '' ? [] : explode("\n", $k['altlink']);
			$sira = (int) $k['alt_sira'];
			$engel = [];
			// Alt bağlantı varsa sırayla gezilir: her seferinde kalınan yerden en çok beş tanesine bakılır
			for ($s = 1; $s <= ($alt ? min(5, count($alt)) : 4) && !$id; $s++)
			{
				$adres = $alt ? $alt[$sira++ % count($alt)] : $k['adres'];
				$ev = parse_url($adres, PHP_URL_HOST);
				if (isset($engel[$ev]))
				{
					continue;
				}
				try
				{
					$l = $alt ? Oku::altListe($adres, $yas) : Oku::liste($adres, $s, $yas, $kat);
				}
				catch (\Throwable $e)
				{
					$l = [];
				}
				if (!$l)
				{
					$red = in_array(Oku::$kod, [401, 403, 429, 503], true);
					if (Git::mi($adres))
					{
						// 403 burada saatlik istek sınırıdır; konu boşsa sıradaki konuya geçilir
						$durum = $red ? 'GitHub saatlik sınırı doldu, birazdan yeniden bakılacak' : 'Yeni yazı bulunamadı';
						if ($red)
						{
							break;
						}
						continue;
					}
					if ($alt || $s === 1)
					{
						$durum = $red ? 'Okunamıyor: site botları geri çeviriyor (' . Oku::$kod . ')' : ($alt ? 'Yeni yazı bulunamadı' : 'Okunamıyor: sitede WordPress ya da RSS bulunamadı');
					}
					if (!$alt)
					{
						break;
					}
					if ($red)
					{
						$engel[$ev] = true;
					}
					continue;
				}
				if ($alt && !Git::mi($adres))
				{
					// Etiket sayfalarından ve # ile telefon adı verilen bağlantılardan yalnız konuyla ilgili rehberler alınır; haberler istek hakkını boşa harcar
					$soz = array_filter(explode(' ', mb_strtolower(trim(urldecode((string) parse_url($adres, PHP_URL_FRAGMENT))))), fn($x) => mb_strlen($x) > 1);
					$uy = fn($x) => count(array_filter($soz, fn($k) => preg_match('~\b' . preg_quote($k, '~') . '\b~iu', $x['baslik'])));
					if ($soz || strpos($adres, '/tag/') !== false)
					{
						$l = array_values(array_filter($l, fn($x) => preg_match(Oku::REHBER, $x['baslik']) && !preg_match('~\b(leak|rumou?r|daily|beta|deal|save \$)\b~i', $x['baslik']) && (!$soz || $uy($x))));
					}
					usort($l, fn($a, $b) => $uy($b) <=> $uy($a));
					if (!$l)
					{
						continue;
					}
				}
				$oz = array_map(fn($x) => md5($x['adres']), $l);
				$var = self::gorulen($oz);
				$aday = [];
				foreach ($l AS $n => $x)
				{
					if (!in_array($oz[$n], $var, true) && !preg_match(Oku::YASAK, $x['baslik']) && count($aday) < 10)
					{
						$aday[$oz[$n]] = $x;
					}
				}
				// Yapay zekâya konu yazdırmadan önce forumda var mı diye bakılır (ROM'larda cihaz ve sürüm ayrıca karşılaştırılır)
				if ($aday && !Rom::mi($k['adres']))
				{
					$ayni = self::forumda(array_map(fn($x) => $x['baslik'], $aday));
					self::gor(array_keys($ayni));
					$aday = array_diff_key($aday, $ayni);
					$durum = $aday ? $durum : 'Yeni yazıların konusu forumda zaten var';
					if (self::$bakilamadi)
					{
						// Karşılaştırma yapılamadan konu alınmaz; adaylar elenmez, sonra yeniden bakılır
						$aday = [];
						$durum = 'Forumla karşılaştırılamadı, birazdan yeniden bakılacak';
						break;
					}
				}
				$bos = [];
				$bak = 0;
				foreach ($aday AS $h => $x)
				{
					if (++$bak > 5 || count($bos) > 2)
					{
						break;
					}
					// Yazı listeye alınmadan okunur: okunamayan, kısa ya da forumda olan konu hiç kayıt açmaz
					try
					{
						$yz = Oku::yazi($x['adres'], (int) $x['wp']);
					}
					catch (\Throwable $e)
					{
						$yz = null;
					}
					if (!$yz || mb_strlen($yz['metin']) < 900)
					{
						$bos[] = $h;
						continue;
					}
					if (!empty($yz['rom']) && Rom::varMi($yz['rom'], array_column(self::basliklar(), 'title')))
					{
						self::gor([$h]);
						$durum = 'Yeni yazıların konusu forumda zaten var';
						continue;
					}
					$db->insert('xf_tb_bot_is', ['kaynak_id' => $k['kaynak_id'], 'adres' => mb_substr($x['adres'], 0, 500), 'adres_ozet' => $h, 'kaynak_baslik' => mb_substr($x['baslik'], 0, 250), 'dilim' => $dilim, 'tarih' => \XF::$time, 'veri' => json_encode(['wp' => $x['wp'], 'bak' => 1, 'kaynak' => $yz])]);
					$id = (int) $db->lastInsertId();
					$durum = 'Çalışıyor';
					break;
				}
				if ($bos && $id)
				{
					self::gor($bos);
				}
				elseif (count($bos) > 2)
				{
					// Arka arkaya hiçbiri okunamıyorsa sorun yazıda değil sitededir: sıra öbür kaynaklara geçer, siteye yarın yeniden bakılır
					$durum = 'Okunamıyor: sitenin sayfa düzeni değişmiş olabilir';
					break;
				}
			}
			if ($alt)
			{
				$db->update('xf_tb_bot_kaynak', ['alt_sira' => $sira % count($alt)], 'kaynak_id = ?', $k['kaynak_id']);
			}
			$db->update('xf_tb_bot_kaynak', ['son_bakis' => \XF::$time, 'durum' => $durum], 'kaynak_id = ?', $k['kaynak_id']);
			if ($id)
			{
				return $id;
			}
		}
		return 0;
	}

	/** Elle verilen bağlantı ya da metinden iş açar. @return int|string iş numarası ya da hata yazısı */
	public static function ver(string $adres, string $baslik, string $metin, int $bolum)
	{
		$db = \XF::db();
		$oz = md5($adres !== '' ? $adres : $metin);
		if ($e = $db->fetchRow('SELECT is_id, thread_id FROM xf_tb_bot_is WHERE adres_ozet = ?', $oz))
		{
			return 'Bu yazı daha önce alınmış. Son konular listesinden bakabilirsiniz.';
		}
		if ($metin !== '')
		{
			$k = Oku::metin($metin);
			$baslik = $baslik !== '' ? $baslik : trim(preg_replace('~\{B\d+\}~', '', strtok($k['metin'], "\n")));
		}
		else
		{
			$s = Oku::sayfa($adres);
			if (!$s)
			{
				return in_array(Oku::$kod, [401, 403, 429, 503], true)
					? 'Bu site botları geri çeviriyor (' . Oku::$kod . '). Sayfayı kendi tarayıcınızda açıp yazıyı kopyalayın ve "Metin" kutusuna yapıştırın.'
					: 'Sayfa okunamadı. Adresi denetleyin ya da yazıyı kopyalayıp "Metin" kutusuna yapıştırın.';
			}
			$k = $s['kaynak'];
			$baslik = $baslik !== '' ? $baslik : $s['baslik'];
		}
		if (mb_strlen($k['metin']) < 900)
		{
			return 'Metin çok kısa (' . mb_strlen($k['metin']) . ' karakter). İyi bir konu için en az 900 karakter gerekir.';
		}
		if (preg_match(Oku::YASAK, $baslik))
		{
			return 'Bu konu botun almadığı konulardan (hesap kilidi aşma, kırık yazılım, kampanya gibi).';
		}
		if ($a = self::forumda([$baslik]))
		{
			return 'Forumda bu konu zaten var: ' . $a[0];
		}
		$db->insert('xf_tb_bot_is', ['kaynak_id' => 0, 'adres' => mb_substr($adres, 0, 500), 'adres_ozet' => $oz, 'kaynak_baslik' => mb_substr($baslik ?: 'Elle verilen yazı', 0, 250), 'dilim' => 1, 'tarih' => \XF::$time, 'veri' => json_encode(['kaynak' => $k, 'bolum' => $bolum, 'bak' => 1])]);
		return (int) $db->lastInsertId();
	}

	/** Bir aşama ilerletir. @return bool hemen devam edilebilir mi */
	public static function ilerle(array $is): bool
	{
		$db = \XF::db();
		// Bu sırada elle silinen iş geri gelmesin diye aşama da aranır
		$yaz = fn(array $g) => $db->update('xf_tb_bot_is', $g, 'is_id = ? AND asama = ?', [$is['is_id'], $is['asama']]);
		// Çalışma yarıda kesilirse aynı iş hemen değil, on dakika sonra yeniden denenir
		$yaz(['sonraki' => \XF::$time + 600, 'deneme' => $is['deneme'] + 1]);
		if ($is['deneme'] >= 8)
		{
			$yaz(['asama' => 'hata'] + ($is['kaynak_id'] ? ['veri' => null] : []));
			return false;
		}
		try
		{
			Gemini::$deneme = (int) $is['deneme'];
			self::$kendi = (int) $is['is_id'];
			$v = json_decode((string) $is['veri'], true) ?: [];
			$g = ['yaz' => [self::class, 'yaz'], 'denetle' => [self::class, 'denetle'], 'yayinla' => [self::class, 'yayinla']][$is['asama']]($is, $v);
			if (isset($g['bekle']))
			{
				$yaz(['sonraki' => time() + $g['bekle'], 'bilgi' => mb_substr($g['bilgi'], 0, 500)] + (isset($g['deneme']) ? ['deneme' => $g['deneme']] : []));
				return false;
			}
			$son = !in_array($g['asama'], ['yaz', 'denetle', 'yayinla'], true);
			// onayda: icerik beklemede, veri korunur; publish bunu kullanir
			// elle verilen yazının metni de korunur ki yeniden denenebilsin
			$veriKoru = in_array($g['asama'] ?? '', ['onayda', 'yayinla'], true) || (!$is['kaynak_id'] && $g['asama'] !== 'yayinda');
			$yaz($g + ['sonraki' => 0, 'deneme' => 0] + (($son && empty($veriKoru)) ? ['veri' => null] : []));
			return !$son;
		}
		catch (\Throwable $e)
		{
			$yaz(['bilgi' => mb_substr('Hata: ' . $e->getMessage(), 0, 500)]);
			\XF::logException($e, true, 'Konu Botu: ');
			return false;
		}
	}

	protected static function yaz(array $is, array $v): array
	{
		if (empty($v['bak']) && empty($v['konu']) && !Rom::mi($is['adres']))
		{
			if ($a = self::forumda([$is['kaynak_baslik']]))
			{
				return ['asama' => 'atlandi', 'bilgi' => 'Forumda aynı konu var: ' . mb_substr($a[0], 0, 200)];
			}
			$v['bak'] = 1;
			\XF::db()->update('xf_tb_bot_is', ['veri' => json_encode($v)], 'is_id = ?', $is['is_id']);
		}
		if (empty($v['kaynak']))
		{
			$v['kaynak'] = Motor::mi($is['adres']) ? Motor::derle($is['kaynak_baslik']) : Oku::yazi($is['adres'], (int) ($v['wp'] ?? 0));
			// Arama motoru o an yoğunsa konu harcanmaz, iki kez daha denenir
			if (!$v['kaynak'] && Motor::mi($is['adres']) && $is['deneme'] < 2)
			{
				return ['bekle' => 900, 'bilgi' => 'Arama yanıt vermedi, yeniden denenecek'];
			}
			if (!$v['kaynak'] || mb_strlen($v['kaynak']['metin']) < 900)
			{
				return ['asama' => 'atlandi', 'bilgi' => 'Kaynak yazı okunamadı ya da çok kısa'];
			}
		}
		if (!empty($v['konu']))
		{
			return self::uzat($is, $v);
		}
		$db = \XF::db();
		$rom = $v['kaynak']['rom'] ?? null;
		if ($rom)
		{
			$is['kaynak_baslik'] = $v['kaynak']['baslik'];
			$db->update('xf_tb_bot_is', ['kaynak_baslik' => mb_substr($is['kaynak_baslik'], 0, 250)], 'is_id = ?', $is['is_id']);
			if ($a = Rom::varMi($rom, array_column(self::basliklar(), 'title')))
			{
				return ['asama' => 'atlandi', 'bilgi' => 'Bu ROM bu cihaz için açılmış: ' . $a];
			}
		}
		$sabit = $rom ? $rom['bolum'] : ($is['kaynak_id'] ? (int) $db->fetchOne('SELECT node_id FROM xf_tb_bot_kaynak WHERE kaynak_id = ?', $is['kaynak_id']) : (int) ($v['bolum'] ?? 0));
		$bol = self::bolumler($sabit);
		$onek = $db->fetchPairs("SELECT p.prefix_id, (SELECT phrase_text FROM xf_phrase WHERE title = CONCAT('thread_prefix.', p.prefix_id) AND language_id = 0) FROM xf_thread_prefix p WHERE p.prefix_id NOT IN (2, 3, 9, 10)");
		$ic = self::ilgili($is['kaynak_baslik']);
		[$c, $h] = Yazar::yaz($is['kaynak_baslik'], $v['kaynak'], $bol, $onek, $ic, $sabit, self::yakin($is['kaynak_baslik'], 50), $v['not'] ?? '', (int) $is['is_id']);
		if (!$c)
		{
			return self::bekle($is, $h, 1200);
		}
		if (empty($c['uygun']))
		{
			return ['asama' => 'atlandi', 'bilgi' => 'Uygun bulunmadı: ' . mb_substr((string) $c['neden'], 0, 300)];
		}
		$c['baslik'] = $rom ? $v['kaynak']['baslik'] : trim(strtr((string) $c['baslik'], ['**' => '', '`' => '']));
		if ($lo = Motor::listeOnek((string) $is['adres']))
		{
			// Sözlük ve karşılaştırma başlığı alfabetik sırada durduğu için listedeki gibi kalır
			$c['baslik'] = $is['kaynak_baslik'];
			$c['onek'] = $lo;
		}
		if ($rom)
		{
			$o = Rom::ozet($rom);
			$c = ['onek' => Rom::ONEK, 'dosyalar' => [], 'bilgi' => array_map(fn($a, $d) => ['ad' => $a, 'deger' => $d], array_keys($o), $o)] + $c;
			$c = Rom::yazilimTablosu($c, $v['kaynak']['metin']);
		}
		foreach ($c['bolumler'] AS $n => $b)
		{
			// Tablosu ya da listesi boş gelen kısa bölüm yarım kalmış görünür, hiç konmaz
			$dolu = array_filter($b['parcalar'] ?? [], fn($p) => $p['tur'] === 'tablo' ? !empty($p['satirlar']) : (in_array($p['tur'], ['liste', 'adimlar'], true) ? !empty($p['maddeler']) : trim($p['metin'] ?? '') !== ''));
			$c['bolumler'][$n]['parcalar'] = array_values($dolu);
			if (!$dolu || (count($dolu) < count($b['parcalar']) && mb_strlen(Yazar::duzMetin(['bolumler' => [['parcalar' => $dolu]]])) < 700))
			{
				unset($c['bolumler'][$n]);
			}
		}
		$c['bolumler'] = array_values($c['bolumler']);
		$kelime = count(preg_split('~\s+~u', Yazar::duzMetin($c)));
		if (mb_strlen($c['baslik']) < 12 || $kelime < 350 || empty($c['bolumler']))
		{
			return self::tekrar($is, $v, 'Konu çok kısa kaldı; istenen uzunlukta ve bütün alanları dolu yaz.', "Yazı kısa çıktı ($kelime kelime)");
		}
		if (!$rom && ($a = self::ayni($c['baslik'])))
		{
			return ['asama' => 'atlandi', 'bilgi' => 'Forumda benzer konu var: ' . $a];
		}
		if (($o = Yazar::ortak(Yazar::duzMetin($c), $v['kaynak']['metin'])) > 10)
		{
			return self::tekrar($is, $v, 'Metnin bir kısmı kaynakla kelime kelime aynı; bütün cümleleri kendin kur.', "Kaynakla %$o ortak");
		}
		$c['bolum'] = $sabit ?: (isset($bol[$c['bolum']]) ? (int) $c['bolum'] : 28);
		if (!$sabit && ($b = self::bolumSec($c['baslik'], (string) $c['giris'], Yazar::duzMetin($c))))
		{
			$c['bolum'] = $b;
		}
		// Kısa kaldıysa aynı aşamada bölüm bölüm genişletilir
		return ['asama' => $kelime < self::enAz() ? 'yaz' : 'denetle', 'baslik' => mb_substr($c['baslik'], 0, 150), 'bilgi' => "$kelime kelime, " . $c['_model'], 'veri' => json_encode(['konu' => $c, 'ic' => $ic, 'uzat' => 0] + $v)];
	}

	/** Güçlü modellerin günlük hakkı bittiyse konu hafif modele yazdırılmaz, hak yenilenene kadar bekler */
	protected static function bekle(array $is, string $h, int $sn): array
	{
		$kota = (bool) preg_match('~429|quota|yoğun|dinleniyor~u', $h);
		if ($kota && $is['tarih'] < time() - 129600)
		{
			return ['asama' => 'atlandi', 'bilgi' => 'Bir buçuk gün boyunca yapay zekâ hakkı açılmadı'];
		}
		// Biri yalnız yoğunsa birazdan açılabilir; hepsinin hakkı bittiyse daha seyrek sorulur
		$sure = !$kota ? $sn : (preg_match('~yoğun|503|dinleniyor~u', $h) ? 600 : 2400);
		return ['bekle' => $sure, 'bilgi' => ($kota ? 'Güçlü modeller bekleniyor' : 'Yapay zekâ yanıt vermedi, yeniden denenecek') . " ($h)"] + ($kota ? ['deneme' => (int) $is['deneme']] : []);
	}

	protected static function enAz(): int
	{
		return Yazar::ENAZ[\XF::options()->tbKbUzun ?? 'uzun'] ?? Yazar::ENAZ['uzun'];
	}

	/** Her turda iki ya da üç bölüm genişler; cevap gelmezse eldeki yazıyla devam edilir */
	protected static function uzat(array $is, array $v): array
	{
		$c = $v['konu'];
		$n = count($c['bolumler']);
		$bas = (int) ($v['uzat'] ?? 0);
		$say = (int) max(2, ceil($n / 3));
		$kelime = fn(array $x) => count(preg_split('~\s+~u', Yazar::duzMetin($x)));
		$once = $kelime($c);
		if ($once >= self::enAz() + 100)
		{
			return ['asama' => 'denetle', 'bilgi' => $once . ' kelime, ' . ($c['_model'] ?? ''), 'veri' => json_encode($v)];
		}
		[$y, $h] = Yazar::uzat($c, $v['kaynak'], $bas, $say, (int) round(min($say, $n - $bas) * (self::enAz() + 250) / $n));
		if (!$y && $is['deneme'] < 3)
		{
			return self::bekle($is, $h, 600);
		}
		$var = Yazar::duzMetin($c);
		foreach ($y['ekler'] ?? [] AS $e)
		{
			$i = (int) $e['sira'] - 1;
			if ($i < $bas || $i >= $bas + $say || !isset($c['bolumler'][$i]))
			{
				continue;
			}
			foreach (array_slice($e['parcalar'] ?? [], 0, 6) AS $p)
			{
				$m = Yazar::duzMetin(['bolumler' => [['parcalar' => [$p]]]]);
				// Var olan cümleyi yineleyen ya da boş parça eklenmez
				if (mb_strlen($m) > 60 && Yazar::ortak($m, $var) < 20)
				{
					$c['bolumler'][$i]['parcalar'][] = $p;
				}
			}
		}
		$v['konu'] = $c;
		$v['uzat'] = $bas + $say;
		$bitti = $v['uzat'] >= $n || $kelime($c) >= self::enAz() + 100;
		if ($bitti && Yazar::ortak(Yazar::duzMetin($c), $v['kaynak']['metin']) > 12)
		{
			return self::tekrar($is, $v, 'Metnin bir kısmı kaynakla kelime kelime aynı; bütün cümleleri kendin kur.', 'Genişletilen yazı kaynağa benzedi');
		}
		return ['asama' => $bitti ? 'denetle' : 'yaz', 'bilgi' => $once . ' → ' . $kelime($c) . ' kelime, ' . ($c['_model'] ?? ''), 'veri' => json_encode($v)];
	}

	protected static function tekrar(array $is, array $v, string $not, string $bilgi): array
	{
		if ($is['tur'] >= 2)
		{
			return ['asama' => 'atlandi', 'bilgi' => $bilgi . ', üç denemede düzelmedi'];
		}
		$v['not'] = $not;
		unset($v['konu'], $v['uzat']);
		return ['asama' => 'yaz', 'tur' => $is['tur'] + 1, 'bilgi' => $bilgi . ', yeniden yazılıyor', 'veri' => json_encode($v)];
	}

	protected static function denetle(array $is, array $v): array
	{
		if ($rom = $v['kaynak']['rom'] ?? null)
		{
			$kod = [];
			foreach ($v['konu']['bolumler'] AS $b)
			{
				foreach ($b['parcalar'] AS $p)
				{
					$kod[] = $p['tur'] === 'kod' ? ($p['metin'] ?? '') . "\n" . implode("\n", $p['maddeler'] ?? []) : '';
				}
			}
			if ($l = Rom::yanlis(Yazar::duzMetin($v['konu']), $kod, $v['kaynak']))
			{
				return self::tekrar($is, $v, '- ' . implode("\n- ", array_slice($l, 0, 10)), 'Kaynakta olmayan bilgi: ' . mb_substr($l[0], 0, 120));
			}
		}
		[$d, $h] = Yazar::denetle($v['konu'], $v['kaynak'], self::yakin($v['konu']['baslik'], 30));
		if (!$d)
		{
			return ['bekle' => 420, 'bilgi' => "Denetim için yapay zekâ bekleniyor ($h)"];
		}
		if (!$rom && trim((string) $d['ayni_konu']) !== '' && self::varMi($d['ayni_konu']) && !self::genel($v['konu']['baslik'], $d['ayni_konu']) && !self::surumFarki($v['konu']['baslik'], $d['ayni_konu']))
		{
			return ['asama' => 'atlandi', 'bilgi' => 'Forumda aynı konu var: ' . mb_substr($d['ayni_konu'], 0, 200)];
		}
		if ($d['ozgunluk'] < (int) (\XF::options()->tbKbOzgun ?? 70) || $d['dogruluk'] < 80 || $d['dil'] < 70)
		{
			return self::tekrar($is, $v, '- ' . implode("\n- ", array_slice($d['sorunlar'], 0, 6)) . ($d['ozgunluk'] < 70 ? "\n- Çeviri gibi duruyor; kurguyu ve cümleleri tamamen değiştir." : ''), "Özgünlük $d[ozgunluk], doğruluk $d[dogruluk], dil $d[dil]");
		}
		$bilgi = "$is[bilgi] · doğruluk $d[dogruluk], dil $d[dil]";
		if (\XF::options()->tbKbYayin !== 'otomatik')
		{
			if ($u = self::yazarKullanici())
			{
				\XF::repository(UserAlertRepository::class)->alert($u, $u->user_id, $u->username, 'user', $u->user_id, 'tb_bot_onay', ['is_id' => (int) $is['is_id'], 'baslik' => mb_substr($v['konu']['baslik'], 0, 120)]);
			}
			return ['asama' => 'onayda', 'ozgunluk' => (int) $d['ozgunluk'], 'bilgi' => $bilgi];
		}
		return ['asama' => 'yayinla', 'ozgunluk' => (int) $d['ozgunluk'], 'bilgi' => $bilgi];
	}

	public static function yayinla(array $is, array $v): array
	{
		if ($is['thread_id'])
		{
			return ['asama' => 'yayinda']; // konu açılmış, yalnız son adım yarıda kalmış
		}
		// Konu stokta beklerken forumda aynısı açılmış olabilir, yayından hemen önce bir kez daha bakılır
		$r = $v['kaynak']['rom'] ?? null;
		if ($a = $r ? Rom::varMi($r, array_column(self::basliklar(), 'title')) : self::ayni($v['konu']['baslik']))
		{
			return ['asama' => 'atlandi', 'bilgi' => 'Forumda aynı konu var: ' . mb_substr($a, 0, 200)];
		}
		$dilim = (int) $is['dilim'];
		if ($dilim !== 1)
		{
			[$dilim, $an] = Zaman::yayin('y');
			if ($an > time())
			{
				return ['bekle' => $an - time(), 'bilgi' => $is['bilgi'], 'deneme' => (int) $is['deneme']];
			}
		}
		$o = \XF::options();
		$c = $v['konu'];
		$u = self::yazarKullanici();
		/** @var Forum $f */
		$f = \XF::em()->find('XF:Forum', $c['bolum'], 'Node');
		if (!$u || !$f)
		{
			return ['bekle' => 3600, 'bilgi' => !$u ? 'Konuyu açacak kullanıcı bulunamadı' : 'Bölüm bulunamadı'];
		}
		$onek = $c['onek'] && \XF::db()->fetchOne('SELECT 1 FROM xf_forum_prefix WHERE node_id = ? AND prefix_id = ?', [$f->node_id, $c['onek']]) ? (int) $c['onek'] : 0;
		$hash = md5(\XF::generateRandomString(32));
		$slug = substr(\XF::app()->router('public')->prepareStringForUrl($c['baslik'], true), 0, 60) ?: 'konu';
		// Numara sırayla arttığı için art arda konularda renk ve yerleşim hep değişir
		$r = (int) $is['is_id'];
		$ek = ['kartlar' => [], 'dosyalar' => []];
		$koy = self::ekleyici($u, $hash);
		$resim = fn(int $id, string $alt) => "[ATTACH type=\"full\" alt=\"" . strtr($alt, ['"' => '', '[' => '(', ']' => ')']) . "\"]{$id}[/ATTACH]";
		if (($o->tbKbGorsel ?? 'cizim') !== 'yok')
		{
			$ilkAdim = array_values(array_filter($c['anlatimlar'][0]['adimlar'] ?? [], fn($x) => in_array($x['tur'] ?? '', ['menu', 'anahtar', 'dugme'], true) && trim($x['hedef'] ?? '') !== ''))[0] ?? null;
			$y = null;
			if ($o->tbKbGorsel === 'gemini' && ($b = Gemini::resim("Original modern flat editorial illustration for a tech guide about: {$c['baslik']}. Clean shapes, a device and symbolic icons, soft gradient background. No text, no letters, no logos, no watermark, no real app screenshots.")))
			{
				$y = Gorsel::uydur($b);
			}
			$ek['kapak'] = $resim($koy($y ?? Gorsel::kapak(['yazi' => $c['kapak'] ?: $c['baslik'], 'vurgu' => (string) ($c['kapak_vurgu'] ?? ''), 'alt' => (string) ($c['kapak_alt'] ?? '') ?: mb_substr($f->title, 0, 34), 'simge' => $c['simge'], 'cihaz' => (string) ($c['cihaz'] ?? 'telefon'), 'adim' => $ilkAdim, 'ozellik' => $c['ozellikler'] ?? []], $r), "$slug.webp"), $c['baslik']);
			$sade = fn($x) => trim(preg_replace(['~\{[BK]\d+\|?([^{}]*)\}~u', '~[*`]~'], ['$1', ''], (string) $x));
			// Resim sayısı konunun uzunluğuna göre: 200 kelimeye bir, en az 3, en çok 8
			$cok = max(3, min(8, (int) round(count(preg_split('~\s+~u', Yazar::duzMetin($c))) / 200)));
			foreach (array_slice($c['anlatimlar'] ?? [], 0, $cok) AS $n => $k)
			{
				$m = array_values(array_filter(array_map(fn($x) => array_map($sade, array_map('strval', array_diff_key($x, ['satirlar' => 1]))) + ['satirlar' => array_map($sade, (array) ($x['satirlar'] ?? [])), 'ekran' => '', 'tur' => 'menu', 'hedef' => '', 'aciklama' => ''], $k['adimlar'] ?? []), fn($x) => $x['hedef'] !== '' && $x['aciklama'] !== ''));
				if (!$m)
				{
					continue;
				}
				$s = max(1, min(count($c['bolumler']), (int) $k['bolum_sirasi']));
				$ek['kartlar'][$s][] = $resim($koy(Ekran::dizi($sade($k['baslik']), $m, array_map(fn($x) => array_map($sade, array_map('strval', (array) $x)), (array) ($k['notlar'] ?? [])), ($c['cihaz'] ?? '') === 'bilgisayar', $r), $slug . '-anlatim-' . ($n + 1) . '.webp'), $sade($k['baslik']));
			}
			foreach (array_slice($c['kartlar'], 0, 1) AS $n => $k)
			{
				$m = array_values(array_filter(array_map(fn($x) => trim(preg_replace(['~\{[BK]\d+\|?([^{}]*)\}~u', '~[*`]~', '~^\d+[.)]\s*~'], ['$1', '', ''], (string) $x)), $k['maddeler'])));
				if (count($m) < 2)
				{
					continue;
				}
				$s = max(1, min(count($c['bolumler']), (int) $k['bolum_sirasi']));
				$ek['kartlar'][$s][] = $resim($koy(Gorsel::kart($k['baslik'], $m, $k['simge'], $r + 2), $slug . '-' . ($n + 1) . '.webp'), $k['baslik']);
			}
		}
		if (!empty($o->tbKbDosya))
		{
			$gorulen = [];
			// Konu bir GitHub projesiyse kendi dosyası yapay zekânın verdiği numaraya bırakılmaz
			$proje = Git::depo($is['adres']) ? [$is['adres']] : [];
			foreach (array_merge($proje, array_map(fn($n) => $v['kaynak']['baglanti'][$n - 1][0] ?? '', array_slice($c['dosyalar'], 0, 3))) AS $n => $da)
			{
				$d = Dosya::al($da, $proje && !$n);
				if ($d && !isset($gorulen[$d['depo']]) && count($gorulen) < 2)
				{
					$gorulen[$d['depo']] = 1;
					$bilgi = '[B]' . strtr($d['ad'], ['[' => '(', ']' => ')']) . "[/B] · sürüm $d[surum]" . ($d['boyut'] !== '' ? " · $d[boyut]" : '') . " · lisans $d[lisans]";
					$ek['dosyalar'][] = $d['yol'] !== '' ? $bilgi . "\n[ATTACH]" . $koy($d['yol'], $d['ad']) . '[/ATTACH]' : $bilgi . "\n" . Dosya::kutu($d['ad'], $d['adres'], 'Cihazınıza uygun dosyayı seçin.');
				}
			}
		}
		if (!empty($v['kaynak']['rom']))
		{
			$ek['dosyalar'] = Rom::indir($v['kaynak']['rom']);
		}
		if (!empty($o->tbKbKaynak) && $is['adres'] !== '' && !Motor::mi($is['adres']))
		{
			$ek['kaynak'] = "[SIZE=2]Yararlanılan kaynak: [URL='" . str_replace(["'", '[', ']'], ['%27', '%5B', '%5D'], $is['adres']) . "']" . preg_replace('~^www\.~', '', parse_url($is['adres'], PHP_URL_HOST)) . '[/URL][/SIZE]';
		}
		$mesaj = (new Yazar($v['kaynak']['baglanti'], $v['ic'] ?? []))->kod($c, $ek);
		$konu = self::konuAc($f, $u, $c['baslik'], $mesaj, $onek, $hash, $c['etiketler']);
		\XF::db()->update('xf_tb_bot_is', ['thread_id' => $konu->thread_id, 'dilim' => $dilim], 'is_id = ?', $is['is_id']);
		self::onayBildirimiSil((int) $is['is_id']);
		\XF::repository(UserAlertRepository::class)->alert($u, $u->user_id, $u->username, 'thread', $konu->thread_id, 'tb_bot_yayin', ['is_id' => (int) $is['is_id']]);
		self::yorumlat($konu->thread_id);
		return ['asama' => 'yayinda', 'thread_id' => $konu->thread_id];
	}

	/** Dosyayı açılacak konuya ek yapan işlev: (yol, ad) => ek numarası */
	public static function ekleyici(User $u, string $hash): \Closure
	{
		$islem = \XF::repository('XF:Attachment')->getAttachmentHandler('post');
		return fn(string $yol, string $ad): int => (int) \XF::service(PreparerService::class)->insertAttachment($islem, new FileWrapper($yol, $ad), $u, $hash)->attachment_id;
	}

	/** Konuyu yazarın adıyla açar */
	public static function konuAc(Forum $f, User $u, string $baslik, string $mesaj, int $onek, string $hash, array $etiket)
	{
		// Premium ve gizli bölümlere hiçbir yoldan konu açılmaz
		if (!\XF::asVisitor(\XF::repository('XF:User')->getGuestUser(), fn() => $f->canView()))
		{
			throw new \RuntimeException('Bölüm herkese açık değil: ' . $f->Node->title);
		}
		return \XF::asVisitor($u, function () use ($f, $baslik, $mesaj, $onek, $hash, $etiket)
		{
			/** @var CreatorService $s */
			$s = \XF::service(CreatorService::class, $f);
			$s->setIsAutomated();
			$s->setPerformValidations(false);
			$s->setContent($baslik, $mesaj);
			$s->setPrefix($onek);
			$s->logIp(false);
			$s->setAttachmentHash($hash);
			$s->setDiscussionState('visible');
			$sinir = (int) (\XF::options()->tagLength['max'] ?? 0) ?: 60;
			// Tek sözcüklü genel etiketler alınmaz; eksik kalırsa Tek Etiket başlıktan tamamlar
			$s->setTags(array_slice(array_values(array_unique(array_filter(array_map(fn($e) => mb_strtolower(strtr(trim($e, " #,"), [',' => ' ', 'I' => 'ı', 'İ' => 'i'])), $etiket), fn($e) => mb_strlen($e) > 6 && mb_strlen($e) <= $sinir && preg_match('~\S\s+\S~u', $e)))), 0, 5));
			if (!$s->validate($hata))
			{
				throw new \RuntimeException(implode(' ', array_map('strval', $hata)));
			}
			$k = $s->save();
			$s->sendNotifications();
			return $k;
		});
	}

	/** Tek Asistan kuruluysa yeni konunun altına hemen bilgi yorumu yazar; aksaması yayını bozmaz */
	public static function yorumlat(int $konu): void
	{
		try
		{
			if (\XF::isAddOnActive('TekBilgin/Asistan') && is_callable(['TekBilgin\Asistan\Sira', 'bot']))
			{
				\TekBilgin\Asistan\Sira::bot($konu);
			}
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Tek Asistan: ');
		}
	}

	/** Konu yayınlanınca ya da reddedilince "onayını bekliyor" bildirimi kalkar */
	public static function onayBildirimiSil(int $is): void
	{
		foreach (\XF::finder('XF:UserAlert')->where('content_type', 'user')->where('action', 'tb_bot_onay')->fetch() AS $b)
		{
			if ((int) ($b->extra_data['is_id'] ?? 0) === $is)
			{
				$b->delete();
			}
		}
	}

	public static function yazarKullanici(): ?User
	{
		return \XF::em()->findOne('XF:User', ['username' => trim((string) \XF::options()->tbKbYazar)]);
	}

	/** Yazılmış konuya en uygun bölüm; bölümlerin açıklamalarına bakan ayrı bir çağrıyla seçilir. Yanıt gelmezse 0. */
	public static function bolumSec(string $baslik, string $giris, string $metin): int
	{
		$bol = self::bolumler();
		if (!$bol)
		{
			return 0;
		}
		$ac = \XF::db()->fetchPairs('SELECT node_id, description FROM xf_node WHERE node_id IN (' . implode(',', array_keys($bol)) . ')');
		foreach ($bol AS $id => &$ad)
		{
			$a = trim(preg_replace('~\s+~u', ' ', html_entity_decode(strip_tags((string) $ac[$id]))));
			$ad .= $a !== '' ? ' — ' . mb_substr($a, 0, 220) : '';
		}
		unset($ad);
		[$v] = Yazar::bolumSec($baslik, $giris, $metin, $bol);
		return isset($bol[(int) ($v['bolum'] ?? 0)]) ? (int) $v['bolum'] : 0;
	}

	/** Botun konu açabileceği bölümler: ziyaretçiye açık forumlar, haber ve duyuru bölümleri hariç */
	public static function bolumler(int $sabit = 0): array
	{
		$db = \XF::db();
		$haric = array_filter(array_map('intval', explode(',', (string) (\XF::options()->tbKbHaric ?? '')))) ?: [0];
		$l = $db->fetchPairs("SELECT n.node_id, CONCAT(IFNULL(u.title, ''), ' > ', n.title) FROM xf_node n INNER JOIN xf_forum f ON f.node_id = n.node_id LEFT JOIN xf_node u ON u.node_id = n.parent_node_id WHERE n.node_type_id = 'Forum' AND ((f.allow_index = 'allow' AND f.allow_posting = 1 AND n.node_id NOT IN (" . implode(',', $haric) . ')) OR n.node_id = ?) ORDER BY n.lft', $sabit);
		// Premium gibi ziyaretçinin giremediği bölümlere konu açılmaz
		$f = \XF::em()->findByIds('XF:Forum', array_keys($l), 'Node');
		$acik = \XF::asVisitor(\XF::repository('XF:User')->getGuestUser(), fn() => array_keys($f->filter(fn($x) => $x->canView())->toArray()));
		return array_filter($l, fn($id) => $id === $sabit || in_array($id, $acik, true), ARRAY_FILTER_USE_KEY);
	}

	protected static function basliklar(): array
	{
		// Yazılmakta olan ve saatini bekleyen konular da sayılır, aynı konu iki kez hazırlanmaz
		return array_merge(\XF::db()->fetchAll("SELECT 0 AS thread_id, IF(baslik <> '', baslik, kaynak_baslik) AS title FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle', 'yayinla', 'onayda') AND thread_id = 0 AND is_id <> ?", self::$kendi), \XF::db()->fetchAll("SELECT t.thread_id, t.title FROM xf_thread t INNER JOIN xf_forum f ON f.node_id = t.node_id WHERE t.discussion_state IN ('visible', 'moderated') AND t.discussion_type <> 'redirect' AND f.allow_index = 'allow' ORDER BY t.thread_id DESC LIMIT 6000"));
	}

	protected static function sozler(string $t): array
	{
		preg_match_all('~[\p{L}\p{N}]{2,}~u', mb_strtolower(strtr($t, ['I' => 'ı', 'İ' => 'i'])), $m);
		return array_unique(array_diff(array_map(fn($x) => strtr($x, ['ı' => 'i', 'ş' => 's', 'ğ' => 'g', 'ü' => 'u', 'ö' => 'o', 'ç' => 'c']), $m[0]), ['nasil', 'yapilir', 'nedir', 've', 'ile', 'icin', 'how', 'to', 'the', 'on', 'any', 'in', 'of', 'for', 'and', 'fix', 'with', 'your', 'phone', 'device', 'devices', 'guide', 'rehberi', 'rehber', 'adim', 'from', 'is', 'not', 'best', 'use', 'get', 'yolu', 'yollari', 'bir', 'en']));
	}

	/** Forumdaki başlık yalnız genel bir ad mı ("Google Camera"), aday ise belirli bir cihazı ya da işi mi anlatıyor? O zaman aynı konu değildir. */
	protected static function genel(string $aday, string $forum): bool
	{
		$f = self::sozler($forum);
		$fark = array_diff(self::sozler($aday), $f, ['download', 'indir', 'indirme', 'install', 'kurulum', 'kurulumu', 'guide', 'rehber', 'rehberi', 'latest', 'new', 'for', 'and', 'phone', 'phones', 'telefon', 'telefonlar']);
		return count($f) <= 2 && !array_diff($f, self::sozler($aday)) && count($fark) >= 1;
	}

	/** Aynı ürünün başka sürümü ya da modeli mi: "ColorOS 17" ile "ColorOS 14", "Galaxy S24" ile "Galaxy S23" ayrı konudur */
	protected static function surumFarki(string $a, string $b): bool
	{
		$l = function (string $t): array
		{
			preg_match_all('~\b(android|one ?ui|[a-z]*os|miui|windows|galaxy [a-z]|(?:redmi )?note|redmi|poco [a-z]|pixel|iphone|mi) ?(\d+(?:\.\d+)?)~i', $t, $m, PREG_SET_ORDER);
			$y = [];
			foreach ($m AS $x)
			{
				$y[str_replace(' ', '', strtolower($x[1]))][] = (float) $x[2];
			}
			return $y;
		};
		$x = $l($a);
		foreach ($l($b) AS $ad => $s)
		{
			if (isset($x[$ad]) && !array_intersect(array_map('strval', $x[$ad]), array_map('strval', $s)))
			{
				return true;
			}
		}
		return false;
	}

	/** Aynı işi anlatan konu varsa başlığı */
	public static function ayni(string $baslik): ?string
	{
		$a = self::sozler($baslik);
		foreach (self::basliklar() AS $t)
		{
			$b = self::sozler($t['title']);
			$o = count(array_intersect($a, $b));
			if ($o >= 2 && $o / max(1, count(array_unique(array_merge($a, $b)))) >= 0.7 && !self::surumFarki($baslik, $t['title']))
			{
				return $t['title'];
			}
		}
		return null;
	}

	/**
	 * Konu yazılmadan önce adaylar forumla karşılaştırılır. Önce söz karşılaştırması yapılır (hiç hak harcamaz),
	 * kalanlar için hafif modele tek kısa soru gider; güçlü modellerin konu yazma hakkına dokunulmaz.
	 * @param string[] $aday anahtar => başlık  @return string[] forumda olanlar: anahtar => forumdaki başlık
	 */
	public static function forumda(array $aday): array
	{
		self::$bakilamadi = false;
		$var = [];
		foreach ($aday AS $n => $b)
		{
			if ($a = self::ayni($b))
			{
				$var[$n] = $a;
			}
		}
		$kalan = array_diff_key($aday, $var);
		$l = array_column(array_slice(self::basliklar(), 0, 2500), 'title');
		if (!$kalan || !$l)
		{
			return $var;
		}
		$no = array_keys($kalan);
		$c = Yazar::ayni(array_values($kalan), $l);
		if ($c === null)
		{
			// Hafif modeller yanıt vermezse öbür servislere yalnız en yakın başlıklar sorulur
			$l = array_values(array_unique(array_merge(...array_map(fn($b) => self::yakin($b, 15), array_values($kalan)))));
			$c = $l ? Yazar::ayni(array_values($kalan), $l, 2) : null;
		}
		self::$bakilamadi = $c === null;
		foreach ($c ?? [] AS $i => $f)
		{
			if (isset($no[$i], $l[$f]) && !self::genel($kalan[$no[$i]], $l[$f]) && !self::surumFarki($kalan[$no[$i]], $l[$f]))
			{
				$var[$no[$i]] = $l[$f];
			}
		}
		return $var;
	}

	/** Daha önce alınmış ya da silinmiş yazıların özetleri */
	public static function gorulen(array $oz): array
	{
		$db = \XF::db();
		$q = $db->quote($oz);
		return $oz ? $db->fetchAllColumn("SELECT adres_ozet FROM xf_tb_bot_is WHERE adres_ozet IN ($q) UNION SELECT ozet FROM xf_tb_bot_gor WHERE ozet IN ($q)") : [];
	}

	/** Yazının yalnız 32 harflik özeti saklanır; bot aynı yazıyı bir daha almaz */
	public static function gor(array $oz): void
	{
		foreach ($oz AS $o)
		{
			\XF::db()->query('INSERT IGNORE INTO xf_tb_bot_gor (ozet, tarih) VALUES (?, ?)', [$o, \XF::$time]);
		}
	}

	/** Koşula uyan kayıtları tamamen siler. @return int silinen sayısı */
	public static function bosalt(string $kosul): int
	{
		$db = \XF::db();
		$l = $db->fetchPairs("SELECT i.is_id, i.adres_ozet FROM xf_tb_bot_is i LEFT JOIN xf_thread t ON t.thread_id = i.thread_id AND i.thread_id > 0 WHERE $kosul");
		if (!$l)
		{
			return 0;
		}
		self::gor(array_values($l));
		return $db->delete('xf_tb_bot_is', 'is_id IN (' . $db->quote(array_keys($l)) . ')');
	}

	public static function kur(): void
	{
		\XF::db()->getSchemaManager()->createTable('xf_tb_bot_gor', function (\XF\Db\Schema\Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('ozet', 'char', 32)->primaryKey();
			$t->addColumn('tarih', 'int');
		});
	}

	/** Başlığa en yakın forum konuları; az geçen söz (model, program adı) daha ağır sayılır */
	protected static function yakin(string $baslik, int $adet): array
	{
		$a = self::sozler($baslik);
		$l = $say = [];
		foreach (self::basliklar() AS $t)
		{
			if ($o = array_intersect($a, self::sozler($t['title'])))
			{
				$l[$t['title']] = $o;
				foreach ($o AS $s)
				{
					$say[$s] = ($say[$s] ?? 0) + 1;
				}
			}
		}
		$l = array_map(fn($o) => array_sum(array_map(fn($s) => 1 / log(2 + $say[$s]), $o)), $l);
		arsort($l);
		return array_map('strval', array_slice(array_keys($l), 0, $adet));
	}

	/** Gemini'nin söylediği başlık gerçekten forumda mı (uydurma başlıkla konu elenmesin) */
	protected static function varMi(string $baslik): bool
	{
		$d = fn($x) => preg_replace('~[^\p{L}\p{N}]+~u', '', mb_strtolower($x));
		return in_array($d($baslik), array_map(fn($t) => $d($t['title']), self::basliklar()), true);
	}

	/** İç bağlantı adayları: en az iki ortak sözü olan herkese açık konular */
	public static function ilgili(string $baslik): array
	{
		$a = self::sozler($baslik);
		$p = [];
		$l = [];
		foreach (self::basliklar() AS $t)
		{
			$o = count(array_intersect($a, self::sozler($t['title'])));
			if ($o >= 1 && $t['thread_id'])
			{
				$p[$t['thread_id']] = $o;
			}
		}
		arsort($p);
		$misafir = \XF::repository('XF:User')->getGuestUser();
		foreach (\XF::em()->findByIds('XF:Thread', array_slice(array_keys($p), 0, 10), ['Forum', 'Forum.Node'])->sortByList(array_slice(array_keys($p), 0, 10)) AS $t)
		{
			if ($t->discussion_state === 'visible' && \XF::asVisitor($misafir, fn() => $t->canView()) && count($l) < 6)
			{
				$l[] = ['id' => $t->thread_id, 'title' => $t->title, 'adres' => \XF::app()->router('public')->buildLink('canonical:threads', $t)];
			}
		}
		return $l;
	}
}
