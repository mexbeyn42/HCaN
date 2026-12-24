<?php
/**
 * Tek Bilgin Kalkan — zararlı bot ve trafik süzgeci.
 * XenForo (src/config.php) ve WordPress (wp-config.php) açılmadan önce çalışır; veritabanına dokunmaz, sayaçlar bellektedir (APCu).
 * Bir sorun çıkarsa siteyi açık bırakır. Tamamen kapatmak için bu klasöre KAPAT adlı boş bir dosya koymak yeter.
 */
if ( defined( 'TBK_YOL' ) ) {
	return;
}
define( 'TBK_YOL', __DIR__ );
if ( is_file( __DIR__ . '/olcer.php' ) ) {
	require_once __DIR__ . '/olcer.php';
	TB_Olcer::basla( false !== strpos( (string) ( $_SERVER['SCRIPT_FILENAME'] ?? '' ), '/forum/' ) ? 'forum' : 'wp' );
}

final class TB_Kalkan {
	const TEMEL = array(
		'mod'          => 'normal', // kapali | normal | siki
		'ip_dogrula'   => 45,   // bir IP'den dakikada bu kadar sayfa: doğrulama ister
		'ip_yasak'     => 180,  // dakikada bu kadar: geçici yasak
		'uye_sinir'    => 300,
		'ag_dogrula'   => 200,  // /24 ağından dakikada
		'saldiri_esik' => 25,   // dakikada çerezsiz ve kaynaksız yeni ziyaretçi: saldırı modu
		'giris_sinir'  => 8,    // 10 dakikada giriş denemesi
		'izinli'       => array(),
	);
	// Ters DNS ile doğrulanan arama motorları: ad => [ajan kalıbı, alan adları, dakikalık sınır (0: sınırsız)]
	const MOTOR = array(
		'google' => array( '~Googlebot|Google-InspectionTool|AdsBot-Google|Mediapartners-Google|Storebot-Google|GoogleOther~i', '~\.(googlebot|google)\.com$~i', 0 ),
		'bing'   => array( '~bingbot|adidxbot|BingPreview|msnbot~i', '~\.search\.msn\.com$~i', 60 ),
		'yandex' => array( '~Yandex(Bot|Images|Mobile|Render|Metrika|Accessibility)~i', '~\.yandex\.(ru|net|com)$~i', 60 ),
		'apple'  => array( '~Applebot~i', '~\.applebot\.apple\.com$~i', 30 ),
		'baidu'  => array( '~Baiduspider~i', '~\.(baidu\.com|baidu\.jp)$~i', 20 ),
	);
	const BOT = '~bot\b|bot/|crawl|spider|slurp|externalhit|externalagent|webindexer|fetcher|WhatsApp|Telegram|Discord|Slack|Embedly|feed|python|curl|wget|java/|okhttp|go-http|axios|node-fetch|scrapy|httpclient|libwww|aiohttp|httpx~i';

	private static $ayar;
	private static $ip = '';

	static function ayar() {
		if ( null === self::$ayar ) {
			$a = apcu_fetch( 'tbk:ayar' );
			if ( ! is_array( $a ) ) {
				$a = json_decode( (string) @file_get_contents( TBK_YOL . '/ayar.json' ), true );
				$a = is_array( $a ) ? $a : array();
				apcu_store( 'tbk:ayar', $a, 60 );
			}
			self::$ayar = $a + self::TEMEL;
		}
		return self::$ayar;
	}

	static function anahtar() {
		$k = apcu_fetch( 'tbk:anahtar' );
		if ( ! is_string( $k ) || strlen( $k ) < 32 ) {
			$f = TBK_YOL . '/anahtar';
			$k = (string) @file_get_contents( $f );
			if ( strlen( $k ) < 32 ) {
				$k = bin2hex( random_bytes( 32 ) );
				@file_put_contents( $f, $k, LOCK_EX );
				@chmod( $f, 0600 );
			}
			apcu_store( 'tbk:anahtar', $k, 3600 );
		}
		return $k;
	}

	static function imza( $m ) {
		return substr( hash_hmac( 'sha256', $m, self::anahtar() ), 0, 32 );
	}

	/** Süreli sayaç: her çağrıda bir artar, yeni değeri döner. */
	static function say( $ad, $sn ) {
		$k = 'tbk:s:' . $ad . ':' . intdiv( time(), $sn );
		return (int) apcu_inc( $k, 1, $ok, $sn * 2 );
	}

