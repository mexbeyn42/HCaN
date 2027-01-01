package com.tkbilgin.rontgen.veri

import android.annotation.SuppressLint
import android.app.ActivityManager
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.ImageFormat
import android.hardware.Sensor
import android.hardware.SensorManager
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.hardware.display.DisplayManager
import android.media.MediaDrm
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.wifi.ScanResult
import android.net.wifi.WifiInfo
import android.net.wifi.WifiManager
import android.os.Build
import android.os.Environment
import android.os.StatFs
import android.os.storage.StorageManager
import android.telephony.TelephonyManager
import android.util.DisplayMetrics
import android.view.Display
import com.tkbilgin.rontgen.t
import java.net.Inet4Address
import java.util.UUID
import kotlin.math.hypot
import kotlin.math.roundToInt

object Bellek {
    fun ram(ctx: Context) = ActivityManager.MemoryInfo().also { ctx.getSystemService(ActivityManager::class.java).getMemoryInfo(it) }

    /** Kullanıcıya etiketteki kapasite: 7,4 GB görünen bellek 8 GB'tır. */
    fun etiket(bayt: Long, adimlar: List<Int>): Int = (bayt / 1073741824.0).let { g -> adimlar.firstOrNull { it >= g * 0.98 } ?: g.roundToInt() }
    val RAM = listOf(1, 2, 3, 4, 6, 8, 12, 16, 18, 20, 24, 32)
    val DEPO = listOf(8, 16, 32, 64, 128, 256, 512, 1024, 2048)

    fun depo(): Pair<Long, Long> = StatFs(Environment.getDataDirectory().path).let { it.totalBytes to it.availableBytes }

    /** Telefonun satıldığı kapasiteye en yakın değer; Android 7'de sistem bölümü hariç boyut. */
    fun depoToplam(ctx: Context): Long = (if (Build.VERSION.SDK_INT >= 26) runCatching { ctx.getSystemService(android.app.usage.StorageStatsManager::class.java).getTotalBytes(StorageManager.UUID_DEFAULT) }.getOrNull() else null) ?: depo().first

    fun depoTuru(): String? {
        val b = Prop.ilk("ro.boot.bootdevice", "ro.boot.boot_devices").lowercase()
        return if ("ufs" in b) "UFS" else if ("mmc" in b || "sdhci" in b) "eMMC" else null
    }

    /** /proc/meminfo, bayt olarak. */
    fun meminfo(): Map<String, Long> = memCoz(runCatching { java.io.File("/proc/meminfo").readText() }.getOrDefault(""))
    internal fun memCoz(s: String): Map<String, Long> = Regex("(?m)^(\\S+?):\\s+(\\d+) kB").findAll(s).associate { it.groupValues[1] to it.groupValues[2].toLong() * 1024 }

