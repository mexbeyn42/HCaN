<?php

namespace TekBilgin\Destek;

use XF\Entity\Thread;

/**
 * Destek bölümlerinde her konu bir türle (Sorun, Destek, Yardım, Soru) açılır, bitince ön eki Çözüldü olur.
 * Konunun ön eki tek doğrudur; xf_tb_destek yalnız ilk türü ve kapanış bilgisini saklar.
 */
class Destek
{
	const TUR = [
		'sorun' => ['Sorun', ['s' => 'triangle-alert', 'z' => '#c62828', 'y' => '#ffffff'], 21],
		'destek' => ['Destek', ['s' => 'headphones', 'z' => '#15508f', 'y' => '#ffffff'], 22],
		'yardim' => ['Yardım', ['s' => 'life-buoy', 'z' => '#b45309', 'y' => '#ffffff'], 23],
		'soru' => ['Soru', ['s' => 'circle-help', 'z' => '#5b3fd1', 'y' => '#ffffff'], 23],
		'cozuldu' => ['Çözüldü', ['s' => 'circle-check', 'z' => '#1b7a2b', 'y' => '#ffffff'], 24],
	];

	/** Ön eki değiştiren kim: [sahip|yetkili|asistan, üye numarası, çözüm mesajı] */
	protected static ?array $kim = null;

	/** @return int[] */
	public static function bolumler(): array
	{
		return array_values(array_filter(array_map('intval', explode(',', (string) (\XF::options()->tbDsBolum ?? '')))));
	}

	public static function icinde(int $bolum): bool
	{
		return in_array($bolum, self::bolumler(), true);
	}

	/** @return array<string,int> tür => ön ek numarası */
	public static function onekler(): array
	{
		preg_match_all('~(\w+)\s*=\s*(\d+)~', (string) (\XF::options()->tbDsOnek ?? ''), $m);
		return array_map('intval', array_intersect_key(array_combine($m[1], $m[2]), self::TUR));
	}

	public static function cozuk(Thread $k): bool
	{
		$c = self::onekler()['cozuldu'] ?? 0;
		return $c && $k->prefix_id === $c;
	}

	/** Konuyu kapatıp açabilenler: konuyu açan üye ve bölüm yetkilileri */
	public static function yetki(Thread $k): bool
	{
		$v = \XF::visitor();
		return $v->user_id && self::icinde($k->node_id) && $k->discussion_state === 'visible'
			&& ($v->user_id === $k->user_id || $v->hasNodePermission($k->node_id, 'manageAnyThread'));
	}

	public static function coz(Thread $k, string $kim, int $uye, int $mesaj = 0): bool
	{
		$c = self::onekler()['cozuldu'] ?? 0;
		if (!$c || !self::icinde($k->node_id) || $k->prefix_id === $c)
		{
			return false;
		}
		self::degistir($k, $c, [$kim, $uye, $mesaj]);
		// İnsan, asistanın cevabını çözüm seçtiyse asistanın o konudaki araştırması değer kazanır
		if ($kim !== 'asistan' && $mesaj && class_exists(\TekBilgin\Asistan\Sira::class) && class_exists(\TekBilgin\Bot\Hafiza::class)
			&& ($p = \XF::em()->find('XF:Post', $mesaj)) && \TekBilgin\Asistan\Sira::kendisi($p->user_id, $p->username))
		{
			\TekBilgin\Bot\Hafiza::puan($k->thread_id, 2);
		}
		return true;
	}

	public static function ac(Thread $k, string $kim, int $uye): bool
	{
		if (!self::cozuk($k))
		{
			return false;
		}
		$o = self::onekler();
		$tur = (int) \XF::db()->fetchOne('SELECT tur FROM xf_tb_destek WHERE thread_id = ?', $k->thread_id);
		return self::degistir($k, in_array($tur, $o, true) && $tur !== $o['cozuldu'] ? $tur : $o['yardim'], [$kim, $uye, 0]);
	}

	protected static function degistir(Thread $k, int $onek, array $kim): bool
	{
		self::$kim = $kim;
		try
		{
			$k->prefix_id = $onek;
			$k->save();
		}
		finally
		{
			self::$kim = null;
		}
		return true;
	}

