<?php
/**
 * Plugin Name: Tek Bilgin Üst Kısım
 * Description: Site başlığını renkli simgeli yeni görünüme çevirir (forumla aynı). Eski görünüme dönmek için eklentiyi kapatman yeter; tema dosyaları değişmez.
 * Version: 1.0
 * Requires PHP: 7.4
 */
defined( 'ABSPATH' ) || exit;

add_action( 'wp_head', function () {
	echo '<style id="tekbilgin-ust-kisim">' . file_get_contents( __DIR__ . '/ust-kisim.css' ) . "</style>
"; // phpcs:ignore
}, 99 );

// Sitede WordPress'in siyah yönetici çubuğu görünmez (Admin ve Mod üst kutuda); yönetim panelinde durur.
add_filter( 'show_admin_bar', '__return_false', 9999 );

// Tema, görünüm düğmesini çizmeden hemen önce bu kancayı çalıştırır; ek düğmeler oraya eklenir.
add_action( 'get_template_part_softinays/header/pars-theme-mode-selector', function () {
	static $bir = false;
	if ( $bir || is_admin() ) { return; }
	$bir = true;
	$d = function ( $adres, $sinif, $ad, $ic = '', $ek = '' ) {
		printf( '<a href="%s" class="tb-d %s" title="%3$s" aria-label="%3$s"%4$s>%5$s</a>', esc_url( $adres ), esc_attr( $sinif ), esc_attr( $ad ), $ek, $ic ); // phpcs:ignore
	};
	$d( home_url( '/iletisim/' ), 'tb-zarf', 'İletişim' );
	$d( home_url( '/forum/neler-yeni/mesajlar/' ), 'tb-belge', 'Forumdaki yeni mesajlar' );
	if ( ! is_user_logged_in() ) { $d( home_url( '/forum/login/' ), 'tb-giris', 'Foruma giriş yap' ); return; }
	$yonetici = current_user_can( 'manage_options' );
	if ( current_user_can( 'moderate_comments' ) ) {
		$say = (int) wp_count_comments()->moderated;
		$d( admin_url( 'edit-comments.php?comment_status=moderated' ), 'tb-mod', 'Yorum onayı', '<span class="tb-ad">Mod</span>' . ( $say ? '<i class="tb-rz">' . min( 99, $say ) . '</i>' : '' ) );
	}
	if ( $yonetici ) { $d( admin_url(), 'tb-kalkan', 'Yönetim paneli', '<span class="tb-ad">Admin</span>' ); }
	$uye   = wp_get_current_user();
	$resim = get_avatar( $uye->ID, 84, '', '' );
	// Avatarlar kapalıysa yöneticide site simgesi, diğer üyelerde baş harf görünür.
	if ( ! $resim && $yonetici && get_site_icon_url( 96 ) ) { $resim = '<img src="' . esc_url( get_site_icon_url( 96 ) ) . '" alt="" width="34" height="34">'; }
	$d( get_edit_profile_url(), 'tb-uye' . ( $yonetici ? ' tb-tac' : '' ), $uye->display_name, $resim ? $resim : '<b>' . esc_html( mb_strtoupper( mb_substr( $uye->display_name, 0, 1 ) ) ) . '</b>' );
} );

// Ay / güneş düğmesi: tek dokunuşla gece ve gündüz arasında geçer (temanın kendi seçeneğini çalıştırır).
add_action( 'wp_footer', function () {
	echo '<script>document.addEventListener("click",function(e){var d=e.target.closest&&e.target.closest(".alven-header .alven-theme-mode-btn");if(!d)return;var o=document.querySelector(\'.alven-theme-mode-dropdown [data-theme-value="\'+(document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark")+\'"]\');if(!o)return;e.preventDefault();e.stopImmediatePropagation();o.click()},true);</script>' . "\n"; // phpcs:ignore
}, 99 );
