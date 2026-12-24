<?php

namespace TekBilgin\Tema;

use XF\Entity\Thread;

/** Konu bağlantısı paylaşılınca çıkan resim: ilk mesajda ilk geçen resim, yoksa ayardaki yedek. */
class Paylas
{
	public static function konu($konu, $mesaj = null): array
	{
		$o = \XF::options();
		if (!$konu instanceof Thread || !($o->tbPaylas ?? true))
		{
			return [];
		}
		$yedek = ['url' => (string) ($o->tbPaylasResim ?? ''), 'en' => 0, 'boy' => 0];
		$mesaj = $mesaj ?: $konu->FirstPost;
		if (!$mesaj || in_array($konu->node_id, Veri::liste($o->tbPaylasHaric ?? ''), true))
		{
			return $yedek;
		}
		$ekler = $mesaj->attach_count ? $mesaj->Attachments : [];
		$en = (int) ($o->tbPaylasEn ?? 200);
		$uygun = [];
		foreach ($ekler AS $e)
		{
			if ($e->has_thumbnail && $e->Data && $e->Data->thumbnail_width >= $en)
			{
				$uygun[$e->attachment_id] = $e;
			}
		}
		// Mesajdaki sıra: eklenen resim ya da dış adres, hangisi önce geçiyorsa
		preg_match_all('~\[ATTACH[^\]]*\](\d+)\[/ATTACH\]|\[IMG[^\]]*\]\s*(https://[^\s\[\]"<>]{8,900})\s*\[/IMG\]~i', $mesaj->message, $m, PREG_SET_ORDER);
		foreach ($m AS $x)
		{
			if (!empty($x[1]) && isset($uygun[$x[1]]))
			{
				return self::ek($uygun[$x[1]]);
			}
			if (!empty($x[2]) && ($o->tbPaylasDis ?? true))
			{
				return ['url' => html_entity_decode($x[2]), 'en' => 0, 'boy' => 0];
			}
		}
		return $uygun ? self::ek(reset($uygun)) : $yedek;
	}

	protected static function ek(\XF\Entity\Attachment $e): array
	{
		$u = (string) $e->thumbnail_url;
		if ($u !== '' && $u[0] === '/')
		{
			$u = preg_replace('#^(https?://[^/]+).*$#', '$1', \XF::options()->boardUrl) . $u;
		}
		return ['url' => $u, 'en' => (int) $e->Data->thumbnail_width, 'boy' => (int) $e->Data->thumbnail_height];
	}
}
