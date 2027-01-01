<?php

namespace TekBilgin\Satis;

/** Satış paketleri: internal_data/tb_satis altında durur, dışarıdan açılamaz; yalnız yönetim panelinden iner */
class Paket
{
	public static function yol(string $dosya = ''): string
	{
		return \XF\Util\File::canonicalizePath(\XF::config('internalDataPath')) . '/tb_satis/' . $dosya;
	}

	/** Paketi okur: [ürün, sürüm]; sorun varsa açıklamalı hata */
	public static function oku(string $yol): array
	{
		$z = new \ZipArchive();
		if ($z->open($yol) !== true)
		{
			throw new \InvalidArgumentException('Dosya açılamadı, zip bozuk olabilir.');
		}
		$ic = [];
		for ($i = 0; $i < $z->numFiles; $i++)
		{
			if (preg_match('~^(\d*)-?TekBilgin-([A-Za-z]+)-([\d.]+)\.zip$~', $z->getNameIndex($i), $m) && isset(Kod::URUN[$m[2]]) && $z->statIndex($i)['size'] < 50000000)
			{
				$ic[(int) $m[1]] = [$m[2], $m[3], $z->getFromIndex($i)];
			}
		}
		$z->close();
		if (!$ic)
		{
			throw new \InvalidArgumentException('Bu bir satış paketi değil: içinde TekBilgin-….zip yok.');
		}
		foreach ($ic AS [$u, , $v])
		{
			$t = \XF\Util\File::getTempFile();
			file_put_contents($t, $v);
			$y = new \ZipArchive();
			$l = $y->open($t) === true ? (string) $y->getFromName("upload/src/addons/TekBilgin/$u/Lisans.php") : '';
			if (!str_contains($l, Kod::ACIK))
			{
				throw new \InvalidArgumentException(Kod::ad($u) . ' lisans kilidi olmadan paketlenmiş. Bu dosyayı satmayın, kilitli sürümü yükleyin.');
			}
			$y->close();
		}
		ksort($ic);
		$son = end($ic);
		return [$son[0], $son[1]];
	}

	/** Yükler; aynı ürünün eski paketi yerini yenisine bırakır */
	public static function koy(string $yol, string $ad): string
	{
		[$u, $s] = self::oku($yol);
		$dosya = $u . '-' . \XF::generateRandomString(16) . '.zip';
		if (!\XF\Util\File::copyFile($yol, self::yol($dosya)))
		{
			throw new \RuntimeException('Dosya sunucuya yazılamadı.');
		}
		$db = \XF::db();
		$eski = $db->fetchOne('SELECT dosya FROM xf_tb_satis_paket WHERE urun = ?', $u);
		$db->query('REPLACE INTO xf_tb_satis_paket (urun, surum, ad, dosya, boyut, tarih) VALUES (?, ?, ?, ?, ?, ?)', [$u, $s, mb_substr(basename($ad), 0, 150), $dosya, filesize($yol), \XF::$time]);
		if ($eski)
		{
			@unlink(self::yol($eski));
		}
		return Kod::ad($u) . ' ' . $s;
	}
}
