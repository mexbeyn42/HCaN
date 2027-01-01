<?php

namespace TekBilgin\Download\Entity;

use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Structure;

/** Dosyayı indiren üye. */
class Indiren extends Entity
{
	public static function getStructure(Structure $structure)
	{
		$structure->table = 'xf_tek_dl_indiren';
		$structure->shortName = 'TekBilgin\Download:Indiren';
		$structure->primaryKey = ['attachment_id', 'user_id'];
		$structure->columns = [
			'attachment_id' => ['type' => self::UINT, 'required' => true],
			'user_id' => ['type' => self::UINT, 'required' => true],
			'ilk' => ['type' => self::UINT, 'default' => \XF::$time],
			'son' => ['type' => self::UINT, 'default' => \XF::$time],
			'adet' => ['type' => self::UINT, 'default' => 1],
		];
		$structure->relations = [
			'User' => ['entity' => 'XF:User', 'type' => self::TO_ONE, 'conditions' => 'user_id', 'primary' => true],
		];

		return $structure;
	}
}
