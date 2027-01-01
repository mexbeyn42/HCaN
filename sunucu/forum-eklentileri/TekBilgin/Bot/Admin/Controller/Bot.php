<?php

namespace TekBilgin\Bot\Admin\Controller;

use TekBilgin\Bot\Entity\Kaynak;
use TekBilgin\Bot\Islem;
use TekBilgin\Bot\Job\Hazirla;
use TekBilgin\Bot\Oku;
use TekBilgin\Bot\Zaman;
use XF\Admin\Controller\AbstractController;
use XF\Mvc\ParameterBag;

class Bot extends AbstractController
{
	protected const ASAMA = ['yaz' => 'Yazılıyor', 'denetle' => 'Denetleniyor', 'onayda' => 'Onayınızı bekliyor', 'yayinda' => 'Yayında', 'atlandi' => 'Atlandı', 'hata' => 'Hata', 'silindi' => 'Silindi', 'reddedildi' => 'Reddedildi', 'yayinla' => 'Hazır'];

	protected function preDispatchController($action, ParameterBag $params)
	{
		$this->assertAdminPermission('option');
	}

	protected const SUZ = [
		'' => ['Hepsi', "i.asama <> 'reddedildi'"],
		'yayinda' => ['Yayında', "i.thread_id > 0 AND t.discussion_state = 'visible'"],
		'atlandi' => ['Atlanan', "i.asama IN ('atlandi', 'hata')"],
		'silinen' => ['Silinen', "(i.asama = 'reddedildi' OR (i.thread_id > 0 AND (t.thread_id IS NULL OR t.discussion_state = 'deleted')))"],
	];

	public function actionIndex()
	{
		$db = $this->app->db();
		$suz = $this->filter('durum', 'str');
		$suz = isset(self::SUZ[$suz]) ? $suz : '';
		$sayfa = $this->filterPage();
		$boy = 20;
		$from = 'FROM xf_tb_bot_is i LEFT JOIN xf_thread t ON t.thread_id = i.thread_id AND i.thread_id > 0';
		$alan = 'i.is_id, i.kaynak_id, i.adres, i.kaynak_baslik, i.baslik, i.asama, i.tarih, i.ozgunluk, i.thread_id, i.bilgi, i.veri IS NOT NULL AS taslak, t.discussion_state ds, t.view_count okunma, t.reply_count cevap';
		$kosul = self::SUZ[$suz][1] . " AND i.asama NOT IN ('onayda', 'yaz', 'denetle', 'yayinla')";
		$kaynaklar = $this->finder('TekBilgin\Bot:Kaynak')->with(['Forum', 'Forum.Node'])->order('kaynak_id')->fetch();
		$duzelt = function (array $l) use ($kaynaklar)
		{
			foreach ($l AS &$x)
			{
				if ($x['thread_id'])
				{
					$x['asama'] = ['visible' => 'yayinda', 'moderated' => 'onayda'][$x['ds']] ?? 'silindi';
				}
				$x['ad'] = self::ASAMA[$x['asama']] ?? $x['asama'];
				$x['kaynak'] = isset($kaynaklar[$x['kaynak_id']]) ? $kaynaklar[$x['kaynak_id']]->baslik : ($x['kaynak_id'] ? '' : 'Elle verildi');
			}
			return $l;
		};
		$tz = new \DateTimeZone('Europe/Istanbul');
		$bugun = (new \DateTime('today', $tz))->getTimestamp();
		$dolu = $db->fetchAllColumn("SELECT DISTINCT dilim FROM xf_tb_bot_is WHERE dilim >= ? AND asama = 'yayinda'", $bugun);
		$saatler = [];
		$sonraki = '';
		foreach (Zaman::plan() AS $s => $tur)
		{
			$ad = (new \DateTime('@' . $s))->setTimezone($tz)->format('H:i');
			$h = in_array($s, $dolu) ? 'tamam' : ($s <= \XF::$time ? 'gecti' : ($sonraki === '' ? 'sirada' : ''));
			$sonraki = $h === 'sirada' ? $ad : $sonraki;
			$saatler[] = ['tur' => $tur, 'ad' => $ad === '00:00' && $s > $bugun ? '24:00' : $ad, 'h' => $h];
		}
		$toplam = (int) $db->fetchOne("SELECT COUNT(*) $from WHERE $kosul");
		return $this->view('TekBilgin\Bot:Liste', 'tb_bot_yonet', [
			'kaynaklar' => $kaynaklar,
			'kaynakSay' => $db->fetchPairs('SELECT kaynak_id, COUNT(*) FROM xf_tb_bot_is WHERE thread_id > 0 GROUP BY kaynak_id'),
			'bekleyen' => $duzelt($db->fetchAll("SELECT $alan $from WHERE i.asama = 'onayda' ORDER BY i.is_id DESC LIMIT 50")),
			'suren' => $duzelt($db->fetchAll("SELECT $alan $from WHERE i.asama IN ('yaz', 'denetle', 'yayinla') ORDER BY i.is_id")),
			'isler' => $duzelt($db->fetchAll("SELECT $alan $from WHERE $kosul ORDER BY i.is_id DESC LIMIT " . (($sayfa - 1) * $boy) . ", $boy")),
			'suzgec' => array_map(fn($x) => $x[0], self::SUZ),
			'suz' => $suz,
			'sayfaEk' => ['durum' => $suz],
			'sayfa' => $sayfa,
			'boy' => $boy,
			'toplam' => $toplam,
			'say' => $db->fetchRow("SELECT SUM(i.thread_id > 0 AND t.discussion_state = 'visible' AND t.post_date >= $bugun) AS bugun, SUM(i.thread_id > 0 AND t.discussion_state = 'visible') AS yayinda, SUM(IF(i.thread_id > 0 AND t.discussion_state = 'visible', t.view_count, 0)) AS okunma $from"),
			'saatler' => $saatler,
			'bilgi' => \TekBilgin\Bot\Hafiza::say(),
			'sonraki' => $sonraki,
			'acik' => !empty($this->options()->tbKbAcik),
			'onay' => ($this->options()->tbKbYayin ?? 'onay') !== 'otomatik',
			'anahtar' => trim((string) $this->options()->tbKbAnahtar) !== '',
		]);
	}

