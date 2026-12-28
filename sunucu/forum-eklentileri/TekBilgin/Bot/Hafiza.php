<?php

namespace TekBilgin\Bot;

use XF\Db\Schema\Create;

/**
 * Tek Asistan ile Konu Botu'nun ortak hafızası. Her araştırmanın sonucu burada kalır: aynı şey yeniden
 * sorulunca internete çıkılmaz, benzer soruda eski bulgular da okunur. İşe yarayan araştırmanın puanı artar,
 * konu sahibi "olmadı" derse düşer ve o araştırma bir daha kullanılmaz.
 */
class Hafiza
{
	/** Bu süre içinde aynı sorguda internete yeniden çıkılmaz */
	const TAZE = 7 * 86400;

	/** Benzer soruda en çok bu kadar eski bulguya bakılır */
	const ESKI = 120 * 86400;

	/** Benzer sorudan en çok kaç eski bulgu alınır; Asistan seviyesi yükselince artırır */
	public static int $enBenzer = 2;

	/** @return array<int, array{ad:string,adres:string,metin:string}> */
	public static function ara(string $baslik, string $mesaj, string $kim, int $konu = 0, int $en = 5, int $boy = 2200): array
	{
		$q = Ara::sorgu($baslik, $mesaj);
		if (mb_strlen($q) < 4)
		{
			return [];
		}
		$db = \XF::db();
		$oz = md5(mb_strtolower($q) . "|$en|$boy");
		$var = $db->fetchRow('SELECT bilgi_id, metin, puan, tarih FROM xf_tb_bilgi WHERE ozet = ?', $oz);
		if ($var && $var['puan'] >= 0 && $var['tarih'] > \XF::$time - self::TAZE && ($l = json_decode($var['metin'], true)) && self::dolu($l, $boy))
		{
			$db->query('UPDATE xf_tb_bilgi SET kullanim = kullanim + 1, thread_id = IF(? > 0, ?, thread_id) WHERE bilgi_id = ?', [$konu, $konu, $var['bilgi_id']]);
			return $l;
		}
		$l = Ara::bul($baslik, $mesaj, $en, $boy);
		try
		{
			$l = array_merge($l, array_slice(Resmi::bul($baslik, $mesaj), 0, 4));
		}
		catch (\Throwable $e)
		{
			// Resmî kaynak açılmazsa arama sonuçlarıyla devam edilir
		}
		if ($l && self::dolu($l, $boy))
		{
			$db->query('INSERT INTO xf_tb_bilgi (ozet, soru, metin, kim, thread_id, tarih) VALUES (?, ?, ?, ?, ?, ?)
				ON DUPLICATE KEY UPDATE metin = VALUES(metin), kim = VALUES(kim), thread_id = VALUES(thread_id), tarih = VALUES(tarih), puan = GREATEST(puan, 0)',
				[$oz, mb_substr($q, 0, 250), json_encode($l, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE), $kim, $konu, \XF::$time]);
		}
		$adres = array_column($l, 'adres');
		foreach (self::benzer($q, $oz) AS $x)
		{
			if (!in_array($x['adres'], $adres, true))
			{
				$l[] = $x;
			}
		}
		return $l;
	}

	/** Uzun yazı için toplanan sonuç zayıfsa saklanmaz, sonraki denemede yeniden aranır */
	protected static function dolu(array $l, int $boy): bool
	{
		return $boy <= 3000 || (count(array_unique(array_map(fn($x) => parse_url($x['adres'], PHP_URL_HOST), $l))) > 1 && array_sum(array_map(fn($x) => mb_strlen($x['metin']), $l)) > 3000);
	}

	/** Benzer araştırmalardan en iyi iki sonuç; sözlerin çoğu ortak değilse alınmaz */
	protected static function benzer(string $q, string $oz): array
	{
		$s = fn(string $t) => array_unique(array_filter(explode(' ', mb_strtolower($t)), fn($x) => mb_strlen($x) > 1));
		$a = $s($q);
		$l = [];
		foreach (\XF::db()->fetchAll('SELECT bilgi_id, soru, metin, tarih FROM xf_tb_bilgi WHERE MATCH(soru) AGAINST (?) AND ozet <> ? AND puan >= 0 AND tarih > ? ORDER BY puan DESC, MATCH(soru) AGAINST (?) DESC LIMIT 12', [implode(' ', $a), $oz, \XF::$time - self::ESKI, implode(' ', $a)]) AS $r)
		{
			$b = $s($r['soru']);
			$o = count(array_intersect($a, $b));
			if ($o >= 2 && $o / max(1, min(count($a), count($b))) >= 0.6 && ($x = json_decode($r['metin'], true)))
			{
				$l[] = ['ad' => $x[0]['ad'] . ', ' . date('Y-m-d', $r['tarih']) . ' tarihinde okundu'] + $x[0];
				if (count($l) >= self::$enBenzer)
				{
					break;
				}
			}
		}
		return $l;
	}

	/** Konudaki araştırma işe yaradı (+) ya da yaramadı (-) */
	public static function puan(int $konu, int $p): void
	{
		if ($konu)
		{
			\XF::db()->query('UPDATE xf_tb_bilgi SET puan = LEAST(50, GREATEST(-5, puan + ?)) WHERE thread_id = ?', [$p, $konu]);
		}
	}

	/** Saatte bir: en çok işe yarayan ama eskiyen bir araştırma internetten yenilenir; yapay zekâ hakkı harcanmaz */
	public static function tazele(int $kac = 1): void
	{
		$db = \XF::db();
		$r = $db->fetchRow("SELECT bilgi_id, soru FROM xf_tb_bilgi WHERE kim = 'asistan' AND tarih < ? AND puan >= 0 AND puan + kullanim > 0 ORDER BY puan + kullanim DESC, tarih LIMIT 1", \XF::$time - self::TAZE);
		if (!$r)
		{
			return;
		}
		$l = Ara::bul($r['soru'], '');
		// Sonuç gelmezse eski bilgi kalır, tarihi ilerlediği için sıra öbürüne geçer
		$db->update('xf_tb_bilgi', ['tarih' => \XF::$time] + ($l ? ['metin' => json_encode($l, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE)] : []), 'bilgi_id = ?', $r['bilgi_id']);
		if ($kac > 1)
		{
			self::tazele($kac - 1);
		}
	}

	/** Günde bir: hiç işe yaramamış eski kayıtlar gider, tablo büyüyüp yük olmaz */
	public static function topla(): void
	{
		\XF::db()->query('DELETE FROM xf_tb_bilgi WHERE tarih < ? AND puan < 1', \XF::$time - 180 * 86400);
	}

	public static function say(): int
	{
		return (int) \XF::db()->fetchOne('SELECT COUNT(*) FROM xf_tb_bilgi WHERE puan >= 0');
	}

	public static function kur(): void
	{
		\XF::db()->getSchemaManager()->createTable('xf_tb_bilgi', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('bilgi_id', 'int')->autoIncrement();
			$t->addColumn('ozet', 'char', 32);
			$t->addColumn('soru', 'varchar', 250);
			$t->addColumn('metin', 'mediumtext');
			$t->addColumn('kim', 'varchar', 10)->setDefault('');
			$t->addColumn('thread_id', 'int')->setDefault(0);
			$t->addColumn('puan', 'int')->unsigned(false)->setDefault(0);
			$t->addColumn('kullanim', 'int')->setDefault(0);
			$t->addColumn('tarih', 'int');
			$t->addUniqueKey('ozet');
			$t->addKey('thread_id');
			$t->addFullTextKey('soru');
		});
	}
}
