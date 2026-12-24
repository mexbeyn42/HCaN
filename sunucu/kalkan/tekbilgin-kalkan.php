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

function tbk_islem() {
	if ( empty( $_POST['tbk'] ) || ! current_user_can( 'manage_options' ) || ! check_admin_referer( 'tbk' ) ) {
		return '';
	}
	$is  = sanitize_key( $_POST['tbk'] );
	$f   = TBK_YOL . '/ayar.json';
	$a   = json_decode( (string) @file_get_contents( $f ), true );
	$a   = is_array( $a ) ? $a : array();
	$yaz = static function ( $a ) use ( $f ) {
		file_put_contents( $f, wp_json_encode( $a ), LOCK_EX );
		apcu_delete( 'tbk:ayar' );
	};
	if ( 'mod' === $is && in_array( $_POST['deger'] ?? '', array( 'kapali', 'normal', 'siki' ), true ) ) {
		$a['mod'] = $_POST['deger'];
		$yaz( $a );
		return 'Koruma düzeyi değişti.';
	}
	$ip = trim( sanitize_text_field( wp_unslash( $_POST['ip'] ?? '' ) ) );
	if ( ! preg_match( '~^([0-9a-f.:]+)(/\d{1,3})?$~i', $ip, $m ) || ! filter_var( $m[1], FILTER_VALIDATE_IP ) ) {
		return 'Geçerli bir IP adresi yaz.';
	}
	if ( 'kaldir' === $is ) {
		TB_Kalkan::yasak_kaldir( $ip );
		return $ip . ' yasağı kaldırıldı.';
	}
	if ( 'izin' === $is ) {
		$a['izinli'] = array_values( array_unique( array_merge( $a['izinli'] ?? array(), array( $ip ) ) ) );
		$yaz( $a );
		TB_Kalkan::yasak_kaldir( TB_Kalkan::kimlik( $m[1] ) );
		return $ip . ' artık hiç durdurulmayacak.';
	}
	if ( 'izinsil' === $is ) {
		$a['izinli'] = array_values( array_diff( $a['izinli'] ?? array(), array( $ip ) ) );
		$yaz( $a );
		return $ip . ' izinlilerden çıkarıldı.';
	}
	if ( 'yasakla' === $is ) {
		$kim = isset( $m[2] ) ? TB_Kalkan::ag( $m[1] ) : TB_Kalkan::kimlik( $m[1] );
		$ben = (string) $_SERVER['REMOTE_ADDR'];
		if ( in_array( $kim, array( TB_Kalkan::kimlik( $ben ), TB_Kalkan::ag( $ben ) ), true ) ) {
			return 'Bu senin kendi adresin; yasaklamadım.';
		}
		TB_Kalkan::yasakla( $kim, 'elle yasak', 30 * 86400 );
		return $kim . ' 30 gün yasaklandı.';
	}
	return '';
}

function tbk_dugme( $is, $yazi, $gizli = array(), $sinif = 'button' ) {
	$h = '<form method="post" style="display:inline">' . wp_nonce_field( 'tbk', '_wpnonce', true, false ) . '<input type="hidden" name="tbk" value="' . esc_attr( $is ) . '">';
	foreach ( $gizli as $k => $v ) {
		$h .= '<input type="hidden" name="' . esc_attr( $k ) . '" value="' . esc_attr( $v ) . '">';
	}
	return $h . '<button class="' . esc_attr( $sinif ) . '">' . esc_html( $yazi ) . '</button></form> ';
}