	/** Konu kaydedilince çağrılır */
	public static function kayit(Thread $k): void
	{
		$db = \XF::db();
		if (!self::icinde($k->node_id) || $k->discussion_type === 'redirect')
		{
			if ($k->isUpdate() && $k->isChanged('node_id') && self::icinde((int) $k->getExistingValue('node_id')))
			{
				self::sil($k->thread_id);
			}
			return;
		}
		if ($k->isUpdate() && $k->isChanged('discussion_state'))
		{
			self::unut();
		}
		if ($k->isUpdate() && !$k->isChanged(['prefix_id', 'node_id']))
		{
			return;
		}
		$o = self::onekler();
		$tur = array_diff_key($o, ['cozuldu' => 0]);
		if (!isset($o['cozuldu'], $o['yardim']))
		{
			return;
		}
		if ($k->prefix_id === $o['cozuldu'])
		{
			$eski = $k->isUpdate() ? (int) $k->getExistingValue('prefix_id') : 0;
			[$kim, $uye, $mesaj] = self::$kim ?? ['yetkili', \XF::visitor()->user_id, 0];
			$db->query('INSERT INTO xf_tb_destek (thread_id, tur, durum, kim, user_id, tarih, post_id) VALUES (?, ?, 1, ?, ?, ?, ?)
				ON DUPLICATE KEY UPDATE durum = 1, kim = VALUES(kim), user_id = VALUES(user_id), tarih = VALUES(tarih), post_id = VALUES(post_id)',
				[$k->thread_id, in_array($eski, $tur, true) ? $eski : $o['yardim'], $kim, $uye, \XF::$time, $mesaj]);
		}
		else
		{
			$db->query("INSERT INTO xf_tb_destek (thread_id, tur) VALUES (?, ?) ON DUPLICATE KEY UPDATE tur = VALUES(tur), durum = 0, kim = '', user_id = 0, tarih = 0, post_id = 0",
				[$k->thread_id, in_array($k->prefix_id, $tur, true) ? $k->prefix_id : $o['yardim']]);
		}
		self::unut();
	}

	public static function sil(int $konu): void
	{
		\XF::db()->delete('xf_tb_destek', 'thread_id = ?', $konu);
		self::unut();
	}

	protected static function unut(): void
	{
		\XF::runOnce('tbDestek', function ()
		{
			if (function_exists('apcu_enabled') && apcu_enabled())
			{
				apcu_delete('tb-destek');
			}
		});
	}

	/** Konunun üstündeki çubuk */
	public static function durum(Thread $k): array
	{
		static $b = [];
		return $b[$k->thread_id . '-' . $k->prefix_id] ??= self::durumBul($k);
	}

	protected static function durumBul(Thread $k): array
	{
		if (!self::icinde($k->node_id))
		{
			return [];
		}
		$cozuk = self::cozuk($k);
		$r = ['cozuk' => $cozuk, 'yetki' => self::yetki($k), 'sahip' => \XF::visitor()->user_id && \XF::visitor()->user_id === $k->user_id];
		if ($cozuk)
		{
			$x = \XF::db()->fetchRow('SELECT kim, tarih, post_id FROM xf_tb_destek WHERE thread_id = ?', $k->thread_id) ?: ['kim' => '', 'tarih' => 0, 'post_id' => 0];
			$r += ['kim' => ['sahip' => 'Konu sahibi', 'yetkili' => 'Yönetim', 'asistan' => 'Tek Asistan'][$x['kim']] ?? '', 'tarih' => (int) $x['tarih']];
			$r['mesaj'] = $x['post_id'] && \XF::db()->fetchOne("SELECT 1 FROM xf_post WHERE post_id = ? AND thread_id = ? AND message_state = 'visible'", [$x['post_id'], $k->thread_id]) ? (int) $x['post_id'] : 0;
		}
		return $r;
	}

	/** Mesajın altında: 'sec' çözüm düğmesi, 'cozum' konunun çözümü olan mesaj, boşsa hiçbiri */
	public static function mesaj(Thread $k, \XF\Entity\Post $p): string
	{
		if (!self::icinde($k->node_id) || $p->isFirstPost() || $p->message_state !== 'visible')
		{
			return '';
		}
		$d = self::durum($k);
		return $d['cozuk'] ? ($d['mesaj'] === $p->post_id ? 'cozum' : '') : ($d['yetki'] && $p->user_id !== $k->user_id ? 'sec' : '');
	}

