<?php

namespace TekBilgin\Vitrin\Entity;

use TekBilgin\Vitrin\Liste;
use TekBilgin\Vitrin\Turler;
use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Structure;

/**
 * @property int|null $sekme_id
 * @property string $tur
 * @property string $baslik
 * @property string $simge
 * @property int $sira
 * @property bool $aktif
 * @property array $ayar
 */
class Sekme extends Entity
{
	public function getTurAdi(): string
	{
		return Turler::LISTE[$this->tur][2] ?? $this->tur;
	}

	/** Simge yalnız Font Awesome sınıfı olabilir: "fa-star" ya da "fad fa-star" */
	protected function verifySimge(string &$s): bool
	{
		$s = trim(preg_replace('~\s+~', ' ', $s));
		if ($s !== '' && !preg_match('~^(?:fa[a-z]{0,2} )?fa-[a-z0-9-]+$~', $s))
		{
			$this->error('Simge "fa-star" ya da "fad fa-star" biçiminde yazılmalı.', 'simge');
			return false;
		}
		return true;
	}

	protected function verifyTur(string &$t): bool
	{
		if (!isset(Turler::LISTE[$t]))
		{
			$this->error('Bilinmeyen sekme türü.', 'tur');
			return false;
		}
		return true;
	}

	protected function _postSave()
	{
		Liste::temizle();
		if ($this->simge !== '' && $this->isChanged('simge'))
		{
			\XF::repository('XF:Icon')->enqueueUsageAnalyzer('tb_vitrin');
		}
	}

	protected function _postDelete()
	{
		Liste::temizle();
	}

	public static function getStructure(Structure $structure)
	{
		$structure->table = 'xf_tb_vitrin';
		$structure->shortName = 'TekBilgin\Vitrin:Sekme';
		$structure->primaryKey = 'sekme_id';
		$structure->columns = [
			'sekme_id' => ['type' => self::UINT, 'autoIncrement' => true, 'nullable' => true],
			'tur' => ['type' => self::STR, 'maxLength' => 20, 'required' => true],
			'baslik' => ['type' => self::STR, 'maxLength' => 60, 'required' => 'please_enter_valid_title'],
			'simge' => ['type' => self::STR, 'maxLength' => 60, 'default' => ''],
			'sira' => ['type' => self::UINT, 'default' => 10],
			'aktif' => ['type' => self::BOOL, 'default' => true],
			'ayar' => ['type' => self::JSON_ARRAY, 'default' => Turler::AYAR],
		];
		$structure->getters = ['tur_adi' => true];
		return $structure;
	}
}
