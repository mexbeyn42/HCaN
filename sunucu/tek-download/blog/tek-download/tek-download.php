<?php
/**
 * Plugin Name: Tek Download
 * Description: Yazılardaki dosya bağlantılarını indirme kartına çevirir: boyut, tarih, tür, indirilme sayısı, indirenler ve VirusTotal sonucu.
 * Version: 1.0.0
 * Author: Tek Bilgin
 * Requires PHP: 7.4
 */
defined( 'ABSPATH' ) || exit;

const TEKDL_SURUM   = '1.0.6';
const TEKDL_UZANTI  = 'zip|rar|7z|apk|xapk|tar|gz|xz|exe|msi|img|iso|bin|pdf|mp3|wav|docx?|xlsx?|pptx?|txt';
const TEKDL_EN_FAZLA = 60;

require __DIR__ . '/Tur.php';
require __DIR__ . '/VirusTotal.php';

function tekdl_tablo( $ek = '' ) {
	global $wpdb;
	return $wpdb->prefix . 'tek_dl' . $ek;
}

register_activation_hook( __FILE__, function () {
	global $wpdb;
	$c = $wpdb->get_charset_collate();
	$d = tekdl_tablo();
	$u = tekdl_tablo( '_uye' );
	$wpdb->query( "CREATE TABLE IF NOT EXISTS $d (id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, yol VARCHAR(190) NOT NULL, indirme INT UNSIGNED NOT NULL DEFAULT 0, sha256 CHAR(64) NOT NULL DEFAULT '', durum TINYINT UNSIGNED NOT NULL DEFAULT 0, analiz VARCHAR(200) NOT NULL DEFAULT '', zararli SMALLINT UNSIGNED NOT NULL DEFAULT 0, supheli SMALLINT UNSIGNED NOT NULL DEFAULT 0, toplam SMALLINT UNSIGNED NOT NULL DEFAULT 0, tarih INT UNSIGNED NOT NULL DEFAULT 0, deneme TINYINT UNSIGNED NOT NULL DEFAULT 0, sonraki INT UNSIGNED NOT NULL DEFAULT 0, UNIQUE KEY yol (yol), KEY sira (durum, sonraki)) $c" );
	$wpdb->query( "CREATE TABLE IF NOT EXISTS $u (dosya INT UNSIGNED NOT NULL, uye INT UNSIGNED NOT NULL, ad VARCHAR(60) NOT NULL, son INT UNSIGNED NOT NULL, adet INT UNSIGNED NOT NULL DEFAULT 1, PRIMARY KEY (dosya, uye)) $c" );
} );
register_deactivation_hook( __FILE__, function () {
	wp_clear_scheduled_hook( 'tekdl_tara' );
} );

/** Yüklemeler klasöründeki dosya; dışarıdaysa ya da yoksa boş. */
function tekdl_yol( $yol ) {
	$kok = realpath( wp_get_upload_dir()['basedir'] );
	$f   = $kok ? realpath( $kok . '/' . $yol ) : false;
	return $f && 0 === strpos( $f, $kok . '/' ) && is_file( $f ) && preg_match( '/\.(' . TEKDL_UZANTI . ')$/i', $f ) ? $f : '';
}

function tekdl_boyut( $n ) {
	foreach ( array( 'GB' => 1073741824, 'MB' => 1048576, 'KB' => 1024 ) as $b => $k ) {
		if ( $n >= $k ) {
			return number_format_i18n( $n / $k, 1 ) . ' ' . $b;
		}
	}
	return $n . ' bayt';
}

function tekdl_ikon( $i ) {
	return '<svg aria-hidden="true"><use href="' . esc_url( plugins_url( 'ikon.svg?' . TEKDL_SURUM, __FILE__ ) ) . '#' . $i . '"></use></svg>';
}

