package com.tkbilgin.rontgen.veri

import android.app.ActivityManager
import android.content.Context
import android.opengl.EGL14
import android.opengl.EGLConfig
import android.opengl.GLES20
import android.os.Build
import android.content.pm.PackageManager
import com.tkbilgin.rontgen.t
import java.io.File

data class Kume(val adet: Int, val azami: Long, val asgari: Long, val cekirdek: String?)

object Islemci {
    val cekirdekSayisi: Int get() = Runtime.getRuntime().availableProcessors()

    private fun oku(yol: String): String? = try { File(yol).readText().trim().ifEmpty { null } } catch (_: Throwable) { null }
    private fun frekans(i: Int, ad: String) = oku("/sys/devices/system/cpu/cpu$i/cpufreq/$ad")?.toLongOrNull()?.takeIf { it >= 10_000 } // sanal cihazlar anlamsız küçük değer verir

    fun soc(): String = Yonga.bul(socHam())?.ad ?: socHam()

    private fun socHam(): String {
        val m = if (Build.VERSION.SDK_INT >= 31) listOf(Build.SOC_MANUFACTURER, Build.SOC_MODEL)
            .filter { it != Build.UNKNOWN }.joinToString(" ") else ""
        return m.ifBlank { Prop.ilk("ro.soc.model", "ro.board.platform").ifBlank { Build.HARDWARE } }
    }

    private val cpuinfo by lazy { oku("/proc/cpuinfo").orEmpty() }

    /** "CPU implementer" ve "CPU part" çiftinden çekirdek adı. */
    internal fun parcalar(metin: String): List<String?> = metin.split(Regex("\\n\\s*\\n")).filter { it.contains("processor") }.map { b ->
        fun al(a: String) = Regex("$a\\s*:\\s*(0x[0-9a-fA-F]+)").find(b)?.groupValues?.get(1)?.lowercase()
        ADLAR["${al("CPU implementer")}/${al("CPU part")}"]
    }

    fun kumeler(): List<Kume> {
        val p = parcalar(cpuinfo)
        return (0 until cekirdekSayisi).groupBy { Triple(frekans(it, "cpuinfo_max_freq") ?: 0L, frekans(it, "cpuinfo_min_freq") ?: 0L, p.getOrNull(it)) }
            .map { (k, v) -> Kume(v.size, k.first, k.second, k.third) }.sortedByDescending { it.azami }
    }

    fun anlikFrekanslar(): List<Pair<Long, Long>> = (0 until cekirdekSayisi).map { (frekans(it, "scaling_cur_freq") ?: 0L) to (frekans(it, "cpuinfo_max_freq") ?: 0L) }

    /** kHz; okunamayan değer 0. */
    data class Hizi(val simdi: Long, val asgari: Long, val azami: Long)
    fun hizlar(): List<Hizi> = (0 until cekirdekSayisi).map { Hizi(frekans(it, "scaling_cur_freq") ?: 0, frekans(it, "cpuinfo_min_freq") ?: 0, frekans(it, "cpuinfo_max_freq") ?: 0) }

    /** Hızlı çekirdek daha çok iş yaptığı için frekans aralığıyla ağırlıklı ortalama. */
    internal fun tempo(l: List<Hizi>): Int? = l.filter { it.simdi > 0 && it.azami > it.asgari }.ifEmpty { null }
        ?.let { x -> (x.sumOf { (it.simdi - it.asgari).coerceIn(0, it.azami - it.asgari) } * 100 / x.sumOf { it.azami - it.asgari }).toInt() }

    private fun onbellekler(): List<Pair<String, String>> = (0 until cekirdekSayisi).flatMap { c -> (0..4).mapNotNull { i ->
        val k = "/sys/devices/system/cpu/cpu$c/cache/index$i"; val s = oku("$k/size") ?: return@mapNotNull null
        "L${oku("$k/level") ?: return@mapNotNull null}" + when (oku("$k/type")) { "Data" -> t(" veri", " data"); "Instruction" -> t(" komut", " instruction"); else -> "" } to (s.removeSuffix("K").toLongOrNull()?.let { boyut(it * 1024) } ?: s)
    } }.distinct().groupBy({ it.first }, { it.second }).map { (k, v) -> k to v.joinToString(", ") }

    internal fun komutlar(c: String): List<String> = Regex("(?m)^(?:Features|flags)\\s*:\\s*(.+)$").find(c)?.groupValues?.get(1)?.split(' ')?.toSet().orEmpty().let { f ->
        listOf("asimd" to "NEON", "neon" to "NEON", "asimddp" to "DotProd", "i8mm" to "I8MM", "bf16" to "BF16", "sve" to "SVE", "sve2" to "SVE2", "sme" to "SME", "aes" to "AES", "sha2" to "SHA-2", "sha512" to "SHA-512", "atomics" to "LSE", "avx2" to "AVX2", "sse4_2" to "SSE4.2").filter { it.first in f }.map { it.second }.distinct() }

    fun ghz(khz: Long) = sayi(khz / 1_000_000.0, 2) + " GHz"

    data class Gpu(val uretici: String, val ad: String, val surum: String)
    private var gpuOnbellek: Gpu? = null

