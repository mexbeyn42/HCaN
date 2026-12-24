<?php

namespace TekBilgin\Download\XF\Pub\View\Attachment;

use TekBilgin\Download\Dosyalar;
use XF\Entity\Attachment;

class View extends XFCP_View
{
	/**
	 * Android, "application/octet-stream" gelen dosyanın uzantısını .bin yapar. Bilinen türler kendi adıyla,
	 * ötekiler Android'in uzantıya çevirmediği indirme türüyle gider; asıl ad ve uzantı korunur.
	 */
	const TUR = [
		'apk' => 'application/vnd.android.package-archive',
		'zip' => 'application/zip',
		'rar' => 'application/x-rar-compressed',
		'7z' => 'application/x-7z-compressed',
		'pdf' => 'application/pdf',
	];

	public function renderRaw()
	{
		$r = $this->ver();
		if ($this->response->contentType() === 'application/octet-stream')
		{
			$this->response->contentType(self::TUR[strtolower($this->params['attachment']->extension)] ?? 'application/x-download', '');
		}
		return $r;
	}

	protected function ver()
	{
		/** @var Attachment $a */
		$a = $this->params['attachment'];
		if (empty($this->params['return304']) && !$a->has_thumbnail && $a->file_size > 262144
			&& \XF::options()->tekDlHizli && ($yol = Dosyalar::sunucuyaVer($a)))
		{
			$this->response
				->setAttachmentFileParams($a->filename, $a->extension)
				->header('X-LiteSpeed-Location', $yol);
			$this->response->includeContentLength(false);
			return '';
		}
		return parent::renderRaw();
	}
}
