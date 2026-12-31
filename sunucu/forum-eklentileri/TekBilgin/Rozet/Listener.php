<?php

namespace TekBilgin\Rozet;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		if (!\TekBilgin\Rozet\Lisans::acik()) { return; }
		$dene = function (\Closure $f)
		{
			try
			{
				return $f();
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Rozet: ');
				return [];
			}
		};
		$templater->addFunction('tb_rozet', fn($t, &$escape, $u, $kisa = false) => $dene(fn() => Rozetler::getir($u, (bool) $kisa)));
		$templater->addFunction('tb_uye_konu', fn($t, &$escape, $u, $adet = 5) => $dene(fn() => Rozetler::konular($u, (int) $adet)));
	}
}
