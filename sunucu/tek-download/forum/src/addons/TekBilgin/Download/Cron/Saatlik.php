<?php

namespace TekBilgin\Download\Cron;

use TekBilgin\Download\Dosyalar;
use TekBilgin\Download\Tarayici;

class Saatlik
{
	public static function calis()
	{
		Dosyalar::temizle();
		$db = \XF::db();
		$db->query('DELETE i FROM xf_tek_dl_indiren AS i LEFT JOIN xf_attachment AS a ON (a.attachment_id = i.attachment_id) WHERE a.attachment_id IS NULL');
		$db->query('DELETE s FROM xf_tek_dl_dosya AS s LEFT JOIN xf_attachment_data AS d ON (d.data_id = s.data_id) WHERE d.data_id IS NULL');
		Tarayici::baslat();
	}
}
