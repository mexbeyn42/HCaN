<?php
/** Okunma/beğeni sayacı. WordPress'i ve veritabanını açmaz; sayı bellekte birikir (inc/sayac.php yazar). IP saklanmaz, yalnız günlük özetine bakılır. */
$t = $_POST['t'] ?? '';
$i = (int) ( $_POST['i'] ?? 0 );
http_response_code( 204 );
header( 'Cache-Control: no-store' );
if ( 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) || ! in_array( $t, array( 'g', 'b' ), true ) || $i < 1 || $i > 9999999 || ! function_exists( 'apcu_enabled' ) || ! apcu_enabled() ) { exit; }
if ( preg_match( '~bot|crawl|spider|slurp|preview|headless|lighthouse~i', $_SERVER['HTTP_USER_AGENT'] ?? 'bot' ) ) { exit; }
$k = 'tkb:k:' . substr( md5( $t . $i . date( 'Ymd' ) . ( $_SERVER['REMOTE_ADDR'] ?? '' ) ), 0, 16 );
if ( apcu_add( $k, 1, 'g' === $t ? 3600 : 86400 ) ) {
	apcu_add( "tkb:s:$t:$i", 0, 0 );
	apcu_inc( "tkb:s:$t:$i" );
}
