<?php
/** Sabit sayfa. */
defined( 'ABSPATH' ) || exit;
get_header();
the_post();
echo tkb_iz( tkb_baslik( get_post() ) ); // phpcs:ignore
?>
<article class="ty tb-dar"><header class="ty-b ty-bs"><h1><?php echo esc_html( tkb_baslik( get_post() ) ); ?></h1></header><div class="tbk"><div class="ty-m"><?php the_content(); ?></div></div></article>
<?php
get_footer();
