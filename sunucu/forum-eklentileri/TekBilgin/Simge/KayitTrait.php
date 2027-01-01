<?php

namespace TekBilgin\Simge;

use XF\Entity\Node;
use XF\Mvc\FormAction;

/** Bölüm düzenleme formundaki simge alanlarını kaydeder. */
trait KayitTrait
{
	protected function nodeSaveProcess(Node $node)
	{
		$form = parent::nodeSaveProcess($node);
		if (!$this->filter('tb_simge_form', 'bool'))
		{
			return $form;
		}
		$g = $this->filter(['tb_simge' => 'str', 'tb_simge_yeni' => 'str', 'tb_simge_renk' => 'str', 'tb_simge_zemin' => 'str']);
		$hata = false;
		foreach (['tb_simge', 'tb_simge_yeni'] AS $a)
		{
			$d = Simge::denetle($g[$a]);
			$hata = $hata || $d === null;
			$g[$a] = (string) $d;
		}
		$renk = false;
		foreach (['tb_simge_renk', 'tb_simge_zemin'] AS $a)
		{
			$d = Simge::renk($g[$a]);
			$renk = $renk || ($d === '' && trim($g[$a]) !== '');
			$g[$a] = $d;
		}
		$form->validate(function (FormAction $form) use ($hata, $renk)
		{
			if ($hata)
			{
				$form->logError('Simge alanına resim adresi, "fa-star" gibi bir simge adı ya da en çok 4 harf yazılabilir.', 'tb_simge');
			}
			if ($renk)
			{
				$form->logError('Simge rengi #1f73b7 gibi bir renk olmalı.', 'tb_simge_renk');
			}
		});
		$form->setupEntityInput($node, $g);
		$form->complete(fn() => Simge::paketle($node->tb_simge, $node->tb_simge_yeni));
		return $form;
	}
}
