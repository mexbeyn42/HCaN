<?php

namespace TekBilgin\Tema;

class Veri
{
	protected static $konular = null;

	/** Bölümün (alt bölümleri dahil) son yazılan konuları. Bütün bölümler sayfada tek seferde okunur. */
	public static function sonKonular(int $bolum, int $adet): array
	{
		$adet = max(1, min(5, $adet));
		if (self::$konular === null)
		{
			self::$konular = self::topla($adet);
		}
		return self::$konular[$bolum] ?? [];
	}

	/** Bölüm satırındaki son konu, hazır HTML. İçinde görünen bir şey değişince anahtar da değişir. */
	public static function satir(\XF\Template\Templater $t, \XF\Entity\Thread $k): string
	{
		$u = $k->LastPoster;
		$d = \XF::language();
		$ad = md5(serialize([$t->getStyleId(), $d->getId(), $d->getTimeZone()->getName(), $k->thread_id, $k->last_post_id, $k->last_post_date, $k->reply_count, 2, $k->title, $k->prefix_id, $k->last_post_username,
			$u ? [$u->user_id, $u->username, $u->avatar_date, $u->avatar_highdpi, $u->gravatar, $u->display_style_group_id, $u->is_staff, $u->is_banned] : 0]));
		return self::sakla('satir' . $ad, 1800, fn() => (string) $t->renderMacro('public:tb_tema_ek', 'konu', ['t' => $k]));
	}

	protected static function topla(int $adet): array
	{
		$sira = self::sakla('son' . $adet, 60, function () use ($adet)
		{
			$db = \XF::db();
			$agac = $db->fetchAllKeyed("SELECT node_id, lft, rgt FROM xf_node WHERE node_type_id = 'Forum'", 'node_id');
			$s = [];
			foreach ($agac AS $id => $x)
			{
				$s[] = '(SELECT thread_id, node_id, last_post_date FROM xf_thread FORCE INDEX (node_id_last_post_date) WHERE node_id = ' . (int) $id . " AND discussion_state = 'visible' AND discussion_type <> 'redirect' ORDER BY last_post_date DESC LIMIT $adet)";
			}
			return ['agac' => $agac, 'konu' => $s ? $db->fetchAll(implode(' UNION ALL ', $s) . ' ORDER BY last_post_date DESC') : []];
		});
		$uye = \XF::visitor();
		$gor = [];
		foreach ($sira['agac'] AS $id => $x)
		{
			$gor[$id] = $uye->hasNodePermission($id, 'view') && $uye->hasNodePermission($id, 'viewOthers');
		}
		$r = $tum = [];
		foreach ($sira['agac'] AS $id => $a)
		{
			$r[$id] = [];
			foreach ($sira['konu'] AS $k)
			{
				$b = $sira['agac'][$k['node_id']];
				if ($b['lft'] >= $a['lft'] && $b['rgt'] <= $a['rgt'] && $gor[$k['node_id']])
				{
					$r[$id][] = $tum[] = $k['thread_id'];
					if (count($r[$id]) >= $adet)
					{
						break;
					}
				}
			}
		}
		if (!$tum)
		{
			return [];
		}
		$konu = \XF::finder('XF:Thread')->where('thread_id', array_unique($tum))->with(['LastPoster', 'Forum', 'Forum.Node'])->fetch();
		foreach ($r AS &$l)
		{
			$l = array_filter(array_map(fn($i) => $konu[$i] ?? null, $l), fn($t) => $t && $t->canView());
		}
		return $r;
	}

	/** Son saatlerde siteye giren üyeler (gizli olanlar sayılır, adı yazılmaz). */
	public static function gelenler(int $saat, int $adet = 60, string $sira = 'son'): array
	{
		$saat = max(1, min(168, $saat));
		$adet = max(1, min(60, $adet));
		$duzen = ['ad' => 'username', 'mesaj' => 'message_count DESC'][$sira] ?? 'last_activity DESC';
		$v = self::sakla("gelen$saat-$adet-$sira", 300, function () use ($saat, $adet, $duzen)
		{
			$u = \XF::db()->fetchPairs("SELECT user_id, visible FROM xf_user WHERE last_activity > ? AND user_state = 'valid' AND is_banned = 0 ORDER BY $duzen", \XF::$time - $saat * 3600);
			return ['n' => count($u), 'id' => array_slice(array_keys(array_filter($u)), 0, $adet)];
		});
		if (!$v['id'])
		{
			return [];
		}
		return ['saat' => $saat, 'n' => $v['n'], 'uye' => \XF::em()->findByIds('XF:User', $v['id'])->sortByList($v['id'])];
	}

