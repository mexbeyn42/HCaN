<?php

namespace TekBilgin\Bot;

use GuzzleHttp\Promise\Utils;

/**
 * Botların ortak motorunun resmî kaynakları: Vikipedi, GitHub sürümleri ve hata kayıtları, Stack Exchange, endoflife.date.
 * Yapay zekâ kullanmaz, anahtar istemez. Dışarıya yalnız program/ürün adı ve birkaç arama sözcüğü gider.
 * Sonuç Hafiza'da saklanır; aynı şey bir hafta içinde yeniden aranmaz.
 */
class Resmi
{
	const SITE = ['android' => 'android.stackexchange.com', 'superuser' => 'superuser.com', 'askubuntu' => 'askubuntu.com', 'apple' => 'apple.stackexchange.com'];

	/** Sorun sözleri: İngilizce sitelerde aramak için */
	const EN = ['şarj' => 'charging', 'sarj' => 'charging', 'pil' => 'battery', 'batarya' => 'battery', 'ısın' => 'overheating', 'donma' => 'freeze', 'donuyor' => 'freeze', 'kapan' => 'shuts down', 'yavaş' => 'slow', 'güncelle' => 'update', 'guncelle' => 'update', 'bağlan' => 'connection', 'baglan' => 'connection',
		'kurulum' => 'install', 'yükle' => 'install', 'yukle' => 'install', 'indir' => 'download', 'ekran' => 'screen', 'ses' => 'sound', 'mikrofon' => 'microphone', 'kamera' => 'camera', 'bildirim' => 'notification', 'şifre' => 'password', 'sifre' => 'password', 'sürücü' => 'driver', 'surucu' => 'driver', 'format' => 'factory reset',
		'silin' => 'deleted', 'sil' => 'delete', 'yedek' => 'backup', 'şebeke' => 'no signal', 'sebeke' => 'no signal', 'wifi' => 'wifi', 'bluetooth' => 'bluetooth', 'root' => 'root', 'bootloop' => 'bootloop', 'bootloader' => 'bootloader', 'kilit' => 'unlock', 'virüs' => 'malware', 'hata' => 'error', 'açılmıyor' => 'not opening', 'çalışmıyor' => 'not working'];

	/** Program adı olmayan sözler: GitHub'da aranmaz */
	const MARKA = '~^(samsung|galaxy|xiaomi|redmi|poco|huawei|honor|oppo|vivo|realme|oneplus|apple|iphone|ipad|google|pixel|android|windows|linux|macos|ios|telefon|tablet|root|rom|recovery|bootloader|firmware|update|play|store|chrome|whatsapp|instagram|facebook|youtube|telegram|note|ultra|plus|pro|max|lite|watch|tarihte)$~i';

