<?php

namespace TekBilgin\Bot;

use XF\Entity\Thread;

/** Tek bir hedefe gönderim. Her tür kendi API'sini kullanır; hata fırlatmaz, sonuç döner. */
class Gonderici
{
	/** @return array{0:bool,1:string} başarı ve kısa açıklama */
	public static function gonder(string $tur, array $a, Thread $t): array
	{
		$m = Paylasim::metin($t, $tur === 'x' ? 270 : ($tur === 'bluesky' ? 290 : 2000));
		try
		{
			return self::$tur($a, $t, $m);
		}
		catch (\Throwable $e)
		{
			return [false, mb_substr($e->getMessage(), 0, 160)];
		}
	}

	protected static function istek(string $yontem, string $url, array $sec): array
	{
		$r = \XF::app()->http()->client()->request($yontem, $url, $sec + ['timeout' => 20, 'http_errors' => false]);
		return [$r->getStatusCode(), (string) $r->getBody()];
	}

	protected static function telegram(array $a, Thread $t, array $m): array
	{
		$jeton = trim($a['jeton'] ?? '');
		$kanal = trim($a['kanal'] ?? '');
		$kapak = Paylasim::kapakYolu($t);
		if ($kapak)
		{
			[$k, $b] = self::istek('POST', "https://api.telegram.org/bot$jeton/sendPhoto", ['multipart' => [
				['name' => 'chat_id', 'contents' => $kanal],
				['name' => 'caption', 'contents' => mb_substr($m['baslik'] . "\n\n" . $m['ozet'], 0, 1000) . "\n" . $m['url']],
				['name' => 'photo', 'contents' => fopen($kapak, 'r'), 'filename' => 'kapak.webp'],
			]]);
		}
		else
		{
			[$k, $b] = self::istek('POST', "https://api.telegram.org/bot$jeton/sendMessage", ['form_params' => ['chat_id' => $kanal, 'text' => $m['metin']]]);
		}
		$j = json_decode($b, true);
		return !empty($j['ok']) ? [true, 'gönderildi'] : [false, mb_substr($j['description'] ?? "HTTP $k", 0, 150)];
	}

	protected static function discord(array $a, Thread $t, array $m): array
	{
		[$k, $b] = self::istek('POST', trim($a['webhook'] ?? ''), ['json' => ['content' => $m['baslik'] . "\n" . $m['url'], 'embeds' => [['title' => $m['baslik'], 'description' => $m['ozet'], 'url' => $m['url']]]]]);
		return $k >= 200 && $k < 300 ? [true, 'gönderildi'] : [false, "HTTP $k"];
	}

	protected static function webhook(array $a, Thread $t, array $m): array
	{
		[$k, $b] = self::istek('POST', trim($a['webhook'] ?? ''), ['json' => [
			'baslik' => $m['baslik'], 'ozet' => $m['ozet'], 'url' => $m['url'], 'metin' => $m['metin'],
			'etiketler' => $m['etiket'], 'bolum' => $t->Forum ? $t->Forum->title : '', 'gorsel' => self::kapakUrl($t),
		]]);
		return $k >= 200 && $k < 300 ? [true, "HTTP $k"] : [false, "HTTP $k"];
	}

	protected static function mastodon(array $a, Thread $t, array $m): array
	{
		$s = rtrim(trim($a['sunucu'] ?? ''), '/');
		[$k, $b] = self::istek('POST', "$s/api/v1/statuses", ['headers' => ['Authorization' => 'Bearer ' . trim($a['jeton'] ?? '')], 'form_params' => ['status' => $m['metin'], 'visibility' => 'public', 'language' => 'tr']]);
		return $k >= 200 && $k < 300 ? [true, 'gönderildi'] : [false, "HTTP $k"];
	}

