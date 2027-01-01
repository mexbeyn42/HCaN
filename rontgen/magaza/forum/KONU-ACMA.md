# Forumda uygulama konuları
Forum: www.tkbilgin.com/forum (XenForo). Metinler BBCode'dur.

## Bölümler (yönetici paneli > Forumlar > Düğümler)
Ana kategori: **Uygulamalarımız**. Altına üç forum: **TestTer**, **TestTer Premium**, **Bilgin**.

## Konular
| Bölüm | Konu başlığı | 1. mesaj | Yanıt |
|---|---|---|---|
| TestTer | TestTer: Android Telefon Testi, Özellikleri ve Kullanım Rehberi | `testter-1.mesaj.txt` | `testter-2.mesaj.txt` |
| TestTer Premium | TestTer Premium: Reklamsız Sürüm, Kurulum ve Kullanım Rehberi | `testter-premium-1.mesaj.txt` | `testter-premium-2.mesaj.txt` |
| Bilgin | Bilgin: 4. Sınıf Ders Uygulaması, Tanıtım ve Kullanım Rehberi | `bilgin-1.mesaj.txt` | yok |

1. Konu aç'a basın, başlığı yazın.
2. Düzenleyicide **BB kodu** görünümüne geçin (`[ ]` düğmesi) ve 1. mesajı yapıştırın.
3. Afişler metnin içindeki adreslerden kendiliğinden görünür (kaynakları `gorsel/`). Konuyu gönderin.
4. İkinci mesajı aynı konuya yanıt olarak gönderin, konuyu sabitleyin.
5. Premium konusuna APK dosyasını ekleyin. TestTer konusuna, Play'de yayınlanınca mağaza adresini ekleyin: https://play.google.com/store/apps/details?id=com.tkbilgin.testter
6. Konu adresini `gradle.properties` içindeki `FORUM_KONU` / `FORUM_KONU_PREMIUM` satırına yazıp uygulamayı yeniden derleyin; Hakkında bölümü o konuya gider.

Metni değiştirmek için `app/src/main/assets/rehber-tr.txt` veya `bilgin.txt` düzenlenir, `python3 magaza/forum/uret.py` çalıştırılır.
