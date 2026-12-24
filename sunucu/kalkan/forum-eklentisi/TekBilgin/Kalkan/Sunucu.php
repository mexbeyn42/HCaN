<?php

namespace TekBilgin\Kalkan;

use XF\Template\Templater;

/** Yönetim panelinin ana sayfasındaki "Sunucu durumu" bölümü. Verileri bilgin-kalkan/olcer.php toplar. */
class Sunucu
{
	const UYGULAMA = ['forum' => 'Forum', 'wp' => 'Blog', 'bilgin' => 'Bilgin'];

	public static function renderBolum($icerik, array $params, Templater $templater)
	{
		if (!\XF::visitor()->hasAdminPermission('viewLogs') || !class_exists('TB_Olcer', false))
		{
			return '';
		}
		try
		{
			// Sonuç bir dakika bellekte tutulur; panel ne kadar yenilenirse yenilensin sunucu yeniden ölçülmez.
			$veri = apcu_fetch('tbk:sunucu2');
			if (!is_array($veri))
			{
				$veri = self::getVeri();
				apcu_store('tbk:sunucu2', $veri, 60);
			}
			return $templater->renderTemplate('admin:tb_kalkan_sunucu', $veri);
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Sunucu durumu: ');
			return '';
		}
	}

	protected static function s($x, $o = 0)
	{
		return number_format((float) $x, $o, ',', '.');
	}

	protected static function boy($b)
	{
		foreach (['GB' => 1073741824, 'MB' => 1048576, 'KB' => 1024] AS $a => $k)
		{
			if ($b >= $k)
			{
				return self::s($b / $k, $b / $k < 100 && $a !== 'KB' ? 1 : 0) . ' ' . $a;
			}
		}
		return (int) $b . ' B';
	}

	protected static function sure($sn)
	{
		if ($sn < 60)
		{
			return self::s($sn, $sn < 10 ? 1 : 0) . ' sn';
		}
		return $sn < 3600 ? self::s($sn / 60, $sn < 600 ? 1 : 0) . ' dk' : self::s($sn / 3600, 1) . ' sa';
	}

	protected static function gecen($sn)
	{
		$g = intdiv($sn, 86400);
		return ($g ? $g . ' gün ' : '') . intdiv($sn % 86400, 3600) . ' saat ' . (!$g ? intdiv($sn % 3600, 60) . ' dk' : '');
	}

	protected static function kart($ad, $deger, $alt, $oran = null)
	{
		return ['ad' => $ad, 'deger' => $deger, 'alt' => $alt, 'oran' => $oran === null ? null : max(1, min(100, (int) round($oran * 100))), 'yuksek' => $oran !== null && $oran >= .9];
	}

