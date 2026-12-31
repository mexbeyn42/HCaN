<?php

namespace TekBilgin\Destek;

class Cron
{
	public static function saat()
	{
		if (!\TekBilgin\Destek\Lisans::acik()) { return; }
		if (class_exists(\TekBilgin\Asistan\Takip::class))
		{
			\TekBilgin\Asistan\Takip::bak();
		}
	}
}
