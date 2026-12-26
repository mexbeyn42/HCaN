<?php
/**
 * Plugin Name: Tek Bilgin Blog Botu
 * Description: Forumda açılan son Android ve teknoloji konusunu birkaç saat sonra Gemini ile blog yazısına çevirir; yeni konu yoksa eskilerden seçer. Günde en çok 5 yazı; iş arka planda yapılır, ziyaretçi beklemez.
 * Version: 1.1.0
 * Author: Tek Bilgin
 * Author URI: https://www.tkbilgin.com/
 * License: Telif hakkı Tek Bilgin
 */
defined( 'ABSPATH' ) || exit;

const TKBB_EN_COK = 5;                          // Günlük üst sınır; ayardan artırılamaz
const TKBB_HARIC  = array( 89, 90, 91 );        // Gündem bölümleri
const TKBB_YAS    = 30;                         // Yeni konu yoksa en az bu kadar gün önce açılmış konular
const TKBB_BEKLE  = 3;                          // Yeni konu forumda açıldıktan kaç saat sonra bloga alınır (ayardan değişir)
const TKBB_TAZE   = 48;                         // Kaç saatten yeni konular "yeni" sayılır
const TKBB_BOLUM  = array(                      // Blog kategorisi => forum bölümleri
	12   => array( 28, 65, 78, 67, 11, 13, 87, 77 ),
	13   => array( 27, 88 ),
	2508 => array( 53, 64, 80, 16 ),
	447  => array( 36, 71 ),
	5    => array( 34, 35, 37, 69, 70, 72, 66, 92, 73 ),
	161  => array( 22, 19, 38, 48, 49, 50, 51, 20 ),
);

register_activation_hook( __FILE__, function () {
	if ( ! get_option( 'tkbb_ayar' ) ) {
		$eski = (array) get_option( 'pars_pilot_settings', array() );
		add_option( 'tkbb_ayar', array( 'acik' => 1, 'gunluk' => TKBB_EN_COK, 'kip' => 'publish', 'anahtar' => (string) ( $eski['api_key'] ?? '' ), 'model' => 'gemini-3.5-flash, gemini-3.5-flash-lite, gemini-2.5-flash' ), '', false );
	}
	if ( ! wp_next_scheduled( 'tkbb_saat' ) ) { wp_schedule_event( time() + 600, 'hourly', 'tkbb_saat' ); }
} );
register_deactivation_hook( __FILE__, fn() => wp_clear_scheduled_hook( 'tkbb_saat' ) );

/** Saat başı bakar: günün bu saatine kadar yazılması gerekenden azsa bir yazı yazar. */
add_action( 'tkbb_saat', function () {
	$a = (array) get_option( 'tkbb_ayar', array() );
	if ( empty( $a['acik'] ) ) { return; }
	$gun = min( TKBB_EN_COK, max( 1, (int) ( $a['gunluk'] ?? TKBB_EN_COK ) ) );
	$s   = (int) current_time( 'G' );
	$ger = 0;
	for ( $n = 0; $n < $gun; $n++ ) { $ger += $s >= 9 + (int) floor( $n * 13 / $gun ) ? 1 : 0; } // 09-22 arasına yayılır
	if ( tkbb_bugun() < $ger ) { tkbb_yaz(); }
} );

if ( is_admin() ) { require __DIR__ . '/yonetim.php'; }

function tkbb_bugun() {
	global $wpdb;
	return (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE meta_key = '_tkbb_gun' AND meta_value = %s", current_time( 'Y-m-d' ) ) );
}
/** @return array{0:bool,1:string,2:int} sonuç, açıklama, yazı numarası */
function tkbb_yaz() {
	require_once __DIR__ . '/yazar.php';
	if ( tkbb_bugun() >= TKBB_EN_COK ) { return array( false, 'Bugünkü sınır doldu.', 0 ); }
	if ( ! add_option( 'tkbb_kilit', time(), '', false ) ) {
		if ( time() - (int) get_option( 'tkbb_kilit' ) < 600 ) { return array( false, 'Şu an başka bir yazı hazırlanıyor.', 0 ); }
		update_option( 'tkbb_kilit', time(), false );
	}
	try {
		ignore_user_abort( true );
		$s = tkbb_islem();
	} catch ( Throwable $h ) {
		$s = array( false, 'Hata: ' . mb_substr( $h->getMessage(), 0, 160 ), 0 );
	} finally {
		delete_option( 'tkbb_kilit' );
	}
	$g = (array) get_option( 'tkbb_gunluk', array() );
	array_unshift( $g, array( 'z' => time(), 'o' => $s[0], 'y' => $s[1], 'p' => $s[2] ) );
	update_option( 'tkbb_gunluk', array_slice( $g, 0, 30 ), false );
	return $s;
}
