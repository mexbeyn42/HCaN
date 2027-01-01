<?php
/** İletişim sayfası (form: inc/iletisim.php). */
defined( 'ABSPATH' ) || exit;
get_header();
the_post();
$d = array( 'tamam' => 'İletin alındı. En kısa sürede yanıt vereceğiz.', 'eksik' => 'Adını, geçerli bir e-posta adresini ve iletini yazman gerekiyor.', 'cok' => 'Kısa sürede çok ileti gönderildi. Bir saat sonra yeniden dene.' )[ sanitize_key( $_GET['durum'] ?? '' ) ] ?? ''; // phpcs:ignore
echo tkb_iz( 'İletişim' ); // phpcs:ignore
?>
<section class="ty tb-dar"><header class="ty-b ty-bs"><h1>İletişim</h1></header><div class="tbk"><div class="ty-m" id="form">
<?php if ( $d ) : ?><p class="tk-kutu tk-<?php echo 'tamam' === ( $_GET['durum'] ?? '' ) ? 'tamam' : 'uyari'; // phpcs:ignore ?>" role="status"><?php echo esc_html( $d ); ?></p><?php endif; ?>
<p>Telif, reklam, üyelik ya da öneri için bize yaz. Teknik sorular için <a href="/forum/">forumda konu açman</a> daha hızlı yanıt almanı sağlar.</p>
<?php the_content(); ?>
<form class="tb-form" method="post" action="<?php echo esc_url( get_permalink() ); ?>">
<label>Adın<input name="tb_ad" autocomplete="name" maxlength="80" required></label>
<label>E-posta adresin<input type="email" name="tb_eposta" autocomplete="email" maxlength="120" required></label>
<label>Konu<input name="tb_konu" maxlength="120"></label>
<label>İletin<textarea name="tb_ileti" rows="7" minlength="10" maxlength="5000" required></textarea></label>
<label class="tb-gizli" aria-hidden="true">Boş bırak<input name="tb_site" tabindex="-1" autocomplete="off"></label><input type="hidden" name="tb_sure" value="0">
<p class="tb-not">Göndererek <a href="/gizlilik-politikasi/">gizlilik politikasını</a> kabul edersin.</p>
<button class="tb-dug1">Gönder</button>
</form></div></div></section>
<?php
get_footer();
