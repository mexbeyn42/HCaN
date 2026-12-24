<?php
/**
 * Tek Bilgin ölçer — forum, WordPress ve Bilgin'in ne kadar kaynak harcadığını sayar.
 * Her PHP isteğinin gerçek işlemci süresi, bellek tepesi ve süresi bellekte (APCu) toplanır, 5 dakikada bir olcum.json'a yazılır (yalnız son 30 saat tutulur).
 * Trafik erişim kaydının yalnız yeni gelen bölümünden okunur. Hata olursa sessizce vazgeçer, siteyi etkilemez.
 */
if ( class_exists( 'TB_Olcer', false ) ) {
	return;
}

final class TB_Olcer {
	const YOL    = __DIR__ . '/olcum.json';
	const BOY    = __DIR__ . '/boyut.json';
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
			if ( function_exists( 'apcu_enabled' ) && apcu_enabled() ) {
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

	/** Erişim kaydı: kayıt alan adını yazmadığı için uygulama, adresin başından anlaşılır. */
	private static function trafik( $d ) {
		$ev = dirname( __DIR__ );
		$l  = glob( $ev . '/access-logs/*-ssl_log' );
		if ( ! $l ) {
			return $d;
		}
		$f    = $l[0];
		$boy  = (int) @filesize( $f );
		$yer  = (int) ( $d['kayit'] ?? 0 );
		$yer  = $yer > $boy ? 0 : $yer;
		$h    = @fopen( $f, 'r' );
		if ( ! $h ) {
			return $d;
		}
		$b = array();
		foreach ( @scandir( $ev . '/public_html/bilgin.' . basename( $f, '-ssl_log' ) ) ?: array() as $x ) {
			if ( '.' !== $x[0] && ! file_exists( $ev . '/public_html/' . $x ) ) {
				$b[ $x ] = 1;
			}
		}
		fseek( $h, $yer );
		$son = min( $boy, $yer + self::PARCA );
		$t   = $z = array();
		while ( $yer < $son && false !== ( $r = fgets( $h ) ) ) {
			if ( "\n" !== substr( $r, -1 ) ) {
				break; // Yarım satır bir sonraki sefere kalır.
			}
			$yer += strlen( $r );
			if ( ! preg_match( '~\[(\d+/\w+/\d+:\d+)[^\]]* ([+-]\d{4})\] "\S+ /([^/? "]*)[^"]*" \d+ (\d+|-)~', $r, $m ) ) {
				continue;
			}
			$g = $m[1] . $m[2];
			if ( ! isset( $z[ $g ] ) ) {
				$o       = DateTime::createFromFormat( 'd/M/Y:H O', $m[1] . ' ' . $m[2] );
				$z[ $g ] = $o ? gmdate( 'YmdH', $o->getTimestamp() ) : '';
			}
			if ( '' === $z[ $g ] ) {
				continue;
			}
			$ad = 'forum' === $m[3] ? 'forum' : ( isset( $b[ $m[3] ] ) ? 'bilgin' : 'wp' );
			$t[ $z[ $g ] ][ $ad ]['h'] = ( $t[ $z[ $g ] ][ $ad ]['h'] ?? 0 ) + 1;
			$t[ $z[ $g ] ][ $ad ]['b'] = ( $t[ $z[ $g ] ][ $ad ]['b'] ?? 0 ) + (int) $m[4];
		}
		fclose( $h );
		$d['kayit'] = $yer;
		foreach ( $t as $s => $y ) {
			foreach ( $y as $ad => $k ) {
				$d = self::ekle( $d, $s, $ad, $k );
			}
		}
		return $d;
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
