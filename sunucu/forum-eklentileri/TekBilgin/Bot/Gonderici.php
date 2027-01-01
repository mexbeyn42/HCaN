<?php

namespace TekBilgin\Bot;

use XF\Entity\Thread;

/** Tek bir hedefe gönderim. Her tür kendi API'sini kullanır; hata fırlatmaz, sonuç döner. */
class Gonderici
{
	/** @return array{0:bool,1:string} başarı ve kısa açıklama */
	public static function gonder(string $tur, array $a, Thread $t): array
	{
		try
		{
			if ($tur === 'buffer')
			{
				return Buffer::gonder($a, $t);
			}
			$m = Paylasim::metin($t, $tur === 'bluesky' ? 290 : ($tur === 'mastodon' ? 480 : 2000), $tur !== 'bluesky');
			return self::$tur($a, $t, $m);
		}
		catch (\Throwable $e)
		{
			return [false, mb_substr(str_replace(array_filter([$a['jeton'] ?? '', $a['sifre'] ?? '', $a['webhook'] ?? '']), '***', $e->getMessage()), 0, 160)];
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
				['name' => 'photo', 'contents' => fopen($kapak, 'r'), 'filename' => 'kapak.jpg'],
			]]);
		}
		else
		{
			[$k, $b] = self::istek('POST', "https://api.telegram.org/bot$jeton/sendMessage", ['form_params' => ['chat_id' => $kanal, 'text' => $m['metin']]]);
		}
		$j = json_decode($b, true);
		return !empty($j['ok']) ? [true, 'gönderildi'] : [false, mb_substr($j['description'] ?? "HTTP $k", 0, 150)];
	}

	/** Tumblr bağlantı gönderisi, OAuth 1 imzasıyla */
	protected static function tumblr(array $a, Thread $t, array $m): array
	{
		$a = array_map('trim', $a);
		$url = 'https://api.tumblr.com/v2/blog/' . rawurlencode(preg_replace('~^https?://|/.*$~', '', $a['blog'] ?? '')) . '/post';
		$g = ['type' => 'link', 'url' => $m['url'], 'title' => $m['baslik'], 'description' => $m['ozet'], 'tags' => implode(',', array_map(fn($x) => ltrim($x, '#'), $m['etiket']))];
		$o = ['oauth_consumer_key' => $a['ck'] ?? '', 'oauth_nonce' => bin2hex(random_bytes(12)), 'oauth_signature_method' => 'HMAC-SHA1', 'oauth_timestamp' => (string) time(), 'oauth_token' => $a['jeton'] ?? '', 'oauth_version' => '1.0'];
		$p = $g + $o;
		ksort($p);
		$imza = 'POST&' . rawurlencode($url) . '&' . rawurlencode(http_build_query($p, '', '&', PHP_QUERY_RFC3986));
		$o['oauth_signature'] = base64_encode(hash_hmac('sha1', $imza, rawurlencode($a['cs'] ?? '') . '&' . rawurlencode($a['js'] ?? ''), true));
		[$k, $b] = self::istek('POST', $url, ['form_params' => $g, 'headers' => ['Authorization' => 'OAuth ' . implode(', ', array_map(fn($x, $y) => $x . '="' . rawurlencode($y) . '"', array_keys($o), $o))]]);
		return $k === 201 || $k === 200 ? [true, 'gönderildi'] : [false, mb_substr(json_decode($b, true)['errors'][0]['detail'] ?? "HTTP $k", 0, 150)];
	}

	protected static function discord(array $a, Thread $t, array $m): array
	{
		[$k, $b] = self::istek('POST', trim($a['webhook'] ?? ''), ['json' => ['content' => $m['baslik'] . "\n" . $m['url'], 'embeds' => [['title' => $m['baslik'], 'description' => $m['ozet'], 'url' => $m['url']]]]]);
		return $k >= 200 && $k < 300 ? [true, 'gönderildi'] : [false, "HTTP $k"];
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
			[$ck, $cb] = self::istek('POST', "$pds/xrpc/com.atproto.repo.uploadBlob", ['headers' => ['Authorization' => 'Bearer ' . $o['accessJwt'], 'Content-Type' => 'image/jpeg'], 'body' => file_get_contents($kapak)]);
			$cj = json_decode($cb, true);
			$thumb = $cj['blob'] ?? null;
		}
		$kayit['embed'] = ['$type' => 'app.bsky.embed.external', 'external' => array_filter(['uri' => $m['url'], 'title' => mb_substr($m['baslik'], 0, 300), 'description' => mb_substr($m['ozet'], 0, 300), 'thumb' => $thumb])];
		[$k2, $b2] = self::istek('POST', "$pds/xrpc/com.atproto.repo.createRecord", ['headers' => ['Authorization' => 'Bearer ' . $o['accessJwt']], 'json' => ['repo' => $o['did'], 'collection' => 'app.bsky.feed.post', 'record' => $kayit]]);
		return $k2 >= 200 && $k2 < 300 ? [true, 'gönderildi'] : [false, mb_substr(json_decode($b2, true)['message'] ?? "HTTP $k2", 0, 150)];
	}

	/** Botun eklendiği son grup ya da kanal. @return array{0:string,1:string} kimlik ve ad */
	public static function telegramBul(string $jeton): array
	{
		[$k, $b] = self::istek('GET', "https://api.telegram.org/bot$jeton/getUpdates", []);
		$j = json_decode($b, true);
		if (empty($j['ok']))
		{
			throw new \RuntimeException('Telegram bu bot anahtarını kabul etmedi.');
		}
		foreach (array_reverse($j['result'] ?? []) AS $x)
		{
			$c = ($x['message'] ?? $x['my_chat_member'] ?? $x['channel_post'] ?? [])['chat'] ?? [];
			if (in_array($c['type'] ?? '', ['group', 'supergroup', 'channel'], true))
			{
				return [(string) $c['id'], (string) ($c['title'] ?? '')];
			}
		}
		throw new \RuntimeException('Bot henüz bir grupta görünmüyor. Botu gruba ekleyin, yönetici yapın, gruba bir mesaj yazın ve yeniden kaydedin.');
	}
}
