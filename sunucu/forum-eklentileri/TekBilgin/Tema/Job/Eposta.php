<?php

namespace TekBilgin\Tema\Job;

use XF\Job\AbstractJob;

/**
 * Duyuru e-postasını azar azar gönderir. Durum `registry tbEposta`:
 * baslik, html, liste (üye numaraları), sira, gitti, atlandi, ust (art arda hata), dur.
 * Yalnız duyuruya izin veren, etkin ve yasaksız üyeye gider; izin gönderim anında yeniden okunur.
 */
class Eposta extends AbstractJob
{
	const ADET = 5;
	const ARA = 300;

	public function run($maxRunTime)
	{
		$reg = $this->app->registry();
		$d = $reg->get('tbEposta');
		if (empty($d['liste']) || !empty($d['dur']))
		{
			return $this->complete();
		}
		$ara = self::ARA;
		$bas = microtime(true);
		$n = 0;
		while ($n < self::ADET && $d['sira'] < count($d['liste']) && microtime(true) - $bas < 12)
		{
			$u = $this->app->em()->find('XF:User', $d['liste'][$d['sira']], ['Option']);
			// Sıra göndermeden önce ilerler: iş yarıda kesilirse kimseye iki kez gitmez
			$d['sira']++;
			if (!$u || !$u->email || $u->user_state !== 'valid' || $u->is_banned || !$u->Option || !$u->Option->receive_admin_email)
			{
				$d['atlandi']++;
				$reg->set('tbEposta', $d);
				continue;
			}
			$reg->set('tbEposta', $d);
			$n++;
			if ($this->gonder($u, $d))
			{
				$d['gitti']++;
				$d['ust'] = 0;
			}
			else
			{
				// Sunucu sınırı dolmuş olabilir: üye sonraya alınır, bir saat beklenir; dört kez üst üste olursa durur
				$d['liste'][] = $u->user_id;
				$d['ust']++;
				$d['dur'] = $d['ust'] >= 4;
				$ara = 3600;
				$reg->set('tbEposta', $d);
				break;
			}
			$reg->set('tbEposta', $d);
		}
		if ($d['sira'] >= count($d['liste']) || !empty($d['dur']))
		{
			return $this->complete();
		}
		$s = $this->resume();
		$s->continueDate = time() + $ara;
		return $s;
	}

	protected function gonder(\XF\Entity\User $u, array $d): bool
	{
		$html = strtr($d['html'], [
			'{name}' => htmlspecialchars($u->username),
			'{unsub}' => htmlspecialchars($this->app->router('public')->buildLink('canonical:email-stop/mailing-list', $u)),
		]);
		$m = $this->app->mailer();
		$e = $m->newMail();
		$e->setToUser($u);
		$e->setTemplate('prepared_email', ['title' => $d['baslik'], 'htmlBody' => $html, 'textBody' => $m->generateTextBody($html), 'raw' => true]);
		return (bool) $e->send();
	}

	public function getStatusMessage()
	{
		return 'Duyuru e-postası...';
	}

	public function canCancel()
	{
		return true;
	}

	public function canTriggerByChoice()
	{
		return false;
	}
}
