<?php

namespace TekBilgin\Tarih;

use TekBilgin\Bot\Gemini;
use XF\Entity\Thread;
use XF\Entity\User;
use XF\FileWrapper;
use XF\Service\Attachment\PreparerService;
use XF\Service\Thread\CreatorService;

/** Bir günün konusu: hazırlık durumu, yayın ve ana sayfa barı */
class Gun
{
	const AY = [1 => 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
	const DURUM = ['sec' => 'Olaylar seçilecek', 'yaz' => 'Yazılacak', 'oku' => 'Son okuma yapılacak', 'hazir' => 'Yazıldı, günü bekleniyor', 'yayinda' => 'Yayında'];

	public static function simdi(): \DateTime
	{
		return new \DateTime('now', new \DateTimeZone('Europe/Istanbul'));
	}

	public static function ad(\DateTime $g): string
	{
		return $g->format('j') . ' ' . self::AY[(int) $g->format('n')];
	}

	/** Yarın, saat 11'den sonra hazırlanır: Gemini'nin günlük hakkı o saatte yenilenir. @return \DateTime[] */
	public static function bakilacak(): array
	{
		$b = self::simdi();
		return (int) $b->format('G') >= 11 ? [$b, (clone $b)->modify('+1 day')] : [$b];
	}

	public static function satir(\DateTime $g): ?array
	{
		return \XF::db()->fetchRow('SELECT * FROM xf_tb_tarih WHERE gun = ?', $g->format('m-d')) ?: null;
	}

	/** Şu an yapılacak bir adımı var mı */
	public static function hazirMi(\DateTime $g): bool
	{
		$s = self::satir($g);
		if (!$s || (int) $s['yil'] !== (int) $g->format('Y'))
		{
			return true;
		}
		if ($s['durum'] === 'yayinda' || $s['sonraki'] > time() || $s['deneme'] >= 15)
		{
			return false;
		}
		return $s['durum'] !== 'hazir' || $g->format('Y-m-d') <= self::simdi()->format('Y-m-d');
	}

	/** @return bool hemen devam edilecek adım kaldı mı */
	public static function ilerle(string $tarih): bool
	{
		$g = \DateTime::createFromFormat('!Y-m-d', $tarih, new \DateTimeZone('Europe/Istanbul'));
		if (!$g || !self::hazirMi($g))
		{
			return false;
		}
		$db = \XF::db();
		$anahtar = $g->format('m-d');
		$s = self::satir($g);
		if (!$s || (int) $s['yil'] !== (int) $g->format('Y'))
		{
			$db->query("INSERT INTO xf_tb_tarih (gun, yil) VALUES (?, ?) ON DUPLICATE KEY UPDATE yil = VALUES(yil), durum = 'sec', veri = NULL, deneme = 0, sonraki = 0, bilgi = ''", [$anahtar, (int) $g->format('Y')]);
			$s = self::satir($g);
		}
		// Adım yarıda kesilirse de sayılır, sonsuz döngü olmaz
		$db->update('xf_tb_tarih', ['deneme' => $s['deneme'] + 1, 'sonraki' => time() + 180], 'gun = ?', $anahtar);
		$sure = Gemini::$sure;
		Gemini::$sure = 60;
		try
		{
			$v = json_decode((string) $s['veri'], true) ?: [];
			$yeni = $s['durum'] === 'sec' ? self::sec($g) : ($s['durum'] === 'yaz' ? self::yaz($g, $v) : ($s['durum'] === 'oku' ? self::oku($v) : self::yayinla($g, $s, $v)));
			$db->update('xf_tb_tarih', $yeni + ['sonraki' => 0, 'deneme' => 0, 'bilgi' => ''], 'gun = ?', $anahtar);
			return self::hazirMi($g);
		}
		catch (Bekle $e)
		{
			$db->update('xf_tb_tarih', ['sonraki' => time() + min(5400, 300 * 2 ** $s['deneme']), 'bilgi' => mb_substr($e->getMessage(), 0, 300)], 'gun = ?', $anahtar);
		}
		catch (\Throwable $e)
		{
			$db->rollbackAll();
			\XF::logException($e, false, 'Tarihte Bugün: ');
			$db->update('xf_tb_tarih', ['sonraki' => time() + 3600, 'bilgi' => mb_substr($e->getMessage(), 0, 300)], 'gun = ?', $anahtar);
		}
		finally
		{
			Gemini::$sure = $sure;
		}
		return false;
	}

	protected static function sec(\DateTime $g): array
	{
		$k = Kaynak::gun(self::ad($g));
		if (count(array_filter($k['satir'], fn($x) => $x['tur'] === 'olay')) < 5)
		{
			throw new Bekle('Vikipedi gün sayfası okunamadı');
		}
		[$v, $h] = Yazar::sec(self::ad($g), $k['satir']);
		if (!$v)
		{
			throw new Bekle($h);
		}
		$al = function (array $l, string $harf, int $en) use ($k): array
		{
			$l = array_map(fn($x) => strtoupper(trim((string) $x, " []\t")), $l);
			$l = array_slice(array_values(array_unique(array_filter($l, fn($x) => isset($k['satir'][$x]) && $x[0] === $harf))), 0, $en);
			usort($l, fn($a, $b) => self::yil($k['satir'][$a]['yil']) <=> self::yil($k['satir'][$b]['yil']));
			return $l;
		};
		$s = ['turkiye' => $al(array_column($v['turkiye'], 'no'), 'O', 10)];
		$s['dunya'] = array_values(array_diff($al(array_column($v['dunya'], 'no'), 'O', 12), $s['turkiye']));
		$s += ['dogum' => $al($v['dogum'], 'D', 8), 'olum' => $al($v['olum'], 'L', 8), 'ozel' => $al($v['ozel'], 'Z', 5)];
		// Önce Türkiye: manşet, Türkiye olayı varsa oradan seçilir
		$m = strtoupper(trim((string) $v['manset'], ' []'));
		$s['manset'] = in_array($m, $s['turkiye'], true) ? $m : ($s['turkiye'][0] ?? $s['dunya'][0] ?? '');
		$s['turkiye'] = self::tekrarsiz($s['turkiye'], $k['satir'], $s['manset']);
		$s['dunya'] = self::tekrarsiz($s['dunya'], $k['satir'], $s['manset']);
		$hep = array_merge($s['turkiye'], $s['dunya']);
		if (count($hep) < 5)
		{
			throw new Bekle('Yeterli olay seçilemedi');
		}
		$madde = array_column(array_merge($v['turkiye'], $v['dunya']), 'madde', 'no');
		$once = $madde[$s['manset']] ?? '';
		return ['durum' => 'yaz', 'veri' => json_encode(['adres' => $k['adres'], 'secim' => $s, 'satir' => array_intersect_key($k['satir'], array_flip(array_merge($hep, $s['dogum'], $s['olum'], $s['ozel']))), 'giris' => Kaynak::giris(array_merge([$once], array_values($madde)))], JSON_UNESCAPED_UNICODE)];
	}

	protected static function yil(string $y): int
	{
		return (str_starts_with($y, 'MÖ') ? -1 : 1) * (int) preg_replace('~\D~', '', $y);
	}

	protected static function yaz(\DateTime $g, array $v): array
	{
		[$c, $h] = Yazar::yaz(self::ad($g), $v['satir'], $v['secim'], $v['giris']);
		if (!$c)
		{
			throw new Bekle($h);
		}
		$metin = [];
		foreach ($c['olaylar'] AS $o)
		{
			$metin[strtoupper(trim((string) $o['no'], ' []'))] = trim((string) $o['metin']);
		}
		$arka = implode(' ', $v['giris']);
		$olay = [];
		foreach (array_merge($v['secim']['turkiye'], $v['secim']['dunya']) AS $n)
		{
			$x = $v['satir'][$n];
			$t = preg_replace('~^' . preg_quote($x['yil'], '~') . '\s*(?:[-–:]|yılında,?)\s*~u', '', $metin[$n] ?? '');
			$olay[$n] = mb_strlen($t) < 15 || Yazar::adEksikMi($t, $x['metin']) || Yazar::uydurmaMi($t, $x['yil'] . ' ' . $x['metin'] . ' ' . $arka) ? $x['metin'] : $t;
		}
		$hepsi = $arka . ' ' . implode(' ', array_map(fn($x) => $x['yil'] . ' ' . $x['metin'], $v['satir']));
		$temiz = fn($t) => trim(strtr((string) $t, ['#' => '', '`' => '']));
		foreach (['baslik', 'kapak', 'soru'] AS $a)
		{
			$c[$a] = str_replace('*', '', (string) $c[$a]);
		}
		$c['hikaye'] = array_values(array_filter(array_map($temiz, $c['hikaye']), fn($p) => $p !== '' && !Yazar::uydurmaMi($p, $hepsi)));
		$m = $v['satir'][$v['secim']['manset']];
		$kapak = $temiz($c['kapak']);
		$v['yazi'] = [
			'giris' => Yazar::uydurmaMi($c['giris'], $hepsi) ? '' : $temiz($c['giris']), 'baslik' => $temiz($c['baslik']), 'hikaye' => $c['hikaye'], 'olay' => array_map($temiz, $olay), 'soru' => $temiz($c['soru']),
			'kapak' => $kapak === '' || mb_strlen($kapak) > 90 || Yazar::uydurmaMi($kapak, $hepsi) ? mb_substr($m['metin'], 0, 80) : rtrim($kapak, '.'),
		];
		return ['durum' => 'oku', 'veri' => json_encode($v, JSON_UNESCAPED_UNICODE)];
	}

	protected static function oku(array $v): array
	{
		$y = &$v['yazi'];
		$l = ['giris' => $y['giris'], 'baslik' => $y['baslik'], 'kapak' => $y['kapak'], 'soru' => $y['soru']];
		foreach (['hikaye', 'olay'] AS $a)
		{
			foreach ($y[$a] AS $k => $t)
			{
				$l["$a:$k"] = $t;
			}
		}
		foreach (Yazar::oku($l) AS $k => $t)
		{
			$p = explode(':', $k);
			isset($p[1]) ? $y[$p[0]][$p[1]] = $t : $y[$k] = $t;
		}
		return ['durum' => 'hazir', 'veri' => json_encode($v, JSON_UNESCAPED_UNICODE)];
	}

	/** Aynı yılın aynı olayını anlatan satırlardan biri kalır (manşet varsa o) */
	protected static function tekrarsiz(array $l, array $satir, string $manset): array
	{
		$kok = function (string $n) use ($satir): array
		{
			preg_match_all('~\p{L}{5,}~u', mb_strtolower($satir[$n]['metin']), $m);
			return array_diff(array_map(fn($x) => mb_substr($x, 0, 6), $m[0]), ['türkiy', 'yapıla', 'edildi', 'başlad']);
		};
		$s = [];
		foreach ($l AS $n)
		{
			foreach ($s AS $i => $e)
			{
				if ($satir[$e]['yil'] === $satir[$n]['yil'] && array_intersect($kok($e), $kok($n)))
				{
					$s[$i] = $n === $manset || ($e !== $manset && mb_strlen($satir[$n]['metin']) > mb_strlen($satir[$e]['metin'])) ? $n : $e;
					continue 2;
				}
			}
			$s[] = $n;
		}
		return $s;
	}

	protected static function bb(string $t): string
	{
		$t = preg_replace('~\*\*\s*([^*\n]+?)\s*\*\*~u', '[B]$1[/B]', strtr($t, ['[' => '(', ']' => ')']));
		return str_replace('*', '', $t);
	}

	public static function mesaj(\DateTime $g, array $v, int $resim): string
	{
		$ad = self::ad($g);
		$y = $v['yazi'];
		$m = $v['satir'][$v['secim']['manset']];
		$b = $resim ? "[ATTACH type=\"full\" alt=\"$ad Tarihte Bugün\"]{$resim}[/ATTACH]\n\n" : '';
		$b .= $y['giris'] !== '' ? self::bb($y['giris']) . "\n\n" : '';
		if ($y['hikaye'])
		{
			$b .= "[HEADING=2]Günün Olayı: {$m['yil']} - " . self::bb($y['baslik'] ?: $y['kapak']) . "[/HEADING]\n" . implode("\n\n", array_map([self::class, 'bb'], $y['hikaye'])) . "\n\n";
		}
		foreach (['turkiye' => "Türkiye Tarihinde $ad", 'dunya' => "Dünya Tarihinde $ad"] AS $k => $bas)
		{
			if ($v['secim'][$k])
			{
				$b .= "[HEADING=2]{$bas}[/HEADING]\n[LIST]\n" . implode("\n", array_map(fn($n) => "[*][B]{$v['satir'][$n]['yil']}:[/B] " . self::bb($y['olay'][$n]), $v['secim'][$k])) . "\n[/LIST]\n\n";
			}
		}
		foreach (['dogum' => "$ad Günü Doğanlar", 'olum' => "$ad Günü Hayatını Kaybedenler"] AS $k => $bas)
		{
			if ($v['secim'][$k])
			{
				$b .= "[HEADING=2]{$bas}[/HEADING]\n[LIST]\n" . implode("\n", array_map(fn($n) => "[*][B]{$v['satir'][$n]['yil']}:[/B] " . self::bb($v['satir'][$n]['metin']), $v['secim'][$k])) . "\n[/LIST]\n\n";
			}
		}
		if ($v['secim']['ozel'])
		{
			$b .= "[HEADING=2]Bugünün Özel Günleri[/HEADING]\n[LIST]\n" . implode("\n", array_map(fn($n) => '[*]' . self::bb($v['satir'][$n]['metin']), $v['secim']['ozel'])) . "\n[/LIST]\n\n";
		}
		$b .= $y['soru'] !== '' ? '[B]' . self::bb($y['soru']) . "[/B]\n\n" : '';
		$dun = (clone $g)->modify('-1 day');
		if (($d = self::satir($dun)) && ($t = \XF::em()->find('XF:Thread', $d['thread_id'])) && $t->discussion_state === 'visible')
		{
			$b .= "Önceki gün: [URL='" . \XF::app()->router('public')->buildLink('canonical:threads', $t) . "']" . self::ad($dun) . " Tarihte Bugün[/URL]\n\n";
		}
		return $b . "[SIZE=2]Kaynak: [URL='" . str_replace("'", '%27', $v['adres']) . "']Vikipedi, {$ad}[/URL] (CC BY-SA 4.0). Metin yapay zekâ yardımıyla yeniden yazılmıştır.[/SIZE]";
	}

	protected static function yayinla(\DateTime $g, array $s, array $v): array
	{
		$o = \XF::options();
		$ad = self::ad($g);
		/** @var ?User $u */
		$u = \XF::em()->findOne('XF:User', ['username' => trim((string) $o->tbTrYazar)]);
		$f = \XF::em()->find('XF:Forum', (int) $o->tbTrBolum, 'Node');
		if (!$u || !$f)
		{
			throw new Bekle(!$u ? 'Konuyu açacak üye bulunamadı' : 'Bölüm bulunamadı');
		}
		$m = $v['satir'][$v['secim']['manset']];
		$hash = md5(\XF::generateRandomString(32));
		$slug = \XF::app()->router('public')->prepareStringForUrl("$ad tarihte bugun", true) ?: 'tarihte-bugun';
		$resim = (int) \XF::service(PreparerService::class)->insertAttachment(\XF::repository('XF:Attachment')->getAttachmentHandler('post'), new FileWrapper(Kapak::ciz($ad, $m['yil'], $v['yazi']['kapak']), "$slug.webp"), $u, $hash)->attachment_id;
		$mesaj = self::mesaj($g, $v, $resim);
		/** @var ?Thread $eski */
		$eski = $s['thread_id'] ? \XF::em()->find('XF:Thread', $s['thread_id'], 'FirstPost') : null;
		$k = \XF::asVisitor($u, function () use ($eski, $f, $ad, $mesaj, $hash, $resim, $slug)
		{
			if ($eski && $eski->discussion_state === 'visible' && $eski->FirstPost)
			{
				$d = \XF::service('XF:Post\Editor', $eski->FirstPost);
				$d->setIsAutomated();
				$d->logEdit(false);
				$d->setMessage($mesaj);
				$d->setAttachmentHash($hash);
				if (!$d->validate($hata))
				{
					throw new \RuntimeException(implode(' ', array_map('strval', $hata)));
				}
				$d->save();
				// Eski kapak kalmasın: bu eklentinin aynı adla koyduğu önceki dosya
				foreach (\XF::finder('XF:Attachment')->where(['content_type' => 'post', 'content_id' => $eski->first_post_id])->where('attachment_id', '<>', $resim)->with('Data')->fetch() AS $e)
				{
					if ($e->Data && $e->Data->filename === "$slug.webp")
					{
						$e->delete();
					}
				}
				return $eski;
			}
			/** @var CreatorService $d */
			$d = \XF::service(CreatorService::class, $f);
			$d->setIsAutomated();
			$d->setPerformValidations(false);
			$d->setContent("$ad Tarihte Bugün Ne Oldu?", $mesaj);
			$d->logIp(false);
			$d->setAttachmentHash($hash);
			$d->setDiscussionState('visible');
			$d->setTags(['tarihte bugün', mb_strtolower(strtr("$ad tarihte bugün", ['I' => 'ı', 'İ' => 'i']))]);
			if (!$d->validate($hata))
			{
				throw new \RuntimeException(implode(' ', array_map('strval', $hata)));
			}
			$k = $d->save();
			$d->sendNotifications();
			return $k;
		});
		// Barda sırayla görünen olaylar: önce manşet, sonra Türkiye ve dünyadan ikişer olay
		$l = [['yil' => $m['yil'], 'metin' => $v['yazi']['kapak']]];
		foreach (array_merge(array_slice(array_reverse(array_diff($v['secim']['turkiye'], [$v['secim']['manset']])), 0, 2), array_slice(array_reverse(array_diff($v['secim']['dunya'], [$v['secim']['manset']])), 0, 2)) AS $n)
		{
			$t = preg_split('~(?<=[a-zçğıöşü)]{3}[.!?])\s+(?=[A-ZÇĞİÖŞÜ])~u', str_replace('*', '', $v['yazi']['olay'][$n]))[0];
			if (mb_strlen($t) <= 150)
			{
				$l[] = ['yil' => $v['satir'][$n]['yil'], 'metin' => rtrim($t, '.')];
			}
		}
		\XF::registry()->set('tbTarih', ['gun' => (int) $g->format('j'), 'ay' => self::AY[(int) $g->format('n')], 'tarih' => $g->format('Y-m-d'), 'thread_id' => $k->thread_id, 'title' => $k->title, 'olay' => $l]);
		return ['durum' => 'yayinda', 'thread_id' => $k->thread_id, 'manset' => $m['yil'] . ' - ' . $v['yazi']['kapak'], 'yayin' => time(), 'veri' => json_encode($v, JSON_UNESCAPED_UNICODE)];
	}

	/** Ana sayfa barı; konu silinmiş ya da gizlenmişse çıkmaz */
	public static function bar(string $yer): array
	{
		$o = \XF::options();
		$b = empty($o->tbTrBar) || $o->tbTrYer !== $yer ? null : \XF::registry()->get('tbTarih');
		if (!$b || $b['tarih'] < self::simdi()->modify('-2 days')->format('Y-m-d'))
		{
			return [];
		}
		$k = \XF::em()->find('XF:Thread', $b['thread_id'], ['Forum', 'Forum.Node']);
		return $k && $k->canView() ? $b + ['konu' => $k] : [];
	}
}
