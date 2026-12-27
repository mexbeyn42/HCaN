<?php

namespace TekBilgin\Asistan;

use TekBilgin\Destek\Destek;
use XF\Entity\Post;
use XF\Entity\Thread;
use XF\Entity\User;

/** Hangi mesaja bakılacağını belirler ve işi sıraya koyar */
class Sira
{
	public static function ad(): string
	{
		return trim((string) (\XF::options()->tbAsAd ?? '')) ?: 'Tek Asistan';
	}

	/** Ayarda üye seçildiyse o hesap, yoksa adı yazan üyeliksiz hesap */
	public static function hesap(): User
	{
		$h = trim((string) (\XF::options()->tbAsHesap ?? ''));
		return ($h !== '' ? \XF::em()->findOne('XF:User', ['username' => $h]) : null) ?: \XF::repository('XF:User')->getGuestUser(self::ad());
	}

	public static function kendisi(int $id, string $ad): bool
	{
		$h = trim((string) (\XF::options()->tbAsHesap ?? ''));
		return $h !== '' && $id ? strcasecmp($ad, $h) === 0 : !$id && $ad === self::ad();
	}

	protected static function sayilar(string $o): array
	{
		return array_values(array_filter(array_map('intval', explode(',', $o))));
	}

	public static function bolumUygun(int $n): bool
	{
		$o = \XF::options();
		$yalniz = self::sayilar((string) ($o->tbAsBolum ?? ''));
		return $yalniz ? in_array($n, $yalniz, true) : !in_array($n, self::sayilar((string) ($o->tbAsHaric ?? '')), true);
	}

	/** Cevap kutusunda "Asistana Sor" görünsün mü: yalnız asistanın gerçekten cevap yazdığı bölümlerde */
	public static function sorulur(string $yer): bool
	{
		$o = \XF::options();
		$n = preg_match('~^node-(\d+)$~', $yer, $m) ? (int) $m[1] : 0;
		return $n && \XF::visitor()->user_id && !empty($o->tbAsAcik) && !empty($o->tbAsCagri) && (self::bolumUygun($n) || (!empty($o->tbDsAsistan) && class_exists(Destek::class) && Destek::icinde($n)));
	}

	/** Tek Destek'in bölümleri: asistan burada her soruya bakar, konu sahibinin her yazdığını izler */
	public static function destek(Thread $k): bool
	{
		return !empty(\XF::options()->tbDsAsistan) && class_exists(Destek::class) && Destek::icinde($k->node_id);
	}

	/** Ucuz ön eleme: soruya benzemeyen konu için yapay zekâya hiç gidilmez */
	public static function soruMu(string $t): bool
	{
		return (bool) preg_match('~\?|nas[ıi]l|yard[ıi]m|sorun|problem|hata|neden|niye|olmuyor|çalışmıyor|calismiyor|açılmıyor|acilmiyor|yapam|yapılamıyor|bilen var|öner|oner|çözüm|cozum|mümkün mü|mumkun mu|takıldı|bootloop|brick~iu', $t);
	}

	public static function cagriMi(string $m): bool
	{
		$ad = preg_replace('~\\s+~', '\\\\s*', preg_quote(self::ad(), '~'));
		$h = trim((string) (\XF::options()->tbAsHesap ?? ''));
		$ad .= $h !== '' ? '|' . preg_replace('~\\s+~', '\\\\s*', preg_quote($h, '~')) : '';
		return (bool) preg_match('~@\s?(?:\[USER=\d+\]@?)?(?:' . $ad . ')|\[QUOTE="(?:' . $ad . ')[",]|\[USER=\d+\]@?(?:' . $ad . ')\[/USER\]~iu', $m);
	}

	public static function al(Post $p): void
	{
		$o = \XF::options();
		$k = $p->Thread;
		if (empty($o->tbAsAcik) || !$k || !$k->Forum || $p->message_state !== 'visible' || $k->discussion_state !== 'visible' || self::kendisi((int) $p->user_id, (string) $p->username) || !(($ds = self::destek($k)) || self::bolumUygun($k->node_id)) || $p->post_date < \XF::$time - 86400)
		{
			return;
		}
		$u = $p->User;
		// Güvenlik bakışı: yalnız az mesajlı üyeler
		if (!empty($o->tbAsDenet) && $u && !$u->is_staff && $u->message_count <= (int) ($o->tbAsDenetSinir ?? 20))
		{
			self::ekle($p, 'denet', 5);
		}
		if ($ds && $u && $k->discussion_open && $u->user_id === $k->user_id)
		{
			self::ekle($p, $p->isFirstPost() ? 'konu' : 'devam', $p->isFirstPost() ? max(0, (int) (\XF::options()->tbDsBekle ?? 2)) * 60 : 0);
			return;
		}
		if ($p->isFirstPost())
		{
			// Bot ve yönetim duyuru, rehber açar; onlara cevap yazılmaz
			if (!empty($o->tbAsKonu) && $u && !$u->is_staff && $k->discussion_open && self::soruMu($k->title . ' ' . $p->message)
				&& !\XF::db()->fetchOne("SELECT is_id FROM xf_tb_asistan WHERE post_id = ? AND tur = 'bot'", $p->post_id))
			{
				self::ekle($p, 'konu', max(0, (int) ($o->tbAsBekle ?? 10)) * 60);
			}
		}
		else if (!empty($o->tbAsCagri) && $u && $k->discussion_open && self::cagriMi($p->message))
		{
			self::ekle($p, 'cagri', 0);
		}
	}

	/** Konu Botu ve Tarihte Bugün konuyu açar açmaz çağırır: beklemeden tamamlayıcı bilgi yorumu yazılır */
	public static function bot(int $konu): void
	{
		$o = \XF::options();
		$k = \XF::em()->find('XF:Thread', $konu, ['FirstPost', 'Forum']);
		if (empty($o->tbAsAcik) || empty($o->tbAsBot) || !$k || !$k->FirstPost || $k->discussion_state !== 'visible' || !self::bolumUygun($k->node_id))
		{
			return;
		}
		\XF::db()->update('xf_tb_asistan', ['durum' => 'gecildi', 'bilgi' => 'Bot konusu olarak ele alındı', 'bitis' => time()], "post_id = ? AND tur = 'konu' AND durum = 'sirada'", $k->first_post_id);
		self::ekle($k->FirstPost, 'bot', 0);
	}

	public static function ekle(Post $p, string $tur, int $sonra): int
	{
		$db = \XF::db();
		$db->query('INSERT IGNORE INTO xf_tb_asistan (post_id, thread_id, user_id, tur, tarih) VALUES (?, ?, ?, ?, ?)', [$p->post_id, $p->thread_id, $p->user_id, $tur, \XF::$time]);
		$id = (int) $db->fetchOne("SELECT is_id FROM xf_tb_asistan WHERE post_id = ? AND tur = ? AND durum = 'sirada'", [$p->post_id, $tur]);
		if ($id)
		{
			self::kur($id, $sonra);
		}
		return $id;
	}

	public static function kur(int $id, int $sonra): void
	{
		\XF::app()->jobManager()->enqueueLater("tbAsistan$id", time() + $sonra, 'TekBilgin\Asistan:Is', ['id' => $id]);
	}
}
