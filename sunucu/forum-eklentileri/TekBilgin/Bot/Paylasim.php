<?php

namespace TekBilgin\Bot;

use XF\Entity\Thread;

/**
 * Yayınlanan konuları sosyal medyada paylaşır. Hedefler yönetimden eklenir,
 * giriş bilgileri orada girilir; burada saklanmaz. Her hedef tek tek, sırayla,
 * foruma yük bindirmeden arka planda gönderilir.
 */
class Paylasim
{
	/** Buffer'sız, doğrudan bağlananlar: anahtar => [ad, alanlar, nasıl yapılır] */
	public const TUR = [
		'telegram' => ['Telegram grubu ya da kanalı', ['jeton' => 'Bot anahtarı', 'kanal' => 'Grup ya da kanal (boş bırakırsanız kendisi bulur)'], 'Telegram’da @BotFather’a /newbot yazın, verdiği anahtarı buraya yapıştırın. Sonra botu grubunuza ekleyip yönetici yapın ve gruba bir mesaj yazın.'],
		'bluesky' => ['Bluesky', ['kullanici' => 'Kullanıcı adı (ornek.bsky.social)', 'sifre' => 'Uygulama şifresi'], 'Bluesky’da Ayarlar, Gizlilik ve güvenlik, Uygulama şifreleri bölümünden bir şifre alın. Asıl şifrenizi yazmayın.'],
		'mastodon' => ['Mastodon', ['sunucu' => 'Sunucu (https://mastodon.social)', 'jeton' => 'Erişim anahtarı'], 'Mastodon’da Tercihler, Geliştirme bölümünden yeni uygulama açıp erişim anahtarını alın.'],
		'tumblr' => ['Tumblr', ['blog' => 'Blog adı (ornek.tumblr.com)', 'ck' => 'Consumer Key', 'cs' => 'Consumer Secret', 'jeton' => 'Token', 'js' => 'Token Secret'], 'tumblr.com/oauth/apps sayfasında ücretsiz bir uygulama kaydedin. Sonra api.tumblr.com/console adresinde “Allow” deyince dört anahtar birlikte görünür.'],
		'discord' => ['Discord kanalı', ['webhook' => 'Webhook adresi'], 'Discord’da kanal ayarları, Entegrasyonlar, Webhook bölümünden adresi kopyalayın.'],
	];

	/** Dışarıdan paylaşıma izin vermeyen ağlar: kendi paylaşım penceresi, metni hazır açılır */
	public const DOKUN = [
		'WhatsApp' => 'https://wa.me/?text={mu}', 'Facebook grupları' => 'https://www.facebook.com/sharer/sharer.php?u={u}', 'Reddit' => 'https://www.reddit.com/submit?url={u}&title={b}', 'Flipboard' => 'https://share.flipboard.com/bookmarklet/popout?v=2&title={b}&url={u}',
		'MeWe' => 'https://mewe.com/share?link={u}', 'Mix' => 'https://mix.com/add?url={u}', 'VK' => 'https://vk.com/share.php?url={u}&title={b}',
	];

	public static function dokun(Thread $t): array
	{
		$u = \XF::app()->router('public')->buildLink('canonical:threads', $t);
		$d = ['{mu}' => rawurlencode($t->title . "\n" . $u), '{u}' => rawurlencode($u), '{b}' => rawurlencode($t->title)];
		return ['url' => $u, 'l' => array_map(fn($x) => strtr($x, $d), self::DOKUN)];
	}

	/** Yeni konu: yalnız sitenin kendi yazarının, ziyaretçiye açık konusu paylaşılır; üye konuları gitmez */
	public static function yeni(Thread $t): void
	{
		try
		{
			$y = Islem::yazarKullanici();
			if ($y && $t->user_id === $y->user_id && $t->discussion_state === 'visible' && !empty(\XF::options()->tbKbPaylas)
				&& \XF::asVisitor(\XF::repository('XF:User')->getGuestUser(), fn() => $t->canView()))
			{
				self::enqueue($t->thread_id);
			}
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Sosyal medya: ');
		}
	}

