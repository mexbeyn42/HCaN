<?php
defined( 'ABSPATH' ) || exit;
get_header();
?>
<section class="tbk tb-dar"><header class="tbk-b"><h1>Sayfa bulunamadı</h1></header>
<p class="tb-bos">Aradığın sayfa taşınmış ya da silinmiş olabilir. Buradan arayabilirsin.</p>
<form class="tb-ara" role="search" action="<?php echo esc_url( home_url( '/' ) ); ?>"><input type="search" name="s" aria-label="Blogda ara" placeholder="Blogda ara" required><button>Ara</button></form>
<?php echo tkb_liste( tkb_okunan( 8 ), true, false ); // phpcs:ignore ?>
</section>
<?php
get_footer();
