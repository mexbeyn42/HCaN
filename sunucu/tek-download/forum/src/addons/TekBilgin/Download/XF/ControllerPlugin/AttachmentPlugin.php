<?php

namespace TekBilgin\Download\XF\ControllerPlugin;

use XF\Entity\Attachment;

class AttachmentPlugin extends XFCP_AttachmentPlugin
{
	public function displayAttachment(Attachment $attachment, $allowViewLog = true)
	{
		// Yarıda kalıp süren indirme ve yalnız başlık soran istek yeni indirme sayılmaz.
		$aralik = (string) $this->request->getServer('HTTP_RANGE');
		if (($aralik !== '' && !preg_match('/^bytes=0-/', $aralik)) || $this->request->getServer('REQUEST_METHOD') === 'HEAD')
		{
			$allowViewLog = false;
		}
		$reply = parent::displayAttachment($attachment, $allowViewLog);

		// Telefon uygulamaları aynı indirmeyi arka arkaya iki kez ister; iki dakika içindekiler tek sayılır.
		$uye = \XF::visitor()->user_id;
		if ($allowViewLog && !$attachment->temp_hash && !$attachment->has_thumbnail
			&& $reply instanceof \XF\Mvc\Reply\View && !$reply->getParam('return304'))
		{
			$this->tekGunSay($attachment, $uye);
			$uye && \XF::db()->query('
				INSERT INTO xf_tek_dl_indiren (attachment_id, user_id, ilk, son, adet) VALUES (?, ?, ?, ?, 1)
				ON DUPLICATE KEY UPDATE adet = adet + IF(son < VALUES(son) - 120, 1, 0), son = VALUES(son)
			', [$attachment->attachment_id, $uye, \XF::$time, \XF::$time]);
		}
		return $reply;
	}

	/** Günlük toplamlar: botlar ve iki dakika içindeki tekrarlar sayılmaz. */
	protected function tekGunSay(Attachment $a, $uye)
	{
		if ($this->request->getRobotName()
			|| (function_exists('apcu_enabled') && apcu_enabled() && !apcu_add('tekdl:' . $a->attachment_id . ':' . ($uye ?: $this->request->getIp()), 1, 120)))
		{
			return;
		}
		$gun = (new \DateTime('now', new \DateTimeZone('Europe/Istanbul')))->format('Ymd');
		\XF::db()->query('
			INSERT INTO xf_tek_dl_gun (gun, uzanti, adet, bayt) VALUES (?, ?, 1, ?)
			ON DUPLICATE KEY UPDATE adet = adet + 1, bayt = bayt + VALUES(bayt)
		', [$gun, substr(strtolower($a->extension), 0, 12), $a->file_size]);
	}
}
