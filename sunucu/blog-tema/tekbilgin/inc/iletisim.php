<?php
/** İletişim formu. İleti yöneticiye e-postayla gider, bir kopyası Görünüm > İletişim iletileri sayfasında durur (son 100). */
defined( 'ABSPATH' ) || exit;

add_action( 'template_redirect', function () {
	if ( ! is_page( 'iletisim' ) || 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) ) { return; }
	$a = fn( $k, $n ) => mb_substr( trim( wp_unslash( (string) ( $_POST[ $k ] ?? '' ) ) ), 0, $n ); // phpcs:ignore
	$d = function ( $s ) { nocache_headers(); wp_safe_redirect( add_query_arg( 'durum', $s, get_permalink() ) . '#form' ); exit; };
	$ad = sanitize_text_field( $a( 'tb_ad', 80 ) );
	$ep = sanitize_email( $a( 'tb_eposta', 120 ) );
	$ko = sanitize_text_field( $a( 'tb_konu', 120 ) );
	$il = sanitize_textarea_field( $a( 'tb_ileti', 5000 ) );
	// Görünmeyen alan doluysa ya da form birkaç saniyeden kısa sürede dolduysa gönderen bir robottur: başarılı görünür, iletilmez.
	if ( '' !== $a( 'tb_site', 50 ) || (int) $a( 'tb_sure', 9 ) < 4 ) { $d( 'tamam' ); }
	if ( '' === $ad || ! is_email( $ep ) || mb_strlen( $il ) < 10 ) { $d( 'eksik' ); }
	$k = 'tkb:il:' . md5( (string) ( $_SERVER['REMOTE_ADDR'] ?? '' ) );
	if ( function_exists( 'apcu_add' ) ) {
		apcu_add( $k, 0, HOUR_IN_SECONDS );
		if ( apcu_inc( $k ) > 4 ) { $d( 'cok' ); }
	}
	$l = (array) get_option( 'tkb_iletiler', array() );
	array_unshift( $l, array( 'z' => time(), 'ad' => $ad, 'ep' => $ep, 'ko' => $ko, 'il' => $il ) );
	update_option( 'tkb_iletiler', array_slice( $l, 0, 100 ), false );
	wp_mail( get_option( 'admin_email' ), 'Tek Bilgin iletişim: ' . ( $ko ?: $ad ), "Ad: $ad\nE-posta: $ep\nKonu: $ko\n\n$il", array( 'Reply-To: ' . $ep ) );
	$d( 'tamam' );
} );

add_action( 'admin_menu', function () {
	add_theme_page( 'İletişim iletileri', 'İletişim iletileri', 'manage_options', 'tkb-iletiler', function () {
		echo '<div class="wrap"><h1>İletişim iletileri</h1>';
		$l = array_filter( (array) get_option( 'tkb_iletiler', array() ) );
		if ( ! $l ) { echo '<p>Henüz ileti yok.</p>'; }
		foreach ( $l as $m ) {
			echo '<div class="card" style="max-width:760px"><p><b>', esc_html( $m['ko'] ?: 'Konu yok' ), '</b><br>', esc_html( $m['ad'] ), ' · <a href="mailto:', esc_attr( $m['ep'] ), '">', esc_html( $m['ep'] ), '</a> · ', esc_html( wp_date( 'j F Y H:i', $m['z'] ) ), '</p><p>', nl2br( esc_html( $m['il'] ) ), '</p></div>'; // phpcs:ignore
		}
		echo '</div>';
	} );
} );
