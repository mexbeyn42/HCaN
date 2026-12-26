<?php

namespace TekBilgin\Dil\Pub\Controller;

use TekBilgin\Dil\Cevir;
use XF\Pub\Controller\AbstractController;

/** İngilizce sekmesine basılınca çeviriyi verir; yoksa bir kez yaptırır. */
class Dil extends AbstractController
{
	public function actionIndex()
	{
		$this->assertPostOnly();
		$this->setResponseType('json');
		$this->app->response()->header('X-Robots-Tag', 'noindex', true);
		$p = $this->em()->find('XF:Post', $this->filter('id', 'uint'), ['Thread', 'Thread.Forum', 'Thread.Forum.Node', 'Thread.User']);
		if (!$p || !$p->Thread || $p->Thread->first_post_id !== $p->post_id || !$p->canView())
		{
			return $this->ver(['durum' => 'yok']);
		}
		[$v, $guncel] = Cevir::kayit($p);
		if (!$guncel)
		{
			$d = $this->yeni($p);
			if (is_string($d))
			{
				// Eski çeviri varsa hiç yoktan iyidir
				return $v && $d !== 'bekle' ? $this->ver($this->paket($v)) : $this->ver(['durum' => $d]);
			}
			$v = $d;
		}
		return $this->ver($this->paket($v));
	}

	protected function paket(array $v): array
	{
		return ['durum' => 'tamam', 'baslik' => $v['b'], 'l' => (object) ($v['g'] + (\XF::visitor()->user_id ? $v['u'] : []))];
	}

	/** Sunucu yorulmasın: aynı konu iki kez, aynı anda üçten çok konu çevrilmez; kişi ve gün sınırı vardır */
	protected function yeni($p)
	{
		$db = $this->app->db();
		if ((int) $db->fetchOne('SELECT COUNT(*) FROM xf_tb_dil WHERE tarih >= ?', \XF::$time - 86400) >= max(1, (int) ($this->options()->tbDlGunluk ?? 200)))
		{
			return 'dolu';
		}
		$k = 'tbdil:' . $p->post_id;
		if (!apcu_add($k, 1, 60))
		{
			return 'bekle';
		}
		$yer = null;
		for ($i = 0; $i < 3 && $yer === null; $i++)
		{
			$yer = apcu_add("tbdil:yer$i", 1, 60) ? "tbdil:yer$i" : null;
		}
		try
		{
			if ($yer === null)
			{
				return 'bekle';
			}
			$kisi = 'tbdil:k:' . md5($this->request->getIp());
			apcu_add($kisi, 0, 600);
			if (apcu_inc($kisi) > 15 && !\XF::visitor()->is_staff)
			{
				return 'dolu';
			}
			ignore_user_abort(true);
			[$v] = Cevir::yap($p);
			return $v ?: 'hata';
		}
		finally
		{
			apcu_delete($k);
			if ($yer !== null)
			{
				apcu_delete($yer);
			}
		}
	}

	protected function ver(array $a)
	{
		$v = $this->view('');
		$v->setJsonParams($a);
		return $v;
	}

	public function updateSessionActivity($action, \XF\Mvc\ParameterBag $params, \XF\Mvc\Reply\AbstractReply &$reply)
	{
	}
}
