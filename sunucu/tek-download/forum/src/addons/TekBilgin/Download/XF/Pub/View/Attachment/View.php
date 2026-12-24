<?php

namespace TekBilgin\Download\XF\Pub\View\Attachment;

use TekBilgin\Download\Dosyalar;
use XF\Entity\Attachment;

class View extends XFCP_View
{
	public function renderRaw()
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
