<?php
/** Yazı listeleri, kartlar ve küçük resimler. */
defined( 'ABSPATH' ) || exit;

add_action( 'pre_get_posts', function ( $q ) {
	if ( ! is_admin() && $q->is_main_query() && ! $q->is_feed() && ( $q->is_home() || $q->is_archive() || $q->is_search() ) ) {
		$q->set( 'posts_per_page', TKB_SAYFA );
		$q->set( 'ignore_sticky_posts', true );
		if ( $q->is_search() ) { $q->set( 'post_type', 'post' ); }
	}
}, 9999 );

/** Liste için küçük resim (160×100, ~3 KB). Bir kez üretilir, uploads/tb-kucuk içinde durur. */
function tkb_kucuk( $id ) {
	static $yeni = 0, $yer = null;
	$yer ??= wp_get_upload_dir();
	$ad    = '/tb-kucuk/' . (int) $id . '.webp';
	$yol   = $yer['basedir'] . $ad;
	if ( is_file( $yol ) ) { return $yer['baseurl'] . $ad; }
	$bos = $yer['basedir'] . '/tb-kucuk/' . (int) $id . '.yok';
	if ( $yeni < 3 && ! is_file( $bos ) ) { // Sayfa ilk açılışta yavaşlamasın diye her seferinde en çok üç tane.
		$yeni++;
		wp_mkdir_p( dirname( $yol ) );
		$k = get_attached_file( $id );
		$o = image_get_intermediate_size( $id, 'medium_large' );
		if ( $o && $k && is_file( dirname( $k ) . '/' . $o['file'] ) ) { $k = dirname( $k ) . '/' . $o['file']; }
		$d = $k && is_file( $k ) ? wp_get_image_editor( $k ) : new WP_Error( 'yok' );
		if ( ! is_wp_error( $d ) && ! is_wp_error( $d->resize( 160, 100, true ) ) ) {
			$d->set_quality( 72 );
			$s = $d->save( $yol, 'image/webp' );
			if ( ! is_wp_error( $s ) && is_file( $yol ) ) { return $yer['baseurl'] . $ad; }
		}
		@touch( $bos ); // phpcs:ignore
	}
	return (string) wp_get_attachment_image_url( $id, 'thumbnail' );
}

function tkb_renk( $kat ) {
	$r = array( '#b91c1c', '#1d4f91', '#0f766e', '#a21caf', '#b45309', '#15803d', '#4338ca', '#be185d', '#0e7490', '#4d7c0f', '#7c3aed' );
	return $r[ ( $kat ? $kat->term_id : 0 ) % count( $r ) ];
}
function tkb_kat( $id ) {
	$k = get_the_category( $id );
	return $k ? $k[0] : null;
}
function tkb_sayi( $n ) {
	return $n >= 10000 ? number_format_i18n( $n / 1000, 0 ) . ' B' : number_format_i18n( $n );
}
function tkb_baslik( $p ) {
	return wp_strip_all_tags( get_the_title( $p ) );
}
function tkb_etiket( $kat ) {
	return $kat ? '<span class="tbe" style="--r:' . tkb_renk( $kat ) . '">' . tkb_simge( 'k-' . $kat->slug, 'k-genel' ) . esc_html( $kat->name ) . '</span>' : '';
}

/** Bölüm kutusunun altındaki düğme. $ad ekran okuyucuya hangi bölüm olduğunu söyler. */
function tkb_hep( $adres, $ad, $sayi, $renk = '' ) {
	return '<div class="tb-hep"><a href="' . esc_url( $adres ) . '"' . ( $renk ? ' style="--r:' . $renk . '"' : '' ) . '><span class="tb-gizli">' . esc_html( $ad ) . ': </span>Tümünü gör <b>' . number_format_i18n( $sayi ) . '</b>' . tkb_simge( 'ok' ) . '</a></div>';
}

/** Forumdaki konu satırının blog karşılığı. $sayili: true tarih, okunma ve beğeni; 'kisa' tarih ve okunma; false yalnız başlık. */
function tkb_satir( $p, $etiketli = true, $sayili = true ) {
	$r = get_post_thumbnail_id( $p );
	$h = '<li class="tbs"><a class="tbs-a" href="' . esc_url( get_permalink( $p ) ) . '">';
	$h .= $r ? '<img src="' . esc_url( tkb_kucuk( $r ) ) . '" alt="' . esc_attr( tkb_baslik( $p ) . ' görseli' ) . '" width="64" height="40" loading="lazy" decoding="async">' : '<span class="tbs-bos">' . tkb_simge( 'k-genel' ) . '</span>';
	$h .= '<span class="tbs-m">' . ( $etiketli ? tkb_etiket( tkb_kat( $p->ID ) ) . ' ' : '' ) . '<span class="tbs-b">' . esc_html( tkb_baslik( $p ) ) . '</span></span>';
	if ( $sayili ) {
		$h .= '<span class="tbs-k"><time datetime="' . esc_attr( get_the_date( 'Y-m-d', $p ) ) . '">' . esc_html( get_the_date( 'j M Y', $p ) ) . '</time><span class="tbs-g">' . tkb_sayi( (int) get_post_meta( $p->ID, 'tkb_okunma', true ) ) . '</span>' . ( 'kisa' === $sayili ? '' : '<span class="tbs-l">' . tkb_sayi( (int) get_post_meta( $p->ID, 'tkb_begeni', true ) ) . '</span>' ) . '</span>';
	}
	return $h . '</a></li>';
}
function tkb_liste( $yazilar, $etiketli = true, $sayili = true ) {
	$h = '<ul class="tbl' . ( $sayili ? '' : ' tbl-s' ) . '">';
	foreach ( $yazilar as $p ) { $h .= tkb_satir( $p, $etiketli, $sayili ); }
	return $h . '</ul>';
}