    fun bolumler(ctx: Context): List<Bolum> = bolumler {
        val m = ram(ctx)
        bolum("RAM") {
            satir(t("Kapasite", "Capacity")) { "${etiket(m.totalMem, RAM)} GB" }
            satir(t("Kullanılabilir toplam", "Usable total")) { boyut(m.totalMem) }
            satir(t("Dolu", "Used")) { "${boyut(m.totalMem - m.availMem)} (${yuzde((m.totalMem - m.availMem) * 100 / m.totalMem)})" }
            satir(t("Boş", "Free")) { boyut(m.availMem) }
            satir(t("Düşük bellek eşiği", "Low memory threshold")) { boyut(m.threshold) }
            satir(t("Uygulama başına sınır", "Per-app heap limit")) { "${ctx.getSystemService(ActivityManager::class.java).largeMemoryClass} MB" }
        }
        bolum(t("Belleğin dağılımı", "Memory breakdown")) {
            val b = meminfo()
            satir(t("Etkin kullanılan", "Active")) { b["Active"]?.let(::boyut) }
            satir(t("Etkin olmayan", "Inactive")) { b["Inactive"]?.let(::boyut) }
            satir(t("Dosya önbelleği", "File cache"), not = t("Gerekince hemen boşaltılır", "Freed instantly when needed")) { b["Cached"]?.let(::boyut) }
            satir(t("Çekirdeğin kullandığı", "Used by the kernel")) { b["Slab"]?.let { boyut(it + (b["KernelStack"] ?: 0) + (b["PageTables"] ?: 0)) } }
        }
        bolum(t("Takas alanı (zRAM, ek RAM)", "Swap (zRAM, extended RAM)")) {
            val b = meminfo(); val top = b["SwapTotal"] ?: 0; val bos = b["SwapFree"] ?: 0
            if (top > 0) { satir(t("Toplam", "Total")) { boyut(top) }; satir(t("Dolu", "Used")) { "${boyut(top - bos)} (${yuzde((top - bos) * 100 / top)})" } }
        }
        bolum(t("Dahili depolama", "Internal storage")) {
            val (top, bos) = depo()
            satir(t("Kapasite", "Capacity")) { "${etiket(depoToplam(ctx), DEPO)} GB" }
            satir(t("Dolu", "Used")) { "${boyut(top - bos, 1000)} (${yuzde((top - bos) * 100 / top)})" }
            satir(t("Boş", "Free"), if (bos < top / 10) Durum.UYARI else null) { boyut(bos, 1000) }
            satir(t("Bellek türü", "Storage type")) { depoTuru() }
            satir(t("Dosya sistemi", "File system")) { java.io.File("/proc/mounts").useLines { l -> l.map { it.split(' ') }.firstOrNull { it.getOrNull(1) == "/data" }?.get(2) } }
        }
        ctx.getExternalFilesDirs(null).filterNotNull().filter { Environment.isExternalStorageRemovable(it) }.forEach { f ->
            bolum(t("SD kart", "SD card")) {
                val s = StatFs(f.path)
                satir(t("Kapasite", "Capacity")) { boyut(s.totalBytes, 1000) }
                satir(t("Boş", "Free")) { boyut(s.availableBytes, 1000) }
            }
        }
    }
}

object Ekran {
    fun ekran(ctx: Context): Display = ctx.getSystemService(DisplayManager::class.java).getDisplay(Display.DEFAULT_DISPLAY)

    @Suppress("DEPRECATION")
    fun bolumler(ctx: Context): List<Bolum> = bolumler {
        val d = ekran(ctx)
        val dm = DisplayMetrics().also { d.getRealMetrics(it) }
        bolum(t("Panel", "Panel")) {
            satir(t("Çözünürlük", "Resolution")) { d.mode.let { "${minOf(it.physicalWidth, it.physicalHeight)} × ${maxOf(it.physicalWidth, it.physicalHeight)}" } }
            satir(t("Boyut (yaklaşık)", "Size (approx.)")) { hypot(dm.widthPixels / dm.xdpi, dm.heightPixels / dm.ydpi).takeIf { it in 2f..20f }?.let { sayi(it.toDouble()) + " " + t("inç", "in") } }
            satir(t("Piksel yoğunluğu", "Pixel density")) { "${dm.xdpi.roundToInt()} ppi" }
            satir(t("Yazılım yoğunluğu", "Software density")) { "${dm.densityDpi} dpi" }
        }
        bolum(t("Yenileme", "Refresh")) {
            satir(t("Şu an", "Current")) { "${d.refreshRate.roundToInt()} Hz" }
            satir(t("Desteklenen", "Supported")) { d.supportedModes.map { it.refreshRate.roundToInt() }.distinct().sorted().joinToString(", ") { "$it Hz" } }
        }
        bolum(t("Renk ve HDR", "Colour and HDR")) {
            satir("HDR") { destek(hdr(d).isNotEmpty()) }
            satir(t("HDR biçimleri", "HDR formats")) { hdr(d).joinToString(", ") }
            satir(t("Geniş renk gamı", "Wide colour gamut")) { destek((Build.VERSION.SDK_INT >= 26 && d.isWideColorGamut)) }
            satir(t("Azami parlaklık (bildirilen)", "Peak brightness (reported)")) { d.hdrCapabilities?.desiredMaxLuminance?.takeIf { it > 0 }?.let { "${it.roundToInt()} nit" } }
        }
    }

