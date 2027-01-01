<?php

namespace TekBilgin\Download\XF\Pub\Controller;

use TekBilgin\Download\Dosyalar;
use TekBilgin\Download\Liste;
use XF\Attachment\Manipulator;
use XF\Entity\Attachment;
use XF\Http\Request;
use XF\Mvc\ParameterBag;

class AttachmentController extends XFCP_AttachmentController
{
	/** Büyük dosya 8 MB'lık parçalarla gelir; parçalar birleşince XenForo'nun kendi denetimi ve kaydı çalışır. */
	public function actionUpload()
	{
		if (!$this->isPost() || $this->filter('delete', 'uint') || $this->filter('flowTotalChunks', 'uint') < 2)
		{
			return parent::actionUpload();
		}

		$tur = $this->filter('type', 'str');
		$handler = $this->getAttachmentRepo()->getAttachmentHandler($tur);
		$context = $this->filter('context', 'array-str');
		$hash = $this->filter('hash', 'str');
		if (!$handler || !$hash || strlen($hash) > 32 || !$handler->canManageAttachments($context, $error))
		{
			return $this->noPermission($error ?? null);
		}

		$no = $this->filter('flowChunkNumber', 'uint');
		$toplam = $this->filter('flowTotalChunks', 'uint');
		$boy = $this->filter('flowTotalSize', 'uint');
		$parca = $this->filter('flowChunkSize', 'uint');
		$ad = $this->filter('flowFilename', 'str');
		$class = \XF::extendClass(Manipulator::class);
		/** @var Manipulator $m */
		$m = new $class($handler, $this->getAttachmentRepo(), $context, $hash);
		if (!$m->canUpload($error))
		{
			return $this->error($error ?: 'Bu mesaja daha fazla dosya eklenemez.', 400);
		}
		$sinir = $m->getConstraints();
		$uzanti = strtolower(pathinfo($ad, PATHINFO_EXTENSION));
		$enBuyuk = max((int) ($sinir['size'] ?? 0), (int) ($sinir['video_size'] ?? 0));
		if (!empty($sinir['extensions']) && !in_array($uzanti, array_map('strtolower', $sinir['extensions']), true))
		{
			return $this->error('Bu dosya türüne izin verilmiyor: ' . $uzanti, 400);
		}
		if ($enBuyuk && $boy > $enBuyuk)
		{
			return $this->error('Dosya çok büyük. En çok ' . \XF::language()->fileSizeFormat($enBuyuk) . ' yükleyebilirsin.', 400);
		}
		$gelen = $_FILES['upload'] ?? null;
		$bas = ($no - 1) * $parca;
		$olmali = $no === $toplam ? $boy - $bas : $parca;
		if ($no < 1 || $no > $toplam || $parca < 1048576 || $toplam !== max(1, intdiv($boy, $parca)) || !is_array($gelen) || !is_string($gelen['tmp_name'] ?? null)
			|| $gelen['error'] || !is_uploaded_file($gelen['tmp_name']) || filesize($gelen['tmp_name']) !== $olmali)
		{
			return $this->error('Dosyanın bir parçası eksik geldi. Yeniden dene.', 400);
		}

		$klasor = Dosyalar::yarim();
		is_dir($klasor) || mkdir($klasor, 0700, true);
		$kim = \XF::visitor()->user_id;
		$yol = "$klasor/$kim-" . hash('sha256', $kim . '|' . $hash . '|' . $boy . '|' . $this->filter('flowIdentifier', 'str')) . '.parca';
		$benim = [];
		if ($no === 1 && !is_file($yol))
		{
			foreach (glob("$klasor/$kim-*.parca") ?: [] AS $f)
			{
				@filemtime($f) < time() - 3600 ? @unlink($f) : $benim[] = $f;
			}
		}
		if (count($benim) >= 4)
		{
			return $this->error('Çok fazla yarım yükleme var. Biraz sonra yeniden dene.', 400);
		}
		$h = fopen($yol, 'c+b');
		$k = fopen($gelen['tmp_name'], 'rb');
		$yazildi = $h && $k && flock($h, LOCK_EX) && fstat($h)['size'] >= $bas && ftruncate($h, $bas) && fseek($h, $bas) === 0 && stream_copy_to_stream($k, $h) === $olmali;
		$k && fclose($k);
		$h && fclose($h);
		if (!$yazildi)
		{
			return $this->error('Dosyanın parçaları sırayla gelmedi. Yeniden dene.', 400);
		}
		if ($no < $toplam)
		{
			return $this->message('Parça alındı');
		}

		try
		{
			clearstatcache();
			if (filesize($yol) !== $boy)
			{
				return $this->error('Dosya eksik geldi. Yeniden dene.', 400);
			}
			@set_time_limit(280);
			$dosya = ['name' => $ad, 'type' => 'application/octet-stream', 'size' => $boy, 'tmp_name' => $yol, 'error' => 0];
			\Closure::bind(function () use ($dosya)
			{
				$this->files['upload'] = $dosya;
			}, $this->request, Request::class)();

			return parent::actionUpload();
		}
		finally
		{
			@unlink($yol);
		}
	}

	/** Dosyayı indiren üyeler (açılır pencere). */
	public function actionIndirenler(ParameterBag $params)
	{
		/** @var Attachment|null $a */
		$a = $this->em()->find(Attachment::class, $params->attachment_id);
		if (!$a || $a->temp_hash || $a->has_thumbnail)
		{
			return $this->notFound();
		}
		// Dosyayı açamayan ziyaretçi, izni varsa ve konuyu görebiliyorsa listeyi görür.
		if (!Liste::gorebilir() || !($a->canView($error) || ($a->Container && $a->Container->canView($error))))
		{
			return $this->noPermission($error ?? null);
		}
		$f = $this->finder('TekBilgin\Download:Indiren')->where('attachment_id', $a->attachment_id)->with('User')->order('son', 'desc');
		if ($this->filter('_xfResponseType', 'str') === 'json')
		{
			$l = [];
			foreach ($f->fetch(Liste::ADET) AS $k)
			{
				$l[] = Liste::satir($k->User, $k->son, $k->adet);
			}
			$reply = $this->message('');
			$reply->setJsonParams(['liste' => $l, 'toplam' => $f->total()]);
			return $reply;
		}
		$sayfa = $this->filterPage();
		$adet = 60;

		return $this->view('TekBilgin\Download:Indirenler', 'tek_dl_indirenler', [
			'attachment' => $a,
			'toplam' => $f->total(),
			'liste' => $f->limitByPage($sayfa, $adet)->fetch(),
			'sayfa' => $sayfa,
			'adet' => $adet,
		]);
	}
}
