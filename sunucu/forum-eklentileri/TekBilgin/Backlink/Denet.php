<?php

namespace TekBilgin\Backlink;

use TekBilgin\Backlink\Entity\Site;

/** Bağlantının durduğu sayfayı açar, bağlantı yerinde mi ve arama motoru onu sayar mı diye bakar. */
class Denet
{
	public const TARAYICI = 'Mozilla/5.0 (compatible; TekBacklink/1.0; +https://www.tkbilgin.com/)';

	public static function alan(): string
	{
		return preg_replace('~^www\.~', '', strtolower((string) parse_url(\XF::options()->boardUrl, PHP_URL_HOST)));
	}

	/**
	 * @return array{0: string, 1: string, 2: string} tür (dofollow, nofollow, dolayli, metin ya da ''), bulunan adres, açıklama
	 */
	public static function ayikla(string $html, string $alan, string $baslik = ''): array
	{
		$html = preg_replace('~<!--.*?-->~s', '', $html) ?? $html;
		$a = preg_quote($alan, '~');
		$iyi = null;
		$sira = ['dofollow' => 3, 'nofollow' => 2, 'dolayli' => 1];
		preg_match_all('~<a\s((?:[^>"\']|"[^"]*"|\'[^\']*\')*)>~i', $html, $l);
		foreach ($l[1] AS $ic)
		{
			if (!preg_match('~(?:^|\s)href\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+))~i', $ic, $m))
			{
				continue;
			}
			$u = html_entity_decode(trim(end($m)), ENT_QUOTES | ENT_HTML5, 'UTF-8');
			if (preg_match('~^(?:https?:)?//(?:[a-z0-9-]+\.)*' . $a . '(?::\d+)?(?:[/?#]|$)~i', $u))
			{
				$rel = preg_match('~(?:^|\s)rel\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+))~i', $ic, $r) ? strtolower(end($r)) : '';
				$tur = preg_match('~\b(?:nofollow|ugc|sponsored)\b~', $rel) ? 'nofollow' : 'dofollow';
			}
			else if (preg_match('~[=/](?:https?://)?(?:[a-z0-9-]+\.)*' . $a . '(?:[/?&#]|$)~i', rawurldecode(rawurldecode($u))))
			{
				$tur = 'dolayli';
			}
			else
			{
				continue;
			}
			if (!$iyi || $sira[$tur] > $sira[$iyi[0]])
			{
				$iyi = [$tur, $u];
			}
		}
		if ($iyi)
		{
			preg_match_all('~<meta\s[^>]*name\s*=\s*["\']?(?:robots|googlebot)["\'\s][^>]*>~i', $html, $r);
			$kural = strtolower(implode(' ', $r[0]) . ' ' . $baslik);
			if (preg_match('~\bnofollow\b~', $kural) && $iyi[0] === 'dofollow')
			{
				$iyi[0] = 'nofollow';
			}
			return [$iyi[0], $iyi[1], preg_match('~\bnoindex\b~', $kural) ? 'Bağlantı duruyor, ama sayfa Google dizinine kapalı' : 'Bağlantı duruyor'];
		}
		if (preg_match('~(?<![a-z0-9-])' . $a . '(?![a-z0-9-]|\.[a-z0-9])~i', $html))
		{
			return ['metin', '', 'Adres sayfada yazıyor, tıklanabilir bağlantı görünmedi'];
		}
		return ['', '', 'Sayfada bağlantı bulunamadı'];
	}

	/** Telegram kanalının yazıları yalnız /s/ adresinde okunur; X giriş yapmadan hiçbir şey göstermez */
	public static function okunur(string $u): string
	{
		$h = preg_replace('~^(?:www|m|mobile)\.~', '', strtolower((string) parse_url($u, PHP_URL_HOST)));
		if (in_array($h, ['x.com', 'twitter.com', 't.co'], true))
		{
			return '';
		}
		return $h === 't.me' ? preg_replace('~^(https?://[^/]+/)(?!s/)([A-Za-z]\w{3,})(?=[/?#]|$)~', '$1s/$2', $u) : $u;
	}

