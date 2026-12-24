<?php
/**
 * Tek Bilgin ölçer — forum, WordPress ve Bilgin'in ne kadar kaynak harcadığını sayar.
 * Her PHP isteğinin gerçek işlemci süresi, bellek tepesi ve süresi bellekte (APCu) toplanır, 5 dakikada bir olcum.json'a yazılır (yalnız son 30 saat tutulur).
 * Trafik ve tekil ziyaretçiler (ziyaret.php) erişim kaydının yalnız yeni gelen bölümünden okunur. Hata olursa sessizce vazgeçer, siteyi etkilemez.
 * Son bir saatin hızı dakika dakika yalnız bellekte durur; panel canli() yanıtını XenForo açılmadan alır, bu yüzden canlı izleme sunucuyu yormaz.
 */
if ( class_exists( 'TB_Olcer', false ) ) {
	return;
}

final class TB_Olcer {
	const YOL    = __DIR__ . '/olcum.json';
	const BOY    = __DIR__ . '/boyut.json';
	const YAVAS  = 3000;     // Bu kadar milisaniyeyi aşan istek yavaş sayılır.
	const PARCA  = 12582912; // Erişim kaydından bir seferde en çok 12 MB okunur.
	private static $ad = '';
	private static $ilk;

	static function basla( $ad ) {
		if ( '' !== self::$ad ) {
			return;
		}
		self::$ad  = $ad;
		self::$ilk = self::islemci();
		register_shutdown_function( array( __CLASS__, 'bitir' ) );
	}

	private static function islemci() {
		$r = getrusage();
		return $r['ru_utime.tv_sec'] * 1000000 + $r['ru_utime.tv_usec'] + $r['ru_stime.tv_sec'] * 1000000 + $r['ru_stime.tv_usec'];
	}

	/** İki kez çalışır: ikincisi sıranın sonuna eklenir ki uygulamanın kapanış işleri de sayılsın. */
	static function bitir( $son = false ) {
		try {
			$c         = self::islemci();
			$fark      = max( 0, $c - self::$ilk );
			self::$ilk = $c;
			$k         = array( 'c' => $fark );
			if ( ! $son ) {
				$k += array(
					'n' => 1,
					'w' => (int) ( ( microtime( true ) - $_SERVER['REQUEST_TIME_FLOAT'] ) * 1000 ),
					'm' => intdiv( memory_get_peak_usage( true ), 1024 ),
				);
			}
			$s = gmdate( 'YmdH' );
			$apcu = function_exists( 'apcu_enabled' ) && apcu_enabled();
			// Zamanlanmış işler ve dosya indirmeleri kendiliğinden uzun sürer; hız ölçümünü bozmasın.
			if ( ! $son && $apcu && ! preg_match( '~wp-cron|/cron\.php|job\.php|attachments/|/ekler?/|download|indir~i', (string) ( $_SERVER['REQUEST_URI'] ?? '' ) . ( $_SERVER['SCRIPT_NAME'] ?? '' ) ) ) {
				self::hiz( $k, $s );
			}
			if ( $apcu ) {
				foreach ( $k as $a => $v ) {
					apcu_inc( "tbo:$s:" . self::$ad . ":$a", $v, $ok, 7200 );
				}
				if ( isset( $k['m'] ) && $k['m'] > (int) apcu_fetch( "tbo:$s:" . self::$ad . ':x' ) ) {
					apcu_store( "tbo:$s:" . self::$ad . ':x', $k['m'], 7200 );
				}
				if ( $son && apcu_add( 'tbk:olcbos', 1, 300 ) ) {
					if ( function_exists( 'litespeed_finish_request' ) ) {
						litespeed_finish_request();
					}
					self::bosalt();
				}
			} else {
				if ( isset( $k['m'] ) ) {
					$k['x'] = $k['m'];
				}
				self::degistir( self::YOL, static function ( $d ) use ( $k, $s ) {
					return self::ekle( $d, $s, self::$ad, $k );
				} );
			}
			if ( ! $son ) {
				register_shutdown_function( array( __CLASS__, 'bitir' ), true );
			}
		} catch ( Throwable $h ) {
			error_log( 'Ölçer: ' . $h->getMessage() );
		}
	}

