<?php

namespace TekBilgin\Bot;

class Cron
{
	public static function bak()
	{
		$o = \XF::options();
		if (gmdate('Gi', \XF::$time) < 5)
		{
			Hafiza::topla();
		}
		$db = \XF::db();
		if (!empty($o->tbKbAcik) && !$db->fetchOne("SELECT 1 FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle', 'yayinla') LIMIT 1") && ($d = Zaman::bekleyen()))
		{
			\XF::app()->jobManager()->enqueueUnique('tbBot', Job\Hazirla::class, ['dilim' => $d], false);
			return;
		}
		if (!empty($o->tbKbAcik) && Medya::bekliyor())
		{
			\XF::app()->jobManager()->enqueueUnique('tbBotMedya', Job\Medya::class, [], false);
		}
		if ($db->fetchOne("SELECT 1 FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle', 'yayinla') AND sonraki <= ? LIMIT 1", \XF::$time))
		{
			\XF::app()->jobManager()->enqueueUnique('tbBot', Job\Hazirla::class, [], false);
		}
	}
}
