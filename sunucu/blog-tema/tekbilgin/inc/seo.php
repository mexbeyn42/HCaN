<?php
/** Arama motorları: başlık, açıklama, asıl adres, paylaşım kartı, yapısal veri, dizin kuralları. */
defined( 'ABSPATH' ) || exit;

const TKB_ANA_BASLIK = 'Tek Bilgin - Mobil Teknoloji ve Android Platformu';
const TKB_ANA_ACK    = 'Android’in Türkçe bilgi merkezi: ROM, root ve yazılım rehberleri, hata çözümleri, güncel teknoloji haberleri ve yapay zekâ ipuçları. Aradığınızı adım adım anlatıyoruz.';
const TKB_LOGO       = '/wp-content/uploads/2025/11/android-chrome-512x512-1-tekbilgin.webp';
const TKB_KAPAK      = '/wp-content/uploads/2026/12/tekbilgin-kapak-2.jpg';
const TKB_SOSYAL     = array( 'https://x.com/tekbilgin', 'https://www.instagram.com/tekbilgin', 'https://www.facebook.com/share/g/195j8oAZ2L/', 'https://www.pinterest.com/tekbilgin', 'https://www.youtube.com/tekbilgin' );
const TKB_KAT_BASLIK = array(
	'rom'                      => 'Android ROM İncelemeleri ve Kurulum Rehberleri',
	'android-system'           => 'Android Sistem Rehberleri: Root, ADB, Ayarlar',
	'android-cihaz-tanitim'    => 'Telefon Tanıtımları ve Özellikleri',
	'foto-galeri'              => 'HD Duvar Kağıtları ve Foto Galeri',
	'haber'                    => 'Teknoloji Haberleri',
	'mobil-teknoloji'          => 'Mobil Teknoloji: Samsung, Xiaomi, One UI',
	'nasil-yapilir-bilgisayar' => 'Windows ve PC Nasıl Yapılır?',
	'nasil-yapilir-mobil'      => 'Android ve iPhone Nasıl Yapılır? Çözüm Rehberleri',
	'teknoloji'                => 'Teknoloji Rehberleri ve İpuçları',
);

function tkb_duz( $m ) {
	$m = preg_replace( array( '~<(script|style)\b.*?</\1>~is', '~\[/?[a-z_]+[^\]]*\]~i' ), ' ', (string) $m );
	return trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( str_replace( '<', ' <', $m ) ), ENT_QUOTES, 'UTF-8' ) ) );
}
function tkb_kes( $m, $n = 155 ) {
	$m = tkb_duz( $m );
	return mb_strlen( $m ) > $n ? preg_replace( '/[\s,;:.]+\S*$/u', '', mb_substr( $m, 0, $n - 2 ) ) . '…' : $m;
}
function tkb_ozet( $p ) {
	foreach ( array( 'rank_math_description', '_yoast_wpseo_metadesc' ) as $k ) {
		$d = (string) get_post_meta( $p->ID, $k, true );
		if ( mb_strlen( $d ) > 50 && false === strpos( $d, '%' ) ) { return tkb_kes( $d, 160 ); }
	}
	return tkb_kes( $p->post_excerpt ?: mb_substr( (string) $p->post_content, 0, 5000 ) );
}

