<?php
/** Simgeler: hepsi bu tema için çizildi (24×24, çizgi). Sayfada kullanılan her simge bir kez yazılır, diğer yerlerde ona başvurulur. */
defined( 'ABSPATH' ) || exit;

const TKB_SIMGE = array(
	'k-android-system'           => '<path d="M7 9h10v8H7zM9 5l1.5 3M15 5l-1.5 3M4.5 10v5M19.5 10v5M10 17v3M14 17v3M7 9a5 4 0 0 1 10 0"/>',
	'k-rom'                      => '<path d="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
	'k-android-cihaz-tanitim'    => '<path d="M7 3h10v18H7zM11 18h2"/>',
	'k-foto-galeri'              => '<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M15.5 9h.01"/>',
	'k-haber'                    => '<path d="M4 5h13v14H4zM17 9h3v8a2 2 0 0 1-3 2M7 9h7M7 12h7M7 15h4"/>',
	'k-mobil-teknoloji'          => '<path d="M8 3h8v18H8zM11.5 18h1M4 9v6M20 9v6"/>',
	'k-nasil-yapilir-bilgisayar' => '<path d="M3 5h18v11H3zM9 20h6M12 16v4"/>',
	'k-nasil-yapilir-mobil'      => '<path d="M14 6a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-2.5 2.5-3-3z"/>',
	'k-teknoloji'                => '<path d="M12 3a6 6 0 0 1 4 10.5V16H8v-2.5A6 6 0 0 1 12 3zM9 19h6M10 21.5h4"/>',
	'k-video'                    => '<path d="M3 6h12v12H3zM15 10l6-3v10l-6-3"/>',
	'k-genel'                    => '<path d="M3 6h6l2 2h10v11H3z"/>',
	'android'                    => '<path d="M5 16a7 7 0 0 1 14 0zM8 6l1.5 3M16 6l-1.5 3M9.5 13h.01M14.5 13h.01"/>',
	'pc'                         => '<path d="M3 5h18v11H3zM8 20h8M12 16v4M7 9l2 2-2 2"/>',
	'ios'                        => '<path d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM10.5 5.5h3M11 18.5h2"/>',
	'samsung'                    => '<path d="M6 3h12v18H6zM9 7h.01M9 11h.01M13 7h2"/>',
	'indir'                      => '<path d="M12 4v10M8 11l4 4 4-4M4 19h16"/>',
	'ev'                         => '<path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
	'forum'                      => '<path d="M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5"/>',
	'kitap'                      => '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6zM12 6v13"/>',
	'uye'                        => '<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M19 8v6M16 11h6"/>',
	'goz'                        => '<path d="M2.5 12C5 7.5 8.5 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-6 6.5-9.5 6.5S5 16.5 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
	'kalp'                       => '<path d="M12 20C6 15.5 3.5 12.5 3.5 9A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2c0 3.5-2.5 6.5-8.5 11z"/>',
	'paylas'                     => '<path d="M14 5l6 6-6 6M20 11h-8c-4 0-7 2.5-8 8"/>',
	'saat'                       => '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
	'takvim'                     => '<path d="M4 6h16v14H4zM4 10h16M8 3.5V7M16 3.5V7"/>',
	'liste'                      => '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
	'ok'                         => '<path d="m9 5 7 7-7 7"/>',
	'yeni'                       => '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
	'karisik'                    => '<path d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.700 0 2.900-1.200 4-3M13.500 9c1-1.200 2.200-2 4-2H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
	'etiket'                     => '<path d="M12.600 2.600A2 2 0 0 0 11.200 2H4a2 2 0 0 0-2 2v7.200a2 2 0 0 0 .6 1.400l8.700 8.700a2.400 2.400 0 0 0 3.400 0l6.600-6.600a2.400 2.400 0 0 0 0-3.400z"/><circle cx="7.500" cy="7.500" r="1"/>',
	'soru'                       => '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.300c-.7.300-1 .8-1 1.700M12 16.5h.01"/>',
);

function tkb_simge( $ad, $yedek = '' ) {
	$ad = isset( TKB_SIMGE[ $ad ] ) ? $ad : $yedek;
	if ( '' === $ad ) { return ''; }
	return '<svg class="s" aria-hidden="true"><use href="#s-' . $ad . '"/></svg>';
}
/** Sayfanın sonunda, yalnız o sayfada geçen simgeler yazılır. */
function tkb_simge_yaz( $h ) {
	if ( ! preg_match_all( '~href="#s-([a-z-]+)"~', $h, $m ) ) { return $h; }
	$s = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">';
	foreach ( array_unique( $m[1] ) as $ad ) {
		if ( isset( TKB_SIMGE[ $ad ] ) ) { $s .= '<symbol id="s-' . $ad . '" viewBox="0 0 24 24">' . TKB_SIMGE[ $ad ] . '</symbol>'; }
	}
	return str_replace( '<!--tkb-simge-->', $s . '</svg>', $h );
}
/** title'ı olmayan her bağlantıya, içindeki yazı başlığından (yoksa kendi metninden) title verir. */
function tkb_baglanti_adi( $h ) {
	return preg_replace_callback( '~<(script|style|textarea)\b.*?</\1>(*SKIP)(*FAIL)|<a\b((?:[^>"\']++|"[^"]*"|\'[^\']*\')*+)>(.*?)</a>~s', function ( $m ) {
		if ( preg_match( '~\stitle=~', $m[2] ) ) { return $m[0]; }
		if ( preg_match( '~\saria-label="([^"]+)"~', $m[2], $a ) ) {
			$t = $a[1];
		} else {
			$t = preg_match( '~class="tbs-b">(.*?)</span>~s', $m[3], $a ) || preg_match( '~<(?:span class="tbo-y"|small)>.*<b>(.*?)</b>~s', $m[3], $a ) ? $a[1] : $m[3];
			$t = trim( preg_replace( '~\s+~u', ' ', wp_strip_all_tags( str_replace( '<', ' <', $t ) ) ) );
			if ( '' === $t && preg_match( '~\salt="([^"]+)"~', $m[3], $a ) ) { $t = $a[1]; }
		}
		return '' === $t ? $m[0] : '<a title="' . esc_attr( $t ) . '"' . $m[2] . '>' . $m[3] . '</a>';
	}, $h ) ?? $h;
}
// Sayfa her açılışta sunucuya sorulur (ETag ile); değişmediyse yeniden inmez, yeni yazı hemen görünür.
add_action( 'template_redirect', function () {
	if ( ! is_user_logged_in() && ! is_404() && ! is_feed() && ! is_preview() && ! post_password_required() && 'GET' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) && ! headers_sent() ) { header( 'Cache-Control: public, max-age=0, must-revalidate' ); }
}, 3 );
add_action( 'template_redirect', function () {
	if ( ! is_feed() && ! is_embed() && ! is_robots() ) { ob_start( fn( $h ) => tkb_simge_yaz( tkb_baglanti_adi( $h ) ) ); }
}, 2 );
