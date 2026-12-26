<?php

namespace TekBilgin\Vitrin\XF\Entity;

use XF\Mvc\Entity\Structure;

/** Konunun ana sayfada (Vitrin) sabit olup olmadığını söyler. Listede değer önceden yazılır, konu sayfasında tek sorgu yapılır. */
class Thread extends XFCP_Thread
{
	protected $tbVitrinSabitDeger = null;

	public function tbVitrinSabitYaz(bool $v): void
	{
		$this->tbVitrinSabitDeger = $v;
	}

	public function getTbVitrinSabit(): bool
	{
		return $this->tbVitrinSabitDeger ??= (bool) $this->db()->fetchOne('SELECT 1 FROM xf_tb_vitrin_sabit WHERE thread_id = ?', $this->thread_id);
	}

	public static function getStructure(Structure $structure)
	{
		$structure = parent::getStructure($structure);
		$structure->getters['tb_vitrin_sabit'] = false;
		return $structure;
	}
}
