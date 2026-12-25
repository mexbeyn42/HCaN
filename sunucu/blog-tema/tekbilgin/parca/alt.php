<?php
/** Alt kısım forumla aynı görünür; yazıları ve bağlantıları Görünüm > Tek Bilgin Ayarları sayfasından değişir. */
defined( 'ABSPATH' ) || exit;
?>
<footer class="tba"><div class="tba-ic">
<div class="tba-t"><a class="tba-o" href="/"><img src="/forum/images/tek-bilgin-logo.webp" width="121" height="44" alt="Tek Bilgin" loading="lazy" /></a>
<p><b><?php echo esc_html( tkb_ayar( 'alt_baslik' ) ); ?></b><?php echo esc_html( tkb_ayar( 'alt_yazi' ) ); ?></p>
<?php echo tkb_alt_sosyal(); // phpcs:ignore ?>
<a class="tba-y" href="/iletisim/">Bize yaz<span>Telif, reklam, üyelik</span></a></div>
<div class="tba-l">
<?php echo tkb_alt_sutun(); // phpcs:ignore ?>
</div>
<p class="tba-s"><?php echo esc_html( str_replace( '{yil}', wp_date( 'Y' ), tkb_ayar( 'alt_son' ) ) ); ?></p>
</div></footer>
