<?php

namespace TekBilgin\Bot;

class Gemini
{
	/** Kaçıncı deneme: her denemede sıradaki modelden başlanır, takılan model işi kilitlemez */
	public static int $deneme = 0;

	/** Bir modelin yanıtı için en çok beklenecek saniye; kısa iş yapan çağıran düşürür */
	public static $sure = 110;

	/** Uzun yazıda 'medium', gerisinde 'low' */
	public static string $dusun = 'low';

	/** Konu yazarken açılır: hafif modeller uzun yazıda boş söz ve yanlış bilgi üretiyor, o işe karışmaz */
	public static bool $guclu = false;

	/** Kısa ön kontrollerde açılır (1: hafif modeller, 2: onlar yanıt vermezse gemma ve Groq); konu yazan modellerin hakkına dokunulmaz */
	public static int $hafif = 0;

	/** Çağıran eklentinin kendi anahtarı; boşsa Konu Botu'nun anahtarı kullanılır */
	public static string $anahtar = '';

	/** O an kullanılan anahtar */
	protected static string $sec = '';

	/** Virgülle ayrılmış anahtarlar; her anahtarın (Google projesinin) günlük hakkı ayrıdır */
	public static function anahtarlar(): array
	{
		return preg_split('~[\s,;]+~', self::$anahtar !== '' ? self::$anahtar : (string) (\XF::options()->tbKbAnahtar ?? ''), -1, PREG_SPLIT_NO_EMPTY);
	}

	/** Seçilen modellerin ardından denenenler. Google her modele ayrı ücretsiz günlük hak verir; biri dolunca sıradaki sürer. */
	protected const EK = ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-2.5-flash', 'gemma-4-31b-it', 'gemini-3.1-flash-lite'];

