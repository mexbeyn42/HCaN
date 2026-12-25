<?php

namespace TekBilgin\Download\Option;

use TekBilgin\Download\Tarayici;
use XF\Entity\Option;

/** VirusTotal anahtarı veritabanına değil, web dışındaki dosyaya yazılır; panelde yalnız son dört harfi görünür. */
class Anahtar
{
	public static function dogrula(&$deger, Option $option)
	{
		$deger = trim((string) $deger);
		if ($option->isInsert() || $deger === $option->getExistingValue('option_value'))
		{
			return true;
		}
		if ($deger !== '' && !preg_match('/^[0-9a-f]{64}$/i', $deger))
		{
			$option->error('VirusTotal anahtarı 64 harf ve rakamdan oluşur. Baştan sona kopyalayıp yeniden yapıştır.', $option->option_id);
			return false;
		}
		$hak = '';
		if ($deger !== '')
		{
			[$kod, $gunluk] = Tarayici::vt()->hak($deger);
			if ($kod === 401 || $kod === 404)
			{
				$option->error('VirusTotal bu anahtarı tanımadı. Hesabındaki API anahtarını yeniden kopyala.', $option->option_id);
				return false;
			}
			$hak = $gunluk === null ? '' : ', günde ' . $gunluk . ' sorgu';
		}
		if (!Tarayici::vt()->anahtarYaz($deger))
		{
			$option->error('Anahtar kaydedilemedi: sunucudaki tek-download klasörüne yazılamıyor.', $option->option_id);
			return false;
		}
		$deger = $deger === '' ? '' : 'Anahtar kayıtlı (sonu ' . substr($deger, -4) . $hak . ')';
		\XF::runOnce('tekDlTara', function ()
		{
			Tarayici::baslat();
		});
		return true;
	}
}