	public function actionAdd()
	{
		return $this->form($this->em()->create('TekBilgin\Bot:Kaynak'));
	}

	public function actionEdit(ParameterBag $params)
	{
		return $this->form($this->kaynak($params));
	}

	protected function form(Kaynak $k)
	{
		return $this->view('TekBilgin\Bot:Form', 'tb_bot_kaynak', ['k' => $k, 'bolumler' => $this->repository('XF:Node')->getNodeOptionsData(false, 'Forum', 'option')]);
	}

	public function actionSave(ParameterBag $params)
	{
		$this->assertPostOnly();
		/** @var Kaynak $k */
		$k = $params->kaynak_id ? $this->kaynak($params) : $this->em()->create('TekBilgin\Bot:Kaynak');
		// Site değişirse eski sitenin kategori numaraları geçersizdir
		if ($k->exists() && parse_url($k->adres, PHP_URL_HOST) !== parse_url($this->filter('adres', 'str'), PHP_URL_HOST))
		{
			$k->kategori = [];
		}
		$this->formAction()->basicEntitySave($k, $this->filter(['baslik' => 'str', 'adres' => 'str', 'node_id' => 'uint', 'gunluk' => 'uint', 'aktif' => 'bool', 'altlink' => 'str']))->run();
		if (!$params->kaynak_id && $k->altlink === '')
		{
			return $this->redirect($this->buildLink('tb-bot/bolum', $k), 'Kaynak eklendi. İsterseniz kategorilerini seçin.');
		}
		return $this->redirect($this->buildLink('tb-bot'));
	}

	public function actionDelete(ParameterBag $params)
	{
		$k = $this->kaynak($params);
		return $this->plugin('XF:Delete')->actionDelete($k, $this->buildLink('tb-bot/delete', $k), $this->buildLink('tb-bot/edit', $k), $this->buildLink('tb-bot'), $k->baslik);
	}

