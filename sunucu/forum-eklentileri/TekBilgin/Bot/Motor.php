<?php

namespace TekBilgin\Bot;

use GuzzleHttp\Promise\Utils;

/**
 * Botun kendi konu bulucusu; yapay zekâ kullanmaz. Google'ın arama önerilerinden insanların ne aradığına bakar,
 * forumda olmayan ilk soruyu seçer. Bilgisini Ara (internet) ve Vikipedi'den derler, sonucu Hafiza'da saklar.
 */
class Motor
{
	const ADRES = 'https://www.google.com/';

	const SOZ = ['samsung telefon nasıl', 'samsung neden', 'one ui nasıl', 'xiaomi telefon nasıl', 'hyperos sorunu', 'redmi neden', 'android telefon nasıl', 'android sorunu', 'telefon neden', 'whatsapp nasıl', 'whatsapp neden', 'instagram sorunu', 'telegram nasıl', 'youtube neden', 'windows 11 nasıl', 'windows 11 sorunu', 'windows 10 neden', 'bilgisayar neden', 'laptop nasıl', 'iphone nasıl', 'iphone neden', 'google play sorunu', 'chrome nasıl', 'gmail nasıl', 'modem nasıl', 'wifi sorunu', 'bluetooth sorunu', 'akıllı saat nasıl', 'tablet neden', 'excel nasıl', 'adb nasıl', 'magisk nasıl', 'twrp nasıl', 'oyun kasma sorunu'];

	/** Kilit ve hesap kırma, korsan, satış, haber ve kişi takibi aramalarından konu çıkmaz */
	protected const YASAK = '~\b(frp|imei|mdm|icloud|hack\w*|crack\w*|warez|apk|mod|hile\w*|key|lisans\w*|etkinleştir\w*|aktivasyon|premium|ücretsiz|bedava|fiyat\w*|kaç (?:tl|para|lira)|satılık|satın|taksit\w*|son dakika|bugün|dün|ne zaman|takipçi\w*|bahis|casino|gizlice|dinle\w*|takip ed\w*|çalın\w*|şifre\w* kır\w*|kilid\w* (?:kır\w*|aç\w*)|kilit aç\w*|başkas\w*|karşı taraf\w*|sevgili\w*|yasak\w*|boykot\w*|israil\w*|savaş\w*|kimin|hangi ülke\w*|hisse\w*|borsa\w*|çöktü|18|ifşa\w*|porno\w*|indir(?!me mod)\w*)\b~iu';

	protected const SORU = '~nas[ıi]l|neden|niye|sorun|hata|nedir|çöz|ayar~iu';

	public static function mi(string $adres): bool
	{
		return (bool) preg_match('~^https?://(?:www\.)?google\.com(?:\.tr)?(?:[/?]|$)~i', $adres);
	}

	/** Verilen listeden sırayla: "terim" kaynağında satır "TWRP", "karsi" kaynağında "AMOLED | IPS LCD" biçimindedir. Forumda olan başlık atlanır. */
	protected static function listeden(array $k, string $tur): array
	{
		$l = array_values(array_filter(array_map('trim', explode("\n", $k['altlink']))));
		$aday = [];
		foreach ($l AS $s)
		{
			$c = array_map('trim', explode('|', $s));
			if ($tur === 'karsi' && count($c) !== 2)
			{
				continue;
			}
			$b = $tur === 'karsi' ? "$c[0] ve $c[1] Arasındaki Farklar" : "$s Nedir? Ne İşe Yarar?";
			$aday[self::ADRES . 'search?q=' . rawurlencode($b) . '#' . $tur] = $b;
		}
		$oz = array_map('md5', array_combine(array_keys($aday), array_keys($aday)));
		$aday = array_slice(array_diff_key($aday, array_intersect($oz, Islem::gorulen(array_values($oz)))), 0, 8, true);
		if (!$aday)
		{
			return [null, 'Listedeki bütün başlıklar işlendi', 0];
		}
		$ayni = Islem::forumda($aday);
		Islem::gor(array_values(array_intersect_key($oz, $ayni)));
		if (Islem::$bakilamadi)
		{
			return [null, 'Forumla karşılaştırılamadı, birazdan yeniden bakılacak', 0];
		}
		foreach (array_diff_key($aday, $ayni) AS $a => $b)
		{
			return [['adres' => $a, 'baslik' => $b, 'wp' => 0], 'Çalışıyor', 0];
		}
		return [null, 'Sıradaki başlıklar forumda zaten var', 0];
	}

