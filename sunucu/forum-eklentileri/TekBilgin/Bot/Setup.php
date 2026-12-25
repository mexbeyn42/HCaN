<?php

namespace TekBilgin\Bot;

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
		$s->createTable('xf_tb_bot_kaynak', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('kaynak_id', 'int')->autoIncrement();
			$t->addColumn('baslik', 'varchar', 80);
			$t->addColumn('adres', 'varchar', 500);
			$t->addColumn('node_id', 'int')->setDefault(0);
			$t->addColumn('gunluk', 'int')->setDefault(0);
			$t->addColumn('aktif', 'tinyint')->setDefault(1);
			$t->addColumn('son_bakis', 'int')->setDefault(0);
			$t->addColumn('durum', 'varchar', 250)->setDefault('');
		});
		$s->createTable('xf_tb_bot_is', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('is_id', 'int')->autoIncrement();
			$t->addColumn('kaynak_id', 'int');
			$t->addColumn('adres', 'varchar', 500);
			$t->addColumn('adres_ozet', 'char', 32);
			$t->addColumn('kaynak_baslik', 'varchar', 250);
			$t->addColumn('baslik', 'varchar', 250)->setDefault('');
			$t->addColumn('asama', 'varchar', 12)->setDefault('yaz');
			$t->addColumn('dilim', 'int')->setDefault(0);
			$t->addColumn('tarih', 'int');
			$t->addColumn('sonraki', 'int')->setDefault(0);
			$t->addColumn('deneme', 'int')->setDefault(0);
			$t->addColumn('tur', 'int')->setDefault(0);
			$t->addColumn('ozgunluk', 'int')->setDefault(0);
			$t->addColumn('thread_id', 'int')->setDefault(0);
			$t->addColumn('bilgi', 'varchar', 500)->setDefault('');
			$t->addColumn('veri', 'mediumblob')->nullable();
			$t->addUniqueKey('adres_ozet');
			$t->addKey(['asama', 'sonraki']);
			$t->addKey('dilim');
			$t->addKey('thread_id');
		});
	}

	public function installStep2()
	{
		foreach ([['DroidWin', 'https://droidwin.com/'], ['Technastic Android', 'https://technastic.com/android/']] AS [$b, $a])
		{
			if (!$this->db()->fetchOne('SELECT 1 FROM xf_tb_bot_kaynak WHERE adres = ?', $a))
			{
				$this->db()->insert('xf_tb_bot_kaynak', ['baslik' => $b, 'adres' => $a]);
			}
		}
	}

	public function installStep3()
	{
		$this->schemaManager()->createTable('xf_tb_bot_hedef', function (\XF\Db\Schema\Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('hedef_id', 'int')->autoIncrement();
			$t->addColumn('tur', 'varchar', 20);
			$t->addColumn('baslik', 'varchar', 80)->setDefault('');
			$t->addColumn('ayar', 'blob');
			$t->addColumn('aktif', 'tinyint')->setDefault(1);
			$t->addColumn('sira', 'int')->setDefault(10);
			$t->addColumn('son_gonderim', 'int')->setDefault(0);
			$t->addColumn('durum', 'varchar', 250)->setDefault('');
		});
	}

	public function uninstallStep1()
	{
		$this->schemaManager()->dropTable('xf_tb_bot_kaynak');
		$this->schemaManager()->dropTable('xf_tb_bot_is');
		$this->schemaManager()->dropTable('xf_tb_bot_hedef');
	}
}