	/** IPv6'da bir abone /64 kullanır; onu tek ziyaretçi say. */
	static function kimlik( $ip ) {
		$b = @inet_pton( $ip );
		return $b && strlen( $b ) === 16 ? inet_ntop( substr( $b, 0, 8 ) . str_repeat( "\0", 8 ) ) : $ip;
	}

	static function ag( $ip ) {
		$b = @inet_pton( $ip );
		if ( ! $b ) {
			return $ip;
		}
		return strlen( $b ) === 4 ? inet_ntop( substr( $b, 0, 3 ) . "\0" ) . '/24' : inet_ntop( substr( $b, 0, 6 ) . str_repeat( "\0", 10 ) ) . '/48';
	}

	static function icinde( $ip, $liste ) {
		$b = @inet_pton( $ip );
		foreach ( (array) $liste as $n ) {
			list( $a, $m ) = explode( '/', trim( $n ) ) + array( 1 => null );
			$a = @inet_pton( $a );
			if ( ! $a || ! $b || strlen( $a ) !== strlen( $b ) ) {
				continue;
			}
			$m  = null === $m ? strlen( $a ) * 8 : (int) $m;
			$t  = intdiv( $m, 8 );
			$k  = $m % 8;
			$es = substr( $a, 0, $t ) === substr( $b, 0, $t );
			if ( $es && ( ! $k || ( ord( $a[ $t ] ) >> ( 8 - $k ) ) === ( ord( $b[ $t ] ) >> ( 8 - $k ) ) ) ) {
				return true;
			}
		}
		return false;
	}

	// ---- Yasaklar -------------------------------------------------------

	static function yasaklar() {
		$y = json_decode( (string) @file_get_contents( TBK_YOL . '/yasak.json' ), true );
		$y = is_array( $y ) ? $y : array();
		return array_filter( $y, static function ( $k ) {
			return $k['son'] > time();
		} );
	}

	static function yasak_yaz( $degistir ) {
		$h = @fopen( TBK_YOL . '/yasak.json', 'c+' );
		if ( ! $h ) {
			return;
		}
		if ( flock( $h, LOCK_EX ) ) {
			$y = json_decode( (string) stream_get_contents( $h ), true );
			$y = array_filter( is_array( $y ) ? $y : array(), static function ( $k ) {
				return $k['son'] > time();
			} );
			$y = $degistir( $y );
			ftruncate( $h, 0 );
			rewind( $h );
			fwrite( $h, json_encode( array_slice( $y, -5000, null, true ) ) );
			fflush( $h );
			flock( $h, LOCK_UN );
		}
		fclose( $h );
	}

	static function yasakla( $kim, $neden, $sn = 0 ) {
		if ( ! $sn ) {
			$kac = (int) apcu_inc( 'tbk:kac:' . $kim, 1, $ok, 604800 ); // Her seferinde uzar: 15 dk, 1 saat, 1 gün.
			$sn  = array( 1 => 900, 2 => 3600 )[ $kac ] ?? 86400;
		}
		$k = array( 'neden' => $neden, 'bas' => time(), 'son' => time() + $sn );
		apcu_store( 'tbk:y:' . $kim, $k, $sn );
		self::yasak_yaz( static function ( $y ) use ( $kim, $k ) {
			unset( $y[ $kim ] );
			$y[ $kim ] = $k;
			return $y;
		} );
		self::kaydet( 'yasak', $neden );
	}

	static function yasak_kaldir( $kim ) {
		apcu_delete( 'tbk:y:' . $kim );
		apcu_delete( 'tbk:kac:' . $kim );
		self::yasak_yaz( static function ( $y ) use ( $kim ) {
			unset( $y[ $kim ] );
			return $y;
		} );
	}

	// ---- Sayım ----------------------------------------------------------

	static function kaydet( $tur, $neden = '' ) {
		$s = gmdate( 'YmdH' );
		apcu_inc( "tbk:i:$s:$tur", 1, $ok, 10800 );
		if ( '' === $neden ) {
			return;
		}
		apcu_inc( "tbk:n:$s:$neden", 1, $ok, 10800 );
		$i = (int) apcu_inc( 'tbk:sira', 1, $ok );
		apcu_store( 'tbk:g:' . ( $i % 100 ), array(
			'z' => time(),
			't' => $tur,
			'n' => $neden,
			'i' => self::$ip,
			'u' => substr( (string) ( $_SERVER['REQUEST_URI'] ?? '' ), 0, 120 ),
			'a' => substr( (string) ( $_SERVER['HTTP_USER_AGENT'] ?? '' ), 0, 120 ),
		), 86400 );
	}

