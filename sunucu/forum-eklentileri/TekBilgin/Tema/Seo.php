<?php

namespace TekBilgin\Tema;

/** Arama motorlarına, sayfada görünen bilgiyi tarif eden yapısal veri. */
class Seo
{
	protected static function kok(): string
	{
		return preg_replace('#^(https?://[^/]+).*$#', '$1', \XF::options()->boardUrl);
	}

	/** Forumun kendi konu verisine kapak resmi, güncelleme tarihi ve dil ekler. */
	public static function konu(array $ld, \XF\Entity\Thread $konu, string $resim = ''): array
	{
		if (!isset($ld['mainEntity']) || !is_array($ld['mainEntity']))
		{
			return $ld;
		}
		$ld['inLanguage'] = 'tr-TR';
		$ld['isPartOf'] = ['@id' => self::kok() . '/forum/#website'];
		$ld['mainEntity'] += ['dateModified' => gmdate('c', max($konu->post_date, $konu->last_post_date)), 'inLanguage' => 'tr-TR'];
		if ($resim !== '')
		{
			$ld['mainEntity'] += ['image' => $resim];
		}
		return $ld;
	}

	public static function ana(array $adresler): array
	{
		$k = self::kok();
		$o = \XF::options();
		return ['@context' => 'https://schema.org', '@graph' => [
			['@type' => 'Organization', '@id' => $k . '#pars-organization', 'name' => 'Tek Bilgin', 'url' => $k . '/',
				'logo' => ['@type' => 'ImageObject', 'url' => $k . '/wp-content/uploads/2025/11/android-chrome-512x512-1-tekbilgin.webp', 'width' => 512, 'height' => 512],
				'sameAs' => $adresler],
			['@type' => 'WebSite', '@id' => $k . '/forum/#website', 'name' => $o->boardTitle, 'url' => $k . '/forum/', 'description' => $o->boardDescription,
				'inLanguage' => 'tr-TR', 'publisher' => ['@id' => $k . '#pars-organization']],
		]];
	}

	public static function bolum(\XF\Entity\Forum $bolum, $konular): array
	{
		$y = \XF::app()->router('public');
		$l = [];
		foreach ($konular ?: [] as $t)
		{
			if ($t->discussion_type === 'redirect')
			{
				continue;
			}
			$l[] = ['@type' => 'ListItem', 'position' => count($l) + 1, 'url' => $y->buildLink('canonical:threads', $t), 'name' => $t->title];
		}
		return ['@context' => 'https://schema.org', '@type' => 'CollectionPage', 'name' => $bolum->title, 'url' => $y->buildLink('canonical:forums', $bolum),
			'description' => strip_tags((string) $bolum->description), 'inLanguage' => 'tr-TR', 'isPartOf' => ['@id' => self::kok() . '/forum/#website'],
			'mainEntity' => ['@type' => 'ItemList', 'numberOfItems' => count($l), 'itemListElement' => $l]];
	}
}
