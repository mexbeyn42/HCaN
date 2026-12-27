<?php
/** Temel ayarlar, gereksiz WordPress çıktılarının kapatılması, biçim ve betik. */
defined( 'ABSPATH' ) || exit;

add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
	add_image_size( 'tkb-450', 450 );
	add_image_size( 'tkb-850', 850 );
	register_nav_menus( array( 'serit' => 'Alt bölüm ızgarası', 'yan' => 'Yan menü' ) );
} );
if ( ! isset( $content_width ) ) {
	$content_width = 850;
}

// Tema ilk açıldığında: menüler yerine oturur, okunma ve beğeni sayıları kendi alanlarımıza geçer, yerini aldığımız iki eklenti kapanır.
add_action( 'after_switch_theme', function () {
	global $wpdb;
	if ( ! get_theme_mod( 'nav_menu_locations' ) ) {
		$yer = array();
		foreach ( array( 'serit' => 'Kategori', 'yan' => 'Üst Sol Menu' ) as $y => $ad ) {
			$m = wp_get_nav_menu_object( $ad );
			if ( $m ) { $yer[ $y ] = $m->term_id; }
		}
		set_theme_mod( 'nav_menu_locations', $yer );
	}
	foreach ( array( 'tkb_okunma' => '_pars_view_count', 'tkb_begeni' => 'pars_likes' ) as $yeni => $eski ) {
		$wpdb->query( $wpdb->prepare( "INSERT INTO {$wpdb->postmeta} (post_id, meta_key, meta_value) SELECT e.post_id, %s, MAX(CAST(e.meta_value AS UNSIGNED)) FROM {$wpdb->postmeta} e WHERE e.meta_key = %s AND NOT EXISTS (SELECT 1 FROM {$wpdb->postmeta} y WHERE y.post_id = e.post_id AND y.meta_key = %s) GROUP BY e.post_id", $yeni, $eski, $yeni ) );
	}
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
	deactivate_plugins( array( 'tekbilgin-seo-reklam/tekbilgin-seo-reklam.php', 'tekbilgin-ust-kisim/tekbilgin-ust-kisim.php' ), true );
	do_action( 'litespeed_purge_all' );
} );

/** Kısa süreli bellek. Sunucunun belleğinde (APCu) durur, veritabanına yazmaz; APCu yoksa her seferinde hesaplanır. */
function tkb_bellek( $ad, $sn, $is ) {
	$k = 'tkb:' . $ad;
	$v = function_exists( 'apcu_fetch' ) ? apcu_fetch( $k ) : false;
	if ( false === $v ) {
		$v = $is();
		if ( function_exists( 'apcu_store' ) ) { apcu_store( $k, $v, $sn ); }
	}
	return $v;
}
/** Yazı, menü ya da kategori değişince listelerin sürümü değişir; eski bellek kendiliğinden kullanılmaz olur. */
function tkb_surum() {
	static $s;
	return $s ??= (int) get_option( 'tkb_surum', 1 );
}
function tkb_yenile() {
	static $bir = false;
	if ( ! $bir ) {
		$bir = true;
		update_option( 'tkb_surum', time(), true );
	}
}
add_action( 'transition_post_status', function ( $yeni, $eski ) {
	if ( 'publish' === $yeni || 'publish' === $eski ) { tkb_yenile(); }
}, 10, 2 );
foreach ( array( 'wp_update_nav_menu', 'edited_category', 'create_category', 'delete_category' ) as $tkb_k ) {
	add_action( $tkb_k, 'tkb_yenile' );
}
unset( $tkb_k );

/* ---------- Kullanılmayan WordPress çıktıları ---------- */
add_action( 'init', function () {
	remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
	remove_action( 'wp_print_styles', 'print_emoji_styles' );
	remove_action( 'wp_enqueue_scripts', 'wp_enqueue_emoji_styles' );
	remove_action( 'wp_head', 'wp_generator' );
	remove_action( 'wp_head', 'rsd_link' );
	remove_action( 'wp_head', 'wlwmanifest_link' );
	remove_action( 'wp_head', 'wp_shortlink_wp_head', 10 );
	remove_action( 'wp_head', 'rest_output_link_wp_head', 10 );
	remove_action( 'wp_head', 'wp_oembed_add_discovery_links' );
	remove_action( 'wp_head', 'wp_oembed_add_host_js' );
	remove_action( 'wp_head', 'feed_links_extra', 3 );
	remove_action( 'template_redirect', 'wp_shortlink_header', 11 );
	remove_action( 'template_redirect', 'rest_output_link_header', 11 );
	remove_action( 'wp_enqueue_scripts', 'wp_enqueue_global_styles' );
	remove_action( 'wp_footer', 'wp_enqueue_global_styles', 1 );
	remove_action( 'wp_body_open', 'wp_global_styles_render_svg_filters' );
	remove_filter( 'render_block', 'wp_render_layout_support_flag' );
} );
add_filter( 'emoji_svg_url', '__return_false' );
add_filter( 'feed_links_show_comments_feed', '__return_false' );
add_filter( 'show_admin_bar', '__return_false', 9999 );
add_filter( 'should_load_separate_core_block_assets', '__return_true' );
add_filter( 'use_default_gallery_style', '__return_false' );
add_filter( 'wp_img_tag_add_auto_sizes', '__return_false' );
add_filter( 'jpeg_quality', fn() => 80 );
add_filter( 'wp_editor_set_quality', fn( $k, $t ) => 'image/webp' === $t ? min( (int) $k, 80 ) : $k, 20, 2 );
add_action( 'wp_enqueue_scripts', function () {
	foreach ( array( 'wp-block-library', 'wp-block-library-theme', 'global-styles', 'classic-theme-styles', 'dashicons' ) as $s ) {
		if ( ! is_user_logged_in() || 'dashicons' !== $s ) { wp_dequeue_style( $s ); }
	}
	if ( ! is_singular() || ! comments_open() ) { wp_dequeue_script( 'comment-reply' ); }
}, 100 );

