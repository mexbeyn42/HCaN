<?php

namespace TekBilgin\Urun;

/** Cihaz kayıtları: okuma, fiyat, bölüm ve karşılaştırma verisi */
class Urun
{
	const TUR = ['telefon' => 'Telefon', 'laptop' => 'Laptop', 'masaustu' => 'Masaüstü'];

	const MAGAZA = ['Hepsiburada' => 'https://www.hepsiburada.com/ara?q=', 'Trendyol' => 'https://www.trendyol.com/sr?q=', 'Amazon' => 'https://www.amazon.com.tr/s?k=', 'n11' => 'https://www.n11.com/arama?q=', 'MediaMarkt' => 'https://www.mediamarkt.com.tr/tr/search.html?query=', 'Akakçe' => 'https://www.akakce.com/arama/?q='];

	/** Küçük yön: değer düşükse iyidir */
	const OLCU = [
		'telefon' => ['fiyat' => ['Fiyat', -1], 'ekran' => ['Ekran boyutu', 0], 'hz' => ['Yenileme hızı', 1], 'ram' => ['RAM', 1], 'mah' => ['Batarya', 1], 'watt' => ['Hızlı şarj', 1], 'mp' => ['Arka kamera', 0], 'onmp' => ['Ön kamera', 0], 'gram' => ['Ağırlık', -1], 'kalin' => ['Kalınlık', -1]],
		'laptop' => ['fiyat' => ['Fiyat', -1], 'ekran' => ['Ekran boyutu', 0], 'hz' => ['Yenileme hızı', 1], 'ram' => ['RAM', 1], 'depo' => ['Depolama', 1], 'vram' => ['Ekran kartı belleği', 1], 'cekirdek' => ['Çekirdek', 1], 'kg' => ['Ağırlık', -1]],
		'masaustu' => ['fiyat' => ['Fiyat', -1], 'ram' => ['RAM', 1], 'depo' => ['Depolama', 1], 'vram' => ['Ekran kartı belleği', 1], 'cekirdek' => ['Çekirdek', 1]],
	];

	protected static ?array $bolum = null;

	/** Bölüm numarası => tür|marka. Ayarda "19=telefon|Samsung" satırları. */
	public static function bolumler(): array
	{
		if (self::$bolum === null)
		{
			self::$bolum = [];
			foreach (preg_split('~\s*[\n;]\s*~', trim((string) (\XF::options()->tbUrBolum ?? ''))) AS $s)
			{
				if (preg_match('~^(\d+)\s*=\s*(\w+)\|?(.*)$~u', $s, $m))
				{
					self::$bolum[(int) $m[1]] = [$m[2], trim($m[3])];
				}
			}
		}
		return self::$bolum;
	}

	public static function bolumBul(string $tur, string $marka): int
	{
		$diger = 0;
		foreach (self::bolumler() AS $id => [$t, $m])
		{
			if ($t === $tur && $m !== '-' && ($m === '' || strcasecmp($m, $marka) === 0))
			{
				return $id;
			}
			$diger = $t === $tur && $m === '*' ? $id : $diger;
		}
		return $diger;
	}

	/** Okunan sayfayı kaydeder. @return int ürün numarası */
	public static function kaydet(array $k, ?array $r): int
	{
		$db = \XF::db();
		if (!$r)
		{
			$db->update('xf_tb_urun_kaynak', ['bakis' => \XF::$time, 'hata' => min(100, $k['hata'] + 1), 'stok' => 0], 'kaynak_id = ?', $k['kaynak_id']);
			$k['urun_id'] && self::fiyatYenile((int) $k['urun_id']);
			return 0;
		}
		$id = (int) ($k['urun_id'] ?: $db->fetchOne('SELECT urun_id FROM xf_tb_urun WHERE anahtar = ?', $r['anahtar']));
		if (!$id)
		{
			$db->insert('xf_tb_urun', ['anahtar' => $r['anahtar'], 'tur' => $k['tur'], 'marka' => mb_substr($r['marka'], 0, 40), 'model' => mb_substr($r['model'], 0, 150), 'sku' => $r['sku'], 'veri' => json_encode(['grup' => $r['grup'], 's' => $r['s'], 'gecmis' => []], JSON_UNESCAPED_UNICODE)]);
			$id = (int) $db->lastInsertId();
		}
		$db->update('xf_tb_urun_kaynak', ['urun_id' => $id, 'renk' => $r['renk'], 'surum' => $r['surum'], 'fiyat' => $r['fiyat'], 'stok' => $r['stok'], 'bakis' => \XF::$time, 'hata' => 0], 'kaynak_id = ?', $k['kaynak_id']);
		$db->query('UPDATE xf_tb_urun SET sku = GREATEST(sku, ?) WHERE urun_id = ?', [$r['sku'], $id]);
		self::fiyatYenile($id);
		return $id;
	}

