<?php

namespace TekBilgin\Tema;

class Listener
{
	public static function baglanti(\XF\App $app, \XF\Http\Response &$response)
	{
		if (!\TekBilgin\Tema\Lisans::acik()) { return; }
		Baglanti::sayfa($app, $response);
	}

	public static function stil(\XF\App $app, \XF\Http\Response &$response)
	{
		if (!\TekBilgin\Tema\Lisans::acik()) { return; }
		Stil::tamamla($app, $response);
	}

	public static function marka(\XF\App $app, \XF\Http\Response &$response)
	{
		if (!\TekBilgin\Tema\Lisans::acik()) { return; }
		Marka::ekle($app, $response);
	}

	/** Çevrim içi listesindeki cihaz simgeleri */
	public static function ziyaretci(\XF\App $app)
	{
		if (!\TekBilgin\Tema\Lisans::acik()) { return; }
		if (!empty($app->options()->tbCihaz))
		{
			Cihaz::ziyaretci($app);
		}
	}

	public static function uye(\XF\Entity\User &$visitor)
	{
		if (!\TekBilgin\Tema\Lisans::acik()) { return; }
		if ($visitor->user_id && (!empty(\XF::options()->tbCihaz) || !empty(\XF::options()->tbCihazSon)))
		{
			// Olay anında ziyaretçi henüz yerine konmamıştır
			\XF::runOnce('tbCihaz', function () use ($visitor)
			{
				try
				{
					Cihaz::uye($visitor);
				}
				catch (\Throwable $e)
				{
					\XF::logException($e, false, 'Tek Tema: ');
				}
			});
		}
	}

	/** Üyelik silinince son giriş kaydı da silinir */
	public static function uyeSilindi(\XF\Mvc\Entity\Entity $entity)
	{
		if (!\TekBilgin\Tema\Lisans::acik()) { return; }
		try
		{
			Cihaz::sil((int) $entity->user_id);
			Uye::yildizVer((int) $entity->user_id, false);
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Tek Tema: ');
		}
	}

