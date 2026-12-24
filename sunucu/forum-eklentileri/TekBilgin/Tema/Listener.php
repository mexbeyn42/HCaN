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
		$templater->addFunction('tb_gelenler', fn($t, &$escape, $saat = 24, $adet = 60, $sira = 'son') => $dene(fn() => Veri::gelenler((int) $saat, (int) $adet, (string) $sira), []));
		$templater->addFunction('tb_kat_acik', fn($t, &$escape, $no) => $dene(fn() => Veri::katAcik((int) $no, $t->getStyle()), true));
		$templater->addFunction('tb_paylas', fn($t, &$escape, $konu, $ilk = null) => $dene(fn() => Paylas::konu($konu, $ilk), []));
		$templater->addFunction('tb_cerceve', fn($t, &$escape, $u) => $dene(fn() => Veri::cerceve($u, $t->getStyle()), ''));
		$templater->addFunction('tb_seo_konu', fn($t, &$escape, $ld, $konu, $resim = '') => $dene(fn() => Seo::konu($ld, $konu, (string) $resim), $ld));
		$templater->addFunction('tb_reklam', function ($t, &$escape, $html, $mesaj) use ($dene)
		{
			$escape = false;
			return $dene(fn() => Reklam::konu((string) $html, $mesaj), (string) $html);
		});
		$templater->addFunction('tb_seo_ana', fn($t, &$escape, $a) => $dene(fn() => Seo::ana($a), []));
		$templater->addFunction('tb_seo_bolum', fn($t, &$escape, $b, $k) => $dene(fn() => Seo::bolum($b, $k), []));
	}
}
