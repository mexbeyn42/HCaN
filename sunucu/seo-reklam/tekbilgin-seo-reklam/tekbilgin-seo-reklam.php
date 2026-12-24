<?php
/**
 * Plugin Name: Tek Bilgin SEO ve Reklam
 * Description: Arama motoru düzeltmeleri ile AdSense yerleşimini yapar. Kapatırsan tema ayarlarındaki eski reklamlar olduğu gibi geri gelir.
 * Version: 1.3
 * Requires PHP: 7.4
 */
defined( 'ABSPATH' ) || exit;

/* ---------- Reklam ---------- */
const TBR_MUSTERI = 'ca-pub-7173821337229444';
const TBR_YAZI    = '9620149628'; // yazı içi
const TBR_ESNEK   = '2029781390'; // Reklam - 1
const TBR_KARE    = '7979302997'; // blog-kare
const TBR_YATAY   = '6437945449'; // Blog - Yatay
const TBR_COKLU   = '3907530349'; // içerik önerili çoklu reklam

function tbr_kutu( $tur ) {
	$ek = array(
		'yazi'  => array( TBR_YAZI, 'display:block;text-align:center', 'data-ad-layout="in-article" data-ad-format="fluid"' ),
		'esnek' => array( TBR_ESNEK, 'display:block', 'data-ad-format="auto" data-full-width-responsive="true"' ),
		'kare'  => array( TBR_KARE, 'display:block', 'data-ad-format="auto" data-full-width-responsive="true"' ),
		'yatay' => array( TBR_YATAY, 'display:block', 'data-ad-format="auto" data-full-width-responsive="true"' ),
		'coklu' => array( TBR_COKLU, 'display:block', 'data-ad-format="autorelaxed"' ),
	)[ $tur ];
	return '<div class="tb-rk tb-rk-' . $tur . '" role="complementary" aria-label="Reklam"><ins class="adsbygoogle" style="' . $ek[1] . '" data-ad-client="' . TBR_MUSTERI . '" data-ad-slot="' . $ek[0] . '" ' . $ek[2] . '></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>';
}

// Hata, arama, iletişim ve gizlilik gibi sayfalarda reklam çıkmaz (AdSense kuralı: içeriği olmayan sayfada reklam olmaz).
function tbr_uygun() {
	return ! is_admin() && ! is_feed() && ! is_404() && ! is_search() && ! is_page() && ! is_preview() && ! tbr_gizli();
}

// Forum paneli > Üyeler > Reklam görünürlüğü sayfasında işareti kaldırılan blog rolleri reklam görmez.
// Forum üyesi, forumun yazdığı tb_rk çereziyle tarayıcıda tanınır (tbr_duzelt).
function tbr_gizli() {
	static $g;
	if ( null === $g ) {
		$f = defined( 'TBK_YOL' ) ? TBK_YOL . '/reklam.json' : '';
		$l = $f && is_file( $f ) ? ( json_decode( (string) file_get_contents( $f ), true )['gizli'] ?? array() ) : array();
		$g = (bool) array_intersect( is_user_logged_in() ? (array) wp_get_current_user()->roles : array( 'ziyaretci' ), (array) $l );
	}
	return $g;
}
// Seçim değişince önbellekteki sayfalar bir kez yenilenir.
add_action( 'init', function () {
	$z = defined( 'TBK_YOL' ) && is_file( TBK_YOL . '/reklam.json' ) ? (int) filemtime( TBK_YOL . '/reklam.json' ) : 0;
	if ( $z && (int) get_option( 'tbr_zaman' ) !== $z ) {
		update_option( 'tbr_zaman', $z );
		do_action( 'litespeed_purge_all' );
	}
} );

// Temanın kendi reklam kutuları: ana sayfadaki üç kutudan ilki ve sonuncusu dolar, sayfa altındaki yinelenen kutu kalkar.
add_filter( 'option_softinays_panel', function ( $p ) {
	if ( is_admin() || ! is_array( $p ) || ! did_action( 'template_redirect' ) ) {
		return $p;
	}
	$p['pars_footer_kodlari'] = '';
	$p['pars_icerik_ad_code'] = '<!--tb-reklam-->';
	$p['pars_header7_ad_code'] = '';
	return $p;
} );

/** Reklam konabilecek paragraf sonları: sıra => parça numarası (0: uygun değil). $ek: içine girilmeyecek ek kutu etiketleri. */
function tbr_yerler( $parca, $ek ) {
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
			// Hemen ardından liste, tablo, görsel ya da indirme düğmesi geliyorsa araya reklam konmaz.
			$yer[ ++$sira ] = preg_match( '#^\s*(<!--.*?-->\s*)*<(ul|ol|table|figure|img|a|button|div)\b#is', $parca[ $i + 1 ] ?? '' ) ? 0 : $i;
		}
	}
	return $yer;
}