    /** Ekranın kısa kenarı, yaklaşık milimetre. */
    @Suppress("DEPRECATION")
    fun genislikMm(ctx: Context): Int? = runCatching { DisplayMetrics().also { ekran(ctx).getRealMetrics(it) }.let { minOf(it.widthPixels / it.xdpi, it.heightPixels / it.ydpi) * 25.4f }.takeIf { it in 30f..300f }?.roundToInt() }.getOrNull()

    @Suppress("DEPRECATION")
    private fun hdr(d: Display): List<String> = (d.hdrCapabilities?.supportedHdrTypes ?: intArrayOf()).map {
        when (it) { 1 -> "Dolby Vision"; 2 -> "HDR10"; 3 -> "HLG"; 4 -> "HDR10+"; else -> "HDR $it" }
    }
}

object Kamera {
    fun bolumler(ctx: Context): List<Bolum> {
        val cm = ctx.getSystemService(CameraManager::class.java) ?: return emptyList()
        return bolumler {
            val acik = cm.cameraIdList.toList()
            // Çoklu kameralarda mantıksal kimliğin altındaki gerçek lensler ayrıca listelenir.
            val alt = if (Build.VERSION.SDK_INT >= 28) acik.flatMap { runCatching { cm.getCameraCharacteristics(it).physicalCameraIds }.getOrDefault(emptySet()) } - acik.toSet() else emptyList()
            (acik + alt.distinct()).forEach { id -> lens(cm, id) }
        }
    }

    @SuppressLint("InlinedApi")
    private fun BolumlerYap.lens(cm: CameraManager, id: String) {
        val c = try { cm.getCameraCharacteristics(id) } catch (_: Throwable) { return }
        val yon = when (c[CameraCharacteristics.LENS_FACING]) { 0 -> t("Ön kamera", "Front camera"); 1 -> t("Arka kamera", "Rear camera"); else -> t("Harici kamera", "External camera") }
        bolum("$yon · $id") {
            satir(t("Çözünürlük", "Resolution")) {
                val p = (if (Build.VERSION.SDK_INT >= 31) c[CameraCharacteristics.SENSOR_INFO_PIXEL_ARRAY_SIZE_MAXIMUM_RESOLUTION] else null) ?: c[CameraCharacteristics.SENSOR_INFO_PIXEL_ARRAY_SIZE]
                p?.let { "${sayi(it.width.toLong() * it.height / 1e6)} MP (${it.width}×${it.height})" }
            }
            satir(t("Azami fotoğraf", "Max photo")) { c[CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP]?.getOutputSizes(ImageFormat.JPEG)?.maxByOrNull { it.width.toLong() * it.height }?.let { "${it.width}×${it.height}" } }
            satir(t("Diyafram", "Aperture")) { c[CameraCharacteristics.LENS_INFO_AVAILABLE_APERTURES]?.joinToString(", ") { "f/$it" } }
            val odak = c[CameraCharacteristics.LENS_INFO_AVAILABLE_FOCAL_LENGTHS]
            val fiz = c[CameraCharacteristics.SENSOR_INFO_PHYSICAL_SIZE]
            satir(t("Odak uzaklığı", "Focal length")) { odak?.joinToString(", ") { f -> "${sayi(f.toDouble(), 2)} mm" + (fiz?.let { s -> " (≈${(f * 43.27 / hypot(s.width, s.height)).roundToInt()} mm)" } ?: "") } }
            satir(t("Sensör boyutu", "Sensor size")) { fiz?.let { "${sayi(it.width.toDouble(), 2)} × ${sayi(it.height.toDouble(), 2)} mm" } }
            satir("ISO") { c[CameraCharacteristics.SENSOR_INFO_SENSITIVITY_RANGE]?.let { "${it.lower} – ${it.upper}" } }
            satir(t("Optik sabitleme (OIS)", "Optical stabilisation (OIS)")) { c[CameraCharacteristics.LENS_INFO_AVAILABLE_OPTICAL_STABILIZATION]?.let { varYok(1 in it) } }
            satir(t("Flaş", "Flash")) { c[CameraCharacteristics.FLASH_INFO_AVAILABLE]?.let(::varYok) }
            satir("Video") { c[CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP]?.getOutputSizes(android.media.MediaRecorder::class.java)?.maxByOrNull { it.width.toLong() * it.height }?.let { "${it.width}×${it.height}" } }
            satir("RAW") { c[CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES]?.let { varYok(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES_RAW in it) } }
            satir(t("Donanım düzeyi", "Hardware level")) { when (c[CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL]) { 0 -> "Limited"; 1 -> "Full"; 2 -> "Legacy"; 3 -> "Level 3"; 4 -> "External"; else -> null } }
        }
    }
}