	/** Destek Merkezi kutusu: sayılar beş dakika bellekte durur, konu açılıp kapanınca yenilenir */
	public static function ozet(): array
	{
		$b = self::bolumler();
		$o = self::onekler();
		if (!$b || !isset($o['cozuldu']))
		{
			return [];
		}
		$acik = function_exists('apcu_enabled') && apcu_enabled();
		$v = $acik ? apcu_fetch('tb-destek') : false;
		if (!is_array($v))
		{
			$db = \XF::db();
			$ortak = 'FROM xf_tb_destek AS d INNER JOIN xf_thread AS t ON (t.thread_id = d.thread_id) WHERE t.discussion_state = \'visible\' AND t.node_id IN (' . $db->quote($b) . ')';
			$v = ['say' => $db->fetchAll("SELECT d.tur, d.durum, COUNT(*) AS n $ortak GROUP BY d.tur, d.durum"), 'son' => $db->fetchAllColumn("SELECT t.thread_id $ortak AND d.durum = 0 ORDER BY t.last_post_date DESC LIMIT 10")];
			$acik && apcu_store('tb-destek', $v, 300);
		}
		$ad = array_flip($o);
		$r = ['acik' => 0, 'kapali' => 0, 'soru' => $o['soru'] ?? 0, 'tur' => []];
		foreach (array_diff_key(self::TUR, ['cozuldu' => 0]) AS $t => $x)
		{
			$r['tur'][$t] = ['ad' => $x[0], 'simge' => $x[1]['s'], 'renk' => $x[1]['z'], 'acik' => 0, 'kapali' => 0];
		}
		foreach ($v['say'] AS $x)
		{
			$t = $ad[(int) $x['tur']] ?? 'yardim';
			$y = $x['durum'] ? 'kapali' : 'acik';
			$r['tur'][$t][$y] += (int) $x['n'];
			$r[$y] += (int) $x['n'];
		}
		foreach ($r['tur'] AS &$x)
		{
			$x['oran'] = $x['acik'] + $x['kapali'] ? (int) round(100 * $x['kapali'] / ($x['acik'] + $x['kapali'])) : 0;
		}
		unset($x);
		$r['toplam'] = $r['acik'] + $r['kapali'];
		$r['oran'] = $r['toplam'] ? (int) round(100 * $r['kapali'] / $r['toplam']) : 0;
		$i = \XF::visitor()->permission_combination_id;
		$r['son'] = $v['son'] ? \XF::finder('XF:Thread')->where('thread_id', $v['son'])->with(['Forum', 'Forum.Node', "Forum.Node.Permissions|$i"])->fetch()->filter(fn($k) => $k->canView())->sortByList($v['son'])->slice(0, 5) : [];
		$r['bolum'] = \XF::finder('XF:Forum')->where('node_id', $b)->with(['Node', "Node.Permissions|$i"])->fetch()->filter(fn($f) => $f->canView());
		return $r;
	}

	/** Bölümde yeni konunun hazır gelen ön eki: adında Soru geçen bölümde Soru, ötekilerde Yardım */
	protected static function acilis(\XF\Entity\Forum $f, array $o): int
	{
		return preg_match('~\bsoru~iu', $f->title) ? $o['soru'] : $o['yardim'];
	}

	/** Ön ekleri açar, tasarımını verir, bölümlere bağlar. İkinci kez çalışırsa var olanı kullanır. */
	public static function kur(): array
	{
		$o = self::onekler();
		$em = \XF::em();
		foreach (self::TUR AS $t => [$ad, $tasarim, $sira])
		{
			$p = isset($o[$t]) ? $em->find('XF:ThreadPrefix', $o[$t]) : null;
			if (!$p)
			{
				$no = (int) \XF::db()->fetchOne("SELECT SUBSTRING(title, 15) FROM xf_phrase WHERE language_id = 0 AND title LIKE 'thread\\_prefix.%' AND phrase_text = ?", $ad);
				$p = $no ? $em->find('XF:ThreadPrefix', $no) : null;
			}
			if (!$p)
			{
				$p = $em->create('XF:ThreadPrefix');
				$s = $p->getMasterPhrase();
				$s->phrase_text = $ad;
				$p->addCascadedSave($s);
				$p->display_order = $sira;
				$p->save();
			}
			$a = \TekBilgin\Onek\Tasarim::onekAd($p) ?: 'p' . $p->prefix_id;
			$p->css_class = 'xgt_onek_tasarim :' . $a;
			// Çözüldü elle seçilmez: konu sahibi düğmeyle, asistan kendiliğinden kapatır; yetkililer isterse seçer
			$p->allowed_user_group_ids = $t === 'cozuldu' ? [3, 4] : [-1];
			$p->save();
			\TekBilgin\Onek\Tasarim::yaz('onek', $a, \TekBilgin\Onek\Tasarim::temizle($tasarim + ['k' => '', 'h' => '']));
			$o[$t] = $p->prefix_id;
		}
		\XF::repository('XF:Option')->updateOption('tbDsOnek', implode(', ', array_map(fn($t) => "$t={$o[$t]}", array_keys(self::TUR))));
		foreach (self::bolumler() AS $n)
		{
			\XF::repository('XF:ForumPrefix')->updateContentAssociations($n, array_values($o));
			if ($f = $em->find('XF:Forum', $n))
			{
				$f->require_prefix = true;
				$f->default_prefix_id = self::acilis($f, $o);
				$f->save();
			}
		}
		return $o;
	}
}
