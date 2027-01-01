<?php

namespace TekBilgin\Bot\Entity;

use TekBilgin\Bot\Paylasim;
use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Structure;

/**
 * @property int|null $hedef_id
 * @property string $tur
 * @property string $baslik
 * @property array $ayar
 * @property bool $aktif
 * @property int $sira
 * @property int $son_gonderim
 * @property string $durum
 */
class Hedef extends Entity
{
	public function getAd(): string
	{
		return $this->tur === 'buffer' ? 'Buffer ile' : Paylasim::TUR[$this->tur][0] ?? $this->tur;
	}

	public static function getStructure(Structure $structure)
	{
		$structure->table = 'xf_tb_bot_hedef';
		$structure->shortName = 'TekBilgin\Bot:Hedef';
		$structure->primaryKey = 'hedef_id';
		$structure->columns = [
			'hedef_id' => ['type' => self::UINT, 'autoIncrement' => true, 'nullable' => true],
			'tur' => ['type' => self::STR, 'maxLength' => 20, 'required' => true],
			'baslik' => ['type' => self::STR, 'maxLength' => 80, 'default' => ''],
			'ayar' => ['type' => self::JSON_ARRAY, 'default' => []],
			'aktif' => ['type' => self::BOOL, 'default' => true],
			'sira' => ['type' => self::UINT, 'default' => 10],
			'son_gonderim' => ['type' => self::UINT, 'default' => 0],
			'durum' => ['type' => self::STR, 'maxLength' => 250, 'default' => ''],
		];
		$structure->getters = ['ad' => true];
		return $structure;
	}
}
