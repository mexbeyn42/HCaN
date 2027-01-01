<?php

namespace TekBilgin\Satis\Entity;

use TekBilgin\Satis\Kod;
use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Structure;

/**
 * @property int|null $satis_id
 * @property string $musteri
 * @property string $iletisim
 * @property string $alan
 * @property string $urun
 * @property int $gun istenen süre, 0 süresiz
 * @property string $kodlar satır satır
 * @property int $bitis
 * @property string $notu
 * @property bool $iptal
 * @property int $tarih
 */
class Satis extends Entity
{
	protected function verifyAlan(string &$a): bool
	{
		$a = Kod::alan($a);
		if (!preg_match('~^(?=.{4,100}$)([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$~', $a))
		{
			$this->error('Alan adı ornek.com biçiminde olmalı.', 'alan');
			return false;
		}
		return true;
	}

	protected function _preSave()
	{
		if ($this->hasErrors() || !($this->isInsert() || $this->isChanged(['kodlar', 'alan', 'urun'])))
		{
			return;
		}
		$k = Kod::ayikla($this->kodlar, $this->alan, $this->urun, $hata);
		if ($hata)
		{
			$this->error($hata, 'kodlar');
			return;
		}
		$this->kodlar = implode("\n", $k);
		$b = array_filter(array_map(fn($x) => Kod::coz($x)['bitis'], $k));
		$this->bitis = $b ? min($b) : 0;
	}

	public function getDurum(): string
	{
		return $this->iptal ? 'iptal' : ($this->kodlar === '' ? 'bekliyor' : ($this->bitis && $this->bitis < \XF::$time ? 'doldu' : 'verildi'));
	}

	public function getUrunAd(): string
	{
		return Kod::ad($this->urun);
	}

	/** Ürün adı => kod */
	public function getKodListe(): array
	{
		$r = [];
		foreach (array_filter(explode("\n", $this->kodlar)) AS $k)
		{
			$r[Kod::ad(Kod::coz($k)['urun'] ?? '?')] = $k;
		}
		return $r;
	}

	/** Kod isteği: üretene gönderilecek satır */
	public function getIstek(): string
	{
		return "Lisans kodu üret. Alan adı: {$this->alan} · Ürün: " . implode(', ', array_map([Kod::class, 'ad'], Kod::gereken($this->urun))) . ' · Süre: ' . ($this->gun ? $this->gun . ' gün' : 'süresiz') . " · Kayıt no: {$this->satis_id}";
	}

	/** Müşteriye gönderilecek hazır yazı */
	public function getMesaj(): string
	{
		$s = "Merhaba {$this->musteri},\n\n{$this->urun_ad} lisansınız hazır. Yalnız {$this->alan} adresinde çalışır" . ($this->bitis ? ', ' . \XF::language()->date($this->bitis, 'd.m.Y') . ' tarihine kadar geçerlidir' : ', süresi dolmaz') . ".\n\n";
		foreach ($this->kod_liste AS $ad => $k)
		{
			$s .= "$ad lisans anahtarı:\n$k\n\n";
		}
		return $s . "Yönetim paneli > Kurulum > Seçenekler sayfasında eklentinin adını açın, anahtarı “Lisans anahtarı” kutusuna yapıştırıp kaydedin. Kurulum adımları paketteki KURULUM.txt dosyasındadır.";
	}

	public static function getStructure(Structure $structure)
	{
		$structure->table = 'xf_tb_satis';
		$structure->shortName = 'TekBilgin\Satis:Satis';
		$structure->primaryKey = 'satis_id';
		$structure->columns = [
			'satis_id' => ['type' => self::UINT, 'autoIncrement' => true, 'nullable' => true],
			'musteri' => ['type' => self::STR, 'maxLength' => 80, 'required' => 'Müşteri adını yazın.'],
			'iletisim' => ['type' => self::STR, 'maxLength' => 150, 'default' => ''],
			'alan' => ['type' => self::STR, 'maxLength' => 100, 'required' => 'Alan adını yazın.'],
			'urun' => ['type' => self::STR, 'required' => true, 'allowedValues' => array_merge(['*'], array_keys(Kod::URUN))],
			'gun' => ['type' => self::UINT, 'default' => 0, 'max' => 3650],
			'kodlar' => ['type' => self::STR, 'default' => ''],
			'bitis' => ['type' => self::UINT, 'default' => 0],
			'notu' => ['type' => self::STR, 'maxLength' => 500, 'default' => ''],
			'iptal' => ['type' => self::BOOL, 'default' => false],
			'tarih' => ['type' => self::UINT, 'default' => \XF::$time],
		];
		$structure->getters = array_fill_keys(['durum', 'urun_ad', 'kod_liste', 'istek', 'mesaj'], false);
		foreach (['durum' => 'getDurum', 'urun_ad' => 'getUrunAd', 'kod_liste' => 'getKodListe', 'istek' => 'getIstek', 'mesaj' => 'getMesaj'] AS $k => $g)
		{
			$structure->getters[$k] = ['getter' => $g, 'cache' => false];
		}
		return $structure;
	}
}
