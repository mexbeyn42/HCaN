<?php

namespace TekBilgin\Bot;

class Cron
{
	/** Aynı anda en çok bu kadar konu yazılır; biri yapay zekâ beklerken öbürleri sürer */
	public const YAZILAN = 4;
	/** Yayın saatini bekleyen hazır konu sayısı en çok bu kadar olur */
	public const STOK = 16;

	public static function bak()
	{
		if (!\TekBilgin\Bot\Lisans::acik()) { return; }
		$o = \XF::options();
		if (gmdate('Gi', \XF::$time) < 5)
		{
			Hafiza::topla();
		}
		$is = \XF::app()->jobManager();
		if (!empty($o->tbKbAcik) && !empty($o->tbKbMedya) && ($d = Zaman::yayin('m')) && $d[0] && $d[1] <= \XF::$time && !$is->getUniqueJob('tbBotMedya'))
		{
			$is->enqueueUnique('tbBotMedya', Job\Medya::class, ['dilim' => $d[0]], false);
		}
		if (!$is->getUniqueJob('tbBot') && (self::gerek() || \XF::db()->fetchOne("SELECT 1 FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle', 'yayinla') AND sonraki <= ? LIMIT 1", \XF::$time)))
		{
			$is->enqueueUnique('tbBot', Job\Hazirla::class, [], false);
		}
	}

	/** Yeni konu seçilmeli mi: önümüzdeki bir günün boş saatlerine yetecek kadar hazırlık yapılır */
	public static function gerek(): bool
	{
		if (empty(\XF::options()->tbKbAcik) || (int) \XF::app()->simpleCache()->getValue('TekBilgin/Bot', 'ara') > time())
		{
			return false;
		}
		$s = \XF::db()->fetchPairs("SELECT asama = 'yayinla', COUNT(*) FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle', 'yayinla') GROUP BY 1");
		$yaz = (int) ($s[0] ?? 0);
		$hazir = (int) ($s[1] ?? 0);
		return $yaz < self::YAZILAN && $hazir < self::STOK && $yaz + $hazir < count(Zaman::bos('y', 86400));
	}

	/** Seçilecek yazı bulunamadıysa siteler her beş dakikada bir değil, bir süre sonra yeniden gezilir */
	public static function dinlen(int $sn): void
	{
		\XF::app()->simpleCache()->setValue('TekBilgin/Bot', 'ara', time() + $sn);
	}
}
