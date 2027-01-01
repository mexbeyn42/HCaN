<?php

namespace TekBilgin\Download;

use XF\Entity\Attachment;
use XF\Util\File;

/** Disk işleri: yarım yüklemeler ve web sunucusunun verdiği geçici bağlantılar. */
class Dosyalar
{
	public static function yarim(): string
	{
		return File::canonicalizePath(\XF::config('internalDataPath')) . '/tek-yukleme';
	}

	public static function gecici(): string
	{
		return File::canonicalizePath(\XF::config('externalDataPath')) . '/tek-indir';
	}

	/** Ekin diskteki yolu; dosyalar başka bir depodaysa null. */
	public static function yol(Attachment $a): ?string
	{
		if (!$a->Data)
		{
			return null;
		}
		$y = $a->Data->getAbstractedDataPath();
		foreach (['internal-data://' => 'internalDataPath', 'data://' => 'externalDataPath'] AS $on => $ayar)
		{
			if (strpos($y, $on) === 0)
			{
				$y = File::canonicalizePath(\XF::config($ayar)) . '/' . substr($y, strlen($on));
				return is_file($y) ? $y : null;
			}
		}
		return null;
	}

	/**
	 * Dosyayı PHP yerine web sunucusu versin diye, yer kaplamayan ikinci bir ad (hard link) açar.
	 * Ad tahmin edilemez ve ziyaretçiye hiç gösterilmez; saatlik temizlikte silinir.
	 */
	public static function sunucuyaVer(Attachment $a): ?string
	{
		if (stripos($_SERVER['SERVER_SOFTWARE'] ?? '', 'litespeed') === false || !function_exists('link') || !($y = self::yol($a)))
		{
			return null;
		}
		$k = self::gecici();
		if (!is_dir($k))
		{
			if (!@mkdir($k, 0755, true))
			{
				return null;
			}
			@file_put_contents($k . '/.htaccess', "Options -Indexes\n<IfModule mod_headers.c>\nHeader set X-Robots-Tag \"noindex\"\n</IfModule>\n");
			@file_put_contents($k . '/index.html', '');
		}
		$gun = gmdate('Ymd');
		$ad = $gun . '-' . hash_hmac('sha256', $a->data_id . '|' . $a->Data->file_key . '|' . $gun, \XF::config('globalSalt') . 'tek-indir') . '.' . (isset(XF\Pub\View\Attachment\View::TUR[$a->extension]) ? $a->extension : 'bin');
		if (!is_file("$k/$ad") && !@link($y, "$k/$ad") && !is_file("$k/$ad"))
		{
			return null;
		}
		$kok = parse_url(\XF::app()->options()->boardUrl, PHP_URL_PATH) ?: '';
		return rtrim($kok, '/') . '/' . trim(\XF::config('externalDataPath'), '/') . '/tek-indir/' . $ad;
	}

	public static function temizle(int $yas = 86400): void
	{
		foreach (glob(self::yarim() . '/*.parca') ?: [] AS $f)
		{
			if (@filemtime($f) <= time() - $yas)
			{
				@unlink($f);
			}
		}
		// Bağlantının tarihi adındadır; dosyanın kendi tarihi asıl dosyayla ortaktır.
		$gun = gmdate('Ymd', time() - $yas);
		foreach (glob(self::gecici() . '/2*-*.*') ?: [] AS $f)
		{
			if (!$yas || substr(basename($f), 0, 8) < $gun)
			{
				@unlink($f);
			}
		}
	}
}
