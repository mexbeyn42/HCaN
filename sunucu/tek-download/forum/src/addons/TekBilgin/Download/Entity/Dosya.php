<?php

namespace TekBilgin\Download\Entity;

use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Structure;

/** Bir dosyanın VirusTotal durumu. */
class Dosya extends Entity
{
	public static function getStructure(Structure $structure)
	{
		$structure->table = 'xf_tek_dl_dosya';
		$structure->shortName = 'TekBilgin\Download:Dosya';
		$structure->primaryKey = 'data_id';
		$structure->columns = [
			'data_id' => ['type' => self::UINT, 'required' => true],
			'sha256' => ['type' => self::STR, 'maxLength' => 64, 'default' => ''],
			'durum' => ['type' => self::UINT, 'default' => 0],
			'analiz' => ['type' => self::STR, 'maxLength' => 200, 'default' => ''],
			'zararli' => ['type' => self::UINT, 'default' => 0],
			'supheli' => ['type' => self::UINT, 'default' => 0],
			'toplam' => ['type' => self::UINT, 'default' => 0],
			'tarih' => ['type' => self::UINT, 'default' => 0],
			'deneme' => ['type' => self::UINT, 'default' => 0],
			'sonraki' => ['type' => self::UINT, 'default' => 0],
		];

		return $structure;
	}
}
