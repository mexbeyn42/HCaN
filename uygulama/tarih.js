// Tarihte bugün: "AA-GG|yıl|olay". Yalnızca iyi bilinen tarihler; sayfadan Vikipedi'deki gün sayfasına da gidilir.
const TARIH = { dunya: `
01-01|1863|ABD'de Başkan Lincoln'ün Özgürlük Bildirisi yürürlüğe girdi.
01-04|1643|Bilim insanı Isaac Newton doğdu.
01-09|2007|İlk iPhone tanıtıldı.
01-15|2001|İnternet ansiklopedisi Vikipedi yayına başladı.
01-27|1756|Besteci Mozart doğdu.
01-28|1986|Challenger uzay mekiği kazası oldu.
02-04|2004|Facebook kuruldu.
02-11|1847|Mucit Thomas Edison doğdu.
02-12|1809|Charles Darwin ve Abraham Lincoln doğdu.
02-15|1564|Bilim insanı Galileo Galilei doğdu.
02-18|1930|Plüton keşfedildi.
02-20|1962|John Glenn, Dünya'nın çevresinde dönen ilk Amerikalı oldu.
03-03|1847|Telefonun mucidi Alexander Graham Bell doğdu.
03-08|1975|Birleşmiş Milletler 8 Mart'ı Dünya Kadınlar Günü olarak kutlamaya başladı.
03-10|1876|Telefonla ilk anlaşılır konuşma yapıldı.
03-12|1989|Tim Berners-Lee, World Wide Web için ilk öneriyi sundu.
03-13|1781|William Herschel Uranüs gezegenini keşfetti.
03-14|1879|Albert Einstein doğdu.
03-18|1965|Aleksey Leonov ilk uzay yürüyüşünü yaptı.
03-31|1889|Eyfel Kulesi açıldı.
04-07|1948|Dünya Sağlık Örgütü kuruldu.
04-12|1961|Yuri Gagarin uzaya çıkan ilk insan oldu.
04-15|1452|Leonardo da Vinci doğdu.
04-22|1970|İlk Dünya Günü kutlandı.
04-23|1564|William Shakespeare'in doğum günü olarak kutlanır.
04-24|1990|Hubble Uzay Teleskobu uzaya gönderildi.
04-25|1953|DNA'nın çift sarmal yapısını anlatan makale yayımlandı.
05-05|1961|Alan Shepard uzaya çıkan ilk Amerikalı oldu.
05-12|1820|Hemşireliğin öncüsü Florence Nightingale doğdu.
05-14|1796|Edward Jenner ilk çiçek aşısını uyguladı.
05-20|1927|Charles Lindbergh Atlantik'i tek başına uçakla geçmek için havalandı.
05-29|1953|Edmund Hillary ve Tenzing Norgay Everest'in zirvesine ulaştı.
06-05|1972|Stockholm'de BM Çevre Konferansı açıldı; 5 Haziran Dünya Çevre Günü oldu.
06-16|1963|Valentina Tereşkova uzaya çıkan ilk kadın oldu.
06-26|1945|Birleşmiş Milletler Antlaşması imzalandı.
07-05|1996|Koyun Dolly doğdu; yetişkin hücreden kopyalanan ilk memeliydi.
07-14|1789|Fransız Devrimi'nde Bastille baskını yapıldı.
07-16|1969|Apollo 11 Ay'a doğru yola çıktı.
07-20|1969|İnsan ilk kez Ay'a ayak bastı (Neil Armstrong).
07-29|1958|NASA'yı kuran yasa imzalandı.
08-03|1492|Kristof Kolomb ilk yolculuğuna çıktı.
08-12|1981|IBM ilk kişisel bilgisayarını tanıttı.
08-28|1963|Martin Luther King "Bir hayalim var" konuşmasını yaptı.
09-02|1945|İkinci Dünya Savaşı resmen sona erdi.
09-04|1998|Google şirketi kuruldu.
09-08|1967|Uluslararası Okuma Yazma Günü ilk kez kutlandı.
09-28|1928|Alexander Fleming penisilini keşfetti.
10-04|1957|İlk yapay uydu Sputnik 1 uzaya gönderildi.
10-24|1945|Birleşmiş Milletler resmen kuruldu.
10-29|1969|İnternetin atası ARPANET üzerinden ilk mesaj gönderildi.
11-03|1957|Laika adlı köpek uzaya gönderildi.
11-07|1867|Bilim insanı Marie Curie doğdu.
11-08|1895|Wilhelm Röntgen X ışınlarını keşfetti.
11-09|1989|Berlin Duvarı açıldı.
11-20|1989|BM Çocuk Haklarına Dair Sözleşme kabul edildi.
12-01|1959|Antarktika Antlaşması imzalandı.
12-10|1948|İnsan Hakları Evrensel Beyannamesi kabul edildi.
12-14|1911|Roald Amundsen ve ekibi Güney Kutbu'na ulaştı.
12-17|1903|Wright kardeşler ilk motorlu uçuşu yaptı.
12-21|1968|Apollo 8, insanlı ilk Ay yolculuğuna çıktı.
12-27|1822|Bilim insanı Louis Pasteur doğdu.
12-28|1895|Lumière kardeşler Paris'te ilk ücretli film gösterisini yaptı.
`, turkiye: `
01-01|1926|Miladi takvim kullanılmaya başlandı.
01-10|1921|Birinci İnönü Savaşı kazanıldı.
01-20|1921|İlk anayasa (Teşkilât-ı Esasiye Kanunu) kabul edildi.
02-05|1937|Laiklik ilkesi anayasaya girdi.
02-12|1920|Maraş düşman işgalinden kurtuldu.
02-16|1925|Türk Tayyare (Hava) Cemiyeti kuruldu.
02-17|1926|Türk Medeni Kanunu kabul edildi.
03-03|1924|Öğretim Birliği (Tevhid-i Tedrisat) Kanunu kabul edildi.
03-12|1921|İstiklâl Marşı kabul edildi.
03-18|1915|Çanakkale Deniz Zaferi kazanıldı.
04-01|1921|İkinci İnönü Savaşı kazanıldı.
04-03|1930|Kadınlara belediye seçimlerinde oy kullanma hakkı tanındı.
04-06|1920|Anadolu Ajansı kuruldu.
04-11|1920|Urfa düşman işgalinden kurtuldu.
04-20|1924|1924 Anayasası kabul edildi.
04-23|1920|Türkiye Büyük Millet Meclisi açıldı.
05-19|1919|Mustafa Kemal Samsun'a çıktı.
05-27|1935|Hafta tatilini pazara alan yasa kabul edildi.
05-29|1453|İstanbul fethedildi.
06-21|1934|Soyadı Kanunu kabul edildi.
06-22|1919|Amasya Genelgesi yayımlandı.
07-01|1926|Kabotaj Kanunu yürürlüğe girdi; 1 Temmuz Denizcilik Bayramı olarak kutlanır.
07-12|1932|Türk Dil Kurumu'nun temeli olan Türk Dili Tetkik Cemiyeti kuruldu.
07-23|1919|Erzurum Kongresi toplandı.
07-24|1923|Lozan Barış Antlaşması imzalandı.
08-23|1921|Sakarya Meydan Muharebesi başladı.
08-26|1071|Malazgirt Zaferi ile Anadolu'nun kapıları Türklere açıldı.
08-30|1922|Başkomutan Meydan Muharebesi (Büyük Zafer) kazanıldı.
09-04|1919|Sivas Kongresi toplandı.
09-09|1922|İzmir düşman işgalinden kurtuldu.
09-13|1921|Sakarya Meydan Muharebesi zaferle sonuçlandı.
09-26|1932|Birinci Türk Dil Kurultayı toplandı; 26 Eylül Dil Bayramı'dır.
10-06|1923|Türk ordusu İstanbul'a girdi; İstanbul'un kurtuluş günü.
10-11|1922|Mudanya Ateşkes Antlaşması imzalandı.
10-13|1923|Ankara başkent oldu.
10-29|1923|Cumhuriyet ilan edildi.
10-30|1973|İstanbul'da Boğaziçi Köprüsü açıldı.
11-01|1922|Saltanat kaldırıldı.
11-01|1928|Yeni Türk harfleri kanunu kabul edildi.
11-03|1839|Tanzimat Fermanı okundu.
11-10|1938|Atatürk hayatını kaybetti.
11-24|1928|Atatürk'e Millet Mektepleri'nin Başöğretmeni unvanı verildi; 24 Kasım Öğretmenler Günü'dür.
11-25|1925|Şapka Kanunu kabul edildi.
12-05|1934|Türk kadınına milletvekili seçme ve seçilme hakkı tanındı.
12-25|1921|Gaziantep düşman işgalinden kurtuldu.
12-26|1925|Uluslararası saat ve takvim kanunları kabul edildi.
12-27|1919|Mustafa Kemal ve Temsil Heyeti Ankara'ya geldi.
` };