	/** Dakikalık hız sayaçları ve son yavaş istekler (yalnız bellekte). */
	private static function hiz( $k, $s ) {
		$o   = 'tbd:' . intdiv( time(), 60 ) . ':' . self::$ad . ':';
		$kod = (int) http_response_code();
		apcu_inc( $o . 'n', 1, $ok, 3900 );
		apcu_inc( $o . 'w', $k['w'], $ok, 3900 );
		apcu_inc( $o . 'c', $k['c'], $ok, 3900 );
		if ( $kod >= 500 ) {
			apcu_inc( "tbo:$s:" . self::$ad . ':e', 1, $ok, 7200 );
		}
		if ( $k['w'] >= self::YAVAS ) {
			apcu_inc( $o . 'y', 1, $ok, 3900 );
			apcu_inc( "tbo:$s:" . self::$ad . ':y', 1, $ok, 7200 );
			apcu_store( 'tbd:y:' . ( (int) apcu_inc( 'tbd:ysira', 1, $ok ) % 12 ), array(
				'z' => time(),
				'u' => self::$ad,
				'a' => mb_substr( rawurldecode( strtok( (string) ( $_SERVER['REQUEST_URI'] ?? '' ), '?' ) ), 0, 70 ),
				'w' => $k['w'],
				'c' => intdiv( $k['c'], 1000 ),
			), 86400 );
		}
	}

	// ---- Canlı durum ----------------------------------------------------

	static function canli_jeton() {
		$z = time() + 3600;
		return $z . '.' . TB_Kalkan::imza( 'canli|' . $z . '|' . TB_Kalkan::ag( (string) $_SERVER['REMOTE_ADDR'] ) );
	}

	/** Yalnız panelin verdiği, bir saat geçerli jetonla yanıt verir. */
	static function canli_yanit() {
		$j = explode( '.', (string) $_GET['tbcanli'] ) + array( 1 => '' );
		$ok = (int) $j[0] > time() && hash_equals( TB_Kalkan::imza( 'canli|' . (int) $j[0] . '|' . TB_Kalkan::ag( (string) ( $_SERVER['REMOTE_ADDR'] ?? '' ) ) ), $j[1] );
		http_response_code( $ok ? 200 : 403 );
		header( 'Content-Type: application/json; charset=utf-8' );
		header( 'Cache-Control: no-store, private' );
		header( 'X-LiteSpeed-Cache-Control: no-cache' );
		echo $ok ? json_encode( self::canli(), JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE ) : '{}';
		exit;
	}

	/** Sonuç 4 saniye bellekte durur: panel kaç yerde açık olursa olsun sunucu o kadar sık ölçülür. */
	static function canli() {
		$r = apcu_fetch( 'tbd:canli' );
		if ( is_array( $r ) ) {
			return $r;
		}
		$z   = time();
		$dk  = intdiv( $z, 60 );
		$al  = array();
		$uyg = array( 'forum', 'wp', 'bilgin' );
		for ( $i = $dk - 59; $i <= $dk; $i++ ) {
			foreach ( $uyg as $a ) {
				foreach ( array( 'n', 'w', 'c', 'y' ) as $k ) {
					$al[] = "tbd:$i:$a:$k";
				}
			}
		}
		$v = apcu_fetch( $al ) ?: array();
		$d = array();
		for ( $i = $dk - 59; $i <= $dk; $i++ ) {
			$s = array( $i );
			foreach ( $uyg as $a ) {
				foreach ( array( 'n', 'w', 'c', 'y' ) as $k ) {
					$s[] = (int) ( $v[ "tbd:$i:$a:$k" ] ?? 0 );
				}
			}
			$d[] = $s;
		}
		$yv = array();
		for ( $i = 0; $i < 12; $i++ ) {
			$y = apcu_fetch( 'tbd:y:' . $i );
			if ( is_array( $y ) ) {
				$yv[] = $y;
			}
		}
		usort( $yv, static function ( $a, $b ) {
			return $b['z'] <=> $a['z'];
		} );
		// Diske küçük bir yazma: paylaşılan sunucuda takılmanın en sık nedeni disktir.
		$t = microtime( true );
		$h = @fopen( __DIR__ . '/hiz.tmp', 'c' );
		if ( $h ) {
			fwrite( $h, (string) $z );
			fflush( $h );
			if ( function_exists( 'fsync' ) ) {
				fsync( $h );
			}
			fclose( $h );
		}
		$disk = round( ( microtime( true ) - $t ) * 1000, 1 );
		$st   = (string) @file_get_contents( '/proc/stat' );
		$cpu  = preg_match( '/^cpu\s+(.*)$/m', $st, $m ) ? array_map( 'intval', explode( ' ', trim( $m[1] ) ) ) : array();
		$mem  = preg_match_all( '/^(MemTotal|MemAvailable):\s+(\d+)/m', (string) @file_get_contents( '/proc/meminfo' ), $m ) === 2 ? array_combine( $m[1], $m[2] ) : array();
		$r    = array(
			'z'     => $z,
			'dk'    => $d,
			'yavas' => $yv,
			'disk'  => $disk,
			'cpu'   => $cpu ? array( array_sum( array_slice( $cpu, 0, 8 ) ), ( $cpu[3] ?? 0 ) + ( $cpu[4] ?? 0 ), $cpu[4] ?? 0 ) : null, // toplam, boş, disk bekleme
			'cek'   => preg_match_all( '/^cpu\d/m', $st ),
			'yuk'   => round( ( sys_getloadavg() ?: array( 0 ) )[0], 1 ),
			'mem'   => $mem ? round( 100 * ( 1 - $mem['MemAvailable'] / max( 1, $mem['MemTotal'] ) ) ) : null,
		);
		apcu_store( 'tbd:canli', $r, 4 );
		return $r;
	}

