<?php

namespace TekBilgin\Simge;

use XF\AddOn\AbstractSetup;
use XF\AddOn\StepRunnerInstallTrait;
use XF\AddOn\StepRunnerUninstallTrait;
use XF\AddOn\StepRunnerUpgradeTrait;
use XF\Db\Schema\Alter;

class Setup extends AbstractSetup
{
	use StepRunnerInstallTrait;
	use StepRunnerUpgradeTrait;
	use StepRunnerUninstallTrait;

	public function installStep1()
	{
		$sm = $this->schemaManager();
		$sm->alterTable('xf_node', function (Alter $t) use ($sm)
		{
			foreach (['tb_simge' => 200, 'tb_simge_yeni' => 200, 'tb_simge_renk' => 40, 'tb_simge_zemin' => 40] AS $ad => $boy)
			{
				if (!$sm->columnExists('xf_node', $ad))
				{
					$t->addColumn($ad, 'varchar', $boy)->setDefault('');
				}
			}
		});
	}

	/** Eski simge eklentisinin resimleri kendi klasörümüze, seçimleri kendi sütunlarımıza kopyalanır. */
	public function installStep2()
	{
		$kok = \XF::getRootDirectory() . '/';
		$eski = 'data/assets/xgt_forumikonlari/';
		foreach (['', 'gri/'] AS $alt)
		{
			foreach (glob($kok . $eski . $alt . '*.{webp,png,jpg,jpeg,gif,svg,avif}', GLOB_BRACE) ?: [] AS $f)
			{
				$h = $kok . Simge::KLASOR . $alt . basename($f);
				if (!is_file($h))
				{
					\XF\Util\File::copyFile($f, $h);
				}
			}
		}
		if ($this->schemaManager()->columnExists('xf_node', 'xgt_okunmamis_ikon_value'))
		{
			$this->db()->query("UPDATE xf_node SET tb_simge = REPLACE(COALESCE(xgt_ikon_value, ''), ?, ?), tb_simge_yeni = REPLACE(COALESCE(xgt_okunmamis_ikon_value, ''), ?, ?) WHERE tb_simge = '' AND xgt_ikon_type <> ''", [$eski, Simge::KLASOR, $eski, Simge::KLASOR]);
		}
	}

	public function uninstallStep1()
	{
		$this->schemaManager()->alterTable('xf_node', function (Alter $t)
		{
			$t->dropColumns(['tb_simge', 'tb_simge_yeni', 'tb_simge_renk', 'tb_simge_zemin']);
		});
	}
}