	/** @return array<string,string> hangi kaynağa ne sorulacağı; soracak bir şey yoksa boş */
	public static function plan(string $baslik, string $mesaj): array
	{
		$t = $baslik . "\n" . mb_substr($mesaj, 0, 600);
		$k = mb_strtolower(strtr($t, ['I' => 'ı', 'İ' => 'i']));
		$p = ['viki_tr' => '', 'viki_en' => '', 'github' => '', 'soru_en' => '', 'surum' => '', 'site' => preg_match('~ubuntu|linux~', $k) ? 'askubuntu' : (preg_match('~windows|bilgisayar|laptop|\bpc\b|excel|sürücü|surucu~u', $k) && !preg_match('~android|telefon|samsung|xiaomi|adb~', $k) ? 'superuser' : (preg_match('~iphone|ipad|\bios\b|macbook|macos~', $k) ? 'apple' : 'android'))];
		// Yalnız Latin harfli özel adlar: SamFirm, Magisk, KernelSU, TWRP
		preg_match_all('~(?<![\p{L}\p{N}@/.])[A-Z][A-Za-z]*[A-Za-z0-9+]{2,}(?![\p{L}])~u', $t, $m);
		$ad = array_values(array_unique(array_filter($m[0], fn($x) => !preg_match(self::MARKA, $x) && !in_array(mb_strtolower($x), Ara::BOS, true) && preg_match('~[a-z][A-Z]|^[A-Z]{3,6}$|^[A-Z][a-z]+$~', $x))));
		// Mesajda cümle başı sözcükler de büyük harfle başlar; oradan yalnız SamFirm, TWRP gibi yazılanlar alınır
		$ad = array_values(array_filter($ad, fn($x) => preg_match('~[a-z][A-Z]|^[A-Z]{3,6}$~', $x) || (strpos($baslik, $x) !== false && !preg_match('~^(Sorun|Hata|Yard|Guncel|Program|Uygulama|Telefon|Bilgisayar)~', $x))));
		// Adın içinde büyük harf varsa program adı olma olasılığı yüksektir, öne alınır
		usort($ad, fn($a, $b) => preg_match('~[a-z][A-Z]|^[A-Z]{3,6}$~', $b) <=> preg_match('~[a-z][A-Z]|^[A-Z]{3,6}$~', $a));
		$prog = (string) ($ad[0] ?? '');
		if ($prog !== '' && preg_match('~program|uygulama|araç|arac|tool|zip|apk|sürüm|surum|indir|kurulum|github|modül|modul|hata|root|recovery~u', $k))
		{
			$p['github'] = $prog;
		}
		$q = implode(' ', array_slice(explode(' ', Ara::sorgu($baslik, '')), 0, 4));
		$p['viki_tr'] = $prog !== '' ? $prog : $q;
		$p['viki_en'] = $prog;
		$en = [];
		foreach (self::EN AS $a => $b)
		{
			if (preg_match('~(?<!\p{L})' . $a . '~u', $k))
			{
				$en[$b] = 1;
			}
		}
		preg_match_all('~(?<![\p{L}\p{N}])(?:[A-Za-z]+\d+[A-Za-z]*|samsung|xiaomi|galaxy|iphone|pixel|windows|android)(?![\p{L}])~iu', $baslik, $u);
		if ($en)
		{
			$p['soru_en'] = implode(' ', array_slice(array_unique(array_merge($prog !== '' ? [$prog] : array_slice($u[0], 0, 2), array_keys($en))), 0, 4));
		}
		if ($p['github'] === '' && preg_match('~sürüm|surum|güncel|guncel|version|kaç çıktı|destek~u', $k))
		{
			foreach (['pixel' => 'pixel', 'samsung|galaxy' => 'samsung-mobile', 'iphone' => 'iphone', '\bios\b' => 'ios', 'windows' => 'windows', 'ubuntu' => 'ubuntu', 'macos' => 'macos', 'android' => 'android'] AS $a => $b)
			{
				if (preg_match("~$a~u", $k))
				{
					$p['surum'] = $b;
					break;
				}
			}
		}
		return $p['viki_tr'] . $p['github'] . $p['soru_en'] . $p['surum'] !== '' ? $p : [];
	}

	/** Vikipedi maddesinin adındaki sözcükler soruda da geçiyor mu; geçmiyorsa ilgisiz maddedir */
	public static function uyar(string $madde, string $metin): bool
	{
		$k = mb_strtolower($metin);
		$l = array_filter(preg_split('~[^\p{L}\p{N}]+~u', mb_strtolower(preg_replace('~\(.*?\)~u', '', $madde))), fn($x) => mb_strlen($x) > 1);
		foreach ($l AS $x)
		{
			if (!preg_match('~(?<![\p{L}\p{N}])' . preg_quote(mb_strlen($x) > 6 ? mb_substr($x, 0, 6) : $x, '~') . '~u', $k))
			{
				return false;
			}
		}
		return (bool) $l;
	}

