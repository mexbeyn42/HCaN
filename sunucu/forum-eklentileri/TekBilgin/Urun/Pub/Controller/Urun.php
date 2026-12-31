<?php

namespace TekBilgin\Urun\Pub\Controller;

use TekBilgin\Urun\Cizim;
use TekBilgin\Urun\Urun as Veri;
use XF\Pub\Controller\AbstractController;

class Urun extends AbstractController
{
	const SIRA = ['yeni' => 'En yeni', 'ucuz' => 'Fiyat: önce ucuz', 'pahali' => 'Fiyat: önce pahalı', 'batarya' => 'En büyük batarya', 'ram' => 'En çok RAM'];

	/** Bütün cihazlar: tür, marka, fiyat süzgeci ve sıralama */
	public function actionIndex()
	{
		$g = $this->filter(['tur' => 'str', 'marka' => 'str', 'en' => 'uint', 'sirala' => 'str', 'sec' => 'uint']);
		$g['tur'] = isset(Veri::TUR[$g['tur']]) ? $g['tur'] : '';
		$sec = $g['sec'] ? (Veri::liste()[$g['sec']] ?? null) : null;
		$g['tur'] = $sec ? $sec['tur'] : $g['tur'];
		$l = Veri::liste($g['tur']);
		$marka = array_count_values(array_column($l, 'marka'));
		ksort($marka);
		$g['marka'] !== '' && $l = array_filter($l, fn($u) => $u['marka'] === $g['marka']);
		$g['en'] && $l = array_filter($l, fn($u) => $u['fiyat'] && $u['fiyat'] <= $g['en']);
		$k = ['ucuz' => fn($u) => $u['fiyat'] ?: PHP_INT_MAX, 'pahali' => fn($u) => -$u['fiyat'], 'batarya' => fn($u) => -($u['s']['mah'] ?? 0), 'ram' => fn($u) => -($u['s']['ram'] ?? 0)][$g['sirala']] ?? null;
		$k ? uasort($l, fn($a, $b) => $k($a) <=> $k($b)) : $g['sirala'] = '';
		$top = count($l);
		$s = $this->filterPage();
		$n = 24;
		$this->assertValidPage($s, $n, $top, 'cihazlar');
		$l = array_slice($l, ($s - 1) * $n, $n, true);
		foreach ($l AS &$u)
		{
			$u['cizim'] = Cizim::svg($u, Veri::renk($u));
		}
		$ad = $g['tur'] ? ['telefon' => 'Yeni Telefonlar', 'laptop' => 'Yeni Laptoplar', 'masaustu' => 'Yeni Masaüstü Bilgisayarlar'][$g['tur']] : 'Yeni Telefonlar ve Bilgisayarlar';
		return $this->view('TekBilgin\Urun:Liste', 'tb_urun_liste', ['l' => $l, 'g' => $g, 'sec' => $sec, 'marka' => $marka, 'turler' => Veri::TUR, 'sirala' => self::SIRA, 'ad' => ($g['marka'] !== '' ? $g['marka'] . ' ' : '') . $ad, 'top' => $top, 'sayfa' => $s, 'adet' => $n,
			'suz' => array_filter(['tur' => $sec ? '' : $g['tur'], 'marka' => $g['marka'], 'en' => $g['en'], 'sirala' => $g['sirala'], 'sec' => $g['sec']]), 'dizin' => !$g['en'] && !$g['sirala'] && !$g['sec'] && $top]);
	}

	public static function getActivityDetails(array $activities)
	{
		return 'Cihazlara bakıyor';
	}
}
