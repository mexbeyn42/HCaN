<?php

namespace TekBilgin\Satis\Admin\Controller;

use TekBilgin\Satis\Entity\Satis as Kayit;
use TekBilgin\Satis\Kod;
use TekBilgin\Satis\Paket;
use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

class Satis extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		// Müşteri bilgisi ve satılık dosyalar: yalnız süper yönetici
		if (!\XF::visitor()->is_super_admin)
		{
			throw $this->exception($this->noPermission());
		}
	}

	public function actionIndex()
	{
		$ara = trim($this->filter('ara', 'str'));
		$sayfa = $this->filterPage();
		$f = $this->finder('TekBilgin\Satis:Satis')->order('satis_id', 'desc');
		if ($ara !== '')
		{
			$l = $f->escapeLike($ara, '%?%');
			$f->whereOr(['musteri', 'LIKE', $l], ['alan', 'LIKE', $l], ['iletisim', 'LIKE', $l]);
		}
		return $this->view('TekBilgin\Satis:Liste', 'tb_satis_yonet', [
			'satislar' => $f->limitByPage($sayfa, 20)->fetch(), 'toplam' => $f->total(), 'sayfa' => $sayfa, 'ara' => $ara,
			'paketler' => $this->app->db()->fetchAllKeyed('SELECT * FROM xf_tb_satis_paket ORDER BY ad', 'urun'),
			'urunler' => Kod::URUN,
		]);
	}

	public function actionAdd()
	{
		return $this->form($this->em()->create('TekBilgin\Satis:Satis'));
	}

	public function actionEdit(ParameterBag $params)
	{
		return $this->form($this->kayit($params));
	}

	protected function form(Kayit $s)
	{
		return $this->view('TekBilgin\Satis:Form', 'tb_satis_form', ['s' => $s, 'urunler' => ['*' => 'Bütün ürünler'] + Kod::URUN]);
	}

	public function actionSave(ParameterBag $params)
	{
		$this->assertPostOnly();
		$s = $params->satis_id ? $this->kayit($params) : $this->em()->create('TekBilgin\Satis:Satis');
		$this->formAction()->basicEntitySave($s, $this->filter(['musteri' => 'str', 'iletisim' => 'str', 'alan' => 'str', 'urun' => 'str', 'gun' => 'uint', 'kodlar' => 'str', 'notu' => 'str', 'iptal' => 'bool']))->run();
		return $this->redirect($this->buildLink('tb-satis') . '#s' . $s->satis_id);
	}

	public function actionDelete(ParameterBag $params)
	{
		$s = $this->kayit($params);
		return $this->plugin('XF:Delete')->actionDelete($s, $this->buildLink('tb-satis/delete', $s), $this->buildLink('tb-satis/edit', $s), $this->buildLink('tb-satis'), $s->musteri . ' · ' . $s->alan);
	}

	public function actionYukle()
	{
		$this->assertPostOnly();
		$oldu = [];
		$hata = [];
		foreach ($this->request->getFile('dosya', true, false) ?: [] AS $d)
		{
			try
			{
				if (!$d->isValid($e))
				{
					throw new \InvalidArgumentException(implode(' ', array_map('strval', $e)));
				}
				$oldu[] = Paket::koy($d->getTempFile(), $d->getFileName());
			}
			catch (\InvalidArgumentException | \RuntimeException $e)
			{
				$hata[] = $d->getFileName() . ': ' . $e->getMessage();
			}
		}
		if ($hata || !$oldu)
		{
			return $this->error($hata ? array_merge($hata, $oldu ? ['Yüklenenler: ' . implode(', ', $oldu)] : []) : 'Önce zip dosyasını seçin.');
		}
		return $this->redirect($this->buildLink('tb-satis') . '#paketler', implode(', ', $oldu) . ' yüklendi.');
	}

	public function actionIndir()
	{
		$p = $this->paket();
		$yol = Paket::yol($p['dosya']);
		if (!is_file($yol))
		{
			return $this->error('Dosya sunucuda bulunamadı, paketi yeniden yükleyin.');
		}
		$this->setResponseType('raw');
		return $this->view('TekBilgin\Satis:Indir', '', ['yol' => $yol, 'ad' => $p['ad']]);
	}

	public function actionPaketSil()
	{
		$p = $this->paket();
		if ($this->isPost())
		{
			$this->app->db()->delete('xf_tb_satis_paket', 'urun = ?', $p['urun']);
			@unlink(Paket::yol($p['dosya']));
			return $this->redirect($this->buildLink('tb-satis') . '#paketler');
		}
		return $this->view('TekBilgin\Satis:PaketSil', 'tb_satis_sil', ['p' => $p]);
	}

	protected function paket(): array
	{
		$p = $this->app->db()->fetchRow('SELECT * FROM xf_tb_satis_paket WHERE urun = ?', $this->filter('urun', 'str'));
		if (!$p)
		{
			throw $this->exception($this->notFound());
		}
		return $p;
	}

	protected function kayit(ParameterBag $params): Kayit
	{
		return $this->assertRecordExists('TekBilgin\Satis:Satis', $params->satis_id);
	}
}
