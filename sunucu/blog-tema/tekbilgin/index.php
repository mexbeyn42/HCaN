<?php
/** Ana sayfa ve bütün yazı listeleri (bölüm, etiket, tarih, arama). */
defined( 'ABSPATH' ) || exit;
get_header();
global $wp_query;
$yazilar = $wp_query->posts;
tkb_resim_hazirla( $yazilar );
// phpcs:disable WordPress.Security.EscapeOutput
if ( is_home() && ! is_paged() ) :
	$man   = (int) tkb_ayar( 'manset' );
	$say   = (int) tkb_ayar( 'sekme_adet' );
	$kayan = array_slice( $yazilar, 0, $man );
	$bel   = fn( $ad, $is ) => tkb_bellek( 'ana-' . $ad . ':' . tkb_surum(), 1800, fn() => tkb_liste( $is() ) );
	$sekme = array(
		'Yeni'       => tkb_liste( array_slice( $yazilar, 0, $say ) ),
		'Çok okunan' => $bel( 'okunan', fn() => tkb_okunan( $say ) ),
		'Beğenilen'  => $bel( 'begeni', fn() => tkb_yazilar( array( 'meta_key' => 'tkb_begeni', 'orderby' => 'meta_value_num' ), $say ) ), // phpcs:ignore
		'Karışık'    => $bel( 'karisik', fn() => tkb_yazilar( array( 'orderby' => 'rand' ), $say ) ),
	);
	$sekme = array_filter( $sekme, fn( $ad ) => tkb_ayar( 'sekme_' . $ad ), ARRAY_FILTER_USE_KEY );
	$forum = tkb_ayar( 'sekme_Forumdan' ) ? tkb_forum_konulari() : array();
	if ( $forum ) { $sekme['Forumdan'] = tkb_forum_liste( $forum ); }
	$simge = array( 'Yeni' => array( 'yeni', '#1d6aa8' ), 'Çok okunan' => array( 'goz', '#b45309' ), 'Beğenilen' => array( 'kalp', '#b91c1c' ), 'Karışık' => array( 'karisik', '#7c3aed' ), 'Forumdan' => array( 'forum', '#15803d' ) );
	?>
<h1 class="tb-gizli">Tek Bilgin - Android ve Teknoloji Platformu</h1>
<?php if ( tkb_ayar( 'hik' ) ) : ?><div class="tb-hik" role="group" aria-label="Son yazılar"><?php foreach ( array_slice( $yazilar, $man, 14 ) as $p ) : $r = get_post_thumbnail_id( $p ); if ( ! $r ) { continue; } ?><a href="<?php echo esc_url( get_permalink( $p ) ); ?>"><img src="<?php echo esc_url( tkb_kucuk( $r ) ); ?>" alt="<?php echo esc_attr( tkb_baslik( $p ) . ' görseli' ); ?>" width="66" height="66" loading="lazy" decoding="async"><span><?php echo esc_html( tkb_baslik( $p ) ); ?></span></a><?php endforeach; ?></div><?php endif; ?>

<section class="tbo" aria-label="Öne çıkan yazılar">
<div class="tbm" role="group" aria-roledescription="kayan manşet" aria-label="Manşet">
<div class="tbm-r"><?php foreach ( $kayan as $i => $p ) { echo tkb_kart( $p, true, 0 === $i ); } ?></div>
<?php if ( count( $kayan ) > 1 ) : ?>
<button type="button" class="tbm-o" data-y="-1" aria-label="Önceki yazı">‹</button><button type="button" class="tbm-o tbm-s" data-y="1" aria-label="Sonraki yazı">›</button>
<div class="tbm-n"><?php foreach ( $kayan as $i => $p ) : ?><button type="button" aria-label="<?php echo (int) $i + 1; ?>. yazı"<?php echo $i ? '' : ' aria-current="true"'; ?>></button><?php endforeach; ?></div>
<?php endif; ?>
</div>
<?php foreach ( array_slice( $yazilar, $man, 4 ) as $p ) { echo tkb_kart( $p ); } ?>
</section>
<?php echo tkb_tanit(); ?>
<div class="tb-iki"><div class="tb-ana">
<?php if ( $sekme ) : ?><section class="tbk tbt" aria-label="Yazılar">
<div class="tbt-s" role="tablist" aria-label="Yazılar"><?php $i = 0; foreach ( $sekme as $ad => $l ) : ?><button type="button" role="tab" id="tbt-s<?php echo (int) $i; ?>" aria-controls="tbt-p<?php echo (int) $i; ?>" aria-selected="<?php echo $i ? 'false' : 'true'; ?>"<?php echo $i ? ' tabindex="-1"' : ''; ?>><i class="tbi" style="--r:<?php echo $simge[ $ad ][1]; ?>"><?php echo tkb_simge( $simge[ $ad ][0] ); ?></i><?php echo esc_html( $ad ); ?></button><?php $i++; endforeach; ?></div>
<div class="tbl-u" aria-hidden="true"><span>Yazı</span><span>Tarih</span><span>Okunma</span><span>Beğeni</span></div>
<?php $i = 0; foreach ( $sekme as $l ) : ?><div role="tabpanel" id="tbt-p<?php echo (int) $i; ?>" aria-labelledby="tbt-s<?php echo (int) $i; ?>"<?php echo $i ? ' hidden' : ''; ?>><?php echo $l; ?></div><?php $i++; endforeach; ?>
<?php if ( $wp_query->max_num_pages > 1 ) { echo tkb_hep( get_pagenum_link( 2 ), 'Bütün yazılar', $wp_query->found_posts ); } ?>
</section><?php endif; ?>

