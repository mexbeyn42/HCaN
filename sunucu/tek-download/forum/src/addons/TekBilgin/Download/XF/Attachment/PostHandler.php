<?php

namespace TekBilgin\Download\XF\Attachment;

use TekBilgin\Download\Tarayici;
use XF\Entity\Attachment;
use XF\Mvc\Entity\Entity;

class PostHandler extends XFCP_PostHandler
{
	public function onAssociation(Attachment $attachment, ?Entity $container = null)
	{
		parent::onAssociation($attachment, $container);
		if (!$attachment->has_thumbnail)
		{
			\XF::runOnce('tekDlTara', function ()
			{
				Tarayici::baslat();
			});
		}
	}
}
