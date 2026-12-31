<?php

namespace TekBilgin\Urun\XF\Pub\Controller;

use TekBilgin\Urun\Harf;
use XF\Entity\Forum;
use XF\Finder\ThreadFinder;

class ForumController extends XFCP_ForumController
{
	protected function getForumFilterInput(Forum $forum)
	{
		$f = parent::getForumFilterInput($forum);
		if (Harf::mi($forum->node_id) && ($h = Harf::sec($this->filter('harf', 'str'))) !== '')
		{
			$f['harf'] = $h === '#' ? '0' : $h;
		}
		return $f;
	}

	protected function applyForumFilters(Forum $forum, ThreadFinder $threadFinder, array $filters)
	{
		parent::applyForumFilters($forum, $threadFinder, $filters);
		if (!Harf::mi($forum->node_id))
		{
			return;
		}
		$ad = 'CONVERT(%s USING utf8mb4) COLLATE utf8mb4_turkish_ci';
		if (isset($filters['harf']))
		{
			$h = Harf::sec($filters['harf']);
			$ilk = $threadFinder->expression("LEFT($ad, 1)", 'title');
			$h === '#' ? $threadFinder->where($threadFinder->expression("$ad REGEXP '^[[:alpha:]]'", 'title'), '=', 0) : $threadFinder->where($ilk, '=', $h);
		}
		// Sıra seçilmediyse Türk alfabesine göre: A, B, C, Ç
		if (empty($filters['order']))
		{
			$threadFinder->resetOrder()->order($threadFinder->expression("$ad REGEXP '^[[:alpha:]]'", 'title'), 'DESC')->order($threadFinder->expression($ad, 'title'), 'ASC');
		}
	}
}
