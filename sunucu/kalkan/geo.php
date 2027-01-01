<?php
/**
 * Kalkan'ın adres verisi: hangi IP hangi ülkeden, sunucu (hosting) ağından mı, Google'ın kendisi mi?
 * Açık veriden küçük ikili dosyalar üretir; ziyaret sırasında yalnız bu dosyalara bakılır, dışarıya sorulmaz.
 * Kaynaklar: ip-location-db (CC0 ülke; ASN: RouteViews, DB-IP CC BY 4.0), Google'ın yayımladığı IP listeleri.
 * WordPress'in saatlik görevi çağırır: Google listeleri günde bir, ülke verisi ayda bir yenilenir.
 */
final class TB_Geo {
	const YOL  = __DIR__ . '/geo';
	const CDN  = 'https://cdn.jsdelivr.net/npm/@ip-location-db/';
	const GOOGLE = array(
		'g1' => array( 'https://developers.google.com/static/crawling/ipranges/common-crawlers.json', 'https://developers.google.com/static/crawling/ipranges/special-crawlers.json', 'https://developers.google.com/static/crawling/ipranges/user-triggered-fetchers-google.json' ),
		'g2' => array( 'https://www.gstatic.com/ipranges/goog.json' ),
		'g3' => array( 'https://www.gstatic.com/ipranges/cloud.json' ),
	);
	// Barındırma şirketleri. Cloudflare, Akamai ve Fastly yoktur: telefonların gizlilik hizmetleri oradan çıkar.
	const SUNUCU = '~hosting|hostinger|\bhost(s|ed|er|ing|wind|gator|papa|royale|us|key|iran|sailor|dime)?\b|\bservers?\b|server(s|central|mania|farm)|data ?-?cent(er|re)|datacamp|\bcloud\b(?!flare)|cloud (comput|serv|tech|host)|\bvps\b|colocation|colocrossing|dedicated|\bovh\b|hetzner|contabo|leaseweb|digitalocean|linode|vultr|choopa|constant company|amazon\b|microsoft corp|google-cloud|google cloud|alibaba|tencent|huawei cloud|oracle|scaleway|online s\.?a\.?s|\bm247\b|cdn77|zenlayer|quadranet|godaddy|namecheap|\bionos\b|aruba s\.?p\.?a|netcup|kamatera|upcloud|rackspace|\bipxo\b|psychz|packethub|clouvider|worldstream|\bg-core|gcore|selectel|timeweb|beget|velia|terrahost|fdcservers|sharktech|nforce|hivelocity|interserver|dreamhost|ucloud|byteplus|bytedance|web2objects|internet utilities|pq hosting|aeza|stark industries|b2 net solutions|servermania|cogent-?host|heficed|logicweb|tzulo|webnx|reliablesite|ace data|latitude\.sh|equinix|packet host|31173|datapacket~i';

	private static function indir( $u, $hedef ) {
		$h = fopen( $hedef, 'w' );
		$c = curl_init( $u );
		curl_setopt_array( $c, array( CURLOPT_FILE => $h, CURLOPT_TIMEOUT => 60, CURLOPT_FOLLOWLOCATION => true, CURLOPT_ENCODING => '', CURLOPT_FAILONERROR => true ) );
		$ok = curl_exec( $c );
		fclose( $h );
		if ( ! $ok ) {
			throw new RuntimeException( 'indirilemedi: ' . $u . ' ' . curl_error( $c ) );
		}
	}

	private static function yaz( $ad, $veri, $enaz ) {
		if ( strlen( $veri ) < $enaz ) {
			throw new RuntimeException( "$ad beklenenden küçük: " . strlen( $veri ) );
		}
		$g = self::YOL . "/$ad.yeni";
		if ( file_put_contents( $g, $veri ) !== strlen( $veri ) ) {
			throw new RuntimeException( "$ad yazılamadı" );
		}
		rename( $g, self::YOL . "/$ad.bin" );
	}

	/** Adresin karşılaştırılan bölümü: IPv4'te 4, IPv6'da ilk 8 bayt. */
	private static function on( $ip ) {
		return substr( (string) @inet_pton( $ip ), 0, strpos( $ip, ':' ) === false ? 4 : 8 );
	}

	private static function artir( $b ) {
		for ( $i = strlen( $b ) - 1; $i >= 0; $i-- ) {
			if ( "\xff" !== $b[ $i ] ) {
				$b[ $i ] = chr( ord( $b[ $i ] ) + 1 );
				return $b;
			}
			$b[ $i ] = "\0";
		}
		return '';
	}

