<?php
/**
 * Tek Bilgin Kalkan'ın WordPress bağlantısı. Eklenti değildir: wp-config.php, kalkan.php'nin hemen ardından çağırır.
 * WordPress o anda daha açılmadığı için kancalar $wp_filter dizisine yazılır; WordPress açılırken bunları kendisi devralır.
 */
$tbk_kanca = static function ( $ad, $is, $sira = 10 ) {
	$GLOBALS['wp_filter'][ $ad ][ $sira ][] = array( 'function' => $is, 'accepted_args' => 1 );
};

// Arka arkaya olmayan adres deneyen tarayıcıları yakala.
$tbk_kanca( 'template_redirect', function () {
	if ( class_exists( 'TB_Kalkan', false ) && is_404() && ! is_user_logged_in() ) {
		TB_Kalkan::bulunamadi();
	}
}, 1 );

// Giriş hatası hangi bilginin yanlış olduğunu söylemesin.
$tbk_kanca( 'login_errors', function () {
	return 'Kullanıcı adı ya da şifre yanlış.';
} );
// Kullanıcı adları dışarıya listelenmesin.
$tbk_kanca( 'rest_endpoints', function ( $u ) {
	if ( ! is_user_logged_in() ) {
		unset( $u['/wp/v2/users'], $u['/wp/v2/users/(?P<id>[\d]+)'] );
	}
	return $u;
} );

// Forumdaki Bot Tracker eklentisi eski kayıtlarını kendisi silmiyor: onun kendi "gün" ayarına göre temizle.
$tbk_kanca( 'tbk_temizlik', function () {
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
$tbk_kanca( 'init', function () {
	if ( ! wp_next_scheduled( 'tbk_temizlik' ) ) {
		wp_schedule_event( time() + 300, 'hourly', 'tbk_temizlik' );
	}
} );
unset( $tbk_kanca );