	public function actionToggle()
	{
		return $this->plugin('XF:Toggle')->actionToggle('TekBilgin\Bot:Kaynak', 'aktif');
	}

	/** Sitenin kategorilerini listeler, seçilenleri kaydeder */
	public function actionBolum(ParameterBag $params)
	{
		$k = $this->kaynak($params);
		if ($this->isPost())
		{
			$ad = $this->filter('ad', 'array-str');
			$sec = [];
			foreach ($this->filter('sec', 'array-uint') AS $id)
			{
				if ($id && count($sec) < 30)
				{
					$sec[$id] = mb_substr($ad[$id] ?? (string) $id, 0, 60);
				}
			}
			$k->kategori = $sec;
			$k->son_bakis = 0;
			$k->save();
			return $this->redirect($this->buildLink('tb-bot'), $sec ? count($sec) . ' kategori seçildi.' : 'Kaynağın bütün yazıları okunacak.');
		}
		if ($k->isMotor())
		{
			return $this->redirect($this->buildLink('tb-bot/edit', $k));
		}
		$l = Oku::kategoriler($k->adres);
		foreach ($l AS &$x)
		{
			$x['sec'] = isset($k->kategori[$x['id']]);
		}
		unset($x);
		usort($l, fn($a, $b) => $b['sec'] <=> $a['sec']);
		return $this->view('TekBilgin\Bot:Bolum', 'tb_bot_bolum', ['k' => $k, 'liste' => $l, 'engel' => !$l && in_array(Oku::$kod, [401, 403, 429, 503], true), 'kod' => Oku::$kod]);
	}

	/** Bağlantı ya da yapıştırılan metinden konu hazırlatır */
	public function actionVer()
	{
		if (!$this->isPost())
		{
			return $this->view('TekBilgin\Bot:Ver', 'tb_bot_ver', ['bolumler' => Islem::bolumler()]);
		}
		$g = $this->filter(['adres' => 'str', 'baslik' => 'str', 'metin' => 'str', 'bolum' => 'uint']);
		if ($g['adres'] !== '' && !preg_match('~^https?://~i', $g['adres']))
		{
			$g['adres'] = 'https://' . $g['adres'];
		}
		if ($g['adres'] !== '' && !filter_var($g['adres'], FILTER_VALIDATE_URL))
		{
			return $this->error('Bağlantı geçerli değil.');
		}
		if ($g['adres'] === '' && $g['metin'] === '')
		{
			return $this->error('Bir bağlantı girin ya da metin yapıştırın.');
		}
		$id = Islem::ver($g['adres'], $g['baslik'], $g['metin'], isset(Islem::bolumler()[$g['bolum']]) ? $g['bolum'] : 0);
		if (!is_int($id))
		{
			return $this->error($id);
		}
		$this->app->jobManager()->enqueueUnique('tbBot', Hazirla::class, ['is' => $id], false);
		return $this->redirect($this->buildLink('tb-bot'), 'Konu hazırlanıyor. Bitince bildirim gelir.');
	}

	public function actionAcKapat(ParameterBag $params)
	{
		$this->assertPostOnly();
		$k = $this->kaynak($params);
		$k->aktif = !$k->aktif;
		$k->save();
		return $this->redirect($this->buildLink('tb-bot'), $k->aktif ? 'Kaynak açıldı.' : 'Kaynak kapatıldı.');
	}

