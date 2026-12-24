<?php
/*NS*/

/** Uzantıdan ikon, ad ve açıklama. */
class /*SINIF*/
{
	const L = array(
		'zip'  => array( 'zip', 'ZIP arşivi' ), 'rar' => array( 'rar', 'RAR arşivi' ), '7z' => array( '7z', '7-Zip arşivi' ),
		'tar'  => array( 'tar', 'TAR arşivi' ), 'gz' => array( 'tar', 'GZ arşivi' ), 'xz' => array( 'tar', 'XZ arşivi' ), 'bz2' => array( 'tar', 'BZ2 arşivi' ), 'md5' => array( 'tar', 'TAR.MD5 (Odin) dosyası' ),
		'apk'  => array( 'apk', 'Android uygulaması' ), 'xapk' => array( 'apk', 'Android uygulama paketi' ), 'apks' => array( 'apk', 'Android uygulama paketi' ),
		'exe'  => array( 'exe', 'Windows programı' ), 'msi' => array( 'exe', 'Windows kurulumu' ), 'bat' => array( 'exe', 'Windows komut dosyası' ), 'cmd' => array( 'exe', 'Windows komut dosyası' ), 'dll' => array( 'exe', 'Windows sistem dosyası' ), 'sys' => array( 'exe', 'Windows sürücüsü' ),
		'dmg'  => array( 'exe', 'Mac programı' ), 'deb' => array( 'exe', 'Linux paketi' ), 'rpm' => array( 'exe', 'Linux paketi' ), 'appimage' => array( 'exe', 'Linux programı' ),
		'img'  => array( 'img', 'Disk imajı' ), 'iso' => array( 'img', 'Disk imajı' ), 'bin' => array( 'img', 'BIN dosyası' ), 'hex' => array( 'img', 'HEX dosyası' ),
		'pdf'  => array( 'pdf', 'PDF belgesi' ),
		'doc'  => array( 'metin', 'Word belgesi' ), 'docx' => array( 'metin', 'Word belgesi' ), 'odt' => array( 'metin', 'Yazı belgesi' ), 'rtf' => array( 'metin', 'Yazı belgesi' ), 'xls' => array( 'metin', 'Excel tablosu' ), 'xlsx' => array( 'metin', 'Excel tablosu' ), 'csv' => array( 'metin', 'Tablo' ), 'ppt' => array( 'metin', 'Sunum' ), 'pptx' => array( 'metin', 'Sunum' ), 'txt' => array( 'metin', 'Metin dosyası' ), 'log' => array( 'metin', 'Kayıt dosyası' ), 'md' => array( 'metin', 'Metin dosyası' ), 'ini' => array( 'metin', 'Ayar dosyası' ), 'cfg' => array( 'metin', 'Ayar dosyası' ),
		'torrent' => array( 'diger', 'Torrent dosyası' ),
	);

	public static function bul( $ad )
	{
		$u = strtolower( pathinfo( (string) $ad, PATHINFO_EXTENSION ) );
		if ( isset( self::L[ $u ] ) )
		{
			list( $i, $a ) = self::L[ $u ];
		}
		elseif ( preg_match( '/^(mp3|wav|flac|aac|ogg|wma|m4a|amr|opus)$/', $u ) )
		{
			list( $i, $a ) = array( 'ses', 'Ses dosyası' );
		}
		elseif ( preg_match( '/^(mp4|mkv|avi|mov|wmv|flv|webm|m4v|3gp|vob)$/', $u ) )
		{
			list( $i, $a ) = array( 'video', 'Video' );
		}
		elseif ( preg_match( '/^(png|jpe?g|jpe|gif|bmp|tiff?|ico|webp|avif|svg)$/', $u ) )
		{
			list( $i, $a ) = array( 'resim', 'Resim' );
		}
		elseif ( preg_match( '/^(c|cpp|hp?p?|cs|java|py|php|js|ts|html?|s?css|sass|xml|json|ya?ml|go|rb|swift|kt|dart|lua|sql|pl|sh|ps1)$/', $u ) )
		{
			list( $i, $a ) = array( 'kod', 'Kod dosyası' );
		}
		else
		{
			list( $i, $a ) = array( 'diger', '' === $u ? 'Dosya' : strtoupper( $u ) . ' dosyası' );
		}
		return array( 'ikon' => $i, 'ad' => $a, 'uzanti' => '' === $u ? 'DOSYA' : substr( strtoupper( $u ), 0, 7 ) );
	}
}
