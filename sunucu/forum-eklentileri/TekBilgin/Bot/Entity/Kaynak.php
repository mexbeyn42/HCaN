<?php

namespace TekBilgin\Bot\Entity;

use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Structure;

/**
 * @property int|null $kaynak_id
 * @property string $baslik
 * @property string $adres
 * @property int $node_id
 * @property int $gunluk
 * @property bool $aktif
 * @property int $son_bakis
 * @property string $durum
 */
class Kaynak extends Entity
{
	protected function verifyAdres(string &$a): bool
	{
		$a = trim($a);
		if ($a !== '' && !preg_match('~^https?://~i', $a))
		{
			$a = 'https://' . $a;
		}
		if (!preg_match('~^https?://[a-z0-9-]+(\.[a-z0-9-]+)+(/\S*)?$~i', $a))
		{
			$this->error('Adres https://ornek.com/ biçiminde olmalı.', 'adres');
			return false;
		}
		return true;
	}

	public static function getStructure(Structure $structure)
	{
		$structure->table = 'xf_tb_bot_kaynak';
		$structure->shortName = 'TekBilgin\Bot:Kaynak';
		$structure->primaryKey = 'kaynak_id';
		$structure->columns = [
			'kaynak_id' => ['type' => self::UINT, 'autoIncrement' => true, 'nullable' => true],
			'baslik' => ['type' => self::STR, 'maxLength' => 80, 'required' => 'please_enter_valid_title'],
			'adres' => ['type' => self::STR, 'maxLength' => 500, 'required' => true],
			'node_id' => ['type' => self::UINT, 'default' => 0],
			'gunluk' => ['type' => self::UINT, 'default' => 0, 'max' => 50],
			'aktif' => ['type' => self::BOOL, 'default' => true],
			'son_bakis' => ['type' => self::UINT, 'default' => 0],
			'durum' => ['type' => self::STR, 'maxLength' => 250, 'default' => ''],
		];
		$structure->relations = [
			'Forum' => ['entity' => 'XF:Forum', 'type' => self::TO_ONE, 'conditions' => 'node_id', 'primary' => true, 'with' => 'Node'],
		];
		return $structure;
	}
}
