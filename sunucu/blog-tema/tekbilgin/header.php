<?php defined( 'ABSPATH' ) || exit; ?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<a class="tb-atla" href="#icerik">İçeriğe geç</a>
<header class="tb-ust"><div class="tb-kap">
<button type="button" class="tb-mdug" aria-label="Menü" aria-controls="tb-menu" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18" stroke="#2f8ad0"/><path d="M3 12h13" stroke="#f2930d"/><path d="M3 19h9" stroke="#e5484d"/></svg></button>
<a class="tb-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="Tek Bilgin, ana sayfa"><i></i><i></i></a>
<div class="tb-dug">
<button type="button" data-ara aria-expanded="false" aria-controls="tb-ara" aria-label="Ara" title="Ara"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path class="v" d="m16.5 16.5 4.5 4.5"/></svg></button>
<a class="d-zil" href="/forum/hesap/bildirimler" rel="nofollow" aria-label="Forum bildirimleri" title="Forum bildirimleri"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 8h-17C3.5 16 6 15 6 9z"/><path class="t" d="M10 20.500h4"/></svg></a>
<a class="d-zarf" href="/iletisim/" aria-label="İletişim" title="İletişim"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.500h18v13H3z"/><path class="v" d="m4 7 8 6 8-6"/></svg></a>
<a class="d-belge" href="/forum/neler-yeni/mesajlar/" rel="nofollow" aria-label="Forumdaki yeni mesajlar" title="Forumdaki yeni mesajlar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h9l5 5v13H5z"/><path class="y" d="M9 12h6M9 16h4"/></svg></a>
<button type="button" class="d-kis" data-kis aria-expanded="false" aria-label="Kişiselleştirme" title="Kişiselleştirme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.2-.8-1.5-.8-2.5 0-.9.7-1.5 1.8-1.500h2a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><g stroke="none"><circle cx="7.2" cy="12" r="1.7" fill="#e5484d"/><circle cx="9.3" cy="7.9" r="1.7" fill="#f5a524"/><circle cx="14" cy="7.3" r="1.7" fill="#30a46c"/><circle cx="17.3" cy="10.8" r="1.7" fill="#3b82f6"/></g></svg></button>
<?php if ( ! is_user_logged_in() ) : ?>
<a class="d-giris" href="<?php echo esc_url( wp_login_url() ); ?>" rel="nofollow" aria-label="Giriş yap" title="Giriş yap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4h7v16h-7"/><path class="y" d="M3 12h11M10 8l4 4-4 4"/></svg></a>
<?php else : $tkb_u = wp_get_current_user(); ?>
<?php if ( current_user_can( 'edit_posts' ) ) : ?><a class="d-kalkan" href="<?php echo esc_url( admin_url() ); ?>" aria-label="Yönetim paneli" title="Yönetim paneli"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path class="y" d="m8.5 12 2.5 2.5 4.5-5"/></svg></a><?php endif; ?>
<a class="d-uye" href="<?php echo esc_url( get_edit_profile_url() ); ?>" aria-label="<?php echo esc_attr( $tkb_u->display_name ); ?>" title="<?php echo esc_attr( $tkb_u->display_name ); ?>"><b><?php echo esc_html( mb_strtoupper( mb_substr( $tkb_u->display_name, 0, 1 ) ) ); ?></b></a>
<?php endif; ?>
</div></div>
<form id="tb-ara" class="tb-arak" role="search" action="<?php echo esc_url( home_url( '/' ) ); ?>" hidden><div class="tb-kap"><input type="search" name="s" value="<?php echo esc_attr( get_search_query( false ) ); ?>" aria-label="Blogda ara" placeholder="Blogda ara" maxlength="100" required><button>Ara</button></div></form>
</header>
<?php echo tkb_serit(); // phpcs:ignore ?>
<main id="icerik" class="tb"><div class="tb-icer">
