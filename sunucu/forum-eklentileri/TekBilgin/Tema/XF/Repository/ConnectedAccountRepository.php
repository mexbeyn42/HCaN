<?php

namespace TekBilgin\Tema\XF\Repository;

use XF\ConnectedAccount\ProviderData\AbstractProviderData;
use XF\Entity\User;
use XF\Service\User\AvatarService;
use XF\Util\File;

/** Resmi 96 piksel kalmış eski üye Google ile yeniden girince resmi netiyle değişir. Elle yüklenen büyük resme dokunulmaz. */
class ConnectedAccountRepository extends XFCP_ConnectedAccountRepository
{
	public function getUserConnectedAccountFromProviderData(AbstractProviderData $providerData)
	{
		$b = parent::getUserConnectedAccountFromProviderData($providerData);
		if ($b && $b->User && $b->provider === 'google' && $this->tbKucuk($b->User) && ($url = $providerData->avatar_url))
		{
			\XF::runLater(function () use ($b, $url) { $this->tbResimYenile($b->User, $url); });
		}
		return $b;
	}

	protected function tbKucuk(User $u): bool
	{
		return $u->avatar_date && !$u->gravatar && $u->avatar_width == 96 && $u->avatar_height == 96 && $u->canUploadAvatar();
	}

	public function tbResimYenile(User $u, string $url): bool
	{
		try
		{
			$d = File::getTempFile();
			if (!$this->app()->http()->reader()->getUntrusted($url, [], $d) || !($o = @getimagesize($d)) || min($o[0], $o[1]) <= 96)
			{
				return false;
			}
			$s = $this->app()->service(AvatarService::class, $u);
			$s->logIp(false);
			$s->logChange(false);
			$s->silentRunning(true);
			return $s->setImage($d) && $s->updateAvatar();
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Üye resmi yenilenemedi: ');
			return false;
		}
	}
}
