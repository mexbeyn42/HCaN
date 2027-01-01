<?php

namespace TekBilgin\Backlink\Admin\Controller;

use TekBilgin\Backlink\Denet;
use TekBilgin\Backlink\Entity\Site;
use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

class Backlink extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('option');
	}

	public function actionIndex()
	{
		$db = $this->app->db();
		$say = $db->fetchPairs("SELECT durum, COUNT(*) FROM xf_tb_bl_site GROUP BY durum");
		$durum = $this->filter('durum', 'str');
		$durum = isset(Site::DURUM[$durum]) ? $durum : 'sirada';
		$dil = $this->filter('dil', 'str');
		$dil = in_array($dil, ['tr', 'en'], true) ? $dil : '';
		$sayfa = $this->filterPage();
		$boy = 15;
		$f = $this->finder('TekBilgin\Backlink:Site')->where('durum', $durum);
		if ($dil)
		{
			$f->where('dil', $dil);
		}
		$f->order($durum === 'alindi' || $durum === 'kayip' ? [['alindi', 'desc'], ['site_id', 'asc']] : [['oncelik', 'asc'], ['site_id', 'asc']]);
		$sekme = [];
		foreach (Site::DURUM AS $k => $ad)
		{
			$sekme[$k] = $ad . ' (' . (int) ($say[$k] ?? 0) . ')';
		}
		$oz = \TekBilgin\Backlink\Gunluk::ozet();
		return $this->view('TekBilgin\Backlink:Liste', 'tb_backlink_yonet', [
			'siteler' => $f->limitByPage($sayfa, $boy)->fetch(),
			'toplam' => $f->total(),
			'sayfa' => $sayfa,
			'boy' => $boy,
			'sekme' => $sekme,
			'durum' => $durum,
			'dil' => $dil,
			'ek' => ['durum' => $durum, 'dil' => $dil],
			'say' => $db->fetchRow("SELECT SUM(durum = 'alindi' AND tur <> 'arama') AS alinan, SUM(durum = 'alindi' AND rel = 'dofollow') AS dofollow, SUM(durum = 'sirada') AS sirada FROM xf_tb_bl_site"),
			'ziyaret' => (int) $db->fetchOne('SELECT SUM(sayi) FROM xf_tb_bl_gelen WHERE gizli = 0'),
			// Sosyal ağ ve yapay zekâ ziyaretleri yukarıdaki özettedir; burada yalnız siteler
			'gelen' => array_slice(array_filter($db->fetchAll('SELECT * FROM xf_tb_bl_gelen WHERE gizli = 0 ORDER BY sayi DESC, son DESC LIMIT 100'), fn($g) => \TekBilgin\Backlink\Gunluk::sinif($g['alan']) === 'site'), 0, 25),
			'kirik' => array_reverse(\XF::registry()->get('tbBlKirik') ?: [], true),
			'bozuk' => (\XF::registry()->get('tbBlHedef') ?: [])['bozuk'] ?? [],
			'kayip' => (int) ($say['kayip'] ?? 0),
			'bu7' => array_sum($oz),
			'once7' => array_sum(\TekBilgin\Backlink\Gunluk::ozet(7, 7)),
			'olaylar' => $db->fetchAll('SELECT * FROM xf_tb_bl_olay ORDER BY olay_id DESC LIMIT 10'),
			'kaynak' => \TekBilgin\Backlink\Gunluk::KAYNAK,
			'ozet' => $oz,
			'yuzde' => array_map(fn($n) => $n ? max(1, (int) round($n * 100 / max($oz))) : 0, $oz),
			'hafta' => $this->haftalik(),
			'gun' => (int) ($this->options()->tbBlGun ?? 7),
		]);
	}

	/** Sıradaki iş: önce metni olduğu gibi kullanılabilen kolaylar, sonra kalanlar */
	protected function haftalik(): ?Site
	{
		$f = fn() => $this->finder('TekBilgin\Backlink:Site')->where('durum', 'sirada')->order([['oncelik', 'asc'], ['site_id', 'asc']]);
		return $f()->where('metin', 'NOT LIKE', '%(%')->fetchOne() ?: $f()->fetchOne();
	}

	public function actionAdd()
	{
		return $this->form($this->em()->create('TekBilgin\Backlink:Site'));
	}

	public function actionEdit(ParameterBag $params)
	{
		return $this->form($this->site($params));
	}

	protected function form(Site $s)
	{
		return $this->view('TekBilgin\Backlink:Form', 'tb_backlink_form', ['s' => $s, 'turler' => Site::TUR, 'durumlar' => Site::DURUM]);
	}

	public function actionSave(ParameterBag $params)
	{
		$this->assertPostOnly();
		$s = $params->site_id ? $this->site($params) : $this->em()->create('TekBilgin\Backlink:Site');
		$this->formAction()->basicEntitySave($s, $this->filter(['ad' => 'str', 'adres' => 'str', 'dil' => 'str', 'tur' => 'str', 'oncelik' => 'uint', 'hedef' => 'str', 'nasil' => 'str', 'metin' => 'str', 'durum' => 'str', 'baglanti' => 'str']))->run();
		return $this->redirect($this->liste($s));
	}

	/** Bağlantının durduğu sayfa girilir, hemen bakılır */
	public function actionBagla(ParameterBag $params)
	{
		$this->assertPostOnly();
		$s = $this->site($params);
		$a = trim($this->filter('baglanti', 'str'));
		if ($a === '')
		{
			return $this->error('Bağlantınızın göründüğü sayfanın adresini yazın.');
		}
		$s->baglanti = $a;
		if (in_array($s->durum, ['sirada', 'gec'], true))
		{
			$s->durum = 'basvuru';
		}
		$s->kacirma = 0;
		if (!$s->preSave())
		{
			return $this->error($s->getErrors());
		}
		$s->save();
		return $this->denetle($s);
	}

	public function actionDenetle(ParameterBag $params)
	{
		$this->assertPostOnly();
		return $this->denetle($this->site($params));
	}

	protected function denetle(Site $s)
	{
		if ($s->baglanti === '')
		{
			return $this->error('Bu sitede denetlenecek bağlantı yok.');
		}
		Denet::bak($s);
		return $this->redirect($this->liste($s), $s->sonuc);
	}

	public function actionDurum(ParameterBag $params)
	{
		$this->assertPostOnly();
		$s = $this->site($params);
		$d = $this->filter('durum', 'str');
		if (!isset(Site::DURUM[$d]))
		{
			return $this->noPermission();
		}
		$eski = $s->durum;
		$s->durum = $d;
		if ($d === 'alindi')
		{
			$s->rel = $s->tur === 'arama' ? '' : 'elle';
			$s->kacirma = 0;
		}
		$s->save();
		return $this->redirect($this->buildLink('tb-backlink', null, ['durum' => $eski]));
	}

	public function actionDelete(ParameterBag $params)
	{
		$s = $this->site($params);
		return $this->plugin('XF:Delete')->actionDelete($s, $this->buildLink('tb-backlink/delete', $s), $this->buildLink('tb-backlink/edit', $s), $this->liste($s), $s->ad);
	}

	/** Ziyaretçi yollayan siteyi listeye alır ya da gizler */
	public function actionGelen()
	{
		$this->assertPostOnly();
		$db = $this->app->db();
		$g = $db->fetchRow('SELECT * FROM xf_tb_bl_gelen WHERE alan = ?', $this->filter('alan', 'str'));
		if (!$g)
		{
			return $this->notFound();
		}
		if ($this->filter('gizle', 'bool'))
		{
			$db->update('xf_tb_bl_gelen', ['gizli' => 1], 'alan = ?', $g['alan']);
			return $this->redirect($this->buildLink('tb-backlink') . '#gelen');
		}
		$s = $this->em()->findOne('TekBilgin\Backlink:Site', ['ad' => mb_substr($g['alan'], 0, 80)]);
		if (!$s)
		{
			$s = $this->em()->create('TekBilgin\Backlink:Site');
			$s->bulkSet(['ad' => mb_substr($g['alan'], 0, 80), 'adres' => $g['adres'], 'dil' => str_ends_with($g['alan'], '.tr') ? 'tr' : 'en', 'tur' => 'gelen', 'durum' => 'basvuru', 'baglanti' => $g['adres'], 'nasil' => 'Bu site size ziyaretçi yolluyor. Bağlantı ana sayfada değilse, bulunduğu sayfanın adresini yazın.']);
			$s->save();
		}
		return $this->denetle($s);
	}

	protected function liste(Site $s): string
	{
		return $this->buildLink('tb-backlink', null, ['durum' => $s->durum]);
	}

	protected function site(ParameterBag $params): Site
	{
		return $this->assertRecordExists('TekBilgin\Backlink:Site', $params->site_id);
	}
}