	/** Dakikada bir, tek istek sayaçları dosyaya yazar (bellek boşalsa da geçmiş kalır). */
	static function dok() {
		if ( ! apcu_add( 'tbk:dok', 1, 60 ) ) {
			return;
		}
		$h = @fopen( TBK_YOL . '/durum.json', 'c+' );
		if ( ! $h ) {
			return;
		}
		if ( flock( $h, LOCK_EX | LOCK_NB ) ) {
			$d = json_decode( (string) stream_get_contents( $h ), true );
			$d = is_array( $d ) ? $d : array();
			foreach ( new APCUIterator( '/^tbk:[in]:/' ) as $e ) {
				list( , $g, $s, $ad ) = explode( ':', $e['key'], 4 );
				$v = (int) $e['value'];
				$o = apcu_fetch( 'tbk:o:' . $g . $s . $ad );
				$d[ $s ][ $g ][ $ad ] = ( $d[ $s ][ $g ][ $ad ] ?? 0 ) + $v - (int) $o;
				apcu_store( 'tbk:o:' . $g . $s . $ad, $v, 10800 );
			}
			ksort( $d );
			$d = array_slice( $d, -192, null, true );
			ftruncate( $h, 0 );
			rewind( $h );
			fwrite( $h, json_encode( $d ) );
			fflush( $h );
			flock( $h, LOCK_UN );
		}
		fclose( $h );
	}

	// ---- Yanıtlar -------------------------------------------------------

	static function sayfa( $kod, $baslik, $metin, $ek = '', $sn = 0 ) {
		if ( ! headers_sent() ) {
			http_response_code( $kod );
			header( 'Content-Type: text/html; charset=utf-8' );
			header( 'Cache-Control: no-store, private' );
			header( 'X-LiteSpeed-Cache-Control: no-cache' );
			header( 'X-Robots-Tag: noindex' );
			header( 'X-Kalkan: ' . $kod );
			if ( $sn ) {
				header( 'Retry-After: ' . $sn );
			}
		}
		echo '<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . $baslik . ' | Tek Bilgin</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px/1.5 system-ui,sans-serif;background:#eef4fa;color:#161616}main{box-sizing:border-box;width:min(430px,92vw);padding:26px 24px;background:#fff;border:1px solid #cbd7e4;border-top:4px solid #2f8ad0;text-align:center}h1{margin:0 0 8px;font-size:20px}p{margin:0 0 12px;color:#4a5568}button{padding:12px 22px;border:0;background:#1f73b7;color:#fff;font:600 16px system-ui;cursor:pointer}small{color:#6b7280}i{display:block;height:4px;margin:14px 0;background:linear-gradient(90deg,#1f73b7,#f5a524,#e5484d);animation:k 1.2s infinite alternate}@keyframes k{from{opacity:.3}}@media(prefers-color-scheme:dark){body{background:#13161c;color:#f4f4f4}main{background:#1d2127;border-color:#343c46;border-top-color:#2f8ad0}p,small{color:#b4b4b4}}</style><main><h1>' . $baslik . '</h1><p>' . $metin . '</p>' . $ek . '</main></html>';
		self::dok();
		exit;
	}

	static function engelle( $neden, $kod = 403, $sn = 0 ) {
		self::kaydet( 'engel', $neden );
		self::sayfa( $kod, 429 === $kod ? 'Çok hızlı gidiyorsun' : 'Erişim engellendi', 429 === $kod ? 'Kısa sürede çok fazla istek geldi. Biraz bekleyip yeniden dene.' : 'Bu istek güvenlik nedeniyle durduruldu. Yanlışlık olduğunu düşünüyorsan biraz sonra yeniden dene.', '<small>' . htmlspecialchars( self::$ip ) . '</small>', $sn );
	}

