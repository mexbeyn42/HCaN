<?php
defined( 'ABSPATH' ) || exit;
get_header();
global $wp_query;
$yazilar = $wp_query->posts;
?>
<main id="main" class="alven-main tb"><div class="tb-ic">
<?php
if ( is_home() && ! is_paged() ) :
	$kayan  = array_slice( $yazilar, 0, 5 ); // kayan manşet
	$one    = array_slice( $yazilar, 5, 4 );
	$sekme  = array(
		'Yeni'       => array_slice( $yazilar, 9 ),
		'Çok okunan' => tb_yazilar( array( 'meta_key' => '_pars_view_count', 'orderby' => 'meta_value_num' ), 15 ), // phpcs:ignore
		'Beğenilen'  => tb_yazilar( array( 'meta_key' => 'pars_likes', 'orderby' => 'meta_value_num' ), 15 ), // phpcs:ignore
		'Karışık'    => tb_yazilar( array( 'orderby' => 'rand' ), 15 ),
	);
	$forum = function_exists( 'tb_forum_konulari' ) ? tb_forum_konulari() : array();
	?>
	<h1 class="tb-h1"><?php echo esc_html( get_bloginfo( 'name' ) . ' - ' . get_bloginfo( 'description' ) ); ?></h1>
	<?php tb_hikaye(); ?>
	<section class="tbo" aria-label="Öne çıkan yazılar">
		<div class="tbm" role="group" aria-roledescription="kayan manşet" aria-label="Manşet">
			<div class="tbm-r"><?php foreach ( $kayan as $i => $p ) { tb_kart( $p, true, 0 === $i ); } ?></div>
			<?php if ( count( $kayan ) > 1 ) : ?>
			<button type="button" class="tbm-o" data-y="-1" aria-label="Önceki yazı">‹</button><button type="button" class="tbm-o tbm-s" data-y="1" aria-label="Sonraki yazı">›</button>
			<div class="tbm-n"><?php foreach ( $kayan as $i => $p ) : ?><button type="button" aria-label="<?php echo (int) $i + 1; ?>. yazı"<?php echo $i ? '' : ' aria-current="true"'; ?>></button><?php endforeach; ?></div>
			<?php endif; ?>
		</div>
		<?php foreach ( $one as $p ) { tb_kart( $p ); } ?>
	</section>
	<?php tb_reklam(); ?>
	<div class="tb-iki"><div class="tb-ana">
		<section class="tbk tbt">
			<div class="tbt-s" role="tablist" aria-label="Yazılar">
			<?php $i = 0; foreach ( $sekme as $ad => $l ) : ?><button type="button" role="tab" id="tbt-s<?php echo (int) $i; ?>" aria-controls="tbt-p<?php echo (int) $i; ?>" aria-selected="<?php echo $i ? 'false' : 'true'; ?>"<?php echo $i ? ' tabindex="-1"' : ''; ?>><?php echo esc_html( $ad ); ?></button><?php $i++; endforeach; ?>
			<?php if ( $forum ) : ?><button type="button" role="tab" id="tbt-s<?php echo (int) $i; ?>" aria-controls="tbt-p<?php echo (int) $i; ?>" aria-selected="false" tabindex="-1">Forumdan</button><?php endif; ?>
			</div>
			<div class="tbl-u" aria-hidden="true"><span>Yazı</span><span>Tarih</span><span>Okunma</span><span>Beğeni</span></div>
			<?php $i = 0; foreach ( $sekme as $l ) : ?><div role="tabpanel" id="tbt-p<?php echo (int) $i; ?>" aria-labelledby="tbt-s<?php echo (int) $i; ?>"<?php echo $i ? ' hidden' : ''; ?>><?php tb_liste( $l ); ?></div><?php $i++; endforeach; ?>
			<?php if ( $forum ) : ?><div role="tabpanel" id="tbt-p<?php echo (int) $i; ?>" aria-labelledby="tbt-s<?php echo (int) $i; ?>" hidden><ul class="tbl tbl-f"><?php foreach ( $forum as $k ) : ?><li class="tbs"><a class="tbs-a" href="<?php echo esc_url( $k['u'] ); ?>"><span class="tbs-b"><?php echo esc_html( $k['b'] ); ?></span></a></li><?php endforeach; ?></ul></div><?php endif; ?>
			<?php if ( $wp_query->max_num_pages > 1 ) : ?><a class="tb-hep" href="<?php echo esc_url( get_pagenum_link( 2 ) ); ?>">Bütün yazılar (<?php echo esc_html( number_format_i18n( $wp_query->found_posts ) ); ?>) ›</a><?php endif; ?>
		</section>
		<div class="tb-kler">
		<?php
		foreach ( get_categories( array( 'orderby' => 'count', 'order' => 'DESC', 'hide_empty' => true ) ) as $kat ) :
			$l = tb_yazilar( array( 'cat' => $kat->term_id ), 6 );
			if ( ! $l ) { continue; }
			?>
			<details class="tbk" open data-k="<?php echo (int) $kat->term_id; ?>"><summary><span class="tbk-i" style="--r:<?php echo esc_attr( tb_renk( $kat ) ); ?>"><?php echo tb_simge( $kat->slug ); // phpcs:ignore ?></span><h2><?php echo esc_html( $kat->name ); ?></h2><small><?php echo esc_html( number_format_i18n( $kat->count ) ); ?> yazı</small></summary>
			<?php tb_liste( $l, false ); ?>
			<a class="tb-hep" href="<?php echo esc_url( get_category_link( $kat ) ); ?>"><?php echo esc_html( $kat->name ); ?>: hepsi ›</a></details>
		<?php endforeach; ?>
		</div>
	</div>
	<?php tb_yan(); ?>
	</div>
	<?php tb_reklam(); ?>
