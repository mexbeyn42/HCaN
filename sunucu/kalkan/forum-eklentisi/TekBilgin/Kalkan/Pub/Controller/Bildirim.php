<?php

namespace TekBilgin\Kalkan\Pub\Controller;

use XF\Mvc\ParameterBag;
use XF\Mvc\Reply\AbstractReply;
use XF\Pub\Controller\AbstractController;

/** Bağımsız Android uygulamasının kısa sorusu: üyenin görmediği yeni bildirimleri ve özel mesajları var mı? Hiçbir şeyi okundu yapmaz. */
class Bildirim extends AbstractController
{
	public function actionIndex()
	{
		$this->setResponseType('json');
		$u = \XF::visitor();
		$v = $this->view('');
		if (!$u->user_id)
		{
			$v->setJsonParams(['uye' => 0]);
			return $v;
		}
		// Uzun süre sorulmadıysa en çok son üç gün
		$s = max((int) $this->filter('s', 'uint'), \XF::$time - 259200);
		$l = [];
		if ($u->alerts_unviewed)
		{
			$depo = $this->repository('XF:UserAlert');
			$b = $depo->findAlertsForUser($u->user_id)->where('view_date', 0)->where('event_date', '>', $s)->fetch(10);
			$depo->addContentToAlerts($b);
			foreach ($b AS $x)
			{
				if (!$x->canView() || !$x->isAlertRenderable())
				{
					continue;
				}
				$h = (string) $x->render();
				$m = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($h), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
				$a = $this->buildLink('canonical:account/alerts');
				if (preg_match('/<a\b(?=[^>]*fauxBlockLink-blockLink)[^>]*\bhref="([^"]+)"/', $h, $e))
				{
					$a = \XF::canonicalizeUrl(html_entity_decode($e[1], ENT_QUOTES));
				}
				if ($m !== '')
				{
					$l[] = ['k' => 'forum-' . $x->alert_id, 'b' => 'Forum', 'm' => \XF::app()->stringFormatter()->wholeWordTrim($m, 180), 'a' => $a, 't' => $x->event_date];
				}
			}
		}
		if ($u->conversations_unread)
		{
			$o = $this->finder('XF:ConversationUser')->where('owner_user_id', $u->user_id)->where('is_unread', 1)->where('last_message_date', '>', $s)
				->with('Master', true)->order('last_message_date', 'desc')->fetch(5);
			foreach ($o AS $x)
			{
				if (!$u->isIgnoring($x->last_message_user_id))
				{
					$l[] = ['k' => 'ozel-' . $x->conversation_id, 'b' => $x->last_message_username . ' sana mesaj yazdı', 'm' => $x->Master->title, 'a' => $this->buildLink('canonical:direct-messages/unread', $x->Master), 't' => $x->last_message_date];
				}
			}
		}
		usort($l, fn($x, $y) => $y['t'] <=> $x['t']);
		$v->setJsonParams(['uye' => $u->user_id, 'zaman' => \XF::$time, 'liste' => array_slice($l, 0, 5)]);
		return $v;
	}

	/** Arka plandaki soru üyeyi çevrim içi göstermez. */
	protected function canUpdateSessionActivity($action, ParameterBag $params, AbstractReply &$reply, &$viewState)
	{
		return false;
	}
}