	/** Ana sayfadaki üye sıralaması: her sekmede ilk altı üye (yapay zekâ üyesi hariç) ve bakan üyenin kendi sırası. */
	public static function siralama(): array
	{
		$bot = trim((string) (\XF::options()->tbAsHesap ?? ''));
		$bot = $bot === '' ? 0 : self::sakla('bot-' . md5($bot), 3600, fn() => (int) \XF::db()->fetchOne('SELECT user_id FROM xf_user WHERE username = ?', $bot));
		$sart = "u.user_state = 'valid' AND u.is_banned = 0 AND u.user_id <> " . $bot;
		$alan = ['mesaj' => 'message_count', 'tepki' => 'reaction_score', 'kupa' => 'trophy_points'];
		$konu = "SELECT t.user_id, COUNT(*) AS n FROM xf_thread t INNER JOIN xf_user u ON u.user_id = t.user_id WHERE t.discussion_state = 'visible' AND t.discussion_type <> 'redirect' AND $sart GROUP BY t.user_id";
		$v = self::sakla("sira-$bot", 900, function () use ($sart, $alan, $konu)
		{
			$l = [];
			foreach ($alan AS $k => $a)
			{
				$l[$k] = \XF::db()->fetchPairs("SELECT u.user_id, u.$a FROM xf_user u WHERE $sart AND u.$a > 0 ORDER BY u.$a DESC, u.user_id LIMIT 6");
			}
			$l['konu'] = \XF::db()->fetchPairs("$konu ORDER BY n DESC, t.user_id LIMIT 6");
			return $l;
		});
		$no = [];
		foreach ($v AS $l)
		{
			$no += $l;
		}
		if (!$no)
		{
			return [];
		}
		$b = \XF::visitor();
		$ben = $b->user_id && $b->user_id != $bot ? self::sakla("sira-$bot-{$b->user_id}", 900, function () use ($b, $sart, $alan, $konu)
		{
			$db = \XF::db();
			$l = [];
			foreach ($alan AS $k => $a)
			{
				$l[$k] = $b->$a > 0 ? ['n' => $b->$a, 's' => 1 + $db->fetchOne("SELECT COUNT(*) FROM xf_user u WHERE $sart AND u.$a > ?", $b->$a)] : [];
			}
			$n = (int) $db->fetchOne("SELECT COUNT(*) FROM xf_thread WHERE user_id = ? AND discussion_state = 'visible' AND discussion_type <> 'redirect'", $b->user_id);
			$l['konu'] = $n ? ['n' => $n, 's' => 1 + $db->fetchOne("SELECT COUNT(*) FROM ($konu HAVING n > ?) x", $n)] : [];
			return $l;
		}) : [];
		$uye = \XF::em()->findByIds('XF:User', array_keys($no));
		$c = [];
		foreach (['mesaj' => ['Mesaj', 'mesaj', 'most_messages'], 'tepki' => ['Tepki', 'tepki puanı', 'highest_reaction_score'], 'konu' => ['Konu', 'konu', ''], 'kupa' => ['Kupa', 'kupa puanı', 'most_points']] AS $k => $x)
		{
			$u = [];
			foreach ($v[$k] AS $id => $n)
			{
				isset($uye[$id]) && $u[] = ['u' => $uye[$id], 'n' => (int) $n, 's' => count($u) + 1];
			}
			$u && $c[$k] = ['ad' => $x[0], 'birim' => $x[1], 'sayfa' => $x[2], 'ilk' => array_slice($u, 0, 3), 'kalan' => array_slice($u, 3), 'ben' => $ben[$k] ?? []];
		}
		return $c;
	}

	/** Kategori açık mı: üyenin son seçimi, yoksa ayardaki "başta kapalı" listesi. */
	public static function katAcik(int $no, $tema): bool
	{
		$c = @json_decode((string) \XF::app()->request()->getCookie('toggle'), true);
		if (isset($c["_node-$no"][2]))
		{
			return (bool) $c["_node-$no"][2];
		}
		return !in_array($no, self::liste($tema ? $tema->getProperty('tbKapali') : ''), true);
	}

	/** "3, 7,12" => [3, 7, 12] */
	public static function liste($yazi): array
	{
		return array_values(array_filter(array_map('intval', explode(',', (string) $yazi))));
	}

	/** Üyelik süresine göre çerçeve sınıfı: her eşik bir kenarı renklendirir. */
	public static function cerceve($uye, $tema): string
	{
		if (!$uye instanceof \XF\Entity\User || !$uye->user_id || !$tema || !$tema->getProperty('tbCerceve'))
		{
			return '';
		}
		$gun = (\XF::$time - $uye->register_date) / 86400;
		$n = count(array_filter(self::liste($tema->getProperty('tbCerceveGun')), fn($x) => $gun >= $x));
		if ($uye->is_staff && $tema->getProperty('tbCerceveEkip'))
		{
			$n = 4;
		}
		return 'tbcv tbcv' . min(4, $n);
	}

	/** Sunucu belleğinde kısa süreli saklama; bellek yoksa her seferinde okunur. */
	protected static function sakla(string $ad, int $sure, \Closure $f)
	{
		$bellek = function_exists('apcu_enabled') && apcu_enabled();
		$ad = 'tbtm:' . \XF::config('db')['dbname'] . ':' . $ad;
		$v = $bellek ? apcu_fetch($ad, $var) : null;
		if (empty($var))
		{
			$v = $f();
			$bellek && apcu_store($ad, $v, $sure);
		}
		return $v;
	}
}
