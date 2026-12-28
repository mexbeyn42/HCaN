<?php

namespace TekBilgin\Bot\XF\Service\Thread;

class ApproverService extends XFCP_ApproverService
{
	/** Botun konusu onaylandığı an yayınlanmış sayılır; taslak saati görünmez. */
	public function approve()
	{
		$t = $this->thread;
		$bot = $t->discussion_state === 'moderated' && !$t->reply_count && \XF::db()->fetchOne("SELECT is_id FROM xf_tb_bot_is WHERE thread_id = ? AND asama = 'onayda'", $t->thread_id);
		if ($bot && $t->FirstPost)
		{
			$t->FirstPost->fastUpdate('post_date', \XF::$time);
			$t->post_date = \XF::$time;
			$t->last_post_date = \XF::$time;
		}
		$s = parent::approve();
		if ($bot && $s)
		{
			\XF::db()->update('xf_tb_bot_is', ['asama' => 'yayinda'], 'is_id = ?', $bot);
			\TekBilgin\Bot\Paylasim::yeni($t);
		}
		return $s;
	}
}
