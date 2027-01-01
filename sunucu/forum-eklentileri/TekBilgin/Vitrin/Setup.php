<?php

namespace TekBilgin\Vitrin;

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
		$this->schemaManager()->createTable('xf_tb_vitrin', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('sekme_id', 'int')->autoIncrement();
			$t->addColumn('tur', 'varchar', 20);
			$t->addColumn('baslik', 'varchar', 60);
			$t->addColumn('simge', 'varchar', 60)->setDefault('');
			$t->addColumn('sira', 'int')->setDefault(10);
			$t->addColumn('aktif', 'tinyint')->setDefault(1);
			$t->addColumn('ayar', 'blob');
			$t->addKey('sira');
		});
	}

	/** Boş tabloya sekmeler yazılır: eski istatistik eklentisi varsa onun sekmeleri, yoksa hazır altı sekme. */
	public function installStep2()
	{
		$db = $this->db();
		if ($db->fetchOne('SELECT COUNT(*) FROM xf_tb_vitrin'))
		{
			return;
		}
		$esle = ['yeni_konular' => 'yeni_konu', 'yeni_mesajlar' => 'yeni_mesaj', 'one_cikanlar' => 'one_cikan', 'encok_mesaj' => 'cok_mesaj', 'encok_tepki' => 'cok_tepki', 'encok_goruntulenen' => 'cok_okunan'];
		$l = [];
		if ($this->schemaManager()->tableExists('xgt_forum_istatistik'))
		{
			foreach ($db->fetchAll('SELECT * FROM xgt_forum_istatistik ORDER BY display_order, veri_id') AS $e)
			{
				if (!isset($esle[$e['icerik_id']]))
				{
					continue;
				}
				$tur = $esle[$e['icerik_id']];
				$o = json_decode($e['options'], true) ?: [];
				$haric = array_values(array_filter(array_map('intval', (array) ($o['excluded_node_ids'] ?? []))));
				$l[] = [$tur, trim((string) ($e['custom_title'] ?? '')) ?: Turler::LISTE[$tur][0], (string) $e['veri_ikonu'], (int) $e['active'], ['kapsam' => 'haric', 'bolum' => $haric]];
			}
		}
		if (!$l)
		{
			foreach (['yeni_konu', 'yeni_mesaj', 'sabit', 'one_cikan', 'cok_mesaj', 'cok_tepki', 'cok_okunan'] AS $tur)
			{
				$l[] = [$tur, Turler::LISTE[$tur][0], Turler::LISTE[$tur][1], 1, []];
			}
		}
		foreach ($l AS $n => [$tur, $baslik, $simge, $aktif, $ayar])
		{
			$db->insert('xf_tb_vitrin', ['tur' => $tur, 'baslik' => mb_substr($baslik, 0, 60), 'simge' => mb_substr($simge, 0, 60), 'sira' => ($n + 1) * 10, 'aktif' => $aktif, 'ayar' => json_encode($ayar + Turler::AYAR)]);
		}
	}

	public function upgrade1060070Step1()
	{
		self::yeniSekmeler();
	}

	/** 1.6.0 ile gelen sekmeler: yoksa eklenir */
	public static function yeniSekmeler(): void
	{
		$db = \XF::db();
		foreach (['sabit' => 35, 'cok_indirilen' => 85, 'uye_ay' => 90, 'uye_yeni' => 95] AS $tur => $sira)
		{
			if (!$db->fetchOne('SELECT COUNT(*) FROM xf_tb_vitrin WHERE tur = ?', $tur))
			{
				$db->insert('xf_tb_vitrin', ['tur' => $tur, 'baslik' => Turler::LISTE[$tur][0], 'simge' => str_replace('fa-', 'fad fa-', Turler::LISTE[$tur][1]), 'sira' => $sira, 'aktif' => 1, 'ayar' => json_encode(Turler::AYAR)]);
			}
		}
		Liste::temizle();
		\XF::repository('XF:Icon')->enqueueUsageAnalyzer('tb_vitrin');
	}

	public function installStep3()
	{
		$this->sabitTablo();
	}

	/** Ana sayfada sabitlenen konuların listesi (XenForo sticky'den bağımsız) */
	public function sabitTablo(): void
	{
		$this->schemaManager()->createTable('xf_tb_vitrin_sabit', function (Create $t)
		{
			$t->checkExists(true);
			$t->addColumn('thread_id', 'int');
			$t->addColumn('pin_date', 'int')->setDefault(0);
			$t->addPrimaryKey('thread_id');
			$t->addKey('pin_date');
		});
	}

	public function upgrade1070070Step1()
	{
		$this->sabitTablo();
	}

	public function postInstall(array &$stateChanges)
	{
		\XF::repository('XF:Icon')->enqueueUsageAnalyzer('tb_vitrin');
	}

	public function uninstallStep1()
	{
		$this->schemaManager()->dropTable('xf_tb_vitrin');
		$this->schemaManager()->dropTable('xf_tb_vitrin_sabit');
	}
}
