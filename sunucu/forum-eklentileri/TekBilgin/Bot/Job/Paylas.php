<?php

namespace TekBilgin\Bot\Job;

use TekBilgin\Bot\Gonderici;
use TekBilgin\Bot\Paylasim;
use XF\Job\AbstractJob;

/** Yayınlanan konuyu etkin hedeflere tek tek gönderir; her çalışmada bir hedef. */
class Paylas extends AbstractJob
{
	protected $defaultData = ['thread_id' => 0, 'sira' => 0];

	public function run($maxRunTime)
	{
		$t = $this->app->em()->find('XF:Thread', $this->data['thread_id'], ['Forum', 'FirstPost']);
		$h = Paylasim::hedefler()[$this->data['sira']] ?? null;
		if (!$t || $t->discussion_state !== 'visible' || !$h)
		{
			return $this->complete();
		}
		// Yarıda kesilirse aynı ağa ikinci kez gitmesin diye sıra önce ilerletilir
		$this->data['sira']++;
		[$ok, $not] = Gonderici::gonder($h['tur'], $h['ayar'], $t);
		\XF::db()->update('xf_tb_bot_hedef', ['son_gonderim' => time(), 'durum' => mb_substr($ok ? 'Paylaşıldı: ' . $t->title : 'Hata: ' . $not, 0, 250)], 'hedef_id = ?', $h['id']);
		$r = $this->resume();
		$r->continueDate = time() + 2;
		return $r;
	}

	public function getStatusMessage()
	{
		return 'Konu paylaşılıyor...';
	}

	public function canCancel()
	{
		return true;
	}

	public function canTriggerByChoice()
	{
		return false;
	}
}
