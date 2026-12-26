<?php
/** Okunma ve beğeni. Okunma say.php ile sunucunun belleğinde birikir (WordPress açılmaz), saatte bir toplu yazılır; beğeni hemen yazılır. */
defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	if ( ! wp_next_scheduled( 'tkb_sayac' ) ) { wp_schedule_event( time() + 600, 'hourly', 'tkb_sayac' ); }
} );
add_action( 'switch_theme', fn() => wp_clear_scheduled_hook( 'tkb_sayac' ) );
add_action( 'tkb_sayac', function () {
	global $wpdb;
	if ( ! class_exists( 'APCUIterator' ) || ! apcu_enabled() ) { return; }
	foreach ( new APCUIterator( '~^tkb:s:[gb]:\d+$~', APC_ITER_KEY | APC_ITER_VALUE ) as $x ) {
		list( , , $t, $id ) = explode( ':', $x['key'] );
		$n = (int) apcu_fetch( $x['key'] );
		if ( $n < 1 ) { continue; }
		apcu_delete( $x['key'] );
		if ( 'publish' !== get_post_status( (int) $id ) ) { continue; }
		$ad = 'g' === $t ? 'tkb_okunma' : 'tkb_begeni';
		add_post_meta( (int) $id, $ad, 0, true );
		$wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->postmeta} SET meta_value = CAST(meta_value AS UNSIGNED) + %d WHERE post_id = %d AND meta_key = %s LIMIT 1", $n, $id, $ad ) );
		clean_post_cache( (int) $id );
	}
} );

/** Beğeniyi yazar, yazının önbellekteki sayfasını yeniler. @return ?int yeni toplam; yazı yoksa null */
function tkb_begen( $id, $ekle ) {
	global $wpdb;
	if ( 'post' !== get_post_type( $id ) || 'publish' !== get_post_status( $id ) ) { return null; }
	if ( $ekle ) {
		add_post_meta( $id, 'tkb_begeni', 0, true );
		$wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->postmeta} SET meta_value = CAST(meta_value AS UNSIGNED) + 1 WHERE post_id = %d AND meta_key = 'tkb_begeni' LIMIT 1", $id ) );
		wp_cache_delete( $id, 'post_meta' );
		do_action( 'litespeed_purge_post', $id );
	}
	return (int) get_post_meta( $id, 'tkb_begeni', true );
}
