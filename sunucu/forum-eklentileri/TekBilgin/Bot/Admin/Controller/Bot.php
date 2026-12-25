<?php

namespace TekBilgin\Bot\Admin\Controller;

use TekBilgin\Bot\Entity\Kaynak;
use TekBilgin\Bot\Islem;
use TekBilgin\Bot\Job\Hazirla;
use TekBilgin\Bot\Zaman;
use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

class Bot extends AbstractController
{
	protected const ASAMA = ['yaz' => 'Yazılıyor', 'denetle' => 'Denetleniyor', 'ac' => 'Görseller hazırlanıyor', 'onayda' => 'Onayınızı bekliyor', 'yayinda' => 'Yayında', 'atlandi' => 'Atlandı', 'hata' => 'Hata', 'silindi' => 'Silindi'];

	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('option');
	}

	public function actionIndex()
	{
		$l = $this->app->db()->fetchAll("SELECT i.is_id, i.adres, i.kaynak_baslik, i.baslik, i.asama, i.tarih, i.sonraki, i.ozgunluk, i.thread_id, i.bilgi, t.discussion_state ds FROM xf_tb_bot_is i LEFT JOIN xf_thread t ON t.thread_id = i.thread_id AND i.thread_id > 0 ORDER BY i.is_id DESC LIMIT 40");
		foreach ($l AS &$x)
		{
			if ($x['thread_id'])
			{
				$x['asama'] = ['visible' => 'yayinda', 'moderated' => 'onayda'][$x['ds']] ?? 'silindi';
			}
			$x['ad'] = self::ASAMA[$x['asama']] ?? $x['asama'];
		}
		unset($x);
		$tz = new \DateTimeZone('Europe/Istanbul');
		return $this->view('TekBilgin\Bot:Liste', 'tb_bot_yonet', [
			'kaynaklar' => $this->finder('TekBilgin\Bot:Kaynak')->with(['Forum', 'Forum.Node'])->order('kaynak_id')->fetch(),
			'isler' => $l,
			'saatler' => implode(', ', array_map(fn($d) => (new \DateTime('@' . $d))->setTimezone($tz)->format('H:i'), Zaman::dilimler())),
			'acik' => !empty($this->options()->tbKbAcik),
			'onay' => ($this->options()->tbKbYayin ?? 'onay') !== 'otomatik',
			'anahtar' => trim((string) $this->options()->tbKbAnahtar) !== '',
		]);
	}

	public function actionAdd()
	{
		return $this->form($this->em()->create('TekBilgin\Bot:Kaynak'));
	}

	public function actionEdit(ParameterBag $params)
	{
		return $this->form($this->kaynak($params));
	}

	protected function form(Kaynak $k)
	{
		return $this->view('TekBilgin\Bot:Form', 'tb_bot_kaynak', ['k' => $k, 'bolumler' => $this->repository('XF:Node')->getNodeOptionsData(false, 'Forum', 'option')]);
	}

	public function actionSave(ParameterBag $params)
	{
		$this->assertPostOnly();
		/** @var Kaynak $k */
		$k = $params->kaynak_id ? $this->kaynak($params) : $this->em()->create('TekBilgin\Bot:Kaynak');
		$this->formAction()->basicEntitySave($k, $this->filter(['baslik' => 'str', 'adres' => 'str', 'node_id' => 'uint', 'gunluk' => 'uint', 'aktif' => 'bool']))->run();
		return $this->redirect($this->buildLink('tb-bot'));
	}

	public function actionDelete(ParameterBag $params)
	{
		$k = $this->kaynak($params);
		return $this->plugin('XF:Delete')->actionDelete($k, $this->buildLink('tb-bot/delete', $k), $this->buildLink('tb-bot/edit', $k), $this->buildLink('tb-bot'), $k->baslik);
	}

	public function actionToggle()
	{
		return $this->plugin('XF:Toggle')->actionToggle('TekBilgin\Bot:Kaynak', 'aktif');
	}

	/** Saatini beklemeden bir konu hazırlatır; iş arka planda yürür */
	public function actionSimdi(ParameterBag $params)
	{
		$this->assertPostOnly();
		if ($this->app->db()->fetchOne("SELECT 1 FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle', 'ac')"))
		{
			return $this->error('Hazırlanan bir konu var, bitince yeniden deneyin.');
		}
		if (!($id = Islem::sec(0, (int) $params->kaynak_id)))
		{
			return $this->error('Alınacak yeni yazı bulunamadı.');
		}
		$this->app->jobManager()->enqueueUnique('tbBot', Hazirla::class, ['is' => $id], false);
		return $this->redirect($this->buildLink('tb-bot'), 'Konu hazırlanıyor. Bitince bildirim gelir.');
	}

	protected function kaynak(ParameterBag $params): Kaynak
	{
		return $this->assertRecordExists('TekBilgin\Bot:Kaynak', $params->kaynak_id);
	}
}
