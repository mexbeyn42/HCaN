<?php
/** Eski yazılarda kalan kısa kodların kendi karşılıkları. Bir sayfada kısa kod yoksa bu bölüm hiç çalışmaz. */
defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	$ic   = fn( $c ) => do_shortcode( shortcode_unautop( (string) $c ) );
	$kutu = fn( $tur, $ad, $c ) => '<div class="tk-kutu tk-' . $tur . '">' . ( '' !== (string) $ad ? '<b class="tk-ad">' . esc_html( $ad ) . '</b>' : '' ) . $c . '</div>';
	$dug  = function ( $adres, $c, $yeni = true ) {
		if ( ! $adres || '#' === $adres ) { return '<span class="tk-et tk-et-bilgi">' . $c . '</span>'; }
		return '<a class="tb-dug1" href="' . esc_url( $adres ) . '"' . ( $yeni ? ' target="_blank" rel="noopener"' : '' ) . '>' . $c . '</a>';
	};
	$video = function ( $a ) {
		if ( ! preg_match( '~(?:v=|youtu\.be/|embed/|shorts/)([\w-]{11})~', (string) ( $a['url'] ?? '' ), $m ) ) { return ''; }
		// Oynatıcı, dokununca yüklenir; sayfa açılışında YouTube'dan yalnız kapak iner.
		return '<button type="button" class="tk-video" data-v="' . $m[1] . '" aria-label="Videoyu oynat"><img src="https://i.ytimg.com/vi/' . $m[1] . '/hqdefault.jpg" alt="Video önizlemesi" width="480" height="360" loading="lazy"><i></i></button>';
	};
	$tur = array( 'warning' => 'uyari', 'important' => 'uyari', 'danger' => 'tehlike', 'success' => 'tamam', 'black' => 'koyu' );
	$k   = array(
		'su_label'     => fn( $a, $c ) => '<span class="tk-et tk-et-' . ( $tur[ $a['type'] ?? '' ] ?? 'bilgi' ) . '">' . $ic( $c ) . '</span>',
		'su_note'      => fn( $a, $c ) => $kutu( 'not', '', $ic( $c ) ),
		'su_box'       => fn( $a, $c ) => $kutu( preg_match( '~uyar|dikkat|önemli~iu', $a['title'] ?? '' ) ? 'uyari' : 'bilgi', $a['title'] ?? '', $ic( $c ) ),
		'su_service'   => fn( $a, $c ) => $kutu( 'bilgi', $a['title'] ?? '', $ic( $c ) ),
		'su_spoiler'   => fn( $a, $c ) => '<details class="tk-ac"' . ( 'yes' === ( $a['open'] ?? '' ) ? ' open' : '' ) . '><summary>' . esc_html( $a['title'] ?? 'Göster' ) . '</summary><div>' . $ic( $c ) . '</div></details>',
		'su_highlight' => fn( $a, $c ) => '<mark>' . $ic( $c ) . '</mark>',
		'su_animate'   => fn( $a, $c ) => $ic( $c ),
		'su_quote'     => fn( $a, $c ) => '<blockquote>' . $ic( $c ) . '</blockquote>',
		'su_button'    => fn( $a, $c ) => $dug( $a['url'] ?? '', $ic( $c ) ),
		'button'       => fn( $a, $c ) => $dug( $a['link'] ?? '', $ic( $c ), false === strpos( $a['link'] ?? '', 'tkbilgin.com' ) ),
		'su_youtube'   => $video,
		'pars_video'   => $video,
		'pars_button'  => fn( $a ) => $dug( $a['url'] ?? '', esc_html( $a['text'] ?? 'Aç' ), false === strpos( $a['url'] ?? '', 'tkbilgin.com' ) ),
		'pars_alert'   => fn( $a, $c ) => $kutu( $tur[ $a['type'] ?? '' ] ?? 'bilgi', $a['title'] ?? '', $ic( $c ) ),
		'pars_download' => fn( $a ) => '<div class="tk-dosya"><span><b>' . esc_html( $a['title'] ?? 'Dosya' ) . '</b><small>' . esc_html( implode( ' · ', array_filter( array( $a['description'] ?? '', $a['type'] ?? '', isset( $a['size'] ) ? $a['size'] . ( is_numeric( $a['size'] ) ? ' MB' : '' ) : '' ) ) ) ) . '</small></span><a class="tb-dug1" href="' . esc_url( $a['file'] ?? '#' ) . '" target="_blank" rel="noopener">' . tkb_simge( 'indir' ) . esc_html( $a['button_text'] ?? 'İndir' ) . '</a></div>',
		'alinti'       => fn( $a ) => '<pre class="tk-kod">' . esc_html( str_replace( '\r\n', "\n", $a['alintiyazi'] ?? '' ) ) . '</pre>',
		'pars_galeri'  => fn( $a, $c ) => '<div class="gallery">' . $ic( $c ) . '</div>',
		'pars_galeri_resim' => fn( $a ) => '<a href="' . esc_url( $a['src'] ?? '' ) . '"><img src="' . esc_url( $a['src'] ?? '' ) . '" alt="' . esc_attr( $a['alt'] ?? '' ) . '" loading="lazy" decoding="async"></a>',
		'pars_tabs'    => fn( $a, $c ) => $ic( $c ),
		'pars_tab'     => fn( $a, $c ) => '<details class="tk-ac" open><summary>' . esc_html( $a['title'] ?? '' ) . '</summary><div>' . $ic( $c ) . '</div></details>',
		'appbox'       => function ( $a ) use ( $dug ) {
			$a = array_values( (array) $a );
			$u = array( 'googleplay' => 'https://play.google.com/store/apps/details?id=', 'appstore' => 'https://apps.apple.com/app/id' );
			return isset( $a[1], $u[ $a[0] ] ) ? '<p>' . $dug( $u[ $a[0] ] . $a[1], 'googleplay' === $a[0] ? 'Google Play’de aç' : 'App Store’da aç' ) . '</p>' : '';
		},
	);
	foreach ( array( 'section', 'row', 'column', 'text' ) as $e ) { $k[ 'et_pb_' . $e ] = fn( $a, $c ) => $ic( $c ); }
	foreach ( $k as $ad => $is ) {
		if ( ! shortcode_exists( $ad ) ) { add_shortcode( $ad, fn( $a, $c = '' ) => $is( (array) $a, $c ) ); }
	}
} );
