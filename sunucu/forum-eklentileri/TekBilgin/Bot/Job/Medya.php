<?php

namespace TekBilgin\Bot\Job;

use TekBilgin\Bot\Medya as M;
use XF\Job\AbstractJob;

/** Multimedya konusu: her çalışmada birkaç dosya üretir, hepsi bitince konuyu açar */
class Medya extends AbstractJob
{
	protected $defaultData = ['sira' => null, 'dosya' => [], 'dilim' => 0];

	public function run($maxRunTime)
	{
		$bas = microtime(true);
		$s = $this->data['sira'] ??= M::sira();
		$k = \XF::getRootDirectory() . '/internal_data/temp/tb-medya';
		\XF\Util\File::createDirectory($k, false);
		try
		{
			while (($n = count($this->data['dosya'])) < M::adet($s))
			{
				[$y, $ad, $g] = M::uret($s, $n);
				$h = "$k/$n-" . md5($ad);
				copy($y, $h);
				@unlink($y);
				$this->data['dosya'][] = [$h, $ad, $g];
				if (microtime(true) - $bas > min(12, $maxRunTime))
				{
					return $this->resume();
				}
			}
			if (microtime(true) - $bas > 4)
			{
				return $this->resume();
			}
			$d = array_filter($this->data['dosya'], fn($x) => is_file($x[0]));
			if (count($d) === count($this->data['dosya']))
			{
				$this->data['konu'] = M::yayinla($s, $d, (int) $this->data['dilim']);
			}
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, true, 'Konu Botu, multimedya: ');
		}
		foreach ($this->data['dosya'] AS $x)
		{
			@unlink($x[0]);
		}
		return $this->complete();
	}

	public function getStatusMessage()
	{
		return 'Multimedya konusu hazırlanıyor...';
	}

	public function canCancel()
	{
		return false;
	}

	public function canTriggerByChoice()
	{
		return false;
	}
}
