<?php

namespace TekBilgin\Tema\XF\Entity;

/**
 * Bölümdeki YENİ işareti. XenForo yalnız "bölüme en son ne zaman bakıldı" tarihine bakar; okunmuş bir konu
 * başka bölüme taşınınca ya da okunmamış konu silinince bölüm boşuna yeni görünür. Burada gerçekten
 * okunmamış konu var mı diye bakılır. Bütün bölümler için tek sorgu, yalnız yeni görünen bölüm varsa.
 */
class Forum extends XFCP_Forum
{
	private static $tbOkunmamis = [];

	public function isUnread()
	{
		if (!parent::isUnread())
		{
			return false;
		}
		$uye = \XF::visitor()->user_id;
		if (!$uye)
		{
			return true;
		}
		if (!isset(self::$tbOkunmamis[$uye]))
		{
			self::$tbOkunmamis[$uye] = array_flip($this->db()->fetchAllColumn("
				SELECT DISTINCT t.node_id
				FROM xf_thread AS t
				LEFT JOIN xf_thread_read AS r ON (r.thread_id = t.thread_id AND r.user_id = ?)
				LEFT JOIN xf_forum_read AS f ON (f.node_id = t.node_id AND f.user_id = ?)
				WHERE t.last_post_date > ?
					AND t.discussion_state = 'visible' AND t.discussion_type <> 'redirect'
					AND t.last_post_date > IFNULL(r.thread_read_date, 0)
					AND t.last_post_date > IFNULL(f.forum_read_date, 0)
			", [$uye, $uye, \XF::$time - $this->app()->options()->readMarkingDataLifetime * 86400]));
		}
		return isset(self::$tbOkunmamis[$uye][$this->node_id]);
	}
}
