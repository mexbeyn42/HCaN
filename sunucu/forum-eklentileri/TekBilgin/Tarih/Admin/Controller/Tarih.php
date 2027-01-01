<?php

namespace TekBilgin\Tarih\Admin\Controller;

use TekBilgin\Tarih\Gun;
use TekBilgin\Tarih\Job\Is;
use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

class Tarih extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('option');
	}

	public function actionIndex()
	{
		$db = $this->app->db();
		$l = $db->fetchAll("SELECT t.gun, t.yil, t.durum, t.manset, t.bilgi, t.sonraki, t.yayin, t.thread_id, k.title, k.view_count, k.reply_count FROM xf_tb_tarih AS t LEFT JOIN xf_thread AS k ON (k.thread_id = t.thread_id) ORDER BY t.durum = 'yayinda', t.yayin DESC LIMIT 60");
		foreach ($l AS &$x)
		{
			[$a, $g] = explode('-', $x['gun']);
			$x['ad'] = (int) $g . ' ' . Gun::AY[(int) $a];
			$x['durumAd'] = Gun::DURUM[$x['durum']] ?? $x['durum'];
		}
		return $this->view('TekBilgin\Tarih:Liste', 'tb_tarih_yonet', ['gunler' => $l, 'bugun' => Gun::ad(Gun::simdi()), 'toplam' => (int) $db->fetchOne("SELECT COUNT(*) FROM xf_tb_tarih WHERE thread_id > 0")]);
	}

	/** Bugünün yazısı baştan hazırlanır; konu varsa aynı konu yenilenir */
	public function actionYenile()
	{
		$this->assertPostOnly();
		$g = Gun::simdi();
		$this->app->db()->update('xf_tb_tarih', ['durum' => 'sec', 'veri' => null, 'deneme' => 0, 'sonraki' => 0, 'bilgi' => ''], 'gun = ?', $g->format('m-d'));
		$this->app->jobManager()->enqueueUnique('tbTarih', Is::class, ['gun' => $g->format('Y-m-d')], false);
		return $this->redirect($this->buildLink('tb-tarih'), 'Bugünün konusu birkaç dakika içinde hazırlanır.');
	}
}
