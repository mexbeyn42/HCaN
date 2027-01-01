<?php

namespace TekBilgin\Baglanti;

/**
 * Alan adı kilidi + lisans anahtarı.
 * Bu ürün yalnızca size verilen, alan adınıza özel anahtarla tam çalışır. Anahtar,
 * yönetim panelindeki "Lisans anahtarı" kutusuna girilir. Doğrulama Ed25519 imzasıyla
 * yapılır; başka bir alan adı için anahtar üretmek yalnızca satıcıdaki gizli anahtarla olur.
 * Bu dosya düzenlenerek kaldırılan kilit, ürünün lisanssız kullanımı sayılır.
 */
class Lisans
{
	const URUN = 'Baglanti';
	const AYAR = 'tbLisansBaglanti';
	const ACIK = '7fa293272301f7d0474c53c3d9141881bc14c12753efd5161bb6e998dc2b6bbf';

	protected static ?bool $b = null;

	/** Ürün bu alan adında geçerli bir anahtarla açılmış mı */
	public static function acik(): bool
	{
		if (self::$b !== null)
		{
			return self::$b;
		}
		try
		{
			$anahtar = (string) (\XF::options()->{self::AYAR} ?? '');
			$alan = self::alan();
			$c = \XF::app()->simpleCache();
			$v = $c->getValue('TekBilgin/Baglanti', 'lisans');
			if (is_array($v) && ($v['k'] ?? null) === $anahtar && ($v['a'] ?? null) === $alan && ($v['s'] ?? 0) > time())
			{
				return self::$b = (bool) ($v['o'] ?? false);
			}
			$o = self::dogrula($anahtar, $alan);
			$c->setValue('TekBilgin/Baglanti', 'lisans', ['k' => $anahtar, 'a' => $alan, 'o' => $o, 's' => time() + 900]);
			return self::$b = $o;
		}
		catch (\Throwable $e)
		{
			return self::$b = false;
		}
	}

	/** Forumun ayarlı alan adı (www ve büyük/küçük harf önemsiz) */
	public static function alan(): string
	{
		$h = (string) parse_url((string) (\XF::options()->boardUrl ?? ''), PHP_URL_HOST);
		return preg_replace('~^www\.~', '', strtolower($h));
	}

	protected static function dogrula(string $anahtar, string $alan): bool
	{
		$p = explode('.', $anahtar);
		if (count($p) !== 2 || !function_exists('sodium_crypto_sign_verify_detached'))
		{
			return false;
		}
		$veri = base64_decode(strtr($p[0], '-_', '+/'), true);
		$imza = base64_decode(strtr($p[1], '-_', '+/'), true);
		if ($veri === false || $imza === false || strlen($imza) !== 64)
		{
			return false;
		}
		try
		{
			if (!sodium_crypto_sign_verify_detached($imza, $veri, hex2bin(self::ACIK)))
			{
				return false;
			}
		}
		catch (\Throwable $e)
		{
			return false;
		}
		$o = explode('|', $veri);
		if (count($o) !== 3)
		{
			return false;
		}
		[$d, $u, $x] = $o;
		if ($x !== '0' && time() > (int) $x)
		{
			return false;
		}
		if ($u !== '*' && $u !== self::URUN)
		{
			return false;
		}
		return $d === '*' || $d === $alan;
	}
}
