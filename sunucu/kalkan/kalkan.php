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
	if ( isset( $_GET['tbcanli'] ) && is_string( $_GET['tbcanli'] ) && function_exists( 'apcu_enabled' ) && apcu_enabled() ) {
		TB_Olcer::canli_yanit(); // Forum panelindeki canlı durum; XenForo açılmadan yanıtlanır.
	}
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
		// Ülke kuralları: serbest | dogrula | engelle. Listede olmayan ülkeye ulke_diger uygulanır.
		'ulke_diger'   => 'dogrula',
		'ulke_serbest' => array( 'TR', 'CY', 'AZ' ),
		'ulke_dogrula' => array(),
		'ulke_engel'   => array(),
		'sunucu_agi'   => 'dogrula', // barındırma şirketlerinin ağından gelen "ziyaretçi"
		'kayit_ulke'   => 0,         // 1: yeni üyelik yalnız serbest ülkelerden
		'zorluk'       => 'orta',    // kolay | orta | zor (zor: düğmeye dokunmak gerekir)
		'gecis_gun'    => 7,         // doğrulamayı geçen kaç gün yeniden sorulmaz
		'bilgin'       => 1,         // ülke engeli ve elle yasaklar Bilgin'de de geçerli
		'aile'         => array(),   // bot ailesi => serbest | yavas | engelle
	);
	/**
	 * Kendini tanıtan bot aileleri: ad => [ajan kalıbı, varsayılan, serbestken IP başına dakikalık sınır].
	 * Google ayrı ele alınır ve kapatılamaz (arama, AdSense, Ads). Uygulama içi tarayıcılar (gerçek kişiler) bu kalıplara girmez.
	 */
	const AILE = array(
		'paylasim'  => array( '~facebookexternalhit|facebookcatalog|Facebot|WhatsApp/\d|Twitterbot|Pinterest(bot)?/\d|LinkedInBot|TelegramBot|Discordbot|Slackbot|Slack-ImgProxy|redditbot|SkypeUriPreview|^Viber|Snap URL Preview|vkShare|Tumblr/|Iframely|Embedly|Bluesky Cardyb|Mastodon/|Threadsbot~i', 'serbest', 90 ),
		'reklam'    => array( '~proximic|GrapeshotCrawler|Grapeshot|peer39|admantx|\bias[-_]|IASCrawler|DoubleVerify|TTD-Content|CriteoBot|adbeat|AdsTxtCrawler|ads\.txt|Amazon-?AdBot|Pubmatic|BidSwitch|weborama~i', 'serbest', 60 ),
		'yapayzeka' => array( '~ChatGPT-User|OAI-SearchBot|PerplexityBot|Perplexity-User|Claude-SearchBot|Claude-User|meta-webindexer|meta-externalfetcher|DuckAssistBot|MistralAI|YouBot|cohere-ai~i', 'yavas', 60 ),
		'arama'     => array( '~DuckDuckBot|SeznamBot|Yeti/|Naverbot|Qwantbot|Qwantify|MojeekBot|Sogou|360Spider|YisouSpider|PetalBot|ia_archiver|archive\.org_bot|bingbot|adidxbot|BingPreview|msnbot|Yandex[A-Z]|Applebot|Baiduspider~i', 'serbest', 60 ),
		'diger'     => array( self::BOT, 'engelle', 20 ),
	);
	// Ters DNS ile doğrulanan arama motorları: ad => [ajan kalıbı, alan adları, dakikalık sınır (0: sınırsız)]
	const MOTOR = array(
		'google' => array( '~Googlebot|Google-InspectionTool|AdsBot-Google|Mediapartners-Google|Storebot-Google|GoogleOther~i', '~\.(googlebot|google)\.com$~i', 0 ),
		'bing'   => array( '~bingbot|adidxbot|BingPreview|msnbot~i', '~\.search\.msn\.com$~i', 60 ),
		'yandex' => array( '~Yandex(Bot|Images|Mobile|Render|Metrika|Accessibility)~i', '~\.yandex\.(ru|net|com)$~i', 60 ),
		'apple'  => array( '~Applebot~i', '~\.applebot\.apple\.com$~i', 30 ),
		'baidu'  => array( '~Baiduspider~i', '~\.(baidu\.com|baidu\.jp)$~i', 20 ),
	);
	const BOT = '~(?<!cu)bot(\b|/)|crawl|spider|slurp|externalhit|externalagent|webindexer|fetcher|feedburner|feedly|python|curl|wget|java/|okhttp|go-http|axios|node-fetch|scrapy|httpclient|libwww|aiohttp|httpx~i';

	private static $ayar;
	private static $ip = '';
	private static $ulke = '';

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

	// ---- Ülke ve ağ -----------------------------------------------------

	/** Sıralı ikili dosyada adresin kaydını arar; $w: kaydın değer uzunluğu. */
	private static function geo( $ad, $b, $w ) {
		$n = strlen( $b );
		$h = @fopen( TBK_YOL . "/geo/$ad" . ( 4 === $n ? '4' : '6' ) . '.bin', 'rb' );
		if ( ! $h ) {
			return null;
		}
		$l = $n + $w;
		$a = 0;
		$z = intdiv( fstat( $h )['size'], $l ) - 1;
		$v = null;
		stream_set_read_buffer( $h, 0 );
		while ( $a <= $z ) {
			$m = ( $a + $z ) >> 1;
			fseek( $h, $m * $l );
			$k = (string) fread( $h, $l );
			if ( strcmp( substr( $k, 0, $n ), $b ) <= 0 ) {
				$v = substr( $k, $n );
				$a = $m + 1;
			} else {
				$z = $m - 1;
			}
		}
		fclose( $h );
		return $v;
	}

	/** [ülke kodu ya da '', sunucu ağı mı, Google'ın kendi adresi mi] */
	static function nereden( $ip ) {
		$b = (string) @inet_pton( $ip );
		$b = strlen( $b ) === 16 ? substr( $b, 0, 8 ) : $b;
		if ( '' === $b ) {
			return array( '', false, false );
		}
		$k = 'tbk:gi:' . $b;
		$v = apcu_fetch( $k );
		if ( ! is_string( $v ) ) {
			$n  = strlen( $b );
			$ic = static function ( $ad ) use ( $b, $n ) {
				$s = self::geo( $ad, $b, $n );
				return null !== $s && strcmp( $s, $b ) >= 0;
			};
			$u = (string) self::geo( 'u', $b, 2 );
			$g = $ic( 'g1' ) || ( $ic( 'g2' ) && ! $ic( 'g3' ) );
			$v = ( '--' === $u ? '' : $u ) . '|' . (int) $ic( 's' ) . '|' . (int) $g;
			apcu_store( $k, $v, 1800 );
		}
		$v = explode( '|', $v );
		return array( $v[0], '1' === $v[1], '1' === $v[2] );
	}

	static function ulke_kurali( $u ) {
		$a = self::ayar();
		if ( '' === $u ) {
			return 'engelle' === $a['ulke_diger'] ? 'dogrula' : $a['ulke_diger']; // Ülkesi bilinmeyen engellenmez.
		}
		foreach ( array( 'ulke_engel' => 'engelle', 'ulke_dogrula' => 'dogrula', 'ulke_serbest' => 'serbest' ) as $l => $k ) {
			if ( in_array( $u, (array) $a[ $l ], true ) ) {
				return $k;
			}
		}
		return $a['ulke_diger'];
	}

	private static function ulke_say( $durdu ) {
		if ( '' !== self::$ulke ) {
			apcu_inc( 'tbk:' . ( $durdu ? 'v' : 'u' ) . ':' . gmdate( 'YmdH' ) . ':' . self::$ulke, 1, $ok, 10800 );
		}
	}

	/** Bilgin'in sunucusu çağırır: yalnız elle yasaklar ve engelli ülkeler; doğrulama sayfası yoktur. */
	static function bilgin() {
		$ip = (string) ( $_SERVER['REMOTE_ADDR'] ?? '' );
		$a  = self::ayar();
		if ( '' === $ip || 'cli' === PHP_SAPI || ! function_exists( 'apcu_enabled' ) || ! apcu_enabled() || is_file( TBK_YOL . '/KAPAT' ) || 'kapali' === $a['mod'] || empty( $a['bilgin'] ) || $ip === ( $_SERVER['SERVER_ADDR'] ?? '' ) || self::icinde( $ip, $a['izinli'] ) ) {
			return true;
		}
		self::$ip = $ip;
		foreach ( array( self::kimlik( $ip ), self::ag( $ip ) ) as $k ) {
			$y = apcu_fetch( 'tbk:y:' . $k );
			if ( is_array( $y ) && 0 === strpos( (string) $y['neden'], 'elle' ) ) {
				self::kaydet( 'engel', 'yasaklı adres (Bilgin)' );
				return false;
			}
		}
		list( self::$ulke ) = self::nereden( $ip );
		if ( 'engelle' === self::ulke_kurali( self::$ulke ) ) {
			self::ulke_say( true );
			self::kaydet( 'engel', 'engelli ülke (Bilgin)' );
			return false;
		}
		return true;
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
			'k' => self::$ulke,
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
			foreach ( new APCUIterator( '/^tbk:[inuv]:\d/' ) as $e ) {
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
		self::ulke_say( true );
		self::sayfa( $kod, 429 === $kod ? 'Çok hızlı gidiyorsun' : 'Erişim engellendi', 429 === $kod ? 'Kısa sürede çok fazla istek geldi. Biraz bekleyip yeniden dene.' : 'Bu istek güvenlik nedeniyle durduruldu. Yanlışlık olduğunu düşünüyorsan biraz sonra yeniden dene.', '<small>' . htmlspecialchars( self::$ip ) . '</small>', $sn );
	}

	static function dogrula( $neden ) {
		$z = self::ayar()['zorluk'];
		$t = time() . '.' . ( array( 'kolay' => 12, 'zor' => 15 )[ $z ] ?? 14 ); // baştaki sıfır bit sayısı
		$s = self::imza( 'soru|' . $t . '|' . self::ag( self::$ip ) );
		self::kaydet( 'dogrulama', $neden );
		self::ulke_say( true );
		$js = <<<'JS'
<i id="c"></i><div id="d"></div><noscript><p>Devam etmek için tarayıcında JavaScript açık olmalı.</p></noscript><small>Tek Bilgin Kalkan</small><script>(async function(){var q="@Q@",n=navigator,d=document.getElementById("d");
function bitir(x){document.cookie="tbc="+q+"."+x+";path=/;max-age=120;secure;samesite=lax";try{var k=+(sessionStorage.tbk||0);sessionStorage.tbk=k+1;if(k>4){sessionStorage.tbk=0;d.innerHTML="<p>Tarayıcın çerezlere izin vermiyor gibi görünüyor. Çerezleri açıp sayfayı yenile.</p>";return}}catch(e){}location.reload()}
var oto=n.webdriver||/Headless/.test(n.userAgent)||!n.languages||!n.languages.length||(!window.outerWidth&&!window.outerHeight)||(/Chrome\//.test(n.userAgent)&&!/Mobile|Android/.test(n.userAgent)&&(!window.chrome||!n.plugins.length));
async function coz(){for(var i=0;;i++){var h=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(q+"."+i)));if(h[0]===0&&h[1]<@B@)return i}}
var x=await coz();if(!oto&&!@D@)return bitir(x);
document.getElementById("c").style.display="none";document.querySelector("p").textContent="Devam etmek için düğmeye dokun.";var b=document.createElement("button");b.textContent="Ben insanım, devam et";var o=0;addEventListener("pointermove",function(e){if(e.isTrusted)o++});addEventListener("pointerdown",function(e){if(e.isTrusted)o+=2});addEventListener("keydown",function(e){if(e.isTrusted)o+=2});b.onclick=function(e){if(e.isTrusted&&o>1)bitir(x)};d.appendChild(b)})()</script>
JS;
		self::sayfa( 403, 'Kısa bir kontrol', 'Tarayıcın kontrol ediliyor. Sayfa birazdan kendiliğinden açılacak.', str_replace( array( '@Q@', '@B@', '@D@' ), array( $t . '.' . $s, 1 << ( 16 - (int) substr( $t, 11 ) ), 'zor' === $z ? 'true' : 'false' ), $js ) );
	}

	/** Doğrulamayı geçmiş mi? Geçtiyse kısa kimliğini döner. */
	static function gecis( $ajan ) {
		$c = is_string( $_COOKIE['tbk'] ?? null ) ? $_COOKIE['tbk'] : '';
		if ( preg_match( '~^([0-9a-f]{12})\.(\d{10})\.([0-9a-f]{32})$~', $c, $m ) && $m[2] > time() && hash_equals( self::imza( "gecis|$m[1]|$m[2]|$ajan|" . self::$ulke ), $m[3] ) ) {
			// Tek geçişi çok sayıda ağdan kullanan bot ağıdır.
			if ( apcu_add( 'tbk:ga:' . $m[1] . self::ag( self::$ip ), 1, 86400 ) && (int) apcu_inc( 'tbk:gs:' . $m[1], 1, $ok, 86400 ) > 25 ) {
				apcu_store( 'tbk:gx:' . $m[1], 1, 604800 );
			}
			if ( ! apcu_exists( 'tbk:gx:' . $m[1] ) ) {
				return $m[1];
			}
		}
		$c = is_string( $_COOKIE['tbc'] ?? null ) ? $_COOKIE['tbc'] : '';
		if ( preg_match( '~^((\d{10})\.(1[2-5])\.([0-9a-f]{32}))\.(\d{1,8})$~', $c, $m ) && abs( time() - $m[2] ) < 300 && hash_equals( self::imza( 'soru|' . $m[2] . '.' . $m[3] . '|' . self::ag( self::$ip ) ), $m[4] ) ) {
			$h = hash( 'sha256', $m[1] . '.' . $m[5], true );
			if ( "\0" === $h[0] && ord( $h[1] ) < ( 1 << ( 16 - (int) $m[3] ) ) && (int) apcu_inc( 'tbk:k:' . $m[4], 1, $ok, 600 ) <= 6 ) {
				$i = bin2hex( random_bytes( 6 ) );
				$b = time() + 86400 * max( 1, min( 30, (int) self::ayar()['gecis_gun'] ) );
				setcookie( 'tbk', "$i.$b." . self::imza( "gecis|$i|$b|$ajan|" . self::$ulke ), array( 'expires' => $b, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax' ) );
				setcookie( 'tbc', '', array( 'expires' => 1, 'path' => '/', 'secure' => true, 'samesite' => 'Lax' ) );
				self::kaydet( 'gecti' );
				return $i;
			}
		}
		return '';
	}

	const AILE_AD = array( 'paylasim' => 'paylaşım', 'reklam' => 'reklam', 'yapayzeka' => 'yapay zekâ', 'arama' => 'arama', 'diger' => 'tanınmayan' );

	static function aileler() {
		$k = (array) self::ayar()['aile'];
		$r = array();
		foreach ( self::AILE as $ad => $m ) {
			$r[ $ad ] = in_array( $k[ $ad ] ?? '', array( 'serbest', 'yavas', 'engelle' ), true ) ? $k[ $ad ] : $m[1];
		}
		return $r;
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

	/** Oturum çerezinin özeti; adresle birlikte tutulur ki bir çerez başka ağlara dağıtılamasın. */
	private static function uye_anahtari() {
		$c = isset( $_COOKIE['xf_user'] ) && is_string( $_COOKIE['xf_user'] ) ? $_COOKIE['xf_user'] : '';
		foreach ( $_COOKIE as $k => $v ) {
			if ( 0 === strpos( (string) $k, 'wordpress_logged_in_' ) && is_string( $v ) ) {
				$c .= '|' . $v;
			}
		}
		return '' === $c ? '' : 'tbk:m:' . substr( hash( 'sha256', $c . '|' . self::kimlik( self::$ip ) ), 0, 32 );
	}

	/** Forum ve WordPress, oturumu gerçekten açık olan ziyaretçide çağırır. */
	static function uye_yaz() {
		if ( '' !== self::$ip && '' !== ( $k = self::uye_anahtari() ) && ! apcu_exists( $k ) ) {
			apcu_store( $k, 1, 86400 );
		}
	}

	/** WordPress eklentisi bulunamayan sayfalarda çağırır: arka arkaya adres deneyen tarayıcıyı yakalar. */
	static function bulunamadi() {
		if ( self::$ip && ! self::icinde( self::$ip, self::ayar()['izinli'] ) && ! preg_match( self::BOT, (string) ( $_SERVER['HTTP_USER_AGENT'] ?? '' ) ) && self::say( '404:' . self::kimlik( self::$ip ), 600 ) > 30 ) {
			self::yasakla( self::kimlik( self::$ip ), 'adres tarama' );
		}
	}

	// ---- Karar ----------------------------------------------------------

	static function calis() {
		if ( 'cli' === PHP_SAPI || 0 === stripos( (string) ( $_SERVER['HTTP_HOST'] ?? '' ), 'bilgin.' ) || ! function_exists( 'apcu_enabled' ) || ! apcu_enabled() || is_file( TBK_YOL . '/KAPAT' ) ) {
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
		list( self::$ulke, $sunucu, $google ) = self::nereden( $ip );
		self::ulke_say( false );
		$kim = self::kimlik( $ip );
		$ag  = self::ag( $ip );
		// 0) Google'ın kendisi (arama, AdSense, Ads): adresi doğrulanır, yasak dahil hiçbir kurala takılmaz
		if ( $google ) {
			if ( self::say( 'b:google' . $kim, 60 ) > 600 ) {
				self::engelle( 'google hız sınırı', 429, 60 );
			}
			self::kaydet( 'bot' );
			return self::dok();
		}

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
		// Çerezin yalnız var olması yetmez: forum ya da WordPress onu daha önce doğrulamış olmalı. Henüz doğrulanmamış üyeye birkaç sayfalık pay bırakılır.
		$cerez = self::uye_anahtari();
		$kesin = '' !== $cerez && apcu_exists( $cerez );
		$uye   = $kesin || ( '' !== $cerez && self::say( 'm:' . $kim, 600 ) <= 12 && self::say( 'm:' . $ag, 600 ) <= 60 );

		// 1) Giriş denemeleri
		if ( 'POST' === $yon && ( in_array( $betik, array( 'wp-login.php', 'xmlrpc.php' ), true ) || preg_match( '~^/+forum/.*\blogin/login\b|^/+forum/+install/~i', rawurldecode( $adres ) ) ) ) {
			if ( self::say( 'g:' . $kim, 600 ) > $a['giris_sinir'] ) {
				self::yasakla( $kim, 'şifre denemesi', 86400 );
				self::engelle( 'şifre denemesi' );
			}
			if ( self::say( 'g:' . $ag, 600 ) > $a['giris_sinir'] * 4 ) {
				self::engelle( 'şifre denemesi (ağ)', 429, 600 );
			}
		}

		// 2) Saldırı kalıbı (yalnız adresin sorgu kısmında; konu başlıkları etkilenmez)
		if ( ! $kesin ) {
			$sorgu = rawurldecode( (string) substr( strstr( $adres, '?' ) ?: '', 1, 2000 ) );
			if ( '' !== $sorgu && preg_match( '~(\.\./){2,}|/etc/passwd|\bunion[\s+/*]+(all[\s+/*]+)?select\b|information_schema|\b(sleep|benchmark|extractvalue|updatexml)\s*\(\s*\d|php://(input|filter)|\$\{jndi:|\bbase64_decode\s*\(|auto_prepend_file~i', $sorgu ) ) {
				if ( self::say( 'x:' . $kim, 3600 ) >= 3 ) {
					self::yasakla( $kim, 'saldırı kalıbı', 86400 );
				}
				self::engelle( 'saldırı kalıbı' );
			}
		}

		// 4) Adresinden doğrulanan arama motorları
		$aileler = self::aileler();
		foreach ( self::MOTOR as $ad => $m ) {
			if ( preg_match( $m[0], $ajan ) ) {
				$v = self::motor_mu( $m[1], $ip );
				if ( $v < 0 ) {
					self::engelle( 'sahte ' . $ad . ' botu' );
				}
				$kural = 'google' === $ad ? 'serbest' : $aileler['arama'];
				if ( 'engelle' === $kural ) {
					self::engelle( 'kapalı bot: arama' );
				}
				$sinir = $v > 0 && 'serbest' === $kural ? $m[2] : 20;
				if ( $sinir && self::say( "b:$ad" . ( $v > 0 ? '' : $kim ), 60 ) > $sinir ) {
					self::engelle( $ad . ' botu hız sınırı', 429, 120 );
				}
				self::kaydet( 'bot' );
				return self::dok();
			}
		}

		// Makinelerin okuduğu adresler: ülke kuralı ve doğrulama uygulanmaz, hız sınırı uygulanır.
		$besleme = (bool) preg_match( '~/(feed|rss)/?$|sitemap[^/]*$|/robots\.txt$|/ads\.txt$|\.rss$|^/forum/oembed~', $yol );

		// 5) Kendini tanıtan diğer botlar; ülke kuralı bunlara uygulanmaz
		if ( ! $kesin ) {
			foreach ( self::AILE as $ad => $m ) {
				if ( ! preg_match( $m[0], $ajan ) && ! ( 'diger' === $ad && '' === $ajan ) ) {
					continue;
				}
				$kural = $aileler[ $ad ];
				// Beslemeler, site haritası ve kurallar dosyası her bota açıktır; yalnız yavaşlatılır.
				if ( 'engelle' === $kural && $besleme ) {
					$kural = 'yavas';
				}
				if ( 'engelle' === $kural ) {
					self::engelle( 'kapalı bot: ' . ( self::AILE_AD[ $ad ] ?? $ad ) );
				}
				$bot = preg_match( '~([a-z][a-z0-9_-]*(?:bot|crawler|spider|indexer|externalhit)[a-z]*)~i', $ajan, $x ) ? strtolower( $x[1] ) : $kim;
				if ( 'serbest' === $kural ? self::say( 'b:' . $ad . $kim, 60 ) > $m[2] || self::say( 'b:' . $ad, 60 ) > 600 : self::say( 'b:' . $bot, 60 ) > 20 ) {
					self::engelle( 'bot hız sınırı', 429, 300 );
				}
				self::kaydet( 'bot' );
				return self::dok();
			}
		}

		// 6) Ülke ve sunucu ağı. Forum yönetim paneli dışarıda tutulur ki yanlış bir kural oradan düzeltilebilsin.
		if ( 'admin.php' === $betik && 0 === strpos( $yol, '/forum/' ) ) {
			return self::dok();
		}
		$gecis = null;
		$kural = $besleme ? 'serbest' : self::ulke_kurali( self::$ulke );
		$neden = 'ülke doğrulaması';
		if ( $sunucu && ! $besleme && 'engelle' !== $kural && 'serbest' !== $a['sunucu_agi'] ) {
			$kural = $a['sunucu_agi'];
			$neden = 'sunucu ağı';
		}
		if ( 'engelle' === $kural ) {
			$neden = 'sunucu ağı' === $neden ? $neden : 'engelli ülke';
			if ( ! $uye ) {
				self::engelle( $neden );
			}
			$kural = 'dogrula'; // Yurt dışına çıkan üye engellenmez, doğrulama ister.
			$uye   = '' !== ( $gecis = self::gecis( $ajan ) );
		}
		if ( ! $uye && $a['kayit_ulke'] && preg_match( '~^/forum/(index\.php\?)?register~', $adres ) && ! in_array( self::$ulke, (array) $a['ulke_serbest'], true ) ) {
			self::engelle( 'yurt dışından üyelik' );
		}
		if ( ! $uye && 'dogrula' === $kural && 'wp-login.php' === $betik && 'postpass' !== ( $_GET['action'] ?? '' ) && '' === ( $gecis = $gecis ?? self::gecis( $ajan ) ) ) {
			'GET' === $yon ? self::dogrula( $neden ) : self::engelle( 'doğrulamasız form' );
		}
		if ( ! $uye && 'dogrula' === $kural && 'POST' === $yon && in_array( $betik, array( 'xmlrpc.php', 'wp-comments-post.php' ), true ) && '' === ( $gecis = $gecis ?? self::gecis( $ajan ) ) ) {
			self::engelle( 'doğrulamasız form' );
		}
		if ( ! $uye && 'dogrula' === $kural && 'POST' === $yon && preg_match( '~^/forum/(index\.php\?)?(login|register|lost-password|misc/contact|cesitli/contact)~', $adres ) && '' === ( $gecis = $gecis ?? self::gecis( $ajan ) ) ) {
			self::engelle( 'doğrulamasız form' );
		}

		// 7) Hız sınırı
		$hiz = self::say( 'h:' . $kim, 60 );
		if ( $uye ) {
			if ( $hiz > $a['uye_sinir'] ) {
				self::engelle( 'üye hız sınırı', 429, 60 );
			}
			return self::dok();
		}
		$sayfa = ! $besleme && 'index.php' === $betik && 'GET' === $yon && 'XMLHttpRequest' !== ( $_SERVER['HTTP_X_REQUESTED_WITH'] ?? '' ) && in_array( $_SERVER['HTTP_SEC_FETCH_DEST'] ?? 'document', array( 'document', 'empty', '' ), true )
			&& ! preg_match( '~^/(wp-json|feed)|/feed/?$|sw/|\.(xml|txt|json|js|css)$|^/forum/(job|api|oembed)~', $yol . '?' . ( $_SERVER['QUERY_STRING'] ?? '' ) );
		if ( $hiz > $a['ip_yasak'] ) {
			self::yasakla( $kim, 'aşırı istek' );
			self::engelle( 'aşırı istek', 429, 900 );
		}
		if ( ! $sayfa ) {
			return self::dok();
		}

		// 8) Doğrulama gerektiren durumlar
		$gecis = $gecis ?? self::gecis( $ajan );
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
		if ( 'dogrula' === $kural ) {
			self::dogrula( $neden );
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
