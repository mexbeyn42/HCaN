<?php

namespace TekBilgin\Urun;

/** Konu metni: yapay zekâ kullanmaz, her cümle cihazın kendi verisinden ve benzer fiyatlı cihazlarla karşılaştırmadan çıkar */
class Yazi
{
	protected array $u;
	protected array $s;
	protected array $yakin = [];
	protected string $ad;
	protected string $tur;

	public function __construct(array $u)
	{
		$this->u = $u;
		$this->s = $u['s'];
		$this->ad = preg_replace('~\s*\(.*$~', '', $u['model']);
		$this->tur = ['telefon' => 'telefon', 'laptop' => 'dizüstü bilgisayar', 'masaustu' => 'masaüstü bilgisayar'][$u['tur']];
		// Fiyatı bilinmeyen cihaz fiyatla karşılaştırılmaz
		foreach (!$u['fiyat'] ? [] : \XF::db()->fetchAll('SELECT urun_id, model, fiyat, thread_id, veri FROM xf_tb_urun WHERE tur = ? AND urun_id <> ? AND fiyat BETWEEN ? AND ?', [$u['tur'], $u['urun_id'], (int) ($u['fiyat'] * .72), (int) ($u['fiyat'] * 1.35)]) AS $x)
		{
			$x['s'] = json_decode($x['veri'], true)['s'] ?? [];
			unset($x['veri']);
			$this->yakin[] = $x;
		}
	}

	public static function n($x, int $o = 2): string
	{
		$t = number_format((float) $x, $o, ',', '.');
		return $o ? rtrim(rtrim($t, '0'), ',') : $t;
	}

	public function baslik(): string
	{
		return mb_substr($this->u['model'] . ($this->u['fiyat'] ? ' Özellikleri ve Fiyatı' : ' Özellikleri'), 0, 150);
	}

	/** Benzer fiyatlı cihazların ortanca değeri; en az beş cihaz yoksa 0 */
	protected function orta(string $k): float
	{
		$l = array_values(array_filter(array_map(fn($x) => (float) ($x['s'][$k] ?? 0), $this->yakin)));
		sort($l);
		return count($l) >= 5 ? $l[intdiv(count($l), 2)] : 0;
	}

	/** 1 = ortancanın belirgin üstünde, -1 = altında */
	protected function kiyas(string $k, float $pay = .08): int
	{
		$o = $this->orta($k);
		$d = (float) ($this->s[$k] ?? 0);
		return !$o || !$d ? 0 : ($d >= $o * (1 + $pay) ? 1 : ($d <= $o * (1 - $pay) ? -1 : 0));
	}

	protected function kiyasCumle(string $k, string $birim, string $ne): string
	{
		$o = $this->orta($k);
		if (!$o)
		{
			return '';
		}
		$c = count($this->yakin);
		$d = $this->kiyas($k);
		$orta = self::n($o) . ' ' . $birim;
		return ' Fiyatı buna yakın ' . $c . ' ' . $this->tur . ' arasında ' . $ne . ' için orta değer ' . $orta . '; bu cihaz ' . ($d > 0 ? '[B]ortalamanın üstünde[/B].' : ($d < 0 ? '[B]ortalamanın altında[/B].' : 'ortalama düzeyde.'));
	}

	protected function tablo(string $g): string
	{
		$l = $this->u['grup'][$g] ?? [];
		if (!$l)
		{
			return '';
		}
		$t = '[TABLE]';
		foreach ($l AS $a => $d)
		{
			$t .= "\n[TR]\n[TD width=\"34%\"][B]" . $a . "[/B][/TD]\n[TD]" . strtr($d, ['[' => '(', ']' => ')']) . "[/TD]\n[/TR]";
		}
		return $t . "\n[/TABLE]\n";
	}

	protected static function h(string $t): string
	{
		return "\n[HEADING=2]" . $t . "[/HEADING]\n";
	}

	protected function g(string $g, string $a): string
	{
		return (string) ($this->u['grup'][$g][$a] ?? '');
	}

