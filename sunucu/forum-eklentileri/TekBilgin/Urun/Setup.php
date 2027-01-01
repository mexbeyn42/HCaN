<?php

namespace TekBilgin\Urun;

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
		self::tablo();
	}

	public static function tablo(): void
	{
		$sm = \XF::db()->getSchemaManager();
		$sm->createTable('xf_tb_urun', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('urun_id', 'int')->autoIncrement();
			$t->addColumn('anahtar', 'varchar', 190);
			$t->addColumn('tur', 'varchar', 10);
			$t->addColumn('marka', 'varchar', 40);
			$t->addColumn('model', 'varchar', 150);
			$t->addColumn('sku', 'int')->setDefault(0);
			$t->addColumn('fiyat', 'int')->setDefault(0);
			$t->addColumn('stok', 'tinyint')->setDefault(0);
			$t->addColumn('fiyat_tarih', 'int')->setDefault(0);
			$t->addColumn('thread_id', 'int')->setDefault(0);
			$t->addColumn('yayin', 'int')->setDefault(0);
			$t->addColumn('durum', 'varchar', 10)->setDefault('sira');
			$t->addColumn('veri', 'mediumblob');
			$t->addUniqueKey('anahtar');
			$t->addKey('thread_id');
			$t->addKey(['durum', 'tur']);
		});
		$sm->createTable('xf_tb_urun_kaynak', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('kaynak_id', 'int')->autoIncrement();
			$t->addColumn('ozet', 'char', 32);
			$t->addColumn('adres', 'varchar', 300);
			$t->addColumn('tur', 'varchar', 10);
			$t->addColumn('urun_id', 'int')->setDefault(0);
			$t->addColumn('renk', 'varchar', 40)->setDefault('');
			$t->addColumn('surum', 'varchar', 40)->setDefault('');
			$t->addColumn('fiyat', 'int')->setDefault(0);
			$t->addColumn('stok', 'tinyint')->setDefault(0);
			$t->addColumn('bakis', 'int')->setDefault(0);
			$t->addColumn('hata', 'tinyint')->setDefault(0);
			$t->addUniqueKey('ozet');
			$t->addKey('urun_id');
			$t->addKey('bakis');
		});
	}

	/** Bölümler ayarlar içe aktarıldıktan sonra açılır */
	public function postInstall(array &$stateChanges)
	{
		$no = Kur::bolumler();
		if ($no && \XF::isAddOnActive('TekBilgin/Vitrin'))
		{
			Kur::vitrin($no, 27);
		}
		Alan::kur();
	}

	public function postUpgrade($previousVersion, array &$stateChanges)
	{
		Alan::kur();
	}

	public function uninstallStep1()
	{
		Alan::kaldir();
		$this->schemaManager()->dropTable('xf_tb_urun');
		$this->schemaManager()->dropTable('xf_tb_urun_kaynak');
	}
}