	/** Saatini beklemeden bir konu hazırlatır; iş arka planda yürür */
	public function actionSimdi(ParameterBag $params)
	{
		$this->assertPostOnly();
		if ($this->app->db()->fetchOne("SELECT COUNT(*) FROM xf_tb_bot_is WHERE asama IN ('yaz', 'denetle')") > 5)
		{
			return $this->error('Yazılmakta olan çok konu var, biri bitince yeniden deneyin.');
		}
		if (!($id = Islem::sec(1, (int) $params->kaynak_id)))
		{
			$d = $params->kaynak_id ? (string) $this->app->db()->fetchOne('SELECT durum FROM xf_tb_bot_kaynak WHERE kaynak_id = ?', $params->kaynak_id) : '';
			return $this->error('Alınacak yeni yazı bulunamadı.' . ($d !== '' ? ' ' . $d . '.' : ''));
		}
		$this->app->jobManager()->enqueueUnique('tbBot', Hazirla::class, ['is' => $id], false);
		return $this->redirect($this->buildLink('tb-bot'), 'Konu hazırlanıyor. Bitince bildirim gelir.');
	}

	public function actionYayinla(ParameterBag $params)
	{
		$this->assertPostOnly();
		$is = $this->is((int) $params->kaynak_id);
		if ($is['asama'] !== 'onayda')
		{
			return $this->error('Bu konu onay beklemiyor.');
		}
		$g = ['asama' => 'yayinla', 'dilim' => 1, 'sonraki' => 0, 'deneme' => 0];
		$v = json_decode((string) $is['veri'], true) ?: [];
		if (empty($v['konu']))
		{
			return $this->error('Taslağın metni bulunamadı.');
		}
		// Önizleme sayfasından gelen başlık ve bölüm değişikliği
		$y = $this->filter(['baslik' => 'str', 'bolum' => 'uint']);
		if ($y['baslik'] !== '')
		{
			$v['konu']['baslik'] = $g['baslik'] = mb_substr($y['baslik'], 0, 150);
		}
		if ($y['bolum'] && isset(Islem::bolumler((int) $v['konu']['bolum'])[$y['bolum']]))
		{
			$v['konu']['bolum'] = $y['bolum'];
		}
		$g['veri'] = json_encode($v);
		$this->app->db()->update('xf_tb_bot_is', $g, 'is_id = ?', $is['is_id']);
		$this->app->jobManager()->enqueueUnique('tbBot', \TekBilgin\Bot\Job\Hazirla::class, [], false);
		return $this->redirect($this->buildLink('tb-bot'), 'Konu yayınlanıyor. Görseller ve varsa dosyalar hazırlanıp bölüme açılacak.');
	}

	/** Önce sorar, onaylanınca siler. Taslak yedi gün "Silinen" listesinden geri alınabilir. */
	public function actionReddet(ParameterBag $params)
	{
		$is = $this->is((int) $params->kaynak_id);
		if ($is['thread_id'] || !in_array($is['asama'], ['onayda', 'atlandi', 'hata', 'yaz', 'denetle', 'yayinla'], true))
		{
			return $this->error('Bu kayıt silinemez.');
		}
		if (!$this->isPost())
		{
			return $this->view('TekBilgin\Bot:Sil', 'tb_bot_sil', ['is' => $is]);
		}
		$this->app->db()->update('xf_tb_bot_is', ['asama' => 'reddedildi', 'tarih' => \XF::$time], 'is_id = ?', $is['is_id']);
		Islem::onayBildirimiSil((int) $is['is_id']);
		return $this->redirect($this->buildLink('tb-bot'), 'Silindi.');
	}

	/** Atlanan ve hata veren bütün kayıtları listeden kaldırır; aynı yazılar yeniden alınmaz */
	public function actionTemizle()
	{
		if (!$this->isPost())
		{
			return $this->view('TekBilgin\Bot:Temizle', 'tb_bot_sil', ['hepsi' => (int) $this->app->db()->fetchOne("SELECT COUNT(*) FROM xf_tb_bot_is WHERE thread_id = 0 AND asama IN ('atlandi', 'hata')")]);
		}
		$n = $this->app->db()->update('xf_tb_bot_is', ['asama' => 'reddedildi', 'tarih' => \XF::$time], "thread_id = 0 AND asama IN ('atlandi', 'hata')");
		return $this->redirect($this->buildLink('tb-bot'), "$n kayıt silindi.");
	}