<?php else : ?>
	<nav class="tb-iz" aria-label="Konum"><a href="<?php echo esc_url( home_url( '/' ) ); ?>">Ana sayfa</a> › <span><?php
	$baslik = is_search() ? 'Arama: ' . get_search_query( false ) : ( is_home() ? 'Bütün yazılar' : wp_strip_all_tags( is_category() || is_tag() ? single_term_title( '', false ) : ( is_author() ? get_the_author_meta( 'display_name', (int) get_query_var( 'author' ) ) : get_the_archive_title() ) ) );
	echo esc_html( $baslik );
	?></span></nav>
	<div class="tb-iki"><div class="tb-ana">
		<section class="tbk">
			<header class="tbk-b"><h1><?php echo esc_html( $baslik ); ?></h1><small><?php echo esc_html( number_format_i18n( $wp_query->found_posts ) ); ?> yazı<?php echo is_paged() ? ' · ' . (int) get_query_var( 'paged' ) . '. sayfa' : ''; ?></small></header>
			<?php if ( is_search() ) : ?><form class="tb-ara" role="search" action="<?php echo esc_url( home_url( '/' ) ); ?>"><input type="search" name="s" value="<?php echo esc_attr( get_search_query( false ) ); ?>" aria-label="Blogda ara" placeholder="Blogda ara"><button>Ara</button></form><?php endif; ?>
			<?php if ( ! is_paged() && ! is_search() && term_description() ) : ?><div class="tb-ack"><?php echo wp_kses_post( term_description() ); ?></div><?php endif; ?>
			<?php if ( $yazilar ) : ?>
				<div class="tbl-u" aria-hidden="true"><span>Yazı</span><span>Tarih</span><span>Okunma</span><span>Beğeni</span></div>
				<?php
				// Uzun listede 10. yazıdan sonra bir reklam, sayfa sonunda bir çoklu reklam.
				$uzun = count( $yazilar ) > 12;
				tb_liste( $uzun ? array_slice( $yazilar, 0, 10 ) : $yazilar, ! is_category() );
				if ( $uzun ) {
					tb_reklam();
					tb_liste( array_slice( $yazilar, 10 ), ! is_category() );
				}
				?>
			<?php else : ?><p class="tb-bos">Yazı bulunamadı. Başka bir kelimeyle ara ya da <a href="<?php echo esc_url( home_url( '/forum/search/' ) ); ?>">forumda ara</a>.</p><?php endif; ?>
		</section>
		<?php tb_sayfalar(); ?>
		<?php tb_reklam(); ?>
	</div>
	<?php tb_yan(); ?>
	</div>
<?php endif; ?>
</div></main>
<?php
get_footer();
