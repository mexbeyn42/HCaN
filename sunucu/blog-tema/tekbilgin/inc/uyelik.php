<?php
/** Giriş penceresi ve üyelik. Üyelik forumdadır. */
defined( 'ABSPATH' ) || exit;

function tkb_kayit() {
	return home_url( '/forum/register/' );
}
add_filter( 'register_url', 'tkb_kayit', 99 );
add_action( 'login_form_register', function () {
	wp_safe_redirect( tkb_kayit() );
	exit;
} );

function tkb_giris_penceresi() {
	if ( is_user_logged_in() ) { return; }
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
<div class="tbg-f"><a rel="nofollow" href="<?php echo esc_url( tkb_kayit() ); ?>">Üye ol</a><a rel="nofollow" href="<?php echo esc_url( home_url( '/forum/login/' ) ); ?>">Foruma giriş</a></div>
</form></dialog>
	<?php
}

// WordPress'in kendi giriş sayfası da aynı görünümde.
add_action( 'login_enqueue_scripts', fn() => wp_enqueue_style( 'tkb-giris', tkb_adres( 'giris.css' ), array( 'login' ), null ) ); // phpcs:ignore
add_filter( 'login_headerurl', fn() => home_url( '/' ) );
add_filter( 'login_headertext', fn() => TKB_AD );
add_filter( 'login_display_language_dropdown', '__return_false' );
add_action( 'login_footer', function () {
	echo '<div class="tb-uyelik"><p>Üyelik forumdadır.</p><a href="', esc_url( tkb_kayit() ), '">Üye ol</a><a href="', esc_url( home_url( '/forum/login/' ) ), '">Foruma giriş</a></div>';
} );