	protected static function bluesky(array $a, Thread $t, array $m): array
	{
		$pds = 'https://bsky.social';
		[$k, $b] = self::istek('POST', "$pds/xrpc/com.atproto.server.createSession", ['json' => ['identifier' => trim($a['kullanici'] ?? ''), 'password' => trim($a['sifre'] ?? '')]]);
		$o = json_decode($b, true);
		if (empty($o['accessJwt']))
		{
			return [false, mb_substr($o['message'] ?? "giriş HTTP $k", 0, 150)];
		}
		$kayit = ['$type' => 'app.bsky.feed.post', 'text' => $m['metin'], 'createdAt' => gmdate('Y-m-d\TH:i:s\Z'), 'langs' => ['tr']];
		// Bağlantı kartı (website card)
		$kapak = Paylasim::kapakYolu($t);
		$thumb = null;
		if ($kapak && filesize($kapak) < 976560)
		{
			[$ck, $cb] = self::istek('POST', "$pds/xrpc/com.atproto.repo.uploadBlob", ['headers' => ['Authorization' => 'Bearer ' . $o['accessJwt'], 'Content-Type' => 'image/webp'], 'body' => file_get_contents($kapak)]);
			$cj = json_decode($cb, true);
			$thumb = $cj['blob'] ?? null;
		}
		$kayit['embed'] = ['$type' => 'app.bsky.embed.external', 'external' => array_filter(['uri' => $m['url'], 'title' => mb_substr($m['baslik'], 0, 300), 'description' => mb_substr($m['ozet'], 0, 300), 'thumb' => $thumb])];
		[$k2, $b2] = self::istek('POST', "$pds/xrpc/com.atproto.repo.createRecord", ['headers' => ['Authorization' => 'Bearer ' . $o['accessJwt']], 'json' => ['repo' => $o['did'], 'collection' => 'app.bsky.feed.post', 'record' => $kayit]]);
		return $k2 >= 200 && $k2 < 300 ? [true, 'gönderildi'] : [false, mb_substr(json_decode($b2, true)['message'] ?? "HTTP $k2", 0, 150)];
	}

	protected static function facebook(array $a, Thread $t, array $m): array
	{
		$sayfa = trim($a['sayfa'] ?? '');
		$jeton = trim($a['jeton'] ?? '');
		[$k, $b] = self::istek('POST', "https://graph.facebook.com/v21.0/$sayfa/feed", ['form_params' => ['message' => $m['baslik'] . "\n\n" . $m['ozet'], 'link' => $m['url'], 'access_token' => $jeton]]);
		$j = json_decode($b, true);
		return !empty($j['id']) ? [true, 'gönderildi'] : [false, mb_substr($j['error']['message'] ?? "HTTP $k", 0, 150)];
	}

	protected static function x(array $a, Thread $t, array $m): array
	{
		$url = 'https://api.twitter.com/2/tweets';
		$oauth = [
			'oauth_consumer_key' => trim($a['anahtar'] ?? ''), 'oauth_nonce' => bin2hex(random_bytes(16)),
			'oauth_signature_method' => 'HMAC-SHA1', 'oauth_timestamp' => (string) time(),
			'oauth_token' => trim($a['jeton'] ?? ''), 'oauth_version' => '1.0',
		];
		ksort($oauth);
		$taban = 'POST&' . rawurlencode($url) . '&' . rawurlencode(http_build_query($oauth, '', '&', PHP_QUERY_RFC3986));
		$anahtar = rawurlencode(trim($a['gizli'] ?? '')) . '&' . rawurlencode(trim($a['jeton_gizli'] ?? ''));
		$oauth['oauth_signature'] = base64_encode(hash_hmac('sha1', $taban, $anahtar, true));
		$bas = 'OAuth ' . implode(', ', array_map(fn($k, $v) => $k . '="' . rawurlencode($v) . '"', array_keys($oauth), $oauth));
		[$k, $b] = self::istek('POST', $url, ['headers' => ['Authorization' => $bas, 'Content-Type' => 'application/json'], 'body' => json_encode(['text' => $m['metin']])]);
		return $k >= 200 && $k < 300 ? [true, 'gönderildi'] : [false, mb_substr(json_decode($b, true)['detail'] ?? json_decode($b, true)['title'] ?? "HTTP $k", 0, 150)];
	}

	protected static function kapakUrl(Thread $t): string
	{
		$a = $t->FirstPost ? $t->FirstPost->Attachments->first() : null;
		return $a ? \XF::app()->router('public')->buildLink('canonical:attachments', $a) : '';
	}
}
