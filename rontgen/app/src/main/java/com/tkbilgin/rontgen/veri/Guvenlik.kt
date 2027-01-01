package com.tkbilgin.rontgen.veri

import android.app.KeyguardManager
import android.app.admin.DevicePolicyManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import com.tkbilgin.rontgen.t
import java.io.File
import java.security.KeyStore
import java.time.LocalDate
import java.time.temporal.ChronoUnit

data class GuvenlikOzeti(val puan: Int, val root: Boolean, val acilis: Durum, val acilisMetin: String, val yamaAy: Int?)

object Guvenlik {
    private val SU = listOf("/system/bin/su", "/system/xbin/su", "/sbin/su", "/su/bin/su", "/system/sd/xbin/su", "/data/local/xbin/su", "/data/local/bin/su", "/vendor/bin/su", "/debug_ramdisk/su")
    private val ROOT_PAKET = listOf("com.topjohnwu.magisk", "me.weishu.kernelsu", "me.bmax.apatch", "eu.chainfire.supersu", "com.koushikdutta.superuser")

    /** Root izleri. Gizlenmiş root her zaman yakalanamaz. */
    fun rootIzleri(ctx: Context): List<String> = buildList {
        SU.filter { runCatching { File(it).exists() }.getOrDefault(false) }.forEach { add(it) }
        ROOT_PAKET.filter { Paketler.varMi(ctx, it) }.forEach { add(it) }
        if (Build.TAGS?.contains("test-keys") == true) add("test-keys")
    }

    /** Açılış kilidi: önce donanım kanıtı, yoksa sistem özelliği. */
    fun acilis(): Pair<Durum, String> {
        Dogrulama.oku()?.let { k ->
            return if (k.kilitli && k.durum == 0) Durum.IYI to t("Kilitli, orijinal yazılım", "Locked, original software")
            else if (k.kilitli) Durum.UYARI to t("Kilitli, özel anahtarlı yazılım", "Locked, custom-signed software")
            else Durum.KOTU to t("Kilidi açık", "Unlocked")
        }
        val p = Prop.ilk("ro.boot.flash.locked", "ro.boot.vbmeta.device_state").lowercase()
        return when (p) {
            "1", "locked" -> Durum.IYI to t("Kilitli", "Locked")
            "0", "unlocked" -> Durum.KOTU to t("Kilidi açık", "Unlocked")
            else -> Durum.BILGI to t("Okunamadı", "Unavailable")
        }
    }

    fun yamaAy(yama: String = Build.VERSION.SECURITY_PATCH, bugun: LocalDate = LocalDate.now()): Int? =
        runCatching { ChronoUnit.MONTHS.between(LocalDate.parse(yama), bugun).toInt().coerceAtLeast(0) }.getOrNull()

    private fun global(ctx: Context, a: String) = runCatching { Settings.Global.getInt(ctx.contentResolver, a, 0) == 1 }.getOrDefault(false)
    fun usbHata(ctx: Context) = global(ctx, Settings.Global.ADB_ENABLED)
    fun gelistirici(ctx: Context) = global(ctx, Settings.Global.DEVELOPMENT_SETTINGS_ENABLED)
    fun ekranKilidi(ctx: Context) = ctx.getSystemService(KeyguardManager::class.java)?.isDeviceSecure == true

    fun sifreli(ctx: Context) = ctx.getSystemService(DevicePolicyManager::class.java)?.storageEncryptionStatus.let {
        it == DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE || it == DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_PER_USER || it == DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_DEFAULT_KEY
    }

    /** Kullanıcının eklediği kök sertifikalar; HTTPS trafiği izlenebilir. */
    fun kullaniciSertifikalari(): Int = runCatching {
        KeyStore.getInstance("AndroidCAStore").apply { load(null) }.aliases().toList().count { it.startsWith("user:") }
    }.getOrDefault(0)

    fun emulator(): Boolean = Build.FINGERPRINT.contains("generic") || Build.HARDWARE.let { it == "ranchu" || it == "goldfish" } || Build.PRODUCT.startsWith("sdk_")

    internal fun puan(root: Boolean, acilis: Durum, yamaAy: Int?, kilit: Boolean, sifre: Boolean, usb: Boolean, sertifika: Int): Int {
        var p = 100
        if (root) p -= 30
        if (acilis == Durum.KOTU) p -= 25 else if (acilis == Durum.UYARI) p -= 10
        if (yamaAy != null) p -= if (yamaAy > 24) 25 else if (yamaAy > 12) 15 else if (yamaAy > 5) 8 else 0
        if (!kilit) p -= 15
        if (!sifre) p -= 10
        if (usb) p -= 5
        if (sertifika > 0) p -= 10
        return p.coerceIn(0, 100)
    }