	public function metin(string $resim): string
	{
		$t = $this->u['tur'] === 'telefon' ? $this->telefon($resim) : $this->bilgisayar($resim);
		// Özellikleri mağazadan gelmeyen cihazda bilginin ve fotoğrafın kaynağı yazılır
		$k = $this->u['kaynakca'] ?? [];
		$t .= $k ? "\n\n[SIZE=2]" . implode("\n", $k) . '[/SIZE]' : '';
		return trim(preg_replace("~\n{3,}~", "\n\n", $t));
	}

	protected function giris(string $ilk, string $resim): string
	{
		$f = $this->u['fiyat'];
		$m = $ilk . ($f ? ' ' . date('d.m.Y') . ' itibarıyla Türkiye’de [B]' . self::n($f, 0) . ' TL[/B]’den başlayan fiyatla satılıyor; güncel fiyat ve mağaza bağlantıları yukarıdaki kartta yenilenir.' : '');
		$say = array_values(array_unique(array_filter(array_column(\XF::db()->fetchAll("SELECT CONCAT(surum, '') AS s FROM xf_tb_urun_kaynak WHERE urun_id = ? AND surum <> '' ORDER BY fiyat", $this->u['urun_id']), 's'))));
		$renk = \XF::db()->fetchAllColumn("SELECT DISTINCT renk FROM xf_tb_urun_kaynak WHERE urun_id = ? AND renk <> ''", $this->u['urun_id']);
		$m .= count($say) > 1 ? ' Satıştaki bellek seçenekleri: [B]' . implode('[/B], [B]', $say) . '[/B].' : '';
		$m .= count($renk) > 1 ? ' Renk seçenekleri: ' . implode(', ', $renk) . '.' : '';
		return $m . "\n\n" . $resim . "\n";
	}

	protected function liste(array $l): string
	{
		return $l ? "[LIST]\n" . implode("\n", array_map(fn($x) => '[*]' . $x, $l)) . "\n[/LIST]\n" : '';
	}

