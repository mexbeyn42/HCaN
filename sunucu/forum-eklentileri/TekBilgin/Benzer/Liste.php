<?php

namespace TekBilgin\Benzer;

use XF\Entity\Thread;
use XF\Mvc\Entity\Entity;

/** Konunun altındaki dört sekmenin listesi: benzer konular, bölümün en yenileri, en çok okunanları ve en çok yorum alanları. */
class Liste
{
	const ADAY = 18;

	public static function getir(Thread $konu): array
	{
		$o = \XF::options();
		$adet = max(3, min(10, (int) ($o->tbBenzerAdet ?? 6)));
		$n = (int) $konu->node_id;
		$kim = $o->tbBenzerKim ?? 'hepsi';
		if ($kim !== 'hepsi' && ($kim === 'uye') !== (bool) \XF::visitor()->user_id)
		{
			return [];
		}
		if (in_array($n, self::haric('tbBenzerHaric'), true))
		{
			return [];
		}
		$gun = max(7, (int) ($o->tbBenzerGun ?? 90));
		$id = array_filter([
			'benzer' => ($o->tbBenzer1 ?? true) ? self::sakla('b' . $konu->thread_id . '-' . (int) ($o->tbBenzerBolum ?? 0), 1800, fn() => self::benzer($konu)) : [],
			'yeni' => ($o->tbBenzer2 ?? true) ? self::sakla("yeni$n", 600, fn() => self::bolum($n, 'post_date', $gun)) : [],
			'hit' => ($o->tbBenzer3 ?? true) ? self::sakla("hit$n-$gun", 3600, fn() => self::bolum($n, 'view_count', $gun)) : [],
			'yorum' => ($o->tbBenzer4 ?? true) ? self::sakla("yorum$n-$gun", 3600, fn() => self::bolum($n, 'reply_count', $gun)) : [],
		]);
		// Seçilen sekme başa gelir ve açık başlar
		$ilk = $o->tbBenzerIlk ?? 'benzer';
		if (isset($id[$ilk]))
		{
			$id = [$ilk => $id[$ilk]] + $id;
		}
		if (!$id)
		{
			return [];
		}
		$hepsi = array_diff(array_unique(array_merge(...array_values($id))), [$konu->thread_id]);
		if (!$hepsi)
		{
			return [];
		}
		$konular = \XF::finder('XF:Thread')->where('thread_id', $hepsi)->with(['User', 'Forum', 'Forum.Node', 'Forum.Node.Permissions|' . \XF::visitor()->permission_combination_id])->fetch()->filter(fn(Entity $t) => $t->canView());
		$r = [];
		foreach ($id AS $s => $l)
		{
			$ad = [];
			foreach ($l AS $x)
			{
				// Her gün aynı başlıkla açılan haberlerden yalnız biri
				$b = isset($konular[$x]) ? mb_substr(mb_strtolower($konular[$x]->title), 0, 45) : '';
				if ($s === 'benzer' && $b !== '' && ($o->tbBenzerBolum ?? false) && $konular[$x]->node_id !== $n)
				{
					continue;
				}
				if ($b !== '' && !isset($ad[$b]) && count($r[$s] ?? []) < $adet)
				{
					$ad[$b] = true;
					$r[$s][$x] = ['t' => $konular[$x], 'k' => '', 'h' => self::harf($konular[$x]->title)];
				}
			}
		}
		if (!($o->tbBenzerResim ?? true))
		{
			return $r;
		}
		$gor = [];
		foreach ($r AS $l)
		{
			$gor += $l;
		}
		$kapak = self::kapaklar(array_map(fn($x) => $x['t'], $gor));
		foreach ($r AS &$l)
		{
			foreach ($l AS $x => &$v)
			{
				$v['k'] = $kapak[$x] ?? '';
			}
		}
		return $r;
	}

	protected static function haric(string $ayar): array
	{
		return array_map('intval', explode(',', (string) (\XF::options()->$ayar ?? '')));
	}

