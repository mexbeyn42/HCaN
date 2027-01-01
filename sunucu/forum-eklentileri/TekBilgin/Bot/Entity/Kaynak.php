<?php

namespace TekBilgin\Bot\Entity;

use XF\Mvc\Entity\Entity;
use XF\Mvc\Entity\Structure;

/**
 * @property int|null $kaynak_id
 * @property string $baslik
 * @property string $adres
 * @property int $node_id
 * @property int $gunluk
 * @property bool $aktif
 * @property int $son_bakis
 * @property string $durum
 * @property string $altlink her satırda bir adres
 * @property int $alt_sira sıradaki alt bağlantı
 * @property array $kategori seçilen kategoriler: numara => ad
 */
class Kaynak extends Entity
{
	protected function verifyAdres(string &$a): bool
	{
		$a = trim($a);
		if ($a !== '' && !preg_match('~^https?://~i', $a))
		{
			$a = 'https://' . $a;
		}
		if (!preg_match('~^https?://[a-z0-9-]+(\.[a-z0-9-]+)+(/\S*)?$~i', $a))
		{
			$this->error('Adres https://ornek.com/ biçiminde olmalı.', 'adres');
			return false;
		}
		return true;
	}

	/** En çok 30 alt bağlantı, her satırda bir tane */
	protected function verifyAltlink(string &$a): bool
	{
		if ($this->isMotor())
		{
			// Kendi araştırmasında her satır bir arama sözüdür
			$l = array_unique(array_filter(array_map(fn($x) => mb_substr(trim(preg_replace('~[^\p{L}\p{N} .+-]+~u', ' ', $x)), 0, 50), preg_split('~\R~', $a)), fn($x) => mb_strlen($x) > 2));
			$a = mb_substr(implode("\n", array_slice($l, 0, 60)), 0, 3900);
			return true;
		}
		$l = [];
		foreach (preg_split('~\s+~', trim($a), -1, PREG_SPLIT_NO_EMPTY) AS $u)
		{
			$u = preg_match('~^https?://~i', $u) ? $u : 'https://' . $u;
			if (!preg_match('~^https?://[a-z0-9-]+(\.[a-z0-9-]+)+(/\S*)?$~i', $u))
			{
				$this->error('Geçersiz alt bağlantı: ' . $u, 'altlink');
				return false;
			}
			$l[$u] = $u;
		}
		if (count($l) > 30)
		{
			$this->error('En çok 30 alt bağlantı verilebilir.', 'altlink');
			return false;
		}
		$a = implode("\n", $l);
		return true;
	}

	public function isMotor(): bool
	{
		return \TekBilgin\Bot\Motor::mi((string) $this->adres);
	}

	public function getAltlar(): array
	{
		return $this->altlink === '' ? [] : explode("\n", $this->altlink);
	}

	public static function getStructure(Structure $structure)
	{
		$structure->table = 'xf_tb_bot_kaynak';
		$structure->shortName = 'TekBilgin\Bot:Kaynak';
		$structure->primaryKey = 'kaynak_id';
		$structure->columns = [
			'kaynak_id' => ['type' => self::UINT, 'autoIncrement' => true, 'nullable' => true],
			'baslik' => ['type' => self::STR, 'maxLength' => 80, 'required' => 'please_enter_valid_title'],
			'adres' => ['type' => self::STR, 'maxLength' => 500, 'required' => true],
			'node_id' => ['type' => self::UINT, 'default' => 0],
			'gunluk' => ['type' => self::UINT, 'default' => 0, 'max' => 50],
			'aktif' => ['type' => self::BOOL, 'default' => true],
			'son_bakis' => ['type' => self::UINT, 'default' => 0],
			'durum' => ['type' => self::STR, 'maxLength' => 250, 'default' => ''],
			'kategori' => ['type' => self::JSON_ARRAY, 'default' => []],
			'altlink' => ['type' => self::STR, 'maxLength' => 4000, 'default' => ''],
			'alt_sira' => ['type' => self::UINT, 'default' => 0],
		];
		$structure->relations = [
			'Forum' => ['entity' => 'XF:Forum', 'type' => self::TO_ONE, 'conditions' => 'node_id', 'primary' => true, 'with' => 'Node'],
		];
		return $structure;
	}
}
