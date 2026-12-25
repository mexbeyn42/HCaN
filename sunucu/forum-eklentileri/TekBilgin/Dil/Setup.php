<?php

namespace TekBilgin\Dil;

use XF\AddOn\AbstractSetup;
use XF\AddOn\StepRunnerInstallTrait;
use XF\AddOn\StepRunnerUninstallTrait;
use XF\AddOn\StepRunnerUpgradeTrait;
use XF\Db\Schema\Create;

class Setup extends AbstractSetup
{
	use StepRunnerInstallTrait;
	use StepRunnerUpgradeTrait;
	use StepRunnerUninstallTrait;

	public function installStep1()
	{
		$this->schemaManager()->createTable('xf_tb_dil', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('post_id', 'int')->primaryKey();
			$t->addColumn('ozet', 'varchar', 32)->setDefault('');
			$t->addColumn('veri', 'mediumblob')->nullable();
			$t->addColumn('tarih', 'int')->setDefault(0);
			$t->addKey('tarih');
		});
	}

	public function uninstallStep1()
	{
		$this->schemaManager()->dropTable('xf_tb_dil');
	}
}