/* ---------- Biçim ve betik ---------- */
function tkb_varlik( $d ) {
	static $c = array();
	return $c[ $d ] ??= (string) file_get_contents( get_template_directory() . '/varlik/' . $d );
}
function tkb_adres( $d ) {
	return get_template_directory_uri() . '/varlik/' . $d . '?v=' . filemtime( get_template_directory() . '/varlik/' . $d );
}
add_action( 'wp_head', function () {
	echo '<script>', current_user_can( 'manage_options' ) ? 'window.tbYet=1;' : '', tkb_varlik( 'bas.js' ), '</script>', "\n"; // phpcs:ignore
	echo '<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" href="/indir/yazi/poppins-400-tr.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" href="/indir/yazi/poppins-600-tr.woff2">', "\n";
	echo '<style>', tkb_varlik( 'tema.css' ), is_singular() ? tkb_varlik( 'yazi.css' ) : '', '</style>', "\n"; // phpcs:ignore
	echo '<link rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48" href="/favicon.ico?v=5"><link rel="icon" type="image/png" sizes="192x192" href="/indir/ikon/blog-192.png?v=4"><link rel="apple-touch-icon" type="image/png" sizes="180x180" href="/indir/ikon/blog-180.png?v=4"><link rel="manifest" href="/indir/blog.webmanifest?v=4"><meta name="apple-mobile-web-app-title" content="Blog"><meta name="theme-color" content="#2f8ad0">', "\n";
	// Uygulama kipinde açılış ekranı sayfadan önce gelsin diye beklemeden, tarayıcıda sayfayı bekletmeden yüklenir.
	$s = esc_url( tkb_adres( 'son.js' ) );
	echo '<script>(function(u){try{if(sessionStorage.getItem("tbUyg")){document.write("<script src=\'"+u+"\'><\/script>");return}}catch(e){}var s=document.createElement("script");s.src=u;s.defer=true;document.head.appendChild(s)})("', $s, '")</script>', "\n"; // phpcs:ignore
	echo '<script defer src="', esc_url( tkb_adres( 'tema.js' ) ), '"></script>', "\n"; // phpcs:ignore
}, 2 );
remove_action( 'wp_head', 'wp_site_icon', 99 );

// Dokunulan ya da üstünde durulan bağlantının sayfası önden iner.
add_filter( 'wp_speculation_rules_configuration', fn( $a ) => is_array( $a ) ? array( 'mode' => 'prefetch', 'eagerness' => 'moderate' ) : $a );

/** Satır başı boşluklarını atar; betik, biçim, kod ve yazı alanlarına dokunmaz. */
function tkb_kucult( $h ) {
	if ( strlen( $h ) < 500 || false === stripos( $h, '</html>' ) ) { return $h; }
	$p = preg_split( '~(<(?:script|style|pre|textarea|code|noscript)\b[^>]*>.*?</(?:script|style|pre|textarea|code|noscript)\s*>)~is', $h, -1, PREG_SPLIT_DELIM_CAPTURE );
	if ( ! $p ) { return $h; }
	foreach ( $p as $i => $x ) {
		if ( 0 === $i % 2 ) { $p[ $i ] = preg_replace( array( '~[ \t\r]*\n\s*~', '~<!--(?!\[if|noindex|/noindex).*?-->~s' ), array( "\n", '' ), $x ) ?? $x; }
	}
	return implode( '', $p );
}
add_action( 'template_redirect', function () {
	if ( ! is_feed() && ! is_embed() && ! is_robots() ) { ob_start( 'tkb_kucult' ); }
}, 1 );

/* E-postayla yazı yayınlama kapalı (wp-mail.php); .htaccess engeli kalksa da çalışmaz. */
add_filter( 'enable_post_by_email_configuration', '__return_false' );
