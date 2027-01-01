<?php
/**
 * Tek Bilgin ziyaretçi sayacı — erişim kaydından son üç günün tekil ziyaretçilerini sayar (olcer.php 5 dakikada bir, yalnız yeni satırlarla çağırır).
 * Tekil: aynı adres + aynı tarayıcı, günde bir kez. Adresler saklanmaz; yalnız günlük, geri çevrilemeyen özetleri ziyaret/ klasöründe üç gün durur.
 * İnsan: sayfayla birlikte resim, stil ya da betik de isteyen. Şüpheli: yalnız sayfayı alan ya da barındırma ağından gelen. Bot: kendini tanıtan.
 */
if ( class_exists( 'TB_Ziyaret', false ) ) {
	return;
}

final class TB_Ziyaret {
	const YOL   = __DIR__ . '/ziyaret';
	const FORUM = 1;
	const WP    = 2;
	const BILGIN = 4;
	const PARCA = 8;   // resim, stil, betik ya da sayfa içi istek
	const BOT   = 16;
	const AG    = 32;  // barındırma ağı
	const ENCOK = 300000;
	const HARITA = 131072; // durdurulan adresler için 128 KB'lik bit haritası (yaklaşık sayım)
	const SITE  = array( 'forum' => self::FORUM, 'wp' => self::WP, 'bilgin' => self::BILGIN );

	private $gun = array();
	private $tz;
	private $tuz;

	function __construct() {
		$this->tz  = new DateTimeZone( 'Europe/Istanbul' );
		$this->tuz = class_exists( 'TB_Kalkan', false ) ? TB_Kalkan::anahtar() : (string) @file_get_contents( __DIR__ . '/anahtar' );
		if ( ! is_dir( self::YOL ) ) {
			@mkdir( self::YOL, 0700 );
		}
	}

	static function gun_adi( $z ) {
		return ( new DateTime( '@' . (int) $z ) )->setTimezone( new DateTimeZone( 'Europe/Istanbul' ) )->format( 'Ymd' );
	}

	private function &gun( $g ) {
		if ( ! isset( $this->gun[ $g ] ) ) {
			$k = array();
			$h = (string) @file_get_contents( self::YOL . "/$g.bin" );
			for ( $i = 0, $n = strlen( $h ) - 8; $i < $n; $i += 9 ) {
				$k[ substr( $h, $i, 8 ) ] = ord( $h[ $i + 8 ] );
			}
			$b = (string) @file_get_contents( self::YOL . "/$g.dur" );
			$this->gun[ $g ] = array( 'k' => $k, 'b' => strlen( $b ) === self::HARITA ? $b : str_repeat( "\0", self::HARITA ), 's' => array() );
		}
		return $this->gun[ $g ];
	}