	/** @return array{0:?array,1:string} çözülmüş JSON ve hata yazısı */
	public static function yazi(string $talimat, string $istek, array $sema, array $ek = [], string $model = ''): array
	{
		$hata = [];
		$bas = microtime(true);
		$is = [];
		$anahtar = self::anahtarlar() ?: [''];
		foreach (self::sira(self::modeller($model), !$ek) AS $m)
		{
			// Bir modelin hakkı ilk anahtarda dolduysa aynı model sıradaki anahtarla denenir
			foreach (Yedek::mi($m) ? [''] : $anahtar AS $a)
			{
				$is[] = [$m, $a];
			}
		}
		foreach ($is AS [$m, $a])
		{
			self::$sec = $a;
			$bekle = self::kota($m);
			if ($bekle > time())
			{
				$hata[] = "$m: " . 'dinleniyor';
				continue;
			}
			if (Yedek::mi($m))
			{
				[$v, $h] = Yedek::yazi($m, $talimat, $istek, $sema, self::$sure);
				if ($v !== null)
				{
					$v['_model'] = substr($m, strpos($m, ':') + 1);
					return [$v, ''];
				}
				$hata[] = "$m: $h";
				if (strpos($h, '429') === 0 || strpos($h, '402') === 0)
				{
					self::kota($m, preg_match('~per.?day|daily~i', $h) ? time() + 3 * 3600 : time() + (strpos($h, 'yoğun') !== false ? 150 : 900));
				}
				if ($h === 'zaman aşımı')
				{
					self::kota($m, time() + 1200);
				}
				if (microtime(true) - $bas > 60)
				{
					break;
				}
				continue;
			}
			$g = [
				'systemInstruction' => ['parts' => [['text' => $talimat]]],
				'contents' => [['role' => 'user', 'parts' => array_merge($ek, [['text' => $istek]])]],
				'generationConfig' => ['responseMimeType' => 'application/json', 'responseSchema' => $sema, 'maxOutputTokens' => 48000, 'thinkingConfig' => ['thinkingLevel' => self::$dusun]],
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
			$hata[] = "$m: $kod $h";
			if ($kod === 429)
			{
				self::kota($m, stripos(json_encode($j), 'PerDay') !== false ? self::gunSonu() : time() + 90);
			}
			else if (in_array($kod, [401, 402, 403, 404, 503], true))
			{
				// Geçersiz, kapalı ya da ücret isteyen anahtar bir saat dinlenir, öteki anahtarlarla sürülür
				self::kota($m, time() + ($kod === 404 ? 86400 : ($kod === 503 ? 300 : 3600)));
			}
			else if ($h === 'zaman aşımı' && self::$sure >= 60)
			{
				// Yoğun model bütün süreyi yer; bir süre atlanır ki sıradaki servise vakit kalsın
				self::kota($m, time() + 1200);
			}
			if (microtime(true) - $bas > 60)
			{
				break;
			}
		}
		return [null, mb_substr(implode(' · ', $hata) ?: 'Model yok', 0, 420)];
	}

	/** @return ?string resim dosyasının içeriği; kota yoksa null */
	public static function resim(string $istek): ?string
	{
		$m = trim((string) (\XF::options()->tbKbResimModel ?? ''));
		if ($m === '')
		{
			return null;
		}
		self::$sec = self::anahtarlar()[0] ?? '';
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

	/** Güçlü Gemini modelleri, sonra öbür ücretsiz servisler, en sonda hafif (lite) modeller. Resimli istek yalnız Gemini'ye gider. */
	protected static function sira(array $l, bool $yedek): array
	{
		if (self::$hafif === 2)
		{
			return array_merge(array_values(array_filter($l, fn($m) => strpos($m, 'gemma') === 0)), array_values(array_filter(Yedek::modeller(), fn($m) => strpos($m, 'groq:') === 0)));
		}
		if (self::$hafif)
		{
			return array_values(array_filter($l, fn($m) => strpos($m, 'lite') !== false));
		}
		$y = $yedek ? Yedek::modeller() : [];
		if (self::$guclu)
		{
			$l = array_filter($l, fn($m) => strpos($m, 'lite') === false && strpos($m, 'gemma') !== 0);
			$y = array_values(array_filter($y, fn($m) => preg_match('~^(openrouter|zai):~', $m)));
		}
		if (!$y || !$l)
		{
			return array_merge($l, $y);
		}
		$n = self::$deneme % count($y);
		$hafif = array_filter($l, fn($m) => strpos($m, 'lite') !== false);
		// Hafif model isteyen kısa işler (denetim, arama sözcüğü) yine onunla başlar, güçlülerin hakkını yemez
		return $hafif && strpos($l[0], 'lite') !== false && !self::$deneme ? array_merge($l, $y) : array_merge(array_diff($l, $hafif), array_slice($y, $n), array_slice($y, 0, $n), $hafif);
	}

	/** Kotası dolan modele bir süre hiç sorulmaz; hak ve zaman boşa gitmez */
	protected static function kota(string $m, int $son = 0): int
	{
		$c = \XF::app()->simpleCache();
		$k = 'k' . md5($m . (Yedek::mi($m) ? '' : self::$sec));
		if ($son)
		{
			$c->setValue('TekBilgin/Bot', $k, $son);
			return $son;
		}
		return (int) $c->getValue('TekBilgin/Bot', $k);
	}

	protected static function modeller(string $model = ''): array
	{
		$l = array_values(array_filter(array_map('trim', preg_split('~[\s,]+~', trim($model) !== '' ? $model : (string) (\XF::options()->tbKbModel ?? '')))));
		$n = $l ? self::$deneme % count($l) : 0;
		return $l ? array_merge(array_slice($l, $n), array_slice($l, 0, $n), array_values(array_diff(self::EK, $l))) : [];
	}

	/** Google günlük hakları Pasifik saatiyle gece yarısı yeniler; en çok üç saatte bir yine de yoklanır */
	protected static function gunSonu(): int
	{
		return min(time() + 3 * 3600, (new \DateTime('tomorrow', new \DateTimeZone('America/Los_Angeles')))->getTimestamp() + 60);
	}

	protected static function cagir(string $model, array $g, int $sure): array
	{
		$a = self::$sec;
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
