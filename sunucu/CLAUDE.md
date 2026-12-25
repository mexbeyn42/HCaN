# Sunucu klasörü: çalışma ayarı

## Az token harcama
- Önce içeri bak: depo, bu dosya, eldeki betikler. Dışarıdan bilgi çekme ve canlıdan döküm alma en son çare.
- Çıktıyı kıs: `| head -40`, `| cut -c1-200`; sayfa kaynağı, şablon ya da günlük bütün hâlde ekrana basılmaz, aranan parça alınır.
- Bir dosya bir kez okunur; büyük dosyada önce `grep -n`, sonra yalnız ilgili satırlar.
- İşler tek komutta toplanır, bağımsız olanlar aynı anda çalışır.
- Ekran görüntüsü yalnız görünüm değişince, küçük ve kırpılmış alınır.
- Ölçüm ve test çıktısı tek satır özet olur; denetimler atlanmaz.
- Alt ajan yalnız kullanıcı isteyince. Ara mesajlar bir iki cümle.
- Bilinen bilgi yeniden araştırılmaz; aşağıdaki "Durum" güncel tutulur.

## Kurallar
- Kullanıcıyla kısa ve sade Türkçe yazılır.
- `main`, `gh-pages`, `uygulama/`, `supabase/` değişmez; yalnız `hcan/tkbilgin-test` dalı.
- Canlıda değişiklikten önce yedek alınır. XenForo çekirdeğine, lisansına ve eklenti telif yazılarına dokunulmaz.
- Şifre, anahtar ve kişisel bilgi depoya yazılmaz.

## Nerede ne var
- `kisisel/` ortak betik (halka, geçiş, renk) · `tek-download/` dosya kartları · `kalkan/` bot koruması ve yönetim paneli
- `seo-reklam/` arama başlıkları (`bolumler.json`) ve reklamlar · `blog-tema/` blogun kendi teması (canlıda; `OKU.txt`) · `blog-bot/` forumdan blog yazısı, günde en çok 5 · `blog-yazar/` eski yol, kullanılmıyor · `uygulamalar/`, `indir` sayfası ve APK

- `forum-gorunum/` yalnız simgeler: `kategori.svg` (sunucuda `js/tekbilgin/bolum.svg`) ve `gri/` (ad, asıl simgeyle aynı olmalı; yoksa renkli olan görünür) · forumun bütün görünümü `forum-eklentileri/sablon/tb_tema.less`, `tb_tema_ek.html`, `tb_tema_mod.html`, `tb_alt.html` içinde; blogun pars-footer-1.php dosyası `tb_alt.html` ile aynı tutulur · `giris.html` Bilgin giriş ekranının kopyası
- Dış betikler (reklam, sayaç) `kisisel/on.js` içindeki `tb3` ile ilk dokunuşta ya da 7 saniye sonra iner.
- `forum-eklentileri/` altı forum eklentisi (Tema: görünüm ve Gelişmiş Tema Ayarları, 29 ayar, hazirla.py T_OZ/T_DEG; Etiket: anahtar kelime, Benzer: sekmeli benzer konular, Onek: ön ek ve afiş, Rozet: rozet ve profil, Kutu: açılır kutu; `[SPOILER="başlık|simge|düğme|yazı|kutu|çizgi"]` + `[SATIR]`, XenForo'nun gizli metin penceresinin yerine geçer, ayarı Görünüm > Açılır Kutu Ayarları; düğme ölçüsü XenForo'nunkiyle aynı kalır, kullanıcı büyük istemedi); `hazirla.py` paketler. LESS içinde `hsla(var(--xf-…))` yazılmaz, bütün stil dosyası bozulur; `@xf-…` kullanılır.
- `android/chrome/` Chrome tabanlı üç uygulama (`yap.sh`) · `android/bagimsiz/` Chrome'suz sürümler · `logo/` K işareti düzeltilmiş logo