/** Manşet kartı. $buyuk: kayan büyük kart, $ilk: açılışta görünen kart (öncelikli yüklenir). */
function tkb_kart( $p, $buyuk = false, $ilk = false ) {
	$h = '<a href="' . esc_url( get_permalink( $p ) ) . '">';
	$r = get_post_thumbnail_id( $p );
	if ( $r ) {
		$h .= wp_get_attachment_image( $r, $buyuk ? array( 768, 432 ) : array( 450, 253 ), false, array( 'alt' => tkb_baslik( $p ) . ' görseli', 'class' => '', 'sizes' => $buyuk ? '(max-width:700px) 100vw, 600px' : '(max-width:700px) 50vw, 300px', 'loading' => $ilk ? 'eager' : 'lazy', 'fetchpriority' => $ilk ? 'high' : 'auto', 'decoding' => 'async' ) );
	}
	return $h . '<span class="tbo-y">' . tkb_etiket( tkb_kat( $p->ID ) ) . '<b>' . esc_html( tkb_baslik( $p ) ) . '</b></span></a>';
}

/** Yazı listesi; kimlikler kısa süre bellekte tutulur, aynı sıralama her sayfada yeniden yapılmaz. */
function tkb_yazilar( $ek, $n, $sn = 1800 ) {
	$ek  += array( 'post_type' => 'post', 'post_status' => 'publish', 'posts_per_page' => $n, 'ignore_sticky_posts' => true, 'no_found_rows' => true, 'fields' => 'ids', 'update_post_meta_cache' => false, 'update_post_term_cache' => false );
	$ids  = tkb_bellek( 'l:' . tkb_surum() . ':' . md5( wp_json_encode( $ek ) ), $sn, fn() => ( new WP_Query( $ek ) )->posts );
	return tkb_getir( $ids );
}
function tkb_getir( $ids ) {
	$ids = array_map( 'intval', (array) $ids );
	_prime_post_caches( $ids, true, true );
	$y = array_values( array_filter( array_map( 'get_post', $ids ), fn( $p ) => $p && 'publish' === $p->post_status ) );
	tkb_resim_hazirla( $y );
	return $y;
}
function tkb_resim_hazirla( $yazilar ) {
	_prime_post_caches( array_filter( array_map( 'get_post_thumbnail_id', $yazilar ) ), false, true );
}
function tkb_okunan( $n = 10 ) {
	return tkb_yazilar( array( 'meta_key' => 'tkb_okunma', 'orderby' => 'meta_value_num' ), $n ); // phpcs:ignore
}

function tkb_sayfalar() {
	$b = paginate_links( array( 'mid_size' => 1, 'prev_text' => '‹ Önceki', 'next_text' => 'Sonraki ›' ) );
	return $b ? '<nav class="tbp" aria-label="Sayfalar">' . $b . '</nav>' : '';
}

/** Yan sütun: bölümler, çok okunanlar, forumdan. */
function tkb_yan() {
	echo '<aside class="tb-yan" aria-label="Yan sütun">';
	echo tkb_bellek( 'yan:' . tkb_surum(), 1800, function () { // phpcs:ignore
		$h = '<section class="tbk"><div class="tbk-b"><h2>Bölümler</h2></div><ul class="tb-bol">';
		foreach ( get_categories( array( 'orderby' => 'name', 'hide_empty' => true ) ) as $k ) {
			$h .= '<li><a href="' . esc_url( get_category_link( $k ) ) . '"><span class="tbi" style="--r:' . tkb_renk( $k ) . '">' . tkb_simge( 'k-' . $k->slug, 'k-genel' ) . '</span><span>' . esc_html( $k->name ) . '</span><small>' . number_format_i18n( $k->count ) . '</small></a></li>';
		}
		return $h . '</ul></section><section class="tbk"><div class="tbk-b"><h2>Çok okunanlar</h2></div>' . tkb_liste( tkb_okunan( 6 ), false, false ) . '</section>';
	} );
	$f = tkb_forum_konulari();
	if ( $f && ! is_home() ) {
		echo '<section class="tbk"><div class="tbk-b"><h2>Forumda yeni</h2></div>', tkb_forum_liste( array_slice( $f, 0, 6 ) ), '</section>'; // phpcs:ignore
	}
	echo '</aside>';
}
