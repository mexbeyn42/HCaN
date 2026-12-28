<?php

namespace TekBilgin\Panel;

/**
 * Forumun ne kadar kaynak harcadığını sayar: işlemci süresi, bellek, yanıt süresi, tekil ziyaretçi.
 * Sayaçlar bellekte (APCu) durur, 5 dakikada bir internal_data/tb_panel/olcum.json dosyasına geçer. Hata olursa sessizce vazgeçer.
 */
class Olcer
{
	/** Bu kadar milisaniyeyi aşan istek yavaş sayılır */
	const YAVAS = 3000;

	protected static ?int $ilk = null;

	public static function var(): bool
	{
		return function_exists('apcu_enabled') && apcu_enabled();
	}

	protected static function klasor(): string
	{
		$y = \XF\Util\File::canonicalizePath(\XF::config('internalDataPath')) . '/tb_panel';
		if (!is_dir($y))
		{
			\XF\Util\File::createDirectory($y);
		}
		return $y;
	}

	/** Aynı sunucudaki iki forumun sayaçları karışmasın */
	protected static function on(): string
	{
		static $o = null;
		return $o ??= 'tbp' . substr(md5(\XF::getRootDirectory()), 0, 8) . ':';
	}

	protected static function islemci(): int
	{
		$r = function_exists('getrusage') ? getrusage() : null;
		return $r ? $r['ru_utime.tv_sec'] * 1000000 + $r['ru_utime.tv_usec'] + $r['ru_stime.tv_sec'] * 1000000 + $r['ru_stime.tv_usec'] : 0;
	}

	/** app_setup olayı */
	public static function basla(\XF\App $app): void
	{
		if (self::$ilk !== null || PHP_SAPI === 'cli' || !self::var() || strpos((string) ($_SERVER['REQUEST_URI'] ?? ''), 'tb-panel') !== false)
		{
			return;
		}
		self::$ilk = self::islemci();
		register_shutdown_function([self::class, 'bitir'], $app);
	}

	public static function bitir(\XF\App $app): void
	{
		try
		{
			$o = self::on();
			$s = gmdate('YmdH');
			$ms = (int) ((microtime(true) - ($_SERVER['REQUEST_TIME_FLOAT'] ?? microtime(true))) * 1000);
			$cpu = max(0, self::islemci() - self::$ilk);
			$kod = (int) http_response_code();
			$adres = (string) ($_SERVER['REQUEST_URI'] ?? '') . ($_SERVER['SCRIPT_NAME'] ?? '');
			foreach (['c' => $cpu, 'n' => 1, 'w' => $ms, 'm' => intdiv(memory_get_peak_usage(true), 1024), 'e' => (int) ($kod >= 500)] AS $a => $v)
			{
				$v && apcu_inc("{$o}s:$s:$a", $v, $ok, 7200);
			}
			$tepe = intdiv(memory_get_peak_usage(true), 1024);
			if ($tepe > (int) apcu_fetch("{$o}s:$s:x"))
			{
				apcu_store("{$o}s:$s:x", $tepe, 7200);
			}
			// Zamanlanmış işler ve dosya indirmeleri kendiliğinden uzun sürer; hız ölçümünü bozmasın
			if (!preg_match('~job\.php|attachments/|/ekler?/|download~i', $adres))
			{
				$d = $o . 'd:' . intdiv(time(), 60) . ':';
				apcu_inc($d . 'n', 1, $ok, 3900);
				apcu_inc($d . 'w', max(1, $ms), $ok, 3900);
				apcu_inc($d . 'c', max(1, $cpu), $ok, 3900);
				if ($ms >= self::YAVAS)
				{
					apcu_inc($d . 'y', 1, $ok, 3900);
					apcu_inc("{$o}s:$s:y", 1, $ok, 7200);
					apcu_store($o . 'y:' . ((int) apcu_inc($o . 'ysira', 1, $ok) % 12), [
						'z' => time(), 'u' => 'forum', 'w' => $ms, 'c' => intdiv($cpu, 1000),
						'a' => mb_substr(rawurldecode((string) strtok((string) ($_SERVER['REQUEST_URI'] ?? ''), '?')), 0, 70),
					], 86400);
				}
			}
			if ($app instanceof \XF\Pub\App && ($_SERVER['REQUEST_METHOD'] ?? '') === 'GET' && $kod === 200 && ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === '' && preg_match('~index\.php$~', (string) ($_SERVER['SCRIPT_NAME'] ?? '')))
			{
				self::ziyaret($app, $o);
			}
			if (apcu_add($o . 'bosalt', 1, 300))
			{
				function_exists('litespeed_finish_request') ? litespeed_finish_request() : (function_exists('fastcgi_finish_request') && fastcgi_finish_request());
				self::bosalt();
			}
		}
		catch (\Throwable $e)
		{
		}
	}

