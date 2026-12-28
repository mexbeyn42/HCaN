<?php

namespace TekBilgin\Asistan;

use GuzzleHttp\Promise\Utils;
use TekBilgin\Bot\Hafiza;

/**
 * Cevaptan önce internette araştırma. Konu Botu ile ortak motor: hafıza (Bot\Hafiza), arama (Bot\Ara), resmî kaynaklar (Bot\Resmi). Yapay zekâ kullanmaz.
 * Hepsi herkese açık resmî arayüzlerdir, anahtar istemez. Dışarıya yalnız kısa arama sözcükleri gider,
 * üyenin yazısı ve adı gitmez. Bir kaynak açılmazsa onsuz devam edilir.
 */
class Arastir
{
	/** @return array<int, array{ad:string,adres:string,metin:string}> */
	public static function bul(string $baslik, string $mesaj, int $konu = 0): array
	{
		// Selam ve teşekkür için aranmaz
		if (mb_strlen($mesaj) < 60 && !Sira::soruMu($mesaj) && !Sira::soruMu($baslik))
		{
			return [];
		}
		Hafiza::$enBenzer = Gelisim::guc('benzer');
		$net = Hafiza::ara($baslik, $mesaj, 'asistan', $konu, Gelisim::guc('kaynak'));
		$depo = [];
		foreach ($net AS $x)
		{
			if (preg_match('~^https://github\.com/([\w.-]+/[\w.-]+)~', $x['adres'], $m))
			{
				$depo = self::surumler($m[1]);
				break;
			}
		}
		return array_merge($depo, $net);
	}

	protected static function surumler(string $depo): array
	{
		$m = '';
		foreach (self::cek(['s' => "https://api.github.com/repos/$depo/releases?per_page=4"])['s'] AS $n => $x)
		{
			$m .= !empty($x['tag_name']) ? "\n- {$x['tag_name']}, " . substr((string) $x['published_at'], 0, 10) . (empty($x['prerelease']) ? '' : ', ön sürüm') . ($n < 2 ? ': ' . self::kirp((string) ($x['body'] ?? ''), 900) : '') : '';
		}
		return $m !== '' ? [['ad' => "GitHub: $depo", 'adres' => "https://github.com/$depo/releases", 'metin' => "Sürümler (en yeni üstte):$m"]] : [];
	}

	/** Adresleri aynı anda çeker; açılmayan atlanır */
	protected static function cek(array $is): array
	{
		$c = \XF::app()->http()->client();
		$l = [];
		foreach ($is AS $k => $u)
		{
			$l[$k] = $c->getAsync($u, ['timeout' => 8, 'connect_timeout' => 4, 'headers' => ['User-Agent' => 'forum-assistant/1.0', 'Accept' => 'application/json']]);
		}
		$s = [];
		foreach ($l ? Utils::settle($l)->wait() : [] AS $k => $x)
		{
			$j = $x['state'] === 'fulfilled' ? json_decode((string) $x['value']->getBody(), true) : null;
			$s[$k] = is_array($j) ? $j : [];
		}
		return $s;
	}

	protected static function kirp(string $m, int $boy): string
	{
		return mb_substr(trim(preg_replace(['~https?://\S+~', '~[ \t]+~', '~\n{2,}~'], ['', ' ', "\n"], $m)), 0, $boy);
	}
}
