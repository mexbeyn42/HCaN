<?php

namespace TekBilgin\Onek;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		if (!\TekBilgin\Onek\Lisans::acik()) { return; }
		$templater->addFunction('tb_onekler', function ($t, &$escape)
		{
			try
			{
				return Tasarim::stil();
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Ön ek: ');
				return [];
			}
		});
	}
}
