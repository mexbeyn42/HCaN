<?php

namespace TekBilgin\Download;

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
		$sm = $this->schemaManager();
		$sm->createTable('xf_tek_dl_dosya', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('data_id', 'int');
			$t->addColumn('sha256', 'char', 64)->setDefault('');
			$t->addColumn('durum', 'tinyint')->setDefault(0);
			$t->addColumn('analiz', 'varchar', 200)->setDefault('');
			$t->addColumn('zararli', 'smallint')->setDefault(0);
			$t->addColumn('supheli', 'smallint')->setDefault(0);
			$t->addColumn('toplam', 'smallint')->setDefault(0);
			$t->addColumn('tarih', 'int')->setDefault(0);
			$t->addColumn('deneme', 'tinyint')->setDefault(0);
			$t->addColumn('sonraki', 'int')->setDefault(0);
			$t->addPrimaryKey('data_id');
			$t->addKey(['durum', 'sonraki']);
		});
		$sm->createTable('xf_tek_dl_indiren', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('attachment_id', 'int');
			$t->addColumn('user_id', 'int');
			$t->addColumn('ilk', 'int');
			$t->addColumn('son', 'int');
			$t->addColumn('adet', 'int')->setDefault(1);
			$t->addPrimaryKey(['attachment_id', 'user_id']);
			$t->addKey(['attachment_id', 'son']);
		});
	}

	public function installStep2()
	{
		$this->herkeseAc();
	}

	public function upgrade1000170Step1()
	{
		$this->herkeseAc();
	}

	/** "İndirenleri görebilir" izni bütün gruplarda açık başlar; yönetici istediği grupta kapatır. */
	protected function herkeseAc()
	{
		$this->db()->query("
			INSERT IGNORE INTO xf_permission_entry (user_group_id, user_id, permission_group_id, permission_id, permission_value, permission_value_int)
			SELECT user_group_id, 0, 'general', 'tekDlIndirenler', 'allow', 0 FROM xf_user_group
		");
	}

	public function postInstall(array &$stateChanges)
	{
		$this->app->jobManager()->enqueueUnique('permissionRebuild', \XF\Job\PermissionRebuild::class, [], false);
	}

	public function postUpgrade($previousVersion, array &$stateChanges)
	{
		$this->app->jobManager()->enqueueUnique('permissionRebuild', \XF\Job\PermissionRebuild::class, [], false);
	}

	public function uninstallStep1()
	{
		$sm = $this->schemaManager();
		$sm->dropTable('xf_tek_dl_dosya');
		$sm->dropTable('xf_tek_dl_indiren');
		Dosyalar::temizle(0);
	}
}
