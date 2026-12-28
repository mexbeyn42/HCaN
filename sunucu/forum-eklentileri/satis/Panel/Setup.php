<?php

namespace TekBilgin\Panel;

use XF\AddOn\AbstractSetup;

class Setup extends AbstractSetup
{
	public function install(array $stepParams = [])
	{
	}

	public function upgrade(array $stepParams = [])
	{
	}

	/** Kaldırılınca ölçüm dosyaları da silinir */
	public function uninstall(array $stepParams = [])
	{
		\XF\Util\File::deleteDirectory(\XF\Util\File::canonicalizePath(\XF::config('internalDataPath')) . '/tb_panel');
	}
}