	/** Başlıkları elle verilen listeden alan kaynak mı */
	public static function liste(string $adres): bool
	{
		return self::mi($adres) && preg_match('~[?&](terim|karsi)\b~', $adres);
	}

	/** Listeden gelen konunun ön eki: 6 Nedir?, 13 Farklar; listeden değilse 0 */
	public static function listeOnek(string $adres): int
	{
		return self::mi($adres) && preg_match('~#(terim|karsi)$~', $adres, $m) ? ($m[1] === 'terim' ? 6 : 13) : 0;
	}

	/** @return array{0:?array,1:string,2:int} seçilen konu, durum yazısı, sıradaki sözün yeri */
	public static function sec(array $k): array
	{
		if (self::liste($k['adres']) && preg_match('~[?&](terim|karsi)\b~', $k['adres'], $m))
		{
			return self::listeden($k, $m[1]);
		}
		$db = \XF::db();
		$soz = $k['altlink'] === '' ? self::SOZ : explode("\n", $k['altlink']);
		$sira = (int) $k['alt_sira'];
		$l = [];
		for ($n = 0; $n < 4; $n++)
		{
			$l[] = $soz[($sira + $n) % count($soz)];
		}
		// Her üçüncü seçimde önce okurun en çok ilgi gösterdiği söze bakılır
		if ($sira % 3 === 2 && ($iyi = self::enIyi((int) $k['kaynak_id'], $soz)))
		{
			array_unshift($l, $iyi);
		}
		$gelen = false;
		foreach (array_unique($l) AS $s)
		{
			$o = self::oneri($s);
			$gelen = $gelen || $o;
			$o = array_values(array_filter($o, fn($q) => mb_strlen($q) >= mb_strlen($s) + 4 && mb_strlen($q) <= 80 && preg_match(self::SORU, $q) && !preg_match(self::YASAK, $q) && !preg_match(Oku::YASAK, $q)));
			$adres = array_map(fn($q) => self::ADRES . 'search?q=' . rawurlencode($q), $o);
			$oz = array_map('md5', $adres);
			$var = Islem::gorulen($oz);
			$aday = array_slice(array_diff_key($o, array_intersect($oz, $var)), 0, 10, true);
			$ayni = $aday ? Islem::forumda($aday) : [];
			Islem::gor(array_values(array_intersect_key($oz, $ayni)));
			if (Islem::$bakilamadi)
			{
				return [null, 'Forumla karşılaştırılamadı, birazdan yeniden bakılacak', $sira];
			}
			foreach (array_diff_key($aday, $ayni) AS $n => $q)
			{
				return [['adres' => $adres[$n], 'baslik' => mb_strtoupper(mb_substr($q, 0, 1)) . mb_substr($q, 1), 'wp' => 0], 'Çalışıyor', $sira + 1];
			}
		}
		return [null, $gelen ? 'Bu sözlerde yeni konu bulunamadı' : 'Okunamıyor: Google önerileri açılmadı', $sira + 4];
	}

	/** Son 60 günde, gün başına en çok okunan konunun çıktığı söz */
	protected static function enIyi(int $kaynak, array $soz): string
	{
		foreach (\XF::db()->fetchAllColumn("SELECT i.kaynak_baslik FROM xf_tb_bot_is i INNER JOIN xf_thread t ON t.thread_id = i.thread_id WHERE i.kaynak_id = ? AND t.discussion_state = 'visible' AND t.post_date BETWEEN ? AND ? ORDER BY t.view_count / (? - t.post_date) DESC LIMIT 5", [$kaynak, \XF::$time - 60 * 86400, \XF::$time - 86400, \XF::$time]) AS $b)
		{
			foreach ($soz AS $s)
			{
				if (mb_stripos($b, $s) === 0)
				{
					return $s;
				}
			}
		}
		return '';
	}

	protected static function oneri(string $s): array
	{
		$j = json_decode((string) Oku::al('https://suggestqueries.google.com/complete/search?' . http_build_query(['client' => 'firefox', 'hl' => 'tr', 'gl' => 'tr', 'ie' => 'utf-8', 'oe' => 'utf-8', 'q' => $s]), 100000), true);
		return array_values(array_filter((array) ($j[1] ?? []), 'is_string'));
	}