    /** Ekran dışı bir GL bağlamı açarak grafik işlemciyi sorar. */
    @Synchronized fun gpu(): Gpu? = gpuOnbellek ?: try {
        val d = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY)
        val v = IntArray(2)
        if (!EGL14.eglInitialize(d, v, 0, v, 1)) null else {
            val c = arrayOfNulls<EGLConfig>(1); val n = IntArray(1)
            EGL14.eglChooseConfig(d, intArrayOf(EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT, EGL14.EGL_SURFACE_TYPE, EGL14.EGL_PBUFFER_BIT, EGL14.EGL_NONE), 0, c, 0, 1, n, 0)
            val x = EGL14.eglCreateContext(d, c[0], EGL14.EGL_NO_CONTEXT, intArrayOf(EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE), 0)
            val s = EGL14.eglCreatePbufferSurface(d, c[0], intArrayOf(EGL14.EGL_WIDTH, 1, EGL14.EGL_HEIGHT, 1, EGL14.EGL_NONE), 0)
            EGL14.eglMakeCurrent(d, s, s, x)
            val g = Gpu(GLES20.glGetString(GLES20.GL_VENDOR).orEmpty(), GLES20.glGetString(GLES20.GL_RENDERER).orEmpty(), GLES20.glGetString(GLES20.GL_VERSION).orEmpty())
            // eglTerminate çağrılmaz: görüntü bağlantısı süreç genelinde paylaşılır (arayüz de kullanır).
            EGL14.eglMakeCurrent(d, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT)
            EGL14.eglDestroySurface(d, s); EGL14.eglDestroyContext(d, x)
            g.takeIf { it.ad.isNotBlank() }.also { gpuOnbellek = it }
        }
    } catch (_: Throwable) { null }

    fun bolumler(ctx: Context): List<Bolum> = bolumler {
        bolum(t("Yonga", "Chip")) {
            val y = Yonga.bul(socHam())
            satir(t("Yonga", "Chip")) { soc() }
            if (y != null) { satir(t("Yonga kodu", "Chip code")) { socHam() }; satir(t("Üretim tekniği", "Process")) { "${y.nm} nm" } }
            satir(t("Platform", "Platform")) { Prop["ro.board.platform"] }
            satir(t("Donanım", "Hardware")) { Build.HARDWARE }
            satir(t("Çekirdek", "Cores")) { cekirdekSayisi }
            satir(t("Mimari", "Architecture")) { Build.SUPPORTED_ABIS.firstOrNull() }
            satir(t("Desteklenen ABI", "Supported ABIs")) { Build.SUPPORTED_ABIS.joinToString(", ") }
            satir("64 bit") { varYok(Build.SUPPORTED_64_BIT_ABIS.isNotEmpty()) }
            satir(t("Yönetici (governor)", "Governor")) { oku("/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor") }
        }
        bolum(t("Çekirdek kümeleri", "Core clusters")) {
            kumeler().forEach { k -> satir("${k.adet}× ${k.cekirdek ?: t("çekirdek", "cores")}") { if (k.azami > 0) "${ghz(k.asgari)} – ${ghz(k.azami)}" else null } }
        }
        bolum(t("Önbellek ve komutlar", "Cache and instructions")) {
            onbellekler().forEach { (ad, b) -> satir(ad) { b } }
            satir(t("Hızlandırıcı komutlar", "Accelerated instructions")) { komutlar(cpuinfo).joinToString(", ") }
        }
        bolum(t("Anlık frekans", "Live frequency")) {
            anlikFrekanslar().forEachIndexed { i, (f, _) -> satir(t("Çekirdek", "Core") + " $i") { if (f > 0) ghz(f) else null } }
        }
        bolum(t("Grafik (GPU)", "Graphics (GPU)")) {
            val g = gpu()
            satir("GPU") { g?.ad }
            satir(t("Üretici", "Vendor")) { g?.uretici }
            satir("OpenGL ES") { ctx.getSystemService(ActivityManager::class.java).deviceConfigurationInfo.glEsVersion }
            satir(t("Sürücü", "Driver")) { g?.surum }
            satir("Vulkan") {
                ctx.packageManager.systemAvailableFeatures.firstOrNull { it.name == PackageManager.FEATURE_VULKAN_HARDWARE_VERSION }
                    ?.version?.let { "${it shr 22}.${it shr 12 and 0x3ff}.${it and 0xfff}" }
            }
        }
    }

    private val ADLAR = buildMap {
        val arm = mapOf("d03" to "Cortex-A53", "d04" to "Cortex-A35", "d05" to "Cortex-A55", "d07" to "Cortex-A57", "d08" to "Cortex-A72", "d09" to "Cortex-A73",
            "d0a" to "Cortex-A75", "d0b" to "Cortex-A76", "d0d" to "Cortex-A77", "d41" to "Cortex-A78", "d44" to "Cortex-X1", "d46" to "Cortex-A510", "d47" to "Cortex-A710",
            "d48" to "Cortex-X2", "d4d" to "Cortex-A715", "d4e" to "Cortex-X3", "d80" to "Cortex-A520", "d81" to "Cortex-A720", "d82" to "Cortex-X4", "d85" to "Cortex-X925", "d87" to "Cortex-A725")
        arm.forEach { (k, v) -> put("0x41/0x$k", v) }
        mapOf("800" to "Kryo 260/280 Gold", "801" to "Kryo 260/280 Silver", "802" to "Kryo 385 Gold", "803" to "Kryo 385 Silver", "804" to "Kryo 485 Gold", "805" to "Kryo 485 Silver", "001" to "Oryon")
            .forEach { (k, v) -> put("0x51/0x$k", v) }
    }
}