	/** Silinen listesini tamamen boşaltır */
	public function actionBosalt()
	{
		$k = self::SUZ['silinen'][1] . " AND i.asama NOT IN ('onayda', 'yaz', 'denetle', 'yayinla')";
		if (!$this->isPost())
		{
			return $this->view('TekBilgin\Bot:Bosalt', 'tb_bot_sil', ['bosalt' => 1, 'hepsi' => (int) $this->app->db()->fetchOne("SELECT COUNT(*) FROM xf_tb_bot_is i LEFT JOIN xf_thread t ON t.thread_id = i.thread_id AND i.thread_id > 0 WHERE $k")]);
		}
		$n = Islem::bosalt($k);
		return $this->redirect($this->buildLink('tb-bot'), "$n kayıt tamamen silindi.");
	}

	public function actionGeriAl(ParameterBag $params)
	{
		$this->assertPostOnly();
		$is = $this->is((int) $params->kaynak_id);
		if ($is['asama'] !== 'reddedildi' || !$is['veri'])
		{
			return $this->error('Bu taslak geri alınamıyor.');
		}
		$this->app->db()->update('xf_tb_bot_is', ['asama' => empty((json_decode($is['veri'], true) ?: [])['konu']) ? 'atlandi' : 'onayda'], 'is_id = ?', $is['is_id']);
		return $this->redirect($this->buildLink('tb-bot'), 'Taslak geri alındı.');
	}

	/** Atlanan ya da hata veren yazıyı baştan yazdırır */
	public function actionYeniden(ParameterBag $params)
	{
		$this->assertPostOnly();
		$is = $this->is((int) $params->kaynak_id);
		if ($is['thread_id'] || !in_array($is['asama'], ['atlandi', 'hata'], true))
		{
			return $this->error('Bu yazı yeniden denenemez.');
		}
		$v = json_decode((string) $is['veri'], true) ?: [];
		$v = $is['kaynak_id'] ? [] : array_intersect_key($v, ['kaynak' => 1, 'bolum' => 1]);
		if (!$v && $is['adres'] === '')
		{
			return $this->error('Yapıştırılan metin artık saklanmıyor, yeniden verin.');
		}
		$this->app->db()->update('xf_tb_bot_is', ['asama' => 'yaz', 'sonraki' => 0, 'deneme' => 0, 'tur' => 0, 'veri' => $v ? json_encode($v) : null, 'bilgi' => ''], 'is_id = ?', $is['is_id']);
		$this->app->jobManager()->enqueueUnique('tbBot', Hazirla::class, [], false);
		return $this->redirect($this->buildLink('tb-bot'), 'Yazı yeniden hazırlanıyor.');
	}

	public function actionOnizle(ParameterBag $params)
	{
		$is = $this->is((int) $params->kaynak_id);
		if ($is['thread_id'])
		{
			return $this->redirect($this->app->router('public')->buildLink('canonical:threads', ['thread_id' => $is['thread_id'], 'title' => $is['baslik']]));
		}
		$v = json_decode((string) $is['veri'], true) ?: [];
		if (empty($v['konu']))
		{
			return $this->error('Bu konunun önizlemesi yok.');
		}
		$html = \TekBilgin\Bot\Onizleme::html($v['konu'], $v['ic'] ?? []);
		return $this->view('TekBilgin\Bot:Onizle', 'tb_bot_onizle', ['is' => $is, 'konu' => $v['konu'], 'html' => $html, 'bolumler' => Islem::bolumler((int) $v['konu']['bolum'])]);
	}

	protected function is(int $id): array
	{
		$is = $this->app->db()->fetchRow('SELECT * FROM xf_tb_bot_is WHERE is_id = ?', $id);
		if (!$is)
		{
			throw $this->exception($this->notFound());
		}
		return $is;
	}

	// ---- Paylaşım hedefleri ----

