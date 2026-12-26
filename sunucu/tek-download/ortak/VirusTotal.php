<?php
/*NS*/

/** VirusTotal bağlantısı. Forum ve blog aynı anahtarı ve aynı günlük sayacı paylaşır (web dışındaki tek-download klasörü). */
class /*SINIF*/
{
	const DAKIKA = 4, GUN = 480, EN_BUYUK = 681574400;

	protected $klasor;

	public function __construct( $klasor )
	{
		$this->klasor = rtrim( $klasor, '/' ) . '/tek-download/';
	}

	public function anahtar()
	{
		$f = $this->klasor . 'vt-anahtar';
		return is_file( $f ) ? trim( (string) file_get_contents( $f ) ) : '';
	}

	/** Boş yazı anahtarı siler. */
	public function anahtarYaz( $k )
	{
		is_dir( $this->klasor ) || mkdir( $this->klasor, 0700, true );
		@unlink( $this->klasor . 'sayac.json' );
		$f = $this->klasor . 'vt-anahtar';
		if ( '' === $k )
		{
			return ! is_file( $f ) || unlink( $f );
		}
		touch( $f );
		chmod( $f, 0600 );
		return false !== file_put_contents( $f, $k, LOCK_EX );
	}

	/** Anahtarın hesabı: [http kodu, günlük hak, bugün kullanılan]. Bu sorgu haktan düşmez. */
	public function hak( $k = null )
	{
		$k = null === $k ? $this->anahtar() : $k;
		$c = curl_init( 'https://www.virustotal.com/api/v3/users/' . rawurlencode( $k ) . '/overall_quotas' );
		curl_setopt_array( $c, array( CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 10, CURLOPT_HTTPHEADER => array( 'x-apikey: ' . $k, 'accept: application/json' ) ) );
		$j = json_decode( (string) curl_exec( $c ), true );
		$g = $j['data']['api_requests_daily']['user'] ?? array();
		return array( (int) curl_getinfo( $c, CURLINFO_HTTP_CODE ), isset( $g['allowed'] ) ? (int) $g['allowed'] : null, (int) ( $g['used'] ?? 0 ) );
	}

	/** Ücretsiz sınır: dakikada 4, günde 500 istek. Sınır doluysa false. */
	protected function izin()
	{
		$h = @fopen( $this->klasor . 'sayac.json', 'c+b' );
		if ( ! $h || ! flock( $h, LOCK_EX ) )
		{
			return false;
		}
		$s = json_decode( (string) stream_get_contents( $h ), true ) ?: array();
		$t = time();
		$g = gmdate( 'Ymd' );
		$n = ( $s['gun'] ?? '' ) === $g ? (int) $s['n'] : 0;
		$l = array_values( array_filter( $s['son'] ?? array(), function ( $x ) use ( $t ) { return $x > $t - 61; } ) );
		$tamam = $t >= (int) ( $s['bekle'] ?? 0 ) && count( $l ) < self::DAKIKA && $n < self::GUN;
		if ( $tamam )
		{
			$l[] = $t;
			$n++;
			rewind( $h );
			ftruncate( $h, 0 );
			fwrite( $h, json_encode( array( 'gun' => $g, 'n' => $n, 'son' => $l ) ) );
		}
		flock( $h, LOCK_UN );
		fclose( $h );
		return $tamam;
	}

	/** Hesabın kotası dolduysa bir saat hiç istek gitmez. */
	protected function dinlen()
	{
		$f = $this->klasor . 'sayac.json';
		$s = json_decode( (string) @file_get_contents( $f ), true ) ?: array();
		$s['bekle'] = time() + 3600;
		file_put_contents( $f, json_encode( $s ), LOCK_EX );
	}

	/** Yeni istek için beklenecek saniye. */
	public function kalan()
	{
		$s = json_decode( (string) @file_get_contents( $this->klasor . 'sayac.json' ), true ) ?: array();
		return max( 0, (int) ( $s['bekle'] ?? 0 ) - time() );
	}

	/** Dönen: [http kodu, cevap]. 429: sınır doldu, 0: bağlantı yok. */
	protected function iste( $adres, $dosya = null )
	{
		if ( ! $this->izin() )
		{
			return array( 429, null );
		}
		$c = curl_init( $adres );
		curl_setopt_array( $c, array(
			CURLOPT_RETURNTRANSFER => true,
			CURLOPT_CONNECTTIMEOUT => 10,
			CURLOPT_TIMEOUT        => $dosya ? 240 : 20,
			CURLOPT_HTTPHEADER     => array( 'x-apikey: ' . $this->anahtar(), 'accept: application/json' ),
		) );
		if ( $dosya )
		{
			curl_setopt( $c, CURLOPT_POST, true );
			curl_setopt( $c, CURLOPT_POSTFIELDS, array( 'file' => $dosya ) );
		}
		$r = curl_exec( $c );
		$k = (int) curl_getinfo( $c, CURLINFO_HTTP_CODE );
		if ( 429 === $k )
		{
			$this->dinlen();
		}
		return array( $k, json_decode( (string) $r, true ) );
	}

