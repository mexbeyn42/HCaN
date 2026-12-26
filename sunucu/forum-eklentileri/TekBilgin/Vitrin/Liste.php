<?php

namespace TekBilgin\Vitrin;

use XF\Mvc\Entity\Entity;

/** Vitrinin sekmeleri ve her sekmenin satırları. Konu numaraları sunucu belleğinde durur, izin denetimi her ziyaretçiye ayrı yapılır. */
class Liste
{
	/** Sayfada gösterilecek vitrin: ['sekme' => [...], 'ilk' => [...satırlar]] ya da boş dizi */
	public static function vitrin(string $yer = ''): array
	{
		$o = \XF::options();
		if ($yer !== '' && ($o->tbVitrinYer ?? 'ekmek_ust') !== $yer)
		{
			return [];
		}
		$l = self::acik() ? self::sekmeler() : [];
		return $l ? ['sekme' => $l, 'ilk' => self::satirlar(reset($l))] : [];
	}

	/** Vitrin bu ziyaretçiye açık mı: forumu görme izni ve "Kim görsün" ayarı */
	public static function acik(): bool
	{
		$v = \XF::visitor();
		$kim = \XF::options()->tbVitrinKim ?? 'hepsi';
		return !$v->is_banned && $v->hasPermission('general', 'view') && ($kim === 'hepsi' || ($kim === 'uye') === (bool) $v->user_id);
	}

	/** Ziyaretçinin görebileceği sekmeler, sırayla. sekme_id => dizi */
	public static function sekmeler(): array
	{
		$uye = (bool) \XF::visitor()->user_id;
		$liste = \XF::visitor()->canViewMemberList();
		$l = self::sakla('sekmeler', 300, function ()
		{
			$r = [];
			foreach (\XF::db()->fetchAll('SELECT * FROM xf_tb_vitrin WHERE aktif = 1 ORDER BY sira, sekme_id') AS $s)
			{
				if (isset(Turler::LISTE[$s['tur']]))
				{
					$s['ayar'] = (json_decode($s['ayar'], true) ?: []) + Turler::AYAR;
					$r[(int) $s['sekme_id']] = $s;
				}
			}
			return $r;
		});
		return array_filter($l, function (array $s) use ($uye, $liste)
		{
			if (!$liste && strncmp($s['tur'], 'uye_', 4) === 0)
			{
				return false;
			}
			$kim = in_array($s['tur'], Turler::KISISEL, true) ? 'uye' : $s['ayar']['kim'];
			return $kim === 'uye' ? $uye : ($kim === 'misafir' ? !$uye : true);
		});
	}

	/** Bir sekmenin satırları: konu ya da üye kayıtları */
	public static function satirlar(array $s): array
	{
		$o = \XF::options();
		$adet = max(1, min(100, (int) ($s['ayar']['adet'] ?: ($o->tbVitrinAdet ?? 30))));
		if (strncmp($s['tur'], 'uye_', 4) === 0)
		{
			return self::uyeler($s['tur'], $adet);
		}
		$visitor = \XF::visitor();
		$with = ['User', 'User.Activity', 'LastPoster', 'Forum', 'Forum.Node', 'Forum.Node.Permissions|' . $visitor->permission_combination_id];
		if ($visitor->user_id)
		{
			$with[] = 'Read|' . $visitor->user_id;
			$with[] = 'Forum.Read|' . $visitor->user_id;
		}
		$r = [];
		// Görülemeyen konu çıkarsa eksik kalan yer sıradaki adaylarla doldurulur
		foreach (array_chunk(self::numaralar($s, $adet * 3), $adet + 6) AS $parca)
		{
			$konular = \XF::finder('XF:Thread')->where('thread_id', $parca)->with($with)->fetch();
			foreach ($parca AS $i)
			{
				$t = $konular[$i] ?? null;
				if ($t && $t->Forum && $t->canView() && !$t->isIgnored() && !($s['tur'] === 'yeni_mesaj' && $visitor->isIgnoring($t->last_post_user_id)))
				{
					$r[$i] = $t;
					if (count($r) >= $adet)
					{
						break 2;
					}
				}
			}
		}
		if ($r)
		{
			$pin = array_fill_keys(\XF::db()->fetchAllColumn('SELECT thread_id FROM xf_tb_vitrin_sabit WHERE thread_id IN (' . implode(',', array_keys($r)) . ')'), true);
			foreach ($r AS $tid => $t)
			{
				$t->tbVitrinSabitYaz(isset($pin[$tid]));
			}
		}
		return $r;
	}

