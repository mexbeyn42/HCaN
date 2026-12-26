<?php

namespace TekBilgin\Tarih;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		$templater->addFunction('tb_tarih', function ($t, &$escape, $yer = '')
		{
			try
			{
				return Gun::bar((string) $yer);
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Tarihte Bugün: ');
				return [];
			}
		});
	}
}