<div class="tb-kler"><?php
	if ( tkb_ayar( 'kategori' ) ) :
	$bolum = tkb_bellek( 'ana-bolum:' . tkb_surum(), 1800, function () {
	$h = '';
	foreach ( get_categories( array( 'orderby' => 'count', 'order' => 'DESC', 'hide_empty' => true ) ) as $kat ) {
		$l = tkb_yazilar( array( 'cat' => $kat->term_id ), (int) tkb_ayar( 'kategori_adet' ) );
		if ( ! $l ) { continue; }
		$h .= '<details class="tbk" open data-k="' . (int) $kat->term_id . '"><summary><span class="tbi" style="--r:' . tkb_renk( $kat ) . '">' . tkb_simge( 'k-' . $kat->slug, 'k-genel' ) . '</span><h2>' . esc_html( $kat->name ) . '</h2><small>' . number_format_i18n( $kat->count ) . ' yazı</small></summary>' . tkb_liste( $l, false, 'kisa' ) . tkb_hep( get_category_link( $kat ), $kat->name, $kat->count, tkb_renk( $kat ) ) . '</details>';
	}
	return $h;
	} );
	// İkinci bölüm kutusundan sonra liste görünümlü reklam (bellekteki metne girmez: üyeye göre değişir)
	$kutu = explode( '</details>', $bolum, 3 );
	echo 3 === count( $kutu ) && '' !== trim( $kutu[2] ) ? $kutu[0] . '</details>' . $kutu[1] . '</details>' . tkb_reklam( 'feed', 'ana' ) . $kutu[2] : $bolum;
	endif;
	?></div>
<?php echo tkb_reklam( 'esnek', 'ana' ); ?>
</div>
<?php tkb_yan(); ?>
</div>
<?php
else :
	$baslik = is_search() ? 'Arama: ' . get_search_query( false ) : ( is_home() ? 'Bütün yazılar' : wp_strip_all_tags( is_category() || is_tag() ? single_term_title( '', false ) : ( is_author() ? get_the_author_meta( 'display_name', (int) get_query_var( 'author' ) ) : get_the_archive_title() ) ) );
	echo tkb_iz( $baslik );
	?>
<div class="tb-iki"><div class="tb-ana">
<section class="tbk">
<header class="tbk-b"><h1><?php echo esc_html( $baslik ); ?></h1><small><?php echo esc_html( number_format_i18n( $wp_query->found_posts ) ); ?> yazı<?php echo is_paged() ? ' · ' . (int) get_query_var( 'paged' ) . '. sayfa' : ''; ?></small></header>
<?php if ( is_search() ) : ?><form class="tb-ara" role="search" action="<?php echo esc_url( home_url( '/' ) ); ?>"><input type="search" name="s" value="<?php echo esc_attr( get_search_query( false ) ); ?>" aria-label="Blogda ara" placeholder="Blogda ara"><button>Ara</button></form><?php endif; ?>
<?php if ( ! is_paged() && ! is_search() && term_description() ) : ?><div class="tb-ack"><?php echo wp_kses_post( term_description() ); ?></div><?php endif; ?>
<?php if ( $yazilar ) : ?>
<div class="tbl-u" aria-hidden="true"><span>Yazı</span><span>Tarih</span><span>Okunma</span><span>Beğeni</span></div>
<?php
	$feed = count( $yazilar ) > 9 ? tkb_reklam( 'feed', 'liste' ) : '';
	echo tkb_liste( $feed ? array_slice( $yazilar, 0, 6 ) : $yazilar, ! is_category() );
	if ( $feed ) { echo $feed, tkb_liste( array_slice( $yazilar, 6 ), ! is_category() ); }
	?>
<?php else : ?><p class="tb-bos">Yazı bulunamadı. Başka bir kelimeyle ara ya da <a href="<?php echo esc_url( home_url( '/forum/search/' ) ); ?>">forumda ara</a>.</p><?php endif; ?>
</section>
<?php echo tkb_sayfalar(), $yazilar ? tkb_reklam( 'coklu', 'liste' ) : ''; ?>
</div>
<?php tkb_yan(); ?>
</div>
<?php
endif;
get_footer();
