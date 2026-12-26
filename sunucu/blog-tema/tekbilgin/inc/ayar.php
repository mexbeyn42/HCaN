<?php
/** Görünüm > Tek Bilgin Ayarları. Hepsi tek kayıtta durur, WordPress onu zaten her sayfada okur; ek sorgu yapmaz. */
defined( 'ABSPATH' ) || exit;

/** ad => [tür, ilk değer, başlık, açıklama ya da sayı sınırı] */
const TKB_AYAR = array(
	'Ana sayfa' => array(
		'duyuru' => array( 'tik', 1, 'Üstteki kayan forum duyuruları', '' ),
		'hik' => array( 'tik', 1, 'Yuvarlatılmış son yazılar şeridi', '' ),
		'manset' => array( 'sayi', 5, 'Büyük manşette kaç yazı dönsün', array( 3, 5 ) ),
		'sekme_Yeni' => array( 'tik', 1, 'Sekme: Yeni', '' ),
		'sekme_Çok okunan' => array( 'tik', 1, 'Sekme: Çok okunan', '' ),
		'sekme_Beğenilen' => array( 'tik', 1, 'Sekme: Beğenilen', '' ),
		'sekme_Karışık' => array( 'tik', 1, 'Sekme: Karışık', '' ),
		'sekme_Forumdan' => array( 'tik', 1, 'Sekme: Forumdan', '' ),
		'sekme_adet' => array( 'sayi', 11, 'Sekme başına yazı', array( 4, 11 ) ),
		'kategori' => array( 'tik', 1, 'Kategori kutuları', '' ),
		'kategori_adet' => array( 'sayi', 5, 'Kategori kutusunda kaç yazı olsun', array( 2, 10 ) ),
	),
	'Tanıtım kutusu' => array(
		'tanit' => array( 'tik', 1, 'Tanıtım kutusu görünsün', 'Ana sayfada manşetin altındaki ince mavi kutu.' ),
		'tanit_baslik' => array( 'yazi', 'Takıldığın yeri foruma sor', 'Başlık', '' ),
		'tanit_yazi' => array( 'yazi', 'Root, ROM, Windows ve telefon sorunlarına çözüm', 'Yazı', '' ),
		'tanit_d1' => array( 'yazi', 'Foruma git', 'Birinci düğme', 'Boş bırakılırsa düğme çıkmaz.' ),
		'tanit_u1' => array( 'yazi', '/forum/', 'Birinci düğmenin adresi', '' ),
		'tanit_d2' => array( 'yazi', 'Uygulamalar', 'İkinci düğme', 'Boş bırakılırsa düğme çıkmaz.' ),
		'tanit_u2' => array( 'yazi', '/indir/', 'İkinci düğmenin adresi', '' ),
	),
	'Google reklamları' => array(
		'rk_ana' => array( 'tik', 1, 'Ana sayfa: yazı listesinin altında', '' ),
		'rk_anaalt' => array( 'tik', 1, 'Ana sayfa: en altta', '' ),
		'rk_liste' => array( 'tik', 1, 'Kategori ve etiket sayfalarında', '' ),
		'rk_yazi' => array( 'tik', 1, 'Yazının içinde', '' ),
		'rk_yazialt' => array( 'tik', 1, 'Yazının altında', '' ),
	),
	'Yazı sayfası' => array(
		'benzer' => array( 'sayi', 6, 'Yazının altında kaç benzer yazı olsun', array( 0, 6 ) ),
	),
	'Sayfa altı' => array(
		'alt_baslik' => array( 'yazi', 'Türkçe teknoloji topluluğu', 'Başlık', '' ),
		'alt_yazi' => array( 'yazi', 'Android, Samsung ve Xiaomi rehberleri, ROM dosyaları ve hata çözümleri.', 'Tanıtım yazısı', '' ),
		'alt_sosyal' => array( 'uzun', 'x | https://x.com/tekbilgin
ig | https://www.instagram.com/tekbilgin
fb | https://www.facebook.com/share/g/195j8oAZ2L/
pn | https://www.pinterest.com/tekbilgin
yt | https://www.youtube.com/tekbilgin', 'Sosyal hesaplar', 'Her satır: kısa ad | adres. Kısa adlar: x, ig, fb, pn, yt, tg (Telegram), wa (WhatsApp), dc (Discord), tt (TikTok).' ),
		'alt_liste' => array( 'uzun', '# Rehberler
Android rehberi | /forum/konular/android-nasil-yapilir.28/
PC rehberi | /forum/konular/pc-nasil-yapilir.27/
Root ve ADB | /forum/konular/system-nasil-yapilir.92/
Terimler sözlüğü | /forum/konular/terimler-sozlugu-nedir.53/
Soru sor | /forum/konular/mobil-cihazlar-soru.54/
# Dosyalar ve ROM
Samsung ROM | /forum/konular/samsung-rom.36/
Samsung root | /forum/konular/samsung-root.35/
Samsung TWRP | /forum/konular/samsung-twrp.66/
Xiaomi ROM | /forum/konular/xiaomi-rom.71/
Android APK | /forum/konular/uygulamalar.77/
# Tek Bilgin
Forum | /forum/
Bilgin dersleri | https://bilgin.tkbilgin.com/
Uygulamalar | /indir/
Duyurular | /forum/konular/duyurular.2/
RSS | /feed/
# Kurallar
Forum kuralları | /forum/yardim/kurallarimiz/
Gizlilik | /gizlilik-politikasi/
Çerezler | /forum/yardim/cerez-kullanimimiz/
Yardım | /forum/yardim/
İletişim | /iletisim/', 'Sütunlar', '# ile başlayan satır sütunun başlığıdır. Altındaki satırlar: yazı | adres.' ),
		'alt_son' => array( 'yazi', 'Tek Bilgin © 2021-{yil} · İçerikler izinsiz kopyalanamaz.', 'Son satır', '{yil} yerine içinde bulunulan yıl yazılır.' ),
	),
);
function tkb_ayar( $ad ) {
	static $d;
	if ( null === $d ) {
		$d = (array) get_option( 'tkb_ayar', array() );
		foreach ( TKB_AYAR as $l ) { $d += array_map( fn( $x ) => $x[1], $l ); }
	}
	return $d[ $ad ] ?? '';
}
function tkb_alt_sosyal() {
	$s = array(
		'x' => array( 'X', '<path d="M4 4l16 16M20 4 4 20"/>' ),
		'ig' => array( 'Instagram', '<rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>' ),
		'fb' => array( 'Facebook', '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>' ),
		'pn' => array( 'Pinterest', '<circle cx="12" cy="12" r="10"/><path d="m8 21 4-11M10.5 14c1 1.5 6 1 6-4a4.5 4.5 0 0 0-9 0c0 1 .3 2 .8 2.5"/>' ),
		'yt' => array( 'YouTube', '<rect width="20" height="14" x="2" y="5" rx="4"/><path d="m10 9 5 3-5 3z"/>' ),
		'tg' => array( 'Telegram', '<path d="m22 2-7 20-4-9-9-4zM22 2 11 13"/>' ),
		'wa' => array( 'WhatsApp', '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>' ),
		'dc' => array( 'Discord', '<path d="M8 12h.01M16 12h.01M7 5c3-1 7-1 10 0 3 4 4 9 3 13l-4 2-1-2H9l-1 2-4-2C3 14 4 9 7 5z"/>' ),
		'tt' => array( 'TikTok', '<path d="M9 12a4 4 0 1 0 4 4V4c1 3 3 4 6 4"/>' ),
	);
	$h = '';
	foreach ( preg_split( '~\R~', tkb_ayar( 'alt_sosyal' ) ) as $x ) {
		list( $k, $u ) = array_map( 'trim', explode( '|', $x, 2 ) ) + array( '', '' );
		if ( isset( $s[ $k ] ) && $u ) { $h .= '<a class="' . $k . '" href="' . esc_url( $u ) . '" target="_blank" rel="noopener nofollow" aria-label="Tek Bilgin ' . $s[ $k ][0] . '"><svg viewBox="0 0 24 24" aria-hidden="true">' . $s[ $k ][1] . '</svg></a>'; }
	}
	return $h ? '<div class="tba-k" aria-label="Takip et">' . $h . '</div>' : '';
}
function tkb_alt_sutun() {
	$h = '';
	foreach ( preg_split( '~^\s*#~m', tkb_ayar( 'alt_liste' ), -1, PREG_SPLIT_NO_EMPTY ) as $b ) {
		$l  = preg_split( '~\R~', trim( $b ) );
		$ad = esc_html( trim( array_shift( $l ) ) );
		$o  = '';
		foreach ( $l as $x ) {
			list( $t, $u ) = array_map( 'trim', explode( '|', $x, 2 ) ) + array( '', '' );
			if ( '' !== $t && $u ) { $o .= '<li><a href="' . esc_url( $u ) . '">' . esc_html( $t ) . '</a></li>'; }
		}
		if ( $o ) { $h .= '<nav aria-label="' . esc_attr( $ad ) . '"><h2>' . $ad . '</h2><ul>' . $o . '</ul></nav>'; }
	}
	return $h;
}
function tkb_tanit() {
	if ( ! tkb_ayar( 'tanit' ) ) { return ''; }
	$d = '';
	foreach ( array( 1, 2 ) as $i ) {
		if ( tkb_ayar( "tanit_d$i" ) && tkb_ayar( "tanit_u$i" ) ) { $d .= '<a href="' . esc_url( tkb_ayar( "tanit_u$i" ) ) . '">' . esc_html( tkb_ayar( "tanit_d$i" ) ) . '</a>'; }
	}
	return '<aside class="tb-tanit"><b>' . esc_html( tkb_ayar( 'tanit_baslik' ) ) . '</b><span>' . esc_html( tkb_ayar( 'tanit_yazi' ) ) . '</span>' . ( $d ? "<p>$d</p>" : '' ) . '</aside>';
}

if ( ! is_admin() ) { return; }
add_action( 'admin_init', function () {
	register_setting( 'tkb_ayar', 'tkb_ayar', array( 'type' => 'array', 'sanitize_callback' => function ( $g ) {
		$g = (array) $g;
		$r = array();
		foreach ( TKB_AYAR as $l ) {
			foreach ( $l as $k => $x ) {
				$v = $g[ $k ] ?? ( 'tik' === $x[0] ? 0 : $x[1] );
				$r[ $k ] = 'tik' === $x[0] ? (int) (bool) $v : ( 'sayi' === $x[0] ? max( $x[3][0], min( $x[3][1], (int) $v ) ) : ( 'uzun' === $x[0] ? sanitize_textarea_field( $v ) : sanitize_text_field( $v ) ) );
			}
		}
		return $r;
	} ) );
} );
foreach ( array( 'add_option_tkb_ayar', 'update_option_tkb_ayar' ) as $tkb_k ) {
	add_action( $tkb_k, function () { tkb_yenile(); do_action( 'litespeed_purge_all' ); } );
}
unset( $tkb_k );
add_action( 'admin_menu', function () {
	add_theme_page( 'Tek Bilgin Ayarları', 'Tek Bilgin Ayarları', 'edit_theme_options', 'tkb-ayar', function () {
		echo '<div class="wrap"><h1>Tek Bilgin Ayarları</h1>';
		settings_errors();
		echo '<form method="post" action="options.php">';
		settings_fields( 'tkb_ayar' );
		foreach ( TKB_AYAR as $b => $l ) {
			echo '<h2>', esc_html( $b ), '</h2><table class="form-table" role="presentation">';
			foreach ( $l as $k => $x ) {
				$n = 'name="tkb_ayar[' . esc_attr( $k ) . ']" id="a-' . esc_attr( $k ) . '"';
				$v = tkb_ayar( $k );
				echo '<tr><th scope="row"><label for="a-', esc_attr( $k ), '">', esc_html( $x[2] ), '</label></th><td>';
				if ( 'tik' === $x[0] ) { echo '<input type="checkbox" value="1" ', $n, checked( (bool) $v, true, false ), '>'; } // phpcs:ignore
				elseif ( 'sayi' === $x[0] ) { echo '<input type="number" class="small-text" min="', (int) $x[3][0], '" max="', (int) $x[3][1], '" value="', (int) $v, '" ', $n, '>'; } // phpcs:ignore
				elseif ( 'uzun' === $x[0] ) { echo '<textarea class="large-text code" rows="', min( 24, substr_count( $v, "\n" ) + 2 ), '" ', $n, '>', esc_textarea( $v ), '</textarea>'; } // phpcs:ignore
				else { echo '<input type="text" class="regular-text" value="', esc_attr( $v ), '" ', $n, '>'; } // phpcs:ignore
				if ( is_string( $x[3] ) && $x[3] ) { echo '<p class="description">', esc_html( $x[3] ), '</p>'; }
				echo '</td></tr>';
			}
			echo '</table>';
		}
		submit_button();
		echo '</form></div>';
	} );
} );