function tbk_panel() {
	echo '<div class="wrap"><h1>Tek Bilgin Kalkan</h1>';
	if ( ! tbk_var() ) {
		echo '<div class="notice notice-error"><p>Kalkan çalışmıyor: wp-config.php içindeki satır eksik.</p></div></div>';
		return;
	}
	$mesaj = tbk_islem();
	if ( $mesaj ) {
		echo '<div class="notice notice-success"><p>' . esc_html( $mesaj ) . '</p></div>';
	}
	apcu_delete( 'tbk:dok' );
	TB_Kalkan::dok();
	$a   = TB_Kalkan::ayar();
	$ham = json_decode( (string) @file_get_contents( TBK_YOL . '/ayar.json' ), true );
	$mod = $ham['mod'] ?? 'normal';
	$d   = json_decode( (string) @file_get_contents( TBK_YOL . '/durum.json' ), true );
	$d   = is_array( $d ) ? $d : array();
	$gun = $ned = $saat = array();
	foreach ( $d as $s => $v ) {
		$z = gmmktime( (int) substr( $s, 8, 2 ), 0, 0, (int) substr( $s, 4, 2 ), (int) substr( $s, 6, 2 ), (int) substr( $s, 0, 4 ) );
		if ( $z < time() - 86400 ) {
			continue;
		}
		foreach ( $v['i'] ?? array() as $k => $n ) {
			$gun[ $k ] = ( $gun[ $k ] ?? 0 ) + $n;
		}
		foreach ( $v['n'] ?? array() as $k => $n ) {
			$ned[ $k ] = ( $ned[ $k ] ?? 0 ) + $n;
		}
		$saat[ wp_date( 'H:00', $z ) ] = array( $v['i']['toplam'] ?? 0, ( $v['i']['engel'] ?? 0 ) + ( $v['i']['dogrulama'] ?? 0 ) );
	}
	$yas = TB_Kalkan::yasaklar();
	$sal = apcu_exists( 'tbk:saldiri' );
	$ks  = is_file( TBK_YOL . '/KAPAT' ) || 'kapali' === $mod;
	echo '<style>.tbk{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0;max-width:1100px}.tbk div{background:#fff;border:1px solid #cbd7e4;border-bottom:3px solid #1f73b7;padding:12px}.tbk b{display:block;font-size:24px;line-height:1.3}.tbk .k{border-bottom-color:#c62828}.tbk .y{border-bottom-color:#1f7a4d}.tbk-t{max-width:1100px;overflow-x:auto}.tbk-t td,.tbk-t th{padding:6px 8px;word-break:break-word}.tbk-t td:first-child,.tbk-t th{white-space:nowrap;word-break:normal}.tbk-t td:nth-child(2){min-width:110px;word-break:normal}.wrap h2{margin-top:26px}</style>';
	$kart = static function ( $ad, $n, $c = '' ) {
		echo '<div class="' . esc_attr( $c ) . '">' . esc_html( $ad ) . '<b>' . esc_html( is_int( $n ) ? number_format_i18n( $n ) : $n ) . '</b></div>';
	};
	echo '<div class="tbk">';
	$kart( 'Durum', $ks ? 'Kapalı' : ( $sal ? 'Saldırı var, korunuyor' : 'Çalışıyor' ), $ks ? 'k' : 'y' );
	$kart( 'Gelen istek (24 saat)', (int) ( $gun['toplam'] ?? 0 ) );
	$kart( 'Engellenen', (int) ( $gun['engel'] ?? 0 ), 'k' );
	$kart( 'Doğrulama istenen', (int) ( $gun['dogrulama'] ?? 0 ) );
	$kart( 'Doğrulamayı geçen', (int) ( $gun['gecti'] ?? 0 ), 'y' );
	$kart( 'Yasaklı adres', count( $yas ), 'k' );
	echo '</div><p>Sunucunun kapıda çevirdiği istekler (bot tuzakları, yasak ajanlar) ve hazır önbellekten verilen sayfalar bu sayılara girmez.</p>';

	echo '<h2>Koruma düzeyi</h2><p>';
	foreach ( array( 'normal' => 'Normal', 'siki' => 'Sıkı', 'kapali' => 'Kapalı' ) as $k => $v ) {
		echo tbk_dugme( 'mod', $v . ( $k === $mod ? ' (seçili)' : '' ), array( 'deger' => $k ), $k === $mod ? 'button button-primary' : 'button' ); // phpcs:ignore
	}
	echo '</p><p>Normal: yalnız saldırı anında kontrol sayfası çıkar. Sıkı: dışarıdan ilk kez gelen herkese çıkar.</p>';

	echo '<h2>Adres yasakla ya da izin ver</h2><form method="post">' . wp_nonce_field( 'tbk', '_wpnonce', true, false ) . '<input name="ip" placeholder="1.2.3.4 ya da 1.2.3.0/24" class="regular-text"> <button class="button" name="tbk" value="yasakla">30 gün yasakla</button> <button class="button" name="tbk" value="izin">Her zaman izin ver</button></form><p>Senin adresin: ' . esc_html( $_SERVER['REMOTE_ADDR'] ) . '</p>'; // phpcs:ignore
	foreach ( $ham['izinli'] ?? array() as $i ) {
		echo '<p>İzinli: ' . esc_html( $i ) . ' ' . tbk_dugme( 'izinsil', 'Çıkar', array( 'ip' => $i ) ) . '</p>'; // phpcs:ignore
	}

	$tablo = static function ( $baslik, $bas, $satirlar ) {
		echo '<h2>' . esc_html( $baslik ) . '</h2>';
		if ( ! $satirlar ) {
			echo '<p>Kayıt yok.</p>';
			return;
		}
		echo '<div class="tbk-t"><table class="widefat striped"><thead><tr><th>' . implode( '</th><th>', array_map( 'esc_html', $bas ) ) . '</th></tr></thead><tbody>';
		foreach ( $satirlar as $s ) {
			echo '<tr><td>' . implode( '</td><td>', $s ) . '</td></tr>'; // phpcs:ignore
		}
		echo '</tbody></table></div>';
	};
	arsort( $ned );
	$tablo( 'Nedenler (24 saat)', array( 'Neden', 'Sayı' ), array_map( static function ( $k, $n ) {
		return array( esc_html( $k ), number_format_i18n( $n ) );
	}, array_keys( $ned ), $ned ) );
	$tablo( 'Yasaklı adresler', array( 'Adres', 'Neden', 'Bitiş', '' ), array_map( static function ( $k, $y ) {
		return array( esc_html( $k ), esc_html( $y['neden'] ), esc_html( wp_date( 'd.m H:i', $y['son'] ) ), tbk_dugme( 'kaldir', 'Kaldır', array( 'ip' => $k ) ) );
	}, array_keys( array_slice( array_reverse( $yas, true ), 0, 50, true ) ), array_slice( array_reverse( $yas, true ), 0, 50, true ) ) );
	$son = array();
	for ( $i = 0; $i < 100; $i++ ) {
		$g = apcu_fetch( 'tbk:g:' . $i );
		if ( $g ) {
			$son[] = $g;
		}
	}
	usort( $son, static function ( $x, $y ) {
		return $y['z'] <=> $x['z'];
	} );
	$tablo( 'Son olaylar', array( 'Saat', 'Ne oldu', 'Adres', 'Sayfa', 'Tarayıcı' ), array_map( static function ( $g ) {
		return array( esc_html( wp_date( 'H:i:s', $g['z'] ) ), esc_html( $g['n'] ), esc_html( $g['i'] ), esc_html( $g['u'] ), esc_html( $g['a'] ) );
	}, array_slice( $son, 0, 40 ) ) );
	echo '</div>';
}
