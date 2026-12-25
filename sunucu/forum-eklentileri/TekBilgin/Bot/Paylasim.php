<?php

namespace TekBilgin\Bot;

use XF\Entity\Thread;

/**
 * Yayınlanan konuları sosyal medyada paylaşır. Hedefler yönetimden eklenir,
 * giriş bilgileri orada girilir; burada saklanmaz. Her hedef tek tek, sırayla,
 * foruma yük bindirmeden arka planda gönderilir.
 */
class Paylasim
{
	/** Desteklenen hedef türleri: anahtar => [ad, alan listesi]. Alanlar yönetim formunda istenir. */
	public const TUR = [
		'telegram' => ['Telegram kanalı', ['jeton' => 'Bot jetonu (BotFather)', 'kanal' => 'Kanal (@kanaladi ya da -100… kimliği)']],
		'bluesky' => ['Bluesky', ['kullanici' => 'Kullanıcı (ornek.bsky.social)', 'sifre' => 'Uygulama şifresi (App Password)']],
		'mastodon' => ['Mastodon', ['sunucu' => 'Sunucu (https://mastodon.social)', 'jeton' => 'Erişim jetonu']],
		'discord' => ['Discord kanalı', ['webhook' => 'Webhook adresi']],
		'facebook' => ['Facebook sayfası', ['sayfa' => 'Sayfa kimliği', 'jeton' => 'Sayfa erişim jetonu']],
		'x' => ['X (Twitter)', ['anahtar' => 'API Key', 'gizli' => 'API Secret', 'jeton' => 'Access Token', 'jeton_gizli' => 'Access Token Secret']],
		'webhook' => ['Genel webhook (Make/Zapier/IFTTT)', ['webhook' => 'Webhook adresi']],
	];

	public static function enqueue(int $threadId): void
	{
		if (empty(\XF::options()->tbPayAcik) || !self::hedefler())
		{
			return;
		}
		\XF::app()->jobManager()->enqueue(Job\Paylas::class, ['thread_id' => $threadId]);
	}

	/** @return array<int,array{tur:string,ayar:array}> etkin hedefler */
	public static function hedefler(): array
	{
		$l = [];
		foreach (\XF::db()->fetchAll("SELECT tur, ayar FROM xf_tb_bot_hedef WHERE aktif = 1 ORDER BY sira, hedef_id") AS $h)
		{
			$ayar = json_decode($h['ayar'], true) ?: [];
			if (isset(self::TUR[$h['tur']]) && array_filter($ayar))
			{
				$l[] = ['tur' => $h['tur'], 'ayar' => $ayar];
			}
		}
		return $l;
	}

	/** Konudan paylaşım metni: başlık + kısa özet + bağlantı. */
	public static function metin(Thread $t, int $sinir = 280): array
	{
		$url = \XF::app()->router('public')->buildLink('canonical:threads', $t);
		$ozet = '';
		if ($t->FirstPost)
		{
			$ozet = Oku::duz(\XF::app()->bbCode()->render($t->FirstPost->message, 'html', 'post', $t->FirstPost));
			$ozet = mb_substr($ozet, 0, 160);
		}
		$etiket = [];
		foreach (array_slice((array) $t->tags, 0, 3) AS $tg)
		{
			$etiket[] = '#' . preg_replace('~[^\p{L}\p{N}]~u', '', str_replace(' ', '', $tg['tag']));
		}
		$bas = $t->title;
		$kuyruk = "\n" . $url . ($etiket ? "\n" . implode(' ', $etiket) : '');
		$yer = $sinir - mb_strlen($kuyruk) - 2;
		$govde = $ozet && mb_strlen($bas) + 2 < $yer ? $bas . "\n\n" . mb_substr($ozet, 0, $yer - mb_strlen($bas) - 2) : mb_substr($bas, 0, $yer);
		return ['baslik' => $bas, 'ozet' => $ozet, 'url' => $url, 'etiket' => $etiket, 'metin' => trim($govde) . $kuyruk];
	}

	/** Konunun kapak görseli (ilk ek) dosya yolu, varsa. */
	public static function kapakYolu(Thread $t): ?string
	{
		$a = $t->FirstPost ? $t->FirstPost->Attachments : null;
		$ilk = $a ? $a->first() : null;
		if ($ilk && $ilk->Data && in_array($ilk->Data->extension, ['webp', 'jpg', 'jpeg', 'png'], true))
		{
			$yol = $ilk->Data->getAbstractedDataPath();
			$fs = \XF::fs();
			if ($fs->has($yol))
			{
				$t2 = \XF\Util\File::getTempFile();
				file_put_contents($t2, $fs->read($yol));
				return $t2;
			}
		}
		return null;
	}
}
