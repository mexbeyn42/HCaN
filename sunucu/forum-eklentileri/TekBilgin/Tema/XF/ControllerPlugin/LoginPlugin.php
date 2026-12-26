<?php

namespace TekBilgin\Tema\XF\ControllerPlugin;

/**
 * Çıkışta "bütün site önbelleğini sil" başlığı gönderilmez: Chrome silme bitene kadar sayfayı bekletiyor,
 * çıkış birkaç saniye sürüyordu. Üye sayfaları zaten "no-cache" gider, geride kişisel sayfa kalmaz.
 */
class LoginPlugin extends XFCP_LoginPlugin
{
	public function clearSiteData()
	{
	}
}
