<?php

namespace TekBilgin\Tema;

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

	/** Üyenin son girişi: yalnız tarayıcı, işletim sistemi ve ülke. IP adresi yazılmaz. */
	public function installStep1()
	{
		if ($this->schemaManager()->tableExists('xf_tb_cihaz'))
		{
			return;
		}
		$this->schemaManager()->createTable('xf_tb_cihaz', function (Create $t)
		{
			$t->addColumn('user_id', 'int')->primaryKey();
			$t->addColumn('isletim', 'varchar', 12)->setDefault('');
			$t->addColumn('tarayici', 'varchar', 12)->setDefault('');
			$t->addColumn('ulke', 'char', 2)->setDefault('');
		});
	}

	public function upgrade1090770Step1()
	{
		$this->installStep1();
	}

	/** Yönetimin verdiği yıldız ve profildeki üye alanları */
	public function installStep2()
	{
		if (!$this->schemaManager()->tableExists('xf_tb_yildiz'))
		{
			$this->schemaManager()->createTable('xf_tb_yildiz', function (Create $t)
			{
				$t->addColumn('user_id', 'int')->primaryKey();
				$t->addColumn('sayi', 'tinyint')->setDefault(0);
				$t->addColumn('veren', 'int')->setDefault(0);
				$t->addColumn('tarih', 'int')->setDefault(0);
			});
		}
		Uye::alanKur();
	}

	public function upgrade1091470Step1()
	{
		$this->installStep2();
	}

	/** Üye alanları kalır: içinde üyelerin yazdıkları vardır */
	public function uninstallStep1()
	{
		$this->schemaManager()->dropTable('xf_tb_yildiz');
		$this->schemaManager()->dropTable('xf_tb_cihaz');
	}
}