	/** Cihazın fiyatı, stoktaki en ucuz sürümünün fiyatıdır; değişince geçmişe yazılır */
	public static function fiyatYenile(int $id): void
	{
		$db = \XF::db();
		$u = $db->fetchRow('SELECT fiyat, stok, veri, thread_id FROM xf_tb_urun WHERE urun_id = ?', $id);
		$f = (int) $db->fetchOne('SELECT MIN(fiyat) FROM xf_tb_urun_kaynak WHERE urun_id = ? AND stok = 1 AND fiyat > 0', $id);
		$y = ['stok' => (int) ($f > 0), 'fiyat_tarih' => \XF::$time];
		if ($f && $f !== (int) $u['fiyat'])
		{
			$v = json_decode($u['veri'], true);
			$g = array_values(array_filter($v['gecmis'] ?? [], fn($x) => $x[0] !== date('d.m.Y')));
			$g[] = [date('d.m.Y'), $f];
			$v['gecmis'] = array_slice($g, -40);
			$y += ['fiyat' => $f, 'veri' => json_encode($v, JSON_UNESCAPED_UNICODE)];
		}
		$db->update('xf_tb_urun', $y, 'urun_id = ?', $id);
		// Düzenleme ekranındaki alanlar eski fiyatta kalırsa ilk kayıtta elle girilmiş sayılır
		if ($u['thread_id'] && ($t = \XF::em()->find('XF:Thread', $u['thread_id'])))
		{
			Alan::doldur($t);
		}
	}

	protected static function ac(array $u): array
	{
		$v = json_decode($u['veri'], true) ?: [];
		unset($u['veri']);
		$u += ['grup' => $v['grup'] ?? [], 's' => $v['s'] ?? [], 'gecmis' => $v['gecmis'] ?? [], 'el' => $v['el'] ?? [], 'kaynakca' => $v['kaynakca'] ?? []];
		return Alan::uygula($u);
	}

	public static function bir(int $id): ?array
	{
		$u = \XF::db()->fetchRow('SELECT * FROM xf_tb_urun WHERE urun_id = ?', $id);
		return $u ? self::ac($u) : null;
	}

	/** Yayındaki bütün cihazların kısa listesi; 10 dakika sunucu belleğinde durur */
	public static function liste(string $tur = '', bool $taze = false): array
	{
		static $l = null;
		$a = 'tburun:l3:' . \XF::config('db')['dbname'];
		if ($taze)
		{
			$l = null;
			apcu_delete($a);
		}
		if ($l === null && !is_array($l = apcu_fetch($a)))
		{
			$l = [];
			foreach (\XF::db()->fetchAll("SELECT u.*, t.title FROM xf_tb_urun u INNER JOIN xf_thread t ON t.thread_id = u.thread_id AND t.discussion_state = 'visible' WHERE u.durum = 'yayinda' ORDER BY u.yayin DESC, u.urun_id DESC") AS $u)
			{
				$x = self::ac($u);
				unset($x['grup'], $x['gecmis'], $x['anahtar']);
				$l[(int) $u['urun_id']] = $x + ['kisa' => self::kisa($x)];
			}
			apcu_store($a, $l, 600);
		}
		return $tur === '' ? $l : array_filter($l, fn($u) => $u['tur'] === $tur || ($tur === 'bilgisayar' && $u['tur'] !== 'telefon'));
	}

