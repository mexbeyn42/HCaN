<?php

namespace TekBilgin\Urun;

/** Cihazın kendi ölçüsü, rengi ve kamera sayısıyla çizilen küçük resim (telifli ürün fotoğrafı kullanılmaz) */
class Cizim
{
	const RENK = ['siyah' => '23262b', 'gece' => '1f2933', 'grafit' => '474b50', 'gri' => '8b9097', 'gümüş' => 'c9ced4', 'gumus' => 'c9ced4', 'titanyum' => '9a958c', 'beyaz' => 'eceff1', 'krem' => 'ece3d0', 'bej' => 'dccfb8', 'altın' => 'd9bd85', 'mavi' => '5b86b8', 'lacivert' => '26375c', 'turkuaz' => '49aeb0', 'yeşil' => '6f9a7e', 'mint' => 'a9d8c4', 'mor' => '8d7bb5', 'lila' => 'b9a8d8', 'pembe' => 'e3a9b5', 'burgonya' => '6d2636', 'bordo' => '6d2636', 'kırmızı' => 'b5313c', 'turuncu' => 'e07b3a', 'sarı' => 'e8c95a', 'kahve' => '6e5342', 'bronz' => '9c7a58', 'antrasit' => '3a3f45'];

	public static function hex(string $r): string
	{
		$r = mb_strtolower(strtr($r, ['I' => 'ı', 'İ' => 'i']));
		foreach (self::RENK AS $k => $h)
		{
			if (mb_strpos($r, $k) !== false)
			{
				return $h;
			}
		}
		return '5f6b7a';
	}

	public static function ton(string $h, int $f): string
	{
		return '#' . implode('', array_map(fn($x) => sprintf('%02x', max(0, min(255, hexdec($x) + $f))), str_split($h, 2)));
	}