	static function dogrula( $neden ) {
		$t = time();
		$s = self::imza( 'soru|' . $t . '|' . self::kimlik( self::$ip ) );
		self::kaydet( 'dogrulama', $neden );
		$js = <<<'JS'
<i id="c"></i><div id="d"></div><noscript><p>Devam etmek için tarayıcında JavaScript açık olmalı.</p></noscript><small>Tek Bilgin Kalkan</small><script>(async function(){var q="@Q@",n=navigator,d=document.getElementById("d");
function bitir(x){document.cookie="tbc="+q+"."+x+";path=/;max-age=120;secure;samesite=lax";try{var k=+(sessionStorage.tbk||0);sessionStorage.tbk=k+1;if(k>4){sessionStorage.tbk=0;d.innerHTML="<p>Tarayıcın çerezlere izin vermiyor gibi görünüyor. Çerezleri açıp sayfayı yenile.</p>";return}}catch(e){}location.reload()}
var oto=n.webdriver||/Headless/.test(n.userAgent)||!n.languages||!n.languages.length||(!window.outerWidth&&!window.outerHeight)||(/Chrome\//.test(n.userAgent)&&!/Mobile|Android/.test(n.userAgent)&&(!window.chrome||!n.plugins.length));
async function coz(){for(var i=0;;i++){var h=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(q+"."+i)));if(h[0]===0&&h[1]<16)return i}}
var x=await coz();if(!oto)return bitir(x);
document.getElementById("c").style.display="none";document.querySelector("p").textContent="Devam etmek için düğmeye dokun.";var b=document.createElement("button");b.textContent="Ben insanım, devam et";var o=0;addEventListener("pointermove",function(e){if(e.isTrusted)o++});addEventListener("pointerdown",function(e){if(e.isTrusted)o+=2});addEventListener("keydown",function(e){if(e.isTrusted)o+=2});b.onclick=function(e){if(e.isTrusted&&o>1)bitir(x)};d.appendChild(b)})()</script>
JS;
		self::sayfa( 403, 'Kısa bir kontrol', 'Tarayıcın kontrol ediliyor. Sayfa birazdan kendiliğinden açılacak.', str_replace( '@Q@', $t . '.' . $s, $js ) );
	}

	/** Doğrulamayı geçmiş mi? Geçtiyse kısa kimliğini döner. */
	static function gecis( $ajan ) {
		$c = (string) ( $_COOKIE['tbk'] ?? '' );
		if ( preg_match( '~^([0-9a-f]{12})\.(\d{10})\.([0-9a-f]{32})$~', $c, $m ) && $m[2] > time() && hash_equals( self::imza( "gecis|$m[1]|$m[2]|$ajan" ), $m[3] ) ) {
			return $m[1];
		}
		$c = (string) ( $_COOKIE['tbc'] ?? '' );
		if ( preg_match( '~^((\d{10})\.([0-9a-f]{32}))\.(\d{1,8})$~', $c, $m ) && abs( time() - $m[2] ) < 300 && hash_equals( self::imza( 'soru|' . $m[2] . '|' . self::kimlik( self::$ip ) ), $m[3] ) ) {
			$h = hash( 'sha256', $m[1] . '.' . $m[4], true );
			if ( "\0" === $h[0] && ord( $h[1] ) < 16 && (int) apcu_inc( 'tbk:k:' . $m[3], 1, $ok, 600 ) <= 6 ) {
				$i = bin2hex( random_bytes( 6 ) );
				$b = time() + 604800;
				setcookie( 'tbk', "$i.$b." . self::imza( "gecis|$i|$b|$ajan" ), array( 'expires' => $b, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax' ) );
				setcookie( 'tbc', '', array( 'expires' => 1, 'path' => '/', 'secure' => true, 'samesite' => 'Lax' ) );
				self::kaydet( 'gecti' );
				return $i;
			}
		}
		return '';
	}

	/** 1: gerçek arama motoru, 0: bilinmiyor, -1: sahte */
	static function motor_mu( $alan, $ip ) {
		$k = 'tbk:d2:' . $ip;
		$v = apcu_fetch( $k );
		if ( false === $v ) {
			if ( self::say( 'dns', 60 ) > 40 ) {
				return 0; // DNS sorgusunu da sınırlı tut.
			}
			$ad = (string) @gethostbyaddr( $ip );
			if ( '' === $ad || $ad === $ip ) {
				$v = 0;
			} elseif ( ! preg_match( $alan, $ad ) ) {
				$v = -1;
			} else {
				$v = strpos( $ip, ':' ) !== false || @gethostbyname( $ad ) === $ip ? 1 : -1;
			}
			apcu_store( $k, $v, 1 === $v ? 604800 : 21600 );
		}
		return $v;
	}

	/** WordPress eklentisi bulunamayan sayfalarda çağırır: arka arkaya adres deneyen tarayıcıyı yakalar. */
	static function bulunamadi() {
		if ( self::$ip && ! self::icinde( self::$ip, self::ayar()['izinli'] ) && ! preg_match( self::BOT, (string) ( $_SERVER['HTTP_USER_AGENT'] ?? '' ) ) && self::say( '404:' . self::kimlik( self::$ip ), 600 ) > 30 ) {
			self::yasakla( self::kimlik( self::$ip ), 'adres tarama' );
		}
	}

	// ---- Karar ----------------------------------------------------------

	static function calis() {
		$ev = strtolower( (string) ( $_SERVER['HTTP_HOST'] ?? '' ) );
		if ( 'cli' === PHP_SAPI || ! in_array( $ev, array( 'www.tkbilgin.com', 'tkbilgin.com' ), true ) || ! function_exists( 'apcu_enabled' ) || ! apcu_enabled() || is_file( TBK_YOL . '/KAPAT' ) ) {
			return;
		}
		self::$ip = $ip = (string) ( $_SERVER['REMOTE_ADDR'] ?? '' );
		$a        = self::ayar();
		if ( 'kapali' === $a['mod'] || '' === $ip || $ip === ( $_SERVER['SERVER_ADDR'] ?? '' ) || '127.0.0.1' === $ip || '::1' === $ip || self::icinde( $ip, $a['izinli'] ) ) {
			return;
		}
		if ( ! apcu_fetch( 'tbk:yuklu' ) ) { // Bellek boşalmışsa yasakları dosyadan geri al.
			apcu_store( 'tbk:yuklu', 1 );
			foreach ( self::yasaklar() as $k => $y ) {
				apcu_store( 'tbk:y:' . $k, $y, $y['son'] - time() );
			}
		}
		self::kaydet( 'toplam' );
		$kim = self::kimlik( $ip );
		$ag  = self::ag( $ip );
		if ( apcu_exists( 'tbk:y:' . $kim ) || apcu_exists( 'tbk:y:' . $ag ) ) {
			self::engelle( 'yasaklı adres' );
		}

		$betik = basename( (string) ( $_SERVER['SCRIPT_NAME'] ?? '' ) );
		if ( in_array( $betik, array( 'css.php', 'proxy.php', 'webmanifest.php' ), true ) ) {
			return; // Bir sayfanın onlarca parçası olabilir; hız sayımına girmez.
		}

		$ajan  = (string) ( $_SERVER['HTTP_USER_AGENT'] ?? '' );
		$yon   = (string) ( $_SERVER['REQUEST_METHOD'] ?? 'GET' );
		$adres = (string) ( $_SERVER['REQUEST_URI'] ?? '/' );
		$yol   = (string) parse_url( 'http://x' . preg_replace( '~^/+~', '/', $adres ), PHP_URL_PATH );
		$uye   = isset( $_COOKIE['xf_user'] ) || preg_match( '~wordpress_logged_in_~', (string) ( $_SERVER['HTTP_COOKIE'] ?? '' ) );

		// 1) Giriş denemeleri
		if ( 'POST' === $yon && ( 'wp-login.php' === $betik || preg_match( '~^/forum/(index\.php\?)?(login/login|admin\.php\?login/login)~', ltrim( $adres ) ) ) ) {
			if ( self::say( 'g:' . $kim, 600 ) > $a['giris_sinir'] ) {
				self::yasakla( $kim, 'şifre denemesi', 86400 );
				self::engelle( 'şifre denemesi' );
			}
			if ( self::say( 'g:' . $ag, 600 ) > $a['giris_sinir'] * 4 ) {
				self::engelle( 'şifre denemesi (ağ)', 429, 600 );
			}
		}

		// 2) Saldırı kalıbı (yalnız adresin sorgu kısmında; konu başlıkları etkilenmez)
		if ( ! $uye ) {
			$sorgu = rawurldecode( (string) substr( strstr( $adres, '?' ) ?: '', 1, 2000 ) );
			if ( '' !== $sorgu && preg_match( '~(\.\./){2,}|/etc/passwd|\bunion[\s+/*]+(all[\s+/*]+)?select\b|information_schema|\b(sleep|benchmark|extractvalue|updatexml)\s*\(\s*\d|php://(input|filter)|\$\{jndi:|\bbase64_decode\s*\(|auto_prepend_file~i', $sorgu ) ) {
				if ( self::say( 'x:' . $kim, 3600 ) >= 3 ) {
					self::yasakla( $kim, 'saldırı kalıbı', 86400 );
				}
				self::engelle( 'saldırı kalıbı' );
			}
		}

		// 3) Arama motorları ve kendini bildiren botlar
		foreach ( self::MOTOR as $ad => $m ) {
			if ( preg_match( $m[0], $ajan ) ) {
				$v = self::motor_mu( $m[1], $ip );
				if ( $v < 0 ) {
					self::engelle( 'sahte ' . $ad . ' botu' );
				}
				$sinir = $v > 0 ? $m[2] : 20;
				if ( $sinir && self::say( "b:$ad" . ( $v > 0 ? '' : $kim ), 60 ) > $sinir ) {
					self::engelle( $ad . ' botu hız sınırı', 429, 120 );
				}
				self::kaydet( 'bot' );
				return self::dok();
			}
		}
		if ( ! $uye && ( '' === $ajan || preg_match( self::BOT, $ajan ) ) ) {
			$aile = preg_match( '~([a-z][a-z0-9_-]*(?:bot|crawler|spider|indexer|externalhit)[a-z]*)~i', $ajan, $m ) ? strtolower( $m[1] ) : $kim;
			if ( self::say( 'b:' . $aile, 60 ) > 20 ) {
				self::engelle( 'bot hız sınırı', 429, 300 );
			}
			self::kaydet( 'bot' );
			return self::dok();
		}

		// 4) Hız sınırı
		$hiz = self::say( 'h:' . $kim, 60 );
		if ( $uye ) {
			if ( $hiz > $a['uye_sinir'] ) {
				self::engelle( 'üye hız sınırı', 429, 60 );
			}
			return self::dok();
		}
		$sayfa = 'index.php' === $betik && 'GET' === $yon && empty( $_SERVER['HTTP_X_REQUESTED_WITH'] ) && in_array( $_SERVER['HTTP_SEC_FETCH_DEST'] ?? 'document', array( 'document', 'empty', '' ), true )
			&& ! preg_match( '~^/(wp-json|feed)|/feed/?$|sw/|\.(xml|txt|json|js|css)$|^/forum/(job|api|oembed)~', $yol . '?' . ( $_SERVER['QUERY_STRING'] ?? '' ) );
		if ( $hiz > $a['ip_yasak'] ) {
			self::yasakla( $kim, 'aşırı istek' );
			self::engelle( 'aşırı istek', 429, 900 );
		}
		if ( ! $sayfa ) {
			return self::dok();
		}

		// 5) Doğrulama gerektiren durumlar
		$gecis = self::gecis( $ajan );
		if ( '' !== $gecis ) {
			if ( self::say( 'c:' . $gecis, 60 ) > $a['ip_dogrula'] * 2 ) {
				self::engelle( 'hız sınırı', 429, 60 );
			}
			return self::dok();
		}
		if ( isset( $_COOKIE['tbc'] ) ) {
			self::dogrula( 'geçersiz doğrulama' );
		}
		$hiz     = self::say( 'p:' . $kim, 60 );
		$ch      = (string) ( $_SERVER['HTTP_SEC_CH_UA'] ?? '' );
		$masaust = ! preg_match( '~Mobile|Android|iPhone|iPad~', $ajan );
		if ( stripos( $ch . $ajan, 'Headless' ) !== false ) {
			self::engelle( 'otomatik tarayıcı' );
		}
		$yeni = '' === (string) ( $_SERVER['HTTP_COOKIE'] ?? '' ) && '' === (string) ( $_SERVER['HTTP_REFERER'] ?? '' );
		if ( $yeni && self::say( 'yeni', 60 ) > $a['saldiri_esik'] ) {
			if ( ! apcu_exists( 'tbk:saldiri' ) ) {
				self::kaydet( 'saldiri' );
			}
			apcu_store( 'tbk:saldiri', time(), 600 );
		}
		if ( $yeni && ( 'siki' === $a['mod'] || apcu_exists( 'tbk:saldiri' ) ) ) {
			self::dogrula( 'saldırı anında yeni ziyaretçi' );
		}
		if ( $hiz > $a['ip_dogrula'] ) {
			self::dogrula( 'hızlı gezinme' );
		}
		if ( self::say( 'a:' . $ag, 60 ) > $a['ag_dogrula'] ) {
			self::dogrula( 'kalabalık ağ' );
		}
		if ( $yeni && $masaust && '' === $ch && preg_match( '~Chrome/(\d+)~', $ajan, $m ) && $m[1] >= 90 && ! empty( $_SERVER['HTTPS'] ) ) {
			self::dogrula( 'tarayıcı taklidi' );
		}
		self::dok();
	}
}

try {
	TB_Kalkan::calis();
} catch ( Throwable $h ) {
	// Kalkan hata verirse site açık kalır.
	error_log( 'Tek Bilgin Kalkan: ' . $h->getMessage() );
}
