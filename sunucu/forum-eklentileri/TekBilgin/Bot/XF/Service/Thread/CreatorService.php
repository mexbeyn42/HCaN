<?php

namespace TekBilgin\Bot\XF\Service\Thread;

use TekBilgin\Bot\Paylasim;
use XF\Entity\Thread;

class CreatorService extends XFCP_CreatorService
{
	/** Site sahibinin ve botun açtığı konu, açılır açılmaz bağlı sosyal hesaplarda paylaşılır */
	protected function _save()
	{
		$t = parent::_save();
		if ($t instanceof Thread)
		{
			Paylasim::yeni($t);
		}
		return $t;
	}
}
