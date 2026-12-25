<?php
/** AdSense yerleşimi. Kutuların yeri önceden ayrılır, reklam gelince yazı kaymaz; dolmayan kutu kapanır. */
defined( 'ABSPATH' ) || exit;

const TKB_MUSTERI = 'ca-pub-7173821337229444';
const TKB_REKLAM  = array(
	'yazi'  => array( '9620149628', 'data-ad-layout="in-article" data-ad-format="fluid"' ),  // yazı içi
	'esnek' => array( '2029781390', 'data-ad-format="auto" data-full-width-responsive="true"' ),
	'kare'  => array( '7979302997', 'data-ad-format="rectangle" data-full-width-responsive="true"' ),
	'yatay' => array( '6437945449', '' ),                                                     // boyu biçim dosyasında sabit
	'coklu' => array( '3907530349', 'data-ad-format="autorelaxed"' ),                         // içerik önerili
);

function tkb_reklam( $tur ) {
	if ( ! tkb_reklam_uygun() ) { return ''; }
	list( $yer, $ek ) = TKB_REKLAM[ $tur ];
	// Ana sayfadaki kutu hiç boş görünmez: reklam gelene kadar (ya da gelmezse) kendi tanıtımımız durur.
	$biz = 'yatay' === $tur ? '<div class="tb-rk-biz"><b>Takıldığın yeri foruma sor</b><span>Root, ROM, Windows ve telefon sorunlarına çözüm</span><p><a href="/forum/">Foruma git</a><a href="/indir/">Uygulamalar</a></p></div>' : '';
	return '<div class="tb-rk tb-rk-' . $tur . '">' . $biz . '<ins class="adsbygoogle" style="display:block" data-ad-client="' . TKB_MUSTERI . '" data-ad-slot="' . $yer . '" ' . $ek . '></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script></div>';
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
	if ( tkb_reklam_uygun() ) {
		echo '<script>(function(d){if(/(^|; )tb_rk=g?b/.test(d.cookie)){d.documentElement.classList.add("tb-rksiz");return}tb3("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=', TKB_MUSTERI, '")})(document)</script>', "\n"; // phpcs:ignore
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
	$plan = array( 2 => 'yazi' );
	if ( $n >= 10 ) { $plan[7] = 'esnek'; }
	if ( $n >= 18 ) { $plan[13] = 'kare'; }
	foreach ( $plan as $sira => $tur ) {
		for ( $k = $sira; $k < min( $sira + 4, $n - 1 ); $k++ ) {
			if ( ! empty( $yer[ $k ] ) ) { $parca[ $yer[ $k ] ] .= tkb_reklam( $tur ); break; }
		}
	}
	return implode( '', $parca );
}, 98 );
