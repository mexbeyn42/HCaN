<?php

namespace TekBilgin\Rozet;

use XF\Entity\User;

/** Rozet, puan ve seviye hesabı. Sayılar forumun kendi verisinden gelir; tablo yalnız hazır sonucu tutar. */
class Rozetler
{
	/** Yalnız anahtar listesi; ad, birim ve eşikler yönetimdeki "Rozetler" ayarından okunur */
	const ANAHTAR = ['m', 'k', 'o', 't', 'v', 'b', 'c', 'd', 'u', 'y'];

	protected static $gelen = [];

	/** anahtar => [ad, birim, dört düzeyin eşiği]. Bozuk satır atlanır; hiç satır kalmazsa rozet çıkmaz. */
	public static function liste(): array
	{
		static $r = null;
		if ($r === null)
		{
			$r = [];
			foreach (preg_split('~\R~', (string) (\XF::options()->tbRozetListe ?? '')) AS $s)
			{
				$p = array_map('trim', explode('|', $s));
				$e = array_values(array_filter(array_map(fn($x) => (int) preg_replace('~\D~', '', $x), explode(',', $p[3] ?? ''))));
				sort($e);
				if (in_array($p[0], self::ANAHTAR, true) && ($p[1] ?? '') !== '' && count($e) === 4)
				{
					$r[$p[0]] = [$p[1], $p[2], $e];
				}
			}
		}
		return $r;
	}

	/** Düzey adları; 0: henüz yok */
	public static function duzeyler(): array
	{
		$a = array_map('trim', explode(',', (string) (\XF::options()->tbRozetAdlar ?? '')));
		return array_merge([''], array_map(fn($i) => ($a[$i] ?? '') !== '' ? $a[$i] : ['Bronz', 'Gümüş', 'Altın', 'Elmas'][$i], [0, 1, 2, 3]));
	}

	/** Düzey başına toplam puan */
	protected static function puanlar(): array
	{
		$a = explode(',', (string) (\XF::options()->tbRozetPuanlar ?? ''));
		return array_merge([0], array_map(fn($i) => isset($a[$i]) && is_numeric(trim($a[$i])) ? max(0, (int) $a[$i]) : [10, 25, 60, 120][$i], [0, 1, 2, 3]));
	}

	protected static function duzey(string $k, int $n): int
	{
		$l = self::liste();
		return isset($l[$k]) ? count(array_filter($l[$k][2], fn($e) => $n >= $e)) : 0;
	}

	protected static function bellek(int $u): string
	{
		return 'tbrz:' . \XF::config('db')['dbname'] . ':' . $u;
	}

	/** Sayılar JSON olarak. Sunucu belleğinde 15 dakika durur: konu sayfasında her yazar için ayrı sorgu yapılmaz. */
	protected static function veri(User $u): array
	{
		if (!isset(self::$gelen[$u->user_id]))
		{
			$b = function_exists('apcu_enabled') && apcu_enabled();
			$v = $b ? apcu_fetch(self::bellek($u->user_id), $var) : null;
			if (empty($var))
			{
				$v = json_decode((string) \XF::db()->fetchOne('SELECT veri FROM xf_tb_rozet WHERE user_id = ?', $u->user_id), true) ?: [];
				$b && apcu_store(self::bellek($u->user_id), $v, 900);
			}
			self::$gelen[$u->user_id] = $v;
		}
		return self::$gelen[$u->user_id];
	}

	public static function getir($u, bool $kisa = false): array
	{
		$adet = (int) (\XF::options()->tbRozetMini ?? 4);
		if (!$u instanceof User || !$u->user_id || ($kisa && $adet < 1))
		{
			return [];
		}
		$v = self::veri($u);
		if (!$v && !$kisa)
		{
			self::hesapla([$u->user_id]);
			unset(self::$gelen[$u->user_id]);
			$v = self::veri($u);
		}
		if (!$v)
		{
			return [];
		}
		$dil = \XF::language();
		$r = [];
		$puan = 0;
		$adlar = self::duzeyler();
		$puanlar = self::puanlar();
		foreach (self::liste() AS $k => [$ad, $ac, $esik])
		{
			$n = (int) ($v[$k] ?? 0);
			$d = self::duzey($k, $n);
			$puan += $puanlar[$d];
			$hedef = $esik[min($d, 3)];
			$r[$k] = ['k' => $k, 'ad' => $ad, 'd' => $d, 'duzey' => $adlar[$d], 'yuzde' => min(100, (int) floor($n * 100 / $hedef)), 'yazi' => ($d < 4 ? $dil->numberFormat($n) . '/' . $dil->numberFormat($hedef) : $dil->numberFormat($n)) . ' ' . $ac];
		}
		if ($kisa)
		{
			$en = (int) (\XF::options()->tbRozetDuzey ?? 2);
			$r = array_filter($r, fn($x) => $x['d'] >= $en);
			usort($r, fn($a, $b) => $b['d'] <=> $a['d']);
			return array_slice($r, 0, $adet);
		}
		return ['puan' => $puan, 'rozet' => $r, 'ilk' => $adlar[1], 'kazanilan' => count(array_filter($r, fn($x) => $x['d'] > 0))];
	}