	/** Aynı cihaz günde bir kez sayılır. Adres saklanmaz: bir günlük, geri çevrilemeyen özeti yalnız bellekte durur. */
	protected static function ziyaret(\XF\App $app, string $o): void
	{
		$g = (new \DateTime('now', $app->language()->getTimeZone()))->format('Ymd');
		$ajan = (string) ($_SERVER['HTTP_USER_AGENT'] ?? '');
		$tur = $ajan === '' || $app->request()->getRobotName() || preg_match('~bot\b|crawl|spider|curl|wget|python|http-?client~i', $ajan) ? 'bot' : 'insan';
		if ($tur === 'insan')
		{
			apcu_inc("{$o}z:$g:sayfa", 1, $ok, 172800);
		}
		$ozet = substr(hash_hmac('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $ajan, $app->config('globalSalt') . $g), 0, 20);
		if (apcu_add("{$o}t:$g:$ozet", 1, 90000))
		{
			apcu_inc("{$o}z:$g:$tur", 1, $ok, 172800);
		}
		$uye = (int) \XF::visitor()->user_id;
		if ($uye && apcu_add("{$o}t:$g:u$uye", 1, 90000))
		{
			apcu_inc("{$o}z:$g:uye", 1, $ok, 172800);
		}
	}

	protected static function degistir(string $ad, \Closure $is): void
	{
		$h = @fopen(self::klasor() . "/$ad.json", 'c+');
		if (!$h)
		{
			return;
		}
		if (flock($h, LOCK_EX))
		{
			$d = json_decode((string) stream_get_contents($h), true);
			$j = json_encode($is(is_array($d) ? $d : []));
			if ($j)
			{
				ftruncate($h, 0);
				rewind($h);
				fwrite($h, $j);
			}
			flock($h, LOCK_UN);
		}
		fclose($h);
	}

	/** Bellekteki sayaçları dosyaya geçirir */
	public static function bosalt(): void
	{
		$o = self::on();
		self::degistir('olcum', function (array $d) use ($o)
		{
			foreach (new \APCUIterator('/^' . $o . '[sz]:/') AS $e)
			{
				[, $k, $zaman, $a] = explode(':', $e['key']);
				$v = (int) $e['value'];
				if (!$v)
				{
					continue;
				}
				if ($a === 'x')
				{
					$d['s'][$zaman]['x'] = max($d['s'][$zaman]['x'] ?? 0, $v);
					continue;
				}
				apcu_dec($e['key'], $v);
				$d[$k][$zaman][$a] = ($d[$k][$zaman][$a] ?? 0) + $v;
			}
			$d['bas'] ??= time();
			foreach (['s' => 30, 'z' => 4] AS $k => $n)
			{
				if (isset($d[$k]))
				{
					ksort($d[$k]);
					$d[$k] = array_slice($d[$k], -$n, null, true);
				}
			}
			return $d;
		});
	}

	public static function oku(string $ad): array
	{
		$d = json_decode((string) @file_get_contents(self::klasor() . "/$ad.json"), true);
		return is_array($d) ? $d : [];
	}

	/** Saatlik görev: forum klasörünün ve veritabanının boyutu. Büyük sitelerde 40 saniyede durur, yarım sonuç yazmaz. */
	public static function boyut(): void
	{
		$b = self::oku('boyut');
		if (($b['z'] ?? 0) > time() - 21000)
		{
			return;
		}
		$vt = (int) \XF::db()->fetchOne('SELECT SUM(data_length + index_length) FROM information_schema.tables WHERE table_schema = DATABASE()');
		$bas = microtime(true);
		$disk = $dosya = 0;
		$q = [\XF::getRootDirectory()];
		while ($q)
		{
			$x = array_pop($q);
			foreach (@scandir($x) ?: [] AS $e)
			{
				if ($e === '.' || $e === '..' || !($y = @lstat("$x/$e")))
				{
					continue;
				}
				$disk += $y['blocks'] > 0 ? $y['blocks'] * 512 : $y['size'];
				$dosya++;
				if (($y['mode'] & 0170000) === 0040000)
				{
					$q[] = "$x/$e";
				}
			}
			if (microtime(true) - $bas > 40)
			{
				$disk = $dosya = null;
				break;
			}
		}
		self::degistir('boyut', fn() => array_filter(['vt' => $vt, 'disk' => $disk, 'dosya' => $dosya, 'z' => time()], fn($v) => $v !== null));
	}

	/** Sonuç 4 saniye bellekte durur: panel kaç yerde açık olursa olsun sunucu o kadar sık ölçülür */
	public static function canli(): array
	{
		$o = self::on();
		$r = apcu_fetch($o . 'canli');
		if (is_array($r))
		{
			return $r;
		}
		$z = time();
		$dk = intdiv($z, 60);
		$al = [];
		for ($i = $dk - 59; $i <= $dk; $i++)
		{
			foreach (['n', 'w', 'c', 'y'] AS $k)
			{
				$al[] = "{$o}d:$i:$k";
			}
		}
		$v = apcu_fetch($al) ?: [];
		$d = $yv = [];
		for ($i = $dk - 59; $i <= $dk; $i++)
		{
			$d[] = array_merge([$i], array_map(fn($k) => (int) ($v["{$o}d:$i:$k"] ?? 0), ['n', 'w', 'c', 'y']));
		}
		for ($i = 0; $i < 12; $i++)
		{
			$y = apcu_fetch($o . 'y:' . $i);
			is_array($y) && $yv[] = $y;
		}
		usort($yv, fn($a, $b) => $b['z'] <=> $a['z']);
		// Diske küçük bir yazma: paylaşılan sunucuda takılmanın en sık nedeni disktir
		$t = microtime(true);
		if ($h = @fopen(self::klasor() . '/hiz.tmp', 'c'))
		{
			fwrite($h, (string) $z);
			fflush($h);
			function_exists('fsync') && fsync($h);
			fclose($h);
		}
		$disk = round((microtime(true) - $t) * 1000, 1);
		$st = (string) @file_get_contents('/proc/stat');
		$cpu = preg_match('/^cpu\s+(.*)$/m', $st, $m) ? array_map('intval', explode(' ', trim($m[1]))) : [];
		$mem = preg_match_all('/^(MemTotal|MemAvailable):\s+(\d+)/m', (string) @file_get_contents('/proc/meminfo'), $m) === 2 ? array_combine($m[1], $m[2]) : [];
		$r = [
			'z' => $z, 'dk' => $d, 'yavas' => $yv, 'disk' => $disk,
			'cpu' => $cpu ? [array_sum(array_slice($cpu, 0, 8)), ($cpu[3] ?? 0) + ($cpu[4] ?? 0), $cpu[4] ?? 0] : null,
			'cek' => preg_match_all('/^cpu\d/m', $st),
			'yuk' => round((function_exists('sys_getloadavg') && ($l = sys_getloadavg()) ? $l[0] : 0), 1),
			'mem' => $mem ? round(100 * (1 - $mem['MemAvailable'] / max(1, $mem['MemTotal']))) : null,
		];
		apcu_store($o . 'canli', $r, 4);
		return $r;
	}
}
