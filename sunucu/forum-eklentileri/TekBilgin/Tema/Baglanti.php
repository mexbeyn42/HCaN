<?php

namespace TekBilgin\Tema;

/**
 * Ziyaretçi ve arama motorlarına giden sayfada bağlantıları tamamlar: title yoksa yazısından eklenir,
 * site dışına gidene nofollow ve noopener konur. Tek geçiş, sorgu yok; sonuç sayfa önbelleğine de girer.
 */
class Baglanti
{
	/** Üstüne gelince yazının aynısı balon olarak çıkmasın, kart açılan bağlantıda iki balon olmasın */
	protected const BALON = '<script>document.addEventListener("pointerover",function(e){var a=e.target.closest&&e.target.closest("a[title]"),t;if(a&&(t=a.dataset.xfInit||"",/\w-tooltip/.test(t)||!/tooltip/.test(t)&&a.title.replace(/\s+/g,"")===a.textContent.replace(/\s+/g,"")&&a.scrollWidth<=a.clientWidth))a.removeAttribute("title")},{capture:true,passive:true})</script>';

	public static function sayfa(\XF\App $app, \XF\Http\Response &$response)
	{
		if (!$app instanceof \XF\Pub\App || \XF::visitor()->user_id || $response->contentType() !== 'text/html')
		{
			return;
		}
		$h = $response->body();
		// Sayfa önbelleğinden gelen zaten işlenmiştir
		if (!is_string($h) || stripos($h, '</body>') === false || strpos($h, self::BALON) !== false)
		{
			return;
		}
		try
		{
			$y = preg_replace_callback('~<(script|textarea|style)\b.*?</\1>(*SKIP)(*F)|<a\s((?:[^">]|"[^"]*")*+)>(.*?)</a>~s', [self::class, 'tamamla'], $h);
			if ($y !== null)
			{
				$k = strripos($y, '</body>');
				$response->body(substr($y, 0, $k) . self::BALON . substr($y, $k));
			}
		}
		catch (\Throwable $e)
		{
			\XF::logException($e, false, 'Tek Tema bağlantı: ');
		}
	}

	protected static function tamamla(array $m): string
	{
		$o = $m[2];
		if (strpos($o, 'href="') === false)
		{
			return $m[0];
		}
		$yeni = $o;
		if (preg_match('~href="https?://([^/"?#]+)~i', $o, $d) && !preg_match('~(^|\.)tkbilgin\.com$~i', $d[1]))
		{
			$rel = preg_match('~\srel="([^"]*)"~', $o, $r) ? preg_split('~\s+~', $r[1], -1, PREG_SPLIT_NO_EMPTY) : [];
			$tam = array_unique(array_merge($rel, ['nofollow', 'noopener']));
			if (count($tam) > count($rel))
			{
				$yeni = (isset($r[0]) ? str_replace($r[0], '', $yeni) : $yeni) . ' rel="' . implode(' ', $tam) . '"';
			}
			if (strpos($o, 'target=') === false)
			{
				$yeni .= ' target="_blank"';
			}
		}
		// Yalnız "tooltip" olanlarda title eklenirse XenForo kendi balonunu açar
		if (!preg_match('~\btitle="|data-xf-init="(?:[^"]*\s)?tooltip[\s"]~', $o))
		{
			$t = '';
			if (preg_match('~aria-label="([^"]+)"~', $o, $a) || (strpos($o, 'avatar') !== false && preg_match('~(?:aria-label|alt)="([^"]+)"~', $m[3], $a)))
			{
				$t = $a[1];
			}
			else
			{
				$t = trim(preg_replace('~(?:\s|&nbsp;)+~u', ' ', strip_tags(str_replace('<', ' <', $m[3]))) ?? '');
				if ($t === '' && preg_match('~alt="([^"]+)"~', $m[3], $a))
				{
					$t = $a[1];
				}
			}
			if (strlen($t) > 240)
			{
				$t = htmlspecialchars(mb_strimwidth(html_entity_decode($t, ENT_QUOTES | ENT_HTML5, 'UTF-8'), 0, 200, '…', 'UTF-8'), ENT_QUOTES, 'UTF-8');
			}
			if ($t !== '')
			{
				$yeni .= ' title="' . str_replace('"', '&quot;', $t) . '"';
			}
		}
		return $yeni === $o ? $m[0] : '<a ' . $yeni . '>' . $m[3] . '</a>';
	}
}
