<?php

namespace TekBilgin\Urun;

use TekBilgin\Bot\Islem;

/** Cihaz botu: 10 dakikada bir birkaç sayfa okur, fiyatları yeniler ve sırası gelen cihazın konusunu açar. Yapay zekâ kullanmaz. */
class Bot
{
	const PAY = ['telefon' => 3, 'laptop' => 2, 'masaustu' => 1];

	public static function calis(): void
	{
		if (!\TekBilgin\Urun\Lisans::acik()) { return; }
		$o = \XF::options();
		if (empty($o->tbUrAcik) || !Urun::bolumler() || !apcu_add('tburun:kilit', 1, 240))
		{
			return;
		}
		try
		{
			$r = \XF::registry()->get('tbUrun') ?: [];
			if (($r['harita'] ?? 0) < \XF::$time - 86400)
			{
				$r['yeni'] = Oku::harita();
				$r['harita'] = $r['yeni'] < 0 ? \XF::$time - 82800 : \XF::$time;
				\XF::registry()->set('tbUrun', $r);
			}
			else
			{
				($r['bekle'] ?? 0) < \XF::$time && self::oku(3);
			}
			self::sirasiMi() && self::yayinla();
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Tek Cihaz: ');
		}
		apcu_delete('tburun:kilit');
	}

	/** Önce hiç okunmamış adresler, sonra yayındaki cihazların bir günü geçen fiyatları, en son sırada bekleyenler */
	public static function oku(int $adet): array
	{
		$db = \XF::db();
		$t = \XF::$time;
		$l = $db->fetchAll('SELECT * FROM xf_tb_urun_kaynak WHERE bakis = 0 ORDER BY kaynak_id LIMIT ' . $adet);
		$kalan = $adet - count($l);
		$kalan && $l = array_merge($l, $db->fetchAll("SELECT k.* FROM xf_tb_urun_kaynak k INNER JOIN xf_tb_urun u ON u.urun_id = k.urun_id AND u.durum = 'yayinda' WHERE k.bakis < ? AND k.hata < 5 ORDER BY k.bakis LIMIT " . $kalan, $t - 86400));
		$kalan = $adet - count($l);
		$kalan && $l = array_merge($l, $db->fetchAll('SELECT * FROM xf_tb_urun_kaynak WHERE bakis > 0 AND bakis < ? AND hata < 5 AND kaynak_id NOT IN (' . implode(',', array_merge([0], array_column($l, 'kaynak_id'))) . ') ORDER BY bakis LIMIT ' . $kalan, $t - 5 * 86400));
		$r = [];
		if ($l)
		{
			$s = Oku::al(array_column($l, 'adres'));
			foreach ($l AS $k)
			{
				[$kod, $h] = $s[$k['adres']];
				// Mağazaya ulaşılamadıysa kayıt bozulmaz, bir sonraki turda yeniden bakılır
				if ($kod === 0 || $kod === 403 || $kod === 429 || $kod >= 500)
				{
					// Mağaza bağlantıyı kesmişse altı saat hiç istek gönderilmez
					$g = \XF::registry()->get('tbUrun') ?: [];
					$g['bekle'] = $t + 21600;
					\XF::registry()->set('tbUrun', $g);
					$r[$k['adres']] = -$kod;
					continue;
				}
				$r[$k['adres']] = Urun::kaydet($k, $kod === 200 ? Oku::coz($h, $k['tur']) : null);
			}
		}
		return $r;
	}

	/** Günün konuları 09.00 ile 23.00 arasına eşit dağılır */
	public static function sirasiMi(): bool
	{
		$n = (int) \XF::options()->tbUrGunluk;
		$g = (new \DateTime('today', new \DateTimeZone('Europe/Istanbul')))->getTimestamp();
		$gecen = (\XF::$time - $g - 9 * 3600) / (14 * 3600);
		return $n > 0 && $gecen >= 0 && (int) \XF::db()->fetchOne('SELECT COUNT(*) FROM xf_tb_urun WHERE yayin >= ?', $g) < min($n, floor($gecen * $n) + 1);
	}

