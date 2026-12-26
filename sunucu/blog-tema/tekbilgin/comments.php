<?php
/** Yorumlar. */
defined( 'ABSPATH' ) || exit;
if ( post_password_required() ) { return; }
?>
<section class="tbk ty-yor" id="comments"><div class="tbk-b"><h2><?php echo get_comments_number() ? esc_html( number_format_i18n( get_comments_number() ) . ' yorum' ) : 'Yorumlar'; ?></h2></div>
<?php if ( have_comments() ) : ?><ol class="ty-yl"><?php wp_list_comments( array( 'style' => 'ol', 'avatar_size' => 0, 'short_ping' => true ) ); ?></ol><?php the_comments_pagination(); endif; ?>
<details class="ty-yf"<?php echo have_comments() ? ' open' : ''; ?>><summary>Yorum yaz</summary><?php comment_form( array( 'title_reply' => '', 'label_submit' => 'Gönder', 'class_form' => 'tb-form', 'class_submit' => 'tb-dug1', 'comment_notes_before' => '<p class="tb-not">E-posta adresin yayınlanmaz. Yorumun onaydan sonra görünür.</p>', 'logged_in_as' => '' ) ); ?></details>
</section>
