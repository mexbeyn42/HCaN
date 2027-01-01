<?php

namespace TekBilgin\Bot;

use XF\Entity\Thread;

/**
 * Buffer: Pinterest, LinkedIn, Threads, X, Facebook sayfası, Instagram, Bluesky, Mastodon gibi hesaplar orada tek dokunuşla bağlanır,
 * forum tek anahtarla hepsine gönderir. Ücretsiz planda üç hesap bağlanır.
 */
class Buffer
{
	protected const API = 'https://api.buffer.com', YUKLE = 'https://uploads.buffer.com/uploads';

	public const AD = ['bluesky' => 'Bluesky', 'facebook' => 'Facebook', 'googlebusiness' => 'Google İşletme', 'instagram' => 'Instagram', 'linkedin' => 'LinkedIn', 'mastodon' => 'Mastodon', 'pinterest' => 'Pinterest', 'threads' => 'Threads', 'tiktok' => 'TikTok', 'twitter' => 'X'];

	protected static function sor(string $jeton, string $q, array $v = []): array
	{
		$r = \XF::app()->http()->client()->post(self::API, ['timeout' => 25, 'http_errors' => false, 'headers' => ['Authorization' => 'Bearer ' . $jeton], 'json' => ['query' => $q, 'variables' => (object) $v]]);
		$j = json_decode((string) $r->getBody(), true) ?: [];
		if ($r->getStatusCode() === 401 || $r->getStatusCode() === 403)
		{
			throw new \RuntimeException('Buffer anahtarı kabul edilmedi. Anahtarı baştan kopyalayıp yapıştırın.');
		}
		if ($r->getStatusCode() === 429)
		{
			throw new \RuntimeException('Buffer istek sınırı doldu, biraz sonra yeniden deneyin.');
		}
		if (!empty($j['errors']) || empty($j['data']))
		{
			throw new \RuntimeException('Buffer: ' . mb_substr((string) ($j['errors'][0]['message'] ?? 'yanıt vermedi (' . $r->getStatusCode() . ')'), 0, 160));
		}
		return $j['data'];
	}

	/** Buffer'a bağlı hesapları paylaşım listesine ekler, kaldırılanları siler. @return int hesap sayısı */
	public static function esitle(string $jeton): int
	{
		$l = [];
		foreach (self::sor($jeton, 'query{account{organizations{id name}}}')['account']['organizations'] ?? [] AS $o)
		{
			$c = self::sor($jeton, 'query($o:OrganizationId!){channels(input:{organizationId:$o}){id name displayName service isDisconnected isLocked metadata{... on PinterestMetadata{boards{serviceId name}}}}}', ['o' => $o['id']])['channels'] ?? [];
			foreach ($c AS $k)
			{
				if (isset(self::AD[$k['service']]))
				{
					$l[$k['id']] = $k + ['org' => $o['id']];
				}
			}
		}
		$var = [];
		foreach (\XF::finder('TekBilgin\Bot:Hedef')->where('tur', 'buffer')->fetch() AS $h)
		{
			$id = $h->ayar['kanal'] ?? '';
			isset($l[$id]) ? $var[$id] = $h : $h->delete();
		}
		foreach ($l AS $id => $k)
		{
			$h = $var[$id] ?? \XF::em()->create('TekBilgin\Bot:Hedef');
			$pano = array_column($k['metadata']['boards'] ?? [], 'name', 'serviceId');
			$h->tur = 'buffer';
			$h->baslik = mb_substr(self::AD[$k['service']] . ': ' . ($k['displayName'] ?: $k['name']), 0, 80);
			$h->ayar = ['jeton' => $jeton, 'org' => $k['org'], 'kanal' => $id, 'servis' => $k['service'], 'panolar' => $pano, 'pano' => isset($pano[$h->ayar['pano'] ?? '']) ? $h->ayar['pano'] : (string) (array_key_first($pano) ?? '')];
			if ($k['isDisconnected'] || $k['isLocked'])
			{
				$h->durum = $k['isLocked'] ? 'Buffer planının hesap sınırına takılmış' : 'Buffer’da bağlantısı kopmuş, orada yeniden bağlayın';
			}
			else if ($h->isInsert())
			{
				$h->durum = 'Bağlandı';
			}
			$h->save();
		}
		return count($l);
	}

	/** @return string yüklenen resmin numarası */
	protected static function yukle(array $a, string $yol): string
	{
		$r = \XF::app()->http()->client()->post(self::YUKLE, ['timeout' => 40, 'http_errors' => false, 'body' => file_get_contents($yol), 'headers' => [
			'Authorization' => 'Bearer ' . $a['jeton'], 'Tus-Resumable' => '1.0.0', 'Content-Type' => 'application/offset+octet-stream', 'Upload-Length' => (string) filesize($yol),
			'Upload-Metadata' => 'filename ' . base64_encode('kapak.jpg') . ',organizationId ' . base64_encode($a['org']),
		]]);
		return (string) (json_decode((string) $r->getBody(), true)['id'] ?? '');
	}

	/** @return array{0:bool,1:string} */
	public static function gonder(array $a, Thread $t): array
	{
		$s = $a['servis'];
		$sinir = ['twitter' => 270, 'bluesky' => 290, 'threads' => 480, 'pinterest' => 480, 'mastodon' => 480, 'googlebusiness' => 1400][$s] ?? 2000;
		$kart = in_array($s, ['facebook', 'linkedin', 'threads'], true);
		$m = Paylasim::metin($t, $sinir, !$kart && $s !== 'pinterest');
		$g = ['channelId' => $a['kanal'], 'schedulingType' => 'automatic', 'mode' => 'shareNow', 'text' => $m['metin']];
		if ($kart)
		{
			$g['metadata'] = [$s => ['linkAttachment' => ['url' => $m['url'], 'title' => $m['baslik']]] + ($s === 'facebook' ? ['type' => 'post'] : [])];
		}
		else if ($s !== 'twitter' && ($yol = Paylasim::kapakYolu($t)) && ($id = self::yukle($a, $yol)))
		{
			$g['assets'] = [['image' => ['id' => $id]]];
		}
		if (in_array($s, ['pinterest', 'instagram', 'tiktok'], true) && empty($g['assets']))
		{
			return [false, 'Bu ağ resim ister; konuda resim yok ya da resim Buffer’a yüklenemedi'];
		}
		if ($s === 'pinterest')
		{
			if (empty($a['pano']))
			{
				return [false, 'Pinterest’te pano yok. Bir pano açıp hesapları yenileyin'];
			}
			$g['metadata'] = ['pinterest' => ['boardServiceId' => (string) $a['pano'], 'title' => mb_substr($m['baslik'], 0, 95), 'url' => $m['url']]];
		}
		if ($s === 'instagram')
		{
			$g['metadata'] = ['instagram' => ['type' => 'post', 'shouldShareToFeed' => true]];
		}
		if ($s === 'googlebusiness')
		{
			$g['metadata'] = ['google' => ['type' => 'whats_new']];
		}
		$c = self::sor($a['jeton'], 'mutation($i:CreatePostInput!){createPost(input:$i){... on PostActionSuccess{post{id}} ... on MutationError{message}}}', ['i' => $g])['createPost'] ?? [];
		return !empty($c['post']['id']) ? [true, ''] : [false, mb_substr((string) ($c['message'] ?? 'Buffer kabul etmedi'), 0, 160)];
	}
}
