<?php
/** Pars - tekbilgin - mod: Pars'ın üstüne eklenen görünüm ve liste düzeni. inc/pars-ek-functions.php sonundan yüklenir; Pars'ın geri kalanı olduğu gibidir. */
defined( 'ABSPATH' ) || exit;

const TB_SAYFA_YAZI = 20; // listelerde bir sayfadaki yazı
const TB_KAYIT      = '/forum/register/';

/* ---------- Biçim ve betik ---------- */
add_action( 'wp_head', function () {
	$d = get_stylesheet_directory();
	printf( '<link rel="stylesheet" href="%s?v=%d">' . "\n", esc_url( get_stylesheet_directory_uri() . '/tema.css' ), (int) filemtime( $d . '/tema.css' ) );
}, 100 );
add_action( 'wp_enqueue_scripts', function () {
	wp_dequeue_style( 'pars-widget-din' ); // Namaz ve dua bileşenleri kullanılmıyor.
	wp_enqueue_script( 'tekbilgin', get_stylesheet_directory_uri() . '/tema.js', array(), (string) filemtime( get_stylesheet_directory() . '/tema.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
}, 99 );

// Pars'ın 537 KB'lık biçim dosyası yerine yalnız kullanılan bölümü (ince.css) yüklenir. Pars güncellenir de dosya değişirse kendiliğinden aslına dönülür.
function tb_ince_uygun() {
	$ince = get_stylesheet_directory() . '/ince.css';
	$asil = get_template_directory() . '/assets/css/main.css';
	if ( ! is_readable( $ince ) || ! is_readable( $asil ) || is_page() ) {
		return false;
	}
	return str_starts_with( (string) file_get_contents( $ince, false, null, 0, 60 ), '/*' . md5_file( $asil ) . '*/' );
}
add_action( 'template_redirect', function () {
	if ( is_feed() || is_embed() ) {
		return;
	}
	ob_start( function ( $h ) {
		if ( strlen( $h ) < 500 || stripos( $h, '</html>' ) === false ) {
			return $h;
		}
		// Eski Pars klasörü silinmişse ayarlarda ve sayfalarda kayıtlı resim adresleri bu temadan gelir.
		if ( 'pars' !== get_template() && ! is_dir( get_theme_root() . '/pars' ) ) {
			$h = str_replace( array( '/themes/pars/', '\\/themes\\/pars\\/' ), array( '/themes/' . get_template() . '/', '\\/themes\\/' . get_template() . '\\/' ), $h );
		}
		$ust = get_template_directory_uri() . '/assets/';
		if ( tb_ince_uygun() ) {
			$h = str_replace( '"' . $ust . 'css/main.css"', '"' . esc_url( get_stylesheet_directory_uri() . '/ince.css?v=' . filemtime( get_stylesheet_directory() . '/ince.css' ) ) . '"', $h );
		}
		// Başlıktaki giriş düğmesi blogun kendi girişini açar.
		$h = str_replace( array( 'href="' . esc_url( home_url( '/forum/login/' ) ) . '" class="tb-d tb-giris"', 'title="Foruma giriş yap" aria-label="Foruma giriş yap"' ), array( 'href="' . esc_url( wp_login_url() ) . '" rel="nofollow" class="tb-d tb-giris"', 'title="Giriş yap" aria-label="Giriş yap"' ), $h );
		return tb_kucult( tb_yazi_tipi( $h ) );
	} );
}, 2 );

// Poppins Google'dan değil kendi sunucumuzdan gelir: sayfa çizilmeden önce başka sunucu beklenmez.
function tb_yazi_tipi( $h ) {
	if ( ! is_file( ABSPATH . 'indir/yazi/poppins-400-latin.woff2' ) || ! preg_match( '~<link rel="stylesheet" href="https://fonts\.googleapis\.com/css2\?family=Poppins:wght@([0-9;]+)(?:&[^"]*)?">~', $h, $m ) ) {
		return $h;
	}
	$y = '<link rel="preload" as="font" type="font/woff2" crossorigin href="/indir/yazi/poppins-400-latin.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="/indir/yazi/poppins-600-latin.woff2"><style>';
	foreach ( explode( ';', $m[1] ) as $k ) {
		foreach ( array( 'latin-ext' => 'U+100-2BA,U+2BD-2C5,U+2C7-2CC,U+2CE-2D7,U+2DD-2FF,U+304,U+308,U+329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF', 'latin' => 'U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+304,U+308,U+329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' ) as $a => $u ) {
			$y .= "@font-face{font-family:Poppins;font-weight:$k;font-display:swap;src:url(/indir/yazi/poppins-$k-$a.woff2) format('woff2');unicode-range:$u}";
		}
	}
	$h = str_replace( $m[0], $y . '</style>', $h );
	return preg_replace( '~<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"[^>]*>\s*~', '', $h ) ?? $h;
}

// Satır başı boşlukları atar; betik, stil, kod ve yazı alanlarına dokunmaz. Sorun olursa sayfa olduğu gibi gider.
function tb_kucult( $h ) {
	$p = preg_split( '~(<(?:script|style|pre|textarea|code|noscript)\b[^>]*>.*?</(?:script|style|pre|textarea|code|noscript)\s*>)~is', $h, -1, PREG_SPLIT_DELIM_CAPTURE );
	if ( ! $p ) {
		return $h;
	}
	foreach ( $p as $i => $x ) {
		if ( 0 === $i % 2 ) {
			$p[ $i ] = preg_replace( '~[ \t\r]*\n\s*~', "\n", $x ) ?? $x;
		}
	}
	return implode( '', $p );
}

// Yeni yüklenen resimlerin küçük boyları: gözle fark edilmeyen kalite, çok daha küçük dosya (asıl resim etkilenmez).
add_filter( 'wp_editor_set_quality', fn( $k, $t ) => 'image/webp' === $t ? min( (int) $k, 80 ) : $k, 20, 2 );

/* ---------- Listeler ---------- */
add_action( 'pre_get_posts', function ( $q ) {
	if ( ! is_admin() && $q->is_main_query() && ! $q->is_feed() && ( $q->is_home() || $q->is_archive() || $q->is_search() ) ) {
		$q->set( 'posts_per_page', TB_SAYFA_YAZI );
		if ( $q->is_search() ) {
			$q->set( 'post_type', 'post' );
		}
	}
}, 9999 );

/** Liste için küçük resim (160×100, ~3 KB). Bir kez üretilir, uploads/tb-kucuk içinde durur; o klasör silinse bile yeniden oluşur. */
function tb_kucuk( $resim_id ) {
	static $yeni = 0, $yer = null;
	$yer ??= wp_get_upload_dir();
	$ad    = '/tb-kucuk/' . (int) $resim_id . '.webp';
	$yol   = $yer['basedir'] . $ad;
	if ( is_file( $yol ) ) {
		return $yer['baseurl'] . $ad;
	}
	$bos = $yer['basedir'] . '/tb-kucuk/' . (int) $resim_id . '.yok';
	if ( $yeni < ( defined( 'TB_TOPLU' ) ? 9999 : 3 ) && ! is_file( $bos ) ) { // Sayfa ilk açılışta yavaşlamasın diye her seferinde en çok 3 tane.
		$yeni++;
		wp_mkdir_p( dirname( $yol ) );
		$kaynak = get_attached_file( $resim_id );
		$orta   = image_get_intermediate_size( $resim_id, 'medium_large' );
		if ( $orta && $kaynak && is_file( dirname( $kaynak ) . '/' . $orta['file'] ) ) {
			$kaynak = dirname( $kaynak ) . '/' . $orta['file'];
		}
		$d = $kaynak && is_file( $kaynak ) ? wp_get_image_editor( $kaynak ) : new WP_Error( 'yok' );
		if ( ! is_wp_error( $d ) && ! is_wp_error( $d->resize( 160, 100, true ) ) ) {
			$d->set_quality( 72 );
			$s = $d->save( $yol, 'image/webp' );
			if ( ! is_wp_error( $s ) && is_file( $yol ) ) {
				return $yer['baseurl'] . $ad;
			}
		}
		@touch( $bos ); // phpcs:ignore
	}
	return (string) wp_get_attachment_image_url( $resim_id, 'thumbnail' );
}

function tb_simge( $ad ) {
	static $s = array(
		'android-system'         => 'M7 9h10v8H7zM9 5l1.5 3M15 5l-1.5 3M4.500 10v5M19.500 10v5M10 17v3M14 17v3M7 9a5 4 0 0 1 10 0',
		'rom'                    => 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
		'android-cihaz-tanitim'  => 'M7 3h10v18H7zM11 18h2',
		'foto-galeri'            => 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M15.500 9h.01',
		'haber'                  => 'M4 5h13v14H4zM17 9h3v8a2 2 0 0 1-3 2M7 9h7M7 12h7M7 15h4',
		'mobil-teknoloji'        => 'M8 3h8v18H8zM11.500 18h1M4 9v6M20 9v6',
		'nasil-yapilir-bilgisayar' => 'M3 5h18v11H3zM9 20h6M12 16v4',
		'nasil-yapilir-mobil'    => 'M14 6a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-2.500 2.500-3-3z',
		'teknoloji'              => 'M12 3a6 6 0 0 1 4 10.500V16H8v-2.500A6 6 0 0 1 12 3zM9 19h6M10 21.500h4',
		'video'                  => 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
	);
	return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' . ( $s[ $ad ] ?? 'M3 6h6l2 2h10v11H3z' ) . '"/></svg>';
}

function tb_renk( $kat ) {
	$r = array( '#b91c1c', '#1d4f91', '#0f766e', '#a21caf', '#b45309', '#15803d', '#4338ca', '#be185d', '#0e7490', '#4d7c0f', '#7c3aed' );
	return $r[ ( $kat ? $kat->term_id : 0 ) % count( $r ) ];
}

function tb_kat( $id ) {
	$k = get_the_category( $id );
	return $k ? $k[0] : null;
}

function tb_sayi( $n ) {
	return $n >= 10000 ? number_format_i18n( $n / 1000, 0 ) . ' B' : number_format_i18n( $n );
}

/** Forumdaki konu satırının blog karşılığı. */
function tb_satir( $p, $etiketli = true ) {
	$kat   = $etiketli ? tb_kat( $p->ID ) : null;
	$resim = get_post_thumbnail_id( $p );
	$gor   = (int) get_post_meta( $p->ID, '_pars_view_count', true );
	$beg   = (int) get_post_meta( $p->ID, 'pars_likes', true );
	$ad    = get_the_title( $p );
	echo '<li class="tbs"><a class="tbs-a" href="', esc_url( get_permalink( $p ) ), '">';
	echo $resim ? '<img src="' . esc_url( tb_kucuk( $resim ) ) . '" alt="" width="64" height="40" loading="lazy" decoding="async">' : '<span class="tbs-bos">' . tb_simge( '' ) . '</span>'; // phpcs:ignore
	echo '<span class="tbs-m">';
	if ( $kat ) {
		echo '<span class="tbe" style="--r:', esc_attr( tb_renk( $kat ) ), '">', tb_simge( $kat->slug ), esc_html( $kat->name ), '</span> '; // phpcs:ignore
	}
	echo '<span class="tbs-b">', esc_html( wp_strip_all_tags( $ad ) ), '</span></span>';
	echo '<span class="tbs-k"><time datetime="', esc_attr( get_the_date( 'c', $p ) ), '">', esc_html( get_the_date( 'j M Y', $p ) ), '</time>';
	echo '<span class="tbs-g" title="Okunma">', esc_html( tb_sayi( $gor ) ), '</span><span class="tbs-l" title="Beğeni">', esc_html( tb_sayi( $beg ) ), '</span></span></a></li>';
}

function tb_liste( $yazilar, $etiketli = true ) {
	_prime_post_caches( array_filter( array_map( 'get_post_thumbnail_id', $yazilar ) ), false, true );
	echo '<ul class="tbl">';
	foreach ( $yazilar as $p ) {
		tb_satir( $p, $etiketli );
	}
	echo '</ul>';
}

/** Manşet kartı. $buyuk: kayan büyük kart, $ilk: açılışta görünen kart (öncelikli yüklenir). */
function tb_kart( $p, $buyuk = false, $ilk = false ) {
	$kat = tb_kat( $p->ID );
	echo '<a href="', esc_url( get_permalink( $p ) ), '">';
	echo get_the_post_thumbnail( $p, $buyuk ? 'pars-single-738' : 'pars-single-450', array( 'alt' => '', 'sizes' => $buyuk ? '(max-width:700px) 100vw, 600px' : '(max-width:700px) 50vw, 300px', 'loading' => $ilk ? 'eager' : 'lazy', 'fetchpriority' => $ilk ? 'high' : 'auto' ) ); // phpcs:ignore
	echo '<span class="tbo-y">';
	if ( $kat ) {
		echo '<span class="tbe" style="--r:', esc_attr( tb_renk( $kat ) ), '">', tb_simge( $kat->slug ), esc_html( $kat->name ), '</span>'; // phpcs:ignore
	}
	echo '<b>', esc_html( wp_strip_all_tags( get_the_title( $p ) ) ), '</b></span></a>';
}

/** Hikâyeler: Pars'ın kendi bölümü. Yazı sayısı ve türü Görünüm > Bileşenler'deki "Pars: Hikaye #2" ayarından gelir. */
function tb_hikaye() {
	if ( ! function_exists( 'pars_story_2' ) ) {
		return;
	}
	foreach ( (array) ( wp_get_sidebars_widgets()['pars-widgets-ust'] ?? array() ) as $b ) {
		if ( preg_match( '/^pars_story_2-(\d+)$/', $b, $m ) ) {
			$a = get_option( 'widget_pars_story_2' );
			echo '<div class="tb-hik">';
			pars_story_2( array( 'widget_id' => $b ), (array) ( $a[ $m[1] ] ?? array() ) );
			echo '</div>';
			return;
		}
	}
}

function tb_yazilar( $ek, $n ) {
	return ( new WP_Query( $ek + array( 'post_type' => 'post', 'post_status' => 'publish', 'posts_per_page' => $n, 'ignore_sticky_posts' => true, 'no_found_rows' => true ) ) )->posts;
}

function tb_sayfalar() {
	$b = paginate_links( array( 'mid_size' => 1, 'prev_text' => '‹ Önceki', 'next_text' => 'Sonraki ›' ) );
	if ( $b ) {
		echo '<nav class="tbp" aria-label="Sayfalar">', $b, '</nav>'; // phpcs:ignore
	}
}

/** Reklam yeri: Tek Bilgin SEO ve Reklam eklentisi doldurur, eklenti kapalıysa boş kalır. */
function tb_reklam() {
	if ( function_exists( 'tbr_kutu' ) ) {
		echo '<!--tb-reklam-->';
	}
}

function tb_yan() {
	echo '<aside class="tb-yan alven-sidebar">';
	dynamic_sidebar( 'pars-sidebar-1' );
	if ( is_home() && ! is_paged() && is_active_sidebar( 'pars-sidebar-2' ) ) {
		echo '<div class="tb-genis">';
		dynamic_sidebar( 'pars-sidebar-2' );
		echo '</div>';
	}
	echo '</aside>';
}

/* ---------- Giriş (üyelik forumda) ---------- */
function tb_kayit_adresi() {
	return home_url( TB_KAYIT );
}
add_filter( 'register_url', 'tb_kayit_adresi', 99 );
add_action( 'login_form_register', function () {
	wp_safe_redirect( tb_kayit_adresi() );
	exit;
} );
add_action( 'wp_footer', function () {
	if ( is_user_logged_in() ) {
		return;
	}
	?>
<dialog id="tb-giris" class="tbg" aria-labelledby="tbg-b"><form method="post" action="<?php echo esc_url( site_url( 'wp-login.php', 'login_post' ) ); ?>">
<header><b id="tbg-b">Blog girişi</b><button type="button" class="tbg-x" aria-label="Kapat">✕</button></header>
<label>Kullanıcı adı ya da e-posta<input name="log" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
<label>Şifre<span class="tbg-s"><input type="password" name="pwd" autocomplete="current-password" required><button type="button" class="tbg-g">Göster</button></span></label>
<label class="tbg-h"><input type="checkbox" name="rememberme" value="forever" checked> Beni hatırla</label>
<input type="hidden" name="redirect_to" value="<?php echo esc_url( home_url( '/' ) ); ?>">
<button class="tbg-d">Giriş yap</button>
<a class="tbg-u" rel="nofollow" href="<?php echo esc_url( wp_lostpassword_url() ); ?>">Şifremi unuttum</a>
<p>Üyelik forumdadır.</p>
<div class="tbg-f"><a rel="nofollow" href="<?php echo esc_url( tb_kayit_adresi() ); ?>">Üye ol</a><a rel="nofollow" href="<?php echo esc_url( home_url( '/forum/login/' ) ); ?>">Foruma giriş</a></div>
</form></dialog>
	<?php
}, 5 );

// WordPress'in kendi giriş sayfası da aynı görünümde.
add_action( 'login_enqueue_scripts', function () {
	$d = get_stylesheet_directory();
	wp_enqueue_style( 'tekbilgin-giris', get_stylesheet_directory_uri() . '/giris.css', array( 'login' ), (string) filemtime( $d . '/giris.css' ) );
} );
add_filter( 'login_headerurl', fn() => home_url( '/' ) );
add_filter( 'login_headertext', fn() => 'Tek Bilgin' );
add_filter( 'login_display_language_dropdown', '__return_false' );
add_action( 'login_footer', function () {
	echo '<div class="tb-uyelik"><p>Üyelik forumdadır.</p><a href="', esc_url( tb_kayit_adresi() ), '">Üye ol</a><a href="', esc_url( home_url( '/forum/login/' ) ), '">Foruma giriş</a></div>';
} );
