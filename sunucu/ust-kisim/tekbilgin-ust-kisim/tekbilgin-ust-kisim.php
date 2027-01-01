<?php
/**
 * Plugin Name: Tek Bilgin Üst Kısım
 * Description: Site başlığını renkli simgeli yeni görünüme çevirir (forumla aynı). Eski görünüme dönmek için eklentiyi kapatman yeter; tema dosyaları değişmez.
 * Version: 1.1
 * Requires PHP: 7.4
 */
defined( 'ABSPATH' ) || exit;

// Kişiselleştirme: seçimler sayfa çizilmeden önce uygulanır; panel forumla ortaktır (/forum/js/tekbilgin/kisisel.js).
add_action( 'wp_head', function () {
	echo '<script>' . file_get_contents( __DIR__ . '/on.js' ) . "</script>\n"; // phpcs:ignore
}, 0 );
add_action( 'wp_head', function () {
	echo '<style id="tekbilgin-ust-kisim">' . file_get_contents( __DIR__ . '/ust-kisim.css' ) . "</style>
"; // phpcs:ignore
}, 99 );

// Duyuru şeridi: forumda açılan son konular (misafirin görebildiği bölümlerden; gündem haberleri hariç).
const TB_DUYURU_HARIC = array( 89, 90, 91 ); // Türkiye Gündemi, Dünya Gündemi, Teknoloji Gündemi
const TB_DUYURU_SAYI  = 10;

function tb_forum_konulari() {
	$liste = get_transient( 'tb_forum_konulari' );
	if ( is_array( $liste ) ) {
		return $liste;
	}
	$liste = array();
	try {
		$ayar = ( static function () {
			$config = array();
			$dosya  = ABSPATH . 'forum/src/config.php';
			if ( is_readable( $dosya ) ) {
				include $dosya;
			}
			return $config['db'] ?? array();
		} )();
		if ( $ayar ) {
			mysqli_report( MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT );
			$vt = mysqli_init();
			$vt->options( MYSQLI_OPT_CONNECT_TIMEOUT, 2 );
			$vt->real_connect( $ayar['host'] ?? 'localhost', $ayar['username'], $ayar['password'], $ayar['dbname'], (int) ( $ayar['port'] ?? 3306 ) );
			$vt->set_charset( 'utf8mb4' );
			$acik = array();
			// 1 numaralı izin kümesi misafirindir.
			foreach ( $vt->query( "SELECT content_id, cache_value FROM xf_permission_cache_content WHERE permission_combination_id = 1 AND content_type = 'node'" ) as $s ) {
				$izin = json_decode( $s['cache_value'], true );
				if ( ! empty( $izin['view'] ) && ! empty( $izin['viewOthers'] ) ) {
					$acik[] = (int) $s['content_id'];
				}
			}
			$acik = array_diff( $acik, TB_DUYURU_HARIC );
			if ( $acik ) {
				$sorgu = "SELECT thread_id, title FROM xf_thread WHERE discussion_state = 'visible' AND discussion_type <> 'redirect' AND post_date <= " . time() . ' AND node_id IN (' . implode( ',', $acik ) . ') ORDER BY post_date DESC LIMIT ' . TB_DUYURU_SAYI;
				foreach ( $vt->query( $sorgu ) as $s ) {
					$ad      = sanitize_title( $s['title'] );
					$ad      = strpos( $ad, '%' ) === false && '' !== $ad ? $ad . '.' : '';
					$liste[] = array( 'b' => $s['title'], 'u' => home_url( '/forum/konu/' . $ad . (int) $s['thread_id'] . '/' ) );
				}
			}
			$vt->close();
		}
	} catch ( Throwable $h ) {
		$liste = array();
	}
	mysqli_report( MYSQLI_REPORT_OFF );
	if ( $liste ) {
		update_option( 'tb_forum_konulari_son', $liste, false );
	} else {
		$liste = (array) get_option( 'tb_forum_konulari_son', array() ); // Foruma ulaşılamazsa son bilinen liste.
	}
	set_transient( 'tb_forum_konulari', $liste, 5 * MINUTE_IN_SECONDS );
	return $liste;
}

add_action( 'template_redirect', function () {
	if ( is_feed() || is_embed() ) {
		return;
	}
	ob_start( function ( $html ) {
		if ( strpos( $html, 'alven-ticker-wrapper">' ) === false ) {
			return $html;
		}
		$ic = '';
		foreach ( tb_forum_konulari() as $i => $k ) {
			$ic .= '<a href="' . esc_url( $k['u'] ) . '"' . ( $i ? '' : ' class="active"' ) . '>' . esc_html( $k['b'] ) . '</a>';
		}
		if ( '' === $ic ) {
			return $html;
		}
		$yeni = preg_replace_callback( '#(<div class="alven-ticker-wrapper">).*?(</div>)#s', function ( $m ) use ( $ic ) {
			return $m[1] . $ic . $m[2];
		}, $html, 1 );
		return null === $yeni ? $html : $yeni;
	} );
}, 0 );

