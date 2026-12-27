<?php

namespace TekBilgin\Kalkan;

/**
 * Veritabanı bağlantı sınırı (hosting: aynı anda 30) kısa süreli dolduğunda sayfa hata vermek yerine
 * kısa bekleyip yeniden dener (en çok 5 saniye); yine olmazsa kendini yenileyen 503 sayfası verir. src/config.php içindeki $config['db']['adapterClass'] ile açılır.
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
				if (!preg_match('~max_user_connections|too many connections~i', $e->getMessage()))
				{
					throw $e;
				}
				if ($n > 7)
				{
					// Hata yukarı verilirse XenForo sayfayı eklentisiz (bozuk) gösterir ve önbelleğe alır.
					if (PHP_SAPI !== 'cli' && !headers_sent())
					{
						http_response_code(503);
						header('Retry-After: 5');
						header('Cache-Control: no-store');
						header('Content-Type: text/html; charset=utf-8');
						echo '<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="4"><title>Kısa süreli yoğunluk</title><body style="font:16px sans-serif;text-align:center;padding:20vh 20px"><h1 style="font-size:20px">Kısa süreli yoğunluk var</h1><p>Sayfa birkaç saniye içinde kendiliğinden açılacak.</p>';
						exit;
					}
					throw $e;
				}
				usleep(random_int(120, 280) * 1000 * min($n, 5));
			}
		}
	}
}