    fun ozet(ctx: Context): GuvenlikOzeti {
        val r = rootIzleri(ctx).isNotEmpty(); val (d, m) = acilis(); val y = yamaAy()
        return GuvenlikOzeti(puan(r, d, y, ekranKilidi(ctx), sifreli(ctx), usbHata(ctx), kullaniciSertifikalari()), r, d, m, y)
    }

    fun bolumler(ctx: Context): List<Bolum> = bolumler {
        bolum(t("Yazılım bütünlüğü", "Software integrity")) {
            val (d, m) = acilis()
            satir("Bootloader", d, if (Dogrulama.oku() != null) t("Güvenli donanımın imzaladığı kanıttan okundu.", "Read from a hardware-signed attestation.") else null) { m }
            val iz = rootIzleri(ctx)
            satir("Root", if (iz.isEmpty()) Durum.IYI else Durum.KOTU, iz.joinToString("\n").ifBlank { null }) { if (iz.isEmpty()) t("İz bulunmadı", "No traces found") else t("${iz.size} iz bulundu", "${iz.size} trace(s) found") }
            satir(t("Doğrulanmış açılış", "Verified boot")) { Prop["ro.boot.verifiedbootstate"].let { when (it) { "green" -> t("Yeşil (orijinal)", "Green (original)"); "yellow" -> t("Sarı", "Yellow"); "orange" -> t("Turuncu", "Orange"); else -> it } } }
            val arb = Prop.ilk("ro.boot.anti", "ro.boot.rollback_index", "ro.boot.rollback")
            satir(t("Geri dönüş koruması (ARB)", "Anti-rollback (ARB)"), null, t("Daha düşük ARB değerli eski yazılım yüklemek cihazı kullanılmaz hale getirebilir.", "Flashing older firmware with a lower ARB can brick the device.")) { arb }
            satir(t("İmza türü", "Build tags"), if (Build.TAGS == "release-keys") Durum.IYI else Durum.UYARI) { Build.TAGS }
            satir(t("Yapı türü", "Build type")) { Build.TYPE }
            satir(t("Emülatör", "Emulator")) { if (emulator()) t("Evet", "Yes") else t("Hayır", "No") }
        }
        bolum(t("Koruma", "Protection")) {
            val y = yamaAy()
            satir(t("Güvenlik yaması", "Security patch"), y?.let { if (it <= 5) Durum.IYI else if (it <= 12) Durum.UYARI else Durum.KOTU }, y?.takeIf { it > 5 }?.let { t("$it aydır güncellenmemiş.", "$it months without an update.") }) { Build.VERSION.SECURITY_PATCH }
            val k = ekranKilidi(ctx)
            satir(t("Ekran kilidi", "Screen lock"), if (k) Durum.IYI else Durum.KOTU) { acikKapali(k) }
            val s = sifreli(ctx)
            satir(t("Depolama şifrelemesi", "Storage encryption"), if (s) Durum.IYI else Durum.UYARI) { acikKapali(s) }
            satir("StrongBox") { if (Build.VERSION.SDK_INT >= 28) varYok(ctx.packageManager.hasSystemFeature(PackageManager.FEATURE_STRONGBOX_KEYSTORE)) else null }
            satir(t("Parmak izi", "Fingerprint")) { varYok(ctx.packageManager.hasSystemFeature(PackageManager.FEATURE_FINGERPRINT)) }
            satir(t("Yüz tanıma", "Face unlock")) { if (Build.VERSION.SDK_INT >= 29) varYok(ctx.packageManager.hasSystemFeature(PackageManager.FEATURE_FACE)) else null }
        }
        bolum(t("Açık kapılar", "Exposure")) {
            val g = gelistirici(ctx); val u = usbHata(ctx); val c = kullaniciSertifikalari()
            satir(t("Geliştirici seçenekleri", "Developer options"), if (g) Durum.BILGI else Durum.IYI) { acikKapali(g) }
            satir(t("USB hata ayıklama", "USB debugging"), if (u) Durum.UYARI else Durum.IYI) { acikKapali(u) }
            satir(t("Sonradan eklenen sertifika", "User-added certificates"), if (c > 0) Durum.UYARI else Durum.IYI, if (c > 0) t("Tanımadığınız sertifika internet trafiğinizi izleyebilir.", "An unknown certificate can inspect your traffic.") else null) { c }
            val e = ctx.getSystemService(AccessibilityManager::class.java)?.getEnabledAccessibilityServiceList(-1).orEmpty()
            satir(t("Erişilebilirlik izni olan uygulama", "Apps with accessibility access"), if (e.isEmpty()) Durum.IYI else Durum.BILGI, e.mapNotNull { it.resolveInfo?.loadLabel(ctx.packageManager)?.toString() }.joinToString(", ").ifBlank { null }) { e.size }
        }
    }
}
