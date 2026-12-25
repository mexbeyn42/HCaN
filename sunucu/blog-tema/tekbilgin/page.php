<?php
/** Sabit sayfa. */
defined( 'ABSPATH' ) || exit;
get_header();
the_post();
echo tkb_iz( tkb_baslik( get_post() ) ); // phpcs:ignore
?>
<article class="tbk ty tb-dar"><header class="ty-b"><h1><?php echo esc_html( tkb_baslik( get_post() ) ); ?></h1></header><div class="ty-m"><?php the_content(); ?></div></article>
<?php
get_footer();
