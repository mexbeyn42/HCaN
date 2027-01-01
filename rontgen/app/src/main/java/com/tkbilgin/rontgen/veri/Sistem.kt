package com.tkbilgin.rontgen.veri

import android.content.Context
import android.os.Build
import android.os.SystemClock
import android.provider.Settings
import android.webkit.WebView
import com.tkbilgin.rontgen.Dil
import com.tkbilgin.rontgen.t
import java.text.DateFormat
import java.util.Date
import java.util.TimeZone

/** MIUI/HyperOS sürüm kodu: OS2.0.6.0.VNAMIXM -> Android 15, cihaz NA, bölge MI (Global). */
data class RomKodu(val android: Int?, val cihaz: String, val bolge: String, val dagitim: String)

object Sistem {
    private val ANDROID = mapOf('W' to 16, 'V' to 15, 'U' to 14, 'T' to 13, 'S' to 12, 'R' to 11, 'Q' to 10, 'P' to 9, 'O' to 8, 'N' to 7)
    private val BOLGE = mapOf("MI" to "Global", "CN" to "Çin|China", "TR" to "Türkiye|Turkey", "EU" to "Avrupa (EEA)|Europe (EEA)", "RU" to "Rusya|Russia", "IN" to "Hindistan|India",
        "ID" to "Endonezya|Indonesia", "TW" to "Tayvan|Taiwan", "JP" to "Japonya|Japan", "KR" to "Kore|Korea", "LM" to "Latin Amerika|Latin America", "CL" to "Şili|Chile", "MX" to "Meksika|Mexico", "ZA" to "Güney Afrika|South Africa", "GT" to "Guatemala|Guatemala", "DC" to "Çin (operatör)|China (carrier)")

    fun romKodu(surum: String): RomKodu? {
        val k = surum.substringAfterLast('.').uppercase()
        if (!Regex("[A-Z]{7}").matches(k)) return null
        return RomKodu(ANDROID[k[0]], k.substring(1, 3), k.substring(3, 5), k.substring(5, 7))
    }
    fun bolgeAdi(b: String): String = BOLGE[b]?.split('|')?.let { if (Dil.turkce) it.first() else it.last() } ?: b

    val xiaomi: Boolean get() = Build.MANUFACTURER.equals("Xiaomi", true) || Build.BRAND.lowercase() in listOf("xiaomi", "redmi", "poco")

    fun miuiSurum(): String = Prop.ilk("ro.mi.os.version.incremental", "ro.build.version.incremental")

    /** Üretici arayüzünün adı ve sürümü. */
    fun arayuz(): String? {
        Prop["ro.mi.os.version.name"].ifBlank { null }?.let { return "HyperOS " + it.removePrefix("OS") }
        Prop["ro.miui.ui.version.name"].ifBlank { null }?.let { return "MIUI " + it.removePrefix("V").let { v -> if (v.length > 2 && '.' !in v) v.dropLast(1) + "." + v.last() else v } }
        Prop["ro.build.version.oneui"].toIntOrNull()?.let { return "One UI ${it / 10000}.${it / 100 % 100}" }
        Prop.ilk("ro.build.version.oplusrom", "ro.build.version.opporom").ifBlank { null }?.let { return "ColorOS " + it.removePrefix("V") }
        Prop["ro.build.version.emui"].ifBlank { null }?.let { return it.replace('_', ' ') }
        Prop["ro.vivo.os.version"].ifBlank { null }?.let { return "Funtouch OS $it" }
        return null
    }

    fun pazarAdi(): String = Prop.ilk("ro.product.marketname", "ro.product.odm.marketname", "ro.vendor.oplus.market.name", "ro.config.marketing_name").ifBlank { Cihazlar.ad() ?: Build.MODEL }

    fun ilkAndroid(): Int? = Prop.ilk("ro.product.first_api_level", "ro.board.first_api_level").toIntOrNull()
    private val YIL = mapOf(26 to 2017, 27 to 2018, 28 to 2018, 29 to 2019, 30 to 2020, 31 to 2021, 32 to 2022, 33 to 2022, 34 to 2023, 35 to 2024, 36 to 2025)
    fun androidAdi(api: Int) = when (api) { 26 -> "8.0"; 27 -> "8.1"; 28 -> "9"; 29 -> "10"; 30 -> "11"; 31 -> "12"; 32 -> "12L"; else -> "${api - 20}" }

    fun cihazBolumleri(ctx: Context): List<Bolum> = bolumler {
        bolum(t("Kimlik", "Identity")) {
            satir(t("Pazar adı", "Market name")) { pazarAdi() }
            satir(t("Marka", "Brand")) { Build.BRAND.replaceFirstChar { it.uppercase() } }
            satir(t("Üretici", "Manufacturer")) { Build.MANUFACTURER }
            satir("Model") { Build.MODEL }
            satir(t("Kod adı", "Codename")) { Build.DEVICE }
            satir(t("Ürün", "Product")) { Build.PRODUCT }
            satir(t("Anakart", "Board")) { Build.BOARD }
            satir("SKU") { if (Build.VERSION.SDK_INT >= 31) Build.SKU else null }
            satir(t("Cihaz adı", "Device name")) { Settings.Global.getString(ctx.contentResolver, "device_name") }
        }
        bolum(t("Yaş", "Age")) {
            val a = ilkAndroid()
            satir(t("Çıkış sürümü", "Launched with")) { a?.let { "Android ${androidAdi(it)}" } }
            satir(t("Tahmini model yılı", "Estimated model year"), null, t("Telefonun ilk Android sürümünden tahmin edilir; satın alma tarihi değildir.", "Estimated from the launch Android version, not the purchase date.")) { a?.let { YIL[it] } }
            satir(t("Aldığı Android yükseltmesi", "Android upgrades received")) { a?.let { (androidAna(Build.VERSION.SDK_INT) - androidAna(it)).coerceAtLeast(0) } }
            satir(t("Yazılım tarihi", "Build date")) { DateFormat.getDateInstance(DateFormat.LONG, Dil.yerel).format(Date(Build.TIME)) }
            satir(t("Açık kalma süresi", "Uptime")) { sure(SystemClock.elapsedRealtime()) }
            satir(t("Uyanık kalma süresi", "Awake time")) { sure(SystemClock.uptimeMillis()) }
        }
    }

