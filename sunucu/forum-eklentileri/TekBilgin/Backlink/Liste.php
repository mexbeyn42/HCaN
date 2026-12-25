<?php

namespace TekBilgin\Backlink;

/** Başlangıç listesi: elle eklenen, kurallara uygun kaynaklar. Toplu ya da satılık bağlantı yeri konmaz. */
class Liste
{
	protected const F = 'https://www.tkbilgin.com/forum/';
	protected const B = 'https://www.tkbilgin.com/';
	protected const TWRP = self::F . 'konu/twrp-recovery-nasil-kurulur-en-iyi-kurulum-ve-kullanim-kilavuzu-tum-cihazlar.85/';
	protected const NASIL = self::F . 'konular/android-nasil-yapilir.28/';

	/** ad, adres, dil, tür, öncelik, verilecek sayfa, nasıl, hazır metin */
	public static function hepsi(): array
	{
		return [
			['DonanımHaber Forum', 'https://forum.donanimhaber.com/', 'tr', 'topluluk', 1, self::NASIL, 'Android ve Samsung bölümlerinde sorulan bir soruya tam cevap yazın, ayrıntı için ilgili rehberi verin. Yalnız bağlantı bırakmayın. Bu forum size şimdiden ziyaretçi yolluyor.', "Şu sırayla deneyin:\n1. (adım)\n2. (adım)\n3. (adım)\nKendi sitemde ekran görüntülü anlatımı var: (ilgili konunun adresi)"],
			['XDA Forums', 'https://xdaforums.com/', 'en', 'topluluk', 1, self::TWRP, 'Galaxy S9, Note 9 ve Note 20 konularında İngilizce, işe yarar cevap verin. Bağlantı konuyla ilgili olmalı ve ne olduğu yazılmalı. Kural: aynı şey bir kez yazılır, reklam ve imzada tanıtım yasaktır.', "Try these steps in this order: (steps). There is a longer step-by-step guide with screenshots on my own site (Turkish, browser translation works fine): (link)"],
			['Bing Webmaster Tools', 'https://www.bing.com/webmasters/', 'tr', 'arama', 1, self::F . 'sitemap.xml', 'Search Console hesabınızdan tek tıkla içe aktarın, sonra iki site haritasını ekleyin. Bing, Yahoo, DuckDuckGo ve ChatGPT aramasında görünmenizi kolaylaştırır.', "https://www.tkbilgin.com/sitemap.xml\nhttps://www.tkbilgin.com/forum/sitemap.xml"],
			['Yandex Webmaster', 'https://webmaster.yandex.com.tr/', 'tr', 'arama', 1, self::F . 'sitemap.xml', 'Siteyi ekleyip doğrulayın, site haritalarını verin, bölge olarak Türkiye seçin.', "https://www.tkbilgin.com/sitemap.xml\nhttps://www.tkbilgin.com/forum/sitemap.xml"],
			['YouTube kanalı', 'https://www.youtube.com/', 'tr', 'sosyal', 1, self::F, 'Kanal ayarlarında Bağlantılar bölümüne forumu ekleyin. Her videonun açıklamasının ilk satırına o videonun rehber konusunu yazın. En çok gerçek ziyaretçi getiren yol budur.', "Yazılı anlatım ve gerekli dosyalar: (ilgili konunun adresi)\nSorularınız için forum: https://www.tkbilgin.com/forum/"],
			['GitHub profili', 'https://github.com/settings/profile', 'en', 'profil', 1, self::F, 'Profilde Website alanına forumu yazın. İsterseniz herkese açık bir depoda Türkçe ADB ve TWRP komut listesi yayınlayıp README içinde rehberi kaynak gösterin.', "Tek Bilgin: Türkçe Android, root, TWRP ve Samsung ROM rehberleri\nhttps://www.tkbilgin.com/forum/"],
			['Facebook sayfası', 'https://www.facebook.com/', 'tr', 'sosyal', 1, self::F, 'Sayfanın Hakkında bölümündeki Web sitesi alanına ekleyin. Android ve Samsung gruplarında soruya cevap olarak, grubun kuralı izin veriyorsa paylaşın.', "Android, Samsung ROM, root ve nasıl yapılır rehberleri: https://www.tkbilgin.com/forum/"],
			['Telegram kanalı', 'https://telegram.org/', 'tr', 'sosyal', 1, self::F, 'Herkese açık bir kanal açın, açıklamasına siteyi yazın. Konu Botu yayınladığı konuları kanala kendiliğinden gönderebilir (Konu Botu > Sosyal medya paylaşımı).', "Tek Bilgin: Android rehberleri, Samsung ROM ve nasıl yapılır konuları\nhttps://www.tkbilgin.com/forum/"],
			['Technopat Sosyal', 'https://www.technopat.net/sosyal/', 'tr', 'topluluk', 2, self::NASIL, 'Android bölümünde sorulara cevap verin. İmzaya site yazmak ceza sebebidir. Bağlantıyı yalnız cevabı tamamlıyorsa verin; önce birkaç bağlantısız cevap yazın.', "Çözümü şu: (adımlar). Resimli anlatım kendi sitemde: (ilgili konunun adresi)"],
			['R10.net', 'https://www.r10.net/', 'tr', 'topluluk', 2, self::B, 'Profilde web sitesi alanını doldurun, site tanıtım bölümünde fikir isteyin. Backlink satışı yapılan bölümlerden uzak durun.', "Merhaba, 2016'dan beri Android, Samsung ROM ve nasıl yapılır konuları yazdığım bir sitem var: https://www.tkbilgin.com/\nHız ve kullanım açısından görüşlerinizi merak ediyorum."],
			['TeknoSeyir', 'https://teknoseyir.com/', 'tr', 'topluluk', 2, self::NASIL, 'Türk teknoloji topluluğu. Profilinize siteyi ekleyin, faydalı bir ipucu paylaşırken ilgili rehberi verin.', "Samsung telefonda pil hızlı bitiyorsa önce şu üç ayara bakın: (ayarlar). Tamamı: (ilgili konunun adresi)"],
			['LC Tekno', 'https://www.lctekno.com/konuk-yazarlik', 'tr', 'konuk', 2, self::NASIL, 'Daha önce hiçbir yerde yayınlanmamış bir teknoloji yazısı istiyorlar, reklam kabul etmiyorlar. Forumdaki yazıyı kopyalamayın.', "Merhaba, Android konusunda konuk yazı göndermek istiyorum. Önerdiğim başlık: \"Eski Android telefonu hızlandırmanın güvenli yolları\". Yazı özgündür, başka yerde yayınlanmadı. Yazar tanıtımında https://www.tkbilgin.com/ adresini kullanabilir miyiz?"],
			['JDSEZER', 'https://jdsezer.blogspot.com/p/konuk-yazar.html', 'tr', 'konuk', 2, self::NASIL, 'Teknoloji yazısı kabul ediyor. Ücretsiz seçenekte yazar profili ve bir bağlantı veriliyor. Ücretli seçeneği almayın.', "Merhaba, ücretsiz konuk yazarlık için başvuruyorum. Önerdiğim konu: \"Telefon satmadan önce verileri kalıcı silmek\". Yazar bağlantısı: https://www.tkbilgin.com/"],
			['Çift Klik', 'https://www.ciftklik.net/p/misafir-yazarlk.html', 'tr', 'konuk', 2, self::B, 'Özgün, bilgilendirici teknoloji yazısı istiyor. Sayfadaki yorum kısmından ya da e-postayla başvurulur.', "Merhaba, misafir yazar olarak \"Android'de az bilinen 10 güvenlik ayarı\" başlıklı özgün bir yazı göndermek istiyorum. Uygun mudur?"],
			['Medium', 'https://medium.com/', 'tr', 'yazi', 2, self::NASIL, 'Ayda bir iki özgün Türkçe yazı yayınlayın. Forumdaki konuyu olduğu gibi koyacaksanız "Import a story" ile alın ki asıl kaynak siteniz görünsün.', "Bu yazının bütün adımları ve gerekli dosyalar Tek Bilgin forumunda: (ilgili konunun adresi)"],
			['Pinterest', 'https://tr.pinterest.com/', 'tr', 'sosyal', 2, self::B, 'Ayarlar > Sahiplenilen hesaplar bölümünden siteyi doğrulayın. Duvar kâğıdı yazılarınız buradan ziyaretçi alıyor; galerileri pano yapın.', "Telefon ve bilgisayar için HD duvar kâğıtları. Hepsi ücretsiz: https://www.tkbilgin.com/"],
			['Reddit', 'https://www.reddit.com/', 'en', 'topluluk', 2, self::TWRP, 'r/Magisk, r/androidroot, r/GalaxyS9 gibi yerlerde yardım edin. Her topluluğun kuralını okuyun. Kendi bağlantınız, yazdıklarınızın küçük bir kısmı olsun.', "Try this: (steps). Longer write-up with screenshots on my own site (Turkish): (link)"],
			['X (Twitter)', 'https://x.com/', 'tr', 'sosyal', 2, self::F, 'Profildeki web sitesi alanına ekleyin. Rehberleri kısa bir ipucuyla birlikte paylaşın.', "Telefonun gizli kodları, root, ROM ve çözüm rehberleri 👉 https://www.tkbilgin.com/forum/"],
			['Bluesky', 'https://bsky.app/', 'tr', 'sosyal', 2, self::F, 'Hesabınızın profil yazısına adresi ekleyin. Konu Botu buraya kendiliğinden paylaşabilir.', "Türkçe Android rehberleri ve Samsung ROM paylaşımları\nhttps://www.tkbilgin.com/forum/"],
			['Instagram', 'https://www.instagram.com/', 'tr', 'sosyal', 2, self::F, 'Profili düzenle > Bağlantılar bölümüne ekleyin. Kısa ekran kaydı ipuçlarında "bağlantı profilde" deyin.', "Android ipuçları ve çözümler\nhttps://www.tkbilgin.com/forum/"],
			['LinkedIn', 'https://www.linkedin.com/', 'tr', 'sosyal', 2, self::B, 'Tek Bilgin için şirket sayfası açıp Web sitesi alanını doldurun.', "Tek Bilgin, 2016'dan beri Android, mobil teknoloji ve nasıl yapılır rehberleri yayınlayan Türkçe bir platformdur."],
			['Android Enthusiasts (Stack Exchange)', 'https://android.stackexchange.com/', 'en', 'topluluk', 2, self::NASIL, 'Profilde web sitesi alanı var. Cevaplarda kendi sitenizi verirseniz size ait olduğunu yazmanız zorunludur.', "Disclosure: I run this site. The full steps are here: (link)"],
			['DEV Community', 'https://dev.to/', 'en', 'yazi', 2, self::TWRP, 'ADB, fastboot, Shizuku gibi teknik konularda İngilizce özgün yazı. Yazı ayarındaki canonical_url alanına asıl konuyu koyabilirsiniz.', "Originally published on Tek Bilgin, a Turkish Android community: (link)"],
			['Hashnode', 'https://hashnode.com/', 'en', 'yazi', 3, self::TWRP, 'Teknik Android yazıları için. Aynı yazıyı DEV ile ikisine birden koymayın.', "More Android guides (Turkish): https://www.tkbilgin.com/forum/"],
			['Awesome Android Root', 'https://github.com/awesome-android-root/awesome-android-root', 'en', 'liste', 3, self::TWRP, 'Root araçları ve rehber listesi. Önce Discussions bölümünde Türkçe rehber kabul edip etmediklerini sorun; kurallara uymayan istek kapatılır.', "Hi! Would you accept a Turkish-language TWRP/root guide in the guides section? It is free, kept up to date and has screenshots: (link)"],
			['Mobileverse', 'https://mobileverse.co.uk/write-for-us/', 'en', 'konuk', 3, self::NASIL, 'Nasıl yapılır yazıları kabul ediyor, her yazı incelenir. Ücret isterse vazgeçin: ücretli bağlantı Google kurallarına aykırıdır.', "Hi, I run a Turkish Android community and would like to contribute an original how-to: \"How to remove bloatware from a Samsung phone without root\". Would this fit?"],
			['Techcing', 'https://www.techcing.com/write-for-us/', 'en', 'konuk', 3, self::NASIL, 'En az 700 kelime özgün Android yazısı istiyor. İnsan düzeltmesinden geçmemiş yapay zekâ yazısını reddediyor. Ücret isterse vazgeçin.', "Hi, I would like to submit an original guide: \"Android app not installed error: 7 fixes that work\". I run tkbilgin.com, an Android community."],
			['Aavot', 'https://aavotcom.cc/write-for-us/', 'en', 'konuk', 3, self::NASIL, 'Android rehberi kabul ediyor, ücretsiz olduğunu yazıyor. Göndermeden önce sitenin düzgün ve güncel göründüğüne bakın.', "Hi, I can write an original step-by-step guide about fixing Android Auto disconnects. Would you like to see a draft?"],
			['Flipboard', 'https://flipboard.com/', 'en', 'sosyal', 3, self::B, 'Türkçe bir "Android ipuçları" dergisi açın, kendi yazılarınızla birlikte başka iyi kaynakları da ekleyin.', "Android ipuçları, telefon sorunlarının çözümleri ve mobil haberler."],
			['Tumblr', 'https://www.tumblr.com/', 'tr', 'yazi', 3, self::B, 'Duvar kâğıdı galerileri için uygundur. Resmin altına galerinin adresini verin.', "Tamamı ve yüksek çözünürlüklü hâli: (galerinin adresi)"],
			['Gravatar', 'https://gravatar.com/', 'en', 'profil', 3, self::B, 'Profilde doğrulanmış bağlantı olarak ekleyin. Yorum yaptığınız WordPress sitelerinde görünür.', "Tek Bilgin: Android ve teknoloji"],
			['About.me', 'https://about.me/', 'en', 'profil', 3, self::B, 'Tek sayfalık tanıtım, sosyal hesaplarla birlikte siteyi ekleyin.', "2016'dan beri Türkçe Android rehberleri yazıyorum. Site: https://www.tkbilgin.com/ Forum: https://www.tkbilgin.com/forum/"],
			['Türkçe Web Dizini', 'https://webdizini.tr/', 'tr', 'dizin', 3, self::B, 'Ücretsiz, üyelik istemiyor. Site rehberlerinden toplam iki üç taneyi geçmeyin; çoğu işe yaramaz, fazlası zarar verir.', "Tek Bilgin: Android, Samsung ROM, root ve nasıl yapılır rehberleri; mobil teknoloji haberleri ve soru cevap forumu."],
			['Türk Siteleri', 'https://www.turksiteleri.com/index.php?islem=ekle', 'tr', 'dizin', 3, self::F, 'Ücretsiz, e-posta onayı istiyor. Karşılıklı bağlantı isterlerse vazgeçin.', "Tek Bilgin Forum: Android sorunları, TWRP, ROM ve uygulama rehberlerinin paylaşıldığı Türkçe topluluk."],
		];
	}

	public static function ekle(): int
	{
		$db = \XF::db();
		$n = 0;
		foreach (self::hepsi() AS [$ad, $adres, $dil, $tur, $on, $hedef, $nasil, $metin])
		{
			$n += $db->insert('xf_tb_bl_site', ['ad' => $ad, 'adres' => $adres, 'dil' => $dil, 'tur' => $tur, 'oncelik' => $on, 'hedef' => $hedef, 'nasil' => $nasil, 'metin' => $metin], false, false, 'IGNORE');
		}
		return $n;
	}
}
