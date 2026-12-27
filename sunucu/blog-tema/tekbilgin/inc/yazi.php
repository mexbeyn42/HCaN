<?php
/** Yazı sayfası: içindekiler, "Bunu da oku", forum kutusu, benzer yazılar. */
defined( 'ABSPATH' ) || exit;

/** Benzer yazılar: ortak etiketi en çok olanlar, yetmezse aynı bölümün yenileri. */
function tkb_benzer( $id, $n = 7 ) {
	return tkb_getir( array_slice( tkb_bellek( "b:$id:" . tkb_surum(), DAY_IN_SECONDS, function () use ( $id ) {
		global $wpdb;
		$e = implode( ',', array_map( 'intval', wp_get_object_terms( $id, 'post_tag', array( 'fields' => 'tt_ids' ) ) ) );
		$l = $e ? $wpdb->get_col( $wpdb->prepare( "SELECT r.object_id FROM {$wpdb->term_relationships} r JOIN {$wpdb->posts} p ON p.ID = r.object_id AND p.post_status = 'publish' AND p.post_type = 'post' WHERE r.term_taxonomy_id IN ($e) AND r.object_id <> %d GROUP BY r.object_id HAVING COUNT(*) > 1 ORDER BY COUNT(*) DESC, r.object_id DESC LIMIT 7", $id ) ) : array(); // phpcs:ignore
		if ( count( $l ) < 7 ) {
			$k = tkb_kat( $id );
			$l = array_merge( $l, get_posts( array( 'numberposts' => 7, 'category' => $k ? $k->term_id : 0, 'exclude' => array_merge( array( $id ), $l ), 'fields' => 'ids' ) ) );
		}
		return array_slice( array_map( 'intval', $l ), 0, 7 );
	} ), 0, $n ) );
}

add_filter( 'the_content', function ( $h ) {
	if ( ! is_singular( 'post' ) || ! in_the_loop() || ! is_main_query() ) { return $h; }
	// Yazının içinde büyük başlık olmaz: sayfanın tek büyük başlığı yazının adıdır.
	$h = preg_replace( '~<(/?)h1\b~i', '<$1h2', $h );

	// Kapak resmi yazının en başında bir kez daha geçiyorsa yinelenmez.
	$kap = basename( (string) get_attached_file( (int) get_post_thumbnail_id() ) );
	if ( $kap && preg_match( '~^(.{0,400}?)(<a\b[^>]*>\s*)?<img\b[^>]*src=["\'][^"\']*/([^/"\']+)["\'][^>]*>(\s*</a>)?~is', $h, $m ) && '' === tkb_duz( $m[1] ) && preg_replace( '~-\d+x\d+(?=\.\w+$)~', '', $m[3] ) === $kap ) {
		$h = $m[1] . substr( $h, strlen( $m[0] ) );
	}

	// İçindekiler
	$l = array();
	$g = array();
	$h = preg_replace_callback( '~<h([23])\b([^>]*)>(.*?)</h\1>~is', function ( $m ) use ( &$l, &$g ) {
		$ad = tkb_duz( $m[3] );
		if ( '' === $ad ) { return ''; }
		if ( preg_match( '~\bid=["\']([^"\']+)~i', $m[2], $z ) ) {
			$id = $z[1];
		} else {
			$id = sanitize_title( mb_substr( $ad, 0, 60 ) ) ?: 'bolum';
			while ( isset( $g[ $id ] ) ) { $id .= '-2'; }
			$m[2] .= ' id="' . esc_attr( $id ) . '"';
		}
		$g[ $id ] = 1;
		$l[]      = '<li' . ( '3' === $m[1] ? ' class="a"' : '' ) . '><a href="#' . esc_attr( $id ) . '">' . esc_html( $ad ) . '</a></li>';
		return '<h' . $m[1] . $m[2] . '>' . $m[3] . '</h' . $m[1] . '>';
	}, $h );
	if ( count( $l ) >= 3 ) {
		$ic = '<details class="tb-ic"><summary>' . tkb_simge( 'liste' ) . 'İçindekiler <small>' . count( $l ) . ' başlık</small></summary><ol>' . implode( '', $l ) . '</ol></details>';
		$h  = preg_replace( '~<h[23]\b~i', addcslashes( $ic, '\\$' ) . '$0', $h, 1 );
	}

	// Yazının ortasındaki başlıktan önce bir benzer yazı
	$p = preg_split( '~(?=<h2\b)~i', $h );
	if ( count( $p ) >= 4 ) {
		$b = tkb_benzer( get_the_ID(), 1 );
		if ( $b ) {
			$r = get_post_thumbnail_id( $b[0] );
			$p[ intdiv( count( $p ), 2 ) ] .= '<a class="tb-oku" href="' . esc_url( get_permalink( $b[0] ) ) . '">' . ( $r ? '<img src="' . esc_url( tkb_kucuk( $r ) ) . '" alt="' . esc_attr( tkb_baslik( $b[0] ) . ' görseli' ) . '" width="96" height="60" loading="lazy" decoding="async">' : '' ) . '<span><small>Bunu da oku</small><b>' . esc_html( tkb_baslik( $b[0] ) ) . '</b></span>' . tkb_simge( 'ok' ) . '</a>';
			$h = implode( '', $p );
		}
	}

	// Geniş tablolar sayfayı taşırmasın
	$h = preg_replace( array( '~<table\b~i', '~</table>~i' ), array( '<div class="tb-tablo"><table', '</table></div>' ), $h );
	// Eski yazılardaki http resimler ve boş paragraflar
	$h = str_replace( array( 'src="http://www.tkbilgin.com/', 'src="http://tkbilgin.com/' ), 'src="https://www.tkbilgin.com/', $h );
	$h = preg_replace( '~<p>(?:\s|&nbsp;)*</p>~i', '', $h );

	// Forumdan yazılan yazının sonundaki "Kaynak" ya da "Forumda konuşun" satırı, forumdaki konuya götüren kutuya döner. Yazının kendisi değişmez.
	$h = preg_replace_callback( '~<p>\s*(Sorunuz mu var\? Forumda konuşun):\s*<a\s[^>]*href="([^"]*/forum/konu/[^"]+)"[^>]*>(.*?)</a>\s*</p>~is', fn( $m ) => tkb_forum_kutu( $m[2], $m[3], $m[1] ), $h ) ?? $h;
	return preg_replace_callback( '~(?:<p>\s*)?<em>\s*Kaynak:\s*<a\s[^>]*href="([^"]*/forum/konu/[^"]+)"[^>]*>(.*?)</a>\s*</em>(?:\s*</p>)?~is', fn( $m ) => tkb_forum_kutu( $m[1], $m[2] ), $h );
}, 20 );

