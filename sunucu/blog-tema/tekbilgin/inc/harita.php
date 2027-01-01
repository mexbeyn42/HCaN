<?php
/** Site haritası: sitemap.xml ve üç bölümü (yazı, sayfa, kategori). Adresler eskisiyle aynıdır, Google'a yeniden göndermek gerekmez. */
defined( 'ABSPATH' ) || exit;

add_filter( 'wp_sitemaps_enabled', '__return_false' );
add_action( 'init', function () {
	$y = strtok( (string) ( $_SERVER['REQUEST_URI'] ?? '' ), '?' ); // phpcs:ignore
	if ( ! preg_match( '~^/sitemap(?:-(yazi|sayfa|kategori))?\.xml$~', $y, $m ) ) { return; }
	$x = tkb_bellek( 'harita:' . tkb_surum() . ':' . ( $m[1] ?? 'ana' ), 6 * HOUR_IN_SECONDS, fn() => tkb_harita( $m[1] ?? '' ) );
	header( 'Content-Type: application/xml; charset=UTF-8' );
	header( 'X-Robots-Tag: noindex, follow' );
	header( 'Cache-Control: public, max-age=600' );
	echo $x; // phpcs:ignore
	exit;
}, 0 );

function tkb_harita( $tur ) {
	global $wpdb;
	$z   = fn( $t ) => $t ? '<lastmod>' . gmdate( 'Y-m-d\TH:i:s\Z', strtotime( $t . ' UTC' ) ) . '</lastmod>' : '';
	$bas = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
	if ( '' === $tur ) {
		$s = '';
		foreach ( array( 'yazi' => 'post', 'sayfa' => 'page', 'kategori' => 'post' ) as $t => $p ) {
			$s .= '<sitemap><loc>' . home_url( "/sitemap-$t.xml" ) . '</loc>' . $z( $wpdb->get_var( $wpdb->prepare( "SELECT MAX(post_modified_gmt) FROM {$wpdb->posts} WHERE post_type = %s AND post_status = 'publish'", $p ) ) ) . "</sitemap>\n";
		}
		return $bas . '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n" . $s . '</sitemapindex>';
	}
	$s = '';
	if ( 'kategori' === $tur ) {
		foreach ( $wpdb->get_results( "SELECT t.term_id, MAX(p.post_modified_gmt) z FROM {$wpdb->term_taxonomy} t JOIN {$wpdb->term_relationships} r USING (term_taxonomy_id) JOIN {$wpdb->posts} p ON p.ID = r.object_id AND p.post_status = 'publish' AND p.post_type = 'post' WHERE t.taxonomy = 'category' GROUP BY t.term_id" ) as $k ) {
			$s .= '<url><loc>' . esc_url( get_category_link( (int) $k->term_id ) ) . '</loc>' . $z( $k->z ) . "</url>\n";
		}
	} else {
		if ( 'yazi' === $tur ) { $s .= '<url><loc>' . home_url( '/' ) . '</loc>' . $z( $wpdb->get_var( "SELECT MAX(post_modified_gmt) FROM {$wpdb->posts} WHERE post_type = 'post' AND post_status = 'publish'" ) ) . "</url>\n"; }
		$yer = wp_get_upload_dir()['baseurl'] . '/';
		foreach ( $wpdb->get_results( $wpdb->prepare( "SELECT p.post_name, p.post_modified_gmt z, f.meta_value r FROM {$wpdb->posts} p LEFT JOIN {$wpdb->postmeta} t ON t.post_id = p.ID AND t.meta_key = '_thumbnail_id' LEFT JOIN {$wpdb->postmeta} f ON f.post_id = t.meta_value AND f.meta_key = '_wp_attached_file' WHERE p.post_type = %s AND p.post_status = 'publish' AND p.post_password = '' GROUP BY p.ID ORDER BY p.post_date DESC LIMIT 45000", 'yazi' === $tur ? 'post' : 'page' ) ) as $p ) {
			$s .= '<url><loc>' . esc_url( home_url( '/' . $p->post_name . '/' ) ) . '</loc>' . $z( $p->z ) . ( $p->r ? '<image:image><image:loc>' . esc_url( $yer . $p->r ) . '</image:loc></image:image>' : '' ) . "</url>\n";
		}
	}
	return $bas . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n" . $s . '</urlset>';
}