	/** Kartta ve listede görünen 4-6 kısa özellik: [simge, yazı, açıklama] */
	public static function kisa(array $u): array
	{
		$s = $u['s'];
		$n = fn($x) => rtrim(rtrim(number_format((float) $x, 2, ',', ''), '0'), ',');
		$l = $u['tur'] === 'telefon' ? [
			$s['ekran'] ? ['monitor', $n($s['ekran']) . '″ ' . ($s['hz'] ? $n($s['hz']) . ' Hz' : ''), 'Ekran'] : null,
			$s['cpu'] ? ['cpu', $s['cpu'], 'İşlemci'] : null,
			$s['ram'] ? ['memory-stick', $n($s['ram']) . ' GB RAM', 'Bellek'] : null,
			$s['mp'] ? ['camera', $n($s['mp']) . ' MP', 'Arka kamera'] : null,
			$s['mah'] ? ['battery-charging', $n($s['mah']) . ' mAh', 'Batarya'] : null,
			$s['watt'] ? ['zap', $n($s['watt']) . ' W', 'Hızlı şarj'] : null,
		] : [
			['cpu', $s['cpu'], 'İşlemci'],
			$s['gpu'] ? ['gamepad-2', $s['gpu'] . ($s['vram'] ? ' ' . $n($s['vram']) . ' GB' : ''), 'Ekran kartı'] : null,
			['memory-stick', Oku::gbYaz($s['ram']) . ' RAM', 'Bellek'],
			['hard-drive', Oku::gbYaz($s['depo']), 'Depolama'],
			$s['ekran'] ? ['monitor', $n($s['ekran']) . '″ ' . ($s['hz'] ? $n($s['hz']) . ' Hz' : ''), 'Ekran'] : null,
			$s['kg'] ? ['package', $n($s['kg']) . ' kg', 'Ağırlık'] : null,
		];
		return Alan::satir(array_values(array_filter($l)), $u['el'] ?? []);
	}

	/** Konunun başındaki kart */
	public static function kart(\XF\Entity\Thread $t): array
	{
		if (!isset(self::bolumler()[$t->node_id]))
		{
			return [];
		}
		$u = \XF::db()->fetchRow('SELECT * FROM xf_tb_urun WHERE thread_id = ?', $t->thread_id);
		if (!$u)
		{
			return [];
		}
		$u = self::ac($u);
		$u['kisa'] = self::kisa($u);
		$u['cizim'] = Foto::html($u, true);
		$u['kaynak'] = \XF::db()->fetchAll('SELECT adres, renk, surum, fiyat, stok FROM xf_tb_urun_kaynak WHERE urun_id = ? AND fiyat > 0 ORDER BY stok DESC, fiyat LIMIT 12', $u['urun_id']);
		$u['adres'] = $u['el']['tbc_magaza'] ?? $u['kaynak'][0]['adres'] ?? '';
		$u['vatan'] = strpos($u['adres'], '.vatanbilgisayar.com/') !== false;
		$u['elFiyat'] = isset($u['el']['tbc_fiyat']);
		$ara = preg_replace('~[(),]+~', ' ', $u['model']);
		$u['magaza'] = array_map(fn($x) => $x . rawurlencode(trim(preg_replace('~\s+~', ' ', $ara))), self::MAGAZA);
		$u['rakip'] = array_map(fn($r) => $r + ['kars' => self::karsAdres([$u, $r]), 'kisaAd' => trim(preg_replace(['~\s*\(.*$~', '~^(?:' . preg_quote($r['marka'], '~') . '|Samsung Galaxy|Xiaomi)\s+~i'], '', $r['model']))], self::rakip($u, 3));
		$g = $u['gecmis'];
		$u['dusuk'] = $g ? min(array_column($g, 1)) : 0;
		$u['foto'] = Foto::dosya($u) !== '';
		$u['cizgi'] = count($g) > 1 ? Cizim::gecmis($g) : '';
		$u['ld'] = self::ld($u, $t);
		return $u;
	}

	protected static function ld(array $u, \XF\Entity\Thread $t): string
	{
		$url = \XF::app()->router('public')->buildLink('canonical:threads', $t);
		$l = ['@context' => 'https://schema.org', '@type' => 'Product', 'name' => $u['model'], 'url' => $url, 'category' => self::TUR[$u['tur']], 'description' => $u['model'] . ': ' . implode(', ', array_column($u['kisa'], 1)) . '.'];
		$u['marka'] !== 'Toplama PC' && $l['brand'] = ['@type' => 'Brand', 'name' => $u['marka']];
		if ($t->FirstPost && $t->FirstPost->attach_count && ($a = $t->FirstPost->Attachments->first()))
		{
			$l['image'] = \XF::app()->router('public')->buildLink('canonical:attachments', $a);
		}
		$p = [];
		foreach (array_slice(array_merge([], ...array_values($u['grup'])), 0, 30) AS $a => $d)
		{
			$p[] = ['@type' => 'PropertyValue', 'name' => $a, 'value' => $d];
		}
		$l['additionalProperty'] = $p;
		if ($u['stok'] && $u['fiyat'])
		{
			$l['offers'] = ['@type' => 'Offer', 'price' => $u['fiyat'], 'priceCurrency' => 'TRY', 'availability' => 'https://schema.org/InStock', 'url' => $u['adres']] + ($u['vatan'] ? ['seller' => ['@type' => 'Organization', 'name' => 'Vatan Bilgisayar']] : []);
		}
		return json_encode($l, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP);
	}

