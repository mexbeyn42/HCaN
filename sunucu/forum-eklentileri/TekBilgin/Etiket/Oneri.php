<?php

namespace TekBilgin\Etiket;

/** Google arama kutusunun önerileri: insanların gerçekten yazdığı aramalar. Yanıt gelmezse boş döner, konu açılışı beklemez. */
class Oneri
{
	const ADRES = 'https://www.google.com/complete/search?client=firefox&hl=tr&gl=tr&ie=utf-8&oe=utf-8&q=';

	/** @param string[] $tohum en çok üç kısa arama sözü */
	public static function getir(array $tohum, int $ms = 1200): array
	{
		if (!$tohum || !function_exists('curl_multi_init'))
		{
			return [];
		}
		$m = curl_multi_init();
		$l = [];
		foreach (array_slice(array_values(array_unique($tohum)), 0, 3) AS $t)
		{
			$c = curl_init(self::ADRES . rawurlencode($t));
			curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT_MS => $ms, CURLOPT_CONNECTTIMEOUT_MS => $ms, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS]);
			curl_multi_add_handle($m, $c);
			$l[] = $c;
		}
		do
		{
			$d = curl_multi_exec($m, $acik);
			$acik && curl_multi_select($m, 0.2);
		}
		while ($acik && $d === CURLM_OK);
		$r = [];
		foreach ($l AS $c)
		{
			$j = curl_getinfo($c, CURLINFO_HTTP_CODE) === 200 ? json_decode((string) curl_multi_getcontent($c), true) : null;
			foreach (is_array($j[1] ?? null) ? $j[1] : [] AS $s)
			{
				is_string($s) && $r[] = $s;
			}
			curl_multi_remove_handle($m, $c);
		}
		curl_multi_close($m);
		return array_values(array_unique($r));
	}
}