	/** Önceki ve sonraki konu: ['once' => [t, k, h], 'sonra' => [...]] */
	public static function komsu(Thread $konu): array
	{
		$o = \XF::options();
		$n = (int) $konu->node_id;
		if (!($o->tbOs ?? true) || $konu->discussion_state !== 'visible' || in_array($n, self::haric('tbOsHaric'), true))
		{
			return [];
		}
		$bolum = ($o->tbOsKapsam ?? 'bolum') !== 'forum';
		$mesaj = ($o->tbOsSira ?? 'acilis') === 'mesaj';
		$i = (int) $konu->thread_id;
		$id = self::sakla("ks$i-" . (int) $bolum . (int) $mesaj, 600, function () use ($n, $i, $bolum, $mesaj, $konu)
		{
			// Açılış sırası konu numarasıdır; bir iki aday fazladan alınır ki görülemeyen konu atlanabilsin
			[$alan, $deger] = $mesaj ? ['last_post_date', (int) $konu->last_post_date] : ['thread_id', $i];
			$ortak = "SELECT thread_id FROM xf_thread WHERE discussion_state = 'visible' AND discussion_type <> 'redirect' AND thread_id <> $i" . ($bolum ? " AND node_id = $n" : '');
			$db = \XF::db();
			return ['once' => $db->fetchAllColumn("$ortak AND $alan < $deger ORDER BY $alan DESC LIMIT 4"), 'sonra' => $db->fetchAllColumn("$ortak AND $alan > $deger ORDER BY $alan LIMIT 4")];
		});
		$hepsi = array_merge($id['once'], $id['sonra']);
		if (!$hepsi)
		{
			return [];
		}
		$konular = \XF::finder('XF:Thread')->where('thread_id', $hepsi)->with(['User', 'Forum', 'Forum.Node', 'Forum.Node.Permissions|' . \XF::visitor()->permission_combination_id])->fetch();
		$r = [];
		foreach ($id AS $y => $l)
		{
			foreach ($l AS $x)
			{
				if (isset($konular[$x]) && $konular[$x]->canView())
				{
					$r[$y] = ['t' => $konular[$x], 'k' => '', 'h' => self::harf($konular[$x]->title)];
					break;
				}
			}
		}
		if ($r && ($o->tbOsResim ?? true))
		{
			$t = [];
			foreach ($r AS $v)
			{
				$t[$v['t']->thread_id] = $v['t'];
			}
			$k = self::kapaklar($t);
			foreach ($r AS &$v)
			{
				$v['k'] = $k[$v['t']->thread_id] ?? '';
			}
		}
		return $r;
	}

	/** Resmi olmayan konunun kutusunda duran harf */
	protected static function harf(string $baslik): string
	{
		return mb_strtoupper(mb_substr(preg_replace('~^[^\p{L}\p{N}]+~u', '', $baslik), 0, 1), 'UTF-8');
	}

	/** Sunucu belleğinde kısa süreli saklama; bellek yoksa her seferinde hesaplanır. */
	protected static function sakla(string $ad, int $sure, \Closure $f)
	{
		$bellek = function_exists('apcu_enabled') && apcu_enabled();
		$ad = 'tbbz:' . \XF::config('db')['dbname'] . ':' . $ad;
		$v = $bellek ? apcu_fetch($ad, $var) : null;
		if (empty($var))
		{
			$v = $f();
			$bellek && apcu_store($ad, $v, $sure);
		}
		return $v;
	}

	protected static function bolum(int $n, string $sira, int $gun): array
	{
		$db = \XF::db();
		$s = fn(string $ek) => array_map('intval', $db->fetchAllColumn("SELECT thread_id FROM xf_thread WHERE node_id = ? AND discussion_state = 'visible' AND discussion_type <> 'redirect' $ek ORDER BY $sira DESC LIMIT " . self::ADAY, $n));
		if ($sira === 'post_date')
		{
			return $s('');
		}
		// Kalabalık bölümde ayardaki süre içinin çok okunanları, küçük bölümde bütün zamanlar
		$r = $s('AND post_date > ' . (\XF::$time - $gun * 86400));
		return count($r) >= self::ADAY ? $r : $s('');
	}

