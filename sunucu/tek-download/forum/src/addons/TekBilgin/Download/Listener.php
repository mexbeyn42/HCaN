<?php

namespace TekBilgin\Download;

use XF\Entity\Attachment;
use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Manager;
use XF\Mvc\Entity\Structure;
use XF\Template\Templater;

class Listener
{
	protected static $reklam = 0;

	/** Tarama sonucu eklerle aynı sorguda gelir; sayfaya ek sorgu binmez. */
	public static function ekYapisi(Manager $em, Structure &$structure)
	{
		$structure->relations['TekDosya'] = ['entity' => 'TekBilgin\Download:Dosya', 'type' => Entity::TO_ONE, 'conditions' => 'data_id', 'primary' => true];
		$structure->defaultWith[] = 'TekDosya';
	}

	public static function sablon(\XF\Container $container, Templater &$templater)
	{
		$templater->addFunction('tek_ekler', function ($t, &$escape, $ekler, $mesaj)
		{
			return self::ayir($ekler, $mesaj);
		});
		$templater->addFunction('tek_dosyali', function ($t, &$escape, $mesaj)
		{
			// İlk mesajda reklam dosyaların değil yazının altındadır
			return \XF::options()->tekDlReklam && !self::ilk($mesaj) && $mesaj->attach_count && self::ayir($mesaj->Attachments, $mesaj)['varmi'];
		});
		$templater->addFunction('tek_tur', function ($t, &$escape, $ad)
		{
			return Tur::bul($ad);
		});
		$templater->addFunction('tek_tarama', function ($t, &$escape, Attachment $a)
		{
			$d = $a->TekDosya;
			return $d && \XF::options()->tekDlTarama ? $d : null;
		});
		$templater->addFunction('tek_reklam', function ($t, &$escape, $mesaj)
		{
			$o = \XF::options();
			if (!$o->tekDlReklam || !$mesaj instanceof \XF\Entity\Post || self::ilk($mesaj) || \XF::visitor()->isMemberOf($o->tbReklamGizli['forum'] ?? []) || self::$reklam >= $o->tekDlReklamSayfa)
			{
				return false;
			}
			self::$reklam++;
			return true;
		});
	}

	protected static function ilk($mesaj): bool
	{
		return $mesaj instanceof \XF\Entity\Post && $mesaj->isFirstPost();
	}

	protected static function ayir($ekler, $mesaj): array
	{
		$r = ['dosya' => [], 'resim' => [], 'varmi' => false];
		foreach ($ekler ?: [] AS $id => $a)
		{
			if (!$mesaj->isAttachmentEmbedded($a))
			{
				$r[$a->has_thumbnail ? 'resim' : 'dosya'][$id] = $a;
			}
			$r['varmi'] = $r['varmi'] || !$a->has_thumbnail;
		}
		return $r;
	}
}
