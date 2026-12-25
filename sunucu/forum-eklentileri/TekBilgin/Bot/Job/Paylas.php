<?php

namespace TekBilgin\Bot\Job;

use TekBilgin\Bot\Gonderici;
use TekBilgin\Bot\Paylasim;
use XF\Job\AbstractJob;

/** Yayınlanan konuyu etkin hedeflere tek tek gönderir; her çalışmada bir hedef. */
class Paylas extends AbstractJob
{
	protected $defaultData = ['thread_id' => 0, 'sira' => 0, 'sonuc' => []];

	public function run($maxRunTime)
	{
		$t = $this->app->em()->find('XF:Thread', $this->data['thread_id'], ['Forum', 'FirstPost']);
		$h = Paylasim::hedefler();
		if (!$t || $t->discussion_state !== 'visible' || !$h)
		{
			return $this->complete();
		}
		if (isset($h[$this->data['sira']]))
		{
			$hedef = $h[$this->data['sira']];
			[$ok, $not] = Gonderici::gonder($hedef['tur'], $hedef['ayar'], $t);
			$this->data['sonuc'][$hedef['tur']] = ($ok ? 'tamam' : 'hata') . ($not ? " ($not)" : '');
			if (!$ok)
			{
				\XF::logError('Konu Botu paylaşım (' . $hedef['tur'] . '): ' . $not);
			}
			$this->data['sira']++;
			return $this->resume();
		}
		\XF::db()->query('UPDATE xf_tb_bot_is SET bilgi = ? WHERE thread_id = ?', [mb_substr('Paylaşım: ' . json_encode($this->data['sonuc'], JSON_UNESCAPED_UNICODE), 0, 500), $this->data['thread_id']]);
		return $this->complete();
	}

	protected function resume()
	{
		$r = $this->resumeJob();
		$r->continueDate = \XF::$time + 2;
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
