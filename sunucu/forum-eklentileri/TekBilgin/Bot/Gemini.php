<?php

namespace TekBilgin\Bot;

class Gemini
{
	/** Kaçıncı deneme: her denemede sıradaki modelden başlanır, takılan model işi kilitlemez */
	public static int $deneme = 0;

	/** Bir modelin yanıtı için en çok beklenecek saniye; kısa iş yapan çağıran düşürür */
	public static $sure = 110;

	/** Çağıran eklentinin kendi anahtarı; boşsa Konu Botu'nun anahtarı kullanılır */
	public static string $anahtar = '';

	/** @return array{0:?array,1:string} çözülmüş JSON ve hata yazısı */
	public static function yazi(string $talimat, string $istek, array $sema, array $ek = [], string $model = ''): array
	{
		$hata = 'Model yok';
		$bas = microtime(true);
		foreach (self::modeller($model) AS $m)
		{
			$g = [
				'systemInstruction' => ['parts' => [['text' => $talimat]]],
				'contents' => [['role' => 'user', 'parts' => array_merge($ek, [['text' => $istek]])]],
				'generationConfig' => ['responseMimeType' => 'application/json', 'responseSchema' => $sema, 'maxOutputTokens' => 48000, 'thinkingConfig' => ['thinkingLevel' => 'low']],
			];
			[$kod, $j, $h] = self::cagir($m, $g, self::$sure);
			if ($kod === 400 && stripos($h, 'think') !== false)
			{
				unset($g['generationConfig']['thinkingConfig']);
				[$kod, $j, $h] = self::cagir($m, $g, self::$sure);
			}
			if ($kod === 200)
			{
				$t = '';
				foreach ($j['candidates'][0]['content']['parts'] ?? [] AS $p)
				{
					$t .= empty($p['thought']) ? ($p['text'] ?? '') : '';
				}
				$v = json_decode($t, true);
				if (is_array($v))
				{
					$v['_model'] = $m;
					return [$v, ''];
				}
				$h = 'yanıt yarım kaldı (' . ($j['candidates'][0]['finishReason'] ?? $j['promptFeedback']['blockReason'] ?? '?') . ')';
			}
			$hata = "$m: $kod $h";
			if (microtime(true) - $bas > 60)
			{
				break;
			}
		}
		return [null, $hata];
	}

	/** @return ?string resim dosyasının içeriği; kota yoksa null */
	public static function resim(string $istek): ?string
	{
		$m = trim((string) (\XF::options()->tbKbResimModel ?? ''));
		if ($m === '')
		{
			return null;
		}
		[$kod, $j] = self::cagir($m, ['contents' => [['parts' => [['text' => $istek]]]], 'generationConfig' => ['responseModalities' => ['TEXT', 'IMAGE'], 'imageConfig' => ['aspectRatio' => '16:9']]], 80);
		foreach ($kod === 200 ? ($j['candidates'][0]['content']['parts'] ?? []) : [] AS $p)
		{
			if (!empty($p['inlineData']['data']))
			{
				return base64_decode($p['inlineData']['data']) ?: null;
			}
		}
		return null;
	}

	protected static function modeller(string $model = ''): array
	{
		$l = array_values(array_filter(array_map('trim', preg_split('~[\s,]+~', trim($model) !== '' ? $model : (string) (\XF::options()->tbKbModel ?? '')))));
		$n = $l ? self::$deneme % count($l) : 0;
		return array_merge(array_slice($l, $n), array_slice($l, 0, $n));
	}

	protected static function cagir(string $model, array $g, int $sure): array
	{
		$a = self::$anahtar !== '' ? self::$anahtar : trim((string) (\XF::options()->tbKbAnahtar ?? ''));
		if ($a === '')
		{
			return [0, null, 'Gemini anahtarı girilmemiş'];
		}
		try
		{
			$r = \XF::app()->http()->client()->post('https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode($model) . ':generateContent', [
				'headers' => ['x-goog-api-key' => $a], 'json' => $g, 'timeout' => $sure, 'connect_timeout' => 8, 'http_errors' => false,
			]);
			$j = json_decode((string) $r->getBody(), true);
			return [$r->getStatusCode(), $j, str_replace($a, '***', mb_substr(preg_replace('~\s+~', ' ', (string) ($j['error']['message'] ?? '')), 0, 160))];
		}
		catch (\Throwable $e)
		{
			return [0, null, stripos($e->getMessage(), 'timed out') !== false ? 'zaman aşımı' : str_replace($a, '***', mb_substr($e->getMessage(), 0, 120))];
		}
	}
}
