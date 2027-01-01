<?php

namespace TekBilgin\Urun;

/**
 * Konunun üstündeki cihaz kartı, XenForo'nun özel konu alanlarıyla düzenlenir.
 * Alanlar kartın o anki değerleriyle doldurulur; elle değiştirilen değer (veri.el) mağazadan gelene üstün tutulur, alan boşaltılınca kendiliğinden gelen değere dönülür.
 */
class Alan
{
	/** alan => [başlık, kart satırı, simge, tür, sayı ölçüsü, karşılaştırma tablosundaki adı, açıklama] */
	const ALAN = [
		'tbc_model' => ['Cihaz: Model adı', '', '', '', '', '', 'Kartın başlığı.'],
		'tbc_resim' => ['Cihaz: Resim adresi', '', '', '', '', '', 'Başka bir resim için adresini yapıştırın (jpg, png, webp). Kart, liste ve kapak birkaç saniye içinde yenilenir.'],
		'tbc_fiyat' => ['Cihaz: Fiyat (TL)', '', '', '', '', '', 'Değiştirirseniz sizin fiyatınız gösterilir. Boş bırakırsanız mağaza fiyatı her gün kendiliğinden yenilenir.'],
		'tbc_magaza' => ['Cihaz: Satış bağlantısı', '', '', '', '', '', 'Yeşil düğmenin gideceği adres.'],
		'tbc_ekran' => ['Cihaz: Ekran', 'Ekran', 'monitor', '', '', '', ''],
		'tbc_islemci' => ['Cihaz: İşlemci', 'İşlemci', 'cpu', '', '', 'İşlemci', ''],
		'tbc_kart' => ['Cihaz: Ekran kartı', 'Ekran kartı', 'gamepad-2', 'pc', '', 'Ekran kartı', ''],
		'tbc_bellek' => ['Cihaz: Bellek', 'Bellek', 'memory-stick', '', 'ram', 'RAM', ''],
		'tbc_depo' => ['Cihaz: Depolama', 'Depolama', 'hard-drive', 'pc', '', 'Depolama', ''],
		'tbc_kamera' => ['Cihaz: Arka kamera', 'Arka kamera', 'camera', 'telefon', 'mp', 'Arka kamera', ''],
		'tbc_batarya' => ['Cihaz: Batarya', 'Batarya', 'battery-charging', 'telefon', 'mah', 'Batarya', ''],
		'tbc_sarj' => ['Cihaz: Hızlı şarj', 'Hızlı şarj', 'zap', 'telefon', 'watt', 'Hızlı şarj', ''],
		'tbc_agirlik' => ['Cihaz: Ağırlık', 'Ağırlık', 'package', 'pc', 'kg', 'Ağırlık', ''],
	];

	protected static bool $sus = false;

	/** Alanları kurar ve cihaz bölümlerine bağlar; yalnız kurucu ve moderatör düzenler */
	public static function kur(): void
	{
		$db = \XF::db();
		$n = 0;
		foreach (self::ALAN AS $id => $a)
		{
			$f = \XF::em()->find('XF:ThreadField', $id) ?: \XF::em()->create('XF:ThreadField');
			if (!$f->exists())
			{
				$f->field_id = $id;
				$f->field_type = 'textbox';
				$f->display_order = 900 + 10 * $n;
				$f->max_length = $id === 'tbc_resim' || $id === 'tbc_magaza' ? 500 : 150;
				$f->match_type = $id === 'tbc_resim' || $id === 'tbc_magaza' ? 'url' : 'none';
				$f->editable_user_group_ids = [3, 4];
				foreach ([[$f->getMasterPhrase(true), $a[0]], [$f->getMasterPhrase(false), $a[6]]] AS [$p, $y])
				{
					$p->phrase_text = $y;
					$f->addCascadedSave($p);
				}
				$f->save();
			}
			$n++;
			$b = array_keys(array_filter(Urun::bolumler(), fn($x) => $x[1] !== '-' && ($a[3] === '' || ($a[3] === 'telefon') === ($x[0] === 'telefon'))));
			\XF::repository('XF:ForumField')->updateFieldAssociations($f, $b);
		}
		// Değerler kartta gösterilir; XenForo'nun ayrıca yazmaması için gösterim yeri bilerek boşta bırakılır
		\XF::triggerRunOnce();
		$db->query("UPDATE xf_thread_field SET display_group = 'tb_kart' WHERE field_id LIKE 'tbc\\_%'");
		// Bellekteki eski kayıtlar önbelleğe yazılmasın
		\XF::em()->clearEntityCache('XF:ThreadField');
		\XF::repository('XF:ThreadField')->rebuildFieldCache();
	}

	public static function kaldir(): void
	{
		foreach (array_keys(self::ALAN) AS $id)
		{
			if ($f = \XF::em()->find('XF:ThreadField', $id))
			{
				\XF::db()->update('xf_thread_field', ['display_group' => 'before'], 'field_id = ?', $id);
				$f->delete(false);
			}
		}
	}

