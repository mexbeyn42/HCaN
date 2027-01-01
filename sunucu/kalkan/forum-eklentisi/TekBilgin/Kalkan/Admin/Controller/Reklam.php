<?php

namespace TekBilgin\Kalkan\Admin\Controller;

use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

/**
 * Üyeler > Reklam görünürlüğü: hangi üye grubuna Forum, Blog ve Bilgin'de reklam gösterileceği.
 * Yalnız "gösterme" seçimleri saklanır; yeni açılan grup kendiliğinden reklam görür.
 * Forum: tbReklamGizli ayarı (şablonlar okur). Blog: bilgin-kalkan/reklam.json. Bilgin: bilgin.tkbilgin.com/reklam.json.
 * Forum üyesi blogda ve Bilgin'de tb_rk çereziyle tanınır; çerezi forum sayfası yazar.
 */
class Reklam extends AbstractController
{
	public const YER = ['forum' => 'Forum', 'blog' => 'Blog', 'bilgin' => 'Bilgin'];
	public const BLOG = ['subscriber' => 'Abone', 'vip' => 'VIP üye', 'contributor' => 'Katılımcı', 'author' => 'Yazar', 'editor' => 'Editör', 'administrator' => 'Yönetici'];
	public const BILGIN = ['ogrenci' => 'Öğrenci', 'ebeveyn' => 'Ebeveyn', 'ogretmen' => 'Öğretmen', 'yonetici' => 'Yönetici'];

	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('user');
		$this->assertAdminPermission('option');
	}

	protected function gruplar(): array
	{
		$l = $this->repository('XF:UserGroup')->getUserGroupTitlePairs();
		if (isset($l[1]))
		{
			$l = [1 => 'Ziyaretçi (üye olmayan)'] + $l;
			$l[1] = 'Ziyaretçi (üye olmayan)';
		}
		return $l;
	}

	public function actionIndex()
	{
		$g = (array) ($this->options()->tbReklamGizli ?? []);
		return $this->view('TekBilgin\Kalkan:Reklam', 'tb_reklam_gorunurluk', [
			'yerler' => self::YER,
			'gruplar' => $this->gruplar(),
			'blogRol' => self::BLOG,
			'bilginRol' => self::BILGIN,
			'gizli' => $g + ['forum' => [], 'blog' => [], 'bilgin' => [], 'blogRol' => [], 'bilginRol' => []],
		]);
	}

	public function actionKaydet()
	{
		$this->assertPostOnly();
		$v = $this->filter(['forum' => 'array-uint', 'blog' => 'array-uint', 'bilgin' => 'array-uint', 'blogRol' => 'array-str', 'bilginRol' => 'array-str']);
		$gr = array_keys($this->gruplar());
		$y = [
			'forum' => array_values(array_diff($gr, $v['forum'])),
			'blog' => array_values(array_diff($gr, $v['blog'])),
			'bilgin' => array_values(array_diff($gr, $v['bilgin'])),
			'blogRol' => array_values(array_diff(array_keys(self::BLOG), $v['blogRol'])),
			'bilginRol' => array_values(array_diff(array_keys(self::BILGIN), $v['bilginRol'])),
		];
		$dosya = [];
		if (defined('TBK_YOL'))
		{
			$dosya[TBK_YOL . '/reklam.json'] = array_merge($y['blogRol'], in_array(1, $y['blog'], true) ? ['ziyaretci'] : []);
		}
		$b = dirname(\XF::getRootDirectory()) . '/bilgin.tkbilgin.com';
		if (is_dir($b))
		{
			$dosya[$b . '/reklam.json'] = array_merge($y['bilginRol'], in_array(1, $y['bilgin'], true) ? ['ziyaretci'] : []);
		}
		foreach ($dosya AS $f => $l)
		{
			if (file_put_contents($f . '.yeni', json_encode(['gizli' => $l])) === false || !rename($f . '.yeni', $f))
			{
				return $this->error('Ayar dosyası yazılamadı: ' . basename(dirname($f)));
			}
			@chmod($f, 0644);
		}
		$this->repository('XF:Option')->updateOption('tbReklamGizli', $y);

		return $this->redirect($this->buildLink('tb-reklam'), 'Kaydedildi. Blogda ve Bilgin\'de birkaç dakika içinde geçerli olur.');
	}
}
