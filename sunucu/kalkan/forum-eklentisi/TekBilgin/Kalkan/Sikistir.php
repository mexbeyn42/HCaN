<?php

namespace TekBilgin\Kalkan;

/**
 * Forum sayfalarının HTML kodundaki gereksiz boşlukları atar (app_complete olayı; Kalkan'a üye bildirimi de burada yapılır; misafir önbelleğine de sıkışmış hâli yazılır).
 * Betik, stil, kod kutusu ve yazı alanlarına dokunmaz; bir sorun olursa sayfa olduğu gibi gider.
 */
class Sikistir
{
	public static function tamamla(\XF\App $app, \XF\Http\Response &$response): void
	{
		// Oturumu gerçekten açık olanı Kalkan'a bildir; çerezin yalnız var olması üyelik sayılmaz.
		if (class_exists('TB_Kalkan', false) && method_exists('TB_Kalkan', 'uye_yaz') && \XF::visitor()->user_id)
		{
			\TB_Kalkan::uye_yaz();
		}
		$g = $response->body();
		if (!is_string($g) || strlen($g) < 5000 || stripos((string) $response->contentType(), 'text/html') === false || strpos(substr($g, 0, 200), '<!DOCTYPE html') === false)
		{
			return;
		}
		$y = self::kucult($g);
		if ($y !== null)
		{
			$response->body($y);
		}
	}

	public static function kucult(string $g): ?string
	{
		$p = preg_split('~(<(script|style|pre|textarea|code|noscript)\b[^>]*>.*?</\2\s*>|<!--.*?-->)~is', $g, -1, PREG_SPLIT_DELIM_CAPTURE);
		if (!$p || count($p) < 4)
		{
			return null;
		}
		$c = '';
		// parçalar: düz metin, dokunulmayan bölüm, (varsa) etiket adı
		$n = count($p);
		for ($i = 0; $i < $n; $i++)
		{
			$x = $p[$i];
			if ($x === '')
			{
				continue;
			}
			if ($x[0] === '<' && preg_match('~^(?:<!--|<(?:script|style|pre|textarea|code|noscript)\b)~i', $x))
			{
				$c .= $x;
				if (strncmp($x, '<!--', 4) !== 0)
				{
					$i++; // etiket adı
				}
				continue;
			}
			$x = preg_replace('~[ \t\r]*\n\s*~', "\n", $x);
			if ($x === null)
			{
				return null;
			}
			$c .= $x;
		}
		return stripos($c, '</html>') !== false ? $c : null;
	}
}
