package com.tkbilgin.rontgen.veri

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.os.Build
import com.tkbilgin.rontgen.t
import java.io.File
import java.security.MessageDigest

data class Uygulama(val paket: String, val ad: String, val sistem: Boolean, val surum: String, val hedef: Int, val guncelleme: Long, val boyut: Long)
data class Etkinlik(val sinif: String, val acik: Boolean)

@Suppress("DEPRECATION")
object Paketler {
    fun bilgi(ctx: Context, p: String, bayrak: Int = 0): PackageInfo? = try { ctx.packageManager.getPackageInfo(p, bayrak) } catch (_: Throwable) { null }
    fun varMi(ctx: Context, p: String) = bilgi(ctx, p) != null
    fun surum(ctx: Context, p: String) = bilgi(ctx, p)?.versionName

    /** QUERY_ALL_PACKAGES kullanılmaz; yalnızca açılabilir uygulamalar ve manifestte adı geçenler görünür. */
    fun liste(ctx: Context): List<Uygulama> {
        val pm = ctx.packageManager
        return pm.getInstalledPackages(0).mapNotNull { p ->
            val a = p.applicationInfo ?: return@mapNotNull null
            Uygulama(p.packageName, a.loadLabel(pm).toString(), a.flags and ApplicationInfo.FLAG_SYSTEM != 0, p.versionName.orEmpty(), a.targetSdkVersion, p.lastUpdateTime, apkBoyutu(a))
        }.sortedBy { it.ad.lowercase() }
    }

    private fun apkBoyutu(a: ApplicationInfo) = (listOfNotNull(a.sourceDir) + a.splitSourceDirs.orEmpty()).sumOf { runCatching { File(it).length() }.getOrDefault(0L) }

    fun etkinlikler(ctx: Context, p: String): List<Etkinlik> = bilgi(ctx, p, PackageManager.GET_ACTIVITIES)?.activities.orEmpty().map {
        Etkinlik(it.name, it.exported && (it.permission == null || ctx.checkSelfPermission(it.permission) == PackageManager.PERMISSION_GRANTED))
    }.sortedWith(compareByDescending<Etkinlik> { it.acik }.thenBy { it.sinif })

    fun ac(ctx: Context, p: String, sinif: String): Boolean = baslat(ctx, Intent().setComponent(ComponentName(p, sinif)))
    fun baslat(ctx: Context, i: Intent): Boolean = try { ctx.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true } catch (_: Exception) { false }

    fun ayrinti(ctx: Context, p: String): List<Bolum> {
        val i = bilgi(ctx, p, PackageManager.GET_PERMISSIONS or PackageManager.GET_ACTIVITIES or PackageManager.GET_SERVICES or PackageManager.GET_RECEIVERS) ?: return emptyList()
        val a = i.applicationInfo ?: return emptyList()
        return bolumler {
            bolum(t("Uygulama", "App")) {
                satir(t("Paket", "Package")) { p }
                satir(t("Sürüm", "Version")) { i.versionName }
                satir(t("Hedef / asgari API", "Target / min API")) { "${a.targetSdkVersion} / ${a.minSdkVersion}" }
                satir(t("APK boyutu", "APK size")) { boyut(apkBoyutu(a)) }
                satir(t("İlk kurulum", "First installed")) { tarih(i.firstInstallTime) }
                satir(t("Son güncelleme", "Last updated")) { tarih(i.lastUpdateTime) }
                satir(t("Kaynağı", "Installed by")) { kuran(ctx, p) }
                satir(t("Servis / alıcı", "Services / receivers")) { "${i.services?.size ?: 0} / ${i.receivers?.size ?: 0}" }
                satir(t("İmza (SHA-256)", "Signature (SHA-256)")) { imza(ctx, p) }
            }
            bolum(t("Verilmiş izinler", "Granted permissions")) {
                i.requestedPermissions.orEmpty().forEachIndexed { n, z ->
                    if ((i.requestedPermissionsFlags?.getOrNull(n) ?: 0) and PackageInfo.REQUESTED_PERMISSION_GRANTED != 0 && z in HASSAS) satir(z.substringAfterLast('.'), Durum.UYARI) { HASSAS[z]?.let { t(it.first, it.second) } }
                }
            }
        }
    }

    fun tarih(ms: Long): String = java.text.DateFormat.getDateInstance(java.text.DateFormat.MEDIUM, com.tkbilgin.rontgen.Dil.yerel).format(java.util.Date(ms))

    private fun kuran(ctx: Context, p: String): String? = (if (Build.VERSION.SDK_INT >= 30) ctx.packageManager.getInstallSourceInfo(p).installingPackageName else ctx.packageManager.getInstallerPackageName(p))
        ?.let { if (it == "com.android.vending") "Google Play" else it }

    private fun imza(ctx: Context, p: String): String? {
        val s = if (Build.VERSION.SDK_INT >= 28) bilgi(ctx, p, PackageManager.GET_SIGNING_CERTIFICATES)?.signingInfo?.apkContentsSigners else bilgi(ctx, p, PackageManager.GET_SIGNATURES)?.signatures
        return s?.firstOrNull()?.let { MessageDigest.getInstance("SHA-256").digest(it.toByteArray()).joinToString(":") { b -> "%02X".format(b) } }
    }

    private val HASSAS = mapOf("CAMERA" to ("Kamera" to "Camera"), "RECORD_AUDIO" to ("Mikrofon" to "Microphone"), "ACCESS_FINE_LOCATION" to ("Kesin konum" to "Precise location"), "ACCESS_BACKGROUND_LOCATION" to ("Arka planda konum" to "Background location"),
        "READ_CONTACTS" to ("Rehber" to "Contacts"), "READ_SMS" to ("SMS okuma" to "Read SMS"), "SEND_SMS" to ("SMS gönderme" to "Send SMS"), "READ_CALL_LOG" to ("Arama kaydı" to "Call log"), "READ_PHONE_STATE" to ("Telefon durumu" to "Phone state"),
        "CALL_PHONE" to ("Arama yapma" to "Place calls"), "READ_CALENDAR" to ("Takvim" to "Calendar"), "READ_MEDIA_IMAGES" to ("Fotoğraflar" to "Photos"), "READ_MEDIA_VIDEO" to ("Videolar" to "Videos"), "READ_EXTERNAL_STORAGE" to ("Dosyalar" to "Files"),
        "MANAGE_EXTERNAL_STORAGE" to ("Tüm dosyalar" to "All files"), "SYSTEM_ALERT_WINDOW" to ("Üstte gösterme" to "Draw over apps"), "BODY_SENSORS" to ("Vücut sensörleri" to "Body sensors"), "ACTIVITY_RECOGNITION" to ("Fiziksel etkinlik" to "Physical activity"))
        .mapKeys { "android.permission." + it.key }
}
