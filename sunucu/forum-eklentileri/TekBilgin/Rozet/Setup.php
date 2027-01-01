<?php

namespace TekBilgin\Rozet;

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
		$this->schemaManager()->createTable('xf_tb_rozet', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('user_id', 'int')->primaryKey();
			$t->addColumn('puan', 'int')->setDefault(0);
			$t->addColumn('veri', 'varchar', 250)->setDefault('');
			$t->addColumn('tarih', 'int')->setDefault(0);
			$t->addKey('puan');
		});
	}

	public function installStep2()
	{
		Rozetler::hesapla();
	}

	public function uninstallStep1()
	{
		$this->schemaManager()->dropTable('xf_tb_rozet');
	}
}