	protected function telefon(string $resim): string
	{
		$s = $this->s;
		$ad = $this->ad;
		$panel = $s['panel'] ?: 'ekran';
		$oled = (bool) preg_match('~oled|retina xdr|poled~i', $panel . ' ' . $this->g('Ekran', 'Ekran özellikleri'));
		$t = $this->giris("[B]{$ad}[/B], " . self::n($s['ekran']) . ' inçlik ekranı' . ($s['cpu'] ? ', ' . $s['cpu'] . ' işlemcisi' : '') . ($s['mah'] ? ' ve ' . self::n($s['mah'], 0) . ' mAh bataryası' : '') . ' olan bir akıllı telefon.', $resim);

		$iyi = $kotu = [];
		$hafif = $s['gram'] && $s['gram'] <= 175;
		$this->kiyas('mah') > 0 && $iyi[] = 'Bataryası fiyatına yakın telefonlardan büyük: [B]' . self::n($s['mah'], 0) . ' mAh[/B].';
		$this->kiyas('mah') < 0 && $kotu[] = 'Bataryası fiyatına yakın telefonlardan küçük (' . self::n($s['mah'], 0) . ' mAh).';
		$this->kiyas('watt') > 0 && $iyi[] = 'Şarjı benzer fiyatlı telefonlardan hızlı: [B]' . self::n($s['watt']) . ' W[/B].';
		$this->kiyas('watt') < 0 && $kotu[] = 'Şarj gücü benzer fiyatlı telefonların gerisinde (' . self::n($s['watt']) . ' W).';
		$s['hz'] >= 120 && $iyi[] = '[B]' . self::n($s['hz']) . ' Hz[/B] ekran: kaydırma ve oyunlarda görüntü akıcı.';
		$s['hz'] && $s['hz'] <= 60 && $kotu[] = 'Ekran 60 Hz; 90 ve 120 Hz ekranlar kadar akıcı değil.';
		$oled && $iyi[] = 'OLED türü panel: siyahlar tam siyah, karanlık temada enerji tasarrufu sağlar.';
		$s['g5'] ? $iyi[] = '5G destekli.' : ($this->g('Bağlantı', 'Mobil ağ') !== '' && $kotu[] = '5G desteği belirtilmemiş, 4.5G ile çalışır.');
		$s['nfc'] ? $iyi[] = 'NFC var: temassız ödeme ve kimlik doğrulama yapılabilir.' : ($this->g('Bağlantı', 'NFC') !== '' && $kotu[] = 'NFC yok: telefonla temassız ödeme yapılamaz.');
		$s['kablosuz'] && $iyi[] = 'Kablosuz şarj destekler.';
		preg_match('~ip6[789]~i', $s['su']) && $iyi[] = 'Suya ve toza dayanıklılık sınıfı [B]' . $s['su'] . '[/B].';
		$hafif && $iyi[] = 'Hafif: ' . self::n($s['gram']) . ' gram.';
		$s['gram'] >= 220 && $kotu[] = 'Ağır sayılır: ' . self::n($s['gram']) . ' gram.';
		$t .= $iyi ? self::h($ad . ' Öne Çıkan Özellikler') . $this->liste($iyi) : '';
		$t .= $kotu ? "[B]Almadan önce bilinmesi gerekenler:[/B]\n" . $this->liste($kotu) : '';

		$cm = self::n($s['ekran'] * 2.54, 1);
		$b = $s['ekran'] >= 6.7 ? 'Büyük ekran video, oyun ve çoklu pencere için rahattır; tek elle kullanım zorlaşır.' : ($s['ekran'] >= 6.4 ? 'Bu boy, video izlemekle cepte taşımak arasında dengeli bir ölçüdür.' : 'Tek elle kullanmak isteyenler için elverişli, küçük sayılan bir boydur.');
		$t .= self::h($ad . ' Ekran Özellikleri') . 'Ekranın köşeden köşeye ölçüsü ' . self::n($s['ekran']) . ' inç, yani yaklaşık ' . $cm . ' cm. ' . $b
			. ($s['hz'] ? ' [B]' . self::n($s['hz']) . ' Hz[/B] yenileme hızı, görüntünün saniyede ' . self::n($s['hz']) . ' kez yenilenmesi demektir.' : '') . "\n" . $this->tablo('Ekran');

		$r = $s['ram'];
		$rm = $r >= 12 ? 'Çok sayıda uygulama arasında geçişte ve ağır oyunlarda rahat bir kapasitedir.' : ($r >= 8 ? 'Günlük kullanım, sosyal medya ve çoğu oyun için yeterlidir.' : ($r >= 6 ? 'Günlük kullanımda yeterlidir; ağır oyunlarda arkadaki uygulamalar kapanabilir.' : 'Temel kullanım içindir; aynı anda çok uygulama açıldığında yeniden yüklemeler görülür.'));
		$t .= self::h($ad . ' Performansı') . ($s['cpu'] ? 'Telefonun işlemcisi [B]' . $s['cpu'] . '[/B]. ' : '') . ($r ? 'Belleği [B]' . self::n($r) . ' GB RAM[/B]. ' . $rm : '') . $this->kiyasCumle('ram', 'GB', 'RAM')
			. (strcasecmp($this->g('Performans', 'Hafıza kartı'), 'Yok') === 0 ? ' Hafıza kartı takılamaz, bu yüzden depolamayı alırken ihtiyaca göre seçmek gerekir.' : '') . "\n" . $this->tablo('Performans');

		$t .= self::h($ad . ' Kamerası') . ($s['mp'] ? 'Arkada ' . ($s['kamera'] > 1 ? $s['kamera'] . ' kamera var; ana kamera ' : 'kamera ') . '[B]' . self::n($s['mp']) . ' MP[/B]' . ($s['onmp'] ? ', ön kamera [B]' . self::n($s['onmp']) . ' MP[/B]' : '') . '. ' : '')
			. 'Megapiksel tek başına kaliteyi göstermez; sensör boyutu, optik sabitleme ve yazılım işleme de sonucu belirler.' . "\n" . $this->tablo('Kamera');

		$t .= self::h($ad . ' Bataryası ve Şarjı') . ($s['mah'] ? '[B]' . self::n($s['mah'], 0) . ' mAh[/B] batarya' . ($s['watt'] ? ' en çok [B]' . self::n($s['watt']) . ' W[/B] ile şarj edilir.' : ' kullanılıyor.') . $this->kiyasCumle('mah', 'mAh', 'batarya') . ($s['watt'] >= 30 ? ' Bu hıza ulaşmak için aynı gücü veren uyumlu bir adaptör gerekir; kutudan çıkıp çıkmadığını kutu içeriği satırından denetleyin.' : '') : '') . "\n" . $this->tablo('Batarya');
		$t .= self::h('Bağlantı, Tasarım ve Güvenlik') . $this->tablo('Bağlantı') . $this->tablo('Tasarım') . $this->tablo('Güvenlik ve diğer');

		$kim = [];
		$s['mah'] >= 5500 && $kim[] = 'Priz aramadan uzun gün geçirmek isteyenler';
		$s['ram'] >= 12 && $s['hz'] >= 120 && $kim[] = 'Oyun oynayan ve çok uygulama kullananlar';
		$s['ekran'] <= 6.4 && $kim[] = 'Küçük ve tek elle kullanılan telefon arayanlar';
		$s['ekran'] >= 6.7 && $kim[] = 'Telefonda video izleyen ve büyük ekran isteyenler';
		$s['nfc'] && $kim[] = 'Telefonuyla temassız ödeme yapanlar';
		$t .= $kim ? self::h($ad . ' Kimlere Uygun?') . $this->liste($kim) : '';
		$t .= $this->rakipler(['ekran' => ['Ekran', ' inç'], 'ram' => ['RAM', ' GB'], 'mah' => ['Batarya', ' mAh']]);
		$sss = [];
		$s['mah'] && $sss[] = [$ad . ' kaç mAh?', 'Batarya kapasitesi ' . self::n($s['mah'], 0) . ' mAh' . ($s['watt'] ? ', hızlı şarj gücü ' . self::n($s['watt']) . ' W.' : '.')];
		$sss[] = [$ad . ' kaç inç?', 'Ekranı ' . self::n($s['ekran']) . ' inç' . ($s['hz'] ? ' ve ' . self::n($s['hz']) . ' Hz.' : '.')];
		$this->g('Bağlantı', 'NFC') !== '' && $sss[] = [$ad . ' NFC var mı?', $s['nfc'] ? 'Evet, NFC desteği var; temassız ödeme yapılabilir.' : 'Hayır, bu modelde NFC yok.'];
		$this->g('Bağlantı', 'Mobil ağ') !== '' && $sss[] = [$ad . ' 5G destekliyor mu?', $s['g5'] ? 'Evet, telefon 5G ağlarla uyumlu.' : 'Mağaza bilgisinde 5G desteği yazmıyor.'];
		$s['su'] !== '' && $sss[] = [$ad . ' suya dayanıklı mı?', preg_match('~ip\d~i', $s['su']) ? 'Dayanıklılık sınıfı ' . $s['su'] . '. Sıvı teması çoğu markada garanti kapsamına girmez.' : (stripos($s['su'], 'yok') === false ? 'Mağaza bilgisinde suya dayanıklı olduğu yazıyor; sınıfı belirtilmemiş.' : 'Suya dayanıklılık belgesi yok.')];
		return $t . $this->sss($sss);
	}

