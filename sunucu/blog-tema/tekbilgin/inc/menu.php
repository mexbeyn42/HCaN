<?php
/** Duyuru satırı, yan menü ve sayfanın altındaki bölüm ızgarası. Menüler Görünüm > Menüler'den düzenlenir; çıktı bellekte tutulur. */
defined( 'ABSPATH' ) || exit;

function tkb_menu_oge( $yer ) {
	$m = get_nav_menu_locations()[ $yer ] ?? 0;
	$l = array();
	foreach ( $m ? (array) wp_get_nav_menu_items( $m ) : array() as $o ) {
		$l[] = array( 'id' => (int) $o->ID, 'ust' => (int) $o->menu_item_parent, 'ad' => trim( preg_replace( '~\s*([?!])$~u', '$1', $o->title ) ), 'u' => $o->url, 's' => 'category' === $o->object ? 'k-' . ( get_term( (int) $o->object_id )->slug ?? '' ) : '' );
	}
	return $l;
}
function tkb_menu_simge( $o ) {
	if ( $o['s'] ) { return tkb_simge( $o['s'], 'k-genel' ); }
	foreach ( array( 'samsung' => 'samsung', 'android' => 'android', 'ios' => 'ios', 'pc' => 'pc', 'indir' => 'indir', 'uygulama' => 'indir', 'yard' => 'soru', 'forum' => 'forum' ) as $k => $s ) {
		if ( false !== mb_stripos( $o['ad'] . ' ' . $o['u'], $k ) ) { return tkb_simge( $s ); }
	}
	return tkb_simge( 'k-genel' );
}
function tkb_serit() {
	return tkb_bellek( 'altserit:' . tkb_surum(), HOUR_IN_SECONDS, function () {
		$l = tkb_menu_oge( 'serit' );
		$h = '';
		foreach ( $l as $o ) {
			if ( $o['ust'] ) { continue; }
			$a  = array_filter( $l, fn( $x ) => $x['ust'] === $o['id'] );
			$h .= '<li' . ( $a ? ' class="alt"' : '' ) . '><a href="' . esc_url( $o['u'] ) . '"><span>' . tkb_menu_simge( $o ) . '</span>' . esc_html( str_replace( ' - Nasıl Yapılır?', ' nasıl yapılır?', $o['ad'] ) ) . '</a>';
			if ( $a ) {
				$h .= '<ul data-ad="' . esc_attr( $o['ad'] ) . '" aria-label="' . esc_attr( $o['ad'] ) . '">';
				foreach ( $a as $x ) { $h .= '<li><a href="' . esc_url( $x['u'] ) . '">' . esc_html( $x['ad'] ) . '</a></li>'; }
				$h .= '</ul>';
			}
			$h .= '</li>';
		}
		return $h ? '<nav class="tb-serit" aria-label="Bölümler"><ul class="tb-kap">' . $h . '</ul></nav>' : '';
	} );
}
function tkb_duyuru() {
	$h = '';
	if ( ! tkb_ayar( 'duyuru' ) ) { return $h; }
	$f = tkb_forum_konulari();
	if ( $f ) {
		$h .= '<div class="tb-duy" data-z="' . time() . '"><div class="tb-kap"><i class="tb-guc" aria-hidden="true"></i><div class="tb-duy-l">';
		foreach ( $f as $i => $k ) { $h .= '<a href="' . esc_url( $k['u'] ) . '"' . ( $i ? ' hidden' : '' ) . '>' . esc_html( $k['b'] ) . '</a>'; }
		$h .= '</div><button type="button" data-y="-1" aria-label="Önceki konu">‹</button><button type="button" data-y="1" aria-label="Sonraki konu">›</button></div></div>';
	}
	return $h;
}
function tkb_menu_yan() {
	return tkb_bellek( 'yanmenu:' . tkb_surum(), HOUR_IN_SECONDS, function () {
		$h = '<dialog id="tb-menu" class="tb-menu" aria-label="Menü"><button type="button" class="tb-menu-x" aria-label="Menüyü kapat">✕</button><nav class="mobile-nav" aria-label="Yan menü"><ul>';
		foreach ( tkb_menu_oge( 'yan' ) as $o ) { $h .= '<li><a href="' . esc_url( $o['u'] ) . '"><span>' . tkb_menu_simge( $o ) . '</span>' . esc_html( $o['ad'] ) . '</a></li>'; }
		return $h . '<li><a href="/iletisim/"><span>' . tkb_simge( 'forum' ) . '</span>İletişim</a></li></ul></nav></dialog>';
	} );
}