	public static function enqueue(int $threadId): void
	{
		if (!self::hedefler())
		{
			return;
		}
		\XF::app()->jobManager()->enqueue(Job\Paylas::class, ['thread_id' => $threadId]);
	}

	/** @return array<int,array{id:int,tur:string,ayar:array}> etkin hedefler */
	public static function hedefler(): array
	{
		$l = [];
		foreach (\XF::db()->fetchAll("SELECT hedef_id, tur, ayar FROM xf_tb_bot_hedef WHERE aktif = 1 ORDER BY sira, hedef_id") AS $h)
		{
			$ayar = json_decode($h['ayar'], true) ?: [];
			if ((isset(self::TUR[$h['tur']]) || $h['tur'] === 'buffer') && array_filter($ayar))
			{
				$l[] = ['id' => (int) $h['hedef_id'], 'tur' => $h['tur'], 'ayar' => $ayar];
			}
		}
		return $l;
	}

	/** Konudan paylaşım metni: başlık + kısa özet + bağlantı. */
	public static function metin(Thread $t, int $sinir = 280, bool $adres = true): array
	{
		$url = \XF::app()->router('public')->buildLink('canonical:threads', $t);
		$ozet = '';
		if ($t->FirstPost)
		{
			$ozet = Oku::duz(\XF::app()->bbCode()->render(preg_replace('~\[ATTACH\b.*?\[/ATTACH\]~is', '', $t->FirstPost->message), 'html', 'post', $t->FirstPost));
			$ozet = self::kisalt($ozet, 200);
		}
		$etiket = [];
		// Uzun cümle gibi etiketler sosyal medyada okunmaz
		foreach ((array) $t->tags AS $tg)
		{
			$e = preg_replace('~[^\p{L}\p{N}]~u', '', mb_convert_case($tg['tag'], MB_CASE_TITLE));
			if (mb_strlen($e) > 2 && mb_strlen($e) <= 20 && count($etiket) < 3)
			{
				$etiket[] = '#' . $e;
			}
		}
		$bas = $t->title;
		$kuyruk = ($adres ? "\n\n" . $url : '') . ($etiket ? "\n" . implode(' ', $etiket) : '');
		$yer = $sinir - mb_strlen($kuyruk) - mb_strlen($bas) - 2;
		$ek = $ozet !== '' && $yer >= 50 ? "\n\n" . self::kisalt($ozet, $yer) : '';
		return ['baslik' => $bas, 'ozet' => $ozet, 'url' => $url, 'etiket' => $etiket, 'metin' => $bas . $ek . $kuyruk];
	}

	/** Cümleyi ortasından değil, sözcük sonundan keser */
	protected static function kisalt(string $t, int $n): string
	{
		$t = trim(preg_replace('~\s+~u', ' ', $t));
		return mb_strlen($t) <= $n ? $t : rtrim(preg_replace('~\s\S*$~u', '', mb_substr($t, 0, $n - 1)), ' ,;:.-') . '…';
	}

	/** Konunun kapak görseli (ilk büyük ek), her ağın kabul ettiği JPEG olarak. */
	public static function kapakYolu(Thread $t): ?string
	{
		foreach ($t->FirstPost ? $t->FirstPost->Attachments : [] AS $a)
		{
			if (!$a->Data || $a->Data->width < 400 || !in_array(strtolower($a->Data->extension), ['webp', 'jpg', 'jpeg', 'png'], true))
			{
				continue;
			}
			$yol = $a->Data->getAbstractedDataPath();
			$r = \XF::fs()->has($yol) ? @imagecreatefromstring(\XF::fs()->read($yol)) : false;
			if ($r)
			{
				$z = imagecreatetruecolor(imagesx($r), imagesy($r));
				imagefill($z, 0, 0, imagecolorallocate($z, 255, 255, 255));
				imagecopy($z, $r, 0, 0, 0, 0, imagesx($r), imagesy($r));
				$d = \XF\Util\File::getTempFile();
				imagejpeg($z, $d, 86);
				return $d;
			}
		}
		return null;
	}
}