	protected function bilgisayar(string $resim): string
	{
		$s = $this->s;
		$ad = $this->ad === 'Hazır Sistem' ? 'Bu hazır sistem' : $this->ad;
		$kisa = $this->ad === 'Hazır Sistem' ? 'Hazır Sistem' : $this->ad;
		$ram = Oku::gbYaz($s['ram']);
		$t = $this->giris("[B]{$ad}[/B], " . $this->g('Performans', 'İşlemci') . ' işlemcili, ' . $ram . ' bellekli ve ' . Oku::gbYaz($s['depo']) . ' depolamalı bir ' . $this->tur . ($s['harici'] ? '; ekran kartı ' . $s['gpu'] : '') . '.', $resim);
		$iyi = $kotu = [];
		$s['harici'] && $iyi[] = 'Ayrı ekran kartı: [B]' . $s['gpu'] . ($s['vram'] ? ' (' . self::n($s['vram']) . ' GB)' : '') . '[/B]. Oyun, video kurgu ve 3B çizimde işlemciyi rahatlatır.';
		!$s['harici'] && $kotu[] = 'Ekran kartı işlemciye bağlı (dahili); yeni oyunlar ve ağır 3B işler için düşünülmemeli.';
		$s['ram'] >= 32 && $iyi[] = '[B]' . $ram . ' RAM[/B] çok sekme, sanal makine ve büyük projeler için rahat.';
		$s['ram'] && $s['ram'] < 16 && $kotu[] = $ram . ' RAM bugün yalnız temel kullanım için yeterli; artırılıp artırılamadığını satıcıya sorun.';
		$s['depo'] >= 1000 && $iyi[] = '[B]' . Oku::gbYaz($s['depo']) . '[/B] depolama, oyun ve arşiv için geniş yer verir.';
		$s['depo'] && $s['depo'] < 500 && $kotu[] = 'Depolama küçük: ' . Oku::gbYaz($s['depo']) . '.';
		$s['hz'] >= 120 && $iyi[] = '[B]' . self::n($s['hz']) . ' Hz[/B] ekran, hızlı oyunlarda akıcı görüntü verir.';
		$s['kg'] && $u = $this->u['tur'] === 'laptop' ? ($s['kg'] <= 1.5 ? $iyi[] = 'Taşıması kolay: ' . self::n($s['kg']) . ' kg.' : ($s['kg'] >= 2.3 ? $kotu[] = 'Her gün taşımak için ağır: ' . self::n($s['kg']) . ' kg.' : 0)) : 0;
		!$s['win'] && $this->u['marka'] !== 'Apple' && $kotu[] = 'Windows yüklü geldiği yazmıyor; işletim sistemini ayrıca kurmanız gerekebilir.';
		$t .= $iyi ? self::h($kisa . ' Öne Çıkan Özellikler') . $this->liste($iyi) : '';
		$t .= $kotu ? "[B]Almadan önce bilinmesi gerekenler:[/B]\n" . $this->liste($kotu) : '';
		$t .= self::h('İşlemci, Bellek ve Depolama') . 'Bilgisayarın işlemcisi [B]' . $this->g('Performans', 'İşlemci') . '[/B]' . ($s['cekirdek'] ? ', ' . self::n($s['cekirdek']) . ' çekirdekli' : '') . '.' . $this->kiyasCumle('ram', 'GB', 'RAM') . ' ' . ($s['ram'] >= 16 ? $ram . ' bellek ofis, okul ve internet kullanımının üstünde bir pay bırakır.' : 'Belge, ders ve internet kullanımına yeter.') . "\n" . $this->tablo('Performans');
		$t .= self::h('Ekran Kartı') . ($s['harici'] ? $s['gpu'] . ', işlemciden ayrı bir ekran kartıdır.' . ($s['tgp'] ? ' Üreticinin verdiği güç sınırı ' . self::n($s['tgp']) . ' W; aynı kartın yüksek güçlü sürümü daha çok kare üretir.' : '') : 'Görüntüyü işlemcinin içindeki birim çizer ve sistem belleğini paylaşır; film, ofis ve hafif oyunlar için uygundur.') . "\n" . $this->tablo('Ekran kartı');
		if ($s['ekran'])
		{
			$t .= self::h('Ekran') . 'Ekran ' . self::n($s['ekran']) . ' inç (yaklaşık ' . self::n($s['ekran'] * 2.54, 1) . ' cm)' . ($s['hz'] ? ' ve ' . self::n($s['hz']) . ' Hz' : '') . '.' . ($this->u['tur'] === 'laptop' ? ($s['ekran'] >= 15.5 || $s['kg'] > 1.9 ? ' Masada uzun süre çalışmak için geniş, çantada ise yer tutan bir boydur.' : ' Çantada kolay taşınan bir boydur.') : '') . "\n" . $this->tablo('Ekran');
		}
		$t .= self::h('Bağlantı ve Tasarım') . $this->tablo('Bağlantı') . $this->tablo('Tasarım ve klavye') . $this->tablo('Diğer');
		$kim = [];
		$s['harici'] && $kim[] = 'Oyun oynayanlar, video ve 3B işiyle uğraşanlar';
		!$s['harici'] && $kim[] = 'Öğrenciler, ofis çalışanları ve internette gezenler';
		$s['ram'] >= 32 && $kim[] = 'Yazılım geliştiren ve büyük dosyalarla çalışanlar';
		$s['kg'] && $s['kg'] <= 1.5 && $kim[] = 'Bilgisayarını her gün yanında taşıyanlar';
		$t .= self::h('Kimlere Uygun?') . $this->liste($kim);
		$t .= $this->rakipler(['cpu' => ['İşlemci', ''], 'gpu' => ['Ekran kartı', ''], 'ram' => ['RAM', ' GB']]);
		$sss = [[$kisa . ' oyun oynatır mı?', $s['harici'] ? 'Ayrı bir ' . $s['gpu'] . ' ekran kartı olduğu için güncel oyunlar çalışır; kare hızı oyuna ve ayarlara göre değişir.' : 'Dahili ekran kartıyla hafif ve eski oyunlar çalışır, yeni ve ağır oyunlar için uygun değildir.'],
			['RAM kaç GB?', 'Bellek ' . $ram . ($this->g('Performans', 'RAM türü') ? ' ' . $this->g('Performans', 'RAM türü') : '') . '.'],
			['Windows yüklü geliyor mu?', $this->u['marka'] === 'Apple' ? 'Hayır, Apple bilgisayarlar macOS ile gelir.' : ($s['win'] ? 'Evet, ' . $this->g('Diğer', 'İşletim sistemi') . ' ile geliyor.' : 'Mağaza bilgisinde Windows yazmıyor; almadan önce satıcıya sorun.')]];
		return $t . $this->sss($sss);
	}

