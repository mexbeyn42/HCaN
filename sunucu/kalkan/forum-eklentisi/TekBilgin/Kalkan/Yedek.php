<?php

namespace TekBilgin\Kalkan;

/**
 * Eklentilerin şablon işlevlerinin yedeği. Bir eklenti güncellenirken dinleyicisi bir iki saniye devre dışı kalır;
 * o anda açılan sayfa "Function … is unknown" hatası yazmasın, yalnız o parça boş gelsin.
 * Sırası 1'dir: eklentinin kendi işlevi (sıra 10) hemen ardından bunun yerine geçer.
 */
class Yedek
{
	protected const LISTE = ['tb_son_konu', 'tb_alt', 'tb_gelenler', 'tb_paylas', 'tb_cihaz', 'tb_cihaz_son', 'tb_cihazlar', 'tb_uye_bilgi', 'tb_seo_ana', 'tb_seo_bolum', 'tb_destek_ozet', 'tb_onekler', 'tb_asistan_gelisim', 'tb_rozet', 'tb_vitrin', 'tb_simge', 'tb_tarih', 'tb_uye_konu'];
	protected const BOS = ['tb_cerceve', 'tb_satir', 'tb_destek_durum', 'tb_destek_mesaj'];
	protected const YOK = ['tb_yildiz', 'tb_yildiz_veren', 'tb_destek_mi', 'tb_asistan_mi', 'tb_okundu'];
	protected const AYNEN = ['tb_sira', 'tb_seo_konu', 'tb_reklam', 'tb_yan'];

	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		foreach ([[self::LISTE, []], [self::BOS, ''], [self::YOK, 0], [['tb_kat_acik'], true]] AS [$l, $deger])
		{
			$f = fn($t, &$escape) => $deger;
			foreach ($l AS $ad)
			{
				$templater->addFunction($ad, $f);
			}
		}
		$f = function ($t, &$escape, $x = '')
		{
			$escape = !is_string($x) || strpos($x, '<') === false;
			return $x;
		};
		foreach (self::AYNEN AS $ad)
		{
			$templater->addFunction($ad, $f);
		}
		$templater->addFunction('tb_kutu', fn($t, &$escape, $baslik = '') => ['baslik' => (string) $baslik]);
	}
}
