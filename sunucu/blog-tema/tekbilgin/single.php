<?php
/** Yazı sayfası. */
defined( 'ABSPATH' ) || exit;
get_header();
the_post();
// phpcs:disable WordPress.Security.EscapeOutput
$p   = get_post();
$ad  = tkb_baslik( $p );
$url = get_permalink();
$ben = tkb_benzer( $p->ID, 7 );
echo tkb_iz();
?>
<div class="tb-iki"><div class="tb-ana">
<article class="ty" data-y="<?php the_ID(); ?>">
<header class="ty-b"><?php $k = tkb_kat( $p->ID ); if ( $k ) : ?><a class="tbe" style="--r:<?php echo tkb_renk( $k ); ?>" href="<?php echo esc_url( get_category_link( $k ) ); ?>"><?php echo tkb_simge( 'k-' . $k->slug, 'k-genel' ), esc_html( $k->name ); ?></a><?php endif; ?><h1><?php echo esc_html( $ad ); ?></h1></header>
<div class="tbk">
<div class="ty-k"><?php if ( get_the_author() ) : ?><b><?php the_author(); ?></b><?php endif; ?><time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo tkb_simge( 'saat' ), esc_html( get_the_date( 'd.m.Y' ) ); ?></time><span title="Okunma"><?php echo tkb_simge( 'goz' ), tkb_sayi( (int) get_post_meta( $p->ID, 'tkb_okunma', true ) ); ?></span><span title="Okuma süresi"><?php echo tkb_simge( 'kitap' ), tkb_okuma_suresi( $p ); ?> dk</span></div>
<?php if ( has_post_thumbnail() ) : ?><figure class="ty-r"><?php echo wp_get_attachment_image( get_post_thumbnail_id(), array( 850, 0 ), false, array( 'alt' => $ad, 'class' => '', 'sizes' => '(max-width:960px) 100vw, 850px', 'loading' => 'eager', 'fetchpriority' => 'high', 'decoding' => 'async' ) ); ?></figure><?php endif; ?>
<div class="ty-m"><?php the_content(); ?></div>
<?php wp_link_pages( array( 'before' => '<nav class="tbp">', 'after' => '</nav>' ) ); ?>
<footer class="ty-s">
<div class="ty-d"><button type="button" class="ty-beg" aria-pressed="false"><?php echo tkb_simge( 'kalp' ); ?><span>Beğen</span> <b><?php echo tkb_sayi( (int) get_post_meta( $p->ID, 'tkb_begeni', true ) ); ?></b></button><button type="button" class="ty-pay" aria-expanded="false" aria-controls="ty-pay"><?php echo tkb_simge( 'paylas' ); ?>Paylaş</button></div>
<div id="ty-pay" class="ty-pl" hidden><?php echo tkb_paylas( $url, $ad ); ?><button type="button" data-kopya="<?php echo esc_url( $url ); ?>">Bağlantıyı kopyala</button></div>
</footer>
</div>
</article>
<?php echo tkb_reklam( 'coklu', 'yazialt' ); ?>
<?php $say = (int) tkb_ayar( 'benzer' ); if ( $ben && $say ) : ?><section class="tbk"><div class="tbk-b"><h2>Benzer yazılar</h2></div><?php echo tkb_liste( array_slice( array_slice( $ben, 1 ) ?: $ben, 0, $say ), true, false ); ?></section><?php endif; ?>
<?php $e = get_the_tags(); if ( $e ) : ?><details class="tbt"><summary><h2><?php echo tkb_simge( 'etiket' ); ?>Anahtar kelimeler</h2><span class="tbt-k" aria-hidden="true"></span></summary><div class="tbt-l"><?php foreach ( array_slice( $e, 0, 12 ) as $t ) : ?><a href="<?php echo esc_url( get_tag_link( $t ) ); ?>"><?php echo esc_html( $t->name ); ?></a><?php endforeach; ?></div></details><?php endif; ?>
<?php if ( comments_open() || get_comments_number() ) { comments_template(); } ?>
</div>
<?php tkb_yan(); ?>
</div>
<?php
get_footer();
