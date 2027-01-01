<?php

namespace TekBilgin\Tema\XF\Job;

use XF\Job\JobResult;

/** Bildirim sırasını beklerken silinen ya da birleştirilen içerik hata yazmadan geçilir */
class ContentIndexNow extends XFCP_ContentIndexNow
{
	public function run($maxRunTime): JobResult
	{
		$d = $this->data;
		if (empty($d['content_url']) && !empty($d['content_type']) && !empty($d['content_id']) && !$this->app->findByContentType($d['content_type'], $d['content_id']))
		{
			return $this->complete();
		}
		return parent::run($maxRunTime);
	}
}