    private fun androidAna(api: Int) = when { api <= 27 -> 8; api <= 31 -> api - 19; api == 32 -> 12; else -> api - 20 }

    fun bolumler(ctx: Context): List<Bolum> = bolumler {
        bolum("Android") {
            satir(t("Sürüm", "Version")) { Build.VERSION.RELEASE }
            satir("API") { Build.VERSION.SDK_INT }
            satir(t("Arayüz", "Vendor UI")) { arayuz() }
            satir(t("Güvenlik yaması", "Security patch")) { Build.VERSION.SECURITY_PATCH }
            satir("Build ID") { Build.DISPLAY }
            satir(t("Artımlı sürüm", "Incremental")) { Build.VERSION.INCREMENTAL }
            satir(t("Parmak izi (fingerprint)", "Fingerprint")) { Build.FINGERPRINT }
            satir("Bootloader") { Build.BOOTLOADER }
        }
        bolum(t("Altyapı", "Internals")) {
            satir(t("Çekirdek (kernel)", "Kernel")) { System.getProperty("os.version") }
            satir("Project Treble") { Prop["ro.treble.enabled"].ifBlank { null }?.let { destek(it == "true") } }
            satir(t("Kesintisiz güncelleme (A/B)", "Seamless updates (A/B)")) { destek(Prop["ro.build.ab_update"] == "true") }
            satir(t("Dinamik bölümler", "Dynamic partitions")) { Prop["ro.boot.dynamic_partitions"].ifBlank { null }?.let { destek(it == "true") } }
            satir(t("Java sanal makinesi", "Java VM")) { "ART " + System.getProperty("java.vm.version") }
            satir(t("Bellek sayfası", "Memory page size")) { "${android.system.Os.sysconf(android.system.OsConstants._SC_PAGESIZE) / 1024} KB" }
        }
        bolum(t("Bileşenler", "Components")) {
            satir("Google Play Hizmetleri|Google Play services".split('|').let { t(it[0], it[1]) }) { Paketler.surum(ctx, "com.google.android.gms") }
            satir("Google Play Store") { Paketler.surum(ctx, "com.android.vending") }
            satir("WebView") { if (Build.VERSION.SDK_INT >= 26) WebView.getCurrentWebViewPackage()?.versionName else Paketler.surum(ctx, "com.google.android.webview") }
            satir(t("Dil", "Language")) { java.util.Locale.getDefault().toLanguageTag() }
            satir(t("Saat dilimi", "Time zone")) { TimeZone.getDefault().id }
        }
    }

    fun romBolumleri(ctx: Context): List<Bolum> = bolumler {
        bolum(t("Arayüz", "Vendor UI")) {
            satir(t("Ad", "Name")) { arayuz() ?: t("Üretici arayüzü algılanmadı", "No vendor UI detected") }
            satir(t("Sürüm", "Version")) { if (xiaomi) miuiSurum() else Build.DISPLAY }
        }
        if (xiaomi) romKodu(miuiSurum())?.let { k ->
            bolum(t("Sürüm kodunun anlamı", "What the version code means")) {
                satir("Android") { k.android }
                satir(t("Cihaz kodu", "Device code")) { k.cihaz }
                satir(t("Yazılım bölgesi", "Software region")) { "${bolgeAdi(k.bolge)} (${k.bolge})" }
                satir(t("Dağıtım", "Distribution")) { if (k.dagitim == "XM") t("Operatörsüz (serbest)", "Unlocked (no carrier)") else k.dagitim }
            }
            bolum(t("Uyum", "Consistency")) {
                val sku = Prop.ilk("ro.boot.hwc", "ro.boot.hwcountry")
                satir(t("Donanım bölgesi", "Hardware region")) { sku.ifBlank { null } }
                val cin = sku.equals("CN", true)
                if (sku.isNotBlank()) satir(t("Bölge uyumu", "Region match"), if (cin == (k.bolge == "CN")) Durum.IYI else Durum.KOTU,
                    t("Çin cihazına Global yazılım yüklenmesi, sonradan değiştirilmiş ROM işaretidir; bootloader kilitlenirse cihaz açılmayabilir.", "Global software on China hardware suggests a modified ROM; relocking the bootloader may brick it.")) {
                    if (cin == (k.bolge == "CN")) t("Uyumlu", "Matches") else t("Uyumsuz", "Mismatch") }
                satir(t("Kod adı", "Codename")) { Prop.ilk("ro.product.mod_device", "ro.product.device") }
            }
        }
    }
}