	protected function rakipler(array $k): string
	{
		$f = $this->u['fiyat'];
		$l = $this->yakin;
		usort($l, fn($a, $b) => abs($a['fiyat'] - $f) <=> abs($b['fiyat'] - $f));
		$l = array_slice($l, 0, 4);
		if (count($l) < 2)
		{
			return '';
		}
		$t = self::h('Benzer Fiyatlı Rakipler') . "Fiyatlar bu yazının hazırlandığı günkü değerlerdir.\n[TABLE]\n[TR]\n[TH]Model[/TH]\n" . implode('', array_map(fn($x) => "[TH]{$x[0]}[/TH]\n", $k)) . "[TH]Fiyat[/TH]\n[/TR]";
		$r = \XF::app()->router('public');
		foreach (array_merge([['model' => $this->u['model'], 's' => $this->s, 'fiyat' => $f, 'thread_id' => 0]], $l) AS $n => $x)
		{
			$ad = $n ? ($x['thread_id'] ? "[URL='" . $r->buildLink('canonical:threads', ['thread_id' => $x['thread_id'], 'title' => $x['model'] . ' Özellikleri ve Fiyatı']) . "']{$x['model']}[/URL]" : $x['model']) : "[B]{$x['model']}[/B]";
			$t .= "\n[TR]\n[TD]{$ad}[/TD]\n";
			foreach ($k AS $a => [, $birim])
			{
				$d = $x['s'][$a] ?? '';
				$t .= '[TD]' . ($d ? (is_numeric($d) ? self::n($d, $d >= 1000 ? 0 : 2) . $birim : $d) : '—') . "[/TD]\n";
			}
			$t .= '[TD]' . ($x['fiyat'] ? self::n($x['fiyat'], 0) . ' TL' : '—') . "[/TD]\n[/TR]";
		}
		return $t . "\n[/TABLE]\n";
	}

	protected function sss(array $l): string
	{
		return self::h('Sık Sorulan Sorular') . implode("\n\n", array_map(fn($x) => '[B]' . $x[0] . "[/B]\n" . $x[1], $l)) . "\n\nBu cihazı kullanıyor musunuz ya da almayı mı düşünüyorsunuz? Deneyiminizi ve sorularınızı aşağıya yazabilirsiniz.";
	}
}