	/** Aday konu numaraları. Yeni içerik sekmeleri son mesaj numarasına bağlı saklanır: yeni mesaj gelince liste hemen tazelenir. */
	protected static function numaralar(array $s, int $kac): array
	{
		$db = \XF::db();
		$tur = $s['tur'];
		$a = $s['ayar'];
		if (in_array($tur, Turler::KISISEL, true))
		{
			$u = (int) \XF::visitor()->user_id;
			if (!$u)
			{
				return [];
			}
			$sql = $tur === 'benim'
				? "SELECT t.thread_id FROM xf_thread t WHERE t.user_id = $u"
				: "SELECT t.thread_id FROM xf_thread_watch w INNER JOIN xf_thread t ON t.thread_id = w.thread_id WHERE w.user_id = $u";
			return self::sayilar($sql . self::kosul($a) . ' ORDER BY t.last_post_date DESC LIMIT ' . $kac);
		}
		$yeni = in_array($tur, ['yeni_konu', 'yeni_mesaj', 'cevapsiz'], true);
		$sabitUst = !empty(\XF::options()->tbVitrinSabitUst) && in_array($tur, ['yeni_konu', 'yeni_mesaj'], true);
		$ad = $tur . $kac . ($sabitUst ? 's' : '') . '-' . md5(json_encode($a)) . ($yeni ? '-' . (int) $db->fetchOne('SELECT MAX(post_id) FROM xf_post') : '');
		$sure = $yeni ? 120 : ($tur === 'rastgele' ? 3600 : ($tur === 'one_cikan' ? 120 : 900));
		return self::sakla($ad, $sure, function () use ($tur, $a, $kac, $sabitUst)
		{
			$k = self::kosul($a);
			$gun = (int) $a['gun'];
			$t = \XF::$time;
			$once = $gun ? ' AND t.post_date > ' . ($t - $gun * 86400) : '';
			$bas = 'SELECT t.thread_id FROM xf_thread t WHERE 1 = 1';
			switch ($tur)
			{
				case 'yeni_konu': $q = "$bas$k ORDER BY t.post_date DESC"; break;
				case 'yeni_mesaj': $q = "$bas$k ORDER BY t.last_post_date DESC"; break;
				case 'cevapsiz': $q = "$bas AND t.reply_count = 0 AND t.discussion_open = 1$k ORDER BY t.post_date DESC"; break;
				case 'cok_mesaj': $q = "$bas AND t.reply_count > 0$once$k ORDER BY t.reply_count DESC, t.thread_id DESC"; break;
				case 'cok_tepki': $q = "$bas AND t.first_post_reaction_score > 0$once$k ORDER BY t.first_post_reaction_score DESC, t.thread_id DESC"; break;
				case 'cok_okunan': $q = "$bas AND t.view_count > 1$once$k ORDER BY t.view_count DESC, t.thread_id DESC"; break;
				case 'one_cikan': $q = "SELECT t.thread_id FROM xf_featured_content f INNER JOIN xf_thread t ON t.thread_id = f.content_id WHERE f.content_type = 'thread' AND f.content_visible = 1$k ORDER BY f.feature_date DESC"; break;
				case 'sabit': $q = "SELECT t.thread_id FROM xf_tb_vitrin_sabit vs INNER JOIN xf_thread t ON t.thread_id = vs.thread_id WHERE 1 = 1$k ORDER BY vs.pin_date DESC"; break;
				case 'cok_indirilen':
					$q = "SELECT t.thread_id FROM xf_attachment a INNER JOIN xf_attachment_data d ON d.data_id = a.data_id AND d.width = 0 INNER JOIN xf_post p ON p.post_id = a.content_id AND p.message_state = 'visible' INNER JOIN xf_thread t ON t.thread_id = p.thread_id WHERE a.content_type = 'post' AND a.view_count > 0$once$k GROUP BY t.thread_id ORDER BY SUM(a.view_count) DESC, t.thread_id DESC"; break;
				case 'gundem':
					$g = $t - ($gun ?: 7) * 86400;
					$q = "$bas AND t.last_post_date > $g AND t.post_date > $g$k ORDER BY t.view_count + 15 * t.reply_count + 10 * t.first_post_reaction_score DESC, t.thread_id DESC"; break;
				case 'rastgele':
					// Bütün tabloyu karıştırmak yerine arşivin rastgele bir yerinden başlanır
					$n = (int) \XF::db()->fetchOne('SELECT MAX(thread_id) FROM xf_thread');
					$l = [];
					for ($i = 0; $i < 12 && count($l) < $kac; $i++)
					{
						$l = array_unique(array_merge($l, self::sayilar("$bas AND t.thread_id >= " . mt_rand(1, max(1, $n)) . "$k ORDER BY t.thread_id LIMIT " . (int) ceil($kac / 10))));
					}
					shuffle($l);
					return array_slice($l, 0, $kac);
				default: return [];
			}
			$l = self::sayilar("$q LIMIT $kac");
			// Yetkilinin seçtiği konular, sekmenin bölüm ve ön ek ayarına bakılmadan en üste gelir
			return $sabitUst ? array_values(array_unique(array_merge(self::sayilar("SELECT t.thread_id FROM xf_tb_vitrin_sabit vs INNER JOIN xf_thread t ON t.thread_id = vs.thread_id WHERE t.discussion_state = 'visible' AND t.discussion_type <> 'redirect' ORDER BY vs.pin_date DESC LIMIT 50"), $l))) : $l;
		});
	}

