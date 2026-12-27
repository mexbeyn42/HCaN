<?php
/** Yeni ya da güncellenen yazıyı Bing, Yandex ve diğer arama motorlarına anında bildirir (IndexNow, ücretsiz). Google bunu kullanmaz, o site haritasını okur. */
defined( 'ABSPATH' ) || exit;

function tkb_bildir_anahtar() {
	$a = (string) get_option( 'tkb_indexnow' );
	if ( '' === $a ) {
		$a = md5( wp_generate_password( 40 ) );
		update_option( 'tkb_indexnow', $a, true );
	}
	return $a;
}
// Doğrulama dosyası: /<anahtar>.txt
add_action( 'parse_request', function () {
	$y = (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ); // phpcs:ignore
	if ( preg_match( '#^/[0-9a-f]{32}\.txt$#', $y ) && '/' . tkb_bildir_anahtar() . '.txt' === $y ) {
		status_header( 200 );
		header( 'Content-Type: text/plain; charset=utf-8' );
		echo tkb_bildir_anahtar(); // phpcs:ignore
		exit;
	}
}, 0 );
add_action( 'transition_post_status', function ( $yeni, $eski, $p ) {
	if ( 'publish' !== $yeni || 'post' !== $p->post_type || wp_is_post_autosave( $p ) || get_transient( 'tkb_in_' . $p->ID ) ) { return; }
	set_transient( 'tkb_in_' . $p->ID, 1, 6 * HOUR_IN_SECONDS );
	wp_schedule_single_event( time() + 30, 'tkb_bildir', array( $p->ID ) );
}, 10, 3 );
add_action( 'tkb_bildir', function ( $id ) {
	if ( 'publish' !== get_post_status( $id ) ) { return; }
	wp_remote_post( 'https://api.indexnow.org/indexnow', array(
		'timeout' => 8,
		'headers' => array( 'Content-Type' => 'application/json; charset=utf-8' ),
		'body'    => wp_json_encode( array( 'host' => wp_parse_url( home_url(), PHP_URL_HOST ), 'key' => tkb_bildir_anahtar(), 'urlList' => array( get_permalink( $id ) ) ) ),
	) );
} );