	/** Ülke: [başlangıç][iki harf] kayıtları; arada boşluk varsa ülkesi "--". */
	static function ulke() {
		foreach ( array( 'ipv4' => 'u4', 'ipv6' => 'u6' ) as $v => $ad ) {
			$t = self::YOL . '/indir.csv';
			self::indir( self::CDN . "geo-whois-asn-country/geo-whois-asn-country-$v.csv", $t );
			$h = fopen( $t, 'r' );
			$c = '';
			$sira = $son = '';
			while ( false !== ( $r = fgets( $h ) ) ) {
				$p = explode( ',', trim( $r ) );
				if ( count( $p ) < 3 || ! preg_match( '~^[A-Z]{2}$~', $p[2] ) ) {
					continue;
				}
				$a = self::on( $p[0] );
				if ( '' !== $sira && strcmp( $a, $sira ) < 0 ) {
					continue; // Aynı /64 içindeki bölünmeler atlanır.
				}
				if ( '' !== $sira && $a !== $sira ) {
					$c  .= $sira . '--';
					$son = '--';
				}
				if ( $p[2] !== $son ) {
					$c  .= $a . $p[2];
					$son = $p[2];
				}
				$sira = self::artir( self::on( $p[1] ) );
				if ( '' === $sira ) {
					break;
				}
			}
			$c .= '' === $sira ? '' : $sira . '--';
			fclose( $h );
			unlink( $t );
			self::yaz( $ad, $c, 'u4' === $ad ? 600000 : 300000 );
		}
	}

	/** Barındırma ağları: [ilk][son] kayıtları. */
	static function sunucu() {
		foreach ( array( 'ipv4' => 's4', 'ipv6' => 's6' ) as $v => $ad ) {
			$t = self::YOL . '/indir.csv';
			self::indir( self::CDN . "asn/asn-$v.csv", $t );
			$h = fopen( $t, 'r' );
			$l = $bil = array();
			while ( false !== ( $r = fgets( $h ) ) ) {
				$p = explode( ',', rtrim( $r ), 4 );
				if ( count( $p ) < 4 ) {
					continue;
				}
				$bil[ $p[2] ] = $bil[ $p[2] ] ?? (bool) preg_match( self::SUNUCU, $p[3] );
				if ( $bil[ $p[2] ] ) {
					$l[] = array( self::on( $p[0] ), self::on( $p[1] ) );
				}
			}
			fclose( $h );
			unlink( $t );
			self::yaz( $ad, self::birlestir( $l ), 's4' === $ad ? 80000 : 8000 );
		}
	}

	private static function birlestir( $l ) {
		sort( $l );
		$c = '';
		$a = $b = null;
		foreach ( $l as $x ) {
			if ( null !== $a && ( strcmp( $x[0], $b ) <= 0 || $x[0] === self::artir( $b ) ) ) {
				$b = strcmp( $x[1], $b ) > 0 ? $x[1] : $b;
				continue;
			}
			if ( null !== $a ) {
				$c .= $a . $b;
			}
			list( $a, $b ) = $x;
		}
		return null === $a ? '' : $c . $a . $b;
	}

	static function google() {
		foreach ( self::GOOGLE as $ad => $adresler ) {
			$l = array( 4 => array(), 8 => array() );
			foreach ( $adresler as $u ) {
				$t = self::YOL . '/indir.json';
				self::indir( $u, $t );
				$d = json_decode( (string) file_get_contents( $t ), true );
				unlink( $t );
				if ( empty( $d['prefixes'] ) ) {
					throw new RuntimeException( 'boş liste: ' . $u );
				}
				foreach ( $d['prefixes'] as $p ) {
					list( $ip, $m ) = explode( '/', $p['ipv4Prefix'] ?? $p['ipv6Prefix'] );
					$a = self::on( $ip );
					$n = strlen( $a );
					$b = $a;
					for ( $i = 0; $i < $n; $i++ ) {
						$k = max( 0, min( 8, (int) $m - 8 * $i ) );
						$b[ $i ] = chr( ord( $a[ $i ] ) | ( 255 >> $k ) );
					}
					$l[ $n ][] = array( $a, $b );
				}
			}
			self::yaz( $ad . '4', self::birlestir( $l[4] ), 80 );
			self::yaz( $ad . '6', self::birlestir( $l[8] ), 16 );
		}
	}

	/** Eskiyenleri yeniler; bir kaynak bozuksa eldeki dosya kalır. */
	static function guncelle( $sure = 40 ) {
		$bas = microtime( true );
		if ( ! is_dir( self::YOL ) ) {
			mkdir( self::YOL, 0700 );
		}
		foreach ( array( 'google' => array( 'g34', 86400 ), 'ulke' => array( 'u6', 2592000 ), 'sunucu' => array( 's6', 2592000 ) ) as $is => $k ) {
			$f = self::YOL . "/$k[0].bin";
			$d = self::YOL . "/$is.deneme";
			if ( ( is_file( $f ) && filemtime( $f ) > time() - $k[1] ) || ( is_file( $d ) && filemtime( $d ) > time() - 21600 ) || microtime( true ) - $bas > $sure ) {
				continue;
			}
			touch( $d );
			try {
				self::$is();
				unlink( $d );
				apcu_delete( new APCUIterator( '/^tbk:gi:/' ) );
			} catch ( Throwable $h ) {
				error_log( "Kalkan veri ($is): " . $h->getMessage() );
			}
		}
	}
}
