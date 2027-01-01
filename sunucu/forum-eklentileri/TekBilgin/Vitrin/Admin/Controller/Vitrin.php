<?php

namespace TekBilgin\Vitrin\Admin\Controller;

use TekBilgin\Vitrin\Entity\Sekme;
use TekBilgin\Vitrin\Turler;
use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

class Vitrin extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('option');
	}

	public function actionIndex()
	{
		return $this->view('TekBilgin\Vitrin:Liste', 'tb_vitrin_yonet', [
			'sekmeler' => $this->finder('TekBilgin\Vitrin:Sekme')->order(['sira', 'sekme_id'])->fetch(),
			'tema' => $this->em()->find('XF:Style', $this->options()->defaultStyleId),
		]);
	}

	public function actionAdd()
	{
		$tur = $this->filter('tur', 'str');
		if (!isset(Turler::LISTE[$tur]))
		{
			return $this->view('TekBilgin\Vitrin:Tur', 'tb_vitrin_tur', ['turler' => Turler::LISTE]);
		}
		/** @var Sekme $s */
		$s = $this->em()->create('TekBilgin\Vitrin:Sekme');
		$s->bulkSet(['tur' => $tur, 'baslik' => Turler::LISTE[$tur][0], 'simge' => Turler::LISTE[$tur][1], 'sira' => 10 + (int) $this->app->db()->fetchOne('SELECT MAX(sira) FROM xf_tb_vitrin')]);
		return $this->form($s);
	}

	public function actionEdit(ParameterBag $params)
	{
		return $this->form($this->sekme($params));
	}

	protected function form(Sekme $s)
	{
		$onek = [];
		foreach ($this->finder('XF:ThreadPrefix')->order('materialized_order')->fetch() AS $p)
		{
			$onek[$p->prefix_id] = $p->title;
		}
		return $this->view('TekBilgin\Vitrin:Form', 'tb_vitrin_duzenle', [
			's' => $s,
			'a' => (array) $s->ayar + Turler::AYAR,
			'tur' => Turler::LISTE[$s->tur],
			'turler' => array_map(fn($t) => $t[2], Turler::LISTE),
			'uyeSekmesi' => strncmp($s->tur, 'uye_', 4) === 0,
			'kisisel' => in_array($s->tur, Turler::KISISEL, true),
			'bolumler' => $this->repository('XF:Node')->getNodeOptionsData(false, 'Forum', 'option'),
			'onekler' => $onek,
		]);
	}

	public function actionSave(ParameterBag $params)
	{
		$this->assertPostOnly();
		/** @var Sekme $s */
		$s = $params->sekme_id ? $this->sekme($params) : $this->em()->create('TekBilgin\Vitrin:Sekme');
		$g = $this->filter([
			'tur' => 'str', 'baslik' => 'str', 'simge' => 'str', 'sira' => 'uint', 'aktif' => 'bool',
			'ayar' => ['kapsam' => 'str', 'bolum' => 'array-uint', 'onek' => 'array-uint', 'gun' => 'uint', 'adet' => 'uint', 'kim' => 'str', 'kapali' => 'bool'],
		]);
		$a = &$g['ayar'];
		$a['kapsam'] = $a['kapsam'] === 'yalniz' ? 'yalniz' : 'haric';
		$a['kim'] = in_array($a['kim'], ['uye', 'misafir'], true) ? $a['kim'] : 'hepsi';
		$a['gun'] = min(3650, $a['gun']);
		$a['adet'] = min(100, $a['adet']);
		$a['bolum'] = array_values(array_filter($a['bolum']));
		$a['onek'] = array_values(array_filter($a['onek']));
		// Formda çıkmayan ayarlar (üye sekmelerinde bölüm, ön ek) eski hâliyle kalır
		foreach (array_keys($a) AS $k)
		{
			if (!in_array($k, $this->filter('var', 'array-str'), true))
			{
				$a[$k] = ((array) $s->ayar + Turler::AYAR)[$k];
			}
		}
		$this->formAction()->basicEntitySave($s, $g)->run();
		return $this->redirect($this->buildLink('tb-vitrin') . $this->buildLinkHash($s->sekme_id));
	}

	/** Listedeki sıra kutuları */
	public function actionSira()
	{
		$this->assertPostOnly();
		$l = $this->filter('sira', 'array-uint');
		$form = $this->formAction();
		foreach ($this->em()->findByIds('TekBilgin\Vitrin:Sekme', array_keys($l)) AS $i => $s)
		{
			$form->basicEntitySave($s, ['sira' => $l[$i]]);
		}
		$form->run();
		return $this->redirect($this->buildLink('tb-vitrin'));
	}

	public function actionDelete(ParameterBag $params)
	{
		$s = $this->sekme($params);
		return $this->plugin('XF:Delete')->actionDelete($s, $this->buildLink('tb-vitrin/delete', $s), $this->buildLink('tb-vitrin/edit', $s), $this->buildLink('tb-vitrin'), $s->baslik);
	}

	public function actionToggle()
	{
		return $this->plugin('XF:Toggle')->actionToggle('TekBilgin\Vitrin:Sekme', 'aktif');
	}

	protected function sekme(ParameterBag $params): Sekme
	{
		return $this->assertRecordExists('TekBilgin\Vitrin:Sekme', $params->sekme_id);
	}
}
