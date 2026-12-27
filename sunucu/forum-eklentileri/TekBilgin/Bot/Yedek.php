<?php

namespace TekBilgin\Bot;

/**
 * Gemini dışındaki ücretsiz yapay zekâ servisleri. Asistan, Konu Botu ve Tarihte Bugün hepsini ortak kullanır.
 * Yalnız ücretsiz modeller çağrılır: OpenRouter'da adı ":free" ile bitmeyen model hiç istenmez.
 */
class Yedek
{
	/** ad => [ayar, adres, varsayılan modeller, tek istekte en çok jeton] */
	protected const SERVIS = [
		'openrouter' => ['tbKbOpenRouter', 'https://openrouter.ai/api/v1/chat/completions', 'z-ai/glm-5.3:free, prime-intellect/intellect-4:free, particle-ai/particle-1:free, google/gemma-4-31b-it:free, recursive/flint-v1.1:free, nvidia/nemotron-3.5-super-vl:free', 200000],
		'zai' => ['tbKbZai', 'https://api.z.ai/api/paas/v4/chat/completions', 'glm-4.7-flash', 120000],
		'cloudflare' => ['tbKbCloudflare', 'https://api.cloudflare.com/client/v4/accounts/{hesap}/ai/v1/chat/completions', '@cf/google/gemma-4-26b-a4b-it, @cf/openai/gpt-oss-120b', 60000],
		'groq' => ['tbKbGroq', 'https://api.groq.com/openai/v1/chat/completions', 'openai/gpt-oss-120b, qwen/qwen3.8-27b, openai/gpt-oss-20b', 7500],
	];

	/** @return string[] "servis:model" adları, anahtarı girilmiş servislerden */
	public static function modeller(bool $bilgin = false): array
	{
		$o = \XF::options();
		$l = [];
		foreach (self::SERVIS AS $ad => $s)
		{
			// Cloudflare hakkı yalnız Bilgin'in konu üretimine ayrıldı, forum botları kullanmaz
			if (trim((string) ($o->{$s[0]} ?? '')) === '' || ($ad === 'cloudflare' && !$bilgin))
			{
				continue;
			}
			$m = $ad === 'openrouter' ? trim((string) ($o->tbKbOpenRouterModel ?? '')) : '';
			foreach (preg_split('~[\s,]+~', $m ?: $s[2], -1, PREG_SPLIT_NO_EMPTY) AS $x)
			{
				if ($ad !== 'openrouter' || str_ends_with($x, ':free'))
				{
					$l[] = "$ad:$x";
				}
			}
		}
		return $l;
	}

	public static function mi(string $model): bool
	{
		return isset(self::SERVIS[strtok($model, ':')]) && strpos($model, ':') !== false;
	}

