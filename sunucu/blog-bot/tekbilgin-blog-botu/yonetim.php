<?php
/** Araçlar > Blog Botu */
defined( 'ABSPATH' ) || exit;

add_action( 'admin_menu', fn() => add_management_page( 'Blog Botu', 'Blog Botu', 'manage_options', 'tkbb', 'tkbb_sayfa' ) );
add_action( 'admin_post_tkbb', function () {
	if ( ! current_user_can( 'manage_options' ) ) { wp_die( 'Yetkiniz yok.' ); }
	check_admin_referer( 'tkbb' );
	$i = wp_unslash( $_POST );
	if ( isset( $i['simdi'] ) ) {
		$s = tkbb_yaz();
		$d = ( $s[0] ? 'Yazıldı: ' : 'Yazılmadı: ' ) . $s[1];
	} else {
		$a             = (array) get_option( 'tkbb_ayar', array() );
		$a['acik']     = empty( $i['acik'] ) ? 0 : 1;
		$a['gunluk']   = min( TKBB_EN_COK, max( 1, (int) ( $i['gunluk'] ?? 5 ) ) );
		$a['bekle']    = min( 24, max( 1, (int) ( $i['bekle'] ?? TKBB_BEKLE ) ) );
		$a['kip']      = 'draft' === ( $i['kip'] ?? '' ) ? 'draft' : 'publish';
		$a['model']    = sanitize_text_field( $i['model'] ?? '' );
		$yeni          = trim( sanitize_text_field( $i['anahtar'] ?? '' ) );
		if ( $yeni ) { $a['anahtar'] = $yeni; }
		update_option( 'tkbb_ayar', $a, false );
		$d = 'Kaydedildi.';
	}
	set_transient( 'tkbb_durum', $d, 60 );
	wp_safe_redirect( admin_url( 'tools.php?page=tkbb' ) );
	exit;
} );
function tkbb_sayfa() {
	$a = (array) get_option( 'tkbb_ayar', array() ) + array( 'acik' => 0, 'gunluk' => 5, 'bekle' => TKBB_BEKLE, 'kip' => 'publish', 'model' => '', 'anahtar' => '' );
	$d = get_transient( 'tkbb_durum' );
	delete_transient( 'tkbb_durum' );
	$s = wp_next_scheduled( 'tkbb_saat' );
	?>
<div class="wrap"><h1>Blog Botu</h1>
	<?php if ( $d ) { echo '<div class="notice notice-info"><p>' . esc_html( $d ) . '</p></div>'; } ?>
<p>Bugün <strong><?php echo (int) tkbb_bugun(); ?></strong> yazı yazıldı. <?php echo $s ? 'Sıradaki kontrol: ' . esc_html( wp_date( 'H:i', $s ) ) . '.' : ''; ?></p>
<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>"><input type="hidden" name="action" value="tkbb"><?php wp_nonce_field( 'tkbb' ); ?>
<table class="form-table">
<tr><th>Bot</th><td><label><input type="checkbox" name="acik" value="1" <?php checked( $a['acik'] ); ?>> Açık</label></td></tr>
<tr><th><label for="g">Günlük yazı</label></th><td><input id="g" type="number" name="gunluk" min="1" max="<?php echo (int) TKBB_EN_COK; ?>" value="<?php echo (int) $a['gunluk']; ?>"> en çok <?php echo (int) TKBB_EN_COK; ?></td></tr>
<tr><th><label for="b">Forumla ara</label></th><td><input id="b" type="number" name="bekle" min="1" max="24" value="<?php echo (int) $a['bekle']; ?>"> saat. Yeni konu, forumda açıldıktan en az bu kadar sonra bloga yazılır.</td></tr>
<tr><th>Yazı hazır olunca</th><td><label><input type="radio" name="kip" value="publish" <?php checked( $a['kip'], 'publish' ); ?>> Yayınla</label>&nbsp; <label><input type="radio" name="kip" value="draft" <?php checked( $a['kip'], 'draft' ); ?>> Taslak bırak</label></td></tr>
<tr><th><label for="k">Gemini anahtarı</label></th><td><input id="k" type="password" name="anahtar" class="regular-text" autocomplete="new-password" placeholder="<?php echo $a['anahtar'] ? 'Kayıtlı; değiştirmek için yaz' : 'Anahtarı yaz'; ?>"></td></tr>
<tr><th><label for="m">Modeller</label></th><td><input id="m" name="model" class="large-text" value="<?php echo esc_attr( $a['model'] ); ?>"></td></tr>
</table>
<p><button class="button button-primary">Kaydet</button> <button class="button" name="simdi" value="1">Şimdi bir yazı yaz</button></p></form>
<h2>Son işlemler</h2><table class="widefat striped"><tbody>
	<?php
	foreach ( (array) get_option( 'tkbb_gunluk', array() ) as $g ) {
		echo '<tr><td style="white-space:nowrap">' . esc_html( wp_date( 'j M H:i', $g['z'] ) ) . '</td><td>' . ( $g['o'] ? 'Yazıldı' : 'Atlandı' ) . '</td><td>' . ( $g['p'] ? '<a href="' . esc_url( (string) get_edit_post_link( $g['p'] ) ) . '">' . esc_html( $g['y'] ) . '</a>' : esc_html( $g['y'] ) ) . '</td></tr>';
	}
	?>
</tbody></table></div>
	<?php
}