	protected function say( $s )
	{
		if ( ! is_array( $s ) )
		{
			return null;
		}
		$z = (int) ( $s['malicious'] ?? 0 );
		$p = (int) ( $s['suspicious'] ?? 0 );
		$t = $z + $p + (int) ( $s['undetected'] ?? 0 ) + (int) ( $s['harmless'] ?? 0 );
		return $t ? array( 'zararli' => $z, 'supheli' => $p, 'toplam' => $t ) : null;
	}

	/** Dosyayı göndermeden, parmak iziyle sorar. */
	public function ozet( $sha )
	{
		list( $k, $j ) = $this->iste( 'https://www.virustotal.com/api/v3/files/' . $sha );
		return array( $k, $this->say( $j['data']['attributes']['last_analysis_stats'] ?? null ) );
	}

	/** Dosyayı yollar; dönen: [kod, tarama numarası]. Dosyanın adı paylaşılmaz. */
	public function yolla( $yol, $uzanti )
	{
		$adres = 'https://www.virustotal.com/api/v3/files';
		if ( filesize( $yol ) > 32000000 )
		{
			list( $k, $j ) = $this->iste( $adres . '/upload_url' );
			$adres = (string) ( $j['data'] ?? '' );
			if ( 200 !== $k || ! preg_match( '~^https://[\w.-]+\.(virustotal|googleapis|appspot)\.com/~', $adres ) )
			{
				return array( 200 === $k ? 0 : $k, null );
			}
		}
		list( $k, $j ) = $this->iste( $adres, new \CURLFile( $yol, 'application/octet-stream', 'dosya.' . preg_replace( '/[^a-z0-9]/', '', $uzanti ) ) );
		return array( $k, $j['data']['id'] ?? null );
	}

	/** Dönen: [kod, bitti mi, sonuç] */
	public function sonuc( $no )
	{
		list( $k, $j ) = $this->iste( 'https://www.virustotal.com/api/v3/analyses/' . rawurlencode( $no ) );
		$a = $j['data']['attributes'] ?? array();
		$bitti = 'completed' === ( $a['status'] ?? '' );
		return array( $k, $bitti, $bitti ? $this->say( $a['stats'] ?? null ) : null );
	}

	/**
	 * Bir dosyayı bir adım ilerletir. $d: durum, sha256, analiz, deneme; $yol yoksa null.
	 * Durum: 0 sırada, 1 bitti, 2 kayıt yok ve gönderilmez, 3 taranamadı, 4 sonuç bekleniyor.
	 * Dönen: değişen alanlar ya da null (anahtar geçersiz, sınır dolu: sonra denenir).
	 */
	public function ilerlet( array $d, $yol, $uzanti, $gonderilir )
	{
		$t = time();
		if ( 4 === (int) $d['durum'] )
		{
			list( $k, $bitti, $s ) = $this->sonuc( $d['analiz'] );
			if ( $bitti && $s )
			{
				return $s + array( 'durum' => 1, 'tarih' => $t, 'analiz' => '' );
			}
			if ( in_array( $k, array( 401, 403, 429 ), true ) )
			{
				return null;
			}
			return $d['deneme'] >= 20 ? array( 'durum' => 3, 'tarih' => $t ) : array( 'deneme' => $d['deneme'] + 1, 'sonraki' => $t + 60 );
		}
		if ( ! $yol || ! is_file( $yol ) )
		{
			return array( 'durum' => 3, 'tarih' => $t );
		}
		$sha = $d['sha256'] ?: hash_file( 'sha256', $yol );
		// Kaydı olmadığı bilinen dosya yeniden sorulmaz, doğrudan yollanır (günlük hak azsa sıra ilerlesin)
		list( $k, $s ) = 'yolla' === $d['analiz'] ? array( 404, null ) : $this->ozet( $sha );
		if ( 200 === $k && $s )
		{
			return $s + array( 'durum' => 1, 'tarih' => $t, 'sha256' => $sha );
		}
		if ( in_array( $k, array( 401, 403, 429 ), true ) )
		{
			return $d['sha256'] ? null : array( 'sha256' => $sha, 'sonraki' => $t + 60 );
		}
		if ( 404 === $k || 200 === $k )
		{
			if ( ! $gonderilir || filesize( $yol ) > self::EN_BUYUK )
			{
				return array( 'durum' => 2, 'tarih' => $t, 'sha256' => $sha );
			}
			list( $k, $no ) = $this->yolla( $yol, $uzanti );
			if ( $no )
			{
				return array( 'durum' => 4, 'analiz' => $no, 'sha256' => $sha, 'deneme' => 0, 'sonraki' => $t + 60 );
			}
			if ( 429 === $k )
			{
				return array( 'sha256' => $sha, 'analiz' => 'yolla', 'sonraki' => $t + 90 );
			}
		}
		return $d['deneme'] >= 2 ? array( 'durum' => 3, 'tarih' => $t, 'sha256' => $sha ) : array( 'deneme' => $d['deneme'] + 1, 'sha256' => $sha, 'sonraki' => $t + 900 );
	}
}
