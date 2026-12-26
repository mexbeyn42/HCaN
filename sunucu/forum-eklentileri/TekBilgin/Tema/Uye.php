<?php

namespace TekBilgin\Tema;

/** Profildeki "Kullandıkları" kartları (XenForo üye alanları; üye hesap ayrıntılarından kendisi doldurur) ve kurucunun üyeye verdiği altın yıldız (xf_tb_yildiz). */
class Uye
{
	/** alan => [başlık, açıklama, simge, renk, seçenekler (boşsa yazı kutusu)] */
	const ALAN = [
		'tb_telefon' => ['Kullandığı telefon', 'Örnek: Samsung Galaxy S24 Ultra', 'telefon', '#1f73b7', []],
		'tb_arayuz' => ['ROM veya arayüz', 'Örnek: One UI 8, HyperOS, Noble ROM', 'arayuz', '#5a4a9c', []],
		'tb_hat' => ['Mobil hat', '', 'hat', '#0f6f93', ['turkcell' => 'Turkcell', 'vodafone' => 'Vodafone', 'turktelekom' => 'Türk Telekom', 'bimcell' => 'Bimcell', 'pttcell' => 'Pttcell', 'teknosacell' => 'Teknosacell', 'yurtdisi' => 'Yurt dışı hattı', 'diger' => 'Diğer']],
		'tb_bilgisayar' => ['Bilgisayar', '', 'bilgisayar', '#3d444d', ['windows11' => 'Windows 11', 'windows10' => 'Windows 10', 'windows_eski' => 'Eski Windows', 'mac' => 'Mac', 'linux' => 'Linux', 'chromebook' => 'Chromebook', 'yok' => 'Bilgisayar kullanmıyorum']],
		'tb_takim' => ['Tuttuğu takım', '', 'takim', '#1b7a2b', ['galatasaray' => 'Galatasaray', 'fenerbahce' => 'Fenerbahçe', 'besiktas' => 'Beşiktaş', 'trabzonspor' => 'Trabzonspor', 'milli' => 'Yalnız Milli Takım', 'adanademir' => 'Adana Demirspor', 'alanya' => 'Alanyaspor', 'altay' => 'Altay', 'amed' => 'Amedspor', 'ankaragucu' => 'Ankaragücü', 'antalya' => 'Antalyaspor', 'basaksehir' => 'Başakşehir', 'bursa' => 'Bursaspor', 'eskisehir' => 'Eskişehirspor', 'eyup' => 'Eyüpspor', 'gaziantep' => 'Gaziantep FK', 'genclerbirligi' => 'Gençlerbirliği', 'goztepe' => 'Göztepe', 'hatay' => 'Hatayspor', 'karagumruk' => 'Karagümrük', 'karsiyaka' => 'Karşıyaka', 'kasimpasa' => 'Kasımpaşa', 'kayseri' => 'Kayserispor', 'kocaeli' => 'Kocaelispor', 'konya' => 'Konyaspor', 'rize' => 'Çaykur Rizespor', 'sakarya' => 'Sakaryaspor', 'samsun' => 'Samsunspor', 'sivas' => 'Sivasspor', 'diger' => 'Diğer', 'yok' => 'Takım tutmuyorum']],
		'tb_oyun' => ['En sevdiği oyun', 'Örnek: PUBG Mobile', 'oyun', '#b3470f', []],
	];

	/** Forma renkleri */
	const RENK = ['galatasaray' => ['#a90432', '#e59a00'], 'fenerbahce' => ['#14295c', '#c79a00'], 'besiktas' => ['#111', '#777'], 'trabzonspor' => ['#7a1533', '#2f8fc4'], 'milli' => ['#d3222a', '#a5121a'], 'bursa' => ['#0b7a3b', '#0a5c2d'], 'samsun' => ['#d3222a', '#333'], 'goztepe' => ['#c79a00', '#c8102e'], 'eskisehir' => ['#c8102e', '#222'], 'kocaeli' => ['#0b7a3b', '#222'], 'sakarya' => ['#0b7a3b', '#222'], 'konya' => ['#0b7a3b', '#5f8f6f'], 'karsiyaka' => ['#0b7a3b', '#c8102e'], 'amed' => ['#0b7a3b', '#c8102e'], 'ankaragucu' => ['#14295c', '#c79a00'], 'adanademir' => ['#1463a5', '#14295c'], 'altay' => ['#111', '#777'], 'basaksehir' => ['#e0641b', '#14295c'], 'kayseri' => ['#c79a00', '#c8102e'], 'antalya' => ['#c8102e', '#a0505c'], 'sivas' => ['#c8102e', '#a0505c'], 'alanya' => ['#e07a00', '#0b7a3b'], 'rize' => ['#0b7a3b', '#1463a5'], 'gaziantep' => ['#c8102e', '#222'], 'genclerbirligi' => ['#c8102e', '#222'], 'hatay' => ['#7a1533', '#9c5a6c'], 'karagumruk' => ['#c8102e', '#222'], 'kasimpasa' => ['#14295c', '#5a76b0'], 'eyup' => ['#5a2d82', '#c79a00']];