function tekdl_kart( $d, $f ) {
	$t  = TekDL_Tur::bul( $d->yol );
	$vt = '';
	if ( 1 === (int) $d->durum ) {
		$u  = $d->zararli + $d->supheli;
		$vt = '<a class="tekdl-vt tekdl-vt--' . ( $u ? 'uyari' : 'temiz' ) . '" href="https://www.virustotal.com/gui/file/' . esc_attr( $d->sha256 ) . '" target="_blank" rel="nofollow noopener">' . tekdl_ikon( 'k-kalkan' ) . 'VirusTotal: ' . $u . '/' . (int) $d->toplam . ( $u ? ' uyarı' : ' temiz' ) . ' <u>Rapor</u></a>';
	} elseif ( 4 === (int) $d->durum ) {
		$vt = '<span class="tekdl-vt">VirusTotal: taranıyor</span>';
	}
	$bil = '';
	foreach ( array( array( 'k-boyut', 'Boyut', tekdl_boyut( filesize( $f ) ) ), array( 'k-tarih', 'Yükleme', wp_date( 'd.m.Y', filemtime( $f ) ) ), array( 'k-tur', 'Tür', $t['ad'] ), array( 'k-indir', 'İndirme', number_format_i18n( $d->indirme ) ) ) as $b ) {
		$bil .= '<span>' . tekdl_ikon( $b[0] ) . $b[1] . ': <b>' . esc_html( $b[2] ) . '</b></span>';
	}
	$ad = esc_html( basename( $d->yol ) );
	return '<span class="tekdl"><span class="tekdl-ust"><span class="tekdl-ik tekdl-ik--' . $t['ikon'] . '">' . tekdl_ikon( $t['ikon'] ) . esc_html( $t['uzanti'] ) . '</span>'
		. '<span class="tekdl-ic"><span class="tekdl-ad" title="' . $ad . '">' . $ad . '</span><span class="tekdl-bil">' . $bil . '</span>' . $vt . '</span></span>'
		. '<span class="tekdl-dug"><a class="tekdl-indir" href="' . esc_url( home_url( '/?tekdl=' . $d->id ) ) . '" rel="nofollow">' . tekdl_ikon( 'k-indir' ) . 'İndir</a><button type="button" aria-expanded="false" data-tekdl="' . esc_url( home_url( '/?tekdl-liste=' . $d->id ) ) . '">' . tekdl_ikon( 'k-kisi' ) . 'İndirenler' . str_replace( '<svg', '<svg class="tekdl-ac"', tekdl_ikon( 'k-asagi' ) ) . '</button></span></span>';
}

/** Arka arkaya gelen kartları tek satırlık şeritte toplar. */
function tekdl_serit( $c ) {
	$ara = '(?:\s|<br ?/?>|</p>\s*<p\b[^>]*>)*';
	return preg_replace_callback( '~<span class="tekdl">(?:(?!<!--tekdl-->).)*<!--tekdl-->(?:' . $ara . '<span class="tekdl">(?:(?!<!--tekdl-->).)*<!--tekdl-->)*~s', function ( $m ) {
		$k  = array_filter( array_map( 'trim', explode( '<!--tekdl-->', preg_replace( '~<!--tekdl-->(?:\s|<br ?/?>|</?p\b[^>]*>)+~', '<!--tekdl-->', $m[0] ) ) ) );
		$ok = function ( $i, $s, $y ) {
			return '<button type="button" class="tekdl-ok' . $s . '" aria-label="' . $y . '">' . tekdl_ikon( $i ) . '</button>';
		};
		return '<span class="tekdl-serit">' . $ok( 'k-sol', ' tekdl-ok--sol', 'Önceki' ) . $ok( 'k-sag', ' tekdl-ok--sag', 'Sonraki' ) . '<span class="tekdl-ray">' . implode( '', $k ) . '</span></span><!--tekdl-->';
	}, $c ) ?? $c;
}

