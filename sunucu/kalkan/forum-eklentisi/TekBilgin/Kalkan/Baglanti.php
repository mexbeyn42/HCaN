<?php

namespace TekBilgin\Kalkan;

/**
 * Veritabanı bağlantı sınırı (hosting: aynı anda 30) kısa süreli dolduğunda sayfa hata vermek yerine
 * çok kısa bekleyip yeniden dener. src/config.php içindeki $config['db']['adapterClass'] ile açılır.
 */
class Baglanti extends \XF\Db\Mysqli\Adapter
{
	protected function makeConnection(array $config)
	{
		for ($n = 1; ; $n++)
		{
			try
			{
				return parent::makeConnection($config);
			}
			catch (\Throwable $e)
			{
				if ($n > 4 || !preg_match('~max_user_connections|too many connections~i', $e->getMessage()))
				{
					throw $e;
				}
				usleep(random_int(150, 300) * 1000 * $n);
			}
		}
	}
}
