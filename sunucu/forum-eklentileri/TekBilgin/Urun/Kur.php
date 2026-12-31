<?php

namespace TekBilgin\Urun;

/** Bölümleri, ayarları ve ana sayfa sekmesini kurar. İkinci kez çağrılırsa var olanlara dokunmaz. */
class Kur
{
	/** @param array $marka tür => [bölüm adı => [marka, simge, açıklama]] */
	public static function bolumler(int $sira = 350): array
	{
		if (Urun::bolumler())
		{
			return [];
		}
		$db = \XF::db();
		$simge = fn(string $ad) => (string) $db->fetchOne('SELECT tb_simge FROM xf_node WHERE title LIKE ? AND tb_simge <> \'\' LIMIT 1', $ad);
		$t = ' telefonların teknik özellikleri, güncel Türkiye fiyatları, satış bağlantıları ve rakipleriyle karşılaştırması.';
		$l = [
			['Yeni Mobil Cihazlar', 'Yeni çıkan telefonların özellikleri, fiyatları ve karşılaştırmaları. Markanızı seçin, modelleri yan yana inceleyin.', 'telefon', [
				['Samsung', 'Samsung', $simge('Samsung')], ['iPhone', 'Apple', $simge('İphone')], ['Xiaomi', 'Xiaomi', $simge('Xiaomi')], ['Honor', 'Honor', $simge('Honor')], ['Vivo', 'Vivo', 'fad fa-mobile-android'], ['Oppo', 'Oppo', $simge('Oppo')],
				['Huawei', 'Huawei', $simge('Huawei')], ['Tecno', 'Tecno', 'fad fa-mobile'], ['General Mobile', 'General Mobile', 'fad fa-mobile-alt'], ['Diğer', '*', $simge('Diğer Markalar')]]],
			['Yeni Bilgisayarlar', 'Yeni laptop ve masaüstü bilgisayarların özellikleri, fiyatları ve karşılaştırmaları.', 'bilgisayar', [
				['Laptop', 'laptop', 'fad fa-laptop'], ['Masaüstü', 'masaustu', 'fad fa-desktop']]],
		];
		$ay = [];
		$say = 0;
		foreach ($l AS [$ad, $ac, $tur, $alt])
		{
			$k = self::dugum('Category', $ad, $ac, 0, $sira + 10 * $say++, '');
			$ay[] = $k . '=' . $tur . '|-';
			foreach ($alt AS $n => [$a, $m, $s])
			{
				$ac = $tur === 'telefon' ? ($m === '*' ? 'Realme, Motorola, Google ve öteki markaların' . $t : $a . $t) : ($m === 'laptop' ? 'Yeni laptopların işlemci, ekran kartı, bellek ve ekran özellikleri, güncel fiyatları ve karşılaştırması.' : 'Hepsi bir arada ve hazır sistem masaüstü bilgisayarların özellikleri, fiyatları ve karşılaştırması.');
				$ay[] = self::dugum('Forum', $a, $ac, $k, ($n + 1) * 100, $s) . '=' . ($tur === 'telefon' ? 'telefon|' . $m : $m . '|');
			}
		}
		$r = \XF::repository('XF:Option');
		$r->updateOption('tbUrBolum', implode("\n", $ay));
		$no = array_map('intval', $ay);
		return $no;
	}

	protected static function dugum(string $tur, string $ad, string $ac, int $ust, int $sira, string $simge): int
	{
		if ($v = (int) \XF::db()->fetchOne('SELECT node_id FROM xf_node WHERE title = ? AND parent_node_id = ? AND node_type_id = ?', [$ad, $ust, $tur]))
		{
			return $v;
		}
		$n = \XF::em()->create('XF:Node');
		$n->bulkSet(['node_type_id' => $tur, 'title' => $ad, 'description' => $ac, 'parent_node_id' => $ust, 'display_order' => $sira]);
		$n->isValidColumn('tb_simge') && $n->tb_simge = $simge;
		$d = $n->getDataRelationOrDefault(false);
		$n->addCascadedSave($d);
		$n->save();
		// Ağaç sırası hesaplanmadan altına bölüm eklenemez
		\XF::triggerRunOnce();
		return $n->node_id;
	}

	/** Tek Vitrin kuruluysa "Yeni Cihazlar" sekmesi; öteki konu sekmelerinden bu bölümler çıkarılır, Konu Botu buralara yazmaz */
	public static function vitrin(array $no, int $sira): void
	{
		$db = \XF::db();
		foreach ($db->fetchAll("SELECT sekme_id, ayar FROM xf_tb_vitrin WHERE tur NOT LIKE 'uye\\_%'") AS $s)
		{
			$a = json_decode($s['ayar'], true) ?: [];
			if (($a['kapsam'] ?? '') === 'haric')
			{
				$a['bolum'] = array_values(array_unique(array_merge($a['bolum'] ?? [], $no)));
				$db->update('xf_tb_vitrin', ['ayar' => json_encode($a)], 'sekme_id = ?', $s['sekme_id']);
			}
		}
		$db->insert('xf_tb_vitrin', ['tur' => 'yeni_konu', 'baslik' => 'Yeni Cihazlar', 'simge' => 'fad fa-mobile-android', 'sira' => $sira, 'aktif' => 1, 'ayar' => json_encode(['kapsam' => 'yalniz', 'bolum' => $no, 'onek' => [], 'gun' => 0, 'adet' => 0, 'kim' => 'hepsi', 'kapali' => 0])]);
		if (isset(\XF::options()->tbKbHaric))
		{
			\XF::repository('XF:Option')->updateOption('tbKbHaric', trim(\XF::options()->tbKbHaric . ',' . implode(',', $no), ','));
		}
	}
}