## Durum (24 Aralık 2026, akşam)
- Yayında: Tek Tema 1.3.0 (ayar yeri: yönetim paneli > Görünüm > Gelişmiş Tema Ayarları), diğer sekiz eklenti 1.3.0, Tek Kalkan 1.1.0 (artık kurulu eklenti; önceden kayıtları sahipsizdi, "Yüklenebilir" görünüyordu), Tek Download 1.1.0, Chrome tabanlı uygulama 2.2, bağımsız 1.9. Telefonda hız: forum 97, konu 97, blog 99.
- Stil 15'in `extra.less` dosyasının sonunda yalnız `include('tb_tema.less')` vardır. Ana renkler stil 15'in paletindedir. Tarih biçimi `d.m.Y`.
- XenGenTr eklentilerinin yerine kendi eklentilerimiz geçti (sıfırdan yazıldı): `Vitrin` (ana sayfadaki sekmeli konu ve üye listeleri, 13 tür, `admin.php?tb-vitrin`), `Simge` (bölüm simgeleri, `admin.php?tb-simge`, resimler `data/assets/tb_bolum/`), `Baglanti` (ziyaretçiye gizli bağlantı ve çıkış sayfası, `/yonlendirme/`). XGTForumIkonlari, XGTForumistatistik, XGTHariciBaglantiYonlendir ve ZiyaretcilereLinkGizle kayıt, tablo ve dosyalarıyla kaldırıldı; yedek sunucuda `~/bilgin-tasima/24aralik-xgt-oncesi/`. `.xgt_onek_tasarim` yalnız konu ön eklerinin CSS sınıfıdır, durur.
- Sekme tuzağı: XF.Tabs panellerinin kabı `ul` olmalı (`div` olursa sekmeler açılmaz) ve sekmeler sayfa yüklendikten biraz sonra hazır olur. Veri tabanındaki Font Awesome adları forumun simge dosyasına `icon_usage_analyzer_steps` dinleyicisiyle girer.
- 24.12.2026'da kaldırıldı (kayıt, veri, dosya): BassMan/SpoilerTitle, HeBeLe/ForumCategory, JUM/WHV, XENMS/UserAvatarBorder, XenGenTr/XGTGlobalikonSistemi, XenGenTr/XGTSabitNormalKonuBari, XFSkins/MatchedThreads, XenGenTr/XGTOnekTasarimlari, XFSkins/OpenGraphImage, XFSkins/PrevNextThread. Yedek sunucuda `bilgin-tasima/24aralik-silme-oncesi/eski-eklentiler.zip`. Görevlerini kendi eklentilerimiz yapar. Aynı gün XFSkins/BotTracker ve blogdaki Akismet de kaldırıldı (yedek: `24aralik-silme-2/yedek.zip`). Yabancı eklenti kalmadı.
- Yapısal veri `TekBilgin/Tema/Seo.php`: ana sayfa kurum ve site, bölümde konu listesi, konuda resim ve güncelleme tarihi. Gizli kelime konmaz (Google cezası). Benzer konu sekmeleri JavaScript kullanmaz; anahtar kelimeler kapalı `details` içindedir.
- OpenGraphImage ve PrevNextThread yerine: paylaşım resmi `Tema/Paylas.php` (Seçenekler > Tek Tema), önceki/sonraki konu `Benzer/Liste.php komsu()` + `tb_onceki`. 
- Ön ek ve afiş renk/simge/hareket ayarı: Görünüm > Ön Ek ve Afiş Ayarları (`O_OZ`). LESS özel değişkenine renk `--z: @xf-ad` diye yazılır, `var(--xf-ad)` yalnız HSL sayıları verir. Şablonda `a || b ? x : y` parantezsiz yanlış çalışır.
- Forum reklamları (25 Aralık): yazı içi 7249255732 (`Tema/Reklam.php`, yalnız ilk mesajda paragraf ya da başlık arasında, uzun yazıda en çok 2), yazı altı 3907530349 (Reklam no 11), yazı üstü ve diğer bütün yerler 2029781390 (no 9, 23, 25, 33, 37, 38, 39 ve Tek Download'un cevap reklamı). İlk ekrandakiler `tb-rk-ust` ile yer ayırır (CLS). Reklam birimlerinin yanında/üstünde "Reklam" yazısı yok (kullanıcı istedi); boş kutuda yer ayrılır ama metin görünmez, dolmazsa kapanır. Eski hâli: `~/bilgin-tasima/25aralik-reklam.json`.
- VirusTotal: kayıtlı hesabın günlük hakkı 1 istek (normali 500); 254 dosya sırada. Kod sağlam, çözüm hesap tarafında.
- Telefonda bölüm satırında son konular gizlidir (ayar: tbKonuMobil). Konu bilgisi satırı ilk mesajın üstündedir (`tb_tema_ek::konubilgi`).
- Yedek: `~/bilgin-tasima/24aralik-gece-oncesi`, `25aralik-tema-oncesi` (önceki: `24aralik-eklenti-oncesi`, `24aralik-chrome-oncesi`).
- Etiketsiz 153 eski konuya anahtar kelime eklendi. "Sekme başına konu" ayarını kullanıcı 5 yaptı; değiştirilmez.
- Duyuru konuları: 196555 (sabit), 196596, 196598 ve 196599.
- 25.12.2026: kullanıcı isteğiyle forum hata günlüğü temizlendi; XenForo'ya sunucu istatistiği gönderme ayarı (`collectServerStats`) kapalı, çünkü her seferinde günlüğe hata yazıyordu.
- VirusTotal: anahtar geçerli ama VirusTotal bu hesaba günde 1 sorgu veriyor (kod hatası değil). Tek Download 1.1.0 parmak izini sunucuda hesaplar, hak yokken kartta doğrudan rapor bağlantısı çıkar. Yayından önce `hazirla.js` çıktısındaki `_data/*.xml` da yüklenmeli.
- Eklenti yüklerken `preUpgrade()` çağrılmaz: `is_processing` dinleyicileri kapatır, o sırada açılan sayfa günlüğe "Function … is unknown" yazar.
- 25.12.2026: konu listesinde hızlı konu kutusu kapalı (`tbHizliKonu`), satırlar bir beyaz bir gri (`tbListeSerit`); konu açmada `tbEditorBoy`, `tbEditorSabit` ve "Diğer seçenekler" kutusu; bütün sayfa başlıkları bölüm başlığı ölçüsünde. Konu altındaki öne çıkanlar aracı (widget 60, `one_cikan`) yerinden alındı, silinmedi (eski yeri `thread_view_below_quick_reply`).
- Tek Etiket: 4 etiket, başlığın aynısı yazılmaz; `Oneri.php` Google önerilerini www.google.com üzerinden alır (suggestqueries adresine sunucudan ulaşılamadı), yalnız herkese açık konularda.
- 25.12.2026: 89, 90, 91 dışındaki 1.298 konunun etiketleri yenilendi, kullanılmayan etiketler silindi. Yedek sunucuda `~/bilgin-tasima/25aralik-etiket/yedek.gz` (xf_tag, xf_tag_content, konu etiketleri). Bu üç bölüme etiket eklenmez. Google önerileri art arda ~1.100 konu sorulunca yanıt vermeyi kesti; toplu sorma yapılmaz.
- SEO analiz araçları "Kısa bir kontrol" başlığını gösteriyorsa forumu değil kalkan sayfasını puanlamıştır. seocu.com adresleri (78.135.114.40/29) kullanıcı onayıyla kalkanın `izinli` listesinde; önceki ayar `25aralik-hiz/kalkan-ayar.json`.
- 25.12.2026: `TekBilgin/Dil` (Tek Dil 1.0.1): konunun ilk mesajında Türkçe/English sekmesi. Çeviri ilk istekte Gemini ile yapılır, `xf_tb_dil` tablosunda durur; mesaj değişince yalnız değişen satırlar yenilenir. `Parca.php` ile `js/tek-dil.js` satırları aynı kurallarla böler, ikisi birlikte değişmeli; betik değişince `tb_dil.html` içindeki `?v=` artırılır. Yurt dışı saat diliminde ve Türk dilli olmayan cihazda İngilizce açılır, botlara Türkçe kalır (`tbDlOto`). Sol menü simgeli, alt listeler kapalı gelir (`tb_tema_mod::kapali`).
- 25.12.2026: Google tıklamaları 8 Aralık spam güncellemesiyle günlük 178'den 63'e indi. Kullanıcı isteğiyle NTV'den otomatik çekilen haber bölümleri (89, 90, 91) aramaya kapatıldı: `xf_forum.allow_index = deny` (sayfada noindex, site haritasında yok, forumda görünür). robots.txt ile engellenmez, yoksa noindex okunamaz. Önceki değerler `~/bilgin-tasima/25aralik-arama-kapama.json`.
- Bağlantı title ve dış bağlantı rel (seocu raporu, 25 Aralık): `TekBilgin/Tema/Baglanti.php`, `app_complete` olayında yalnız ziyaretçi sayfasında tek geçişle title ekler, tkbilgin.com dışına `nofollow noopener` ve yeni sekme koyar; sayfa önbelleğinden önce çalışır. Balon tekrarını sayfa sonundaki küçük betik önler. Yedek `~/bilgin-tasima/25aralik-baglanti/`.
- Analytics (G-4S567JLZNK) sıfır görünüyordu: Google etiketinin kendi ayarı (`__ogt_consent_defaults`, TargetingMode ALL) izni bütün ülkelerde kapalı başlatıyor (`gcs=G100`); yalnız kullanıcı Analytics yönetiminden değiştirebilir. Denetim: `gtag/js` içinde bu satıra bak. Blogdaki izin varsayılanı (`softinays_panel` > `pars_head_kodlari`) kullanıcı isteğiyle yalnız Avrupa ülkelerine indirildi; yedek `~/bilgin-tasima/25aralik-blog-izin.txt`. ÇÖZÜLDÜ (25 Aralık): kullanıcı kapsayıcının 15. sürümünü yayınladı, bölge yalnız Avrupa (TargetingMode SOME, Türkiye yok); istekte `gcs=G100` kalmadı (blogda `G1--`, forumda boş).
- Reklam kutusu 25 saniye içinde hiç dolmazsa kapanır (erken kapatınca AdSense genişlik 0 görüp hiç doldurmuyordu).
- Bilgin `index.html` satır içi kodu değişirse baştaki CSP `sha256` değeri ve `sw.js` SURUM da değişmeli; yoksa kod çalışmaz.
- Ana sayfa başlık barı kapalı (`tbAnaBaslik`). Bölüm sayıları ile toplam satırı (simgesiz, yazısız) aynı üç sütunda; görüntüleme alt bölümleri de sayar (`Kalkan/Bolum.php`).
- Forum hızı (25 Aralık): Poppins 400 ve 700 `poppins-*-tr.woff2` tek dosyalarıyla önden iner (`tb_yazi_onden`, `tb_yazi_tek`), içerik `role="main"` (`tb_main`), logo 6,8 KB, `forum/styles/fa/.htaccess` uzun önbellek. extra.less tarandı: kullanılmayan kural yok, kalan CSS/JS yükü XenForo çekirdeği. Yedek `~/bilgin-tasima/25aralik-forum-hiz/`.
- Hız: ziyaretçi sayfaları XenForo sayfa önbelleğinden gelir; bölüm satırındaki son konu HTML'i bellekte durur (`Veri::satir`). `on.js` sonundaki kural bağlantıyı önden indirir (ziyaretçi: moderate, üye: yalnız dokununca). `forum/data/{attachments,avatars,local,assets}/.htaccess` uzun önbellek verir (yalnız sunucuda).
- Ana sayfada yan kutular 950 pikselin altında kapalı gelir (`tb_yan`, `tbYanKapali`); son 48 saatte gelenler her ekranda kapalı gelir.
- Bekleyen: `istemci.js` düzeltmesi (bağlantısız kalan oyun odası iletisi) bir sonraki Bilgin sürümüyle gider. Günlükteki `upgrade-check.json` kaydı XenForo'nun sürüm denetimidir, dokunulmaz.
- cPanel ziyaret istatistikleri kullanıcı onayıyla silindi (yalnız ayar dosyaları kaldı); cPanel yenilerini kendisi yazar.
- Denenmedi: gerçek telefonda Chrome bildirimi, reklamın dolması, üye girişiyle Mod menüsü ve konu açma.
- 25.12.2026: `Backlink` eklentisi (Tek Backlink 1.0.0, `admin.php?tb-backlink`, İçerik > Backlink Takibi). Başlangıç listesi `Liste.php`; `Denet.php` bağlantıyı 7 günde bir yoklar (404 ya da iki kez yoksa kayıp, 403 kayıp sayılmaz), `Gunluk.php` erişim günlüğünün yeni satırlarını saatte bir okur. Satılık ya da toplu bağlantı eklenmez (8 Aralık spam güncellemesi). Yeni kaynak `Liste.php`ye yazılır, canlıda `Liste::ekle()` yalnız eksikleri ekler.
- Ziyaretçiye ana sayfa ve vitrindeki son konu bağlantıları doğrudan konuya gider (`post-…` ve `/latest` yönlendirmesi Googlebot isteklerinin %10'uydu). Aralıkta "google.com" yönlendirmesiyle gelen 105 bin `style-variation` isteği sahte bottur, ziyaret sayılmaz. Arama ziyaretinin çoğu 28, 34, 65 numaralı bölümlerdeki nasıl yapılır konularından gelir.