function tkb_forum_kutu( $adres, $ad, $ust = 'Devamı forumda' ) {
	return '<a class="tb-forumda" href="' . esc_url( $adres ) . '"><i>' . tkb_simge( 'forum' ) . '</i><span><small>' . esc_html( $ust ) . '</small><b>' . esc_html( tkb_duz( $ad ) ) . '</b></span><em>Konuya git' . tkb_simge( 'ok' ) . '</em></a>';
}

// Dış bağlantılar yeni sekmede, güvenli açılır; adı olmayan bağlantı kalmaz.
add_filter( 'the_content', function ( $h ) {
	return preg_replace_callback( '~<a\b([^>]*\bhref=["\']https?://([^/"\']+)[^>]*)>~i', function ( $m ) {
		if ( preg_match( '~(^|\.)tkbilgin\.com$~i', $m[2] ) || preg_match( '~^127\.~', $m[2] ) ) { return $m[0]; }
		$a = preg_replace( '~\s(?:target|rel)=(["\']).*?\1~i', '', $m[1] );
		return '<a' . $a . ' target="_blank" rel="noopener nofollow">';
	}, $h );
}, 30 );

// İçerikteki resimler: alt yazısı boşsa yazının adı
add_filter( 'the_content', function ( $h ) {
	if ( ! is_singular( 'post' ) ) { return $h; }
	$ad = esc_attr( tkb_baslik( get_the_ID() ) );
	return preg_replace_callback( '~<img\b[^>]*>~i', function ( $m ) use ( $ad ) {
		if ( strpos( $m[0], 'tb-kucuk' ) ) { return $m[0]; }
		$x = preg_replace( '~\salt=(["\'])\s*\1~i', '', $m[0] );
		return preg_match( '~\salt=~i', $x ) ? $x : str_ireplace( '<img', '<img alt="' . $ad . '"', $x );
	}, $h );
}, 31 );

function tkb_okuma_suresi( $p ) {
	return max( 1, (int) round( count( preg_split( '/\s+/u', tkb_duz( $p->post_content ) ) ) / 200 ) );
}

function tkb_paylas( $adres, $ad ) {
	$u = rawurlencode( $adres );
	$t = rawurlencode( html_entity_decode( $ad, ENT_QUOTES, 'UTF-8' ) );
	$h = '';
	foreach ( array( 'WhatsApp' => "https://wa.me/?text=$t%20$u", 'Telegram' => "https://t.me/share/url?url=$u&text=$t", 'X' => "https://x.com/intent/tweet?url=$u&text=$t", 'Facebook' => "https://www.facebook.com/sharer/sharer.php?u=$u", 'Pinterest' => "https://pinterest.com/pin/create/button/?url=$u&description=$t" ) as $n => $l ) {
		$h .= '<a class="p-' . strtolower( $n ) . '" href="' . esc_url( $l ) . '" target="_blank" rel="noopener nofollow">' . $n . '</a>';
	}
	return $h;
}

// Yorum formu: internet sitesi alanı yok (yalnız istenmeyen bağlantı çekiyordu).
add_filter( 'comment_form_default_fields', function ( $a ) { unset( $a['url'] ); return $a; } );
