# Forumda uygulama sayfaları
Yer: www.tkbilgin.com/forum/kaynaklar (XenForo Kaynak Yöneticisi). Her uygulama ayrı kaynaktır. Metinler BBCode'dur.

| Uygulama | Başlık | Kısa açıklama | Sürüm | Açıklama metni | Devamı |
|---|---|---|---|---|---|
| TestTer | TestTer: Android Telefon Testi ve Kullanım Rehberi | Donanım testi, pil sağlığı ve ikinci el kontrolü | 1.5.1 | `testter-1.mesaj.txt` | `testter-2.mesaj.txt` |
| TestTer Premium | TestTer Premium: Reklamsız Sürüm ve Kullanım Rehberi | Bütün özellikler açık, reklam ve internet izni yok | 1.5.1 | `testter-premium-1.mesaj.txt` | `testter-premium-2.mesaj.txt` |
| Bilgin | Bilgin: 4. Sınıf Ders Uygulaması ve Kullanım Rehberi | Konu anlatımı, testler, oyunlar ve haritalar | 1.5 | `bilgin-1.mesaj.txt` | yok |

1. Kaynaklar > Kaynak ekle. Kategoriyi seçin; başlığı, kısa açıklamayı ve sürümü yazın.
2. Dosya: Premium için APK'yı yükleyin. TestTer için harici adres https://play.google.com/store/apps/details?id=com.tkbilgin.testter (Play'de yayınlanınca çalışır). Bilgin için https://mexbeyn42.github.io/HCaN/
3. Açıklama düzenleyicisinde BB kodu görünümüne (`[ ]` düğmesi) geçip metni yapıştırın. Afişler kendiliğinden görünür.
4. Kaydedin. Devamı olan metni kaynağın tartışma konusuna ilk yanıt olarak gönderin.
5. Kaynağın adresini `gradle.properties` içindeki `FORUM_KONU` / `FORUM_KONU_PREMIUM` satırına yazıp uygulamayı yeniden derleyin.

Metni değiştirmek için `app/src/main/assets/rehber-tr.txt` veya `bilgin.txt` düzenlenir, `python3 magaza/forum/uret.py` çalıştırılır.
