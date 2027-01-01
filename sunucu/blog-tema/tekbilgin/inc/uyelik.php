<?php
/** Üyelik ve giriş. Üyelik forumdadır. */
defined( 'ABSPATH' ) || exit;

function tkb_kayit() {
	return home_url( '/forum/register/' );
}
add_filter( 'register_url', 'tkb_kayit', 99 );
add_action( 'login_form_register', function () {
	wp_safe_redirect( tkb_kayit() );
	exit;
} );

/** Üyenin forumdaki avatarı (forumdaki kullanıcı adı = blogda görünen ad); yoksa adının baş harfi. Yalnız oturumu açık üyeye çizilir, o sayfalar ortak önbelleğe girmez. */
function tkb_avatar( $uye ) {
	$a = tkb_bellek( 'avatar:' . $uye->display_name, 1800, function () use ( $uye ) {
		$vt = tkb_forum_vt();
		if ( ! $vt ) { return ''; }
		$s = $vt->prepare( 'SELECT user_id, avatar_date FROM xf_user WHERE username = ? AND avatar_date > 0' );
		if ( ! $s ) { return ''; }
		$ad = $uye->display_name; // Blogdaki giriş adı forumdakinden farklı; görünen ad aynı.
		$s->bind_param( 's', $ad );
		$s->execute();
		$r = $s->get_result()->fetch_row();
		$vt->close();
		return $r ? '/forum/data/avatars/m/' . intdiv( $r[0], 1000 ) . '/' . $r[0] . '.jpg?' . $r[1] : '';
	} );
	return $a ? '<img src="' . esc_url( $a ) . '" alt="" width="32" height="32">' : esc_html( mb_strtoupper( mb_substr( $uye->display_name, 0, 1 ) ) );
}

// Yorum tümüyle kapalı.
add_filter( 'comments_open', '__return_false', 99 );
add_filter( 'pings_open', '__return_false', 99 );

/**
 * Yönetim girişi yalnız gizli adresten açılır: wp-login.php?<anahtar>. Anahtar veritabanındadır (tkb_giris_yolu); boşaltılırsa koruma kapanır.
 * Şifre yenileme, çıkış ve şifreli yazı işlemleri etkilenmez.
 */
add_action( 'login_init', function () {
	$k = (string) get_option( 'tkb_giris_yolu' );
	if ( '' === $k || is_user_logged_in() || in_array( $_REQUEST['action'] ?? '', array( 'rp', 'resetpass', 'logout', 'postpass' ), true ) ) { return; }
	$iz = wp_hash( 'tkb-giris|' . $k );
	if ( isset( $_GET[ $k ] ) ) {
		setcookie( 'tkb_giris', $iz, array( 'expires' => time() + HOUR_IN_SECONDS, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax' ) );
		return;
	}
	if ( hash_equals( $iz, (string) ( $_COOKIE['tkb_giris'] ?? '' ) ) ) { return; }
	nocache_headers();
	wp_die( 'Aradığınız sayfa bulunamadı.', 'Bulunamadı', array( 'response' => 404 ) );
} );

// WordPress'in kendi giriş sayfası da aynı görünümde.
add_action( 'login_enqueue_scripts', fn() => wp_enqueue_style( 'tkb-giris', tkb_adres( 'giris.css' ), array( 'login' ), null ) ); // phpcs:ignore
add_filter( 'login_headerurl', fn() => home_url( '/' ) );
add_filter( 'login_headertext', fn() => TKB_AD );
add_filter( 'login_display_language_dropdown', '__return_false' );
add_action( 'login_footer', function () {
	echo '<div class="tb-uyelik"><p>Üyelik forumdadır.</p><a href="', esc_url( tkb_kayit() ), '">Üye ol</a><a href="', esc_url( home_url( '/forum/login/' ) ), '">Foruma giriş</a></div>';
} );