	/** Sıradaki cihaz: payına göre geride kalan tür, o türde en az konusu olan marka, o markanın en yeni modeli */
	public static function aday(string $tur = ''): ?array
	{
		$db = \XF::db();
		$say = $db->fetchPairs("SELECT tur, COUNT(*) FROM xf_tb_urun WHERE durum = 'yayinda' GROUP BY tur");
		$bek = $db->fetchPairs("SELECT tur, COUNT(*) FROM xf_tb_urun WHERE durum = 'sira' AND stok = 1 GROUP BY tur");
		$l = array_filter(self::PAY, fn($t) => isset($bek[$t]) && ($tur === '' || $t === $tur), ARRAY_FILTER_USE_KEY);
		uksort($l, fn($a, $b) => ($say[$a] ?? 0) / $l[$a] <=> ($say[$b] ?? 0) / $l[$b]);
		$tur = (string) key($l);
		$atla = [0];
		foreach (new \APCUIterator('/^tburun:resimsiz:/') AS $k)
		{
			$atla[] = (int) substr(strrchr($k['key'], ':'), 1);
		}
		$x = $tur === '' ? null : $db->fetchRow("SELECT u.urun_id FROM xf_tb_urun u LEFT JOIN (SELECT marka, COUNT(*) n FROM xf_tb_urun WHERE durum = 'yayinda' AND tur = ? GROUP BY marka) m ON m.marka = u.marka
			WHERE u.durum = 'sira' AND u.stok = 1 AND u.tur = ? AND u.urun_id NOT IN (" . implode(',', $atla) . ") ORDER BY IFNULL(m.n, 0), u.sku DESC LIMIT 1", [$tur, $tur]);
		return $x ? Urun::bir((int) $x['urun_id']) : null;
	}

	/** @return int açılan konu; konu açılmadıysa 0 */
	/** Resmi sonradan gelen cihazın konusundaki kapağı yeniler */
	public static function kapak(int $id): bool
	{
		$db = \XF::db();
		$u = $db->fetchRow('SELECT * FROM xf_tb_urun WHERE urun_id = ? AND thread_id > 0', $id);
		$t = $u ? \XF::em()->find('XF:Thread', $u['thread_id']) : null;
		$p = $t ? $t->FirstPost : null;
		if (!$p || !preg_match('~(\[ATTACH[^\]]*\])(\d+)(\[/ATTACH\])~i', $p->message, $m))
		{
			return false;
		}
		$u = Urun::bir($id);
		$u['kisa'] = Urun::kisa($u);
		$eski = \XF::em()->find('XF:Attachment', (int) $m[2]);
		// Kullanıcı kapağı kendi resmiyle değiştirmişse dokunulmaz
		if ($eski && substr($eski->filename, -17) !== '-ozellikleri.webp')
		{
			return false;
		}
		$hash = md5(uniqid('tburun', true));
		$yeni = Islem::ekleyici($p->User, $hash)(Kapak::ciz($u, Urun::renk($u), $id), $eski ? $eski->filename : Foto::anahtar($u) . '-ozellikleri.webp');
		if (!$yeni)
		{
			return false;
		}
		\XF::asVisitor($p->User, function () use ($p, $m, $yeni, $hash, $eski)
		{
			$e = \XF::service('XF:Post\Editor', $p);
			$e->logEdit(false);
			$e->setMessage(str_replace($m[0], $m[1] . $yeni . $m[3], $p->message), false);
			$e->setAttachmentHash($hash);
			$e->save();
			$eski && $eski->delete();
		});
		return true;
	}

	/** $kimlik verilirse sıradaki yerine o cihazın konusu açılır (ör. artık satılmayan, fiyatı olmayan model) */
	public static function yayinla(string $tur = '', int $kimlik = 0): int
	{
		$db = \XF::db();
		for ($n = 0; $n < ($kimlik ? 1 : 3) && ($u = $kimlik ? Urun::bir($kimlik) : self::aday($tur)); $n++)
		{
			$y = new Yazi($u);
			$b = $y->baslik();
			// Aynı cihazın konusu bir üye ya da eski konu olarak açılmışsa yenisi açılmaz
			if ($v = $db->fetchOne("SELECT thread_id FROM xf_thread WHERE title = ? AND discussion_state = 'visible'", $b))
			{
				$db->update('xf_tb_urun', ['durum' => 'atlandi'], 'urun_id = ?', $u['urun_id']);
				continue;
			}
			$f = \XF::em()->find('XF:Forum', Urun::bolumBul($u['tur'], $u['marka']));
			$k = Islem::yazarKullanici();
			if (!$f || !$k)
			{
				return 0;
			}
			$u['kisa'] = Urun::kisa($u);
			try
			{
				Foto::bul($u) || Foto::magaza($u);
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Tek Cihaz resmi: ');
			}
			$hash = md5(uniqid('tburun', true));
			// Resmi bulunamayan cihazın konusu çizimle açılmaz; ertesi gün yeniden denenir
			if (Foto::dosya($u) === '')
			{
				apcu_store('tburun:resimsiz:' . $u['urun_id'], 1, 86400);
				continue;
			}
			$ad = \XF::app()->router('public')->prepareStringForUrl($u['model'], true);
			$id = Islem::ekleyici($k, $hash)(Kapak::ciz($u, Urun::renk($u), (int) $u['urun_id']), mb_substr($ad, 0, 80) . '-ozellikleri.webp');
			$m = $y->metin("[ATTACH=full alt=\"" . $u['model'] . " özellikleri\"]{$id}[/ATTACH]");
			$kisa = preg_replace('~\s*\(.*$~', '', $u['model']);
			// Günde onlarca cihaz konusu sosyal hesaplara yağmasın
			$o = \XF::options();
			$p = $o->tbKbPaylas ?? null;
			$o->tbKbPaylas = false;
			try
			{
				$t = Islem::konuAc($f, $k, $b, $m, 0, $hash, [$kisa . ' özellikleri', $kisa . ($u['fiyat'] ? ' fiyatı' : ' kaç mAh'), $kisa . ' inceleme', $u['tur'] === 'telefon' ? $kisa . ' batarya' : $kisa . ' ekran kartı']);
			}
			finally
			{
				$o->tbKbPaylas = $p;
			}
			$db->update('xf_tb_urun', ['thread_id' => $t->thread_id, 'durum' => 'yayinda', 'yayin' => \XF::$time], 'urun_id = ?', $u['urun_id']);
			\XF::triggerRunOnce();
			// Çeviri hakkı üyelerin ve rehberlerin konularına kalsın; İngilizcesi istenince hazırlanır
			\XF::app()->jobManager()->cancelUniqueJob('tbDil' . $t->first_post_id);
			// Asistan'ın günlük hakkı üyelerin sorularına kalsın: tanıtım konusu soru sayılmaz, altına yazılan sorular yine cevaplanır
			if (\XF::isAddOnActive('TekBilgin/Asistan'))
			{
				$db->delete('xf_tb_asistan', "thread_id = ? AND tur = 'konu' AND durum = 'sirada'", $t->thread_id);
			}
			Alan::doldur($t);
			Urun::tazele();
			return (int) $t->thread_id;
		}
		return 0;
	}
}