object Sensorler {
    private fun grup(tur: Int): Int = when (tur) {
        Sensor.TYPE_ACCELEROMETER, Sensor.TYPE_ACCELEROMETER_UNCALIBRATED, Sensor.TYPE_GYROSCOPE, Sensor.TYPE_GYROSCOPE_UNCALIBRATED, Sensor.TYPE_GRAVITY, Sensor.TYPE_LINEAR_ACCELERATION,
        Sensor.TYPE_SIGNIFICANT_MOTION, Sensor.TYPE_STEP_COUNTER, Sensor.TYPE_STEP_DETECTOR, Sensor.TYPE_STATIONARY_DETECT, Sensor.TYPE_MOTION_DETECT -> 0
        Sensor.TYPE_MAGNETIC_FIELD, Sensor.TYPE_MAGNETIC_FIELD_UNCALIBRATED, Sensor.TYPE_ROTATION_VECTOR, Sensor.TYPE_GAME_ROTATION_VECTOR, Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR, Sensor.TYPE_POSE_6DOF, 3, 27 -> 1
        Sensor.TYPE_LIGHT, Sensor.TYPE_PROXIMITY, Sensor.TYPE_PRESSURE, Sensor.TYPE_RELATIVE_HUMIDITY, Sensor.TYPE_AMBIENT_TEMPERATURE, 7 -> 2
        Sensor.TYPE_HEART_RATE, Sensor.TYPE_HEART_BEAT, Sensor.TYPE_LOW_LATENCY_OFFBODY_DETECT -> 3
        else -> 4
    }

    fun bolumler(ctx: Context): List<Bolum> {
        val sm = ctx.getSystemService(SensorManager::class.java)
        val adlar = listOf(t("Hareket", "Motion"), t("Yön ve konum", "Orientation"), t("Ortam", "Environment"), t("Sağlık", "Health"), t("Diğer ve üreticiye özel", "Other and vendor specific"))
        return bolumler {
            bolum(t("Özet", "Summary")) {
                satir(t("Toplam sensör", "Total sensors")) { sm.getSensorList(Sensor.TYPE_ALL).size }
                listOf(Sensor.TYPE_ACCELEROMETER to t("İvmeölçer", "Accelerometer"), Sensor.TYPE_GYROSCOPE to t("Jiroskop", "Gyroscope"), Sensor.TYPE_MAGNETIC_FIELD to t("Pusula", "Magnetometer"),
                    Sensor.TYPE_LIGHT to t("Işık", "Light"), Sensor.TYPE_PROXIMITY to t("Yakınlık", "Proximity"), Sensor.TYPE_PRESSURE to t("Barometre", "Barometer"), Sensor.TYPE_STEP_COUNTER to t("Adım sayar", "Step counter")
                ).forEach { (k, ad) -> val v = sm.getDefaultSensor(k) != null; satir(ad, if (v) Durum.IYI else Durum.BILGI) { varYok(v) } }
            }
            sm.getSensorList(Sensor.TYPE_ALL).groupBy { grup(it.type) }.toSortedMap().forEach { (g, l) ->
                bolum(adlar[g]) { l.forEach { s -> satir(s.name.trim()) { listOfNotNull(s.vendor.ifBlank { null }, if (s.power > 0) "${sayi(s.power.toDouble(), 2)} mA" else null).joinToString(" · ").ifBlank { "v${s.version}" } } } }
            }
        }
    }
}