	/** Başlık ve etiket yakınlığı. Sonuç tabloda üç gün durur. */
	protected static function benzer(Thread $konu): array
	{
		$db = \XF::db();
		$e = $db->fetchRow('SELECT benzer, tarih FROM xf_tb_benzer WHERE thread_id = ?', $konu->thread_id);
		if ($e && $e['tarih'] > \XF::$time - 3 * 86400)
		{
			return array_map('intval', array_filter(explode(',', $e['benzer'])));
		}
		$bolum = (\XF::options()->tbBenzerBolum ?? false) ? ' AND node_id = ' . (int) $konu->node_id : '';
		$puan = [];
		$bol = [];
		$ara = self::sorgu($konu->title);
		if ($ara !== '')
		{
			try
			{
				$r = $db->fetchAll("SELECT thread_id, node_id, prefix_id, MATCH(title) AGAINST(? IN BOOLEAN MODE) AS p FROM xf_thread WHERE MATCH(title) AGAINST(? IN BOOLEAN MODE) AND thread_id <> ? AND discussion_state = 'visible' AND discussion_type <> 'redirect'$bolum ORDER BY p DESC LIMIT 40", [$ara, $ara, $konu->thread_id]);
			}
			catch (\XF\Db\Exception $x)
			{
				$r = [];
			}
			$en = $r ? max(0.001, (float) $r[0]['p']) : 1;
			foreach ($r AS $x)
			{
				$puan[$x['thread_id']] = 60 * $x['p'] / $en;
				$bol[$x['thread_id']] = [$x['node_id'], $x['prefix_id']];
			}
		}
		$r = $db->fetchAll("SELECT b.content_id AS thread_id, t.node_id, t.prefix_id, COUNT(*) AS n FROM xf_tag_content a INNER JOIN xf_tag g ON g.tag_id = a.tag_id AND g.use_count < 60 INNER JOIN xf_tag_content b ON b.tag_id = a.tag_id AND b.content_type = 'thread' INNER JOIN xf_thread t ON t.thread_id = b.content_id AND t.discussion_state = 'visible' WHERE a.content_type = 'thread' AND a.content_id = ? AND b.content_id <> ?" . str_replace('node_id', 't.node_id', $bolum) . " GROUP BY b.content_id, t.node_id, t.prefix_id ORDER BY n DESC LIMIT 30", [$konu->thread_id, $konu->thread_id]);
		foreach ($r AS $x)
		{
			$puan[$x['thread_id']] = ($puan[$x['thread_id']] ?? 0) + min(3, $x['n']) * 12;
			$bol[$x['thread_id']] = [$x['node_id'], $x['prefix_id']];
		}
		foreach ($puan AS $i => &$p)
		{
			// Aynı bölüm ve aynı türdeki konu (rehber, haber, ROM) öne geçer
			$p += ($bol[$i][0] == $konu->node_id ? 8 : 0) + ($bol[$i][1] == $konu->prefix_id ? 22 : 0);
		}
		unset($p);
		arsort($puan);
		$id = array_slice(array_keys($puan), 0, self::ADAY);
		$db->query('INSERT INTO xf_tb_benzer (thread_id, benzer, tarih) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE benzer = VALUES(benzer), tarih = VALUES(tarih)', [$konu->thread_id, implode(',', $id), \XF::$time]);
		return $id;
	}