	public function actionPaylasim()
	{
		$misafir = $this->repository('XF:User')->getGuestUser();
		$konular = [];
		foreach ($this->finder('XF:Thread')->with(['Forum', 'Forum.Node', 'FirstPost'])->where('discussion_state', 'visible')->where('discussion_type', '<>', 'redirect')->order('post_date', 'desc')->limit(25)->fetch() AS $t)
		{
			if (count($konular) < 6 && \XF::asVisitor($misafir, fn() => $t->canView()))
			{
				$konular[] = ['t' => $t] + \TekBilgin\Bot\Paylasim::dokun($t);
			}
		}
		$h = $this->finder('TekBilgin\Bot:Hedef')->order(['sira', 'hedef_id'])->fetch();
		return $this->view('TekBilgin\Bot:Paylasim', 'tb_bot_paylasim', ['hedefler' => $h, 'buffer' => $h->filter(fn($x) => $x->tur === 'buffer')->count(), 'konular' => $konular, 'turler' => array_map(fn($t) => $t[0], \TekBilgin\Bot\Paylasim::TUR)]);
	}

	/** Buffer anahtarı girilir ya da bağlı hesaplar yenilenir */
	public function actionBuffer()
	{
		$this->assertPostOnly();
		$a = trim($this->filter('anahtar', 'str'));
		if ($a === '' && ($e = $this->finder('TekBilgin\Bot:Hedef')->where('tur', 'buffer')->fetchOne()))
		{
			$a = $e->ayar['jeton'] ?? '';
		}
		if ($a === '')
		{
			return $this->error('Buffer anahtarını yapıştırın.');
		}
		try
		{
			$n = \TekBilgin\Bot\Buffer::esitle($a);
		}
		catch (\Throwable $e)
		{
			return $this->error(str_replace($a, '***', $e->getMessage()));
		}
		return $n ? $this->redirect($this->buildLink('tb-bot/paylasim'), "$n hesap bağlandı.") : $this->error('Anahtar doğru, ama Buffer’da bağlı hesap yok. Önce Buffer’da hesaplarınızı bağlayın.');
	}

	/** Seçilen konuyu bağlı bütün hesaplarda paylaşır */
	public function actionHemen()
	{
		$this->assertPostOnly();
		$t = $this->assertRecordExists('XF:Thread', $this->filter('konu', 'uint'));
		if (!\TekBilgin\Bot\Paylasim::hedefler())
		{
			return $this->error('Önce bir hesap bağlayın.');
		}
		\TekBilgin\Bot\Paylasim::enqueue($t->thread_id);
		return $this->redirect($this->buildLink('tb-bot/paylasim'), 'Paylaşılıyor. Sonuç hesapların altında görünür.');
	}

	public function actionHedefEkle()
	{
		$tur = $this->filter('tur', 'str');
		if (!isset(\TekBilgin\Bot\Paylasim::TUR[$tur]))
		{
			return $this->view('TekBilgin\Bot:HedefTur', 'tb_bot_hedef_tur', ['turler' => array_map(fn($t) => $t[0], \TekBilgin\Bot\Paylasim::TUR)]);
		}
		$h = $this->em()->create('TekBilgin\Bot:Hedef');
		$h->tur = $tur;
		return $this->hedefForm($h);
	}

	public function actionHedefDuzenle(ParameterBag $params)
	{
		return $this->hedefForm($this->hedef($params));
	}

	protected function hedefForm(\TekBilgin\Bot\Entity\Hedef $h)
	{
		$tur = \TekBilgin\Bot\Paylasim::TUR[$h->tur] ?? ['Buffer hesabı', [], ''];
		$alanlar = [];
		foreach ($tur[1] AS $ad => $etiket)
		{
			// Kayıtlı anahtar sayfaya geri yazılmaz; boş bırakılırsa değişmez
			$gizli = in_array($ad, ['jeton', 'sifre', 'webhook'], true);
			$alanlar[] = ['ad' => $ad, 'etiket' => $etiket, 'deger' => $gizli ? '' : (string) ($h->ayar[$ad] ?? ''), 'yer' => $gizli && !empty($h->ayar[$ad]) ? 'Kayıtlı, değiştirmeyecekseniz boş bırakın' : ''];
		}
		return $this->view('TekBilgin\Bot:HedefForm', 'tb_bot_hedef_form', ['h' => $h, 'alanlar' => $alanlar, 'turAd' => $tur[0], 'nasil' => $tur[2], 'panolar' => $h->ayar['panolar'] ?? [], 'pano' => $h->ayar['pano'] ?? '']);
	}