	/** Vikipedi, GitHub, Stack Exchange ve endoflife.date: hangisine ne sorulacağını sözcüklerden kendisi çıkarır */
	public static function bul(string $baslik, string $mesaj, int $boy = 1500): array
	{
		$plan = self::plan($baslik, $mesaj);
		if (!$plan)
		{
			return [];
		}
		$al = function (string $a) use ($plan): string
		{
			$s = trim(preg_replace('~[^\p{L}\p{N} .+\-/]+~u', ' ', (string) ($plan[$a] ?? '')));
			return mb_strlen($s) > 1 ? mb_substr($s, 0, 80) : '';
		};
		$is = [];
		foreach (['tr' => $al('viki_tr'), 'en' => $al('viki_en')] AS $d => $s)
		{
			if ($s !== '')
			{
				$is["viki_$d"] = "https://$d.wikipedia.org/w/api.php?" . http_build_query(['action' => 'query', 'format' => 'json', 'generator' => 'search', 'gsrsearch' => $s, 'gsrlimit' => 1, 'prop' => 'extracts|info', 'inprop' => 'url', 'explaintext' => 1, 'exchars' => 1200 * 3]);
			}
		}
		if ($s = $al('github'))
		{
			$is['github'] = 'https://api.github.com/search/repositories?' . http_build_query(['q' => $s . ' in:name', 'per_page' => 15]);
		}
		$site = isset(self::SITE[$plan['site'] ?? '']) ? $plan['site'] : 'android';
		if ($s = $al('soru_en'))
		{
			$is['soru'] = 'https://api.stackexchange.com/2.3/search/advanced?' . http_build_query(['order' => 'desc', 'sort' => 'relevance', 'q' => $s, 'site' => $site, 'answers' => 1, 'pagesize' => 2]);
		}
		if (preg_match('~^[a-z0-9-]{2,30}$~', (string) ($plan['surum'] ?? '')))
		{
			$is['surum'] = 'https://endoflife.date/api/' . $plan['surum'] . '.json';
		}
		$r = self::cek($is);

		// İkinci adım: deponun son sürümleri, bulunan soruların cevapları
		$is = [];
		// Arama her zaman bir şey döndürür: adı aynı olan ya da adın ardından yalnız bir ek taşıyan en çok yıldızlı depo alınır
		$duz = fn(string $t) => preg_replace('~[^a-z0-9]~', '', strtolower($t));
		$depo = null;
		foreach ($r['github']['items'] ?? [] AS $x)
		{
			$tam = $duz($x['name']) === $duz($plan['github']);
			if (($tam || preg_match('~^' . preg_quote($plan['github'], '~') . '[_-](reborn|next|app|android|manager|tool)$~i', $x['name'])) && ($x['stargazers_count'] ?? 0) >= 50 && empty($x['archived'])
				&& (!$depo || $x['stargazers_count'] > $depo['stargazers_count']))
			{
				$depo = $x;
			}
		}
		if ($depo && ($depo['stargazers_count'] ?? 0) >= 50)
		{
			$is['github'] = 'https://api.github.com/repos/' . $depo['full_name'] . '/releases?per_page=4';
		}
		if ($depo && $al('soru_en'))
		{
			$is['hata'] = 'https://api.github.com/search/issues?' . http_build_query(['q' => 'repo:' . $depo['full_name'] . ' is:issue ' . $al('soru_en'), 'per_page' => 3]);
		}
		// Model numarası soruda da geçmeli; numara yoksa aranan sözlerin en az ikisi başlıkta olmalı
		preg_match_all('~[a-z]+ ?\d+[a-z]*~', strtolower($baslik), $no);
		$soru = array_column(array_filter($r['soru']['items'] ?? [], function ($x) use ($no, $plan)
		{
			$b = preg_split('~[^a-z0-9]+~', strtolower(html_entity_decode($x['title'], ENT_QUOTES)));
			$s = explode(' ', strtolower($plan['soru_en']));
			return count(array_intersect($b, $s)) >= 2 && (!$no[0] || array_filter($no[0], fn($m) => strpos(' ' . implode(' ', $b) . ' ', ' ' . $m . ' ') !== false));
		}), null, 'question_id');
		if ($soru)
		{
			$is['soru'] = 'https://api.stackexchange.com/2.3/questions/' . implode(';', array_keys($soru)) . '/answers?' . http_build_query(['order' => 'desc', 'sort' => 'votes', 'site' => $site, 'pagesize' => 3, 'filter' => 'withbody']);
		}
		$r2 = self::cek($is);

		$l = [];
		if ($depo && !empty($r2['github'][0]['tag_name']))
		{
			$m = "Depo: {$depo['full_name']}. " . ($depo['description'] ?? '') . "\nSürümler (en yeni üstte):";
			foreach ($r2['github'] AS $n => $x)
			{
				$m .= "\n- {$x['tag_name']}, " . substr((string) $x['published_at'], 0, 10) . (empty($x['prerelease']) ? '' : ', ön sürüm') . ($n < 2 ? ': ' . self::kirp((string) ($x['body'] ?? ''), 900) : '');
			}
			$l[] = ['ad' => 'GitHub: ' . $depo['full_name'], 'adres' => $depo['html_url'] . '/releases', 'metin' => $m];
		}
		foreach (array_slice($r2['hata']['items'] ?? [], 0, 2) AS $x)
		{
			$l[] = ['ad' => 'GitHub hata kaydı: ' . $x['title'], 'adres' => $x['html_url'], 'metin' => substr((string) $x['created_at'], 0, 10) . ', ' . ($x['state'] === 'closed' ? 'kapandı' : 'açık') . ': ' . self::kirp((string) ($x['body'] ?? ''), 900)];
		}
		if (!empty($r['surum'][0]['cycle']))
		{
			$m = '';
			foreach (array_slice($r['surum'], 0, 5) AS $x)
			{
				$m .= "\n- {$x['cycle']}" . (!empty($x['codename']) && is_string($x['codename']) ? " ({$x['codename']})" : '') . ', çıkış ' . ($x['releaseDate'] ?? '?') . (!empty($x['latest']) ? ", son sürüm {$x['latest']}" : '') . (is_string($x['eol'] ?? null) ? ", destek sonu {$x['eol']}" : '');
			}
			$l[] = ['ad' => 'endoflife.date: ' . $plan['surum'], 'adres' => 'https://endoflife.date/' . $plan['surum'], 'metin' => 'Sürümler (en yeni üstte):' . $m];
		}
		foreach (['viki_tr' => 'Vikipedi', 'viki_en' => 'Wikipedia (İngilizce)'] AS $a => $ad)
		{
			foreach ($r[$a]['query']['pages'] ?? [] AS $x)
			{
				if (trim($x['extract'] ?? '') !== '' && self::uyar($x['title'], $baslik . ' ' . $mesaj))
				{
					$l[] = ['ad' => "$ad: {$x['title']}", 'adres' => $x['fullurl'], 'metin' => self::kirp($x['extract'], $boy)];
				}
			}
		}
		$say = 0;
		foreach ($r2['soru']['items'] ?? [] AS $x)
		{
			$s = $soru[$x['question_id']] ?? null;
			if ($s && ($x['score'] ?? 0) >= 0 && $say++ < 3)
			{
				$bas = html_entity_decode($s['title'], ENT_QUOTES);
				$l[] = ['ad' => self::SITE[$site] . ': ' . $bas, 'adres' => $s['link'], 'metin' => 'Cevap (' . date('Y', $x['creation_date']) . ', puan ' . $x['score'] . (empty($x['is_accepted']) ? '' : ', kabul edilmiş') . '): ' . self::kirp(html_entity_decode(strip_tags($x['body']), ENT_QUOTES), 1500)];
			}
		}
		return $l;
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
