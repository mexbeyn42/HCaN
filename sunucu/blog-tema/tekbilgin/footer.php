<?php defined( 'ABSPATH' ) || exit; ?>
</div></main>
<?php get_template_part( 'parca/alt' ); ?>
<?php echo tkb_menu_yan(); // phpcs:ignore ?>
<nav class="tb-cubuk" aria-label="Hızlı erişim"><a href="/"><?php echo tkb_simge( 'ev' ); // phpcs:ignore ?>Ana sayfa</a><a href="/forum/"><?php echo tkb_simge( 'forum' ); // phpcs:ignore ?>Forum</a><a href="/forum/kategori/nasil-yapilir.26/"><?php echo tkb_simge( 'soru' ); // phpcs:ignore ?>Nasıl yapılır?</a><a href="/category/haber/"><?php echo tkb_simge( 'k-haber' ); // phpcs:ignore ?>Haber</a><?php if ( ! is_user_logged_in() ) : ?><a href="/forum/register/" rel="nofollow"><?php echo tkb_simge( 'uye' ); // phpcs:ignore ?>Kayıt ol</a><?php endif; ?></nav>
<?php tkb_giris_penceresi(); ?>
<?php wp_footer(); ?>
<!--tkb-simge-->
</body>
</html>
