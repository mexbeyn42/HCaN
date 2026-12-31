<?php

namespace TekBilgin\Satis\Admin\View;

class Indir extends \XF\Mvc\View
{
	public function renderRaw()
	{
		$this->response->setDownloadFileName($this->params['ad']);
		$this->response->contentType('application/zip', '');
		$this->response->header('Cache-Control', 'private, no-store');
		return $this->response->responseFile($this->params['yol']);
	}
}