add_filter( 'the_content', function ( $h ) {
	if ( ! is_singular( 'post' ) || ! in_the_loop() || ! is_main_query() || ! tbr_uygun() ) {
		return $h;
	}
	$parca = preg_split( '#(</p>)#i', $h, -1, PREG_SPLIT_DELIM_CAPTURE );
	$yer   = tbr_yerler( $parca, 'div|section|' );
	// Yazının tamamı kutuların içindeyse kutu sınırına bakılmaz; tablo, liste ve alıntının içine yine konmaz.
	if ( count( $yer ) < 4 && mb_strlen( wp_strip_all_tags( $h ) ) > 1200 ) {
		$yer = tbr_yerler( $parca, '' );
	}
	$toplam = count( $yer );
	if ( $toplam < 4 ) {
		return $h;
	}
	$plan = array( 2 => 'yazi' );
	if ( $toplam >= 10 ) { $plan[7] = 'esnek'; }
	if ( $toplam >= 18 ) { $plan[13] = 'kare'; }
	foreach ( $plan as $sira => $tur ) {
		for ( $k = $sira; $k < min( $sira + 4, $toplam - 1 ); $k++ ) {
			if ( ! empty( $yer[ $k ] ) ) {
				$parca[ $yer[ $k ] ] .= tbr_kutu( $tur );
				break;
			}
		}
	}
	return implode( '', $parca );
}, 98 );

/* ---------- Yazının altındaki forum bağlantısı ---------- */
/** Yapay zekâyla forumdan yazılan yazıların sonundaki küçük "Kaynak" satırı, foruma götüren kutuya döner. Yazının kendisi değişmez. */
add_filter( 'the_content', function ( $h ) {
	if ( ! is_singular( 'post' ) || false === strpos( $h, '/forum/konu/' ) ) {
		return $h;
	}
	return preg_replace_callback( '~(?:<p>\s*)?<em>\s*Kaynak:\s*<a\s[^>]*href="(https://www\.tkbilgin\.com/forum/konu/[^"]+)"[^>]*>(.*?)</a>\s*</em>(?:\s*</p>)?~is', function ( $m ) {
		return '<div class="tb-forumda" style="margin:22px 0;padding:14px 16px;border:1px solid rgba(45,156,219,.45);border-left:4px solid #2d9cdb;border-radius:6px;background:rgba(45,156,219,.08)">'
			. '<strong style="display:block;margin-bottom:4px">Devamı forumda</strong><span style="display:block;margin-bottom:12px">' . $m[2] . '</span>'
			. '<a href="' . esc_url( $m[1] ) . '" style="display:inline-block;padding:10px 18px;border-radius:6px;background:#1c6ea4;color:#fff;font-weight:600;text-decoration:none">Konuyu, dosyaları ve yorumları forumda aç</a></div>';
	}, $h );
}, 20 );

/* ---------- Arama motorları ---------- */
// Adres etiketi iki kez yazılıyordu; temanınki kalır.
add_action( 'template_redirect', function () {
	$s = get_option( 'pars_seo_options' );
	if ( ! empty( $s['bc']['canonical_enabled'] ) ) {
		remove_action( 'wp_head', 'rel_canonical' );
	}
	if ( is_feed() || is_embed() ) {
		return;
	}
	ob_start( 'tbr_duzelt' );
}, 1 );

// Google görselleri büyük gösterebilsin (Keşfet için gerekir); tarih arşivleri aynı yazıları yinelediği için dizine girmez.
add_filter( 'wp_robots', function ( $r ) {
	if ( is_search() || is_404() || is_date() ) {
		return array( 'noindex' => true, 'follow' => true );
	}
	if ( empty( $r['noindex'] ) ) {
		$r['max-image-preview'] = 'large';
		$r['max-snippet']       = '-1';
		$r['max-video-preview'] = '-1';
	}
	return $r;
}, 30 );
add_action( 'wp', function () {
	if ( ! has_action( 'wp_head', 'wp_robots' ) ) {
		add_action( 'wp_head', 'wp_robots', 1 );
	}
} );

add_action( 'wp_head', function () {
	echo '<style>.tb-rksiz .tb-rk{display:none !important}.alven-adsense-banner,.alven-adsense-wrapper,.alven-ad-code{width:100%;max-width:100%}.tb-rk{display:flex;justify-content:center;width:100%;clear:both;margin:0;text-align:center}.tb-rk>ins.adsbygoogle{flex:0 0 auto;width:100%;margin:0 !important;text-align:center}.tb-rk>ins.adsbygoogle iframe{margin-left:auto !important;margin-right:auto !important}.tb-rk:has(ins[data-ad-status=filled]){margin:8px 0}.tb-rk:has(ins[data-ad-status=unfilled]),.tb-rk.tb-yok:not(:has(ins[data-ad-status=filled])){display:none !important}@media print{.tb-rk{display:none}}</style>' . "\n";
}, 98 );