	/** Üyenin en çok okunan konuları (yalnız bakan kişinin görebildikleri). */
	public static function konular($u, int $adet = 5): array
	{
		if (!$u instanceof User || !$u->user_id)
		{
			return [];
		}
		$id = \XF::db()->fetchAllColumn("SELECT thread_id FROM xf_thread WHERE user_id = ? AND discussion_state = 'visible' AND discussion_type <> 'redirect' ORDER BY view_count DESC LIMIT " . ($adet * 2 + 5), $u->user_id);
		if (!$id)
		{
			return [];
		}
		return \XF::finder('XF:Thread')->where('thread_id', $id)->with(['Forum', 'Forum.Node', 'Forum.Node.Permissions|' . \XF::visitor()->permission_combination_id])->order('view_count', 'DESC')->fetch()->filter(fn($t) => $t->canView())->slice(0, $adet)->toArray();
	}

	/** Toplu hesap. $id boşsa bütün üyeler. */
	public static function hesapla(array $id = []): int
	{
		$db = \XF::db();
		$ne = fn(string $s) => $id ? " AND $s IN (" . $db->quote($id) . ')' : '';
		$v = [];
		foreach ($db->fetchAll("SELECT user_id, message_count AS m, reaction_score AS t, question_solution_count AS c, FLOOR((? - register_date) / 31557600) AS y FROM xf_user WHERE user_state = 'valid'" . $ne('user_id'), \XF::$time) AS $r)
		{
			$v[$r['user_id']] = ['m' => (int) $r['m'], 't' => max(0, (int) $r['t']), 'c' => (int) $r['c'], 'y' => (int) $r['y']];
		}
		$ek = [
			"SELECT user_id, COUNT(*) AS k, COUNT(DISTINCT node_id) AS b, SUM(view_count) AS o FROM xf_thread WHERE discussion_state = 'visible' AND user_id > 0" . $ne('user_id') . ' GROUP BY user_id',
			'SELECT reaction_user_id AS user_id, COUNT(*) AS v FROM xf_reaction_content WHERE reaction_user_id > 0' . $ne('reaction_user_id') . ' GROUP BY reaction_user_id',
			'SELECT user_id, COUNT(*) AS d FROM xf_attachment_data WHERE attach_count > 0 AND user_id > 0' . $ne('user_id') . ' GROUP BY user_id',
			'SELECT user_id, COUNT(*) AS u FROM xf_user_trophy WHERE user_id > 0' . $ne('user_id') . ' GROUP BY user_id',
		];
		// Tek Destek'te çözüm seçilen cevaplar; asistanın toplu kapattığı eski konular sayılmaz
		$sm = $db->getSchemaManager();
		if ($sm->tableExists('xf_tb_destek') && $sm->tableExists('xf_tb_asistan'))
		{
			foreach ($db->fetchPairs("SELECT p.user_id, COUNT(*) FROM xf_tb_destek d INNER JOIN xf_post p ON p.post_id = d.post_id LEFT JOIN xf_tb_asistan a ON a.thread_id = d.thread_id AND a.tur = 'arsiv' AND a.yanit_id = d.post_id WHERE d.durum = 1 AND d.post_id > 0 AND a.is_id IS NULL AND p.user_id > 0" . $ne('p.user_id') . ' GROUP BY p.user_id') AS $u => $n)
			{
				isset($v[$u]) && $v[$u]['c'] += (int) $n;
			}
		}
		foreach ($ek AS $s)
		{
			foreach ($db->fetchAll($s) AS $r)
			{
				$u = $r['user_id'];
				unset($r['user_id']);
				if (isset($v[$u]))
				{
					$v[$u] += array_map('intval', $r);
				}
			}
		}
		$puanlar = self::puanlar();
		foreach (array_chunk($v, 500, true) AS $p)
		{
			$d = [];
			foreach ($p AS $u => $x)
			{
				$puan = 0;
				foreach ($x AS $k => $n)
				{
					$puan += $puanlar[self::duzey($k, $n)];
				}
				$d[] = '(' . (int) $u . ', ' . $puan . ', ' . $db->quote(json_encode(array_filter($x) ?: ['m' => 0])) . ', ' . \XF::$time . ')';
			}
			$db->query('INSERT INTO xf_tb_rozet (user_id, puan, veri, tarih) VALUES ' . implode(',', $d) . ' ON DUPLICATE KEY UPDATE puan = VALUES(puan), veri = VALUES(veri), tarih = VALUES(tarih)');
		}
		if ($id && function_exists('apcu_enabled') && apcu_enabled())
		{
			apcu_delete(array_map([self::class, 'bellek'], $id));
		}
		return count($v);
	}
}
