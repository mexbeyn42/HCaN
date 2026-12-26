<?php

namespace TekBilgin\Bot;

/**
 * GitHub'ı kaynak olarak okur: konu etiketlerinden açık kaynak lisanslı, canlı projeleri bulur,
 * belgesini ve son sürüm bilgisini alır. Resmî arayüz kullanılır; anahtarsız sınır saatte 60 istektir.
 */
class Git
{
	/** Seçim ekranındaki konular: ad, arama sözü */
	public const KONU = [
		1 => ['Android root', 'topic:android-root'],
		2 => ['Magisk modülleri', 'topic:magisk-module'],
		3 => ['KernelSU', 'topic:kernelsu'],
		4 => ['LSPosed / Xposed modülleri', 'topic:lsposed'],
		5 => ['Özel ROM', 'topic:custom-rom android'],
		6 => ['Samsung ROM', 'samsung rom in:name,description'],
		7 => ['Samsung araçları', 'topic:samsung topic:android'],
		8 => ['Samsung One UI', 'topic:one-ui'],
		9 => ['TWRP / kurtarma', 'topic:twrp'],
		10 => ['Android çekirdekleri (kernel)', 'topic:android-kernel'],
		11 => ['LineageOS', 'topic:lineageos'],
		12 => ['ADB araçları', 'topic:adb'],
		13 => ['Shizuku uygulamaları (rootsuz)', 'topic:shizuku'],
		14 => ['Xiaomi / HyperOS', 'topic:xiaomi topic:android'],
		15 => ['Android uygulamaları', 'topic:android-app'],
	];

	/** Oku::YASAK'a ek: kopya uygulama, denetim atlatma, açıkla ele geçirme, derleme listesi ve vekil sunucu projeleri */
	protected const YASAK = '~\b(awesome|curated|region|revanced|morphe|youtube|spotify|netflix|premium|unlocked|integrity|attestation|tricky|cve|exploit\w*|bypass\w*|hid(?:e|ing)|susfs|cheat\w*|aimbot|proxy|vpn|v2ray|clash|sing-box|location|gps|whatsapp|snapchat|instagram|tiktok|camera port|port(?:ed)? (?:for|to)|emulator|sdk|library|framework for|boilerplate|template|sample|react|flutter plugin|dictionary|skill)\b~i';

	public static function mi(string $adres): bool
	{
		return (bool) preg_match('~^https?://(?:www\.)?github\.com(?:[/?#]|$)~i', $adres);
	}

	/** @return ?string sahip/depo */
	public static function depo(string $adres): ?string
	{
		return preg_match('~^https?://(?:www\.)?github\.com/([\w-]+)/([\w.-]+)~i', $adres, $m) && !in_array(strtolower($m[1]), ['topics', 'search', 'orgs', 'sponsors', 'marketplace', 'features', 'collections', 'trending', 'settings'], true)
			? $m[1] . '/' . preg_replace('~\.git$~', '', $m[2]) : null;
	}

	/** @param int[] $kat KONU numaraları; her saat sıradakinden başlanır */
	public static function liste(string $adres, int $sayfa, array $kat): array
	{
		if ($d = self::depo($adres))
		{
			$r = $sayfa > 1 ? null : json_decode((string) Oku::al('https://api.github.com/repos/' . $d), true);
			return !empty($r['html_url']) ? [self::satir($r)] : [];
		}
		if (preg_match('~github\.com/topics/([\w-]+)~i', $adres, $m))
		{
			$ara = 'topic:' . $m[1];
			if ($s = trim(urldecode((string) parse_url($adres, PHP_URL_FRAGMENT))))
			{
				$ara = $s . ' ' . $ara;
			}
		}
		else
		{
			$kat = array_values(array_intersect($kat, array_keys(self::KONU))) ?: [1, 2, 3, 5, 6, 7, 9, 12];
			if ($sayfa > count($kat))
			{
				return [];
			}
			$ara = self::KONU[$kat[(intdiv(\XF::$time, 3600) + $sayfa - 1) % count($kat)]][1];
		}
		$ara .= ' stars:>=40 archived:false fork:false pushed:>' . gmdate('Y-m-d', \XF::$time - 270 * 86400);
		$j = json_decode((string) Oku::al('https://api.github.com/search/repositories?sort=stars&order=desc&per_page=60&q=' . rawurlencode($ara)), true);
		$l = [];
		foreach ($j['items'] ?? [] AS $r)
		{
			$t = strtr($r['full_name'], '_/', '  ') . ' ' . ($r['description'] ?? '') . ' ' . implode(' ', $r['topics'] ?? []);
			if (self::lisans($r) !== '' && trim((string) ($r['description'] ?? '')) !== '' && !preg_match(self::YASAK, $t) && !preg_match(Oku::YASAK, $t))
			{
				$l[] = self::satir($r);
			}
		}
		return $l;
	}

	protected static function lisans(array $r): string
	{
		$s = (string) ($r['license']['spdx_id'] ?? '');
		return $s === 'NOASSERTION' ? '' : $s;
	}

	protected static function satir(array $r): array
	{
		return ['adres' => $r['html_url'], 'baslik' => Oku::duz($r['name'] . (empty($r['description']) ? '' : ': ' . $r['description'])), 'wp' => 0];
	}

	/** Projenin tanıtım belgesi ile son sürümü tek metin olur */
	public static function yazi(string $depo): ?array
	{
		$k = 'https://api.github.com/repos/' . $depo;
		$r = json_decode((string) Oku::al($k), true);
		$b = empty($r['html_url']) ? null : Oku::al($k . '/readme', 3000000, 'application/vnd.github.html');
		if (!$b)
		{
			return null;
		}
		$s = json_decode((string) Oku::al($k . '/releases/latest'), true);
		$e = fn($x) => htmlspecialchars((string) $x, ENT_QUOTES, 'UTF-8');
		$h = '<p>Proje: <a href="' . $e($r['html_url']) . '">' . $e($r['name']) . '</a></p><p>Kısa açıklama: ' . $e($r['description'] ?? '') . '</p><p>Lisans: ' . $e(self::lisans($r) ?: 'belirtilmemiş') . '</p>';
		if (!empty($s['tag_name']))
		{
			$h .= '<p>Son sürüm: <a href="' . $e($r['html_url'] . '/releases') . '">' . $e($s['tag_name']) . '</a>, ' . $e(substr((string) $s['published_at'], 0, 10)) . '</p><p>Sürümdeki dosyalar: ' . $e(implode(', ', array_slice(array_column($s['assets'] ?? [], 'name'), 0, 12))) . '</p><p>Sürüm notu: ' . $e(mb_substr((string) ($s['body'] ?? ''), 0, 2500)) . '</p>';
		}
		// Rozet resimleri bağlantı numaralarını doldurmasın
		$b = preg_replace('~<a\b[^>]*>\s*(?:<(?:img|picture|source)\b[^>]*>\s*|</picture>\s*)+</a>~i', '', $b) ?? $b;
		return Oku::coz($h . $b, '') + ['tur' => 'github'];
	}
}
