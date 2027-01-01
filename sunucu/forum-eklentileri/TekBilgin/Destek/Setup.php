<?php

namespace TekBilgin\Destek;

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
		$this->schemaManager()->createTable('xf_tb_destek', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('thread_id', 'int')->primaryKey();
			$t->addColumn('tur', 'int');
			$t->addColumn('durum', 'tinyint')->setDefault(0);
			$t->addColumn('kim', 'varchar', 10)->setDefault('');
			$t->addColumn('user_id', 'int')->setDefault(0);
			$t->addColumn('tarih', 'int')->setDefault(0);
			$t->addColumn('post_id', 'int')->setDefault(0);
			$t->addKey(['durum', 'tur']);
		});
	}

	/** Ön ekler Tek Ön Ek eklentisinin tasarımını kullanır; ayarlar içe aktarıldıktan sonra açılır */
	public function postInstall(array &$stateChanges)
	{
		if (class_exists(\TekBilgin\Onek\Tasarim::class))
		{
			Destek::kur();
		}
	}

	/** Ön ekler ve konular kalır, yalnız kapanış kayıtları silinir */
	public function uninstallStep1()
	{
		$this->schemaManager()->dropTable('xf_tb_destek');
	}
}
