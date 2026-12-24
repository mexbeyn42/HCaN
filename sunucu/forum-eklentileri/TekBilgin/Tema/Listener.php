<?php

namespace TekBilgin\Tema;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		$dene = function (\Closure $f, $bos)
		{
			try
			{
				return $f();
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Tek Tema: ');
				return $bos;
			}
		};
		$templater->addFunction('tb_son_konu', fn($t, &$escape, $bolum, $adet = 2) => $dene(fn() => Veri::sonKonular((int) $bolum, (int) $adet), []));
		$templater->addFunction('tb_gelenler', fn($t, &$escape, $saat = 24) => $dene(fn() => Veri::gelenler((int) $saat), []));
		$templater->addFunction('tb_cerceve', fn($t, &$escape, $u) => $dene(fn() => Veri::cerceve($u, $t->getStyle()), ''));
	}
}