	/** Konunun kaynak metni: birkaç sayfa ve Vikipedi yan yana. İki ayrı site bulunmazsa konu yazılmaz. */
	public static function derle(string $q): ?array
	{
		// İki ayrı arama: konunun kendisi ve çevresindeki sorunlar
		$l = [];
		$ek = preg_match('~ Nedir\? Ne İşe Yarar\?$~u', $q) ? ['Android ' . $q, 'Android ' . preg_replace('~ Nedir\?.*$~u', '', $q) . ' nasıl çalışır avantajları']
			: (preg_match('~ Arasındaki Farklar$~u', $q) ? [$q, preg_replace('~ Arasındaki Farklar$~u', '', $q) . ' hangisi telefon karşılaştırma'] : [$q, $q . ' sorun çözüm ayarlar']);
		foreach ($ek AS $s)
		{
			foreach (Hafiza::ara($s, '', 'bot', 0, 5, 5000) AS $x)
			{
				if (!isset($l[$x['adres']]) && mb_strlen($x['metin']) > 200)
				{
					$l[$x['adres']] = $x;
				}
			}
		}
		$l = array_slice(array_values($l), 0, 8);
		$ev = array_unique(array_map(fn($x) => parse_url($x['adres'], PHP_URL_HOST), $l));
		if (count($ev) < 2)
		{
			return null;
		}
		$t = '';
		$b = [];
		foreach (array_merge($l, self::viki($q)) AS $n => $x)
		{
			$t .= "\n\n## KAYNAK " . ($n + 1) . ": {$x['ad']}\n{$x['metin']}";
			if (Git::depo($x['adres']))
			{
				$b[] = [$x['adres'], $x['ad']];
				$t .= ' {B' . count($b) . '}';
			}
		}
		return ['metin' => mb_substr(trim($t), 0, 26000), 'baglanti' => $b, 'tur' => 'motor'];
	}

	/** Türkçe ve İngilizce Vikipedi'den, adı aranan sözle örtüşen birer madde */
	protected static function viki(string $q): array
	{
		$c = \XF::app()->http()->client();
		$s = Ara::sorgu($q, '');
		$is = [];
		foreach (['tr', 'en'] AS $d)
		{
			$is[$d] = $c->getAsync("https://$d.wikipedia.org/w/api.php", ['timeout' => 7, 'connect_timeout' => 4, 'headers' => ['User-Agent' => 'forum-assistant/1.0'],
				'query' => ['action' => 'query', 'format' => 'json', 'generator' => 'search', 'gsrsearch' => $s, 'gsrlimit' => 1, 'prop' => 'extracts|info', 'inprop' => 'url', 'explaintext' => 1, 'exchars' => 2400]]);
		}
		$l = [];
		foreach (Utils::settle($is)->wait() AS $r)
		{
			$j = $r['state'] === 'fulfilled' ? json_decode((string) $r['value']->getBody(), true) : [];
			foreach ($j['query']['pages'] ?? [] AS $x)
			{
				$ad = array_filter(preg_split('~[^\p{L}\p{N}]+~u', mb_strtolower($x['title'])), fn($a) => mb_strlen($a) > 2);
				$ortak = array_filter($ad, fn($a) => mb_strpos(mb_strtolower($s), $a) !== false);
				if ($ad && count($ortak) / count($ad) >= 0.5 && trim($x['extract'] ?? '') !== '')
				{
					$l[] = ['ad' => 'Vikipedi: ' . $x['title'], 'adres' => $x['fullurl'], 'metin' => $x['extract']];
				}
			}
		}
		return $l;
	}

	/** Kaynak listesinde yoksa eklenir */
	public static function kur(): void
	{
		$db = \XF::db();
		if (!$db->fetchOne('SELECT 1 FROM xf_tb_bot_kaynak WHERE adres = ?', self::ADRES))
		{
			$db->insert('xf_tb_bot_kaynak', ['baslik' => 'Kendi araştırması', 'adres' => self::ADRES, 'gunluk' => 3, 'altlink' => implode("\n", self::SOZ)]);
		}
	}
}
