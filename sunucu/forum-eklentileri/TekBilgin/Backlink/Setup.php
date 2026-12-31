<?php

namespace TekBilgin\Backlink;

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
		$s->createTable('xf_tb_bl_site', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('site_id', 'int')->autoIncrement();
			$t->addColumn('ad', 'varchar', 80);
			$t->addColumn('adres', 'varchar', 300);
			$t->addColumn('dil', 'varchar', 5)->setDefault('tr');
			$t->addColumn('tur', 'varchar', 12)->setDefault('topluluk');
			$t->addColumn('oncelik', 'tinyint')->setDefault(2);
			$t->addColumn('sira', 'int')->setDefault(0);
			$t->addColumn('hedef', 'varchar', 300)->setDefault('');
			$t->addColumn('nasil', 'varchar', 600)->setDefault('');
			$t->addColumn('metin', 'text');
			$t->addColumn('durum', 'varchar', 10)->setDefault('sirada');
			$t->addColumn('baglanti', 'varchar', 500)->setDefault('');
			$t->addColumn('bulunan', 'varchar', 300)->setDefault('');
			$t->addColumn('rel', 'varchar', 10)->setDefault('');
			$t->addColumn('sonuc', 'varchar', 150)->setDefault('');
			$t->addColumn('kacirma', 'tinyint')->setDefault(0);
			$t->addColumn('son_bakis', 'int')->setDefault(0);
			$t->addColumn('alindi', 'int')->setDefault(0);
			$t->addUniqueKey('ad');
			$t->addKey(['durum', 'son_bakis']);
		});
		$s->createTable('xf_tb_bl_gelen', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('alan', 'varchar', 100)->primaryKey();
			$t->addColumn('adres', 'varchar', 300)->setDefault('');
			$t->addColumn('hedef', 'varchar', 300)->setDefault('');
			$t->addColumn('sayi', 'int')->setDefault(0);
			$t->addColumn('ilk', 'int')->setDefault(0);
			$t->addColumn('son', 'int')->setDefault(0);
			$t->addColumn('gizli', 'tinyint')->setDefault(0);
			$t->addKey('son');
		});
		$s->createTable('xf_tb_bl_olay', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('olay_id', 'int')->autoIncrement();
			$t->addColumn('tarih', 'int');
			$t->addColumn('tur', 'varchar', 10);
			$t->addColumn('yazi', 'varchar', 250);
			$t->addKey('tarih');
		});
	}

	public function installStep2()
	{
		Liste::ekle();
	}

	public function uninstallStep1()
	{
		foreach (['xf_tb_bl_site', 'xf_tb_bl_gelen', 'xf_tb_bl_olay'] AS $t)
		{
			$this->schemaManager()->dropTable($t);
		}
		\XF::registry()->delete(['tbBacklink', 'tbBlGun', 'tbBlBakilan', 'tbBlKirik', 'tbBlHedef']);
	}
}