	public function actionHedefKaydet(ParameterBag $params)
	{
		$this->assertPostOnly();
		$h = $params->kaynak_id ? $this->hedef($params) : $this->em()->create('TekBilgin\Bot:Hedef');
		if ($h->isInsert())
		{
			$h->tur = $this->filter('tur', 'str');
		}
		$tur = \TekBilgin\Bot\Paylasim::TUR[$h->tur] ?? null;
		if (!$tur && ($h->tur !== 'buffer' || $h->isInsert()))
		{
			return $this->error('Bilinmeyen hesap türü.');
		}
		$g = $this->filter(['baslik' => 'str', 'aktif' => 'bool', 'ayar' => 'array-str']);
		$ayar = $h->ayar;
		foreach ($tur ? array_keys($tur[1]) : ['pano'] AS $k)
		{
			$y = trim((string) ($g['ayar'][$k] ?? ''));
			$ayar[$k] = $y === '' && $k !== 'kanal' ? ($ayar[$k] ?? '') : $y;
			if ($ayar[$k] === '' && !in_array($k, ['kanal', 'pano'], true))
			{
				return $this->error($tur[1][$k] . ' boş bırakılamaz.');
			}
		}
		$ad = $tur[0] ?? 'Buffer';
		if ($h->tur === 'telegram' && $ayar['kanal'] === '')
		{
			try
			{
				[$ayar['kanal'], $grup] = \TekBilgin\Bot\Gonderici::telegramBul($ayar['jeton']);
				$ad = 'Telegram: ' . $grup;
			}
			catch (\Throwable $e)
			{
				return $this->error(str_replace($ayar['jeton'], '***', $e->getMessage()));
			}
		}
		$h->baslik = mb_substr($g['baslik'] ?: $ad, 0, 80);
		$h->aktif = $g['aktif'];
		$h->ayar = $ayar;
		$h->save();
		return $this->redirect($this->buildLink('tb-bot/paylasim'));
	}

	public function actionHedefSil(ParameterBag $params)
	{
		$h = $this->hedef($params);
		return $this->plugin('XF:Delete')->actionDelete($h, $this->buildLink('tb-bot/hedef-sil', $h), $this->buildLink('tb-bot/hedef-duzenle', $h), $this->buildLink('tb-bot/paylasim'), $h->baslik ?: $h->ad);
	}

	public function actionHedefToggle()
	{
		return $this->plugin('XF:Toggle')->actionToggle('TekBilgin\Bot:Hedef', 'aktif');
	}

	public function actionHedefDene(ParameterBag $params)
	{
		$this->assertPostOnly();
		$h = $this->hedef($params);
		$t = $this->finder('XF:Thread')->where('discussion_state', 'visible')->order('thread_id', 'desc')->fetchOne();
		if (!$t)
		{
			return $this->error('Denemek için yayında bir konu yok.');
		}
		[$ok, $not] = \TekBilgin\Bot\Gonderici::gonder($h->tur, $h->ayar, $t);
		$h->fastUpdate('durum', ($ok ? 'Deneme tamam' : 'Deneme hatası') . ($not ? ": $not" : ''));
		return $this->redirect($this->buildLink('tb-bot/paylasim'), $ok ? 'Deneme gönderimi yapıldı: ' . $t->title : 'Hata: ' . $not);
	}

	protected function hedef(ParameterBag $params): \TekBilgin\Bot\Entity\Hedef
	{
		return $this->assertRecordExists('TekBilgin\Bot:Hedef', $params->kaynak_id);
	}

	protected function kaynak(ParameterBag $params): Kaynak
	{
		return $this->assertRecordExists('TekBilgin\Bot:Kaynak', $params->kaynak_id);
	}
}