	public static function sablon(\XF\Container $container, \XF\Template\Templater &$templater)
	{
		if (!\TekBilgin\Tema\Lisans::acik()) { return; }
		$dene = function (\Closure $f, $bos)
		{
			try
			{
				return $f();
			}
			catch (\Throwable $e)
			{
				\XF::logException($e, false, 'Tek Tema: ');
				return $bos;
			}
		};
		$templater->addFunction('tb_son_konu', fn($t, &$escape, $bolum, $adet = 2) => $dene(fn() => Veri::sonKonular((int) $bolum, (int) $adet), []));
		// Hızlı giriş düğmeleri istenen sırada
		$templater->addFunction('tb_sira', function ($t, &$escape, $l, $sira = '') use ($dene)
		{
			return $dene(function () use ($l, $sira)
			{
				$l = $l instanceof \XF\Mvc\Entity\AbstractCollection ? $l->toArray() : (array) $l;
				$y = [];
				foreach (preg_split('~[\s,]+~', mb_strtolower((string) $sira), -1, PREG_SPLIT_NO_EMPTY) AS $k)
				{
					if (isset($l[$k]))
					{
						$y[$k] = $l[$k];
					}
				}
				return $y + $l;
			}, $l);
		});
		$templater->addFunction('tb_alt', fn($t, &$escape) => $dene(fn() => Alt::getir(), []));
		$templater->addFunction('tb_gelenler', fn($t, &$escape, $saat = 24, $adet = 60, $sira = 'son') => $dene(fn() => Veri::gelenler((int) $saat, (int) $adet, (string) $sira), []));
		$templater->addFunction('tb_siralama', fn($t, &$escape) => $dene(fn() => Veri::siralama(), []));
		$templater->addFunction('tb_kat_acik', fn($t, &$escape, $no) => $dene(fn() => Veri::katAcik((int) $no, $t->getStyle()), true));
		$templater->addFunction('tb_paylas', fn($t, &$escape, $konu, $ilk = null) => $dene(fn() => Paylas::konu($konu, $ilk), []));
		$templater->addFunction('tb_cerceve', fn($t, &$escape, $u) => $dene(fn() => Veri::cerceve($u, $t->getStyle()), ''));
		$templater->addFunction('tb_seo_konu', fn($t, &$escape, $ld, $konu, $resim = '') => $dene(fn() => Seo::konu($ld, $konu, (string) $resim), $ld));
		$templater->addFunction('tb_reklam', function ($t, &$escape, $html, $mesaj) use ($dene)
		{
			$escape = false;
			return $dene(fn() => Reklam::konu((string) $html, $mesaj), (string) $html);
		});
		// Konu açılınca bölümünde okunmamış konu kalmadıysa bölümün numarası, kaldıysa 0
		$templater->addFunction('tb_okundu', function ($t, &$escape, $bolum) use ($dene)
		{
			return $dene(fn() => (int) \XF::db()->fetchOne('SELECT f.node_id FROM xf_forum f INNER JOIN xf_forum_read r ON r.node_id = f.node_id AND r.user_id = ? WHERE f.node_id = ? AND r.forum_read_date >= f.last_post_date', [\XF::visitor()->user_id, $bolum]), 0);
		});
		$templater->addFunction('tb_satir', function ($t, &$escape, $konu) use ($dene)
		{
			$escape = false;
			return $dene(fn() => Veri::satir($t, $konu), '');
		});
		// Yan kutuların başlığına aç/kapat düğmesi
		$templater->addFunction('tb_yan', function ($t, &$escape, $html) use ($dene)
		{
			$escape = false;
			return $dene(fn() => preg_replace_callback('~<div class="block-container">(\s*<h3 class="block-minorHeader">)(.*?)(</h3>)~s', fn($m) => '<div class="block-container tby">' . $m[1] . $m[2] . '<button type="button" class="tby-d" aria-label="' . htmlspecialchars(trim(html_entity_decode(strip_tags($m[2]), ENT_QUOTES, 'UTF-8'))) . ': aç veya kapat" data-xf-click="toggle" data-target="&lt; .tby"></button>' . $m[3], (string) $html) ?? $html, $html);
		});
		$templater->addFunction('tb_cihaz', fn($t, &$escape, $uye) => $dene(fn() => empty(\XF::options()->tbCihaz) ? [] : Cihaz::bul((int) $uye), []));
		$templater->addFunction('tb_cihaz_son', fn($t, &$escape, $uye) => $dene(fn() => empty(\XF::options()->tbCihazSon) ? [] : Cihaz::son($uye), []));
		$templater->addFunction('tb_cevrim', fn($t, &$escape, $s) => $dene(fn() => empty(\XF::options()->tbCihaz) ? $s : Cihaz::cevrim((array) $s), $s));
		$templater->addFunction('tb_robotlar', fn($t, &$escape) => $dene(fn() => Cihaz::robotlar(), []));
		$templater->addFunction('tb_cihazlar', fn($t, &$escape) => $dene(fn() => empty(\XF::options()->tbCihaz) ? [] : Cihaz::toplam(), []));
		$templater->addFunction('tb_uye_bilgi', fn($t, &$escape, $u) => $dene(fn() => Uye::bilgi($u), []));
		$templater->addFunction('tb_yildiz', fn($t, &$escape, $uye) => $dene(fn() => Uye::yildiz((int) $uye), false));
		$templater->addFunction('tb_yildiz_veren', fn($t, &$escape) => $dene(fn() => Uye::yildizVeren(), false));
		$templater->addFunction('tb_seo_ana', fn($t, &$escape, $a) => $dene(fn() => Seo::ana($a), []));
		$templater->addFunction('tb_seo_bolum', fn($t, &$escape, $b, $k) => $dene(fn() => Seo::bolum($b, $k), []));
	}
}
