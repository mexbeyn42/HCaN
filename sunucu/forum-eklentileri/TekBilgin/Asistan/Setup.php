<?php

namespace TekBilgin\Asistan;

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
		$this->schemaManager()->createTable('xf_tb_asistan', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('is_id', 'int')->autoIncrement();
			$t->addColumn('post_id', 'int');
			$t->addColumn('thread_id', 'int');
			$t->addColumn('user_id', 'int')->setDefault(0);
			$t->addColumn('tur', 'varchar', 10);
			$t->addColumn('durum', 'varchar', 10)->setDefault('sirada');
			$t->addColumn('tarih', 'int');
			$t->addColumn('bitis', 'int')->setDefault(0);
			$t->addColumn('deneme', 'int')->setDefault(0);
			$t->addColumn('yanit_id', 'int')->setDefault(0);
			$t->addColumn('bilgi', 'varchar', 400)->setDefault('');
			$t->addColumn('metin', 'mediumtext')->nullable();
			$t->addUniqueKey(['post_id', 'tur']);
			$t->addKey(['durum', 'bitis']);
			$t->addKey('thread_id');
		});
	}

	public function uninstallStep1()
	{
		$this->schemaManager()->dropTable('xf_tb_asistan');
	}
}
