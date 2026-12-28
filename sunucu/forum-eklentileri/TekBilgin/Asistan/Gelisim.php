<?php

namespace TekBilgin\Asistan;

use TekBilgin\Bot\Hafiza;

/** Asistanın seviyesi: her cevap 1, öğrendiği her bilgi 1, çözdüğü her sorun 5 puan. Toplu kapatılan eski konular yalnız cevap sayılır. */
class Gelisim
{
	/** @return array<int, array{0:string,1:int}> ad ve gereken puan */
	public static function seviyeler(): array
	{
		$l = [];
		foreach (preg_split('~\R~', (string) (\XF::options()->tbAsSeviye ?? '')) AS $s)
		{
			$p = array_map('trim', explode('|', $s));
			if (($p[0] ?? '') !== '' && isset($p[1]) && is_numeric($p[1]))
			{
				$l[] = [$p[0], (int) $p[1]];
			}
		}
		usort($l, fn($a, $b) => $a[1] <=> $b[1]);
		return $l ?: [['Çırak', 0]];
	}

	/** Seviyeyle artan güçler; seviye yükselince kendiliğinden açılır */
	protected const GUC = [
		'kaynak' => [4 => 7, 6 => 9, 0 => 5],
		'tazele' => [4 => 2, 6 => 3, 0 => 1],
		'benzer' => [5 => 4, 0 => 2],
		'resim' => [5 => 2, 0 => 1],
		'mesaj' => [6 => 12, 0 => 6],
	];

	/** Profildeki seviye listesinin yazıları. GUC ile aynı kalmalı: burada yazan her şey gerçekten çalışır. */
	protected const YETENEK = [
		1 => ['Cevapsız sorulara cevap yazar', 'Forumdaki ve blogdaki eski konuları okuyup kullanır'],
		2 => ['İnternette, Vikipedi ve GitHub’da araştırır', 'Mesajdaki ekran görüntüsünü okur', 'Çözülen konuyu kapatır, sonraki soruda o çözümü kullanır'],
		3 => ['İstenince kapak ve afiş tasarlar', 'Beğenilen cevaplardan öğrenir, işe yaramayanı bırakır', 'Eskiyen bilgisini her saat kendisi yeniler'],
		4 => ['Her soruda 5 yerine 7 kaynak okur', 'Saatte 2 eski bilgiyi yeniler'],
		5 => ['Benzer sorulardan 2 yerine 4 eski bilgiyi hatırlar', 'Tasarım istenince 2 farklı seçenek çizer'],
		6 => ['Her soruda 9 kaynak okur, saatte 3 bilgiyi yeniler', 'Uzun konularda son 6 yerine 12 mesajı okur'],
	];

	public static function guc(string $ad): int
	{
		$s = self::durum()['seviye'];
		$l = self::GUC[$ad];
		$v = $l[0];
		foreach ($l AS $n => $x)
		{
			if ($n && $s >= $n)
			{
				$v = max($v, $x);
			}
		}
		return $v;
	}

	/** Profil sayfası: seviyeler, yetenekleri ve hangi konuda kaç bilgisi olduğu */
	public static function profil(): array
	{
		$d = self::durum();
		$l = [];
		foreach (self::seviyeler() AS $n => $s)
		{
			$l[] = ['no' => $n + 1, 'ad' => $s[0], 'puan' => $s[1], 'renk' => min(6, $n + 1), 'yetenek' => self::YETENEK[$n + 1] ?? [],
				'hal' => $n + 1 < $d['seviye'] ? 'gecti' : ($n + 1 === $d['seviye'] ? 'simdi' : 'sonra')];
		}
		return $d + ['liste' => $l, 'alan' => $d['alan'] ?? []];
	}

	/** Araştırma sözlerine göre konu başına bilgi sayısı; her bilgi bir konuda sayılır. Sözlerin kendisi gösterilmez. */
	protected static function alanlar(): array
	{
		$k = [
			'ROM, root ve TWRP' => '~\brom\b|roms?\b|root|magisk|twrp|lineage|kernelsu|bootloader|zygisk|\bswap\b|system ext~iu',
			'Samsung' => '~samsung|galaxy|one ?ui|\bsm-~iu',
			'Xiaomi' => '~xiaomi|xioami|redmi|poco|hyperos|miui~iu',
			'Bilgisayar' => '~windows|linux|macos|bilgisayar|laptop|firefox|chrome~iu',
			'Android ve uygulamalar' => '~android|telefon|google|pixel|whatsapp|uygulama~iu',
		];
		$s = array_fill_keys([...array_keys($k), 'Diğer'], 0);
		foreach (\XF::db()->fetchAllColumn('SELECT soru FROM xf_tb_bilgi WHERE puan >= 0') AS $q)
		{
			$ad = 'Diğer';
			foreach ($k AS $a => $r)
			{
				if (preg_match($r, $q))
				{
					$ad = $a;
					break;
				}
			}
			$s[$ad]++;
		}
		arsort($s);
		$en = max(1, max($s));
		$l = [];
		foreach (array_filter($s) AS $a => $n)
		{
			$l[] = ['ad' => $a, 'say' => $n, 'yuzde' => (int) round(100 * $n / $en)];
		}
		return $l;
	}

	public static function durum(): array
	{
		static $r = null;
		if ($r !== null)
		{
			return $r;
		}
		$b = function_exists('apcu_enabled') && apcu_enabled();
		$ad = 'tb-asistan-gelisim2';
		$v = $b ? apcu_fetch($ad) : false;
		if (!is_array($v))
		{
			$db = \XF::db();
			$v = [
				'cevap' => (int) $db->fetchOne("SELECT COUNT(*) FROM xf_tb_asistan WHERE durum = 'yazildi' AND yanit_id > 0"),
				'cozum' => self::cozum(),
				'bilgi' => Hafiza::say(),
				'alan' => self::alanlar(),
			];
			$b && apcu_store($ad, $v, 600);
		}
		$puan = $v['cevap'] + $v['bilgi'] + 5 * $v['cozum'];
		$l = self::seviyeler();
		$n = max(0, count(array_filter($l, fn($x) => $puan >= $x[1])) - 1);
		$son = $l[$n + 1] ?? null;
		return $r = $v + ['puan' => $puan, 'seviye' => $n + 1, 'renk' => min(6, $n + 1), 'ton' => ['#8a4b1d', '#4a6079', '#8a5a00', '#1d6fa5', '#b52b55', '#7424b4'][min(5, $n)], 'ad' => $l[$n][0], 'sonraki' => $son[0] ?? '', 'kalan' => $son ? $son[1] - $puan : 0,
			'yuzde' => $son ? (int) floor(100 * max(0, $puan - $l[$n][1]) / max(1, $son[1] - $l[$n][1])) : 100];
	}

	/** Çözüm olarak seçilen cevapları; eski konuları kapatan kendi cevabı sayılmaz */
	protected static function cozum(): int
	{
		$db = \XF::db();
		return $db->getSchemaManager()->tableExists('xf_tb_destek') ? (int) $db->fetchOne("SELECT COUNT(*) FROM xf_tb_destek d INNER JOIN xf_post p ON p.post_id = d.post_id LEFT JOIN xf_tb_asistan a ON a.thread_id = d.thread_id AND a.tur = 'arsiv' AND a.yanit_id = d.post_id WHERE d.durum = 1 AND d.post_id > 0 AND a.is_id IS NULL AND p.user_id = ? AND p.username = ?", [Sira::hesap()->user_id, Sira::hesap()->user_id ? Sira::hesap()->username : Sira::ad()]) : 0;
	}
}
