package com.tkbilgin.rontgen.veri

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.Settings
import com.tkbilgin.rontgen.t

data class GizliAyar(val grup: Int, val tr: String, val en: String, val niyetler: List<Intent>) {
    val ad get() = t(tr, en)
}

/** Yalnızca bu cihazda gerçekten açılabilen ekranlar gösterilir. */
object GizliAyarlar {
    val gruplar get() = listOf(t("Pil ve güç", "Battery and power"), t("Ağ ve SIM", "Network and SIM"), t("Ekran ve ses", "Display and sound"), t("Uygulama ve izinler", "Apps and permissions"), t("Sistem ve geliştirici", "System and developer"), t("Xiaomi / HyperOS", "Xiaomi / HyperOS"), t("Samsung ve diğerleri", "Samsung and others"))

    private fun e(a: String) = Intent(a)
    private fun p(ctx: Context, a: String) = Intent(a, Uri.fromParts("package", ctx.packageName, null))
    private fun c(paket: String, sinif: String) = Intent().setComponent(ComponentName(paket, if (sinif.startsWith(".")) paket + sinif else sinif))
    private fun a(sinif: String) = c("com.android.settings", "com.android.settings.Settings\$$sinif")

    fun hepsi(ctx: Context): List<GizliAyar> = buildList {
        fun x(g: Int, tr: String, en: String, vararg n: Intent) = add(GizliAyar(g, tr, en, n.toList()))
        x(0, "Pil kullanımı", "Battery usage", e(Intent.ACTION_POWER_USAGE_SUMMARY))
        x(0, "Pil optimizasyonu dışındakiler", "Battery optimisation list", e(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
        x(0, "Pil tasarrufu", "Battery saver", e(Settings.ACTION_BATTERY_SAVER_SETTINGS))
        x(0, "Yüksek güç kullanan uygulamalar", "High power apps", a("HighPowerApplicationsActivity"))
        x(1, "Telefon bilgisi (RadioInfo)", "Phone info (RadioInfo)", c("com.android.phone", "com.android.phone.settings.RadioInfo"), c("com.android.settings", ".RadioInfo"))
        x(1, "APN ayarları", "APN settings", e(Settings.ACTION_APN_SETTINGS))
        x(1, "Veri kullanımı", "Data usage", e(Settings.ACTION_DATA_USAGE_SETTINGS))
        x(1, "Sınırsız veri kullanan uygulamalar", "Unrestricted data apps", a("DataSaverSummaryActivity"))
        x(1, "Mobil operatör seçimi", "Network operators", e(Settings.ACTION_NETWORK_OPERATOR_SETTINGS))
        x(1, "Wi-Fi ayrıntıları", "Advanced Wi-Fi", e(Settings.ACTION_WIFI_IP_SETTINGS), e(Settings.ACTION_WIFI_SETTINGS))
        x(1, "VPN", "VPN", e(Settings.ACTION_VPN_SETTINGS))
        x(1, "NFC", "NFC", e(Settings.ACTION_NFC_SETTINGS))
        x(1, "Temassız ödeme uygulaması", "Contactless payment app", e(Settings.ACTION_NFC_PAYMENT_SETTINGS))
        x(1, "Ekran yansıtma", "Cast", e(Settings.ACTION_CAST_SETTINGS))
        x(2, "Ekran ayarları", "Display", e(Settings.ACTION_DISPLAY_SETTINGS))
        x(2, "Gece ışığı", "Night light", e(Settings.ACTION_NIGHT_DISPLAY_SETTINGS))
        x(2, "Koyu tema zamanlaması", "Dark theme schedule", a("DarkThemeSettingsActivity"))
        x(2, "Ekran koruyucu", "Screen saver", e(Settings.ACTION_DREAM_SETTINGS))
        x(2, "Ses ayarları", "Sound", e(Settings.ACTION_SOUND_SETTINGS))
        x(2, "Rahatsız etme istisnaları", "Do not disturb access", e(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
        x(2, "Altyazı", "Captions", e(Settings.ACTION_CAPTIONING_SETTINGS))
        x(3, "Bildirim geçmişi", "Notification history", a("NotificationHistoryActivity"), a("NotificationStationActivity"))
        x(3, "Bildirimlere erişen uygulamalar", "Notification access", e(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
        x(3, "Kullanım verisine erişenler", "Usage access", e(Settings.ACTION_USAGE_ACCESS_SETTINGS))
        x(3, "Üstte gösterme izni", "Display over other apps", e(Settings.ACTION_MANAGE_OVERLAY_PERMISSION))
        x(3, "Sistem ayarını değiştirebilenler", "Modify system settings", e(Settings.ACTION_MANAGE_WRITE_SETTINGS))
        x(3, "Bilinmeyen kaynaklar", "Install unknown apps", e(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES))
        x(3, "Tüm dosyalara erişenler", "All files access", e("android.settings.MANAGE_ALL_FILES_ACCESS_PERMISSION"))
        x(3, "Tam zamanlı alarm izni", "Exact alarms", e("android.settings.REQUEST_SCHEDULE_EXACT_ALARM"), a("AlarmsAndRemindersActivity"))
        x(3, "Erişilebilirlik hizmetleri", "Accessibility services", e(Settings.ACTION_ACCESSIBILITY_SETTINGS))
        x(3, "Cihaz yöneticileri", "Device admin apps", c("com.android.settings", ".DeviceAdminSettings"), a("DeviceAdminSettingsActivity"))
        x(3, "Varsayılan uygulamalar", "Default apps", e(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS))
        x(3, "Tüm uygulamalar", "All apps", e(Settings.ACTION_MANAGE_ALL_APPLICATIONS_SETTINGS))
        x(3, "Bu uygulamanın bilgisi", "This app's info", p(ctx, Settings.ACTION_APPLICATION_DETAILS_SETTINGS))
        x(4, "Test menüsü", "Testing menu", a("TestingSettingsActivity"), c("com.android.settings", ".TestingSettings"))
        x(4, "Geliştirici seçenekleri", "Developer options", e(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))
        x(4, "Çalışan hizmetler", "Running services", a("DevRunningServicesActivity"), a("RunningServicesActivity"))
        x(4, "WebView seçimi", "WebView implementation", e("android.settings.WEBVIEW_SETTINGS"))
        x(4, "Bellek kullanımı", "Memory usage", a("MemorySettingsActivity"), a("AppMemoryUsageActivity"))
        x(4, "Kullanıcı sözlüğü", "User dictionary", e(Settings.ACTION_USER_DICTIONARY_SETTINGS))
        x(4, "Güvenilen kimlikler", "Trusted credentials", e("com.android.settings.TRUSTED_CREDENTIALS_USER"), a("TrustedCredentialsSettingsActivity"))
        x(4, "Sistem güncellemesi", "System update", e("android.settings.SYSTEM_UPDATE_SETTINGS"))
        x(4, "Depolama", "Storage", e(Settings.ACTION_INTERNAL_STORAGE_SETTINGS))
        x(4, "Yazdırma", "Printing", e(Settings.ACTION_PRINT_SETTINGS))
        x(4, "Ayar içinde arama", "Search in settings", e("android.settings.APP_SEARCH_SETTINGS"))
        x(4, "Cihaz hakkında", "About phone", e(Settings.ACTION_DEVICE_INFO_SETTINGS))
        val sc = "com.miui.securitycenter"
        x(5, "Otomatik başlatma", "Autostart", c(sc, "com.miui.permcenter.autostart.AutoStartManagementActivity"))
        x(5, "Diğer izinler", "Other permissions", c(sc, "com.miui.permcenter.permissions.PermissionsEditorActivity"), c(sc, "com.miui.permcenter.permissions.AppPermissionsEditorActivity"))
        x(5, "Güvenlik merkezi", "Security centre", c(sc, "com.miui.securityscan.MainActivity"))
        x(5, "Pil ve performans", "Battery and performance", c(sc, "com.miui.powercenter.PowerMainActivity"), c(sc, "com.miui.powercenter.PowerCenter"))
        x(5, "Oyun hızlandırma", "Game turbo", c(sc, "com.miui.gamebooster.ui.GameBoosterMainActivity"))
        x(5, "Ağ yardımcısı", "Data usage helper", c("com.miui.securitycenter", "com.miui.networkassistant.ui.NetworkAssistantActivity"))
        x(5, "Sistem güncelleyici", "System updater", c("com.android.updater", ".UpdateActivity"), c("com.android.updater", ".MainActivity"))
        x(5, "Uygulama pil sınırları", "App battery limits", c("com.miui.powerkeeper", ".ui.HiddenAppsConfigActivity"), c("com.miui.powerkeeper", ".ui.HiddenAppsContainerManagementActivity"))
        x(5, "Mühendis testi (CIT)", "Engineer test (CIT)", c("com.miui.cit", ".home.HomeActivity"), c("com.miui.cit", ".CitLauncherActivity"))
        x(6, "Samsung cihaz bakımı", "Samsung device care", c("com.samsung.android.lool", "com.samsung.android.sm.ui.ScoreBoardActivity"), c("com.samsung.android.lool", "com.samsung.android.sm.battery.ui.BatteryActivity"))
        x(6, "Samsung kenar panelleri", "Samsung edge panels", c("com.samsung.android.app.cocktailbarservice", "com.samsung.android.app.cocktailbarservice.settings.EdgePanels"))
        x(6, "Huawei otomatik başlatma", "Huawei startup manager", c("com.huawei.systemmanager", ".startupmgr.ui.StartupNormalAppListActivity"))
        x(6, "Oppo / Realme otomatik başlatma", "Oppo / Realme startup manager", c("com.coloros.safecenter", ".startupapp.StartupAppListActivity"), c("com.oplus.safecenter", ".startupapp.view.StartupAppListActivity"))
        x(6, "Vivo arka plan izinleri", "Vivo background permissions", c("com.vivo.permissionmanager", ".activity.BgStartUpManagerActivity"))
        x(6, "OnePlus otomatik başlatma", "OnePlus startup manager", c("com.oneplus.security", ".chainlaunch.view.ChainLaunchAppListActivity"))
    }

    fun acilabilir(ctx: Context, i: Intent): Boolean = try {
        val r = ctx.packageManager.resolveActivity(i, 0)?.activityInfo
        r != null && r.exported && r.enabled && (r.permission == null || ctx.checkSelfPermission(r.permission) == PackageManager.PERMISSION_GRANTED)
    } catch (_: Throwable) { false }

    fun uygunlar(ctx: Context): List<Pair<GizliAyar, Intent>> = hepsi(ctx).mapNotNull { a -> a.niyetler.firstOrNull { acilabilir(ctx, it) }?.let { a to it } }
}

data class Kod(val kod: String, val tr: String, val en: String, val dikkat: Boolean = false)
data class KodGrubu(val ad: String, val kodlar: List<Kod>)

object GizliKodlar {
    val gruplar = listOf(
        KodGrubu("Android", listOf(
            Kod("*#06#", "IMEI numarasını gösterir", "Shows the IMEI"), Kod("*#*#4636#*#*", "Telefon, pil ve kullanım bilgisi", "Phone, battery and usage info"),
            Kod("*#*#225#*#*", "Takvim kayıt bilgisi", "Calendar storage info"), Kod("*#*#426#*#*", "Google bildirim (FCM) tanılama", "Google push (FCM) diagnostics"),
            Kod("*#*#759#*#*", "Google ortak kurulum bilgisi", "Google partner setup info"))),
        KodGrubu("Xiaomi / Redmi / POCO", listOf(
            Kod("*#*#6484#*#*", "Donanım test menüsü (CIT)", "Hardware test menu (CIT)"), Kod("*#*#64663#*#*", "Donanım testi (eski modeller)", "Hardware test (older models)"),
            Kod("*#*#284#*#*", "Hata raporu (bugreport) oluşturur", "Creates a bug report"), Kod("*#*#726633#*#*", "5G ağ seçeneği", "5G network toggle"),
            Kod("*#*#86583#*#*", "VoLTE operatör denetimini aç/kapat", "Toggle VoLTE carrier check"), Kod("*#*#869434#*#*", "VoWiFi operatör denetimi (modele göre)", "VoWiFi carrier check (model dependent)"),
            Kod("*#*#717717#*#*", "Diag (USB tanılama) modu", "Diag (USB diagnostics) mode", true))),
        KodGrubu("Samsung", listOf(
            Kod("*#0*#", "Donanım test menüsü", "Hardware test menu"), Kod("*#1234#", "Yazılım sürümü", "Firmware version"), Kod("*#0228#", "Pil durumu", "Battery status"),
            Kod("*#0011#", "Şebeke servis bilgisi", "Network service info"), Kod("*#9900#", "Sistem kayıtları (SysDump)", "System logs (SysDump)", true), Kod("*#0808#", "USB ayarları", "USB settings", true))),
        KodGrubu("Oppo / Realme / OnePlus", listOf(
            Kod("*#899#", "Mühendis modu", "Engineer mode"), Kod("*#6776#", "Yazılım sürümü", "Firmware version"), Kod("*#800#", "Geri bildirim ve kayıt", "Feedback and logs"), Kod("*#888#", "Anakart seri no", "Board serial number"))),
        KodGrubu("Huawei / Honor", listOf(Kod("*#*#2846579#*#*", "Proje menüsü", "Project menu", true), Kod("*#*#6130#*#*", "Test menüsü", "Test menu"))),
        KodGrubu("Vivo", listOf(Kod("*#558#", "Mühendis modu", "Engineer mode"))),
        KodGrubu("Motorola", listOf(Kod("*#*#2486#*#*", "Donanım testi (CQA)", "Hardware test (CQA)"))),
        KodGrubu("Sony", listOf(Kod("*#*#7378423#*#*", "Servis menüsü", "Service menu"))),
        KodGrubu("GSM", listOf(
            Kod("*#21#", "Arama yönlendirme durumu", "Call forwarding status"), Kod("*#62#", "Ulaşılamayınca yönlendirme", "Forwarding when unreachable"), Kod("*#67#", "Meşgulken yönlendirme", "Forwarding when busy"),
            Kod("##002#", "Tüm yönlendirmeleri kapatır", "Cancels all call forwarding", true), Kod("*#43#", "Arama bekletme durumu", "Call waiting status"), Kod("*#31#", "Numara gizleme durumu", "Caller ID status"))),
    )
}
