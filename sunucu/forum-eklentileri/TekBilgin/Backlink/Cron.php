<?php

namespace TekBilgin\Backlink;

class Cron
{
	/** Saatte bir: günlüğün yeni satırları ve sırası gelen en çok üç bağlantı */
	public static function saat()
	{
		if (!empty(\XF::options()->tbBlGelen))
		{
			Gunluk::oku();
			Gunluk::tani();
		}
		Denet::hedefler();
		$gun = max(1, (int) (\XF::options()->tbBlGun ?? 7));
		foreach (\XF::finder('TekBilgin\Backlink:Site')->where('durum', ['alindi', 'basvuru', 'kayip'])->where('baglanti', '<>', '')->where('son_bakis', '<', \XF::$time - $gun * 86400)->order('son_bakis')->fetch(3) AS $s)
		{
			Denet::bak($s);
		}
	}
}
