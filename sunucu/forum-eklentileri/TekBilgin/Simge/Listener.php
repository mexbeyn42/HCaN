<?php

namespace TekBilgin\Simge;

use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Manager;
use XF\Mvc\Entity\Structure;

class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		if (!\TekBilgin\Simge\Lisans::acik()) { return; }
		$templater->addFunction('tb_simge', function ($t, &$escape, $node, $yeni = false, $renk = 'renkli')
		{
			try
			{
				return Simge::coz($node, (bool) $yeni, (string) $renk);
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Bölüm simgesi: ');
				return [];
			}
		});
	}

	public static function dugum(Manager $em, Structure &$structure)
	{
		if (!\TekBilgin\Simge\Lisans::acik()) { return; }
		foreach (['tb_simge' => 200, 'tb_simge_yeni' => 200, 'tb_simge_renk' => 40, 'tb_simge_zemin' => 40] AS $ad => $boy)
		{
			$structure->columns[$ad] = ['type' => Entity::STR, 'maxLength' => $boy, 'default' => ''];
		}
	}

	/** Bölümlere yazılan Font Awesome simgeleri forumun simge dosyasına girer. */
	public static function simge(array &$steps, \XF\Service\Icon\UsageAnalyzerService $s)
	{
		$steps['tb_simge'] = [function () use ($s)
		{
			$s->recordIconsFromClassPairs('tb_simge', \XF::db()->fetchPairs("SELECT node_id, CONCAT(tb_simge, ' ', tb_simge_yeni) FROM xf_node WHERE CONCAT(tb_simge, tb_simge_yeni) LIKE 'fa%'"));
			return null;
		}];
	}
}
