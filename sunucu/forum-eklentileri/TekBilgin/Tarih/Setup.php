<?php

namespace TekBilgin\Tarih;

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
		// Yılın her günü için tek satır: ertesi yıl aynı konu yenilenir, ikinci kez açılmaz
		$this->schemaManager()->createTable('xf_tb_tarih', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('gun', 'char', 5)->primaryKey();
			$t->addColumn('yil', 'smallint')->setDefault(0);
			$t->addColumn('durum', 'varchar', 8)->setDefault('sec');
			$t->addColumn('thread_id', 'int')->setDefault(0);
			$t->addColumn('veri', 'mediumtext')->nullable();
			$t->addColumn('manset', 'text')->nullable();
			$t->addColumn('deneme', 'int')->setDefault(0);
			$t->addColumn('sonraki', 'int')->setDefault(0);
			$t->addColumn('bilgi', 'varchar', 300)->setDefault('');
			$t->addColumn('yayin', 'int')->setDefault(0);
			$t->addKey('yayin');
		});
	}

	public function uninstallStep1()
	{
		$this->schemaManager()->dropTable('xf_tb_tarih');
	}
}