object Ag {
    @Suppress("DEPRECATION")
    fun bolumler(ctx: Context): List<Bolum> = bolumler {
        val cm = ctx.getSystemService(ConnectivityManager::class.java)
        val pm = ctx.packageManager
        val n = cm.activeNetwork
        val c = n?.let { cm.getNetworkCapabilities(it) }
        val l = n?.let { cm.getLinkProperties(it) }
        bolum(t("Bağlantı", "Connection")) {
            satir(t("Tür", "Type")) { tur(c) }
            satir(t("İnternet erişimi", "Internet access"), if (c?.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED) == true) Durum.IYI else Durum.UYARI) { varYok(c?.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED) == true) }
            satir("VPN") { acikKapali(c?.hasTransport(NetworkCapabilities.TRANSPORT_VPN) == true) }
            satir(t("Sınırlı (tarifeli)", "Metered")) { if (c == null) null else if (c.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED)) t("Hayır", "No") else t("Evet", "Yes") }
            satir("IPv4") { l?.linkAddresses?.mapNotNull { it.address as? Inet4Address }?.joinToString(", ") { it.hostAddress.orEmpty() } }
            satir("IPv6") { l?.linkAddresses?.map { it.address }?.firstOrNull { it !is Inet4Address && !it.isLinkLocalAddress }?.hostAddress }
            satir("DNS") { l?.dnsServers?.joinToString(", ") { it.hostAddress.orEmpty() } }
            satir(t("Özel DNS", "Private DNS")) { if (Build.VERSION.SDK_INT >= 28 && l != null) (l.privateDnsServerName ?: acikKapali(l.isPrivateDnsActive)) else null }
            satir(t("Arayüz", "Interface")) { l?.interfaceName }
        }
        val wm = ctx.applicationContext.getSystemService(WifiManager::class.java)
        bolum("Wi-Fi") {
            val w = if (c?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true) (if (Build.VERSION.SDK_INT >= 31) c.transportInfo as? WifiInfo else wm?.connectionInfo) else null
            satir(t("Sinyal", "Signal")) { w?.rssi?.takeIf { it > -127 }?.let { "$it dBm" } }
            satir(t("Bağlantı hızı", "Link speed")) { w?.linkSpeed?.takeIf { it > 0 }?.let { "$it Mbps" } }
            satir(t("Frekans", "Frequency")) { w?.frequency?.takeIf { it > 0 }?.let { "$it MHz" } }
            satir("5 GHz") { wm?.let { destek(it.is5GHzBandSupported) } }
            if (Build.VERSION.SDK_INT >= 30 && wm != null) {
                satir("6 GHz") { destek(wm.is6GHzBandSupported) }
                satir("Wi-Fi 6 (ax)") { destek(wm.isWifiStandardSupported(ScanResult.WIFI_STANDARD_11AX)) }
                if (Build.VERSION.SDK_INT >= 33) satir("Wi-Fi 7 (be)") { destek(wm.isWifiStandardSupported(ScanResult.WIFI_STANDARD_11BE)) }
            }
        }
        bolum(t("Mobil", "Mobile")) {
            val tm = ctx.getSystemService(TelephonyManager::class.java)
            satir(t("Operatör", "Operator")) { tm?.networkOperatorName }
            satir(t("SIM sağlayıcı", "SIM provider")) { tm?.simOperatorName }
            satir(t("SIM yuvası", "SIM slots")) { if (Build.VERSION.SDK_INT >= 30) tm?.activeModemCount else tm?.phoneCount }
            satir("eSIM") { if (Build.VERSION.SDK_INT >= 28) destek(pm.hasSystemFeature(PackageManager.FEATURE_TELEPHONY_EUICC)) else null }
            satir(t("Modem yazılımı", "Baseband")) { Build.getRadioVersion()?.substringBefore(',') }
        }
        bolum(t("Diğer bağlantılar", "Other connectivity")) {
            listOf("NFC" to PackageManager.FEATURE_NFC, t("Temassız ödeme (HCE)", "Contactless payment (HCE)") to PackageManager.FEATURE_NFC_HOST_CARD_EMULATION, "Bluetooth LE" to PackageManager.FEATURE_BLUETOOTH_LE,
                t("Kızılötesi kumanda", "Infrared blaster") to PackageManager.FEATURE_CONSUMER_IR, "Wi-Fi Direct" to PackageManager.FEATURE_WIFI_DIRECT, "Wi-Fi Aware" to PackageManager.FEATURE_WIFI_AWARE,
                "UWB" to "android.hardware.uwb", "USB Host (OTG)" to PackageManager.FEATURE_USB_HOST, "GPS" to PackageManager.FEATURE_LOCATION_GPS
            ).forEach { (a, f) -> val v = pm.hasSystemFeature(f); satir(a, if (v) Durum.IYI else Durum.BILGI) { varYok(v) } }
        }
    }

    fun tur(c: NetworkCapabilities?): String = when {
        c == null -> t("Çevrimdışı", "Offline")
        c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> "Wi-Fi"
        c.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> t("Mobil veri", "Mobile data")
        c.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> "Ethernet"
        else -> t("Diğer", "Other")
    }

    fun simdi(ctx: Context): String = ctx.getSystemService(ConnectivityManager::class.java).let { tur(it.activeNetwork?.let(it::getNetworkCapabilities)) }
}

