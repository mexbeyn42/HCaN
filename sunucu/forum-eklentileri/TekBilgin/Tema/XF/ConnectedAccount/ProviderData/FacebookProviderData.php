<?php

namespace TekBilgin\Tema\XF\ConnectedAccount\ProviderData;

/** Facebook "large" resmi 200 piksel dolayındadır; büyüğü ölçü yazılarak istenir, gelmezse eskisi kalır. */
class FacebookProviderData extends XFCP_FacebookProviderData
{
	public function getAvatarUrl()
	{
		$r = $this->requestFromEndpoint(null, 'GET', 'v2.6/me/picture?width=512&height=512&redirect=false');
		if (!empty($r['data']['is_silhouette']))
		{
			return null;
		}
		return $r['data']['url'] ?? parent::getAvatarUrl();
	}
}
