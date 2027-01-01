<?php

namespace TekBilgin\Download;

use XF\Entity\User;

/** "İndirenler" tablosu; forum ve blog aynı izni ve aynı satır biçimini kullanır. */
class Liste
{
	const ADET = 10;

	public static function gorebilir(): bool
	{
		return \XF::visitor()->hasPermission('general', 'tekDlIndirenler');
	}

	/** Grup izni ekleri açamayan ziyaretçiye de listeyi gösterebilir; konuyu göremeyene hiçbir zaman göstermez. */
	public static function satir(?User $u, int $son, int $adet): array
	{
		static $grup;
		$grup ??= \XF::db()->fetchPairs('SELECT user_group_id, title FROM xf_user_group');
		$dil = \XF::language();
		return [
			'ad' => $u ? $u->username : 'Silinmiş üye',
			'url' => $u ? \XF::app()->router('public')->buildLink('canonical:members', $u) : '',
			'resim' => $u ? (string) $u->getAvatarUrl('s', null, true) : '',
			'grup' => $u ? (string) ($grup[$u->display_style_group_id] ?? $grup[$u->user_group_id] ?? '') : '',
			't' => $dil->date($son, 'd.m.Y') . ' ' . $dil->date($son, 'H:i'),
			'n' => $adet,
		];
	}
}