/** Sayfanın bütün SEO bilgisi tek yerde. */
function tkb_seo() {
	static $s;
	if ( $s ) { return $s; }
	$syf = max( 1, (int) get_query_var( 'paged' ) );
	$ek  = $syf > 1 ? ' - Sayfa ' . $syf : '';
	$s   = array( 'tur' => 'website', 'ad' => TKB_ANA_BASLIK, 'ack' => '', 'adres' => '', 'resim' => home_url( TKB_KAPAK ), 'yol' => array() );
	if ( is_singular() ) {
		$p          = get_queried_object();
		$ad         = html_entity_decode( tkb_baslik( $p ), ENT_QUOTES, 'UTF-8' );
		$s['h']     = $ad;
		$s['ad']    = mb_strlen( $ad ) > 52 ? $ad : $ad . ' | ' . TKB_AD; // Uzun başlıkta site adı yazıya yer bırakmaz.
		$s['ack']   = tkb_ozet( $p );
		$s['adres'] = get_permalink( $p );
		$s['tur']   = 'post' === $p->post_type ? 'article' : 'website';
		$r          = get_post_thumbnail_id( $p );
		$g          = $r ? wp_get_attachment_image_src( $r, 'full' ) : null;
		if ( $g ) { $s['resim'] = $g[0]; $s['en'] = $g[1]; $s['boy'] = $g[2]; }
		$k = 'post' === $p->post_type ? tkb_kat( $p->ID ) : null;
		if ( $k ) { $s['kat'] = $k->name; $s['yol'][] = array( $k->name, get_category_link( $k ) ); }
		$s['yol'][] = array( $ad, $s['adres'] );
	} elseif ( ( is_category() || is_tag() ) && get_queried_object() instanceof WP_Term ) {
		$t          = get_queried_object();
		$s['ad']    = ( TKB_KAT_BASLIK[ $t->slug ] ?? $t->name ) . $ek . ' | ' . TKB_AD;
		$s['ack']   = tkb_kes( $t->description ) ?: ( $t->name . ' hakkında ' . number_format_i18n( $t->count ) . ' yazı: rehberler, haberler ve çözümler Tek Bilgin’de.' );
		$s['adres'] = get_pagenum_link( $syf, false );
		$s['yol'][] = array( $t->name, get_term_link( $t ) );
	} elseif ( is_home() || is_front_page() ) {
		$s['ad']    = $syf > 1 ? 'Bütün yazılar' . $ek . ' | ' . TKB_AD : TKB_ANA_BASLIK;
		$s['ack']   = $syf > 1 ? '' : TKB_ANA_ACK;
		$s['adres'] = $syf > 1 ? get_pagenum_link( $syf, false ) : home_url( '/' );
	} elseif ( is_author() ) {
		$s['ad']    = get_the_author_meta( 'display_name', (int) get_query_var( 'author' ) ) . ' yazıları' . $ek . ' | ' . TKB_AD;
		$s['adres'] = get_pagenum_link( $syf, false );
	} elseif ( is_search() ) {
		$s['ad'] = 'Arama: ' . get_search_query( false ) . ' | ' . TKB_AD;
	} elseif ( is_404() ) {
		$s['ad'] = 'Sayfa bulunamadı | ' . TKB_AD;
	} else {
		$s['ad'] = wp_strip_all_tags( get_the_archive_title() ) . $ek . ' | ' . TKB_AD;
	}
	return $s;
}
add_filter( 'pre_get_document_title', fn() => tkb_seo()['ad'], 99 );

// Aramalar, tarih arşivleri ve bir iki yazılık etiketler aynı yazıları yinelediği için dizine girmez; bağlantıları izlenir.
add_filter( 'wp_robots', function ( $r ) {
	if ( is_search() || is_404() || is_date() || ( is_tag() && ( get_queried_object()->count ?? 0 ) < 3 ) ) { return array( 'noindex' => true, 'follow' => true ); }
	if ( empty( $r['noindex'] ) ) { $r += array( 'max-snippet' => '-1', 'max-video-preview' => '-1' ); $r['max-image-preview'] = 'large'; }
	return $r;
}, 30 );

