<?php

namespace TekBilgin\Bot;

use XF\Util\File;

/** Yalnız GitHub'da özgür lisansla yayınlanan araçların resmî son sürümünü indirir. */
class Dosya
{
	/**
	 * @param bool $proje konunun kendisi bu projeyse: cihaza göre ayrılmış ya da sınırı aşan dosyada
	 *   yanlışını seçmek yerine yalnız indirme sayfası verilir (yol boş döner)
	 * @return ?array{yol:string,ad:string,depo:string,surum:string,lisans:string,adres:string} */
	public static function al(string $adres, bool $proje = false): ?array
	{
		if (!preg_match('~^https?://(?:www\.)?github\.com/([\w.-]+)/([\w.-]+)~i', $adres, $m))
		{
			return null;
		}
		$depo = $m[1] . '/' . preg_replace('~\.git$~', '', $m[2]);
		$j = fn($y) => json_decode((string) (\XF::app()->http()->reader()->getUntrusted("https://api.github.com/repos/$depo$y", ['time' => 15, 'bytes' => 3000000], null, ['headers' => ['User-Agent' => 'TekBilginBot', 'Accept' => 'application/vnd.github+json']])?->getBody() ?? ''), true);
		$d = $j('');
		$lisans = $d['license']['spdx_id'] ?? '';
		if (!$lisans || $lisans === 'NOASSERTION' || !empty($d['archived']))
		{
			return null;
		}
		$s = $j('/releases/latest');
		$sinir = max(1, (int) (\XF::options()->tbKbDosyaBoy ?? 60)) * 1048576;
		$sec = null;
		$esit = 0;
		foreach ($s['assets'] ?? [] AS $a)
		{
			$ad = (string) $a['name'];
			if (!preg_match('~\.(apk|zip|7z)$~i', $ad) || preg_match('~debug|source|symbols|stub|mapping|sha\d|proguard~i', $ad) || (!$proje && $a['size'] > $sinir))
			{
				continue;
			}
			$puan = (preg_match('~\.apk$~i', $ad) ? 4 : 0) + (preg_match('~universal|release|win|x64~i', $ad) ? 2 : 0);
			$esit = !$sec || $puan > $sec[0] ? 1 : $esit + (int) ($puan === $sec[0]);
			if (!$sec || $puan > $sec[0])
			{
				$sec = [$puan, $a];
			}
		}
		if ($proje && !empty($s['assets']) && ($esit !== 1 || $sec[1]['size'] > $sinir))
		{
			return ['yol' => '', 'ad' => (string) $d['name'], 'depo' => $depo, 'surum' => (string) $s['tag_name'], 'lisans' => $lisans, 'adres' => $d['html_url'] . '/releases', 'boyut' => ''];
		}
		if (!$sec)
		{
			return null;
		}
		$yol = File::getTempFile();
		$r = \XF::app()->http()->reader()->getUntrusted($sec[1]['browser_download_url'], ['time' => 90, 'bytes' => $sinir], $yol, ['headers' => ['User-Agent' => 'TekBilginBot']]);
		if (!$r || $r->getStatusCode() !== 200 || filesize($yol) !== (int) $sec[1]['size'] || (!empty($sec[1]['digest']) && $sec[1]['digest'] !== 'sha256:' . hash_file('sha256', $yol)))
		{
			return null;
		}
		return ['yol' => $yol, 'ad' => $sec[1]['name'], 'depo' => $depo, 'surum' => (string) $s['tag_name'], 'lisans' => $lisans, 'adres' => $d['html_url'] . '/releases', 'boyut' => number_format(filesize($yol) / 1048576, 1, ',', '.') . ' MB'];
	}

	/** İndirme bağlantısı: düz yazıda kaybolmasın diye açılır kutuda, kalın */
	public static function kutu(string $ad, string $adres, string $ek = ''): string
	{
		$ad = strtr($ad, ['[' => '(', ']' => ')', '"' => '', "'" => '’']);
		return "[SPOILER=\"İndirme bağlantısı: $ad\"][B][URL='" . str_replace(["'", '[', ']', ' '], ['%27', '%5B', '%5D', '%20'], $adres) . "']{$ad} indir[/URL][/B]" . ($ek !== '' ? "\n$ek" : '') . '[/SPOILER]';
	}
}
