<?php
/** Okunma/beğeni sayacı. Okunma WordPress'i açmaz, bellekte birikir (inc/sayac.php yazar). Beğeni seyrektir: hemen yazılır, yeni sayı döner. IP saklanmaz, yalnız günlük özetine bakılır. */
$t = $_POST['t'] ?? '';
$i = (int) ( $_POST['i'] ?? 0 );
http_response_code( 204 );
header( 'Cache-Control: no-store' );
if ( 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) || ! in_array( $t, array( 'g', 'b' ), true ) || $i < 1 || $i > 9999999 || ! function_exists( 'apcu_enabled' ) || ! apcu_enabled() ) { exit; }
if ( preg_match( '~bot|crawl|spider|slurp|preview|headless|lighthouse~i', $_SERVER['HTTP_USER_AGENT'] ?? 'bot' ) ) { exit; }
$k = 'tkb:k:' . substr( md5( $t . $i . date( 'Ymd' ) . ( $_SERVER['REMOTE_ADDR'] ?? '' ) ), 0, 16 );
$yeni = apcu_add( $k, 1, 'g' === $t ? 3600 : 86400 );
if ( 'g' === $t ) {
	if ( $yeni ) {
		apcu_add( "tkb:s:g:$i", 0, 0 );
		apcu_inc( "tkb:s:g:$i" );
	}
	exit;
}
// Bir kaynaktan günde en çok 60 beğeni isteği işlenir
$s = 'tkb:h:' . substr( md5( date( 'Ymd' ) . ( $_SERVER['REMOTE_ADDR'] ?? '' ) ), 0, 16 );
apcu_add( $s, 0, 86400 );
if ( apcu_inc( $s ) > 60 ) { http_response_code( 429 ); exit; }
define( 'WP_USE_THEMES', false );
require dirname( __DIR__, 3 ) . '/wp-load.php';
$n = function_exists( 'tkb_begen' ) ? tkb_begen( $i, $yeni ) : null;
if ( null === $n ) { http_response_code( 404 ); exit; }
http_response_code( 200 );
header( 'Content-Type: application/json' );
echo json_encode( array( 'n' => tkb_sayi( $n ) ) );