	/** Hazır metinlerin gösterdiği kendi sayfalarımız açılıyor mu? Günde bir; açılmayanların listesi saklanır. */
	public static function hedefler(): void
	{
		$k = \XF::registry()->get('tbBlHedef') ?: [];
		if (($k['gun'] ?? '') === gmdate('Ymd', \XF::$time))
		{
			return;
		}
		$bozuk = [];
		foreach (\XF::db()->fetchAllColumn("SELECT DISTINCT hedef FROM xf_tb_bl_site WHERE hedef <> '' AND durum IN ('sirada', 'basvuru', 'alindi') LIMIT 25") AS $u)
		{
			try
			{
				$kod = \XF::app()->http()->client()->get($u, ['timeout' => 6, 'http_errors' => false, 'stream' => true, 'headers' => ['User-Agent' => self::TARAYICI]])->getStatusCode();
			}
			catch (\Throwable $e)
			{
				$kod = 0;
			}
			if ($kod === 404 || $kod === 410)
			{
				$bozuk[] = $u;
			}
		}
		\XF::registry()->set('tbBlHedef', ['gun' => gmdate('Ymd', \XF::$time), 'bozuk' => $bozuk]);
	}

	public static function bak(Site $s): void
	{
		$s->son_bakis = \XF::$time;
		$adres = self::okunur($s->baglanti);
		if ($adres === '')
		{
			$s->sonuc = 'Bu site otomatik okunamıyor. Bağlantıyı kendiniz görüp "Elle onayla" deyin.';
			$s->kacirma = 0;
			$s->saveIfChanged();
			return;
		}
		$kod = 0;
		$html = '';
		$bas = '';
		try
		{
			$y = \XF::app()->http()->reader()->getUntrusted($adres, ['time' => 8, 'bytes' => 3 * 1024 * 1024], null, ['headers' => ['User-Agent' => self::TARAYICI, 'Accept' => 'text/html'], 'http_errors' => false]);
			if ($y)
			{
				$kod = $y->getStatusCode();
				$bas = $y->getHeaderLine('X-Robots-Tag');
				$g = $y->getBody();
				$html = $g ? $g->getContents() : '';
			}
		}
		catch (\Throwable $e)
		{
			$kod = 0;
		}
		if ($kod === 200)
		{
			[$rel, $bul, $yazi] = self::ayikla($html, self::alan(), $bas);
		}
		else if ($kod === 404 || $kod === 410)
		{
			[$rel, $bul, $yazi] = ['', '', 'Sayfa silinmiş (' . $kod . ')'];
		}
		else
		{
			// Site denetimi engelliyor ya da o an kapalı: bağlantıyı kayıp sayma
			$s->sonuc = $kod ? 'Site otomatik denetime izin vermiyor (' . $kod . '), elle bakın' : 'Site şu an açılmadı, yeniden denenecek';
			$s->saveIfChanged();
			return;
		}
		$s->sonuc = $yazi;
		if ($rel !== '')
		{
			$s->rel = $rel;
			$s->bulunan = $bul;
			$s->kacirma = 0;
			$s->durum = 'alindi';
		}
		else if ($s->durum === 'alindi' && $s->rel !== 'elle' && $s->kacirma + 1 >= 2)
		{
			// Tek seferlik aksaklık yanıltmasın: art arda iki kez yoksa kayıptır
			$s->kacirma = 2;
			$s->durum = 'kayip';
		}
		else
		{
			$s->kacirma = min(2, $s->kacirma + 1);
			if ($s->tur === 'gelen' && $s->durum === 'basvuru' && $s->kacirma >= 2)
			{
				// İki kez bakıldı, bağlantı yok: bekleyenler listesini doldurmasın
				$s->durum = 'gec';
			}
		}
		$s->saveIfChanged();
	}
}
