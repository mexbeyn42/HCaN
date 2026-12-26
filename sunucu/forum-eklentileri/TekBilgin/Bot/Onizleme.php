<?php

namespace TekBilgin\Bot;

/** Onay bekleyen konunun yönetimde gösterilecek HTML önizlemesi (gerçek ekler yayında eklenir). */
class Onizleme
{
	public static function html(array $c, array $ic): string
	{
		$bb = (new Yazar($c['_bag'] ?? [], $ic))->kod($c, ['kaynak' => '']);
		$h = \XF::app()->bbCode()->render($bb, 'html', 'post', null);
		$bilgi = '';
		if (!empty($c['bilgi']))
		{
			$sat = '';
			foreach ($c['bilgi'] AS $b)
			{
				$sat .= '<tr><th style="text-align:left;padding:4px 10px;background:#f4f4f4">' . htmlspecialchars($b['ad']) . '</th><td style="padding:4px 10px">' . htmlspecialchars($b['deger']) . '</td></tr>';
			}
			$bilgi = '<table style="border-collapse:collapse;margin:10px 0;border:1px solid #ddd">' . $sat . '</table>';
		}
		return $h;
	}
}