	/** Kayıttaki bir istek. $z: Unix zamanı, $ad: forum | wp | bilgin, $yol: sorgusuz adres */
	function ekle( $z, $ad, $ip, $yon, $yol, $kod, $ajan ) {
		static $gz = array();
		$sa = intdiv( $z, 3600 );
		$g  = $gz[ $sa ] ?? ( $gz[ $sa ] = self::gun_adi( $z ) );
		if ( preg_match( '~^/(cpsess|cdn-cgi|\.well-known|kar-|wp-cron\.php)|/(robots|ads|app-ads)\.txt$|/service_worker\.js$|/sw\.js$|sitemap|/feed/?$|\.(rss|xml|php\d)$~', $yol ) ) {
			return;
		}
		$d    = &$this->gun( $g );
		$iyi  = 200 === $kod || 304 === $kod || 206 === $kod;
		$ic   = (bool) preg_match( '~/(job|css)\.php$|/admin-ajax\.php$|^/wp-json/|^/api/~', $yol );
		$dos  = $ic || preg_match( '~\.(?!php$|html?$)[a-z0-9]{2,5}$~i', $yol );
		$m    = class_exists( 'TB_Kalkan', false ) ? TB_Kalkan::kimlik( $ip ) : $ip;
		if ( ! $iyi ) {
			if ( in_array( $kod, array( 403, 410, 429 ), true ) && ! $dos ) {
				$x = unpack( 'N', hash( 'xxh64', $g . $this->tuz . $m, true ) )[1] % ( self::HARITA * 8 );
				$d['b'][ $x >> 3 ] = chr( ord( $d['b'][ $x >> 3 ] ) | ( 1 << ( $x & 7 ) ) );
			}
			return;
		}
		$k = substr( hash( 'sha256', $g . $this->tuz . $m . '|' . $ajan, true ), 0, 8 );
		if ( ! isset( $d['k'][ $k ] ) ) {
			// Resmin tek başına istenmesi (başka sitede paylaşılan resim) ziyaret sayılmaz ama sayfası sonra gelebilir.
			if ( count( $d['k'] ) >= self::ENCOK ) {
				return;
			}
			$b = 0;
			if ( '' === $ajan || '-' === $ajan || preg_match( '~bot\b|bot/|crawl|spider|slurp|externalhit|externalagent|webindexer|fetcher|feedly|python|curl|wget|java/|okhttp|go-http|axios|node-fetch|scrapy|httpclient|libwww|aiohttp|httpx|Headless|Google-|GoogleOther|BingPreview|WhatsApp/|proximic|Lighthouse|ias[-_]~i', $ajan ) && ! preg_match( '~\bcubot\b~i', $ajan ) ) {
				$b = self::BOT;
			} elseif ( class_exists( 'TB_Kalkan', false ) ) {
				$n = TB_Kalkan::nereden( $ip );
				$b = $n[2] ? self::BOT : ( $n[1] ? self::AG : 0 );
			}
			$d['k'][ $k ] = $b;
		}
		if ( $dos ) {
			$d['k'][ $k ] |= self::PARCA;
			if ( ! ( 'bilgin' === $ad && $ic ) ) {
				return;
			}
		}
		if ( 'bilgin' === $ad && $ic ) { // Bilgin tek sayfadır; sayfası telefonda durur, yalnız sunucuyla konuşur.
			$d['k'][ $k ] |= self::BILGIN;
			return;
		}
		if ( 'GET' !== $yon ) {
			$d['k'][ $k ] |= self::PARCA;
			return;
		}
		$d['k'][ $k ] |= self::SITE[ $ad ];
		$t = ( $d['k'][ $k ] & self::BOT ) ? 'b' : ( ( $d['k'][ $k ] & self::AG ) ? 's' : 'i' );
		$d['s'][ $t ] = ( $d['s'][ $t ] ?? 0 ) + 1;
	}

	/** Günlük özetleri yazar; eski özet $o üzerine sayfa sayıları eklenir. */
	function kapat( $o ) {
		$o = is_array( $o ) ? $o : array();
		foreach ( $this->gun as $g => $d ) {
			$r = $o[ $g ] ?? array( 'sayfa' => array() );
			$t = array_fill_keys( array( 'insan', 'supheli', 'bot' ), array( 'hepsi' => 0, 'forum' => 0, 'wp' => 0, 'bilgin' => 0 ) );
			$h = '';
			foreach ( $d['k'] as $k => $v ) {
				$h .= str_pad( (string) $k, 8, "\0" ) . chr( $v );
				if ( ! ( $v & 7 ) ) {
					continue;
				}
				$a = ( $v & self::BOT ) ? 'bot' : ( ( $v & self::PARCA ) && ! ( $v & self::AG ) ? 'insan' : 'supheli' );
				$t[ $a ]['hepsi']++;
				foreach ( self::SITE as $s => $f ) {
					if ( $v & $f ) {
						$t[ $a ][ $s ]++;
					}
				}
			}
			foreach ( $d['s'] as $a => $n ) {
				$r['sayfa'][ $a ] = ( $r['sayfa'][ $a ] ?? 0 ) + $n;
			}
			// Dolan bit sayısından tekil adres tahmini
			$dolu = 0;
			foreach ( count_chars( $d['b'], 1 ) as $c => $n ) {
				$dolu += $n * substr_count( decbin( $c ), '1' );
			}
			$bit           = self::HARITA * 8;
			$r['durdurulan'] = (int) round( -$bit * log( max( 1, $bit - $dolu ) / $bit ) );
			$o[ (string) $g ] = $t + $r;
			self::yaz( "$g.bin", $h );
			self::yaz( "$g.dur", $d['b'] );
		}
		krsort( $o );
		$o   = array_slice( $o, 0, 3, true );
		$son = self::gun_adi( time() - 3 * 86400 );
		foreach ( glob( self::YOL . '/*.*' ) ?: array() as $f ) {
			if ( preg_match( '~^(\d{8})\.(bin|dur)$~', basename( $f ), $m ) && $m[1] < $son ) {
				@unlink( $f );
			}
		}
		return $o;
	}

	private static function yaz( $ad, $s ) {
		$y = self::YOL . '/' . $ad;
		if ( false !== @file_put_contents( $y . '.yeni', $s ) ) {
			@chmod( $y . '.yeni', 0600 );
			@rename( $y . '.yeni', $y );
		}
	}
}
