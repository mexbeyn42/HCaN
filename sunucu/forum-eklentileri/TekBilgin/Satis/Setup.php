<?php

namespace TekBilgin\Satis;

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
		$s = $this->schemaManager();
		$s->createTable('xf_tb_satis', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('satis_id', 'int')->autoIncrement();
			$t->addColumn('musteri', 'varchar', 80);
			$t->addColumn('iletisim', 'varchar', 150)->setDefault('');
			$t->addColumn('alan', 'varchar', 100);
			$t->addColumn('urun', 'varchar', 20);
			$t->addColumn('gun', 'int')->setDefault(0);
			$t->addColumn('kodlar', 'text');
			$t->addColumn('bitis', 'int')->setDefault(0);
			$t->addColumn('notu', 'varchar', 500)->setDefault('');
			$t->addColumn('iptal', 'tinyint')->setDefault(0);
			$t->addColumn('tarih', 'int')->setDefault(0);
			$t->addKey('alan');
		});
		$s->createTable('xf_tb_satis_paket', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('urun', 'varchar', 20)->primaryKey();
			$t->addColumn('surum', 'varchar', 20);
			$t->addColumn('ad', 'varchar', 150);
			$t->addColumn('dosya', 'varchar', 60);
			$t->addColumn('boyut', 'int')->setDefault(0);
			$t->addColumn('tarih', 'int')->setDefault(0);
		});
	}

	public function uninstallStep1()
	{
		foreach (['xf_tb_satis', 'xf_tb_satis_paket'] AS $t)
		{
			$this->schemaManager()->dropTable($t);
		}
		\XF\Util\File::deleteDirectory(rtrim(Paket::yol(), '/'));
	}
}