	/** Her sekmede geçerli koşullar: görünür konu, bölüm, ön ek, kilitli konu */
	protected static function kosul(array $a): string
	{
		$k = " AND t.discussion_state = 'visible' AND t.discussion_type <> 'redirect'";
		$say = fn($l) => implode(',', array_filter(array_map('intval', (array) $l)));
		if (($b = $say($a['bolum'])) !== '')
		{
			$k .= ' AND t.node_id ' . ($a['kapsam'] === 'yalniz' ? '' : 'NOT ') . "IN ($b)";
		}
		if (($b = $say($a['onek'])) !== '')
		{
			$k .= " AND t.prefix_id IN ($b)";
		}
		return $k . ($a['kapali'] ? ' AND t.discussion_open = 1' : '');
	}

	protected static function sayilar(string $sql): array
	{
		return array_map('intval', \XF::db()->fetchAllColumn($sql));
	}

	protected static function uyeler(string $tur, int $adet): array
	{
		$iyi = "user_state = 'valid' AND is_banned = 0";
		$alan = ['uye_tepki' => 'reaction_score', 'uye_yeni' => 'register_date'][$tur] ?? 'message_count';
		$q = $tur === 'uye_ay'
			? 'SELECT u.user_id FROM (SELECT user_id, COUNT(*) AS n FROM xf_post WHERE post_date > ' . (\XF::$time - 30 * 86400) . " AND user_id > 0 AND message_state = 'visible' GROUP BY user_id) p INNER JOIN xf_user u ON u.user_id = p.user_id WHERE $iyi ORDER BY p.n DESC, u.user_id LIMIT $adet"
			: "SELECT user_id FROM xf_user WHERE $iyi AND $alan > 0 ORDER BY $alan DESC LIMIT $adet";
		$id = self::sakla("$tur$adet", 900, fn() => self::sayilar($q));
		return $id ? \XF::em()->findByIds('XF:User', $id, ['Profile', 'Option'])->sortByList($id)->filter(fn(Entity $u) => !\XF::visitor()->isIgnoring($u->user_id))->toArray() : [];
	}

	protected static function onad(): string
	{
		return 'tbvt:' . \XF::config('db')['dbname'] . ':';
	}

	protected static function sakla(string $ad, int $sure, \Closure $f)
	{
		$bellek = function_exists('apcu_enabled') && apcu_enabled();
		$ad = self::onad() . $ad;
		$v = $bellek ? apcu_fetch($ad, $var) : null;
		if (empty($var))
		{
			$v = $f();
			$bellek && apcu_store($ad, $v, $sure);
		}
		return $v;
	}

	/** Sekme değişince saklanan her şey atılır */
	public static function temizle(): void
	{
		if (function_exists('apcu_enabled') && apcu_enabled())
		{
			apcu_delete(new \APCUIterator('~^' . preg_quote(self::onad(), '~') . '~'));
		}
		if ($c = \XF::app()->cache('page', false))
		{
			\XF::runOnce('tbVitrinSayfa', fn() => $c->deleteAll());
		}
	}
}