	private static function ekle( $d, $s, $ad, $k ) {
		foreach ( $k as $a => $v ) {
			$e = $d['s'][ $s ][ $ad ][ $a ] ?? 0;
			$d['s'][ $s ][ $ad ][ $a ] = 'x' === $a ? max( $e, $v ) : $e + $v;
		}
		return $d;
	}

	private static function degistir( $yol, $is ) {
		$h = @fopen( $yol, 'c+' );
		if ( ! $h ) {
			return;
		}
		if ( flock( $h, LOCK_EX ) ) {
			$d = json_decode( (string) stream_get_contents( $h ), true );
			$d = $is( is_array( $d ) ? $d : array() );
			$j = json_encode( $d );
			if ( $j ) {
				ftruncate( $h, 0 );
				rewind( $h );
				fwrite( $h, $j );
				fflush( $h );
			}
			flock( $h, LOCK_UN );
		}
		fclose( $h );
	}

	/** Bellekteki sayaçları ve erişim kaydının yeni satırlarını dosyaya geçirir. */
	static function bosalt() {
		self::degistir( self::YOL, static function ( $d ) {
			foreach ( new APCUIterator( '/^tbo:/' ) as $e ) {
				list( , $s, $ad, $a ) = explode( ':', $e['key'] );
				$v = (int) $e['value'];
				if ( 'x' !== $a && $v ) {
					apcu_dec( $e['key'], $v );
				}
				if ( $v ) {
					$d = self::ekle( $d, $s, $ad, array( $a => $v ) );
				}
			}
			$d['bas'] ??= time();
			$d = self::trafik( $d );
			if ( isset( $d['s'] ) ) {
				ksort( $d['s'] );
				$d['s'] = array_slice( $d['s'], -30, null, true );
			}
			return $d;
		} );
	}

	/** Erişim kayıtlarının yeni satırları: ana kayıtta uygulama adresin başından anlaşılır, Bilgin'in kendi kaydı ayrıdır. */
	private static function trafik( $d ) {
		$ziyaret = null;
		if ( is_file( __DIR__ . '/ziyaret.php' ) ) {
			require_once __DIR__ . '/ziyaret.php';
			$ziyaret = new TB_Ziyaret();
		}
		foreach ( glob( dirname( __DIR__ ) . '/access-logs/*-ssl_log' ) ?: array() as $f ) {
			$ad  = basename( $f );
			$boy = (int) @filesize( $f );
			$yer = (int) ( $d['kayitlar'][ $ad ] ?? 0 );
			$h   = @fopen( $f, 'r' );
			if ( ! $h ) {
				continue;
			}
			$yer = $yer > $boy ? 0 : $yer;
			fseek( $h, $yer );
			list( $d, $okunan ) = self::satirlar( $d, $h, min( self::PARCA, $boy - $yer ), 0 === strpos( $ad, 'bilgin.' ), $ziyaret );
			fclose( $h );
			$d['kayitlar'][ $ad ] = $yer + $okunan;
		}
		unset( $d['kayit'] );
		if ( $ziyaret ) {
			$d['ziyaret'] = $ziyaret->kapat( $d['ziyaret'] ?? array() );
		}
		return $d;
	}