// Temanın elle doldurulan indirme kutusu, dosya bu sitedeyse aynı karta dönüşür.
add_filter( 'pre_do_shortcode_tag', function ( $r, $ad, $ek ) {
	$f = is_array( $ek ) ? (string) ( $ek['file'] ?? '' ) : '';
	return false === $r && 'pars_download' === $ad && ! is_admin() && ! is_feed() && preg_match( '~/wp-content/uploads/([^"\s]+\.(?:' . TEKDL_UZANTI . '))$~i', $f, $m ) && tekdl_yol( rawurldecode( $m[1] ) ) ? '<a href="' . esc_url( $f ) . '">' . esc_html( $ek['title'] ?? 'İndir' ) . '</a>' : $r;
}, 10, 3 );

add_filter( 'the_content', function ( $h ) {
	if ( is_admin() || is_feed() || ! is_singular() || ! in_the_loop() || ! is_main_query() || false === strpos( $h, '/wp-content/uploads/' ) ) {
		return $h;
	}
	global $wpdb;
	$adres = '(?:https?:)?(?://(?:www\.)?' . preg_quote( preg_replace( '/^www\./', '', (string) wp_parse_url( home_url(), PHP_URL_HOST ) ), '~' ) . ')?/wp-content/uploads/([^"\'?#]+\.(?:' . TEKDL_UZANTI . '))(?:\?[^"\']*)?';
	// Ses oynatıcı kalır, altına kartı eklenir; içindeki yedek bağlantıya dokunulmaz.
	$desen = '~<audio\b.*?</audio>|<a\b[^>]*\bhref=["\']' . $adres . '["\'][^>]*>(?:(?!</a>).)*</a>~is';
	if ( ! preg_match_all( $desen, $h, $m, PREG_SET_ORDER ) ) {
		return $h;
	}
	$bul = function ( $x ) use ( $adres ) {
		$y = $x[1] ?? '';
		if ( '' === $y && preg_match( '~\bsrc=["\']' . $adres . '["\']~i', $x[0], $s ) ) {
			$y = $s[1];
		}
		return rawurldecode( html_entity_decode( $y ) );
	};
	$dosya = array();
	foreach ( $m as $x ) {
		$y = $bul( $x );
		if ( '' !== $y && strlen( $y ) <= 190 && count( $dosya ) < TEKDL_EN_FAZLA && ( $f = tekdl_yol( $y ) ) ) {
			$dosya[ $y ] = $f;
		}
	}
	if ( ! $dosya ) {
		return $h;
	}
	$t    = tekdl_tablo();
	$yer  = implode( ',', array_fill( 0, count( $dosya ), '%s' ) );
	$oku  = function () use ( $wpdb, $t, $yer, $dosya ) {
		return array_column( (array) $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE yol IN ($yer)", array_keys( $dosya ) ) ), null, 'yol' ); // phpcs:ignore
	};
	$kayit = $oku();
	if ( $yeni = array_diff_key( $dosya, $kayit ) ) {
		$wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO $t (yol) VALUES " . implode( ',', array_fill( 0, count( $yeni ), '(%s)' ) ), array_keys( $yeni ) ) ); // phpcs:ignore
		$kayit = $oku();
		tekdl_sirala();
	}
	$son = 0;
	$c   = preg_replace_callback( $desen, function ( $x ) use ( $bul, $kayit, $dosya ) {
		$y = $bul( $x );
		if ( ! isset( $kayit[ $y ], $dosya[ $y ] ) ) {
			return $x[0];
		}
		return ( 0 === stripos( $x[0], '<audio' ) ? $x[0] : '' ) . tekdl_kart( $kayit[ $y ], $dosya[ $y ] ) . '<!--tekdl-->';
	}, $h );
	if ( null === $c ) {
		return $h;
	}
	// Eski "açılır kutu" eklentisi kaldırıldığı için kartın çevresinde çiğ kod görünüyordu.
	if ( ! shortcode_exists( 'su_spoiler' ) ) {
		$c = preg_replace( '~\[su_spoiler[^\]]*\]((?:\s|<br ?/?>|</?(?:strong|span|p)\b[^>]*>)*<span class="tekdl">(?:(?!\[su_spoiler).)*?<!--tekdl-->(?:\s|<br ?/?>|</?(?:strong|span|p)\b[^>]*>)*)\[/su_spoiler\]~s', '$1', $c ) ?? $c;
	}
	$c = tekdl_serit( $c );
	$p = strrpos( $c, '<!--tekdl-->' );
	if ( false !== $p && is_singular( 'post' ) && function_exists( 'tbr_uygun' ) && tbr_uygun() ) {
		// Reklam, son dosyayı saran bütün kutular kapandıktan sonra gelir; açılır kutunun içine girmez.
		$derin = 0;
		preg_match_all( '~<(/?)(div|details|section|figure|table|ul|ol|blockquote|p|h[1-6])\b[^>]*>~i', $c, $e, PREG_SET_ORDER | PREG_OFFSET_CAPTURE );
		foreach ( $e as $x ) {
			$derin += $x[1][0] ? -1 : 1;
			if ( $x[0][1] > $p && $derin <= 0 ) {
				$b = $x[0][1] + ( $x[1][0] ? strlen( $x[0][0] ) : 0 );
				$c = substr( $c, 0, $b ) . '<div class="tb-rk tekdl-reklam" role="complementary" aria-label="Reklam"><ins class="adsbygoogle" style="display:block" data-ad-client="' . TBR_MUSTERI . '" data-ad-slot="' . TBR_YATAY . '" data-ad-format="horizontal" data-full-width-responsive="false"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>' . substr( $c, $b );
				break;
			}
		}
	}
	$ek = '<style>' . file_get_contents( __DIR__ . '/kart.css' ) . file_get_contents( __DIR__ . '/blog.css' ) . '</style>';
	return $ek . str_replace( '<!--tekdl-->', '', $c ) . '<script>' . file_get_contents( __DIR__ . '/serit.js' ) . '</script>';
}, 97 );

/* ---------- İndirme ve indirenler ---------- */
/** Forumu yalnız düğmeye basılınca açar; sayfa açılışına yük binmez. */
function tekdl_forum() {
	$x = ABSPATH . 'forum/src/XF.php';
	if ( ! is_file( $x ) ) {
		return false;
	}
	try {
		require_once $x;
		\XF::start( ABSPATH . 'forum' );
		\XF::setupApp( 'XF\Pub\App' )->start();
		return class_exists( 'TekBilgin\Download\Liste' );
	} catch ( \Throwable $e ) {
		return false;
	}
}

add_action( 'init', function () {
	$no = (int) ( $_GET['tekdl'] ?? 0 );
	$li = (int) ( $_GET['tekdl-liste'] ?? 0 );
	if ( ! $no && ! $li ) {
		return;
	}
	global $wpdb;
	$t = tekdl_tablo();
	$u = tekdl_tablo( '_uye' );
	do_action( 'litespeed_control_set_nocache', 'tek download' );
	nocache_headers();
	header( 'X-Robots-Tag: noindex, nofollow' );
	$d = $wpdb->get_row( $wpdb->prepare( "SELECT id, yol FROM $t WHERE id = %d", $no ?: $li ) ); // phpcs:ignore
	if ( ! $d || ! tekdl_yol( $d->yol ) ) {
		wp_die( 'Dosya bulunamadı.', 'Tek Download', array( 'response' => 404 ) );
	}
	if ( $li ) {
		// Listeyi kimin göreceğini forumdaki grup izni belirler.
		$c = array();
		if ( tekdl_forum() && \TekBilgin\Download\Liste::gorebilir() ) {
			$l = $wpdb->get_results( $wpdb->prepare( "SELECT uye, son, adet FROM $u WHERE dosya = %d ORDER BY son DESC LIMIT %d", $d->id, \TekBilgin\Download\Liste::ADET ) ); // phpcs:ignore
			$k = \XF::em()->findByIds( 'XF:User', array_map( 'intval', array_column( $l, 'uye' ) ) );
			$c = array(
				'liste'  => array_map( function ( $r ) use ( $k ) {
					return \TekBilgin\Download\Liste::satir( $k[ (int) $r->uye ] ?? null, (int) $r->son, (int) $r->adet );
				}, $l ),
				'toplam' => (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $u WHERE dosya = %d", $d->id ) ), // phpcs:ignore
			);
		}
		wp_send_json( (object) $c );
	}
	$kim = null;
	if ( preg_grep( '/^xf_(user|session)$/', array_keys( $_COOKIE ) ) && tekdl_forum() && \XF::visitor()->user_id ) {
		$kim = array( (int) \XF::visitor()->user_id, (string) \XF::visitor()->username );
	}
	if ( 'GET' === $_SERVER['REQUEST_METHOD'] && ! preg_match( '/bot|crawl|spider|slurp|facebookexternalhit/i', $_SERVER['HTTP_USER_AGENT'] ?? 'bot' ) ) {
		$wpdb->query( $wpdb->prepare( "UPDATE $t SET indirme = indirme + 1 WHERE id = %d", $d->id ) ); // phpcs:ignore
		if ( $kim ) {
			$wpdb->query( $wpdb->prepare( "INSERT INTO $u (dosya, uye, ad, son) VALUES (%d, %d, %s, %d) ON DUPLICATE KEY UPDATE ad = VALUES(ad), adet = adet + IF(son < VALUES(son) - 120, 1, 0), son = VALUES(son)", $d->id, $kim[0], $kim[1], time() ) ); // phpcs:ignore
		}
	}
	wp_redirect( wp_get_upload_dir()['baseurl'] . '/' . implode( '/', array_map( 'rawurlencode', explode( '/', $d->yol ) ) ), 302, 'Tek Download' );
	exit;
}, 1 );

/* ---------- VirusTotal: anahtar forumla ortaktır (Yönetim > Ayarlar > Tek Download) ---------- */
function tekdl_sirala( $sn = 60 ) {
	if ( ! wp_next_scheduled( 'tekdl_tara' ) ) {
		wp_schedule_single_event( time() + $sn, 'tekdl_tara' );
	}
}
add_action( 'tekdl_tara', function () {
	global $wpdb;
	$t  = tekdl_tablo();
	$vt = new TekDL_VirusTotal( dirname( ABSPATH ) );
	if ( '' === $vt->anahtar() ) {
		return tekdl_sirala( HOUR_IN_SECONDS );
	}
	$d = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE durum IN (0, 4) AND sonraki <= %d ORDER BY durum DESC, id DESC LIMIT 1", time() ), ARRAY_A ); // phpcs:ignore
	if ( $d ) {
		$f = tekdl_yol( $d['yol'] );
		$wpdb->update( $t, $vt->ilerlet( $d, $f ?: null, strtolower( pathinfo( $d['yol'], PATHINFO_EXTENSION ) ), true ) ?? array( 'sonraki' => time() + 60 ), array( 'id' => $d['id'] ) );
	}
	if ( $wpdb->get_var( "SELECT 1 FROM $t WHERE durum IN (0, 4) LIMIT 1" ) ) { // phpcs:ignore
		tekdl_sirala( max( 60, $vt->kalan() ) );
	}
} );

/* ---------- Yükleme ---------- */
add_filter( 'upload_mimes', function ( $m ) {
	return $m + array( 'apk' => 'application/vnd.android.package-archive', 'img' => 'application/octet-stream' );
} );
add_filter( 'wp_check_filetype_and_ext', function ( $r, $f, $ad ) {
	if ( empty( $r['ext'] ) && preg_match( '/\.(apk|img)$/i', $ad, $x ) && current_user_can( 'upload_files' ) ) {
		$apk = 'apk' === strtolower( $x[1] );
		if ( ! $apk || "PK\x03\x04" === file_get_contents( $f, false, null, 0, 4 ) ) {
			$r['ext']  = strtolower( $x[1] );
			$r['type'] = $apk ? 'application/vnd.android.package-archive' : 'application/octet-stream';
		}
	}
	return $r;
}, 10, 3 );