	/** Aynı türde fiyatı en yakın yayındaki cihazlar */
	public static function rakip(array $u, int $adet): array
	{
		$l = array_filter(self::liste($u['tur']), fn($x) => (int) $x['urun_id'] !== (int) $u['urun_id'] && $x['fiyat']);
		// Fiyatı bilinmeyen cihaza aynı markanın modelleri önerilir
		usort($l, $u['fiyat'] ? fn($a, $b) => abs($a['fiyat'] - $u['fiyat']) <=> abs($b['fiyat'] - $u['fiyat']) : fn($a, $b) => ($b['marka'] === $u['marka']) <=> ($a['marka'] === $u['marka']));
		return array_slice($l, 0, $adet);
	}

	public static function renk(array $u): string
	{
		static $r = [];
		return $r[$u['urun_id']] ??= (string) \XF::db()->fetchOne("SELECT renk FROM xf_tb_urun_kaynak WHERE urun_id = ? AND renk <> '' ORDER BY stok DESC, kaynak_id DESC LIMIT 1", $u['urun_id']);
	}

	/** İki ya da üç cihazın tek adresi: numaralar küçükten büyüğe */
	public static function karsAdres(array $l): string
	{
		usort($l, fn($a, $b) => $a['urun_id'] <=> $b['urun_id']);
		$ad = implode('-ve-', array_map(fn($u) => \XF::app()->router('public')->prepareStringForUrl(preg_replace('~\s*\(.*$~', '', $u['model']), true), $l));
		return mb_substr($ad, 0, 120) . '_' . implode('_', array_column($l, 'urun_id'));
	}

	public static function kars(string $s): string
	{
		return \XF::app()->router('public')->buildLink('cihaz-karsilastir', ['cift' => $s]);
	}

	/** Liste, şerit ve misafir sayfaları hemen yenilensin */
	public static function tazele(): void
	{
		self::liste('', true);
		foreach (new \APCUIterator('/^tburun:s\d/') AS $k)
		{
			apcu_delete($k['key']);
		}
	}

	/** Bölüm ve kategori sayfasının üstünde kayan şerit */
	public static function serit(int $bolum): array
	{
		$t = self::bolumler()[$bolum][0] ?? '';
		$t = $t === 'telefon' ? $t : ($t === '' ? '' : 'bilgisayar');
		$l = $t === '' ? [] : array_slice(self::liste($t), 0, 16, true);
		if (count($l) < 3)
		{
			return [];
		}
		$a = 'tburun:s5:' . $t . key($l) . count($l);
		$c = apcu_fetch($a);
		if (!is_array($c))
		{
			$c = array_map(fn($u) => Foto::html($u), $l);
			apcu_store($a, $c, 3600);
		}
		foreach ($l AS $i => &$u)
		{
			$u['cizim'] = $c[$i] ?? '';
			$u['kisaAd'] = preg_replace('~\s*\(.*$~', '', $u['model']);
		}
		return ['tur' => $t, 'l' => $l, 'sure' => count($l) * 5];
	}

	/** Karşılaştırma tablosu */
	public static function tablo(array $l): array
	{
		$tur = $l[0]['tur'];
		$iyi = [];
		foreach (self::OLCU[$tur] AS $k => [$ad, $yon])
		{
			$d = array_map(fn($u) => (float) ($k === 'fiyat' ? ($u['stok'] ? $u['fiyat'] : 0) : ($u['s'][$k] ?? 0)), $l);
			$dolu = array_filter($d);
			if ($yon && count($dolu) === count($l) && count(array_unique($dolu)) > 1)
			{
				$en = $yon > 0 ? max($d) : min($d);
				$iyi[$ad] = array_map(fn($x) => $x === $en, $d);
			}
		}
		$r = [];
		foreach (Oku::ALAN[$tur === 'telefon' ? 'telefon' : 'bilgisayar'] AS $g => $a)
		{
			foreach (array_unique(array_values($a)) AS $ad)
			{
				$h = array_map(fn($u) => (string) ($u['grup'][$g][$ad] ?? ''), $l);
				if (array_filter($h))
				{
					$hucre = [];
					foreach ($h AS $n => $x)
					{
						$hucre[] = ['yazi' => $x === '' ? 'Belirtilmemiş' : $x, 'iyi' => !empty($iyi[$ad][$n])];
					}
					$r[$g][] = ['ad' => $ad, 'h' => $hucre, 'ayni' => count(array_unique($h)) === 1];
				}
			}
		}
		return [$r, $iyi];
	}
}
