package com.tkbilgin.rontgen.veri

import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import com.tkbilgin.rontgen.t

enum class Risk { GUVENLI, DIKKAT }
data class Bloat(val paket: String, val ad: String, val risk: Risk, val tr: String, val en: String)
enum class PaketDurum { KURULU, DONUK, KALDIRILMIS }

/**
 * Yönetilebilecek paketlerin kapalı listesi. Yetkili servis bu listenin dışına dokunmaz;
 * telefonun açılmasını engelleyebilecek paketler bilerek eklenmemiştir.
 * Manifestteki <queries> listesi bununla aynı olmalıdır (birim testi denetler).
 */
object Debloat {
    private fun g(p: String, a: String, tr: String, en: String) = Bloat(p, a, Risk.GUVENLI, tr, en)
    private fun d(p: String, a: String, tr: String, en: String) = Bloat(p, a, Risk.DIKKAT, tr, en)

    val liste = listOf(
        g("com.miui.analytics", "MIUI Analytics", "Kullanım verisi toplar.", "Collects usage data."),
        g("com.miui.msa.global", "MSA (reklam)", "Sistem uygulamalarındaki reklamları gösterir.", "Serves ads in system apps."),
        g("com.miui.hybrid", "Quick Apps", "Kurulumsuz uygulama altyapısı.", "Instant app runtime."),
        g("com.miui.bugreport", "Hizmetler ve geri bildirim", "Xiaomi'ye hata bildirimi.", "Feedback to Xiaomi."),
        g("com.miui.yellowpage", "Sarı Sayfalar", "İşletme rehberi.", "Business directory."),
        g("com.miui.videoplayer", "Mi Video", "Video oynatıcı ve reklamlı içerik.", "Video player with ads."),
        g("com.miui.player", "Mi Müzik", "Müzik çalar.", "Music player."),
        g("com.miui.android.fashiongallery", "Duvar kağıdı döngüsü", "Kilit ekranında reklamlı görseller.", "Lock screen wallpaper carousel."),
        g("com.miui.miservice", "Mi Servis", "Servis ve destek uygulaması.", "Service and support app."),
        g("com.miui.compass", "Pusula", "Xiaomi pusulası.", "Xiaomi compass."),
        g("com.miui.fm", "FM radyo", "Radyo uygulaması.", "Radio app."),
        g("com.miui.phrase", "Sık kullanılanlar", "Hazır metinler.", "Frequent phrases."),
        g("com.miui.touchassistant", "Hızlı top", "Ekran üstü kısayol topu.", "Floating quick ball."),
        d("com.miui.cleanmaster", "Temizleyici", "Güvenlik uygulamasındaki temizlik bölümü.", "Cleaner inside Security."),
        d("com.miui.gallery", "Galeri", "Kamera önizlemesi bunu kullanır; önce başka galeri kurun.", "Camera preview uses it; install another gallery first."),
        d("com.miui.notes", "Notlar", "Yedeklemediğiniz notlar silinir.", "Unsynced notes are lost."),
        d("com.miui.weather2", "Hava durumu", "Ana ekran hava durumu bileşenini etkiler.", "Affects the weather widget."),
        d("com.miui.calculator", "Hesap makinesi", "Hesap makinesi uygulaması.", "Calculator app."),
        d("com.miui.cloudservice", "Xiaomi Cloud", "Yedekleme ve cihaz bulmayı etkileyebilir.", "May affect backup and Find Device."),
        d("com.miui.cloudbackup", "Bulut yedekleme", "Xiaomi Cloud yedekleri durur.", "Stops Xiaomi Cloud backups."),
        d("com.miui.screenrecorder", "Ekran kaydedici", "Ekran kaydı özelliği gider.", "Removes screen recording."),
        g("com.mi.globalbrowser", "Mi Tarayıcı", "İnternet tarayıcısı; yerine başka tarayıcı kurulu olsun.", "Browser; have another one installed."),
        g("com.xiaomi.glgm", "Oyunlar", "Oyun mağazası.", "Games store."),
        g("com.xiaomi.mipicks", "GetApps", "Xiaomi uygulama mağazası. Xiaomi sistem uygulamaları buradan güncellenir.", "Xiaomi app store; updates Xiaomi system apps."),
        g("com.xiaomi.payment", "Mi Ödeme", "Xiaomi ödeme altyapısı.", "Xiaomi payment service."),
        g("com.mipay.wallet.in", "Mi Pay", "Yalnızca Hindistan'da çalışır.", "India only."),
        d("com.xiaomi.midrop", "ShareMe", "Cihazlar arası dosya gönderme.", "Nearby file transfer."),
        d("com.xiaomi.scanner", "Tarayıcı", "QR ve belge tarayıcı.", "QR and document scanner."),
        d("com.xiaomi.joyose", "Joyose", "Oyun performans ayarları; bazı modellerde ısınmayı etkiler.", "Game tuning; may affect thermals."),
        d("com.xiaomi.mi_connect_service", "Mi Connect", "Cihazlar arası bağlantı.", "Cross-device connectivity."),

        g("com.facebook.appmanager", "Facebook App Manager", "Facebook'u arka planda günceller.", "Updates Facebook in background."),
        g("com.facebook.services", "Facebook Services", "Ön yüklü Facebook hizmeti.", "Preloaded Facebook service."),
        g("com.facebook.system", "Facebook App Installer", "Ön yüklü kurulum hizmeti.", "Preloaded installer."),
        g("com.facebook.katana", "Facebook", "Facebook uygulaması.", "Facebook app."),
        g("com.netflix.partner.activation", "Netflix etkinleştirme", "Ön yükleme ortaklığı.", "Partner activation."),
        g("com.netflix.mediaclient", "Netflix", "Netflix uygulaması.", "Netflix app."),
        g("com.booking", "Booking.com", "Ön yüklü uygulama.", "Preloaded app."),
        g("com.amazon.mShop.android.shopping", "Amazon", "Ön yüklü alışveriş uygulaması.", "Preloaded shopping app."),
        g("com.amazon.appmanager", "Amazon App Manager", "Amazon uygulamalarını yönetir.", "Manages Amazon apps."),
        g("com.linkedin.android", "LinkedIn", "Ön yüklü uygulama.", "Preloaded app."),
        g("com.microsoft.skydrive", "OneDrive", "Microsoft bulut depolama.", "Microsoft cloud storage."),
        g("com.spotify.music", "Spotify", "Ön yüklü müzik uygulaması.", "Preloaded music app."),

        g("com.google.android.apps.tachyon", "Google Meet", "Görüntülü görüşme.", "Video calls."),
        g("com.google.android.videos", "Google TV", "Film ve dizi mağazası.", "Movies and shows."),
        g("com.google.android.apps.youtube.music", "YouTube Music", "Müzik uygulaması.", "Music app."),
        g("com.google.android.apps.magazines", "Google Haberler", "Haber uygulaması.", "News app."),
        g("com.google.android.apps.subscriptions.red", "Google One", "Google depolama aboneliği.", "Google storage subscription."),
        g("com.google.android.feedback", "Market Feedback", "Hata bildirimi.", "Crash feedback."),
        d("com.google.android.apps.docs", "Google Drive", "Yedeklere erişim için gerekebilir.", "May be needed to access backups."),
        d("com.google.android.apps.wellbeing", "Dijital Denge", "Ekran süresi sınırları kapanır.", "Disables screen time limits."),
        d("com.google.android.projection.gearhead", "Android Auto", "Araç bağlantısı çalışmaz.", "Car connection stops working."),
        d("com.google.android.marvin.talkback", "TalkBack", "Ekran okuyucu; görme engelli kullanıcılar için gereklidir.", "Screen reader; essential for blind users."),

        g("com.samsung.android.bixby.agent", "Bixby Voice", "Samsung sesli asistan.", "Samsung voice assistant."),
        g("com.samsung.android.bixby.wakeup", "Bixby uyandırma", "'Hi Bixby' dinleyicisi.", "'Hi Bixby' listener."),
        g("com.samsung.android.visionintelligence", "Bixby Vision", "Kamerayla nesne tanıma.", "Camera recognition."),
        g("com.samsung.android.app.spage", "Samsung Free", "Ana ekran haber sayfası.", "Home screen news page."),
        g("com.samsung.android.game.gamehome", "Game Launcher", "Oyun klasörü.", "Game folder."),
        g("com.samsung.android.arzone", "AR Zone", "Artırılmış gerçeklik araçları.", "AR tools."),
        g("com.samsung.android.aremoji", "AR Emoji", "AR emoji oluşturucu.", "AR emoji maker."),
        g("com.samsung.android.tvplus", "Samsung TV Plus", "Ücretsiz TV yayını.", "Free TV streaming."),
        g("com.samsung.android.voc", "Samsung Members", "Destek ve topluluk.", "Support and community."),
        g("com.samsung.android.kidsinstaller", "Çocuk Modu kurucu", "Samsung Kids.", "Samsung Kids."),
        d("com.sec.android.app.sbrowser", "Samsung İnternet", "Tarayıcı; yer imleri silinir.", "Browser; bookmarks are lost."),
        d("com.samsung.android.spay", "Samsung Wallet", "Kart ve ödeme uygulaması.", "Cards and payments."),
        d("com.samsung.android.app.tips", "İpuçları", "Kullanım ipuçları.", "Usage tips."),
        d("com.samsung.android.mobileservice", "Samsung Experience Service", "Samsung hesabı özelliklerini etkiler.", "Affects Samsung account features."),

        g("com.heytap.browser", "HeyTap Tarayıcı", "Oppo/Realme tarayıcısı.", "Oppo/Realme browser."),
        g("com.heytap.market", "App Market", "Oppo/Realme mağazası.", "Oppo/Realme store."),
        g("com.heytap.cloud", "HeyTap Cloud", "Oppo bulut hizmeti.", "Oppo cloud service."),
        g("com.coloros.video", "Video", "ColorOS video oynatıcı.", "ColorOS video player."),
        g("com.realmecomm.app", "realme Community", "Topluluk uygulaması.", "Community app."),
        g("com.vivo.browser", "Vivo Tarayıcı", "Vivo tarayıcısı.", "Vivo browser."),
        g("com.transsnet.store", "Palm Store", "Tecno/Infinix mağazası.", "Tecno/Infinix store."),
        g("com.huawei.browser", "Huawei Tarayıcı", "Huawei tarayıcısı.", "Huawei browser."),
    )

