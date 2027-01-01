<?php

namespace TekBilgin\Download;

use XF\Entity\Attachment;
use XF\Repository\UserRepository;

/** VirusTotal sırası: her çağrıda en çok bir dosyayı ilerletir. */
class Tarayici
{
	public static function vt(): VirusTotal
	{
		return new VirusTotal(dirname(\XF::getRootDirectory(), 2));
	}

	public static function acik(): bool
	{
		return \XF::options()->tekDlTarama && self::vt()->anahtar() !== '';
	}

	public static function baslat(): void
	{
		if (self::acik())
		{
			\XF::app()->jobManager()->enqueueUnique('tekDlTara', Job\Tara::class, [], false);
		}
	}

	/** Bekleyen dosyaların parmak izini sunucuda hesaplar: günlük hak bitse de kartta VirusTotal raporunun bağlantısı çıkar. */
	public static function izler(int $sure = 8): void
	{
		$db = \XF::db();
		$son = microtime(true) + $sure;
		foreach ($db->fetchAllColumn("SELECT data_id FROM xf_tek_dl_dosya WHERE durum = 0 AND sha256 = '' ORDER BY data_id DESC LIMIT 100") AS $id)
		{
			$a = \XF::finder('XF:Attachment')->where(['data_id' => $id, 'content_type' => 'post', 'unassociated' => 0])->fetchOne();
			$y = $a ? Dosyalar::yol($a) : null;
			$db->update('xf_tek_dl_dosya', $y ? ['sha256' => hash_file('sha256', $y)] : ['durum' => 3, 'tarih' => time()], 'data_id = ?', $id);
			if (microtime(true) > $son)
			{
				return;
			}
		}
	}

	public static function izBekliyor(): bool
	{
		return (bool) \XF::db()->fetchOne("SELECT 1 FROM xf_tek_dl_dosya WHERE durum = 0 AND sha256 = '' LIMIT 1");
	}

	/** Sırada iş kaldıysa true. */
	public static function adim(): bool
	{
		if (!self::acik())
		{
			return false;
		}
		$db = \XF::db();
		self::izler();
		$bul = "SELECT * FROM xf_tek_dl_dosya WHERE durum IN (0, 4) AND sonraki <= ? ORDER BY durum DESC, data_id DESC LIMIT 1";
		$d = $db->fetchRow($bul, time());
		if (!$d || $d['durum'] == 0)
		{
			// Yeni yüklenenler hemen, eskiler azar azar sıraya girer; resimler taranmaz.
			$db->query("
				INSERT IGNORE INTO xf_tek_dl_dosya (data_id)
				SELECT DISTINCT a.data_id FROM xf_attachment AS a
				INNER JOIN xf_attachment_data AS d ON (d.data_id = a.data_id)
				LEFT JOIN xf_tek_dl_dosya AS s ON (s.data_id = a.data_id)
				WHERE a.content_type = 'post' AND a.unassociated = 0 AND d.thumbnail_width = 0 AND d.width = 0 AND s.data_id IS NULL
				ORDER BY a.data_id DESC LIMIT 10
			");
			$d = $db->fetchRow($bul, time());
		}
		if (!$d)
		{
			return (bool) $db->fetchOne('SELECT 1 FROM xf_tek_dl_dosya WHERE durum IN (0, 4) LIMIT 1');
		}

		/** @var Attachment|null $a */
		$a = \XF::finder('XF:Attachment')->where(['data_id' => $d['data_id'], 'content_type' => 'post', 'unassociated' => 0])->fetchOne();
		if (!$a)
		{
			$db->delete('xf_tek_dl_dosya', 'data_id = ?', $d['data_id']);
			return true;
		}
		// Herkese açık olmayan bölümlerin dosyaları VirusTotal'a gönderilmez, yalnız parmak iziyle sorulur.
		$misafir = \XF::repository(UserRepository::class)->getGuestUser();
		$gonderilir = (bool) \XF::asVisitor($misafir, function () use ($a)
		{
			$p = $a->Container;
			return $p && $p->canView();
		});
		@set_time_limit(280);
		$y = self::vt()->ilerlet($d, Dosyalar::yol($a), $a->extension, $gonderilir);
		if ($y === null)
		{
			$db->update('xf_tek_dl_dosya', ['sonraki' => time() + 60], 'data_id = ?', $d['data_id']);
			return true;
		}
		$db->update('xf_tek_dl_dosya', $y, 'data_id = ?', $d['data_id']);
		return true;
	}
}
