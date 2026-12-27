<?php
/** Tek Bilgin teması. Bölümler inc/ klasöründedir; görünüm varlik/ altındaki derlenmiş dosyalardan gelir (kaynakları depoda: blog-tema/kaynak). */
defined( 'ABSPATH' ) || exit;

const TKB_SAYFA = 20;               // listelerde bir sayfadaki yazı
const TKB_AD    = 'Tek Bilgin';

foreach ( array( 'kurulum', 'ayar', 'liste', 'simge', 'seo', 'harita', 'menu', 'reklam', 'bildir', 'olcum', 'yazi', 'kisa-kod', 'sayac', 'forum', 'uyelik', 'iletisim' ) as $tkb_d ) {
	require __DIR__ . '/inc/' . $tkb_d . '.php';
}
unset( $tkb_d );