	/** Üyenin doldurduğu kartlar */
	public static function bilgi($u): array
	{
		if (!($u instanceof \XF\Entity\User) || !$u->user_id || !$u->Profile)
		{
			return [];
		}
		$d = $u->Profile->custom_fields;
		$r = [];
		foreach (self::ALAN AS $k => $a)
		{
			$v = $d[$k] ?? '';
			if (!is_string($v) || ($v = trim($v)) === '' || $v === 'yok')
			{
				continue;
			}
			$f = $k === 'tb_takim' ? (self::RENK[$v] ?? null) : null;
			$r[] = ['ad' => $a[0], 'simge' => $a[2], 'renk' => $f ? "linear-gradient(135deg,$f[0] 50%,$f[1] 50%)" : $a[3], 'deger' => $a[4][$v] ?? $v];
		}
		return $r;
	}

	/** Üye alanlarını bir kez kurar; var olana dokunmaz, yöneticinin değişikliği korunur */
	public static function alanKur(): int
	{
		$n = 0;
		$s = 100;
		foreach (self::ALAN AS $k => $a)
		{
			$s += 10;
			if (\XF::em()->find('XF:UserField', $k))
			{
				continue;
			}
			/** @var \XF\Entity\UserField $f */
			$f = \XF::em()->create('XF:UserField');
			$f->bulkSet(['field_id' => $k, 'display_group' => 'personal', 'display_order' => $s, 'field_type' => $a[4] ? 'select' : 'textbox', 'match_type' => 'none', 'max_length' => $a[4] ? 0 : 40, 'user_editable' => 'yes', 'viewable_profile' => true]);
			if ($a[4])
			{
				$f->field_choices = $a[4];
			}
			foreach ([[true, $a[0]], [false, $a[1]]] AS $x)
			{
				$p = $f->getMasterPhrase($x[0]);
				$p->phrase_text = $x[1];
				$f->addCascadedSave($p);
			}
			$f->save();
			$n++;
		}
		return $n;
	}

	/** Yıldızı yalnız ayardaki üye (kurucu) verebilir; öbür yöneticiler veremez */
	public static function yildizVeren(): bool
	{
		$v = \XF::visitor();
		return $v->user_id && $v->user_id === (int) (\XF::options()->tbYildizVeren ?? 0);
	}

	/** Ayar denetimi: yetkiyi ancak o anda yetkili olan üye devredebilir */
	public static function ayarDenetle(&$deger, \XF\Entity\Option $ayar): bool
	{
		$eski = (int) $ayar->getExistingValue('option_value');
		if ($ayar->isInsert() || (int) $deger === $eski || \XF::visitor()->user_id === $eski)
		{
			return true;
		}
		$ayar->error('Yıldız verme yetkisini yalnız şu anda yetkili olan üye değiştirebilir.', $ayar->option_id);
		return false;
	}

	/** Üyenin yıldızı var mı. Yıldızlı üye azdır; hepsi bir kerede okunur ve sunucu belleğinde durur. */
	public static function yildiz(int $uye): bool
	{
		static $l;
		if ($l === null)
		{
			$acik = function_exists('apcu_enabled') && apcu_enabled();
			$l = $acik ? apcu_fetch('tb-yildiz') : false;
			if (!is_array($l))
			{
				$l = \XF::db()->fetchPairs('SELECT user_id, sayi FROM xf_tb_yildiz');
				$acik && apcu_store('tb-yildiz', $l, 3600);
			}
		}
		return !empty($l[$uye]);
	}

	public static function yildizVer(int $uye, bool $ver, int $veren = 0): void
	{
		if ($ver)
		{
			\XF::db()->insert('xf_tb_yildiz', ['user_id' => $uye, 'sayi' => 1, 'veren' => $veren, 'tarih' => \XF::$time], false, 'sayi = 1');
		}
		else
		{
			\XF::db()->delete('xf_tb_yildiz', 'user_id = ?', $uye);
		}
		if (function_exists('apcu_enabled') && apcu_enabled())
		{
			apcu_delete('tb-yildiz');
		}
	}
}
