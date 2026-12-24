<?php

namespace TekBilgin\Rozet;

use XF\Entity\User;

/** Rozet, puan ve seviye hesabı. Sayılar forumun kendi verisinden gelir; tablo yalnız hazır sonucu tutar. */
class Rozetler
{
	/** anahtar => [ad, açıklama, dört düzeyin eşiği] */
	const ROZET = [
		'm' => ['Söz ustası', 'mesaj', [10, 100, 500, 2000]],
		'k' => ['Yazar', 'konu', [5, 25, 100, 500]],
		'o' => ['Okunan kalem', 'okunma', [1000, 10000, 100000, 1000000]],
		't' => ['Beğenilen', 'tepki puanı', [10, 100, 500, 2500]],
		'v' => ['Takdir eden', 'verilen tepki', [10, 50, 250, 1000]],
		'b' => ['Kâşif', 'farklı bölüm', [3, 10, 20, 40]],
		'c' => ['Çözüm bulan', 'çözüm', [1, 5, 20, 50]],
		'd' => ['Paylaşımcı', 'dosya', [5, 25, 100, 500]],
		'u' => ['Ödül avcısı', 'kupa', [1, 3, 6, 9]],
		'y' => ['Kıdemli', 'yıl', [1, 2, 3, 5]],
	];
	const DUZEY = ['', 'Bronz', 'Gümüş', 'Altın', 'Elmas'];
	const PUAN = [0, 10, 25, 60, 120];
	/** seviye adı => gereken puan */
	const SEVIYE = ['Yeni Üye' => 0, 'Çırak' => 20, 'Kâşif' => 60, 'Usta' => 130, 'Uzman' => 250, 'Bilgin' => 450, 'Baş Bilgin' => 750];

	protected static $gelen = [];

	protected static function duzey(string $k, int $n): int
	{
		return count(array_filter(self::ROZET[$k][2], fn($e) => $n >= $e));
	}

	/** Sayılar JSON olarak: tek üye için bir anahtar sorgusu, aynı sayfada yinelenmez. */
	protected static function veri(User $u): array
	{
		if (!isset(self::$gelen[$u->user_id]))
		{
			self::$gelen[$u->user_id] = json_decode((string) \XF::db()->fetchOne('SELECT veri FROM xf_tb_rozet WHERE user_id = ?', $u->user_id), true) ?: [];
		}
		return self::$gelen[$u->user_id];
	}

	public static function getir($u, bool $kisa = false): array
	{
		if (!$u instanceof User || !$u->user_id)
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
		foreach (self::ROZET AS $k => [$ad, $ac, $esik])
		{
			$n = (int) ($v[$k] ?? 0);
			$d = self::duzey($k, $n);
			$puan += self::PUAN[$d];
			$hedef = $esik[min($d, 3)];
			$r[$k] = ['k' => $k, 'ad' => $ad, 'd' => $d, 'duzey' => self::DUZEY[$d], 'yuzde' => min(100, (int) floor($n * 100 / $hedef)), 'yazi' => ($d < 4 ? $dil->numberFormat($n) . '/' . $dil->numberFormat($hedef) : $dil->numberFormat($n)) . ' ' . $ac];
		}
		$s = self::seviye($puan);
		if ($kisa)
		{
			$r = array_filter($r, fn($x) => $x['d'] > 1);
			usort($r, fn($a, $b) => $b['d'] <=> $a['d']);
			return $s['no'] ? $s + ['rozet' => array_slice($r, 0, 4)] : [];
		}
		return $s + ['puan' => $puan, 'rozet' => $r, 'kazanilan' => count(array_filter($r, fn($x) => $x['d'] > 0)), 'ozel' => self::ozel($u), 'basamak' => self::basamak($puan)];
	}

	protected static function seviye(int $puan): array
	{
		$ad = array_keys(self::SEVIYE);
		$e = array_values(self::SEVIYE);
		$i = count(array_filter($e, fn($x) => $puan >= $x)) - 1;
		$son = $i === count($e) - 1;
		return ['no' => $i, 'seviye' => $ad[$i], 'sonraki' => $son ? '' : $ad[$i + 1], 'kalan' => $son ? 0 : $e[$i + 1] - $puan, 'ilerleme' => $son ? 100 : (int) floor(($puan - $e[$i]) * 100 / ($e[$i + 1] - $e[$i]))];
	}

	protected static function basamak(int $puan): array
	{
		$r = [];
		foreach (array_keys(self::SEVIYE) AS $i => $ad)
		{
			$r[] = ['no' => $i, 'ad' => $ad, 'puan' => self::SEVIYE[$ad], 'var' => $puan >= self::SEVIYE[$ad]];
		}
		return $r;
	}

	/** Kendiliğinden verilen özel rozetler. Grup numaraları ayarlardan okunur. */
	protected static function ozel(User $u): array
	{
		$r = [];
		$g = \XF::options()->tbRozetGrup ?? '3=Kurucu,5=Premium';
		foreach (array_filter(array_map('trim', explode(',', $g))) AS $x)
		{
			[$id, $ad] = array_pad(explode('=', $x, 2), 2, '');
			if ($ad !== '' && $u->isMemberOf((int) $id))
			{
				$r[] = ['ad' => trim($ad), 'k' => (int) $id === 3 ? 'kurucu' : 'premium'];
			}
		}
		if ($u->is_moderator)
		{
			$r[] = ['ad' => 'Moderatör', 'k' => 'moderator'];
		}
		if ($u->user_id <= 100)
		{
			$r[] = ['ad' => 'Öncü üye', 'k' => 'oncu'];
		}
		return $r;
	}

	/** Üyenin en çok okunan konuları (yalnız bakan kişinin görebildikleri). */
	public static function konular($u, int $adet = 5): array
	{
		if (!$u instanceof User || !$u->user_id)
		{
			return [];
		}
		$id = \XF::db()->fetchAllColumn("SELECT thread_id FROM xf_thread WHERE user_id = ? AND discussion_state = 'visible' AND discussion_type <> 'redirect' ORDER BY view_count DESC LIMIT 12", $u->user_id);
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
		foreach (array_chunk($v, 500, true) AS $p)
		{
			$d = [];
			foreach ($p AS $u => $x)
			{
				$puan = 0;
				foreach ($x AS $k => $n)
				{
					$puan += self::PUAN[self::duzey($k, $n)];
				}
				$d[] = '(' . (int) $u . ', ' . $puan . ', ' . $db->quote(json_encode(array_filter($x) ?: ['m' => 0])) . ', ' . \XF::$time . ')';
			}
			$db->query('INSERT INTO xf_tb_rozet (user_id, puan, veri, tarih) VALUES ' . implode(',', $d) . ' ON DUPLICATE KEY UPDATE puan = VALUES(puan), veri = VALUES(veri), tarih = VALUES(tarih)');
		}
		return count($v);
	}
}
