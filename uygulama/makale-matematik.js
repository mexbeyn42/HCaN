// matematik: konu yazıları. Biçim: ## konu kimliği, sonra düz satır paragraf, "- " liste, **kalın**.
makale("matematik", `
## mat-okuma
**Doğal sayılar** 0'dan başlar ve birer birer artarak sonsuza kadar gider. Sayıları on tane rakamla yazarız: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9. Bir rakamın değeri, sayının içinde durduğu basamağa göre değişir.
Altı basamaklı bir sayıda sağdan sola doğru basamaklar:
- birler, onlar, yüzler (birler bölüğü)
- binler, on binler, yüz binler (binler bölüğü)
Sayıyı okurken önce binler bölüğü okunup "bin" denir, sonra birler bölüğü okunur. 245.318 sayısı "iki yüz kırk beş bin üç yüz on sekiz" diye okunur. Bölüklerin arasına nokta koymak okumayı kolaylaştırır.
**Basamak değeri**, rakamın bulunduğu basamakla kazandığı değerdir. 245.318 sayısında 4'ün basamak değeri 40.000, **sayı değeri** ise 4'tür.
Yazarken dikkat edilecekler:
- Söylenmeyen basamağa sıfır konur: üç bin kırk beş = 3.045.
- En büyük altı basamaklı sayı 999.999, en küçüğü 100.000'dir.
- Rakamları farklı en küçük dört basamaklı sayı 1.023'tür; çünkü sayı 0 ile başlamaz.
## mat-siralama
**Sayıları sıralamak**, hangisinin büyük, hangisinin küçük olduğunu bulmaktır. "Büyüktür" için >, "küçüktür" için < işareti kullanılır. İşaretin açık ağzı her zaman büyük sayıya bakar.
Karşılaştırma adımları:
- Basamak sayısı çok olan sayı daha büyüktür: 10.245 > 9.876.
- Basamak sayısı eşitse en soldaki rakamdan başla: 45.120 > 38.990.
- İlk rakamlar da aynıysa sağa doğru ilerle: 45.720 > 45.270.
**Yuvarlama**, sayıyı kendisine en yakın onluğa ya da yüzlüğe çevirmektir. Onluğa yuvarlarken birler basamağına, yüzlüğe yuvarlarken onlar basamağına bakılır. Bu rakam 5 ve 5'ten büyükse yukarı, 5'ten küçükse aşağı yuvarlanır.
- 743 en yakın onluğa 740 olarak yuvarlanır.
- 768 en yakın yüzlüğe 800 olarak yuvarlanır.
**Örüntü**, belli bir kurala göre ilerleyen sayı dizisidir. 12, 17, 22, 27 dizisinde kural 5 eklemektir. Kuralı bulmak için yan yana iki sayının farkına bakılır.
Sıralama günlük hayatta da kullanılır: yarış sonuçları, sayfa numaraları ve kapı numaraları hep sıralıdır.
## mat-toplama
**Toplama**, iki ya da daha çok sayıyı bir araya getirme işlemidir. Toplanan sayılara **toplanan**, sonuca **toplam** denir. 25 + 13 = 38 işleminde 25 ve 13 toplanan, 38 toplamdır.
Alt alta toplama adımları:
- Sayıları basamakları aynı hizaya gelecek biçimde yaz.
- Birler basamağından başla ve sola doğru ilerle.
- Bir basamağın toplamı 10 ya da daha büyükse onluğu soldaki basamağa ekle. Buna eldeli toplama denir.
Örnek olarak 3.478 + 1.256 işlemini yapalım. Birler: 8 + 6 = 14, 4 yazılır, elde 1 kalır. Onlar: 7 + 5 = 12, elde ile 13 olur, 3 yazılır, elde 1. Yüzler: 4 + 2 = 6, elde ile 7. Binler: 3 + 1 = 4. Sonuç 4.734 olur.
Zihinden toplarken sayıları kolaylaştırabilirsin. 98 + 47 için 98'e 2 ekle, 47'den 2 çıkar: 100 + 45 = 145.
Toplamada sayıların yeri değişse de sonuç değişmez. Sonucu denetlemek için yukarıdan aşağıya topladığını bir de aşağıdan yukarıya topla.
## mat-cikarma
**Çıkarma**, bir sayıdan başka bir sayıyı eksiltme işlemidir. Büyük sayıya **eksilen**, çıkarılan sayıya **çıkan**, sonuca **fark** (kalan) denir. 80 - 35 = 45 işleminde 80 eksilen, 35 çıkan, 45 farktır.
Alt alta çıkarma adımları:
- Eksileni üste, çıkanı alta yaz, basamakları hizala.
- Birler basamağından başla.
- Üstteki rakam küçükse soldaki basamaktan bir onluk al. Buna onluk bozma denir.
Örnek: 5.032 - 1.748. Birlerde 2'den 8 çıkmaz, bir onluk bozulur: 12 - 8 = 4. Onlarda 2'den 4 çıkmaz; yüzler 0 olduğu için binlerden alınır: 12 - 4 = 8. Yüzlerde 9 - 7 = 2, binlerde 4 - 1 = 3. Sonuç 3.284 olur.
**Sağlama** yapmak için fark ile çıkanı topla: 3.284 + 1.748 = 5.032. Eksileni bulduysan işlem doğrudur.
Problemlerde "kaç kaldı, farkı kaç, ne kadar fazla, kaç eksik" gibi sorular çoğunlukla çıkarmayı gösterir. İki sayı arasındaki mesafeyi bulmak da bir çıkarmadır.
## mat-carpma
**Çarpma**, eşit grupları tek tek toplamak yerine kısaca hesaplama yoludur. 6 + 6 + 6 + 6 yerine 4 × 6 = 24 yazarız. Çarpılan sayılara **çarpan**, sonuca **çarpım** denir.
İki basamaklı bir sayıyla çarpma:
- Önce alttaki sayının birler basamağıyla çarp.
- Sonra onlar basamağıyla çarp ve sonucu bir basamak sola yaz.
- İki sonucu topla.
Örnek: 34 × 26. Önce 34 × 6 = 204, sonra 34 × 20 = 680 bulunur. 204 + 680 = 884 eder.
Kısa yollar:
- 10 ile çarparken sayının sağına bir, 100 ile çarparken iki, 1.000 ile çarparken üç sıfır konur.
- 5 ile çarparken 10 ile çarpıp yarısını al: 48 × 5 için 480'in yarısı 240'tır.
- 9 ile çarparken 10 ile çarpıp sayının kendisini çıkar: 23 × 9 = 230 - 23 = 207.
Bir sayı 1 ile çarpılınca değişmez, 0 ile çarpılınca sonuç 0 olur. Çarpım tablosunu ezbere bilmek bölmeyi ve kesirleri de kolaylaştırır.
## mat-bolme
**Bölme**, bir çokluğu eşit parçalara ayırma işlemidir. 24 cevizi 4 kişiye eşit paylaştırırsak herkese 6 ceviz düşer: 24 ÷ 4 = 6. Burada 24 **bölünen**, 4 **bölen**, 6 **bölüm**dür. Artan olursa ona **kalan** denir.
Bölme adımları:
- Bölünenin en solundaki rakamdan başla.
- İçinde bölen kaç kez var, bul ve bölüme yaz.
- Çarp, çıkar, sıradaki rakamı aşağı indir.
- Rakamlar bitene kadar sürdür.
Örnek: 96 ÷ 4. 9'un içinde 4, iki kez vardır: 2 × 4 = 8 ve 1 artar. 6 indirilince 16 olur. 16'nın içinde 4, dört kez vardır. Bölüm 24, kalan 0'dır.
Bölmenin sağlaması bölen ile bölümü çarpıp kalanı ekleyerek yapılır: 4 × 24 = 96.
Unutma:
- Kalan her zaman bölenden küçüktür.
- Sıfıra bölme yapılamaz.
- 10'a bölerken sondaki bir sıfır, 100'e bölerken iki sıfır silinir: 3.500 ÷ 100 = 35.
## mat-problem
**Problem çözme**, verilen bilgileri kullanarak istenen sonuca adım adım ulaşmaktır. Problemin güçlüğü çoğu zaman işlemde değil, soruyu anlamadadır.
Dört adımda problem çözme:
- **Anla:** Verilenleri ve isteneni ayrı ayrı yaz.
- **Planla:** Hangi işlemlerin gerektiğini düşün, gerekirse şekil çiz.
- **Uygula:** İşlemleri sırayla yap.
- **Kontrol et:** Sonuç mantıklı mı, soruya cevap veriyor mu, bak.
Örnek: "Bir kasada 24 elma var. 5 kasa elmanın 38'i satıldı. Kaç elma kaldı?" Önce toplam elma bulunur: 5 × 24 = 120. Sonra satılanlar çıkarılır: 120 - 38 = 82. Cevap 82 elmadır.
İpucu veren sözler:
- "toplam, hepsi, birlikte" çoğunlukla toplama
- "kaldı, farkı, daha az" çoğunlukla çıkarma
- "her birinde, katı, tanesi" çoğunlukla çarpma
- "eşit paylaştırma, kaçar" çoğunlukla bölme
Bu ipuçları yol gösterir ama tek başına yetmez. "Ali'nin 12 bilyesi var, bu Can'ınkinden 5 fazla." cümlesinde fazla sözü geçer ama Can'ın bilyesi çıkarma ile bulunur: 12 - 5 = 7.
## mat-kesir
**Kesir**, bir bütünün eş parçalarından kaçının alındığını gösterir. Bir pizzayı 8 eş dilime ayırıp 3 dilim yersek 3/8'ini yemiş oluruz. Alttaki sayı **payda**, üstteki sayı **pay**, aradaki çizgi **kesir çizgisi**dir.
Kesir türleri:
- **Birim kesir:** Payı 1'dir: 1/2, 1/7.
- **Basit kesir:** Payı paydasından küçüktür: 3/5, 7/9.
- **Bileşik kesir:** Payı paydasına eşit ya da ondan büyüktür: 5/5, 9/4.
- **Tam sayılı kesir:** Bir tam sayı ile basit kesirden oluşur: 2 tam 1/4.
Karşılaştırma kuralları:
- Paydalar eşitse payı büyük olan daha büyüktür: 5/8 > 3/8.
- Birim kesirlerde paydası küçük olan daha büyüktür: 1/3 > 1/6.
Bileşik kesri tam sayılı kesre çevirmek için pay paydaya bölünür. 9/4 kesrinde 9'un içinde 4, iki kez vardır ve 1 artar: 2 tam 1/4.
Basit kesirler 1'den küçüktür, bileşik kesirler 1'e eşit ya da 1'den büyüktür. Bunu sayı doğrusunda gösterebilirsin.
## mat-kesir-islem
**Kesirlerle toplama ve çıkarma** yaparken önce paydalara bakılır. Paydalar eşitse yalnız paylar toplanır ya da çıkarılır, payda aynen yazılır. Payda parçanın büyüklüğünü anlatır; parçalar aynı büyüklükte olduğu için değişmez.
Örnekler:
- 2/7 + 3/7 = 5/7
- 6/9 - 2/9 = 4/9
- 1 - 3/8 işleminde 1 bütün 8/8 olarak yazılır: 8/8 - 3/8 = 5/8
**Bir çokluğun kesrini bulmak** için sayı paydaya bölünür, çıkan sonuç payla çarpılır. 40 sayfalık kitabın 3/5'i okunduysa 40 ÷ 5 = 8 ve 8 × 3 = 24 sayfa okunmuştur.
Problem örneği: Bir sürahi suyun 2/6'sını Ela, 3/6'sını Can içti. İkisi 2/6 + 3/6 = 5/6'sını içmiştir. Sürahide 1/6'sı kalır.
En sık yapılan yanlış, paydaları da toplamaktır. 1/4 + 2/4 işleminin sonucu 3/8 değil, 3/4'tür. Bir çeyreğe iki çeyrek daha eklenince üç çeyrek olur.
## mat-zaman
**Zaman**, olayların ne kadar sürdüğünü gösterir. Kısa süreler saniye ve dakikayla, uzun süreler gün, ay ve yılla ölçülür.
Zaman ölçüleri arasındaki ilişki:
- 1 dakika = 60 saniye
- 1 saat = 60 dakika
- 1 gün = 24 saat
- 1 hafta = 7 gün
- 1 yıl = 12 ay = 365 gün 6 saat, yaklaşık 52 hafta
Büyük birimden küçüğe çevirirken çarpılır: 4 saat = 4 × 60 = 240 dakika. Küçükten büyüğe çevirirken bölünür: 180 saniye = 180 ÷ 60 = 3 dakika.
İki saat arasındaki süreyi bulmanın kolay yolu, önce tam saate tamamlamaktır. 10.40 ile 12.15 arasını bulalım. 11.00'e 20 dakika, 12.00'ye 1 saat, 12.15'e 15 dakika vardır. Toplam 1 saat 35 dakika eder.
Artık günler dört yılda bir birleşir ve şubat 29 gün çeker. Bu yıllara **artık yıl** denir ve 366 gün sürer. 2024 ve 2028 artık yıldır.
Dijital saatte öğleden sonrası 13, 14, 15 diye sürer. Saat 15.30, öğleden sonra üç buçuk demektir.
## mat-uzunluk
**Uzunluk ölçme**, bir varlığın boyunu, enini ya da iki yer arasındaki mesafeyi bulmaktır. Temel uzunluk birimi **metre**dir ve "m" ile gösterilir.
Uzunluk birimleri:
- 1 kilometre (km) = 1.000 metre
- 1 metre (m) = 100 santimetre
- 1 santimetre (cm) = 10 milimetre
- 1 metre = 1.000 milimetre
Uygun birimi seçmek önemlidir:
- Kâğıdın ya da madenî paranın kalınlığı milimetreyle
- Kalemin, defterin boyu santimetreyle
- Odanın boyu, binanın yüksekliği metreyle
- Şehirler arası yol kilometreyle ölçülür.
Birimler farklıysa toplamadan önce aynı birime çevirmek gerekir. 2 m 35 cm = 235 cm eder. 235 cm + 80 cm = 315 cm, yani 3 m 15 cm olur.
Cetvelle ölçerken ucu değil, sıfır çizgisini varlığın başına koy ve gözünle tam üstten bak.
Ölçmeden önce tahmin etmek iyi bir alışkanlıktır. Karışın ve adımın kaç santimetre olduğunu bilirsen cetvelsiz de iyi tahminler yaparsın.
## mat-cevre
**Çevre uzunluğu**, kapalı bir şeklin bütün kenarlarının uzunlukları toplamıdır. Bir bahçenin etrafına tel çekmek ya da resmin kenarına çerçeve yapmak için çevreyi bilmek gerekir.
Şekillere göre çevre:
- **Kare:** Dört kenarı eşittir, bir kenar 4 ile çarpılır.
- **Dikdörtgen:** Kısa ve uzun kenar toplanıp 2 ile çarpılır.
- **Üçgen:** Üç kenar toplanır.
- **Eşkenar üçgen:** Bir kenar 3 ile çarpılır.
Örnek: Uzun kenarı 15 m, kısa kenarı 9 m olan bahçenin çevresi 2 × 24 = 48 metredir. Çünkü 15 + 9 = 24 eder. Bahçe üç sıra telle çevrilecekse 3 × 48 = 144 metre tel gerekir.
Çevreden kenar da bulunabilir. Çevresi 36 cm olan karenin bir kenarı 36 ÷ 4 = 9 cm'dir.
Çevresi eşit olan şekillerin alanı farklı olabilir. Kenarı 5 olan kare ile kenarları 8 ve 2 olan dikdörtgenin çevresi 20'dir. Ama karenin alanı 25, dikdörtgenin alanı 16 birimkaredir.
## mat-alan
**Alan**, bir şeklin kapladığı yüzeyin büyüklüğüdür. Yere halı sererken ya da duvarı boyarken alan hesaplanır. Alan, eş karelerle ölçülür ve bir kareye **birimkare** denir.
Alan bulmanın yolları:
- Şekli kaplayan eş kareleri tek tek saymak
- Bir satırdaki kare sayısını satır sayısıyla çarpmak
Bu ikinci yol bize kuralı verir:
- Dikdörtgenin alanı = uzun kenar × kısa kenar
- Karenin alanı = kenar × kenar
Örnek: Uzun kenarı 7, kısa kenarı 4 birim olan dikdörtgenin alanı 7 × 4 = 28 birimkaredir. Çevresi ise 2 × 11 = 22 birimdir.
Çevre ile alan karıştırılmamalıdır. Çevre kenar boyunca yürünen yol, alan ise içini kaplayan yüzeydir. Bahçenin etrafına çit yaparken çevreye, içine çim ekerken alana bakılır.
Yarım kareler de sayılır: İki yarım kare bir tam birimkare eder. Yaprağın kareli kâğıda çizilmiş şeklinin alanı bu yolla tahmin edilir.
## mat-tartma
**Tartma**, bir varlığın kütlesini ölçmektir. Kütle **terazi** ile ölçülür. Günlük hayatta en çok kilogram ve gram kullanılır.
Kütle birimleri:
- 1 ton (t) = 1.000 kilogram
- 1 kilogram (kg) = 1.000 gram
- yarım kilogram = 500 gram
- çeyrek kilogram = 250 gram
Uygun birim örnekleri:
- Yüzük, ilaç, baharat gramla
- Meyve, insan, çuval kilogramla
- Kamyon yükü, kömür, fil tonla ölçülür.
Paketli ürünlerde üç kavram görülür. **Net kütle** ürünün kendisi, **dara** kabın kütlesi, **brüt kütle** ikisinin toplamıdır. Kavanozuyla 950 g gelen balın kavanozu 250 g ise net bal 950 - 250 = 700 gramdır.
Örnek problem: 3 kg 400 g elma ile 1 kg 800 g armut alındı. 3.400 + 1.800 = 5.200 gram, yani 5 kg 200 g eder.
Büyük görünen her şey ağır değildir. Kocaman bir balon, küçük bir taştan çok daha hafiftir.
## mat-sivi
**Sıvı ölçme**, su, süt, yağ gibi sıvıların miktarını bulmaktır. Temel birim **litre**dir ve "L" ile gösterilir. Daha az miktarlar **mililitre** (mL) ile ölçülür.
Birimler arasındaki ilişki:
- 1 litre = 1.000 mililitre
- yarım litre = 500 mililitre
- çeyrek litre = 250 mililitre
Günlük hayattan yaklaşık miktarlar:
- çay kaşığı 5 mL
- su bardağı 200 mL
- küçük su şişesi 500 mL
- büyük damacana 19 L
Çevirme örneği: 2 L 300 mL = 2.300 mL. 4.500 mL ise 4 L 500 mL eder.
Örnek problem: 5 litrelik bidondaki su, 500 mL'lik şişelere dolduruluyor. 5 L = 5.000 mL ve 5.000 ÷ 500 = 10 şişe gerekir.
Sıvılar bulundukları kabın biçimini alır. Aynı miktar su uzun ince bardakta daha çokmuş gibi görünebilir. Bu yüzden gözle değil, ölçekli kapla karar verilir.
## mat-sekil
**Geometrik şekiller** düz yüzeyde çizilir: üçgen, kare, dikdörtgen, daire gibi. **Geometrik cisimler** ise yer kaplar ve elle tutulabilir: küp, küre, silindir gibi.
Üçgenler kenarlarına göre üç çeşittir:
- **Eşkenar üçgen:** Üç kenarı eşittir.
- **İkizkenar üçgen:** İki kenarı eşittir.
- **Çeşitkenar üçgen:** Kenarlarının hepsi farklıdır.
Kare ve dikdörtgenin özellikleri:
- İkisinin de 4 kenarı, 4 köşesi ve 4 dik açısı vardır.
- Karede dört kenar da eşittir.
- Dikdörtgende karşılıklı kenarlar eşittir.
Çok kullanılan cisimler:
- **Küp:** 6 eş kare yüzü, 8 köşesi, 12 ayrıtı vardır. Zar buna örnektir.
- **Silindir:** Alt ve üst yüzü dairedir. Konserve kutusu gibi.
- **Koni:** Tabanı daire, tepesi sivridir. Külah gibi.
- **Küre:** Köşesi ve ayrıtı yoktur. Top gibi.
Karton bir kutuyu ayrıtlarından kesip düz bir biçimde açarsan cismin **açınımını** görürsün. Küpün açınımı 6 kareden oluşur.
## mat-aci
**Açı**, başlangıç noktaları aynı olan iki ışının oluşturduğu açıklıktır. Işınlara açının **kolları**, birleştikleri noktaya **köşesi** denir. Açının büyüklüğü kolların uzunluğuna değil, aralarındaki açıklığa bağlıdır.
Açı çeşitleri:
- **Dar açı:** 90 dereceden küçüktür.
- **Dik açı:** Tam 90 derecedir.
- **Geniş açı:** 90 dereceden büyük, 180 dereceden küçüktür.
- **Doğru açı:** Tam 180 derecedir.
Açı **iletki** (açıölçer) ile ölçülür. İletkinin orta noktası köşeye, sıfır çizgisi kollardan birine konur. Öteki kolun gösterdiği sayı açının ölçüsüdür.
**Düzlem**, her yönde sınırsız uzayan düz yüzeydir. Durgun su yüzeyi, masa üstü ve yazı tahtası düzlemin bir parçasını düşündürür.
Doğrular da birbirine göre adlandırılır. Tren rayları gibi hiç kesişmeyenler **paralel**, artı işareti gibi 90 derecelik açıyla kesişenler **dik** doğrulardır.
Bir kâğıdı iki kez katlayarak dik açı elde edebilir, çevrendeki köşelerin dik olup olmadığını onunla sınayabilirsin.
## mat-simetri
**Simetri**, bir şeklin bir doğru boyunca katlandığında iki yarısının üst üste tam gelmesidir. Bu doğruya **simetri doğrusu** denir. Doğadaki kelebek, yaprak ve kar tanesi simetriye güzel örneklerdir.
Şekillerin simetri doğrusu sayısı:
- kare: 4
- dikdörtgen: 2
- eşkenar üçgen: 3
- ikizkenar üçgen: 1
- daire: sonsuz
Dikdörtgenin köşegeni simetri doğrusu değildir. Bir A4 kâğıdını köşeden köşeye katlarsan parçaların üst üste gelmediğini görürsün.
Harflerde de simetri vardır. A, M, T, U dikey; B, C, D, E yatay; H, I, O, X ise hem dikey hem yatay katlanabilir. F, G, J, L gibi harflerin simetri doğrusu yoktur.
Eksik bir şekli tamamlarken her noktanın simetri doğrusuna uzaklığını say. Karşı tarafta aynı uzaklığa bir nokta koy, sonra noktaları birleştir.
Ayna da simetri oluşturur. Aynadaki görüntünde sağ elin sol el gibi görünür.
## mat-veri
**Veri**, bir soruya cevap bulmak için toplanan bilgidir. "Sınıfımızda en çok hangi meyve seviliyor?" sorusunun cevabı, herkese sorularak toplanan verilerle bulunur.
Veriyle çalışma adımları:
- Araştırma sorusunu belirle.
- Verileri topla ve çetele tut.
- Sıklık tablosu hazırla.
- Sütun grafiği çiz.
- Grafiği yorumla ve sonucu söyle.
**Sütun grafiğinde** her seçenek bir sütunla gösterilir. Sütun ne kadar uzunsa sayı o kadar büyüktür. Grafiğin bir başlığı, yatay ve dikey eksen adları olmalıdır.
Örnek: Kedi 9, köpek 12, balık 4, kuş 7 kişi tarafından seçilmiş olsun. En çok sevilen köpektir. Kedi ile balık arasındaki fark 9 - 4 = 5'tir. Toplam 9 + 12 + 4 + 7 = 32 kişiye sorulmuştur.
**Ağaç şeması**, varlıkları özelliklerine göre gruplamaya yarar. Örneğin hayvanlar önce uçan ve uçmayan, sonra memeli olan ve olmayan diye ayrılabilir.
Dikey eksendeki sayıların kaçar kaçar arttığına dikkat et. Bir çizgi 1 değil, 5 ya da 10 kişiyi gösterebilir.
## mt-at-adim
**Problem çözme adımları** her tür problemde işe yarar. Aceleyle işleme başlamak yerine birkaç saniye düşünmek yanlışların çoğunu önler.
Çözerken kullanabileceğin yollar:
- Şekil ya da şerit model çizmek
- Verileri tabloya yazmak
- Sondan başa doğru gitmek
- Tahmin edip denemek
- Daha küçük sayılarla aynı problemi çözmek
Şerit model örneği: Ela'nın kitabı Can'ınkinin 3 katıdır ve ikisinin toplam 24 kitabı vardır. Can için 1, Ela için 3 kutu çiz. Toplam 4 kutu 24 ederse bir kutu 24 ÷ 4 = 6'dır. Can'ın 6, Ela'nın 18 kitabı vardır.
Sondan başa örneği: Bir sayının 2 katının 5 fazlası 21 ise önce 21 - 5 = 16, sonra 16 ÷ 2 = 8 bulunur.
Cevabı yazarken birimini de eklemeyi unutma: 8 kitap, 8 lira ve 8 metre aynı şey değildir.
## mt-at-oruntu
**Sayı örüntüsü**, sayıların bir kurala göre art arda dizilmesidir. Kural bulunduğunda dizinin devamı da eksik sayısı da kolayca yazılır.
Örüntü çeşitleri:
- Sabit artan: 7, 13, 19, 25 (her adımda 6 artar)
- Sabit azalan: 90, 82, 74, 66 (her adımda 8 azalır)
- Katlanan: 3, 6, 12, 24 (her adımda 2 ile çarpılır)
- Artışı büyüyen: 1, 2, 4, 7, 11 (önce 1, sonra 2, 3, 4 eklenir)
Kuralı bulmak için yan yana sayıların farkına bak. Farklar eşitse toplama ya da çıkarma örüntüsüdür. Eşit değilse çarpma ihtimalini dene.
Uzak bir terimi tek tek yazmadan bulabilirsin. 5, 8, 11, 14 dizisinde ilk sayı 5, artış 3'tür. 10. terim için ilk sayıya 9 kez 3 eklenir: 5 + 27 = 32.
Örüntüler takvimde, merdivende ve halı desenlerinde de karşımıza çıkar. Takvimde aynı günün tarihleri 7'şer artar: 3, 10, 17, 24, 31.
## mt-gh-para
**Para**, mal ve hizmet alırken kullandığımız ödeme aracıdır. Ülkemizin parası **Türk lirası**dır, simgesi ₺ ve kısaltması TL'dir. 1 lira 100 kuruş eder.
Kullandığımız paralar:
- Madenî paralar: 5, 10, 25, 50 kuruş, 1 ve 5 lira
- Kâğıt paralar: 5, 10, 20, 50, 100 ve 200 lira
Kâğıt paralarımızın bir yüzünde Atatürk, öteki yüzünde bilim ve sanat insanlarımız bulunur. 10 lirada matematikçi Cahit Arf, 50 lirada yazar Fatma Aliye Hanım, 200 lirada şair Yunus Emre vardır.
Alışverişte yapılan işlemler:
- Tutarı bulmak için fiyatlar toplanır.
- Aynı üründen çok alınıyorsa çarpılır.
- Para üstü için verilen paradan tutar çıkarılır.
Örnek: 35 liralık 2 defter ve 15 liralık bir kalem 70 + 15 = 85 lira tutar. 100 lira verince 100 - 85 = 15 lira para üstü alınır.
Lira ve kuruş virgülle ayrılır. 12,50 TL, 12 lira 50 kuruş demektir.
## mt-gh-takvim
**Takvim**, zamanı günlere, haftalara, aylara ve yıllara bölen düzendir. Bizim kullandığımız miladi takvim, Dünya'nın Güneş çevresindeki dolanımına göre hazırlanmıştır.
Ayların gün sayıları:
- 31 gün: ocak, mart, mayıs, temmuz, ağustos, ekim, aralık
- 30 gün: nisan, haziran, eylül, kasım
- 28 ya da 29 gün: şubat
Gün sayısını yumruğunla bulabilirsin. Parmak kemiklerinin çıkıntılarını ve aralarını sırayla say: Çıkıntıya gelen ay 31, çukura gelen ay daha kısadır. Temmuz ve ağustos iki çıkıntıya denk gelir.
Tarih arasındaki süreyi bulma: 25 Nisan'dan 6 Mayıs'a kaç gün vardır? Nisan 30 gün olduğu için ay sonuna 5 gün, sonra 6 gün daha: 5 + 6 = 11 gün.
Belirli bir tarihten 7, 14, 21 gün sonrası haftanın aynı gününe rastlar. Bugün salıysa 14 gün sonra yine salıdır.
Üç ay bir mevsim, üç ay bir çeyrek yıl eder. Altı ay ise yarım yıldır.
## mt-zu-zihin
**Zihinden işlem**, kâğıt kalem kullanmadan akıldan hesap yapmaktır. Amacı hız yarışı değil, sayıları kolay parçalara ayırmayı öğrenmektir.
Toplama ve çıkarma yolları:
- Onluğa tamamla: 38 + 25 için 38 + 2 = 40, 40 + 23 = 63.
- Fazlasını ekleyip geri çıkar: 56 + 29 için 56 + 30 = 86, 86 - 1 = 85.
- Üstüne sayarak çıkar: 82 - 78 için 78'den 82'ye 4 adım vardır.
Çarpma ve bölme yolları:
- 4 ile çarpmak iki kez ikiye katlamaktır: 17 × 4 için 34, sonra 68.
- 5 ile çarpmak 10 ile çarpıp ikiye bölmektir: 26 × 5 = 130.
- 25 ile çarpmak 100 ile çarpıp 4'e bölmektir: 16 × 25 = 400.
- 11 ile çarpmak 10 katına sayıyı eklemektir: 24 × 11 = 240 + 24 = 264.
Her gün üç işlemi zihninden yapmaya çalış. Alışverişte para üstünü kasadan önce bulmak iyi bir alıştırmadır.
## mt-zu-mantik
**Mantık problemleri**, verilen ipuçlarını birleştirerek doğru sonuca ulaşmayı ister. Çoğunda uzun işlem yoktur, dikkatli düşünmek yeterlidir.
Çözerken yapılacaklar:
- Bütün ipuçlarını oku, hiçbirini atlama.
- Kesin olan bilgiyi önce yaz.
- İmkânsız seçenekleri ele.
- Bir tablo ya da çizim yap.
- Bulduğun sonucu bütün ipuçlarıyla sına.
Örnek: Ayşe, Burak ve Cem kedi, köpek ve kuş besliyor. Ayşe'nin hayvanı uçuyor. Burak'ınki havlamıyor. Ayşe'nin hayvanı kuştur. Burak'ın köpeği yoktur, kuş da Ayşe'nin olduğuna göre Burak'ın kedisi vardır. Cem'e köpek kalır.
**Sudoku** da mantık oyunudur. Her satırda, her sütunda ve her küçük kutuda bir sayı yalnız bir kez bulunur. Tahmin etmek yerine o kutuya hangi sayıların gelemeyeceğini düşün.
Akıl oyunları dikkati, sabrı ve plan yapmayı geliştirir. Satranç, mangala ve tangram da bu oyunlardandır.
## mt-ab-carpim
**Çarpım tablosu**, 1'den 10'a kadar olan sayıların birbiriyle çarpımlarını gösterir. Bu bölümde 60 soruyla tabloyu pekiştirebilirsin.
Tabloyu kolay öğrenmenin yolları:
- 2'ler çift sayılardır, 5'ler 0 ya da 5 ile biter.
- 9'larda sonucun rakamları toplamı 9'dur: 9 × 7 = 63 ve 6 + 3 = 9.
- 4'ler, 2'lerin iki katıdır; 8'ler, 4'lerin iki katıdır.
- 7 × 8 = 56 için "beş, altı, yedi, sekiz" sırasını hatırla.
Çarpanların yeri değişince sonuç değişmez. 3 × 8 = 24 işlemini biliyorsan 8 × 3 işlemini de biliyorsun. Bu özellik ezberlenecek işlemleri yarıya indirir.
Her gün bir sayının tablosunu çalış, ertesi gün karışık tekrar et.
## mt-ab-toplama
**Toplama ve çıkarma** birbirinin tersidir. Birini yapan, ötekiyle sonucunu denetleyebilir. Bu bölümde dört basamaklı sayılarla 60 alıştırma bulunur.
Yanlış yapmamak için:
- Basamakları alt alta tam hizala.
- Elde kalan sayıyı küçük yaz ve eklemeyi unutma.
- Onluk bozduysan soldaki basamağı bir azalt.
- İşleme başlamadan sonucu yaklaşık olarak tahmin et.
Örnek: 4.985 + 312 işleminde 5.000 + 300 = 5.300 tahmini yapılır. Gerçek sonuç 5.297'dir. İkisi birbirine yakın olduğu için sonuç akla uygundur.
Acele etme. Önce doğru yapmaya, sonra hızlanmaya çalış.
## mt-ab-bolme
**Bölme**, çarpma işleminin tersidir. 7 × 16 = 112 ise 112 ÷ 7 = 16 olur. Bu bölümdeki 50 alıştırmada bölüneni bölene kalansız bölersin.
Bölerken izlenecek yol:
- Soldaki ilk rakam bölenden küçükse iki rakam birlikte alınır.
- Her adımda bul, çarp, çıkar, indir.
- İndirdiğin sayı bölenden küçükse bölüme 0 yaz.
Sıfır yazmayı unutmak en sık yapılan yanlıştır. 618 ÷ 6 işleminde 6'nın içinde 6 bir kez vardır. 1 indirilince 6, bire sığmaz ve bölüme 0 yazılır. 8 indirilince 18 olur, 6 üç kez sığar. Bölüm 103'tür.
Sonucu bölenle çarparak denetle: 6 × 103 = 618.
## mt-ab-cevre
**Çevre** ve **alan** aynı şeklin iki farklı ölçüsüdür. Çevre kenarların toplamı, alan içini kaplayan yüzeydir. Bu bölümde 50 soruyla ikisini ayırmayı öğrenirsin.
Dikdörtgen için kurallar:
- Çevre = 2 × (uzun kenar + kısa kenar)
- Alan = uzun kenar × kısa kenar
Örnek: Kenarları 9 cm ve 6 cm olan dikdörtgenin çevresi 2 × (9 + 6) = 30 cm, alanı 9 × 6 = 54 birimkaredir.
Soruyu okurken önce neyin istendiğine bak. "Etrafına, çevresine, kenarına" sözleri çevreyi; "içine, üstüne, kaplamak, döşemek" sözleri alanı gösterir.
## mt2-basamak
**Çözümleme**, bir sayıyı basamak değerlerinin toplamı biçiminde yazmaktır. Sayının nasıl kurulduğunu gösterir ve işlemleri anlamayı kolaylaştırır.
Örnek çözümlemeler:
- 4.637 = 4.000 + 600 + 30 + 7
- 52.084 = 50.000 + 2.000 + 80 + 4
- 300.506 = 300.000 + 500 + 6
Basamakta 0 varsa o basamak çözümlemede yazılmaz, çünkü 0'ın basamak değeri 0'dır. Ancak sayıyı yazarken 0'ı unutmak değeri değiştirir: 4.037 ile 437 aynı sayı değildir.
Her basamak, sağındakinin 10 katıdır. 10 tane birlik 1 onluk, 10 tane onluk 1 yüzlük, 10 tane yüzlük 1 binlik eder.
Aynı rakam farklı basamaklarda farklı değer alır. 7.077 sayısındaki 7'lerin basamak değerleri soldan sağa 7.000, 70 ve 7'dir.
## mt2-tek-cift
**Çift sayılar** 2'ye kalansız bölünür, ikişerli gruplanınca eşsiz kalan olmaz. **Tek sayılar** ise ikişerli gruplanınca bir tane artar. Karar vermek için yalnız birler basamağına bakmak yeter.
Tanıma kuralı:
- 0, 2, 4, 6, 8 ile bitenler çifttir: 358, 1.970.
- 1, 3, 5, 7, 9 ile bitenler tektir: 473, 2.001.
İşlem sonuçları:
- çift + çift = çift
- tek + tek = çift
- tek + çift = tek
- çift × herhangi bir sayı = çift
- tek × tek = tek
Bu kurallar sonucu denetlemeye yarar. 347 + 215 işleminde iki tek sayı toplanıyor, sonuç çift olmalıdır. Tek bir sonuç bulduysan yanlış yapmışsındır. Doğrusu 562'dir.
Sokaklarda evlerin bir yanı tek, öteki yanı çift numaralıdır. Böylece adresi bulmak kolaylaşır.
## mt2-romen
**Romen rakamları**, Eski Roma'da kullanılan sayı sistemidir. Bugün saatlerde, yüzyıl adlarında, kitap bölümlerinde ve hükümdar adlarında karşımıza çıkar.
Temel simgeler:
- I = 1
- V = 5
- X = 10
- L = 50, C = 100, D = 500, M = 1.000
Yazma kuralları:
- Küçük simge büyüğün sağındaysa toplanır: VI = 5 + 1 = 6.
- Küçük simge büyüğün solundaysa çıkarılır: IV = 5 - 1 = 4, IX = 10 - 1 = 9.
- I, X ve C en çok üç kez yan yana gelir: III = 3, XXX = 30.
- V, L ve D yan yana iki kez yazılmaz.
Birden yirmiye örnekler: VIII = 8, XI = 11, XIV = 14, XVI = 16, XIX = 19, XX = 20.
Romen rakamlarında sıfır yoktur. Bu yüzden büyük sayılarla işlem yapmak çok zordur. Bugün kullandığımız onluk sistem, sıfır sayesinde çok daha kullanışlıdır.
## mt2-tahmin
**Tahmin**, bir işlemin sonucunu tam yapmadan yaklaşık olarak bulmaktır. Markette paranın yetip yetmeyeceğini, yolun ne kadar süreceğini çoğunlukla tahminle hesaplarız.
Tahmin adımları:
- Sayıları en yakın onluğa ya da yüzlüğe yuvarla.
- Yuvarlanmış sayılarla işlemi yap.
- Gerçek sonucu bulduktan sonra tahminle karşılaştır.
Örnekler:
- 387 + 214 için 400 + 200 = 600 (gerçek sonuç 601)
- 705 - 298 için 700 - 300 = 400 (gerçek sonuç 407)
- 6 × 48 için 6 × 50 = 300 (gerçek sonuç 288)
Tahmin ile gerçek sonuç birbirine yakınsa işlem büyük olasılıkla doğrudur. Arada büyük fark varsa bir basamağı kaydırmış olabilirsin.
"Yaklaşık, aşağı yukarı, en az, en çok" sözleri çoğunlukla tahmin istendiğini gösterir.
## mt2-toplama-ozellik
Toplamanın bazı özellikleri işlemleri kısaltır. **Değişme**, **birleşme** ve **etkisiz eleman** özelliklerini bilen kişi zihninden çok daha hızlı toplar.
Özellikler:
- **Değişme:** Toplananların yeri değişse de toplam aynı kalır. 27 + 45 = 45 + 27.
- **Birleşme:** Üç sayı toplanırken hangi ikisinden başlandığı sonucu değiştirmez.
- **Etkisiz eleman:** Bir sayıya 0 eklenince sayı değişmez. 64 + 0 = 64.
Bu özellikler birlikte kullanılabilir. 36 + 58 + 64 işleminde önce 36 + 64 = 100 bulunur, sonra 58 eklenir: 158.
Çıkarmada değişme özelliği yoktur. 9 - 4 ile 4 - 9 aynı sonucu vermez.
Yan yana birbirini 10'a ya da 100'e tamamlayan sayıları aramak iyi bir alışkanlıktır: 1 ile 9, 2 ile 8, 25 ile 75, 40 ile 60 gibi.
## mt2-carpma-ozellik
Çarpmanın da işleri kolaylaştıran özellikleri vardır. Bu özellikler sayesinde zor görünen çarpmalar akıldan yapılabilir.
Özellikler:
- **Değişme:** 7 × 9 = 9 × 7.
- **Birleşme:** Üç sayı çarpılırken istenen ikisinden başlanır.
- **Etkisiz eleman:** 1 ile çarpılan sayı değişmez.
- **Yutan eleman:** 0 ile çarpılan her sayı 0 olur.
- **Dağılma:** Sayı parçalanıp ayrı ayrı çarpılabilir. 6 × 14 için 6 × 10 = 60 ve 6 × 4 = 24; toplam 84.
Birleşme örneği: 4 × 17 × 25 işleminde önce 4 × 25 = 100, sonra 100 × 17 = 1.700 bulunur.
İşe yarayan çiftler: 2 × 5 = 10, 4 × 25 = 100, 8 × 125 = 1.000. Çarpma dizisinde bunları görürsen önce onları çarp.
Dağılma özelliği alan modeliyle de gösterilir. Uzun bir dikdörtgeni iki küçük dikdörtgene bölmek toplam alanı değiştirmez.
## mt2-kalanli
**Kalanlı bölme**, bölünen sayı bölene tam bölünmediğinde ortaya çıkar. Paylaştırma sonunda elimizde artan miktara kalan denir.
Temel bağıntı: Bölünen = bölen × bölüm + kalan. 38 ÷ 5 işleminde bölüm 7, kalan 3'tür. Sağlaması: 5 × 7 = 35 ve 35 + 3 = 38.
Bilinmesi gerekenler:
- Kalan, bölenden her zaman küçüktür.
- Bölen 6 ise kalan 0, 1, 2, 3, 4 ya da 5 olabilir.
- Çift sayının 2'ye bölümünden kalan 0, tek sayınınki 1'dir.
- 10'a bölmede kalan, birler basamağındaki rakamdır.
Problemlerde kalanı yorumlamak gerekir. 45 öğrenci 7 kişilik araçlarla geziye gidecek. 45 ÷ 7 işleminde bölüm 6, kalan 3'tür. Kalan 3 öğrenci de gideceği için 7 araç gerekir.
50 lira ile tanesi 8 lira olan defterden ise 6 tane alınır, 2 lira artar. Burada kalan parayla bir defter daha alınamaz.
## mt2-bilinmeyen
**Bilinmeyeni bulma**, işlemde eksik bırakılan sayıyı ters işlemle hesaplamaktır. Eksik sayı kutu, soru işareti ya da harfle gösterilebilir.
Hangi durumda hangi işlem yapılır:
- Eksik **toplanan** için toplamdan bilinen sayı çıkarılır.
- Eksik **eksilen** için fark ile çıkan toplanır.
- Eksik **çıkan** için eksilenden fark çıkarılır.
- Eksik **çarpan** için çarpım bilinen çarpana bölünür.
- Eksik **bölünen** için bölen ile bölüm çarpılır.
- Eksik **bölen** için bölünen bölüme bölünür.
Eşitlik bir teraziye benzer. İki yanın değeri aynı olmalıdır. 18 + 7 = □ + 5 eşitliğinde sol yan 25'tir, sağ yanın da 25 olması için kutuya 20 yazılır.
Bulduğun sayıyı yerine koyup işlemi yeniden yap. Eşitlik sağlanıyorsa doğru bulmuşsundur.
## mt2-islem-sirasi
**Çok adımlı problemler**, cevaba ulaşmak için en az iki işlem gerektirir. İlk işlemin sonucu ikinci işlemde kullanılır, bu yüzden sıra önemlidir.
Nasıl çözülür:
- Önce son soruyu oku: Ne isteniyor?
- Bunu bulmak için hangi bilgi eksik, düşün.
- Eksik bilgiyi bulan işlemi önce yap.
- Her adımın yanına ne bulduğunu yaz.
Örnek: Bir manav 6 kasa domates aldı. Her kasada 18 kg domates var. Domateslerin 75 kg'ını sattı. Geriye kaç kg kaldı? Önce toplam: 6 × 18 = 108 kg. Sonra kalan: 108 - 75 = 33 kg.
Parantezli işlemlerde önce parantez içi yapılır. (12 + 8) × 3 işleminde 20 × 3 = 60 bulunur. Parantez olmasaydı önce çarpma yapılır, 12 + 24 = 36 olurdu.
Problemde kullanılmayan fazla bilgiler de olabilir. Sorunun hangi sayıya ihtiyaç duyduğunu sen seçersin.
## mt2-birim-kesir
**Birim kesir**, bir bütünün eş parçalarından yalnız bir tanesini gösterir. Payı her zaman 1'dir: 1/2, 1/3, 1/10 gibi. Bütün kesirler birim kesirlerin yan yana gelmesiyle oluşur.
Birim kesirlerin özellikleri:
- Payda büyüdükçe parça küçülür: 1/2 > 1/4 > 1/8.
- Bir bütün, paydası kadar birim kesirden oluşur: 5 tane 1/5 = 1.
- 3/7 kesri, 3 tane 1/7 demektir.
Neden payda büyüyünce parça küçülür? Aynı pastayı 4 kişiye bölersen herkese büyük, 12 kişiye bölersen küçük dilim düşer.
Günlük dilde bazı birim kesirlerin özel adı vardır: 1/2 yarım, 1/4 çeyrek. "Çeyrek altın" ve "çeyrek ekmek" bu kesirden gelir.
Bir çokluğun birim kesrini bulmak için sayı paydaya bölünür. 28'in 1/4'ü 28 ÷ 4 = 7'dir.
## mt2-coklugun-kesri
**Bir çokluğun kesrini bulmak**, bir grubun belli bir bölümünün kaç tane olduğunu hesaplamaktır. Sınıfın 2/3'ü ya da paranın yarısı gibi durumlarda kullanılır.
İki adımlı yol:
- Sayıyı **paydaya böl**; böylece bir parçayı bulursun.
- Sonucu **payla çarp**; böylece istenen parçaları bulursun.
Örnek: 54 sayfalık kitabın 4/9'u okundu. 54 ÷ 9 = 6 ve 6 × 4 = 24 sayfa okunmuştur. Geriye 54 - 24 = 30 sayfa kalır.
Tersi de sorulabilir. Paranın 1/5'i 12 lira ise tamamı 5 × 12 = 60 liradır. Çünkü bütün, 5 eş parçadan oluşur.
Kalan bölümü iki yolla bulabilirsin. Ya bulunan sayıyı bütünden çıkarırsın ya da kalan kesri hesaplarsın. 4/9'u okunan kitabın 5/9'u kalmıştır: 6 × 5 = 30.
Şerit çizip paydası kadar eş kutuya bölmek problemi gözünde canlandırır.
## mt2-km
**Kilometre**, uzun mesafeleri ölçmek için kullanılan birimdir. 1 kilometre 1.000 metredir. Normal adımlarla bir kilometreyi yürümek yaklaşık 12 ile 15 dakika sürer.
Çevirme kuralları:
- Kilometreden metreye geçerken 1.000 ile çarp: 7 km = 7.000 m.
- Metreden kilometreye geçerken 1.000'e böl: 9.000 m = 9 km.
- Karışık yazılmışsa ayır: 3.450 m = 3 km 450 m.
Örnek problem: Ece'nin evi okula 1 km 200 m uzaklıkta. Günde bir kez gidip geliyor. 1.200 × 2 = 2.400 m, yani 2 km 400 m yürür.
Yollardaki mavi ve yeşil levhalar şehirlere kaç kilometre kaldığını gösterir. İstanbul ile Ankara arası yaklaşık 450 kilometredir.
Olimpiyatlarda koşulan maraton 42 kilometreden biraz uzundur. Bir atletizm pistinin bir turu 400 metredir; iki buçuk tur 1 kilometre eder.
## mt2-saat
**Saat, dakika ve saniye** kısa süreleri ölçer. Analog saatte kısa ibre **akrep** saati, uzun ibre **yelkovan** dakikayı gösterir. İnce ve hızlı ibre saniyeyi sayar.
Saati okuma:
- Yelkovanın gösterdiği sayı 5 ile çarpılır: 4'ü gösteriyorsa 20 dakikadır.
- Yelkovan 12'deyse tam saattir.
- Yelkovan 6'daysa buçuktur.
- Yelkovan 3'teyse çeyrek geçiyor, 9'daysa çeyrek vardır.
Bitiş saatini bulmak için süre eklenir. 14.35'te başlayan 50 dakikalık film için 25 dakika eklenince 15.00, kalan 25 dakika eklenince 15.25 olur.
Dakikalar 60'ı geçerse 1 saat artırılır. 2 saat 45 dakika ile 1 saat 30 dakika toplanınca 3 saat 75 dakika, yani 4 saat 15 dakika bulunur.
Yelkovan bir turu 60 dakikada, akrep bir turu 12 saatte tamamlar. Akrep bir günde saatin çevresini iki kez dolaşır.
## mt2-ay-yil
**Uzun süreler** ay, yıl ve yüzyılla ölçülür. Yaşımızı yılla, tarihteki olayları ise çoğunlukla yüzyılla anlatırız.
Uzun süre birimleri:
- 1 yıl = 12 ay
- 1 mevsim = 3 ay
- 10 yıl = on yıl
- 100 yıl = 1 yüzyıl (asır)
- 1.000 yıl = 1 binyıl
Yüzyılı bulma: 1 ile 100 arası 1. yüzyıl, 101 ile 200 arası 2. yüzyıldır. 1923 yılı 20. yüzyıldadır, çünkü 1901 ile 2000 arasındadır. 2001'den 2100'e kadar olan süre 21. yüzyıldır.
Yaş hesaplama: İçinde bulunulan yıldan doğum yılı çıkarılır. 2017'de doğan bir çocuk 2027'de 2027 - 2017 = 10 yaşına girer.
Çevirme örneği: 3 yıl 5 ay = 36 + 5 = 41 aydır. 30 ay ise 2 yıl 6 aydır.
Türkiye Cumhuriyeti 29 Ekim 2023'te 100 yaşına girdi, yani bir yüzyılı tamamladı.
## mt2-kg
**Kilogram, gram ve ton** kütle ölçü birimleridir. Mutfakta gram, pazarda kilogram, limanda ton kullanılır.
Birim çevirme:
- 1 kg = 1.000 g
- 1 t = 1.000 kg
- 4 kg 250 g = 4.250 g
- 3.000 kg = 3 t
Yaklaşık kütleler:
- 1 yumurta 60 g
- 1 paket kâğıt 2,5 kg
- 1 küçük otomobil 1 t
- 1 yetişkin fil 5 t
Örnek problem: Bir asansör en çok 320 kg taşıyor. 75'er kiloluk 4 kişi 4 × 75 = 300 kg eder. 300, 320'den küçük olduğu için binebilirler. Beşinci kişi binerse sınır aşılır.
Farklı birimleri toplamadan önce aynı birime çevir. 2 kg ile 800 g toplanırken 2.000 + 800 = 2.800 g yazılır.
Hassas teraziler gramı, kuyumcu terazileri gramdan da küçük miktarları ölçebilir. Kamyonlar ise **kantar** denen büyük terazilerde tartılır.
## mt2-litre
**Litre ve mililitre** sıvıların miktarını gösterir. Marketteki süt kutusunda "1 L", meyve suyunda "200 mL" yazar.
Birim çevirme:
- Litreden mililitreye 1.000 ile çarp: 6 L = 6.000 mL.
- Mililitreden litreye 1.000'e böl: 8.000 mL = 8 L.
- 1.750 mL = 1 L 750 mL.
Örnek problem: Bir sürahi 1 L 500 mL limonata alıyor. 250 mL'lik bardaklara doldurulursa 1.500 ÷ 250 = 6 bardak dolar.
Su tasarrufu da litreyle hesaplanır. Dişini fırçalarken musluğu açık bırakan kişi dakikada yaklaşık 6 litre su harcar. 3 dakikada 3 × 6 = 18 litre su boşa akar.
Aynı kaptan farklı sıvılar farklı kütlede olabilir. 1 litre su 1 kilogramdır, 1 litre yağ ise biraz daha hafiftir. Bu yüzden yağ suyun üstünde yüzer.
## mt2-aci-olcme
**Açı ölçme**, iki ışın arasındaki açıklığın kaç derece olduğunu bulmaktır. Birimi **derece**dir ve sayının sağ üstüne küçük bir yuvarlakla yazılır: 45°.
İletkiyle ölçme adımları:
- İletkinin orta noktasını açının köşesine koy.
- Sıfır çizgisini kollardan birinin üstüne getir.
- Sıfırdan başlayarak öteki kolun geçtiği sayıyı oku.
Açı türleri: 0 ile 90° arası dar, 90° dik, 90° ile 180° arası geniş, 180° doğru açıdır. 360° ise tam açıdır, yani tam bir dönüştür.
Saatte açılar: Saatin iki sayısı arası 30°'dir. Saat 3'te 90°, saat 6'da 180°, saat 1'de 30°'lik açı oluşur.
İletkide iki sıra sayı bulunur. Yanlış sırayı okumamak için önce açının dar mı geniş mi olduğuna gözünle karar ver. Dar görünen bir açıyı 130° bulduysan öteki sırayı okumalısın.
## mt2-ucgen
**Üçgen**, üç doğru parçasının uç uca birleşmesiyle oluşan kapalı şekildir. 3 kenarı, 3 köşesi ve 3 açısı vardır. Üçgenler hem kenarlarına hem açılarına göre adlandırılır.
Kenarlarına göre:
- Eşkenar: 6 cm, 6 cm, 6 cm
- İkizkenar: 8 cm, 8 cm, 5 cm
- Çeşitkenar: 5 cm, 7 cm, 9 cm
Açılarına göre:
- Dar açılı: Üç açısı da dardır.
- Dik açılı: Bir açısı 90 derecedir.
- Geniş açılı: Bir açısı 90 dereceden büyüktür.
Üçgenin iç açılarının toplamı 180 derecedir. Kâğıttan bir üçgen kesip köşelerini koparır ve yan yana koyarsan düz bir çizgi elde edersin.
Üçgen çok sağlam bir şekildir, kolay eğilmez. Bu yüzden köprülerde, çatılarda ve vinçlerde demirler üçgen biçiminde birleştirilir.
Üçgenler köşelerindeki harflerle adlandırılır: ABC üçgeni gibi.
## mt2-kare-dikdortgen
**Kare** ve **dikdörtgen** dört kenarlı, dört dik açılı şekillerdir. Aralarındaki fark kenar uzunluklarıdır: Karede dört kenar eşit, dikdörtgende karşılıklı kenarlar eşittir.
Hesaplama kuralları:
- Karenin çevresi = 4 × kenar
- Karenin alanı = kenar × kenar
- Dikdörtgenin çevresi = 2 × (uzun kenar + kısa kenar)
- Dikdörtgenin alanı = uzun kenar × kısa kenar
Örnek: Kenarı 7 cm olan karenin çevresi 4 × 7 = 28 cm, alanı 7 × 7 = 49 birimkaredir.
Karşılıklı köşeleri birleştiren doğru parçasına **köşegen** denir. Karenin de dikdörtgenin de iki köşegeni vardır ve uzunlukları birbirine eşittir.
Her kare, dikdörtgenin bütün özelliklerini taşır. Bu yüzden kare özel bir dikdörtgendir. Ama her dikdörtgen kare değildir.
Çevrende kare ve dikdörtgen ara: pencere, kapı, defter, satranç tahtası, fayans.
## mt2-cisim
**Geometrik cisimler** boşlukta yer kaplar. Düz yüzleri, yüzlerin birleştiği ayrıtları ve ayrıtların birleştiği köşeleri olabilir.
Cisimlerin özellikleri:
- **Küp:** 6 yüz, 12 ayrıt, 8 köşe. Yüzleri eş karelerdir.
- **Dikdörtgenler prizması:** 6 yüz, 12 ayrıt, 8 köşe. Kibrit kutusu gibi.
- **Kare prizma:** Tabanları kare, yan yüzleri dikdörtgendir.
- **Üçgen prizma:** 5 yüz, 9 ayrıt, 6 köşe. Çadır gibi.
- **Silindir:** 2 daire yüz ve eğri bir yan yüz.
- **Koni:** 1 daire taban ve sivri bir tepe.
- **Küre:** Tek ve eğri bir yüz.
Her küp bir dikdörtgenler prizmasıdır, yalnız bütün ayrıtları eşittir.
Yuvarlanma durumları farklıdır. Küre her yöne, silindir yan yatınca bir yöne yuvarlanır. Küp yuvarlanmaz, kayar. Kutuların prizma biçiminde olması üst üste dizilmelerini kolaylaştırır.
## mt2-tablo
**Sıklık tablosu**, bir verinin kaç kez görüldüğünü sayıyla gösterir. **Çetele tablosu** ise sayarken çizgi çekerek tutulur; her beşinci çizgi ilk dördünün üstünü çaprazlar.
Tablo hazırlama adımları:
- Tabloya açık bir başlık yaz.
- Seçenekleri alt alta sırala.
- Her cevap için bir çizgi çek.
- Çizgileri sayıp sıklığı yaz.
Örnek: Futbol 9, voleybol 7, basketbol 6, yüzme 3 kişi tarafından seçildi. Toplam 9 + 7 + 6 + 3 = 25 kişidir. Futbol, yüzmeden 6 kişi fazladır.
Tablodan sorulabilecek sorular: En çok ve en az hangisi? İkisinin farkı kaç? Toplam kaç kişi? Şu seçeneğe 2 kişi daha eklenirse sıralama değişir mi?
Aynı veriyi hem tablo hem grafikle gösterebilirsin. Tabloda tam sayıyı, grafikte ise farkı daha hızlı görürüz.
Çetele çizgilerini beşer beşer saymak hata yapmayı önler.
## mt2-oruntu-sekil
**Şekil örüntüsü**, şekillerin belli bir kurala göre dizilmesidir. Tekrarlayan örüntüde aynı grup yinelenir, büyüyen örüntüde her adımda şekil sayısı artar.
Örüntüyü çözme yolu:
- Tekrar eden en küçük grubu bul.
- Büyüyorsa her adımda kaç parça eklendiğini say.
- Adımları tabloya yaz.
- Kuralla sonraki adımı bul.
Kibrit çöpüyle yan yana kare yapma örneği: 1 kare için 4, 2 kare için 7, 3 kare için 10 çöp gerekir. Her yeni karede 3 çöp eklenir, çünkü bir kenar ortaktır. 6 kare için 4 + 15 = 19 çöp gerekir.
Tekrarlayan örüntüde uzak bir şekli bulmak için bölme kullanılır. ■ ▲ ● grubu 3 şekildir. 20. şekil için 20 ÷ 3 işleminde kalan 2'dir, yani grubun ikinci şekli olan ▲ gelir.
Kilim, çini ve duvar kâğıdı desenleri şekil örüntülerinin en güzel örnekleridir.
## mt2-olasilik
**Olasılık**, bir olayın gerçekleşme şansıdır. Bazı olaylar mutlaka olur, bazıları olabilir, bazıları ise hiç olmaz.
Olay çeşitleri:
- **Kesin:** Mutlaka gerçekleşir. Yarından sonra bir gün daha gelir.
- **Olası:** Gerçekleşebilir de gerçekleşmeyebilir de. Zarda 4 gelmesi olasıdır.
- **İmkânsız:** Hiç gerçekleşmez. Normal bir zarda 8 gelmez.
Daha çok ve daha az olasılıklı durumlar karşılaştırılabilir. Torbada 7 sarı, 2 yeşil, 1 mavi top varsa en çok sarı, en az mavi top çekme olasılığı vardır. Ama mavi çekmek imkânsız değildir.
Bir madenî para atıldığında yazı ve tura gelme şansı eşittir. Art arda üç kez yazı gelse bile dördüncü atışta şans yine eşittir. Para önceki atışları hatırlamaz.
Zarı 30 kez atıp gelen sayıları çeteleye yaz. Sayıların birbirine yakın ama tam eşit olmadığını göreceksin.
## mt2-alisveris
**Alışveriş problemleri**, dört işlemi gerçek hayatta kullanmamızı sağlar. Tutar, ödenen para ve para üstü arasındaki ilişkiyi bilmek yeterlidir.
Temel bağıntılar:
- Tutar = tane fiyatı × adet
- Para üstü = verilen para - tutar
- Tane fiyatı = tutar ÷ adet
Örnek: Kilosu 28 lira olan elmadan 3 kg alındı. Tutar 3 × 28 = 84 liradır. 100 lira verilirse 16 lira geri alınır.
**İndirim**, fiyatın düşürülmesidir. 120 liralık bir ayakkabıda 30 lira indirim varsa 120 - 30 = 90 lira ödenir.
**Kâr ve zarar** satıcıyla ilgilidir. 50 liraya alınan ürün 65 liraya satılırsa 15 lira kâr edilir. 40 liraya satılırsa 10 lira zarar edilir.
Paketli ürünlerde tane fiyatını hesapla. 6'lı paketi 48 lira olan suyun tanesi 48 ÷ 6 = 8 liradır. Tek tek 7 liraya satılıyorsa paket almak daha pahalıdır.
## mt2-sivi-problem
**Ölçme problemleri**, uzunluk, kütle, sıvı ve zaman birimlerini işlemlerle birlikte kullanır. En önemli kural, işleme başlamadan önce bütün ölçüleri aynı birime çevirmektir.
Çözüm sırası:
- Verilenleri birimleriyle yaz.
- Hepsini aynı birime çevir.
- İşlemi yap.
- Sonucu istenen birime çevir.
Uzunluk örneği: 4 m kumaştan 85 cm'lik iki parça kesildi. 4 m = 400 cm, 2 × 85 = 170 cm. Kalan 400 - 170 = 230 cm, yani 2 m 30 cm'dir.
Sıvı örneği: Bir aile günde 1 L 500 mL süt içiyor. Bir haftada 7 × 1.500 = 10.500 mL, yani 10 L 500 mL içer.
Zaman örneği: Her gün 25 dakika kitap okuyan biri 6 günde 6 × 25 = 150 dakika, yani 2 saat 30 dakika okur.
Sonucun mantıklı olup olmadığına bak. Bir bardak suyu 200 litre bulduysan birimde yanlış yapmışsındır.
## mt2-konum
**Konum**, bir varlığın bulunduğu yerdir. Kareli kâğıtta konum bir harf ve bir sayıyla gösterilir. Harf sütunu, sayı satırı bildirir: C4 gibi.
Konum okurken:
- Önce harfi, yani sütunu bul.
- Sonra sayıyı, yani satırı bul.
- İkisinin kesiştiği kare aradığın yerdir.
Hareket kuralları:
- Sağa gidince harf ilerler, sola gidince geriler.
- Yukarı çıkınca sayı artar, aşağı inince azalır.
Örnek: B2'den 3 sağa ve 1 yukarı gidersek E3'e varırız. E3'ten 2 sola gidersek C3'te oluruz.
Bu yöntem satranç tahtasında, amiral battı oyununda, tiyatro koltuklarında ve şehir haritalarında kullanılır. Satranç tahtasında sütunlar a ile h arasında harflerle, satırlar 1 ile 8 arasında sayılarla gösterilir.
Dünya üzerinde ise yerler enlem ve boylam çizgileriyle bulunur. Telefonundaki harita uygulaması da yerini böyle gösterir.
## mt3-dogru-isin
**Nokta**, kalemin ucunun kâğıtta bıraktığı iz gibidir; bir yeri gösterir ve büyük harfle adlandırılır. Noktaların yan yana gelmesiyle çizgiler oluşur.
Üç temel çizgi:
- **Doğru:** İki ucundan da sonsuza uzar. İki ucuna ok konur.
- **Işın:** Bir ucu kapalıdır, öteki ucu sonsuza uzar. El fenerinin ışığı gibidir.
- **Doğru parçası:** İki ucu da kapalıdır. Boyu cetvelle ölçülebilir.
İki doğrunun durumu:
- **Paralel doğrular** hiç kesişmez: tren rayları, defter çizgileri.
- **Kesişen doğrular** tek bir noktada buluşur: makasın kolları.
- **Dik doğrular** 90 derecelik açıyla kesişir: pencerenin çerçevesi.
Bir noktadan sayısız doğru geçer. İki noktadan ise yalnız bir doğru geçer. Bu yüzden duvara bir çubuğu sabitlemek için iki çivi yeterlidir.
Karenin her kenarı bir doğru parçasıdır. Karşılıklı kenarları birbirine paralel, yan yana kenarları birbirine diktir.
## mt3-sayi-dogrusu
**Sayı doğrusu**, sayıların eşit aralıklarla sıralandığı çizgidir. Sağa gidildikçe sayılar büyür, sola gidildikçe küçülür. Karşılaştırma, toplama ve çıkarma sayı doğrusunda gözle görülür.
Sayı doğrusuyla yapılabilenler:
- Toplamada sağa ilerlenir: 40'tan 3 onluk sağa gidince 70.
- Çıkarmada sola gidilir: 95'ten 2 onluk sola gidince 75.
- Ritmik saymada eşit adımlar atılır: 0, 25, 50, 75, 100.
- Yuvarlamada en yakın onluk görülür: 47, 50'ye daha yakındır.
Aralıkların değerini bulmak için iki işaretli sayının farkı aralık sayısına bölünür. 200 ile 300 arasında 4 eşit aralık varsa her aralık 100 ÷ 4 = 25'tir.
Yüzer ve biner sayma örnekleri:
- 4.700, 4.800, 4.900, 5.000
- 7.250, 8.250, 9.250, 10.250
Kesirler de sayı doğrusunda gösterilir. 0 ile 1 arası 4 eş parçaya bölünürse işaretler 1/4, 2/4 ve 3/4 olur.
Cetvel, termometre ve arabanın hız göstergesi birer sayı doğrusudur.
`);
