<?php

namespace TekBilgin\Urun\Pub\Controller;

use TekBilgin\Urun\Cizim;
use TekBilgin\Urun\Urun as Veri;
use XF\Mvc\ParameterBag;
use XF\Pub\Controller\AbstractController;

class Kars extends AbstractController
{
	/** İki ya da üç cihaz yan yana */
	public function actionIndex(ParameterBag $p)
	{
		$s = (string) $p->cift;
		$hepsi = Veri::liste();
		if ($s === '')
		{
			$no = array_slice(array_unique($this->filter('c', 'array-uint')), 0, 3);
			$l = array_values(array_intersect_key($hepsi, array_flip($no)));
			$l = array_values(array_filter($l, fn($u) => ($u['tur'] === 'telefon') === ($l[0]['tur'] === 'telefon')));
			if (count($l) < 2)
			{
				return $this->redirect($this->buildLink('cihazlar', null, $l ? ['sec' => $l[0]['urun_id']] : []));
			}
			return $this->redirect(Veri::kars(Veri::karsAdres($l)));
		}
		if (!preg_match('~_(\d+)_(\d+)(?:_(\d+))?$~', $s, $m))
		{
			return $this->notFound();
		}
		$l = [];
		foreach (array_unique(array_filter(array_slice($m, 1))) AS $id)
		{
			isset($hepsi[$id]) && ($u = Veri::bir((int) $id)) && $l[] = $u + ['title' => $hepsi[$id]['title'], 'kisa' => $hepsi[$id]['kisa'], 'cizim' => Cizim::svg($u, Veri::renk($u), true)];
		}
		if (count($l) < 2 || ($l[0]['tur'] === 'telefon') !== (end($l)['tur'] === 'telefon'))
		{
			return $this->notFound();
		}
		if (($d = Veri::karsAdres($l)) !== $s)
		{
			return $this->redirectPermanently(Veri::kars($d));
		}
		[$t, $iyi] = Veri::tablo($l);
		$ad = array_map(fn($u) => preg_replace('~\s*\(.*$~', '', $u['model']), $l);
		return $this->view('TekBilgin\Urun:Karsilastir', 'tb_urun_kars', ['l' => $l, 't' => $t, 'iyi' => $iyi['Fiyat'] ?? [], 'ozet' => self::ozet($l, $ad), 'ad' => implode(' ve ', $ad), 'adres' => $this->buildLink('canonical:cihaz-karsilastir', ['cift' => $s]),
			'secenek' => count($l) < 3 ? array_filter(Veri::liste($l[0]['tur']), fn($u) => !in_array($u['urun_id'], array_column($l, 'urun_id'))) : [], 'dizin' => count($l) === 2]);
	}

	/** Farkları söze döken kısa özet */
	protected static function ozet(array $l, array $ad): array
	{
		$o = [];
		$b = ['fiyat' => ' TL', 'ekran' => ' inç', 'hz' => ' Hz', 'ram' => ' GB', 'depo' => ' GB', 'mah' => ' mAh', 'watt' => ' W', 'gram' => ' g', 'kg' => ' kg', 'vram' => ' GB'];
		$c = ['fiyat' => 'daha ucuz', 'hz' => 'daha akıcı ekranlı', 'ram' => 'daha çok belleğe sahip', 'depo' => 'daha geniş depolamalı', 'mah' => 'daha büyük bataryalı', 'watt' => 'daha hızlı şarj oluyor', 'gram' => 'daha hafif', 'kg' => 'daha hafif', 'vram' => 'daha çok ekran kartı belleğine sahip'];
		foreach (Veri::OLCU[$l[0]['tur']] AS $k => [, $yon])
		{
			$d = array_map(fn($u) => (float) ($k === 'fiyat' ? ($u['stok'] ? $u['fiyat'] : 0) : ($u['s'][$k] ?? 0)), $l);
			if (!$yon || !isset($c[$k]) || count(array_filter($d)) < count($l) || count(array_unique($d)) < 2)
			{
				continue;
			}
			$en = array_search($yon > 0 ? max($d) : min($d), $d);
			$y = array_map(fn($x) => \TekBilgin\Urun\Yazi::n($x, $k === 'fiyat' || $k === 'mah' ? 0 : 2) . $b[$k], $d);
			$o[] = ['kim' => $ad[$en], 'ne' => $c[$k], 'sayi' => implode(' / ', $y)];
		}
		return $o;
	}

	public static function getActivityDetails(array $activities)
	{
		return 'Cihazlara bakıyor';
	}
}