function tbr_duzelt( $h ) {
	if ( strlen( $h ) < 500 || stripos( $h, '</html>' ) === false ) {
		return $h;
	}
	$bas = $h;
	// Telefona kurulunca çıkan simge ve koyu açılış ekranı (sekmedeki simge değişmez)
	$h = preg_replace( '~\s*<(?:link rel="(?:shortcut )?(?:icon|apple-touch-icon)"|meta name="msapplication-TileImage")[^>]*>~', '', $h );
	$h = preg_replace( '~</head>~', '<link rel="icon" type="image/png" sizes="192x192" href="/indir/ikon/blog-192.png?v=3"><link rel="apple-touch-icon" href="/indir/ikon/blog-180.png?v=3"><link rel="manifest" href="/indir/blog.webmanifest?v=4"><meta name="apple-mobile-web-app-title" content="Blog"></head>', $h, 1 );
	// Reklam yerleri
	$say = substr_count( $h, '<!--tb-reklam-->' );
	if ( $say ) {
		$i = 0;
		$h = preg_replace_callback( '/<!--tb-reklam-->/', function () use ( &$i, $say ) {
			$i++;
			if ( ! tbr_uygun() ) { return ''; }
			return 1 === $i ? tbr_kutu( 'yatay' ) : ( $i === $say ? tbr_kutu( 'coklu' ) : '' );
		}, $h );
	}
	// Yazının sonunda, ilgili yazılardan önce tek çoklu reklam
	if ( is_singular( 'post' ) && tbr_uygun() ) {
		$h = preg_replace( '#<section class="pars-single-benzer"#', tbr_kutu( 'coklu' ) . '$0', $h, 1 ) ?? $h;
	}
	// Reklam kitaplığı bir kez yüklenir. Forumda reklamı kapalı olan üyede hiç yüklenmez, kutular da çıkmaz.
	$ilk = ! tbr_gizli();
	$h   = preg_replace_callback( '#<script\b[^>]*adsbygoogle\.js[^>]*>\s*</script>#i', function () use ( &$ilk ) {
		if ( ! $ilk ) { return ''; }
		$ilk = false;
		return '<script>(function(d){if(/(^|; )tb_rk=g?b/.test(d.cookie)){d.documentElement.classList.add("tb-rksiz");return}var s=d.createElement("script");s.async=true;s.crossOrigin="anonymous";s.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' . TBR_MUSTERI . '";d.head.appendChild(s)})(document)</script>';
	}, $h ) ?? $h;
	if ( is_front_page() ) {
		$h = preg_replace( '#<h2 class="pars-baslik-1-metin">(.*?)</h2>#s', '<h1 class="pars-baslik-1-metin">$1</h1>', $h, 1 ) ?? $h;
	}
	// Aynı adrese giden yazılı bağlantıdan başlık alınır: temanın boş bıraktığı title/aria-label ve görsel adları dolar.
	if ( preg_match_all( '#<a\b[^>]*\bhref="([^"]+)"[^>]*>((?:(?!</a>).)*)</a>#s', $h, $b, PREG_SET_ORDER ) ) {
		$adlar = array();
		foreach ( $b as $m ) {
			$ad = trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( $m[2] ), ENT_QUOTES, 'UTF-8' ) ) );
			if ( mb_strlen( $ad ) > 12 && ! isset( $adlar[ $m[1] ] ) ) { $adlar[ $m[1] ] = esc_attr( mb_substr( $ad, 0, 120 ) ); }
		}
		$h = preg_replace_callback( '#<a\b[^>]*\bhref="([^"]+)"[^>]*\baria-label=""[^>]*>#', function ( $m ) use ( $adlar ) {
			return isset( $adlar[ $m[1] ] ) ? str_replace( array( 'aria-label=""', ' title=""' ), array( 'aria-label="' . $adlar[ $m[1] ] . '"', '' ), $m[0] ) : $m[0];
		}, $h ) ?? $h;
	}
	// Bağlantının içindeki adsız görsele, bağlantının başlığı yazılır
	$h = preg_replace_callback( '#<a\b[^>]*>(?:(?!</a>).)*?<img\b[^>]*\balt=""[^>]*>(?:(?!</a>).)*?</a>#s', function ( $m ) {
		$ad = preg_match( '#^<a\b[^>]*\b(?:title|aria-label)="([^"]+)"#', $m[0], $z ) ? $z[1] : esc_attr( trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( $m[0] ), ENT_QUOTES, 'UTF-8' ) ) ) );
		return '' === $ad ? $m[0] : preg_replace( '/\balt=""/', 'alt="' . addcslashes( mb_substr( $ad, 0, 120 ), '\\$' ) . '"', $m[0], 1 );
	}, $h ) ?? $h;
	// WebP resme JPEG deniyordu
	if ( preg_match( '#<meta property="og:image" content="[^"]+\.webp#', $h ) ) {
		$h = str_replace( '<meta property="og:image:type" content="image/jpeg">', '<meta property="og:image:type" content="image/webp">', $h );
	}
	return is_string( $h ) && '' !== $h ? $h : $bas;
}