    private val adlar = liste.associateBy { it.paket }
    fun izinli(paket: String) = paket in adlar

    fun durum(ctx: Context, p: String): PaketDurum? = try {
        @Suppress("DEPRECATION")
        val a = ctx.packageManager.getApplicationInfo(p, PackageManager.MATCH_UNINSTALLED_PACKAGES or PackageManager.MATCH_DISABLED_COMPONENTS)
        when {
            a.flags and ApplicationInfo.FLAG_INSTALLED == 0 -> PaketDurum.KALDIRILMIS
            !a.enabled -> PaketDurum.DONUK
            else -> PaketDurum.KURULU
        }
    } catch (_: Exception) { null }

    fun cihazdakiler(ctx: Context): List<Pair<Bloat, PaketDurum>> = liste.mapNotNull { b -> durum(ctx, b.paket)?.let { b to it } }
        .sortedWith(compareBy({ it.second.ordinal }, { it.first.risk }, { it.first.ad }))

    fun riskAdi(r: Risk) = if (r == Risk.GUVENLI) t("Güvenli", "Safe") else t("Dikkat", "Caution")
    fun adbKomutu(p: String, kaldir: Boolean) = if (kaldir) "adb shell pm uninstall -k --user 0 $p" else "adb shell cmd package install-existing --user 0 $p"
}
