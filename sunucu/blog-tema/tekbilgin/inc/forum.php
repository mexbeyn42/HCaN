<?php
/** Forumda açılan son konular (misafirin görebildiği bölümlerden; gündem bölümleri hariç). */
defined( 'ABSPATH' ) || exit;

const TKB_FORUM_HARIC = array( 89, 90, 91 ); // Türkiye, Dünya ve Teknoloji Gündemi
const TKB_FORUM_SAYI  = 10;

/** Forum veritabanı; bağlanılamazsa null. */
function tkb_forum_vt() {
	$ayar = ( static function () {
		$config = array();
		$f      = ABSPATH . 'forum/src/config.php';
		if ( is_readable( $f ) ) { include $f; }
		return $config['db'] ?? array();
	} )();
	if ( ! $ayar ) { return null; }
	mysqli_report( MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT );
	try {
		$vt = mysqli_init();
		$vt->options( MYSQLI_OPT_CONNECT_TIMEOUT, 2 );
		$vt->real_connect( $ayar['host'] ?? 'localhost', $ayar['username'], $ayar['password'], $ayar['dbname'], (int) ( $ayar['port'] ?? 3306 ) );
		$vt->set_charset( 'utf8mb4' );
		return $vt;
	} catch ( Throwable $h ) {
		return null;
	} finally {
		mysqli_report( MYSQLI_REPORT_OFF );
	}
}
/** Misafirin okuyabildiği bölümler (1 numaralı izin kümesi misafirindir), gündem hariç. */
function tkb_forum_acik( $vt ) {
	$l = array();
	$r = $vt->query( "SELECT content_id, cache_value FROM xf_permission_cache_content WHERE permission_combination_id = 1 AND content_type = 'node'" );
	while ( $r && ( $s = $r->fetch_assoc() ) ) {
		$i = json_decode( $s['cache_value'], true );
		if ( ! empty( $i['view'] ) && ! empty( $i['viewOthers'] ) ) { $l[] = (int) $s['content_id']; }
	}
	return array_diff( $l, TKB_FORUM_HARIC );
}
function tkb_forum_konulari() {
	static $c;
	return $c ??= tkb_bellek( 'forum', 300, function () {
		$l  = array();
		$vt = tkb_forum_vt();
		if ( $vt ) {
			$acik = tkb_forum_acik( $vt );
			$r    = $acik ? $vt->query( "SELECT thread_id, title FROM xf_thread WHERE discussion_state = 'visible' AND discussion_type <> 'redirect' AND post_date <= " . time() . ' AND node_id IN (' . implode( ',', $acik ) . ') ORDER BY post_date DESC LIMIT ' . TKB_FORUM_SAYI ) : null;
			while ( $r && ( $s = $r->fetch_assoc() ) ) {
				$ad  = sanitize_title( $s['title'] );
				$l[] = array( 'b' => $s['title'], 'u' => home_url( '/forum/konu/' . ( $ad && false === strpos( $ad, '%' ) ? $ad . '.' : '' ) . (int) $s['thread_id'] . '/' ) );
			}
			$vt->close();
		}
		if ( ! $l ) { return (array) get_option( 'tkb_forum_son', get_option( 'tb_forum_konulari_son', array() ) ); }
		if ( get_option( 'tkb_forum_son' ) !== $l ) {
			update_option( 'tkb_forum_son', $l, false );
			// Önbellekteki sayfalar bu küçük dosyadan tazelenir; ziyaretçi için WordPress açılmaz.
			$y = wp_get_upload_dir()['basedir'] . '/tb-kucuk';
			if ( wp_mkdir_p( $y ) ) { @file_put_contents( $y . '/forum.json', wp_json_encode( $l, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) ); } // phpcs:ignore
		}
		return $l;
	} );
}
function tkb_forum_liste( $l ) {
	$h = '<ul class="tbl tbl-f">';
	foreach ( $l as $k ) { $h .= '<li class="tbs"><a class="tbs-a" href="' . esc_url( $k['u'] ) . '"><span class="tbs-b">' . esc_html( $k['b'] ) . '</span></a></li>'; }
	return $h . '</ul>';
}
