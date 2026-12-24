<?php

namespace TekBilgin\Kalkan\Admin\Controller;

use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

/** Yalnız okur; düzey ve yasak ayarları WordPress'teki Kalkan sayfasındadır. */
class Kalkan extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('viewLogs');
	}

	public function actionIndex()
	{
		if (!class_exists('TB_Kalkan', false) || !defined('TBK_YOL'))
		{
			return $this->view('TekBilgin\Kalkan:Index', 'tb_kalkan_index', ['var' => false]);
		}

		apcu_delete('tbk:dok');
		\TB_Kalkan::dok();

		$oku = static function ($ad)
		{
			$v = json_decode((string) @file_get_contents(TBK_YOL . '/' . $ad), true);
			return is_array($v) ? $v : [];
		};

		$saat = static function ($z, $b = 'H:i')
		{
			return (new \DateTime('@' . (int) $z))->setTimezone(new \DateTimeZone('Europe/Istanbul'))->format($b);
		};

		$gun = ['toplam' => 0, 'engel' => 0, 'dogrulama' => 0, 'gecti' => 0];
		$nedenler = $saatler = [];
		foreach ($oku('durum.json') AS $s => $v)
		{
			$s = (string) $s;
			$z = gmmktime((int) substr($s, 8, 2), 0, 0, (int) substr($s, 4, 2), (int) substr($s, 6, 2), (int) substr($s, 0, 4));
			if ($z < \XF::$time - 86400)
			{
				continue;
			}
			$i = $v['i'] ?? [];
			foreach ($gun AS $k => $n)
			{
				$gun[$k] += (int) ($i[$k] ?? 0);
			}
			foreach ($v['n'] ?? [] AS $k => $n)
			{
				$nedenler[$k] = ($nedenler[$k] ?? 0) + (int) $n;
			}
			$saatler[$z] = [
				'zaman' => $saat($z),
				'toplam' => (int) ($i['toplam'] ?? 0),
				'durdurulan' => (int) ($i['engel'] ?? 0) + (int) ($i['dogrulama'] ?? 0),
			];
		}
		arsort($nedenler);
		krsort($saatler);

		$olaylar = [];
		foreach (new \APCUIterator('/^tbk:g:\d+$/') AS $e)
		{
			if (is_array($e['value']))
			{
				$olaylar[] = $e['value'] + ['saat' => $saat($e['value']['z'])];
			}
		}
		usort($olaylar, static function ($a, $b)
		{
			return $b['z'] <=> $a['z'];
		});

		$yasaklar = \TB_Kalkan::yasaklar();
		foreach ($yasaklar AS &$y)
		{
			$y['bitis'] = $saat($y['son'], 'd.m H:i');
		}
		unset($y);

		$mod = $oku('ayar.json')['mod'] ?? 'normal';

		return $this->view('TekBilgin\Kalkan:Index', 'tb_kalkan_index', [
			'var' => true,
			'kapali' => $mod === 'kapali' || is_file(TBK_YOL . '/KAPAT'),
			'saldiri' => apcu_exists('tbk:saldiri'),
			'mod' => $mod,
			'gun' => $gun,
			'nedenler' => $nedenler,
			'saatler' => array_slice($saatler, 0, 12),
			'yasaklar' => $yasaklar,
			'olaylar' => array_slice($olaylar, 0, 30),
			'ayarAdresi' => $this->request->getHostUrl() . '/wp-admin/admin.php?page=tb-kalkan',
		]);
	}
}