remove_action( 'wp_head', 'rel_canonical' );
add_action( 'wp_head', function () {
	$s = tkb_seo();
	$m = function ( $k, $v, $a = 'property' ) { if ( '' !== (string) $v ) { echo '<meta ', $a, '="', $k, '" content="', esc_attr( $v ), '">', "\n"; } };
	$m( 'description', $s['ack'], 'name' );
	if ( $s['adres'] ) { echo '<link rel="canonical" href="', esc_url( $s['adres'] ), '">', "\n"; }
	if ( is_404() || is_search() ) { return; }
	$m( 'og:locale', 'tr_TR' );
	$m( 'og:type', $s['tur'] );
	$m( 'og:site_name', TKB_AD );
	$m( 'og:title', $s['h'] ?? $s['ad'] );
	$m( 'og:description', $s['ack'] );
	$m( 'og:url', $s['adres'] );
	$m( 'og:image', $s['resim'] );
	if ( ! empty( $s['en'] ) ) { $m( 'og:image:width', $s['en'] ); $m( 'og:image:height', $s['boy'] ); $m( 'og:image:alt', $s['h'] ); }
	if ( 'article' === $s['tur'] ) {
		$m( 'article:published_time', get_the_date( 'c' ) );
		$m( 'article:modified_time', get_the_modified_date( 'c' ) );
		$m( 'article:section', $s['kat'] ?? '' );
	}
	$m( 'twitter:card', 'summary_large_image', 'name' );
	$m( 'twitter:site', '@tekbilgin', 'name' );

	$u = home_url( '/' );
	$g = array(
		array( '@type' => 'Organization', '@id' => $u . '#kurum', 'name' => TKB_AD, 'url' => $u, 'logo' => array( '@type' => 'ImageObject', 'url' => home_url( TKB_LOGO ), 'width' => 512, 'height' => 512 ), 'sameAs' => TKB_SOSYAL ),
		array( '@type' => 'WebSite', '@id' => $u . '#site', 'url' => $u, 'name' => TKB_AD, 'inLanguage' => 'tr', 'publisher' => array( '@id' => $u . '#kurum' ) ),
	);
	if ( 'article' === $s['tur'] ) {
		$p   = get_queried_object();
		$g[] = array_filter( array(
			'@type'            => 'BlogPosting',
			'headline'         => mb_substr( $s['h'], 0, 110 ),
			'description'      => $s['ack'],
			'image'            => array( $s['resim'] ),
			'datePublished'    => get_the_date( 'c', $p ),
			'dateModified'     => get_the_modified_date( 'c', $p ),
			'articleSection'   => $s['kat'] ?? '',
			'inLanguage'       => 'tr',
			'mainEntityOfPage' => $s['adres'],
			'author'           => array( '@type' => 'Person', 'name' => get_the_author_meta( 'display_name', $p->post_author ), 'url' => home_url( '/hakkimizda/' ) ),
			'publisher'        => array( '@id' => $u . '#kurum' ),
		) );
	}
	if ( $s['yol'] ) {
		$l = array();
		foreach ( array_merge( array( array( TKB_AD, $u ) ), $s['yol'] ) as $i => $y ) { $l[] = array( '@type' => 'ListItem', 'position' => $i + 1, 'name' => $y[0], 'item' => $y[1] ); }
		$g[] = array( '@type' => 'BreadcrumbList', 'itemListElement' => $l );
	}
	echo '<script type="application/ld+json">', wp_json_encode( array( '@context' => 'https://schema.org', '@graph' => $g ), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG ), '</script>', "\n"; // phpcs:ignore
}, 1 );

/** Görünen sayfa yolu; biçimi forumunkiyle aynı. Yazıda, forumdaki gibi, son halka yazının bölümüdür. */
function tkb_iz( $son = '' ) {
	$k = is_singular( 'post' ) ? tkb_kat( get_the_ID() ) : null;
	return '<nav class="tb-iz" aria-label="Konum"><a href="' . esc_url( home_url( '/' ) ) . '">Ana sayfa</a>' . ( $k ? '<a href="' . esc_url( get_category_link( $k ) ) . '">' . esc_html( $k->name ) . '</a>' : '' ) . ( '' === $son ? '' : '<span>' . esc_html( $son ) . '</span>' ) . '</nav>';
}

/* Eski adresler /haber/ biçimindeydi; bölüm artık /category/haber/. 404 yerine doğru yere kalıcı yönlenir. */
add_action( 'template_redirect', function () {
	if ( ! is_404() ) { return; }
	$y = trim( (string) wp_parse_url( $_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH ), '/' );
	if ( ! preg_match( '~^([a-z0-9-]+)(?:/page/(\d+))?$~', $y, $m ) ) { return; }
	$k = get_category_by_slug( $m[1] );
	if ( ! $k || ! $k->count ) { return; }
	$a = get_category_link( $k );
	if ( ! empty( $m[2] ) && $m[2] > 1 && $m[2] <= ceil( $k->count / max( 1, (int) get_option( 'posts_per_page' ) ) ) ) { $a .= 'page/' . (int) $m[2] . '/'; }
	wp_safe_redirect( $a, 301 );
	exit;
}, 5 );
