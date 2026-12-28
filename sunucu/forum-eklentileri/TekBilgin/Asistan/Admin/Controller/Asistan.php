<?php

namespace TekBilgin\Asistan\Admin\Controller;

use TekBilgin\Asistan\Cevap;
use TekBilgin\Asistan\Sira;
use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

class Asistan extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('option');
	}

	public function actionIndex()
	{
		$db = $this->app->db();
		$sayfa = $this->filterPage();
		$durum = $this->filter('durum', 'str');
		$durum = isset(Cevap::DURUM[$durum]) ? $durum : '';
		$k = $durum ? 'WHERE a.durum = ' . $db->quote($durum) : '';
		$l = $db->fetchAll("SELECT a.*, t.title, u.username FROM xf_tb_asistan a LEFT JOIN xf_thread t ON t.thread_id = a.thread_id LEFT JOIN xf_user u ON u.user_id = a.user_id $k ORDER BY a.is_id DESC LIMIT " . (($sayfa - 1) * 20) . ', 20');
		foreach ($l AS &$r)
		{
			$r['durum_ad'] = Cevap::DURUM[$r['durum']] ?? $r['durum'];
			$r['tur_ad'] = ['konu' => 'Yeni konu', 'bot' => 'Bot konusu', 'cagri' => 'Çağrıldı', 'devam' => 'Konu sahibi yazdı', 'takip' => 'Destek takibi', 'eski' => 'Cevapsız eski konu', 'arsiv' => 'Eski destek konusu', 'elle' => 'Elle', 'denet' => 'Denetim'][$r['tur']] ?? $r['tur'];
			$r['adres'] = $this->app->router('public')->buildLink('canonical:posts', ['post_id' => $r['yanit_id'] ?: $r['post_id']]);
		}
		$say = $db->fetchPairs('SELECT durum, COUNT(*) FROM xf_tb_asistan WHERE tarih > ? GROUP BY durum', \XF::$time - 30 * 86400);
		$sekme = [];
		foreach (Cevap::DURUM AS $d => $ad)
		{
			$sekme[$d] = $ad . (empty($say[$d]) ? '' : " ({$say[$d]})");
		}
		return $this->view('TekBilgin\Asistan:Liste', 'tb_asistan', [
			'liste' => $l, 'durum' => $durum, 'durumlar' => $sekme, 'sayfa' => $sayfa,
			'toplam' => (int) $db->fetchOne("SELECT COUNT(*) FROM xf_tb_asistan a $k"),
			'acik' => !empty($this->options()->tbAsAcik), 'anahtar' => trim(($this->options()->tbAsAnahtar ?? '') . ($this->options()->tbKbAnahtar ?? '')) !== '',
		]);
	}

	/** Verilen konuya ya da mesaja hemen cevap hazırlatır */
	public function actionSor()
	{
		$this->assertPostOnly();
		$a = $this->filter('adres', 'str');
		$p = preg_match('~(?:post-|mesaj/|posts/)(\d+)~', $a, $m) ? $this->em()->find('XF:Post', $m[1]) : null;
		if (!$p && preg_match('~[./](\d+)(?:/|$)~', $a, $m) && ($k = $this->em()->find('XF:Thread', $m[1])))
		{
			$p = $k->FirstPost;
		}
		if (!$p)
		{
			return $this->error('Konu bulunamadı. Konunun adresini olduğu gibi yapıştırın.');
		}
		$this->app->db()->delete('xf_tb_asistan', "post_id = ? AND tur = 'elle'", $p->post_id);
		Sira::ekle($p, 'elle', 0);
		return $this->redirect($this->buildLink('tb-asistan'), 'Sıraya alındı, bir iki dakika içinde yazılır.');
	}

	protected function is(ParameterBag $params): array
	{
		$r = $this->app->db()->fetchRow('SELECT * FROM xf_tb_asistan WHERE is_id = ?', $params->is_id);
		if (!$r)
		{
			throw $this->exception($this->notFound());
		}
		return $r;
	}

	public function actionYayinla(ParameterBag $params)
	{
		$this->assertPostOnly();
		$r = $this->is($params);
		$k = $this->em()->find('XF:Thread', $r['thread_id']);
		if ($r['durum'] !== 'onay' || !$k)
		{
			return $this->error('Bu cevap yayınlanamaz.');
		}
		$y = Cevap::yaz($k, (string) $r['metin']);
		Cevap::bitir((int) $r['is_id'], 'yazildi', 'Onaylandı', ['yanit' => $y->post_id]);
		return $this->redirect($this->buildLink('tb-asistan'));
	}

	/** Yayındaki cevabı çöpe atar ya da bekleyeni geçer */
	public function actionKaldir(ParameterBag $params)
	{
		$this->assertPostOnly();
		$r = $this->is($params);
		$p = $r['yanit_id'] ? $this->em()->find('XF:Post', $r['yanit_id']) : null;
		if ($p && !$p->isFirstPost() && Sira::kendisi((int) $p->user_id, (string) $p->username))
		{
			$p->softDelete('Tek Asistan cevabı kaldırıldı');
		}
		Cevap::bitir((int) $r['is_id'], 'gecildi', 'Yönetici kaldırdı');
		return $this->redirect($this->buildLink('tb-asistan'));
	}
}