object Medya {
    fun widevine(): String? = drm("securityLevel")
    private fun drm(ad: String): String? = try {
        val d = MediaDrm(UUID(-0x121074568629b532L, -0x5c37d8232ae2de13L))
        try { d.getPropertyString(ad) } finally { if (Build.VERSION.SDK_INT >= 28) d.close() else @Suppress("DEPRECATION") d.release() }
    } catch (_: Throwable) { null }

    fun bolumler(ctx: Context): List<Bolum> = bolumler {
        bolum("Widevine DRM") {
            val s = widevine()
            satir(t("Güvenlik düzeyi", "Security level"), when (s) { "L1" -> Durum.IYI; null -> null; else -> Durum.UYARI },
                if (s == "L1") t("Netflix ve benzerlerinde HD/4K izlenebilir.", "HD/4K streaming is possible.") else t("Yayın uygulamaları genelde SD kalitede kalır.", "Streaming apps usually stay in SD.")) { s }
            satir(t("Sürüm", "Version")) { drm("version") }
            satir(t("Azami HDCP", "Max HDCP")) { drm("maxHdcpLevel") }
        }
        val k = android.media.MediaCodecList(android.media.MediaCodecList.REGULAR_CODECS).codecInfos
        bolum(t("Donanım video çözücüler", "Hardware video decoders")) {
            listOf("H.264" to "video/avc", "H.265 / HEVC" to "video/hevc", "VP9" to "video/x-vnd.on2.vp9", "AV1" to "video/av01", "Dolby Vision" to "video/dolby-vision", "H.266 / VVC" to "video/vvc").forEach { (a, m) ->
                val v = k.any { c -> !c.isEncoder && c.supportedTypes.any { it.equals(m, true) } && (if (Build.VERSION.SDK_INT >= 29) c.isHardwareAccelerated else !c.name.startsWith("OMX.google") && !c.name.startsWith("c2.android")) }
                satir(a, if (v) Durum.IYI else Durum.BILGI) { varYok(v) }
            }
        }
        bolum(t("Ses", "Audio")) {
            val am = ctx.getSystemService(android.media.AudioManager::class.java)
            satir(t("Örnekleme hızı", "Sample rate")) { am.getProperty(android.media.AudioManager.PROPERTY_OUTPUT_SAMPLE_RATE) + " Hz" }
            satir(t("Düşük gecikme", "Low latency")) { destek(ctx.packageManager.hasSystemFeature(PackageManager.FEATURE_AUDIO_LOW_LATENCY)) }
            satir("Pro audio") { destek(ctx.packageManager.hasSystemFeature(PackageManager.FEATURE_AUDIO_PRO)) }
        }
    }
}