	/** Ekleri değişen Türkçe sözler köküyle aranır: "değiştirilir" => değiş* */
	protected static function sorgu(string $baslik): string
	{
		$dolgu = ['nasıl', 'neden', 'nedir', 'için', 'olan', 'olarak', 'kesin', 'çözüm', 'yöntemleri', 'rehberi', 'detaylı', 'yapılır', 'veya', 'daha', 'gibi', 'yeni', 'oldu', 'son', 'dakika', 'ile', 'the', 'and', 'bir', 'var', 'yok', 'çok', 'her'];
		$s = preg_replace("~['’][\p{L}]+~u", '', mb_strtolower(strtr($baslik, ['İ' => 'i']), 'UTF-8'));
		$k = [];
		foreach (preg_split('~[^\p{L}\p{N}]+~u', $s, -1, PREG_SPLIT_NO_EMPTY) AS $w)
		{
			$u = mb_strlen($w);
			// Çekimli fiiller ("buluşuyor", "açıkladı") konuyu anlatmaz
			if ($u >= 3 && !in_array($w, $dolgu, true) && !preg_match('~(?:[ıiuü]yor(?:lar)?|[aeıiuüçkşt][dt][ıiuü](?:lar|ler)?|[ae]c[ae][kğ][ıi]?)$~u', $w))
			{
				$k[$u > 7 ? mb_substr($w, 0, $u > 10 ? 7 : 6) . '*' : ($u > 5 ? $w . '*' : $w)] = 1;
			}
		}
		return implode(' ', array_slice(array_keys($k), 0, 10));
	}

	/** Kapak: ilk mesajdaki ilk resim. Bulunan adres tabloda saklanır, sayfa başına en çok iki sorgu. */
	protected static function kapaklar(array $konular): array
	{
		if (!$konular)
		{
			return [];
		}
		$id = array_keys($konular);
		sort($id);
		$r = self::sakla('k' . md5(implode(',', $id)), 1800, fn() => self::kapakBul($konular));
		$f = \XF::app()->stringFormatter();
		return array_map(fn($u) => $u !== '' && $u[0] !== '/' ? ($f->getProxiedUrlIfActive('image', $u) ?: $u) : $u, $r);
	}

	protected static function kapakBul(array $konular): array
	{
		$db = \XF::db();
		$id = array_keys($konular);
		$r = $db->fetchPairs('SELECT thread_id, kapak FROM xf_tb_benzer WHERE kapak IS NOT NULL AND kapak_tarih > ' . (\XF::$time - 14 * 86400) . ' AND thread_id IN (' . $db->quote($id) . ')');
		$eksik = array_diff_key($konular, $r);
		if ($eksik)
		{
			$ilk = [];
			foreach ($eksik AS $i => $t)
			{
				$ilk[$t->first_post_id] = $i;
			}
			$bul = [];
			foreach (\XF::finder('XF:Attachment')->with('Data', true)->where(['content_type' => 'post', 'content_id' => array_keys($ilk)])->order('attachment_id')->fetch() AS $a)
			{
				$t = $ilk[$a->content_id];
				if (!isset($bul[$t]) && $a->has_thumbnail)
				{
					$bul[$t] = (string) $a->thumbnail_url;
				}
			}
			$kalan = array_diff_key(array_flip($ilk), $bul);
			if ($kalan)
			{
				foreach ($db->fetchPairs('SELECT thread_id, LEFT(message, 5000) FROM xf_post WHERE post_id IN (' . $db->quote($kalan) . ')') AS $t => $m)
				{
					if (preg_match('~\[IMG[^\]]*\]\s*(https://[^\s\[\]"<>]{8,450})\s*\[/IMG\]~i', $m, $x))
					{
						// Haber kaynağı küçük boy verebiliyorsa küçüğü istenir
						$bul[$t] = preg_replace('~([?&](?:width|w)=)\d{3,4}~', '${1}240', html_entity_decode($x[1]));
					}
				}
			}
			$deger = [];
			foreach ($eksik AS $i => $t)
			{
				$r[$i] = $bul[$i] ?? '';
				$deger[] = '(' . (int) $i . ", '', 0, " . $db->quote($r[$i]) . ', ' . \XF::$time . ')';
			}
			$db->query('INSERT INTO xf_tb_benzer (thread_id, benzer, tarih, kapak, kapak_tarih) VALUES ' . implode(',', $deger) . ' ON DUPLICATE KEY UPDATE kapak = VALUES(kapak), kapak_tarih = VALUES(kapak_tarih)');
		}
		return $r;
	}
}
