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

