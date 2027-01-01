<?php

namespace TekBilgin\Etiket\XF\Service\Thread;

use TekBilgin\Etiket\Oneri;
use TekBilgin\Etiket\Uretici;
use XF\Entity\Thread;
use XF\Repository\UserRepository;
use XF\Service\Tag\ChangerService;

class CreatorService extends XFCP_CreatorService
{
	/** RSS ile gelen haberler gibi kendiliğinden açılan konular. */
	protected $tbOtomatik = false;

	public function setIsAutomated()
	{
		parent::setIsAutomated();
		$this->tbOtomatik = true;
	}

	protected function _save()
	{
		$konu = parent::_save();
		if ($konu instanceof Thread && !$this->tbOtomatik)
		{
			try
			{
				$this->tbEtiketle($konu);
			}
			catch (\Throwable $e)
			{
				// Etiket yazılamazsa konu yine de açılır.
				\XF::logException($e, false, 'Otomatik etiket: ');
			}
		}
		return $konu;
	}

	protected function tbEtiketle(Thread $konu)
	{
		if (!\TekBilgin\Etiket\Lisans::acik()) { return; }
		$o = $this->app->options();
		$adet = (int) ($o->tbEtiketAdet ?? 4);
		$haric = array_map('intval', explode(',', (string) ($o->tbEtiketHaric ?? '')));
		$var = $this->db()->fetchAllColumn('SELECT t.tag FROM xf_tag_content c INNER JOIN xf_tag t ON t.tag_id = c.tag_id WHERE c.content_type = ? AND c.content_id = ?', ['thread', $konu->thread_id]);
		if (!$o->enableTagging || !$adet || count($var) >= min(3, $adet) || in_array($konu->node_id, $haric, true))
		{
			return;
		}
		$sinir = $o->tagLength;
		$enUzun = (int) ($sinir['max'] ?? 0);
		$onek = $konu->prefix_id ? (string) \XF::app()->templater()->func('prefix_title', ['thread', $konu->prefix_id], false) : '';
		$yeni = Uretici::uret($konu->title, $onek, $konu->Forum ? $konu->Forum->title : '', $this->tbHavuz($konu->title), $adet, $enUzun ? min(60, $enUzun) : 60, $this->tbOneri($konu));
		// "Yazılmayacak sözler" ayarındaki sözün geçtiği etiket atılır
		$yasak = array_filter(array_map(fn($s) => Uretici::kucuk(trim($s)), preg_split('~[,\r\n]+~', (string) ($o->tbEtiketYasak ?? ''))), 'strlen');
		$yeni = array_filter($yeni, fn($e) => !array_filter($yasak, fn($s) => strpos(" $e ", " $s ") !== false));
		$enKisa = (int) ($sinir['min'] ?? 0);
		$yeni = array_slice(array_filter(array_diff($yeni, $var), fn($e) => mb_strlen($e) >= $enKisa), 0, $adet - count($var));
		if (!$yeni)
		{
			return;
		}
		$d = $this->service(ChangerService::class, 'thread', $konu);
		$d->addTags($yeni);
		$d->save(false);
	}

	/** Yalnız herkese açık konuların başlık sözleri aranır; üyelere özel bölümler dışarı sorulmaz. */
	protected function tbOneri(Thread $konu): array
	{
		if (empty($this->app->options()->tbEtiketOneri) || $konu->discussion_state !== 'visible')
		{
			return [];
		}
		$acik = \XF::asVisitor($this->repository(UserRepository::class)->getGuestUser(), fn() => $konu->canView());
		return $acik ? Oneri::getir(Uretici::tohum($konu->title)) : [];
	}

	/** Sitede en az iki konuda kullanılan ve başlıktaki sözlerle başlayan etiketler. */
	protected function tbHavuz(string $baslik): array
	{
		$k = array_slice(Uretici::kokler($baslik), 0, 6);
		if (!$k)
		{
			return [];
		}
		$db = $this->db();
		$kosul = implode(' OR ', array_map(fn($x) => 'tag LIKE ' . $db->quote($db->escapeLike($x, '?%')), $k));
		return $db->fetchAllColumn("SELECT tag FROM xf_tag WHERE use_count > 1 AND ($kosul) ORDER BY use_count DESC LIMIT 60");
	}
}
