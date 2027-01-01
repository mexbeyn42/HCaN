
// BEGIN Tek Bilgin Kalkan ve ziyaretçi önbelleği (geri almak için bu bölümü sil)
if (is_file('/home/KULLANICI/bilgin-kalkan/kalkan.php'))
{
	include_once '/home/KULLANICI/bilgin-kalkan/kalkan.php';
}
$config['cache']['enabled'] = true;
$config['cache']['sessions'] = false; // Oturumlar eskisi gibi veritabanında
$config['cache']['provider'] = function () { throw new \Error('genel önbellek kapalı'); }; // Yalnız sayfa önbelleği açık
$config['cache']['context']['page'] = [
	'provider' => function ()
	{
		$cache = new \Symfony\Component\Cache\Adapter\FilesystemAdapter(
			'sayfa', 0, '/home/KULLANICI/bilgin-kalkan/sayfa',
			new \Symfony\Component\Cache\Marshaller\DeflateMarshaller(new \Symfony\Component\Cache\Marshaller\DefaultMarshaller())
		);
		if (random_int(1, 400) === 1)
		{
			register_shutdown_function(function () use ($cache)
			{
				if (function_exists('litespeed_finish_request'))
				{
					litespeed_finish_request();
				}
				$cache->prune();
			});
		}
		return $cache;
	},
	'config' => [],
];
$config['pageCache'] = [
	'enabled' => true,
	'lifetime' => 600,
	'recordSessionActivity' => true,
	'routeMatches' => ['', '#^(konu|threads|konular|forums|kategori|categories|bolum|tags|etiketler)/#'],
	'onSetup' => null,
];
// END Tek Bilgin Kalkan ve ziyaretçi önbelleği