	/** Mağazadan gelen değerler; elle yapılan değişiklikler katılmaz */
	protected static function oz(array $h): array
	{
		$v = json_decode($h['veri'], true) ?: [];
		$h['el'] = [];
		$h += ['grup' => $v['grup'] ?? [], 's' => $v['s'] ?? []];
		$k = array_column(Urun::kisa($h), 1, 2);
		$r = ['tbc_model' => $h['model'], 'tbc_fiyat' => $h['fiyat'] ? (string) $h['fiyat'] : '',
			'tbc_magaza' => (string) \XF::db()->fetchOne('SELECT adres FROM xf_tb_urun_kaynak WHERE urun_id = ? AND fiyat > 0 ORDER BY stok DESC, fiyat LIMIT 1', $h['urun_id'])];
		foreach (self::ALAN AS $id => $a)
		{
			$a[1] !== '' && isset($k[$a[1]]) && $r[$id] = trim($k[$a[1]]);
		}
		return $r;
	}

	/** Konunun alanlarını kartın değerleriyle doldurur */
	public static function doldur(\XF\Entity\Thread $t): void
	{
		$h = \XF::db()->fetchRow('SELECT * FROM xf_tb_urun WHERE thread_id = ?', $t->thread_id);
		if (!$h)
		{
			return;
		}
		$el = (json_decode($h['veri'], true) ?: [])['el'] ?? [];
		$d = $el + self::oz($h);
		$c = $t->custom_fields;
		$var = array_intersect_key(self::ALAN, $c->getDefinitionSet()->getFieldDefinitions());
		self::$sus = true;
		try
		{
			$c->bulkSet(array_intersect_key($d, $var), array_keys($var), 'admin', true);
			$t->saveIfChanged();
		}
		finally
		{
			self::$sus = false;
		}
	}

	/** Konu kaydedilince elle değiştirilen alanlar karta işlenir */
	public static function kaydedildi(\XF\Entity\Thread $t): void
	{
		if (self::$sus || !$t->isChanged('custom_fields') || !isset(Urun::bolumler()[$t->node_id]))
		{
			return;
		}
		$db = \XF::db();
		$h = $db->fetchRow('SELECT * FROM xf_tb_urun WHERE thread_id = ?', $t->thread_id);
		if (!$h)
		{
			return;
		}
		$v = json_decode($h['veri'], true) ?: [];
		$eski = $v['el'] ?? [];
		$oz = self::oz($h);
		$el = [];
		foreach (array_keys(self::ALAN) AS $id)
		{
			$d = trim((string) ($t->custom_fields[$id] ?? ''));
			if ($id === 'tbc_fiyat')
			{
				$d = preg_replace('~[.,]\d{1,2}$|\D~', '', $d);
			}
			if ($d !== '' && $d !== ($oz[$id] ?? ''))
			{
				$el[$id] = $d;
			}
		}
		if ($el === $eski)
		{
			return;
		}
		$v['el'] = $el;
		$db->update('xf_tb_urun', ['veri' => json_encode($v, JSON_UNESCAPED_UNICODE)], 'urun_id = ?', $h['urun_id']);
		$resim = $el['tbc_resim'] ?? '';
		$fark = fn(array $x) => array_diff_key($x, ['tbc_fiyat' => 1, 'tbc_magaza' => 1]);
		$kapak = $fark($el) !== $fark($eski);
		\XF::runLater(function () use ($h, $resim, $eski, $kapak, $t)
		{
			try
			{
				if ($resim !== '' && $resim !== ($eski['tbc_resim'] ?? ''))
				{
					Foto::adresten($h, $resim) || \XF::logError('Tek Cihaz: resim alınamadı, eskisi duruyor: ' . $resim);
				}
				else if ($resim === '' && isset($eski['tbc_resim']))
				{
					Foto::geriAl($h);
				}
				Urun::tazele();
				$kapak && Bot::kapak((int) $h['urun_id']);
				// Boşaltılan alan yeniden kendiliğinden gelen değeri gösterir
				self::doldur($t);
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Tek Cihaz alanları: ');
			}
		});
	}

	/** Elle verilen değerleri cihaz kaydına uygular */
	public static function uygula(array $u): array
	{
		$el = $u['el'];
		$u['asil'] = $u['model'];
		isset($el['tbc_model']) && $u['model'] = $el['tbc_model'];
		if (isset($el['tbc_fiyat']))
		{
			$u['fiyat'] = (int) $el['tbc_fiyat'];
			$u['stok'] = 1;
		}
		foreach (self::ALAN AS $id => $a)
		{
			if (!isset($el[$id]))
			{
				continue;
			}
			$a[4] !== '' && preg_match('~\d+(?:[.,]\d+)?~', $el[$id], $m) && $u['s'][$a[4]] = (float) str_replace(',', '.', $m[0]);
			foreach ($a[5] === '' ? [] : $u['grup'] AS $g => $l)
			{
				isset($l[$a[5]]) && $u['grup'][$g][$a[5]] = $el[$id];
			}
		}
		return $u;
	}

	/** Kart satırlarında elle verilen değerler */
	public static function satir(array $l, array $el): array
	{
		foreach (self::ALAN AS $id => $a)
		{
			if ($a[1] === '' || !isset($el[$id]))
			{
				continue;
			}
			$n = array_search($a[1], array_column($l, 2), true);
			$l[$n === false ? count($l) : $n] = [$a[2], $el[$id], $a[1]];
		}
		return $l;
	}
}
