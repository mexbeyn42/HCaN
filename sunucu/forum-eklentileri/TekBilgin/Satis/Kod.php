<?php

namespace TekBilgin\Satis;

/** Lisans kodunu okur ve doğrular. Kod ÜRETMEZ: gizli imza anahtarı bilerek bu sunucuda yoktur. */
class Kod
{
	const ACIK = '7fa293272301f7d0474c53c3d9141881bc14c12753efd5161bb6e998dc2b6bbf';
	const URUN = ['Tema' => 'Tek Tema', 'Vitrin' => 'Tek Vitrin', 'Bot' => 'Tek Konu Botu', 'Asistan' => 'Tek Asistan', 'Destek' => 'Tek Destek', 'Tarih' => 'Tek Tarihte Bugün', 'Urun' => 'Tek Cihaz', 'Dil' => 'Tek Dil', 'Benzer' => 'Tek Benzer Konular', 'Rozet' => 'Tek Rozet', 'Onek' => 'Tek Ön Ek ve Afiş', 'Simge' => 'Tek Bölüm Simgesi', 'Etiket' => 'Tek Etiket', 'Kutu' => 'Tek Açılır Kutu', 'Baglanti' => 'Tek Bağlantı', 'Backlink' => 'Tek Backlink', 'Download' => 'Tek Download', 'Kalkan' => 'Tek Kalkan', 'Panel' => 'Tek Sunucu Paneli'];
	/** Paketin içinde birlikte gelen eklentiler (satis.py GER ile aynı); her biri kendi kodunu ister */
	const BIRLIKTE = ['Asistan' => ['Onek', 'Bot', 'Destek'], 'Tarih' => ['Bot'], 'Destek' => ['Onek']];

	public static function gereken(string $urun): array
	{
		return $urun === '*' ? ['*'] : array_merge(self::BIRLIKTE[$urun] ?? [], [$urun]);
	}

	public static function ad(string $urun): string
	{
		return $urun === '*' ? 'Bütün ürünler' : (self::URUN[$urun] ?? $urun);
	}

	/** Alan adını eklentilerdeki kilitle aynı biçime getirir */
	public static function alan(string $a): string
	{
		$a = preg_replace('~^[a-z]+://~', '', mb_strtolower(trim($a)));
		$a = preg_replace('~^www\.~', '', preg_split('~[/:?#]~', $a)[0]);
		if ($a !== '' && preg_match('~[^\x20-\x7e]~', $a) && function_exists('idn_to_ascii'))
		{
			$a = idn_to_ascii($a) ?: $a;
		}
		return $a;
	}

	/** @return array{alan:string,urun:string,bitis:int}|null imza tutmuyorsa null */
	public static function coz(string $kod): ?array
	{
		$p = explode('.', trim($kod));
		if (count($p) !== 2)
		{
			return null;
		}
		$veri = base64_decode(strtr($p[0], '-_', '+/'), true);
		$imza = base64_decode(strtr($p[1], '-_', '+/'), true);
		if (!$veri || !$imza || strlen($imza) !== 64 || !sodium_crypto_sign_verify_detached($imza, $veri, hex2bin(self::ACIK)))
		{
			return null;
		}
		$o = explode('|', $veri);
		return count($o) === 3 ? ['alan' => $o[0], 'urun' => $o[1], 'bitis' => (int) $o[2]] : null;
	}

	/** Kutudaki metinden kodları ayıklar: ürün => kod */
	public static function ayikla(string $metin, string $alan, string $urun, ?string &$hata = null): array
	{
		$r = [];
		foreach (preg_split('~\s+~', trim($metin), -1, PREG_SPLIT_NO_EMPTY) AS $k)
		{
			if (!str_contains($k, '.') || strlen($k) < 60)
			{
				continue; // yapıştırılan ürün adı gibi yazılar
			}
			if (!$c = self::coz($k))
			{
				$hata = 'Bu kod geçerli değil, eksik ya da değişmiş olabilir: ' . substr($k, 0, 14) . '…';
				return [];
			}
			if ($c['alan'] !== $alan)
			{
				$hata = "Bu kod {$c['alan']} için üretilmiş, kayıttaki alan adı ise $alan.";
				return [];
			}
			if ($c['bitis'] && $c['bitis'] < time())
			{
				$hata = self::ad($c['urun']) . ' kodunun süresi dolmuş.';
				return [];
			}
			$r[$c['urun']] = $k;
		}
		if (trim($metin) !== '' && !$r)
		{
			$hata = 'Kutuda lisans kodu bulunamadı.';
		}
		else if ($r && !isset($r['*']) && ($e = array_diff(self::gereken($urun), array_keys($r))))
		{
			$hata = 'Eksik kod: ' . implode(', ', array_map([self::class, 'ad'], $e)) . '.';
		}
		return $hata ? [] : $r;
	}
}