	/** Açık kayıttan en çok $boy bayt okur; [veri, okunan bayt] döner. */
	static function satirlar( $d, $h, $boy, $bilgin, $ziyaret, $gun = '' ) {
		static $gz = array();
		$n = 0;
		$t = array();
		while ( $n < $boy && false !== ( $r = fgets( $h ) ) ) {
			if ( "\n" !== substr( $r, -1 ) ) {
				break; // Yarım satır bir sonraki sefere kalır.
			}
			$n += strlen( $r );
			if ( '' !== $gun && false === strpos( $r, $gun ) ) {
				continue;
			}
			if ( ! preg_match( '~^(\S+) \S+ .*?\[(\d+/\w+/\d+:\d+)[^\]]* ([+-]\d{4})\] "(\S+) (/+([^/? "]*)[^? "]*)[^"]*" (\d+) (\d+|-)(?: "[^"]*" "([^"]*)")?~', $r, $m ) ) {
				continue;
			}
			$g = $m[2] . $m[3];
			if ( ! isset( $gz[ $g ] ) ) {
				$o        = DateTime::createFromFormat( 'd/M/Y:H O', $m[2] . ' ' . $m[3] );
				$gz[ $g ] = $o ? $o->getTimestamp() : 0;
			}
			if ( ! $gz[ $g ] ) {
				continue;
			}
			$ad = $bilgin ? 'bilgin' : ( 'forum' === $m[6] ? 'forum' : 'wp' );
			$s  = gmdate( 'YmdH', $gz[ $g ] );
			$t[ $s ][ $ad ]['h'] = ( $t[ $s ][ $ad ]['h'] ?? 0 ) + 1;
			$t[ $s ][ $ad ]['b'] = ( $t[ $s ][ $ad ]['b'] ?? 0 ) + (int) $m[8];
			if ( $ziyaret ) {
				$ziyaret->ekle( $gz[ $g ], $ad, $m[1], $m[4], $m[5], (int) $m[7], $m[9] ?? '' );
			}
		}
		foreach ( $t as $s => $y ) {
			foreach ( $y as $ad => $k ) {
				$d = self::ekle( $d, $s, $ad, $k );
			}
		}
		return array( $d, $n );
	}

	/** Veritabanı ya da klasör boyutunu not eder. */
	static function boy( $ad, $k ) {
		self::degistir( self::BOY, static function ( $d ) use ( $ad, $k ) {
			$d[ $ad ] = $k + ( $d[ $ad ] ?? array() );
			return $d;
		} );
	}

	/** Klasörlerin diskte kapladığı yer; WordPress'in saatlik görevinden çağrılır (birkaç saniye sürer). */
	static function tara() {
		$ev  = dirname( __DIR__ );
		$web = $ev . '/public_html';
		$bas = microtime( true );
		$a   = array( 'forum' => array( 0, 0 ), 'wp' => array( 0, 0 ), 'bilgin' => array( 0, 0 ), 'diger' => array( 0, 0 ) );
		$q   = array( array( $ev, 'diger' ) );
		while ( $q ) {
			list( $x, $ad ) = array_pop( $q );
			foreach ( @scandir( $x ) ?: array() as $e ) {
				if ( '.' === $e || '..' === $e ) {
					continue;
				}
				$p = $x . '/' . $e;
				$y = @lstat( $p );
				if ( ! $y ) {
					continue;
				}
				$g = $ad;
				if ( $p === $web ) {
					$g = 'wp';
				} elseif ( $p === $web . '/forum' ) {
					$g = 'forum';
				} elseif ( $x === $web && 0 === strpos( $e, 'bilgin.' ) ) {
					$g = 'bilgin';
				}
				$a[ $g ][0] += $y['blocks'] * 512;
				$a[ $g ][1]++;
				if ( 0040000 === ( $y['mode'] & 0170000 ) ) {
					$q[] = array( $p, $g );
				}
			}
			if ( microtime( true ) - $bas > 40 ) {
				return false; // Yarım sonuç yazılmaz.
			}
		}
		foreach ( $a as $ad => $k ) {
			self::boy( $ad, array( 'disk' => $k[0], 'dosya' => $k[1], 'z' => time() ) );
		}
		return true;
	}

	static function oku( $yol ) {
		$d = json_decode( (string) @file_get_contents( $yol ), true );
		return is_array( $d ) ? $d : array();
	}
}
