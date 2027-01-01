<?php

namespace TekBilgin\Onek\Admin\Controller;

use TekBilgin\Onek\Tasarim;
use XF\Admin\Controller\AbstractController;
use XF\Entity\ThreadPrefix;
use XF\Mvc\ParameterBag;

/** Ön ekler ve üye afişleri: liste, ekleme, tasarım */
class Onek extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission(stripos($action, 'afis') === 0 ? 'userGroup' : 'thread');
	}

	public function actionIndex()
	{
		$h = Tasarim::hepsi();
		$onek = $afis = [];
		$say = $this->app->db()->fetchPairs('SELECT prefix_id, COUNT(*) FROM xf_thread WHERE prefix_id > 0 GROUP BY prefix_id');
		foreach ($this->finder('XF:ThreadPrefix')->order('materialized_order')->fetch() AS $p)
		{
			$onek[] = ['p' => $p, 'd' => $h['onek'][Tasarim::onekAd($p)] ?? null, 'say' => $say[$p->prefix_id] ?? 0];
		}
		foreach ($this->finder('XF:UserGroup')->order('user_group_id')->fetch() AS $g)
		{
			$afis[] = ['g' => $g, 'd' => $g->banner_text !== '' ? ($h['afis'][Tasarim::afisAd($g)] ?? null) : null];
		}
		return $this->view('TekBilgin\Onek:Liste', 'tb_onek_yonet', ['onek' => $onek, 'afis' => $afis, 'tema' => $this->em()->find('XF:Style', $this->options()->defaultStyleId)]);
	}

	public function actionEkle()
	{
		return $this->form(['tur' => 'onek', 'id' => 0, 'yazi' => '', 'd' => ['s' => 'star', 'z' => '#1f73b7', 'y' => '#ffffff'], 'sira' => 10 + (int) $this->app->db()->fetchOne('SELECT MAX(display_order) FROM xf_thread_prefix')] + $this->bolumler(null));
	}

	public function actionDuzenle()
	{
		$p = $this->assertRecordExists('XF:ThreadPrefix', $this->filter('id', 'uint'));
		return $this->form(['tur' => 'onek', 'id' => $p->prefix_id, 'yazi' => $p->MasterTitle ? $p->MasterTitle->phrase_text : '', 'd' => Tasarim::hepsi()['onek'][Tasarim::onekAd($p)] ?? ['s' => 'star', 'z' => '#1f73b7', 'y' => '#ffffff'], 'sira' => $p->display_order] + $this->bolumler($p));
	}

	public function actionAfis()
	{
		$g = $this->assertRecordExists('XF:UserGroup', $this->filter('id', 'uint'));
		return $this->form(['tur' => 'afis', 'id' => $g->user_group_id, 'yazi' => $g->banner_text, 'd' => Tasarim::hepsi()['afis'][Tasarim::afisAd($g)] ?? ['s' => 'user', 'z' => '#4a5a70', 'y' => '#ffffff']]);
	}

	public function actionKaydet()
	{
		$this->assertPostOnly();
		$i = $this->filter(['id' => 'uint', 'yazi' => 'str', 'sira' => 'uint', 'd' => 'array-str', 'node_ids' => 'array-uint']);
		if ($i['yazi'] === '')
		{
			return $this->error('Ön ekin yazısını girin.');
		}
		/** @var ThreadPrefix $p */
		$p = $i['id'] ? $this->assertRecordExists('XF:ThreadPrefix', $i['id']) : $this->em()->create('XF:ThreadPrefix');
		$soz = $p->getMasterPhrase();
		$soz->phrase_text = $i['yazi'];
		$p->addCascadedSave($soz);
		$p->display_order = $i['sira'];
		$ad = Tasarim::onekAd($p);
		if ($ad !== '')
		{
			$p->save();
		}
		else
		{
			$p->save();
			$ad = 'p' . $p->prefix_id;
			$p->css_class = 'xgt_onek_tasarim :' . $ad;
			$p->save();
		}
		$this->repository('XF:ForumPrefix')->updatePrefixAssociations($p, array_filter($i['node_ids']));
		Tasarim::yaz('onek', $ad, Tasarim::temizle($i['d']));
		return $this->redirect($this->buildLink('tb-onek'));
	}

	public function actionAfisKaydet()
	{
		$this->assertPostOnly();
		$i = $this->filter(['id' => 'uint', 'yazi' => 'str', 'd' => 'array-str']);
		$g = $this->assertRecordExists('XF:UserGroup', $i['id']);
		$ad = Tasarim::afisAd($g) ?: 'g' . $g->user_group_id;
		$gizli = strpos($g->banner_css_class, 'userBanner--hidden') !== false ? ' userBanner--hidden' : '';
		$g->banner_text = $i['yazi'];
		$g->banner_css_class = $i['yazi'] === '' ? '' : 'userBanner' . $gizli . ' tbo tbo--' . $ad;
		$g->save();
		Tasarim::yaz('afis', $ad, Tasarim::temizle($i['d']));
		return $this->redirect($this->buildLink('tb-onek') . '#afisler');
	}

	protected function form(array $v)
	{
		return $this->view('TekBilgin\Onek:Form', 'tb_onek_form', $v + ['simgeler' => Tasarim::temel()['simge'], 'hareketler' => Tasarim::HAREKET]);
	}

	protected function bolumler(?ThreadPrefix $p): array
	{
		$r = $this->repository('XF:Node');
		$agac = $r->createNodeTree($r->getFullNodeList())->filter(null, fn($id, $n, $d, $alt) => $alt || $n->node_type_id === 'Forum');
		return ['nodeTree' => $agac, 'nodeIds' => $p ? $p->getRelationOrDefault('ForumPrefixes', false)->pluckNamed('node_id') : []];
	}
}
