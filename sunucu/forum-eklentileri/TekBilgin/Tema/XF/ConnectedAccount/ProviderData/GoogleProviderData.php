<?php

namespace TekBilgin\Tema\XF\ConnectedAccount\ProviderData;

/** Google üye resmini 96 piksel verir; adresteki ölçü büyütülünce aynı resmin net hâli gelir. */
class GoogleProviderData extends XFCP_GoogleProviderData
{
	public function getAvatarUrl()
	{
		$u = parent::getAvatarUrl();
		if (!is_string($u) || !preg_match('~^https://[\w-]+\.googleusercontent\.com/~', $u))
		{
			return $u;
		}
		return preg_replace(['~=s\d+(-c)?$~', '~/s\d+(-c)?/~'], ['=s512-c', '/s512-c/'], $u);
	}
}
