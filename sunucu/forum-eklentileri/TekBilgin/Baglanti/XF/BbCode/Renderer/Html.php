<?php

namespace TekBilgin\Baglanti\XF\BbCode\Renderer;

use TekBilgin\Baglanti\Baglanti;

/** XenForo'nun ürettiği bağlantıya dokunmadan yalnız adresini çıkış sayfasına çevirir, ziyaretçiye gizli olanın yerine uyarı koyar. */
class Html extends XFCP_Html
{
	public function renderTagUrl(array $children, $option, array $tag, array $options)
	{
		if (!\TekBilgin\Baglanti\Lisans::acik()) { return parent::renderTagUrl($children, $option, $tag, $options); }
		$html = parent::renderTagUrl($children, $option, $tag, $options);
		// Bağlantıya dönüşmeyen (sansürlü, bozuk) adres olduğu gibi kalır
		if (\XF::visitor()->user_id || strpos($html, '<a ') === false)
		{
			return $html;
		}
		$url = $this->getValidUrl(is_string($option) ? $option : $this->renderSubTreePlain($children));
		return $url && Baglanti::gizli($url, $options) ? $this->templater->renderTemplate('public:tb_baglanti_gizli', []) : $html;
	}

	protected function getRenderedLink($text, $url, array $options)
	{
		return $this->tbCevir(parent::getRenderedLink($text, $url, $options), $url);
	}

	protected function getRenderedUnfurl($url, array $options)
	{
		return $this->tbCevir((string) parent::getRenderedUnfurl($url, $options), $url);
	}

	protected function tbCevir(string $html, string $url): string
	{
		$c = Baglanti::cikis($url);
		return $c === null ? $html : str_replace('<a href="' . htmlspecialchars($url) . '"', '<a href="' . htmlspecialchars($c) . '"', $html);
	}
}
