<?php
/**
 * Plugin Name: Tek Bilgin Kalkan
 * Description: Site ve forum için zararlı bot ve trafik koruması. Durumu gösterir, yasakları ve koruma düzeyini yönetir.
 * Version: 1.0
 * Author: Tek Bilgin
 */
defined( 'ABSPATH' ) || exit;

function tbk_var() {
	return class_exists( 'TB_Kalkan', false );
}

// Arka arkaya olmayan adres deneyen tarayıcıları yakala.
add_action( 'template_redirect', function () {
	if ( tbk_var() && is_404() && ! is_user_logged_in() ) {
		TB_Kalkan::bulunamadi();
	}
}, 1 );

// Giriş hatası hangi bilginin yanlış olduğunu söylemesin.
add_filter( 'login_errors', function () {
	return 'Kullanıcı adı ya da şifre yanlış.';
} );
// Kullanıcı adları dışarıya listelenmesin.
add_filter( 'rest_endpoints', function ( $u ) {
	if ( ! is_user_logged_in() ) {
		unset( $u['/wp/v2/users'], $u['/wp/v2/users/(?P<id>[\d]+)'] );
	}
	return $u;
} );

// Forumdaki Bot Tracker eklentisi eski kayıtlarını kendisi silmiyor: onun kendi "gün" ayarına göre temizle.
add_action( 'tbk_temizlik', function () {
	try {
		$ayar = ( static function () {
			$config = array();
			include ABSPATH . 'forum/src/config.php';
			return $config['db'];
		} )();
		mysqli_report( MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT );
		$vt  = new mysqli( $ayar['host'], $ayar['username'], $ayar['password'], $ayar['dbname'], (int) ( $ayar['port'] ?? 3306 ) );
		$gun = $vt->query( "SELECT option_value FROM xf_option WHERE option_id = 'xfskins_bt_log_retention_days'" )->fetch_row();
		$gun = (int) ( $gun[0] ?? 0 );
		$bas = microtime( true );
		if ( $gun > 0 ) {
			do {
				$vt->query( 'DELETE FROM xf_xfskins_bot_tracker_log WHERE log_date < ' . ( time() - $gun * 86400 ) . ' ORDER BY log_date LIMIT 5000' );
				$n = $vt->affected_rows;
				usleep( 50000 );
			} while ( $n === 5000 && microtime( true ) - $bas < 20 );
		}
		$vt->query( 'DELETE FROM xf_xfskins_bot_tracker_hit WHERE hit_date < ' . ( time() - 3600 ) );
		if ( is_file( TBK_YOL . '/geo.php' ) ) {
			require_once TBK_YOL . '/geo.php';
			TB_Geo::guncelle(); // Google listeleri günde, ülke verisi ayda bir
		}
		if ( class_exists( 'TB_Olcer', false ) ) {
			$boy = 'SELECT SUM(data_length + index_length) FROM information_schema.tables WHERE table_schema = DATABASE()';
			TB_Olcer::boy( 'forum', array( 'vt' => (int) $vt->query( $boy )->fetch_row()[0] ) );
			TB_Olcer::boy( 'wp', array( 'vt' => (int) $GLOBALS['wpdb']->get_var( $boy ) ) );
			if ( ( TB_Olcer::oku( TB_Olcer::BOY )['wp']['z'] ?? 0 ) < time() - 21000 ) {
				TB_Olcer::tara(); // Klasör taraması günde 4 kez yeter.
			}
		}
		$vt->close();
	} catch ( Throwable $h ) {
		error_log( 'Kalkan temizlik: ' . $h->getMessage() );
	}
	mysqli_report( MYSQLI_REPORT_OFF );
} );
add_action( 'init', function () {
	if ( ! wp_next_scheduled( 'tbk_temizlik' ) ) {
		wp_schedule_event( time() + 300, 'hourly', 'tbk_temizlik' );
	}
} );
register_deactivation_hook( __FILE__, function () {
	wp_clear_scheduled_hook( 'tbk_temizlik' );
} );

add_action( 'admin_menu', function () {
	add_menu_page( 'Kalkan', 'Kalkan', 'manage_options', 'tb-kalkan', 'tbk_panel', 'dashicons-shield', 3 );
} );

/** Ayar yeri forumdur; burada yalnız yol gösterilir. */
function tbk_panel() {
	$a = home_url( '/forum/admin.php?tb-kalkan/' );
	echo '<div class="wrap"><h1>Tek Bilgin Kalkan</h1><p>Kalkan artık forum yönetim panelinden yönetiliyor. Oradaki kurallar blogu, forumu ve Bilgin\'i birlikte korur.</p><p><a class="button button-primary" href="' . esc_url( $a ) . '">Kalkan\'ı forumda aç</a> <a class="button" href="' . esc_url( $a . 'ayar' ) . '">Ayarlar ve kurallar</a></p></div>';
}