	public static function getVeri()
	{
		\TB_Olcer::bosalt();
		$o = \TB_Olcer::oku(\TB_Olcer::YOL);
		$boyut = \TB_Olcer::oku(\TB_Olcer::BOY);
		$sinir = \TB_Olcer::oku(TBK_YOL . '/sinir.json');
		$simdi = time();

		// ---- Son 24 saat ve içinde bulunulan saat
		$gunBas = $simdi - 86400;
		$t = $bu = array_fill_keys(array_keys(self::UYGULAMA), ['c' => 0, 'n' => 0, 'w' => 0, 'm' => 0, 'x' => 0, 'h' => 0, 'b' => 0]);
		$bas = max((int) ($o['bas'] ?? $simdi), $gunBas);
		foreach ($o['s'] ?? [] AS $s => $v)
		{
			$s = (string) $s;
			$z = gmmktime((int) substr($s, 8, 2), 0, 0, (int) substr($s, 4, 2), (int) substr($s, 6, 2), (int) substr($s, 0, 4));
			if ($z < $gunBas)
			{
				continue;
			}
			foreach ($t AS $ad => $_)
			{
				foreach ($v[$ad] ?? [] AS $k => $n)
				{
					$t[$ad][$k] = $k === 'x' ? max($t[$ad][$k], $n) : $t[$ad][$k] + $n;
					if ($z > $simdi - 3600)
					{
						$bu[$ad][$k] += $n;
					}
				}
			}
		}
		$sure = max(60, $simdi - $bas);

		$cubuk = function (array $d, $baslik)
		{
			$top = array_sum(array_column($d, 'c'));
			$p = [];
			foreach ($d AS $ad => $k)
			{
				$p[$ad] = ['ad' => self::UYGULAMA[$ad], 'yuzde' => $top ? 100 * $k['c'] / $top : 0];
				$p[$ad]['yazi'] = '%' . self::s($p[$ad]['yuzde'], $p[$ad]['yuzde'] < 10 && $p[$ad]['yuzde'] > 0 ? 1 : 0);
				$p[$ad]['en'] = number_format($p[$ad]['yuzde'], 2, '.', '');
			}
			return ['baslik' => $baslik, 'parca' => $p];
		};

		$satir = function ($ad, callable $f) use ($t)
		{
			$r = ['ad' => $ad, 'd' => []];
			foreach ($t AS $u => $k)
			{
				$r['d'][$u] = $f($k, $u);
			}
			return $r;
		};
		$ort = static function ($k, $a, $b = 1)
		{
			return $k['n'] ? $k[$a] / $k['n'] / $b : null;
		};
		$ya = static function ($x, callable $f)
		{
			return $x === null ? '–' : $f($x);
		};
		$tablo = [
			'İşlemci (CPU)' => [
				$satir('Kullanılan süre', fn($k) => self::sure($k['c'] / 1e6)),
				$satir('Ortalama yük', fn($k) => '%' . self::s($k['c'] / 1e4 / $sure, 1)),
				$satir('İstek başına', fn($k) => $ya($ort($k, 'c', 1000), fn($x) => self::s($x) . ' ms')),
			],
			'Bellek' => [
				$satir('İstek başına', fn($k) => $ya($ort($k, 'm'), fn($x) => self::boy($x * 1024))),
				$satir('En yüksek', fn($k) => $k['x'] ? self::boy($k['x'] * 1024) : '–'),
			],
			'Trafik' => [
				$satir('PHP çalıştıran istek', fn($k) => self::s($k['n'])),
				$satir('Ortalama yanıt süresi', fn($k) => $ya($ort($k, 'w'), fn($x) => self::s($x) . ' ms')),
				$satir('Bütün istekler', fn($k) => self::s($k['h'])),
				$satir('Gönderilen veri', fn($k) => self::boy($k['b'])),
			],
			'Disk' => [
				$satir('Dosyalar', fn($k, $u) => isset($boyut[$u]['disk']) ? self::boy($boyut[$u]['disk']) : '–'),
				$satir('Dosya sayısı', fn($k, $u) => isset($boyut[$u]['dosya']) ? self::s($boyut[$u]['dosya']) : '–'),
				$satir('Veritabanı', fn($k, $u) => isset($boyut[$u]['vt']) ? self::boy($boyut[$u]['vt']) : '–'),
			],
		];

		// ---- Bütün sunucu
		$mem = [];
		if (preg_match_all('/^(\w+):\s+(\d+) kB/m', (string) @file_get_contents('/proc/meminfo'), $m))
		{
			$mem = array_combine($m[1], $m[2]);
		}
		$cekirdek = preg_match_all('/^cpu\d/m', (string) @file_get_contents('/proc/stat'));
		$yuk = sys_getloadavg() ?: [0, 0, 0];
		$disk = (float) @disk_total_space(TBK_YOL);
		$bos = (float) @disk_free_space(TBK_YOL);
		$sunucu = [];
		if ($cekirdek)
		{
			$sunucu[] = self::kart('İşlemci yükü', '%' . self::s(100 * $yuk[0] / $cekirdek), self::s($yuk[0], 1) . ' / ' . $cekirdek . ' çekirdek', $yuk[0] / $cekirdek);
		}
		if (!empty($mem['MemTotal']) && isset($mem['MemAvailable']))
		{
			$dolu = $mem['MemTotal'] - $mem['MemAvailable'];
			$sunucu[] = self::kart('Bellek', '%' . self::s(100 * $dolu / $mem['MemTotal']), self::boy($dolu * 1024) . ' / ' . self::boy($mem['MemTotal'] * 1024), $dolu / $mem['MemTotal']);
		}
		if ($disk)
		{
			$sunucu[] = self::kart('Disk', '%' . self::s(100 * ($disk - $bos) / $disk), self::boy($bos) . ' boş', ($disk - $bos) / $disk);
		}

		// ---- Bu hesap
		$surec = 0;
		$rss = 0;
		foreach (@scandir('/proc') ?: [] AS $p)
		{
			if (ctype_digit($p) && preg_match('/^RssAnon:\s+(\d+)/m', (string) @file_get_contents("/proc/$p/status"), $m))
			{
				$surec++;
				$rss += $m[1] * 1024;
			}
		}
		$hesap = [];
		$cp = array_sum(array_column($t, 'c')) / 1e4 / $sure;
		$hesap[] = self::kart('İşlemci', '%' . self::s($cp, 1), 'bir çekirdeğin payı, 24 saat ort.');
		$sb = $sinir['bellek'] ?? 0;
		$hesap[] = self::kart('Bellek, şu an', self::boy($rss), $sb ? 'sınır ' . self::boy($sb) : '', $sb ? $rss / $sb : null);
		$ss = $sinir['surec'] ?? 0;
		$hesap[] = self::kart('Çalışan işlem', self::s($surec), $ss ? 'sınır ' . $ss : '', $ss ? $surec / $ss : null);
		$hesap[] = self::kart('Toplam disk', self::boy(array_sum(array_column($boyut, 'disk')) + array_sum(array_column($boyut, 'vt'))), 'posta, kayıt ve yedekler ' . self::boy($boyut['diger']['disk'] ?? 0));

		// ---- Ayrıntılar
		$db = \XF::db();
		$g = $db->fetchPairs("SHOW GLOBAL STATUS WHERE Variable_name IN ('Uptime','Questions','Threads_connected','Threads_running','Slow_queries')");
		$g += ['Uptime' => 1, 'Questions' => 0, 'Threads_connected' => 0, 'Threads_running' => 0, 'Slow_queries' => 0];
		$cpu = preg_match('/model name\s*:\s*(.*)/', (string) @file_get_contents('/proc/cpuinfo'), $m) ? preg_replace('/\((R|TM)\)/', '', $m[1]) : '–';
		$ay = [
			'Donanım' => [
				['İşlemci', $cpu],
				['Çekirdek', $cekirdek ?: '–'],
				['Yük (1 / 5 / 15 dk)', implode(' / ', array_map(fn($x) => self::s($x, 1), $yuk))],
				['Takas alanı (swap)', isset($mem['SwapTotal']) ? self::boy(($mem['SwapTotal'] - $mem['SwapFree']) * 1024) . ' / ' . self::boy($mem['SwapTotal'] * 1024) : '–'],
				['Disk', self::boy($disk - $bos) . ' dolu / ' . self::boy($disk)],
				['Kesintisiz çalışma', self::gecen((int) @file_get_contents('/proc/uptime'))],
				['İşletim sistemi', php_uname('s') . ' ' . php_uname('r')],
				['Web sunucusu', $_SERVER['SERVER_SOFTWARE'] ?? '–'],
			],
			'Veritabanı sunucusu' => [
				['Sürüm', $db->fetchOne('SELECT VERSION()')],
				['Kesintisiz çalışma', self::gecen((int) $g['Uptime'])],
				['Saniyede sorgu', self::s($g['Questions'] / max(1, $g['Uptime'])) . ' (bütün siteler)'],
				['Açık bağlantı', $g['Threads_connected'] . ', çalışan ' . $g['Threads_running']],
				['Yavaş sorgu', self::s($g['Slow_queries'])],
			],
		];
		$l = [['PHP sürümü', PHP_VERSION . ' (' . PHP_SAPI . ')'], ['İstek bellek sınırı', ini_get('memory_limit')], ['İstek süre sınırı', ini_get('max_execution_time') . ' sn']];
		$op = function_exists('opcache_get_status') ? @opcache_get_status(false) : false;
		if (is_array($op))
		{
			$om = $op['memory_usage'];
			$l[] = ['OPcache isabeti', '%' . self::s($op['opcache_statistics']['opcache_hit_rate'], 2)];
			$l[] = ['OPcache belleği', self::boy($om['used_memory']) . ' / ' . self::boy($om['used_memory'] + $om['free_memory'] + $om['wasted_memory'])];
			$l[] = ['OPcache\'teki dosya', self::s($op['opcache_statistics']['num_cached_scripts'])];
		}
		$ap = @apcu_sma_info(true);
		if ($ap)
		{
			$at = $ap['num_seg'] * $ap['seg_size'];
			$l[] = ['APCu belleği', self::boy($at - $ap['avail_mem']) . ' / ' . self::boy($at)];
		}
		$ay['PHP ve önbellek'] = $l;

		return [
			'sunucu' => $sunucu,
			'hesap' => $hesap,
			'cubuklar' => [$cubuk($bu, 'Bu saat'), $cubuk($t, 'Son 24 saat')],
			'uygulamalar' => self::UYGULAMA,
			'tablo' => $tablo,
			'ayrinti' => $ay,
			'basla' => $bas > $gunBas + 600 ? (new \DateTime('@' . $bas))->setTimezone(new \DateTimeZone('Europe/Istanbul'))->format('d.m.Y H:i') : '',
			'saat' => (new \DateTime('now', new \DateTimeZone('Europe/Istanbul')))->format('H:i:s'),
		];
	}
}