// Sayfa önbellekte beklese de şerit en çok 5 dakikada bir tazelenir.
add_action( 'rest_api_init', function () {
	register_rest_route( 'tekbilgin/v1', '/son-konular', array(
		'methods'             => 'GET',
		'permission_callback' => '__return_true',
		'callback'            => function () {
			do_action( 'litespeed_control_force_cacheable', 'son konular' );
			do_action( 'litespeed_control_set_ttl', 300 );
			$y = new WP_REST_Response( tb_forum_konulari() );
			$y->header( 'Cache-Control', 'public, max-age=300' );
			return $y;
		},
	) );
} );

// Sitede WordPress'in siyah yönetici çubuğu görünmez (Admin ve Mod üst kutuda); yönetim panelinde durur.
add_filter( 'show_admin_bar', '__return_false', 9999 );

// Tema, görünüm düğmesini çizmeden hemen önce bu kancayı çalıştırır; ek düğmeler oraya eklenir.
add_action( 'get_template_part_softinays/header/pars-theme-mode-selector', function () {
	static $bir = false;
	if ( $bir || is_admin() ) { return; }
	$bir = true;
	$d = function ( $adres, $sinif, $ad, $ic = '', $ek = '' ) {
		printf( '<a href="%s" class="tb-d %s" title="%3$s" aria-label="%3$s"%4$s>%5$s</a>', esc_url( $adres ), esc_attr( $sinif ), esc_attr( $ad ), $ek, $ic ); // phpcs:ignore
	};
	$d( home_url( '/iletisim/' ), 'tb-zarf', 'İletişim' );
	$d( home_url( '/forum/neler-yeni/mesajlar/' ), 'tb-belge', 'Forumdaki yeni mesajlar', '', ' rel="nofollow"' );
	echo '<button type="button" class="tb-d tb-kis" data-kis aria-expanded="false" title="Kişiselleştirme" aria-label="Kişiselleştirme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.2-.8-1.5-.8-2.5 0-.9.7-1.5 1.8-1.5h2a4 4 0 0 0 4-4C21 6.5 17 3 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7.2" cy="12" r="1.7" fill="#e5484d"/><circle cx="9.3" cy="7.9" r="1.7" fill="#f5a524"/><circle cx="14" cy="7.3" r="1.7" fill="#30a46c"/><circle cx="17.3" cy="10.8" r="1.7" fill="#3b82f6"/></svg></button>';
	if ( ! is_user_logged_in() ) { $d( home_url( '/forum/login/' ), 'tb-giris', 'Foruma giriş yap' ); return; }
	$yonetici = current_user_can( 'manage_options' );
	if ( current_user_can( 'moderate_comments' ) ) {
		$say = (int) wp_count_comments()->moderated;
		$d( admin_url( 'edit-comments.php?comment_status=moderated' ), 'tb-mod', 'Yorum onayı', '<span class="tb-ad">Mod</span>' . ( $say ? '<i class="tb-rz">' . min( 99, $say ) . '</i>' : '' ) );
	}
	if ( $yonetici ) { $d( admin_url(), 'tb-kalkan', 'Yönetim paneli', '<span class="tb-ad">Admin</span>' ); }
	$uye   = wp_get_current_user();
	$resim = get_avatar( $uye->ID, 84, '', '' );
	// Avatarlar kapalıysa yöneticide site simgesi, diğer üyelerde baş harf görünür.
	if ( ! $resim && $yonetici && get_site_icon_url( 96 ) ) { $resim = '<img src="' . esc_url( get_site_icon_url( 96 ) ) . '" alt="" width="34" height="34">'; }
	$d( get_edit_profile_url(), 'tb-uye' . ( $yonetici ? ' tb-tac' : '' ), $uye->display_name, $resim ? $resim : '<b>' . esc_html( mb_strtoupper( mb_substr( $uye->display_name, 0, 1 ) ) ) . '</b>' );
} );

// Ay / güneş düğmesi: tek dokunuşla gece ve gündüz arasında geçer (temanın kendi seçeneğini çalıştırır).
add_action( 'wp_footer', function () {
	echo '<script>document.addEventListener("click",function(e){var d=e.target.closest&&e.target.closest(".alven-header .alven-theme-mode-btn");if(!d)return;var o=document.querySelector(\'.alven-theme-mode-dropdown [data-theme-value="\'+(document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark")+\'"]\');if(!o)return;e.preventDefault();e.stopImmediatePropagation();o.click()},true);var y=document.querySelector(".alven-mobile-menu-footer a[href=\'#\']");if(y)y.href="/iletisim/";document.querySelectorAll(".alven-mobile-menu .nav-link[href]").forEach(function(a){if(a.origin===location.origin&&a.pathname===location.pathname&&a.getAttribute("href")!=="#")a.setAttribute("aria-current","page")});var t=document.querySelectorAll(".alven-ticker-wrapper a");if(t.length)fetch("/wp-json/tekbilgin/v1/son-konular").then(function(r){return r.json()}).then(function(l){l.forEach(function(k,i){if(t[i]&&t[i].href!==k.u){t[i].href=k.u;t[i].textContent=k.b}})}).catch(function(){});</script>' . "\n"; // phpcs:ignore
}, 99 );