	/** @param bool $cift arka ve ön yüz yan yana */
	public static function svg(array $u, string $renk, bool $cift = false): string
	{
		$h = self::hex($renk);
		[$k, $a] = [self::ton($h, -38), self::ton($h, 14)];
		$ad = htmlspecialchars(preg_replace('~\s*\(.*$~', '', $u['model'])) . ' çizimi';
		if ($u['tur'] === 'laptop')
		{
			return '<svg viewBox="0 0 150 100" role="img" aria-label="' . $ad . '"><rect x="22" y="8" width="106" height="70" rx="5" fill="#16191d"/><rect x="26" y="12" width="98" height="61" rx="2" fill="#1d4f91"/><path d="M26 58 60 34l26 20 38-26v45H26z" fill="#3f8ad6"/><path d="M26 73V62l30-14 34 14 34-10v21z" fill="#0f2f5c"/><path d="M8 78h134l-6 9a5 5 0 0 1-4 2H18a5 5 0 0 1-4-2z" fill="' . $a . '"/><path d="M8 78h134v3H8z" fill="' . $k . '"/></svg>';
		}
		if ($u['tur'] === 'masaustu')
		{
			return !empty($u['s']['aio'])
				? '<svg viewBox="0 0 150 100" role="img" aria-label="' . $ad . '"><rect x="16" y="6" width="118" height="70" rx="4" fill="#16191d"/><rect x="20" y="10" width="110" height="60" fill="#1d4f91"/><path d="M20 56 56 32l28 20 46-26v44H20z" fill="#3f8ad6"/><path d="M66 76h18l4 14H62z" fill="' . $k . '"/><rect x="48" y="89" width="54" height="5" rx="2" fill="' . $a . '"/></svg>'
				: '<svg viewBox="0 0 150 100" role="img" aria-label="' . $ad . '"><rect x="48" y="4" width="54" height="90" rx="4" fill="#1b1f25"/><rect x="53" y="9" width="44" height="80" rx="2" fill="#2a313a"/><g fill="none" stroke-width="3"><circle cx="75" cy="27" r="12" stroke="#36c5f0"/><circle cx="75" cy="53" r="12" stroke="#a66bff"/><circle cx="75" cy="77" r="8" stroke="#ff5d8f"/></g></svg>';
		}
		$en = ($u['s']['en'] ?? 0) > 55 ? min(90, $u['s']['en']) : 75;
		$boy = ($u['s']['boy'] ?? 0) > 120 ? min(180, $u['s']['boy']) : 161;
		$n = max(1, min(4, (int) ($u['s']['kamera'] ?? 2)));
		$e = $en > $boy * .7 ? $boy * .47 : $en;
		$oran = 100 / 180;
		[$w, $y] = [round($e * $oran, 1), round($boy * $oran, 1)];
		$ust = round(100 - $y, 1) / 2 + 1;
		$elma = $u['marka'] === 'Apple';
		$ark = function (float $x) use ($w, $y, $ust, $a, $k, $n, $elma): string
		{
			$s = '<rect x="' . $x . '" y="' . $ust . '" width="' . $w . '" height="' . $y . '" rx="6.500" fill="' . $a . '" stroke="' . $k . '" stroke-width="1.200"/>';
			$daire = fn(float $cx, float $cy) => '<circle cx="' . $cx . '" cy="' . $cy . '" r="4.200" fill="#14171b" stroke="' . $k . '"/><circle cx="' . $cx . '" cy="' . $cy . '" r="1.700" fill="#35507a"/>';
			if ($elma)
			{
				$s .= '<rect x="' . ($x + 3) . '" y="' . ($ust + 3) . '" width="' . ($n > 2 ? $w - 6 : 20) . '" height="20" rx="6" fill="' . $k . '" opacity=".35"/>';
				$yer = [[8.5, 8.5], [8.5, 18], [17.5, 13.2]];
			}
			else
			{
				$yer = [[8.5, 10], [8.5, 21], [8.5, 32], [18.5, 15.5]];
			}
			foreach (array_slice($yer, 0, $n) AS [$px, $py])
			{
				$s .= $daire($x + $px, $ust + $py);
			}
			return $s;
		};
		$on = fn(float $x) => '<rect x="' . $x . '" y="' . $ust . '" width="' . $w . '" height="' . $y . '" rx="6.500" fill="#14171b" stroke="' . $k . '" stroke-width="1.200"/><rect x="' . ($x + 1.8) . '" y="' . ($ust + 1.8) . '" width="' . ($w - 3.6) . '" height="' . ($y - 3.6) . '" rx="5" fill="#1d4f91"/><path d="M' . ($x + 1.8) . ' ' . ($ust + $y * .62) . 'l' . round(($w - 3.6) * .45, 1) . '-18 ' . round(($w - 3.6) * .55, 1) . ' 24v' . round($y * .2, 1) . 'h-' . ($w - 3.6) . 'z" fill="#3f8ad6"/>' . ($elma ? '<rect x="' . ($x + $w / 2 - 5) . '" y="' . ($ust + 4) . '" width="10" height="3" rx="1.500" fill="#0b0d10"/>' : '<circle cx="' . ($x + $w / 2) . '" cy="' . ($ust + 5.5) . '" r="1.500" fill="#0b0d10"/>');
		$g = $cift ? $w * 1.62 + 4 : $w + 4;
		return '<svg viewBox="0 0 ' . round($g, 1) . ' 102" role="img" aria-label="' . $ad . '">' . $ark(2) . ($cift ? $on(round($w * .62, 1) + 2) : '') . '</svg>';
	}

	/** Fiyat geçmişi çizgisi */
	public static function gecmis(array $g): string
	{
		$f = array_column($g, 1);
		[$az, $cok] = [min($f), max($f)];
		$n = [];
		foreach ($f AS $i => $x)
		{
			$n[] = round(4 + $i * 192 / (count($f) - 1), 1) . ',' . round(36 - ($x - $az) * 30 / max(1, $cok - $az), 1);
		}
		return '<svg viewBox="0 0 200 40" role="img" aria-label="Fiyat geçmişi" preserveAspectRatio="none"><polyline points="' . implode(' ', $n) . '" fill="none" stroke="#1d4f91" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
	}
}
