<?php

namespace TekBilgin\Onek;

use XF\AddOn\AbstractSetup;
use XF\AddOn\StepRunnerInstallTrait;
use XF\AddOn\StepRunnerUninstallTrait;
use XF\AddOn\StepRunnerUpgradeTrait;

class Setup extends AbstractSetup
{
	use StepRunnerInstallTrait;
	use StepRunnerUpgradeTrait;
	use StepRunnerUninstallTrait;

	/** Eski yazı ve sınıf saklanır; eklenti kaldırılınca geri yazılır. Önek kayıtlarına dokunulmaz. */
	const AFIS = [1 => ['Misafir', 'misafir'], 2 => ['Kayıtlı', 'kayitli'], 3 => ['Kurucu', 'kurucu'], 4 => ['Moderatör', 'moderator'], 5 => ['Premium', 'premium']];

	public function installStep1()
	{
		$db = $this->db();
		$eski = $db->fetchAllKeyed('SELECT user_group_id, banner_text, banner_css_class FROM xf_user_group', 'user_group_id');
		$this->app->registry()->set('tbOnekEski', $eski);
		foreach (self::AFIS AS $id => [$yazi, $sinif])
		{
			// Yalnız adı hâlâ beklenen gruplar değişir; başka sitede kurulursa kendi afişleri kalır.
			$g = $this->app->em()->find('XF:UserGroup', $id);
			if ($g && mb_strpos($g->banner_text, $yazi) !== false)
			{
				$gizli = strpos($g->banner_css_class, 'userBanner--hidden') !== false ? ' userBanner--hidden' : '';
				$g->banner_text = $yazi;
				$g->banner_css_class = 'userBanner' . $gizli . ' tbo tbo--' . $sinif;
				$g->save();
			}
		}
	}

	public function uninstallStep1()
	{
		foreach ($this->app->registry()->get('tbOnekEski') ?: [] AS $id => $e)
		{
			$g = $this->app->em()->find('XF:UserGroup', $id);
			if ($g && strpos($g->banner_css_class, 'tbo--') !== false)
			{
				$g->banner_text = $e['banner_text'];
				$g->banner_css_class = $e['banner_css_class'];
				$g->save();
			}
		}
		$this->app->registry()->delete('tbOnekEski');
		$this->app->registry()->delete('tbOnek');
		$this->db()->update('xf_thread_prefix', ['css_class' => 'label label--primary'], "css_class LIKE 'xgt\\_onek\\_tasarim :p%'");
		$this->app->repository('XF:ThreadPrefix')->rebuildPrefixCache();
	}
}
