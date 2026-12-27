<?php
/** AdSense yerleşimi. Kutuların yeri önceden ayrılır, reklam gelince yazı kaymaz; dolmayan kutu kapanır. */
defined( 'ABSPATH' ) || exit;

const TKB_MUSTERI = 'ca-pub-7173821337229444';
const TKB_REKLAM  = array(
	'yazi'  => array( '6911996771', 'data-ad-layout="in-article" data-ad-format="fluid"' ),                 // yazı içi
	'esnek' => array( '1054687945', 'data-ad-format="auto" data-full-width-responsive="true"' ),            // görüntülü
	'feed'  => array( '7587472554', 'data-ad-format="fluid" data-ad-layout-key="-i0+2-8-k+1x"' ),            // liste arası
	'coklu' => array( '9518455147', 'data-ad-format="autorelaxed"' ),                                      // multiplex
);

function tkb_reklam( $tur, $sayfa ) {
	if ( ! tkb_ayar( 'rk_' . $sayfa ) || ! tkb_reklam_uygun() ) { return ''; }
	list( $yer, $ek ) = TKB_REKLAM[ $tur ];
	return '<div class="tb-rk tb-rk-' . $tur . '"><ins class="adsbygoogle" style="display:block" data-ad-client="' . TKB_MUSTERI . '" data-ad-slot="' . $yer . '" ' . $ek . '></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script></div>';
}
// Hata, arama, iletişim ve gizlilik gibi sayfalarda reklam çıkmaz (AdSense kuralı: içeriği olmayan sayfada reklam olmaz).
function tkb_reklam_uygun() {
	return ! is_admin() && ! is_feed() && ! is_404() && ! is_search() && ! is_page() && ! is_preview() && ! tkb_reklam_gizli();
}
// Forum paneli > Üyeler > Reklam görünürlüğü: işareti kaldırılan blog rolleri reklam görmez. Forum üyesi tb_rk çereziyle tarayıcıda tanınır.
function tkb_reklam_ayar() {
	return defined( 'TBK_YOL' ) && is_file( TBK_YOL . '/reklam.json' ) ? TBK_YOL . '/reklam.json' : '';
}
function tkb_reklam_gizli() {
	static $g;
	if ( null === $g ) {
		$f = tkb_reklam_ayar();
		$l = $f ? ( json_decode( (string) file_get_contents( $f ), true )['gizli'] ?? array() ) : array();
		$g = (bool) array_intersect( is_user_logged_in() ? (array) wp_get_current_user()->roles : array( 'ziyaretci' ), (array) $l );
	}
	return $g;
}
// Seçim değişince önbellekteki sayfalar bir kez yenilenir.
add_action( 'init', function () {
	$f = tkb_reklam_ayar();
	$z = $f ? (int) filemtime( $f ) : 0;
	if ( $z && (int) get_option( 'tbr_zaman' ) !== $z ) {
		update_option( 'tbr_zaman', $z );
		do_action( 'litespeed_purge_all' );
	}
} );
add_action( 'wp_head', function () {
	echo '<meta name="google-adsense-account" content="', TKB_MUSTERI, '">', "\n"; // phpcs:ignore
	if ( tkb_reklam_uygun() ) {
		echo '<script>(function(d){if(/(^|; )tb_rk=g?b/.test(d.cookie)){d.documentElement.classList.add("tb-rksiz");return}tb3("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=', TKB_MUSTERI, '",1);var l=d.createElement("link");l.rel="preconnect";l.href="https://googleads.g.doubleclick.net";d.head.appendChild(l)})(document)</script>', "\n"; // phpcs:ignore
	}
}, 21 );

/** Reklam konabilecek paragraf sonları: sıra => parça numarası (0: uygun değil). $ek: içine girilmeyecek ek kutu etiketleri. */
function tkb_reklam_yer( $parca, $ek ) {
	$e     = '(' . $ek . 'blockquote|ul|ol|table|figure|aside|details|button|a)\b';
	$yer   = array();
	$derin = 0;
	$uzun  = false;
	$sira  = 0;
	foreach ( $parca as $i => $x ) {
		if ( strcasecmp( $x, '</p>' ) ) {
			$derin += preg_match_all( '#<' . $e . '#i', $x ) - preg_match_all( '#</' . $e . '#i', $x );
			$uzun   = mb_strlen( trim( wp_strip_all_tags( $x ) ) ) > 60;
		} elseif ( $derin <= 0 && $uzun ) {
			// Hemen ardından liste, tablo, görsel ya da düğme geliyorsa araya reklam konmaz.
			$yer[ ++$sira ] = preg_match( '#^\s*(<!--.*?-->\s*)*<(ul|ol|table|figure|img|a|button|div)\b#is', $parca[ $i + 1 ] ?? '' ) ? 0 : $i;
		}
	}
	return $yer;
}
add_filter( 'the_content', function ( $h ) {
	if ( ! is_singular( 'post' ) || ! in_the_loop() || ! is_main_query() || ! tkb_reklam_uygun() ) { return $h; }
	$parca = preg_split( '#(</p>)#i', $h, -1, PREG_SPLIT_DELIM_CAPTURE );
	$yer   = tkb_reklam_yer( $parca, 'div|section|' );
	if ( count( $yer ) < 4 && mb_strlen( wp_strip_all_tags( $h ) ) > 1200 ) { $yer = tkb_reklam_yer( $parca, '' ); } // Yazının tamamı kutu içindeyse kutu sınırına bakılmaz.
	$n = count( $yer );
	if ( $n < 4 ) { return $h; }
	// İlk reklam en az 700 harf okunduktan sonra gelir (forumla aynı); sonrakiler hem birbirinden hem yazı sonundaki reklamdan en az 700 harf uzakta durur.
	$harf = array();
	$top  = 0;
	foreach ( $parca as $i => $x ) { $harf[ $i ] = $top += mb_strlen( wp_strip_all_tags( $x ) ); }
	$uygun = array_filter( array_slice( $yer, 1, $n - 2, true ) );
	$sec   = array_filter( $uygun, fn( $p ) => $harf[ $p ] >= 700 );
	if ( ! $sec && $uygun && $top > 2000 ) { $sec = array( array_key_last( $uygun ) => end( $uygun ) ); }
	$tur  = array_slice( array( 'yazi', 'esnek', 'yazi' ), 0, $n >= 18 ? 3 : ( $n >= 10 ? 2 : 1 ) );
	$once = 0;
	$son  = 0;
	foreach ( $sec as $sira => $p ) {
		if ( ! $tur ) { break; }
		if ( $once && ( $sira < $once + 5 || $harf[ $p ] - $son < 700 || $top - $harf[ $p ] < 700 ) ) { continue; }
		$parca[ $p ] .= tkb_reklam( array_shift( $tur ), 'yazi' );
		$once = $sira;
		$son  = $harf[ $p ];
	}
	return implode( '', $parca );
}, 98 );