	/** @return array{0:?array,1:string} */
	public static function yazi(string $model, string $talimat, string $istek, array $sema, int $sure): array
	{
		[$ad, $m] = explode(':', $model, 2);
		[$ayar, $adres, , $sinir] = self::SERVIS[$ad];
		$a = trim((string) (\XF::options()->$ayar ?? ''));
		if ($ad === 'cloudflare')
		{
			// "hesap kimliği, anahtar"
			$p = preg_split('~[\s,:]+~', $a, -1, PREG_SPLIT_NO_EMPTY);
			if (count($p) !== 2 || !preg_match('~^[a-f0-9]{32}$~i', $p[0]))
			{
				return [null, 'hesap kimliği ve anahtar birlikte girilmeli'];
			}
			$adres = str_replace('{hesap}', $p[0], $adres);
			$a = $p[1];
		}
		$sc = self::cevir($sema);
		$sistem = $talimat . "\n\nCevabın yalnız aşağıdaki şemaya uyan tek bir JSON nesnesi olsun; öncesine sonrasına yazı koyma. Şemadaki alan adlarını aynen kullan.\n" . json_encode($sc, JSON_UNESCAPED_UNICODE);
		// Türkçede bir jeton aşağı yukarı üç harf
		$girdi = (int) (mb_strlen($sistem . $istek) / 3);
		$cikti = min(32000, $sinir - $girdi);
		if ($cikti < 1200)
		{
			return [null, 'istek bu servis için uzun'];
		}
		$g = ['model' => $m, 'max_tokens' => $cikti, 'messages' => [['role' => 'system', 'content' => $sistem], ['role' => 'user', 'content' => $istek]], 'response_format' => ['type' => 'json_object']];
		for ($n = 0; $n < 2; $n++)
		{
			try
			{
				$r = \XF::app()->http()->client()->post($adres, ['headers' => ['Authorization' => 'Bearer ' . $a], 'json' => $g, 'timeout' => $sure, 'connect_timeout' => 8, 'http_errors' => false]);
			}
			catch (\Throwable $e)
			{
				return [null, stripos($e->getMessage(), 'timed out') !== false ? 'zaman aşımı' : 'bağlanamadı'];
			}
			$kod = $r->getStatusCode();
			$j = json_decode((string) $r->getBody(), true);
			$h = str_replace($a, '***', mb_substr(preg_replace('~\s+~', ' ', (string) ($j['error']['message'] ?? $j['errors'][0]['message'] ?? '')), 0, 160));
			if ($kod === 400 && isset($g['response_format']))
			{
				unset($g['response_format']);
				continue;
			}
			break;
		}
		if ($kod !== 200)
		{
			// Ortak havuzun anlık yoğunluğu günlük hakkın bitmesi değildir, kısa sürede açılır
			$yogun = $kod >= 500 || ($j['error']['metadata']['limit_source'] ?? '') === 'upstream_provider_shared_pool';
			return [null, $yogun ? "$kod yoğun" : "$kod $h"];
		}
		$t = (string) ($j['choices'][0]['message']['content'] ?? '');
		$t = preg_replace('~<think>.*?</think>~s', '', $t);
		$b = strpos($t, '{');
		$s = strrpos($t, '}');
		$v = $b !== false && $s > $b ? json_decode(substr($t, $b, $s - $b + 1), true) : null;
		$v = is_array($v) ? self::uydur($v, $sc) : null;
		return $v === null ? [null, 'yanıt şemaya uymadı (' . ($j['choices'][0]['finish_reason'] ?? '?') . ')'] : [$v, ''];
	}

	/** Gemini şemasını genel JSON şemasına çevirir */
	protected static function cevir(array $s): array
	{
		$y = ['type' => strtolower((string) ($s['type'] ?? 'string'))];
		foreach (['description', 'enum', 'required'] AS $k)
		{
			if (isset($s[$k]))
			{
				$y[$k] = $s[$k];
			}
		}
		if (isset($s['items']))
		{
			$y['items'] = self::cevir($s['items']);
		}
		foreach ($s['properties'] ?? [] AS $k => $p)
		{
			$y['properties'][$k] = self::cevir($p);
		}
		return $y;
	}

	/** Gelen değeri şemaya göre düzeltir; zorunlu alanı eksik nesne null olur, listedeki bozuk öğe atılır */
	protected static function uydur($v, array $s)
	{
		switch ($s['type'])
		{
			case 'object':
				if (!is_array($v))
				{
					return null;
				}
				$y = [];
				foreach ($s['properties'] ?? [] AS $k => $p)
				{
					$x = isset($v[$k]) ? self::uydur($v[$k], $p) : null;
					if ($x === null && in_array($k, $s['required'] ?? [], true))
					{
						// Boş bırakılan yazı ve liste sorun değildir, seçenekli alan ya da nesne ise sorundur
						if (isset($v[$k]) || isset($p['enum']) || !in_array($p['type'], ['string', 'array'], true))
						{
							return null;
						}
						$x = $p['type'] === 'array' ? [] : '';
					}
					if ($x !== null)
					{
						$y[$k] = $x;
					}
				}
				return $y;
			case 'array':
				return is_array($v) ? array_values(array_filter(array_map(fn($x) => self::uydur($x, $s['items'] ?? ['type' => 'string']), $v), fn($x) => $x !== null)) : null;
			case 'integer':
				return is_numeric($v) ? (int) $v : null;
			case 'number':
				return is_numeric($v) ? (float) $v : null;
			case 'boolean':
				return is_bool($v) ? $v : (in_array($v, [0, 1, '0', '1', 'true', 'false'], true) ? filter_var($v, FILTER_VALIDATE_BOOLEAN) : null);
		}
		return is_scalar($v) && (!isset($s['enum']) || in_array((string) $v, $s['enum'], true)) ? (string) $v : null;
	}
}
