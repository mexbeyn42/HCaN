<?php

namespace TekBilgin\Kutu;

/** [SPOILER="başlık|simge|düğme rengi|yazı rengi|kutu rengi|çizgi rengi"] yazımını okur. Süslemesiz başlık olduğu gibi kalır. */
class Listener
{
	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		if (!\TekBilgin\Kutu\Lisans::acik()) { return; }
		$templater->addFunction('tb_kutu', fn($t, &$escape, $baslik = '') => self::coz((string) $baslik));
	}

	public static function coz(string $b): array
	{
		$r = ['baslik' => $b, 'simge' => '', 'stil' => '', 'dugme' => false, 'kutu' => false];
		if (!preg_match('~^(.*)\|([a-z0-9-]{0,30})\|([0-9a-f]{6})?\|([0-9a-f]{6})?\|([0-9a-f]{6})?\|([0-9a-f]{6})?$~isu', $b, $m, PREG_UNMATCHED_AS_NULL))
		{
			return $r;
		}
		$r['baslik'] = trim($m[1]);
		$r['simge'] = strtolower((string) $m[2]);
		foreach ([3 => '--kz', 4 => '--ky', 5 => '--kk', 6 => '--kc'] AS $i => $ad)
		{
			if (!empty($m[$i]))
			{
				$r['stil'] .= "$ad:#$m[$i];";
			}
		}
		$r['dugme'] = !empty($m[3]);
		// Zemin rengi seçilip yazı rengi bırakılınca yazı zemine göre koyu ya da açık olur
		if (!empty($m[3]) && empty($m[4]))
		{
			$r['stil'] .= '--ky:' . self::yazi($m[3]) . ';';
		}
		if (!empty($m[5]))
		{
			$r['stil'] .= '--kt:' . self::yazi($m[5]) . ';';
			$r['kutu'] = true;
		}
		return $r;
	}

	protected static function yazi(string $zemin): string
	{
		[$k, $y, $v] = array_map('hexdec', str_split($zemin, 2));
		return $k * .299 + $y * .587 + $v * .114 > 150 ? '#15181c' : '#f4f5f7';
	}
}
