<?php

namespace TekBilgin\Backlink\Entity;

use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Structure;

/**
 * @property int|null $site_id
 * @property string $ad
 * @property string $adres kayıt ya da gönderim sayfası
 * @property string $dil tr / en
 * @property string $tur
 * @property int $oncelik 1 önce yapılacak, 3 en son
 * @property int $sira Tranco dünya sırası, 0 bilinmiyor
 * @property string $hedef verilecek kendi sayfamız
 * @property string $nasil
 * @property string $metin
 * @property string $durum sirada / basvuru / alindi / kayip / gec
 * @property string $baglanti bizim bağlantının durduğu sayfa
 * @property string $bulunan sayfada bulunan bağlantı
 * @property string $rel dofollow / nofollow / dolayli / metin / elle
 * @property string $sonuc
 * @property int $kacirma
 * @property int $son_bakis
 * @property int $alindi
 */
class Site extends Entity
{
	public const TUR = ['topluluk' => 'Forum ve topluluk', 'profil' => 'Profil', 'yazi' => 'Yazı yayınlama', 'konuk' => 'Konuk yazarlık', 'liste' => 'Kaynak listesi', 'sosyal' => 'Sosyal hesap', 'dizin' => 'Site rehberi', 'arama' => 'Arama motoru', 'gelen' => 'Kendiliğinden'];
	public const DURUM = ['sirada' => 'Sırada', 'basvuru' => 'Bekleniyor', 'alindi' => 'Alındı', 'kayip' => 'Kayboldu', 'gec' => 'Geçildi'];
	public const REL = ['dofollow' => 'Dofollow', 'nofollow' => 'Nofollow', 'dolayli' => 'Yönlendirmeli', 'metin' => 'Yalnız adres yazılı', 'elle' => 'Elle onaylandı'];

	protected function adresDuzelt(string &$a, string $alan, bool $bos): bool
	{
		$a = trim($a);
		if ($a === '' && $bos)
		{
			return true;
		}
		$a = preg_match('~^https?://~i', $a) ? $a : 'https://' . $a;
		if (!preg_match('~^https?://[^\s/"<>]+\.[^\s/"<>]+(/[^\s"<>]*)?$~i', $a))
		{
			$this->error('Adres https://ornek.com/sayfa biçiminde olmalı.', $alan);
			return false;
		}
		return true;
	}

	protected function verifyAdres(string &$a): bool
	{
		return $this->adresDuzelt($a, 'adres', false);
	}

	protected function verifyBaglanti(string &$a): bool
	{
		return $this->adresDuzelt($a, 'baglanti', true);
	}

	protected function verifyHedef(string &$a): bool
	{
		return $this->adresDuzelt($a, 'hedef', true);
	}

	public function getTurAd(): string
	{
		return self::TUR[$this->tur] ?? $this->tur;
	}

	public function getDurumAd(): string
	{
		return $this->tur === 'arama' && $this->durum === 'alindi' ? 'Yapıldı' : (self::DURUM[$this->durum] ?? $this->durum);
	}

	public function getRelAd(): string
	{
		return self::REL[$this->rel] ?? '';
	}

	protected function _preSave()
	{
		if ($this->isChanged('durum') && $this->durum === 'alindi' && !$this->alindi)
		{
			$this->alindi = \XF::$time;
		}
	}

	protected function _postSave()
	{
		if ($this->isChanged('durum') && in_array($this->durum, ['alindi', 'kayip'], true))
		{
			$this->db()->insert('xf_tb_bl_olay', ['tarih' => \XF::$time, 'tur' => $this->durum, 'yazi' => $this->ad . ': ' . ($this->durum === 'kayip' ? 'bağlantı kayboldu' : ($this->tur === 'arama' ? 'yapıldı' : 'bağlantı alındı'))]);
		}
	}

	public static function getStructure(Structure $structure)
	{
		$structure->table = 'xf_tb_bl_site';
		$structure->shortName = 'TekBilgin\Backlink:Site';
		$structure->primaryKey = 'site_id';
		$structure->columns = [
			'site_id' => ['type' => self::UINT, 'autoIncrement' => true, 'nullable' => true],
			'ad' => ['type' => self::STR, 'maxLength' => 80, 'required' => 'please_enter_valid_title', 'unique' => 'Bu adla bir site zaten var.'],
			'adres' => ['type' => self::STR, 'maxLength' => 300, 'required' => true],
			'dil' => ['type' => self::STR, 'default' => 'tr', 'allowedValues' => ['tr', 'en']],
			'tur' => ['type' => self::STR, 'default' => 'topluluk', 'allowedValues' => array_keys(self::TUR)],
			'oncelik' => ['type' => self::UINT, 'default' => 2, 'min' => 1, 'max' => 3],
			'sira' => ['type' => self::UINT, 'default' => 0],
			'hedef' => ['type' => self::STR, 'maxLength' => 300, 'default' => ''],
			'nasil' => ['type' => self::STR, 'maxLength' => 600, 'default' => ''],
			'metin' => ['type' => self::STR, 'default' => ''],
			'durum' => ['type' => self::STR, 'default' => 'sirada', 'allowedValues' => array_keys(self::DURUM)],
			'baglanti' => ['type' => self::STR, 'maxLength' => 500, 'default' => ''],
			'bulunan' => ['type' => self::STR, 'maxLength' => 300, 'default' => '', 'forced' => true],
			'rel' => ['type' => self::STR, 'maxLength' => 10, 'default' => ''],
			'sonuc' => ['type' => self::STR, 'maxLength' => 150, 'default' => '', 'forced' => true],
			'kacirma' => ['type' => self::UINT, 'default' => 0],
			'son_bakis' => ['type' => self::UINT, 'default' => 0],
			'alindi' => ['type' => self::UINT, 'default' => 0],
		];
		$structure->getters = ['tur_ad' => ['getter' => 'getTurAd', 'cache' => false], 'durum_ad' => ['getter' => 'getDurumAd', 'cache' => false], 'rel_ad' => ['getter' => 'getRelAd', 'cache' => false]];
		return $structure;
	}
}
