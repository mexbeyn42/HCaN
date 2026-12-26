<?php

namespace TekBilgin\Kalkan\Admin\Controller;

use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

/** Kalkan'ın asıl yönetim yeri: durum, ülke ve bot kuralları, yasaklar. Kurallar bilgin-kalkan/ayar.json dosyasına yazılır. */
class Kalkan extends AbstractController
{
	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('viewLogs');
		if (strtolower($action) !== 'index')
		{
			$this->assertAdminPermission('option');
		}
	}

	public function actionIndex()
	{
		if (!class_exists('TB_Kalkan', false) || !defined('TBK_YOL'))
		{
			return $this->view('TekBilgin\Kalkan:Index', 'tb_kalkan_index', ['var' => false]);
		}

		apcu_delete('tbk:dok');
		\TB_Kalkan::dok();

		$oku = static function ($ad)
		{
			$v = json_decode((string) @file_get_contents(TBK_YOL . '/' . $ad), true);
			return is_array($v) ? $v : [];
		};

		$saat = static function ($z, $b = 'H:i')
		{
			return (new \DateTime('@' . (int) $z))->setTimezone(new \DateTimeZone('Europe/Istanbul'))->format($b);
		};

		$gun = ['toplam' => 0, 'engel' => 0, 'dogrulama' => 0, 'gecti' => 0];
		$nedenler = $saatler = $ug = $ud = [];
		foreach ($oku('durum.json') AS $s => $v)
		{
			$s = (string) $s;
			$z = gmmktime((int) substr($s, 8, 2), 0, 0, (int) substr($s, 4, 2), (int) substr($s, 6, 2), (int) substr($s, 0, 4));
			if ($z < \XF::$time - 86400)
			{
				continue;
			}
			$i = $v['i'] ?? [];
			foreach ($gun AS $k => $n)
			{
				$gun[$k] += (int) ($i[$k] ?? 0);
			}
			foreach ($v['n'] ?? [] AS $k => $n)
			{
				$nedenler[$k] = ($nedenler[$k] ?? 0) + (int) $n;
			}
			foreach ($v['u'] ?? [] AS $k => $n)
			{
				$ug[$k] = ($ug[$k] ?? 0) + (int) $n;
			}
			foreach ($v['v'] ?? [] AS $k => $n)
			{
				$ud[$k] = ($ud[$k] ?? 0) + (int) $n;
			}
			$saatler[$z] = [
				'zaman' => $saat($z),
				'toplam' => (int) ($i['toplam'] ?? 0),
				'durdurulan' => (int) ($i['engel'] ?? 0) + (int) ($i['dogrulama'] ?? 0),
			];
		}
		arsort($nedenler);
		krsort($saatler);

		$adlar = $this->getUlkeler();
		$kural = ['serbest' => 'Serbest', 'dogrula' => 'Doğrulama', 'engelle' => 'Engelli'];
		arsort($ug);
		$ulkeler = [];
		foreach (array_slice($ug, 0, 15, true) AS $k => $n)
		{
			$ulkeler[] = ['ad' => $adlar[$k] ?? $k, 'gelen' => $n, 'durdu' => $ud[$k] ?? 0, 'kural' => $kural[\TB_Kalkan::ulke_kurali((string) $k)] ?? ''];
		}

		$olaylar = [];
		foreach (new \APCUIterator('/^tbk:g:\d+$/') AS $e)
		{
			if (is_array($e['value']))
			{
				$olaylar[] = $e['value'] + ['saat' => $saat($e['value']['z']), 'ulke' => $adlar[$e['value']['k'] ?? ''] ?? ''];
			}
		}
		usort($olaylar, static function ($a, $b)
		{
			return $b['z'] <=> $a['z'];
		});

		$yasaklar = \TB_Kalkan::yasaklar();
		foreach ($yasaklar AS &$y)
		{
			$y['bitis'] = $saat($y['son'], 'd.m H:i');
		}
		unset($y);

		$mod = $oku('ayar.json')['mod'] ?? 'normal';

		return $this->view('TekBilgin\Kalkan:Index', 'tb_kalkan_index', [
			'var' => true,
			'kapali' => $mod === 'kapali' || is_file(TBK_YOL . '/KAPAT'),
			'saldiri' => apcu_exists('tbk:saldiri'),
			'mod' => $mod,
			'gun' => $gun,
			'nedenler' => $nedenler,
			'saatler' => array_slice($saatler, 0, 12),
			'yasaklar' => $yasaklar,
			'olaylar' => array_slice($olaylar, 0, 30),
			'ulkeler' => $ulkeler,
			'izinli' => (array) (\TB_Kalkan::ayar()['izinli'] ?? []),
			'ben' => $this->request->getIp(),
		]);
	}

	protected function getUlkeler(): array
	{
		return (array) json_decode((string) @file_get_contents(TBK_YOL . '/ulkeler.json'), true);
	}

	protected function ayarYaz(callable $degistir): void
	{
		$yol = TBK_YOL . '/ayar.json';
		$a = json_decode((string) @file_get_contents($yol), true);
		$a = $degistir(is_array($a) ? $a : []);
		if (file_put_contents($yol . '.yeni', json_encode($a, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)) === false || !rename($yol . '.yeni', $yol))
		{
			throw $this->exception($this->error('Ayar dosyası yazılamadı.'));
		}
		apcu_delete('tbk:ayar');
	}

	protected function kalkanVar(): void
	{
		if (!class_exists('TB_Kalkan', false) || !defined('TBK_YOL'))
		{
			throw $this->exception($this->error('Kalkan çalışmıyor: config.php içindeki bölüm eksik.'));
		}
	}

	public function actionAyar()
	{
		$this->kalkanVar();
		$a = \TB_Kalkan::ayar();
		$ulkeler = $this->getUlkeler();
		$secili = [];
		foreach (['ulke_serbest', 'ulke_dogrula', 'ulke_engel'] AS $k)
		{
			$secili[$k] = implode(', ', array_map(fn($u) => $ulkeler[$u] ?? $u, (array) $a[$k])) ?: 'yok';
		}
		$yazi = [
			'paylasim' => ['Paylaşım önizlemesi', 'Facebook, WhatsApp, Instagram, X, Pinterest, LinkedIn, Telegram, Discord… Paylaştığın bağlantıda konunun başlığı ve kapak resmi bunlarla çıkar.'],
			'reklam' => ['Reklam denetçileri', 'AdSense\'te reklam veren ağların sayfayı incelediği botlar (Proximic, Grapeshot, IAS, DoubleVerify, Criteo…).'],
			'arama' => ['Diğer arama motorları', 'Bing, Yandex, Apple, DuckDuckGo, Baidu… Bing ve Yandex gibi büyüklerin adresi doğrulanır, sahtesi engellenir.'],
			'yapayzeka' => ['Yapay zekâ aramaları', 'ChatGPT, Perplexity, Claude ve Meta aramaları. Cevaplarında sitene bağlantı verebilirler. Yavaşlat: dakikada 20 istek.'],
			'diger' => ['Tanınmayan bütün botlar', 'Yukarıdakilerden hiçbiri olmayan, kendini bot olarak tanıtan ya da tarayıcısını gizleyen her şey. Besleme (RSS) ve site haritası yine de açık kalır.'],
		];
		$aileler = [];
		foreach (\TB_Kalkan::aileler() AS $k => $kural)
		{
			$aileler[$k] = ['ad' => $yazi[$k][0], 'aciklama' => $yazi[$k][1], 'kural' => $kural];
		}
		$aileler = array_replace(array_intersect_key($yazi, $aileler), $aileler);

		return $this->view('TekBilgin\Kalkan:Ayar', 'tb_kalkan_ayar', compact('a', 'ulkeler', 'secili', 'aileler'));
	}

	public function actionKaydet()
	{
		$this->assertPostOnly();
		$this->kalkanVar();
		$g = $this->filter([
			'mod' => 'str', 'zorluk' => 'str', 'gecis_gun' => 'uint', 'ulke_diger' => 'str', 'sunucu_agi' => 'str',
			'ulke_serbest' => 'array-str', 'ulke_dogrula' => 'array-str', 'ulke_engel' => 'array-str', 'aile' => 'array-str',
			'kayit_ulke' => 'bool', 'bilgin' => 'bool', 'ip_dogrula' => 'uint', 'ip_yasak' => 'uint', 'giris_sinir' => 'uint',
		]);
		$sec = static fn($v, array $l, $yok) => in_array($v, $l, true) ? $v : $yok;
		$adlar = $this->getUlkeler();
		$y = [
			'mod' => $sec($g['mod'], ['normal', 'siki', 'kapali'], 'normal'),
			'zorluk' => $sec($g['zorluk'], ['kolay', 'orta', 'zor'], 'orta'),
			'gecis_gun' => $sec($g['gecis_gun'], [1, 7, 30], 7),
			'ulke_diger' => $sec($g['ulke_diger'], ['serbest', 'dogrula', 'engelle'], 'dogrula'),
			'sunucu_agi' => $sec($g['sunucu_agi'], ['serbest', 'dogrula', 'engelle'], 'dogrula'),
			'kayit_ulke' => (int) $g['kayit_ulke'],
			'bilgin' => (int) $g['bilgin'],
			'ip_dogrula' => max(15, min(300, $g['ip_dogrula'])),
			'ip_yasak' => max(60, min(1000, $g['ip_yasak'])),
			'giris_sinir' => max(4, min(50, $g['giris_sinir'])),
			'aile' => [],
		];
		$gorulen = [];
		foreach (['ulke_serbest', 'ulke_dogrula', 'ulke_engel'] AS $k)
		{
			$y[$k] = array_values(array_unique(array_filter($g[$k], fn($u) => isset($adlar[$u]))));
			foreach ($y[$k] AS $u)
			{
				if (isset($gorulen[$u]))
				{
					return $this->error($adlar[$u] . ' iki listede birden seçili. Bir ülke yalnız bir listede olabilir.');
				}
				$gorulen[$u] = $k;
			}
		}
		foreach (array_keys(\TB_Kalkan::AILE) AS $k)
		{
			$y['aile'][$k] = $sec($g['aile'][$k] ?? '', ['serbest', 'yavas', 'engelle'], \TB_Kalkan::AILE[$k][1]);
		}
		$ben = \TB_Kalkan::nereden($this->request->getIp())[0];
		if ($ben !== '' && (($gorulen[$ben] ?? '') === 'ulke_engel' || (!isset($gorulen[$ben]) && $y['ulke_diger'] === 'engelle')))
		{
			return $this->error('Bu ayar şu an bulunduğun ülkeyi (' . ($adlar[$ben] ?? $ben) . ') engeller ve seni de dışarıda bırakır. Önce onu serbest listeye ekle.');
		}
		$this->ayarYaz(fn($a) => $y + $a);

		return $this->redirect($this->buildLink('tb-kalkan/ayar'), 'Kurallar kaydedildi, hemen geçerli.');
	}

	public function actionAdres()
	{
		$this->assertPostOnly();
		$this->kalkanVar();
		$is = $this->filter('is', 'str');
		$ip = trim($this->filter('ip', 'str'));
		if (!preg_match('~^([0-9a-f.:]+)(/(\d{1,3}))?$~i', $ip, $m) || !filter_var($m[1], FILTER_VALIDATE_IP) || ($is === 'izin' && isset($m[3]) && (int) $m[3] > (strpos($m[1], ':') === false ? 32 : 128)))
		{
			return $this->error('Geçerli bir IP adresi yaz. Örnek: 1.2.3.4 ya da 1.2.3.0/24');
		}
		$ben = $this->request->getIp();
		$kim = isset($m[2]) ? \TB_Kalkan::ag($m[1]) : \TB_Kalkan::kimlik($m[1]);
		switch ($is)
		{
			case 'yasakla':
				if (in_array($kim, [\TB_Kalkan::kimlik($ben), \TB_Kalkan::ag($ben)], true))
				{
					return $this->error('Bu senin kendi adresin; yasaklamadım.');
				}
				\TB_Kalkan::yasakla($kim, 'elle yasak', 30 * 86400);
				break;
			case 'kaldir':
				\TB_Kalkan::yasak_kaldir($ip);
				break;
			case 'izin':
				if (isset($m[3]) && (int) $m[3] < (strpos($m[1], ':') === false ? 16 : 32))
				{
					return $this->error('Bu aralık çok geniş. En çok /16 (IPv6: /32) yazabilirsin.');
				}
				$this->ayarYaz(function ($a) use ($ip)
				{
					$a['izinli'] = array_values(array_unique(array_merge($a['izinli'] ?? [], [$ip])));
					return $a;
				});
				\TB_Kalkan::yasak_kaldir($kim);
				break;
			case 'izinsil':
				$this->ayarYaz(function ($a) use ($ip)
				{
					$a['izinli'] = array_values(array_diff($a['izinli'] ?? [], [$ip]));
					return $a;
				});
				break;
			default:
				return $this->error('Bilinmeyen işlem.');
		}
		return $this->redirect($this->buildLink('tb-kalkan'), 'Tamam: ' . $ip);
	}
}
