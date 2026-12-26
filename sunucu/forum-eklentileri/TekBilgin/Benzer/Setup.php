<?php

namespace TekBilgin\Benzer;

use XF\AddOn\AbstractSetup;
use XF\AddOn\StepRunnerInstallTrait;
use XF\AddOn\StepRunnerUninstallTrait;
use XF\AddOn\StepRunnerUpgradeTrait;
use XF\Db\Schema\Alter;
use XF\Db\Schema\Create;

class Setup extends AbstractSetup
{
	use StepRunnerInstallTrait;
	use StepRunnerUpgradeTrait;
	use StepRunnerUninstallTrait;

	public function installStep1()
	{
		$this->schemaManager()->createTable('xf_tb_benzer', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('thread_id', 'int')->primaryKey();
			$t->addColumn('benzer', 'varchar', 250)->setDefault('');
			$t->addColumn('tarih', 'int')->setDefault(0);
			$t->addColumn('kapak', 'varchar', 500)->nullable();
			$t->addColumn('kapak_tarih', 'int')->setDefault(0);
		});
	}

	public function installStep2()
	{
		$this->schemaManager()->alterTable('xf_thread', function (Alter $t)
		{
			$t->addKey('title', 'tb_benzer_baslik')->type('fulltext');
		});
	}

	public function uninstallStep1()
	{
		$this->schemaManager()->dropTable('xf_tb_benzer');
		$this->schemaManager()->alterTable('xf_thread', function (Alter $t)
		{
			$t->dropIndexes('tb_benzer_baslik');
		});
	}
}
