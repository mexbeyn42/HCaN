package com.tkbilgin.rontgen.arac

import android.app.usage.StorageStatsManager
import android.content.Context
import android.net.TrafficStats
import android.os.Build
import android.os.PowerManager
import android.os.Process
import android.os.SystemClock
import android.os.storage.StorageManager
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.Bellek
import com.tkbilgin.rontgen.veri.Durum
import com.tkbilgin.rontgen.veri.Islemci
import com.tkbilgin.rontgen.veri.Paketler
import com.tkbilgin.rontgen.veri.Pil
import com.tkbilgin.rontgen.veri.PilOlcum
import java.io.File

/** tempo: çekirdeklerin en düşük ve en yüksek hızları arasındaki yeri (0..100); okunamıyorsa null. */
data class Anlik(val tempo: Int?, val cekirdek: List<Islemci.Hizi>, val ramDolu: Long, val ramTop: Long, val indirme: Long?, val yukleme: Long?, val pil: PilOlcum, val isil: Int?, val isi: List<Pair<String, Double>>)

object Izleme {
    private var rx = -1L; private var tx = -1L; private var an = 0L

    /** Sınamada örnek değer vermek için değiştirilebilir. */
    internal var olc: (Context) -> Anlik = ::oku

    @Synchronized fun oku(ctx: Context): Anlik {
        val c = Islemci.hizlar(); val m = Bellek.ram(ctx)
        val r = TrafficStats.getTotalRxBytes(); val x = TrafficStats.getTotalTxBytes(); val s = SystemClock.elapsedRealtime(); val ms = s - an
        // İlk ölçümde veya uzun aradan sonra ortalama yanıltır.
        val gecerli = an > 0 && ms in 200..5000
        val i = if (gecerli) hiz(rx, r, ms) else null; val y = if (gecerli) hiz(tx, x, ms) else null
        rx = r; tx = x; an = s
        return Anlik(Islemci.tempo(c), c, m.totalMem - m.availMem, m.totalMem, i, y, Pil.oku(ctx), isilDurum(ctx), isiBolgeleri())
    }

    /** Saniyedeki bayt; sayaç desteklenmiyorsa (-1) veya sıfırlandıysa null. */
    internal fun hiz(once: Long, simdi: Long, ms: Long): Long? = if (once < 0 || simdi < once || ms <= 0) null else (simdi - once) * 1000 / ms

    private fun isilDurum(ctx: Context): Int? = if (Build.VERSION.SDK_INT < 29) null else runCatching { ctx.getSystemService(PowerManager::class.java).currentThermalStatus }.getOrNull()

    fun isilAd(d: Int): Pair<String, Durum> = when (d) {
        0 -> t("Serin, tam hız", "Cool, full speed") to Durum.IYI
        1 -> t("Hafif ısındı", "Slightly warm") to Durum.IYI
        2 -> t("Isındı, hız biraz düşebilir", "Warm, may slow down a little") to Durum.UYARI
        3 -> t("Çok ısındı, hız düşürülüyor", "Hot, being slowed down") to Durum.KOTU
        else -> t("Aşırı sıcak, soğumaya bırakın", "Overheating, let it cool") to Durum.KOTU
    }

    private val bolgeler by lazy { runCatching { File("/sys/class/thermal").listFiles { f -> f.name.startsWith("thermal_zone") } }.getOrNull().orEmpty().mapNotNull { f -> runCatching { File(f, "type").readText().trim() to File(f, "temp") }.getOrNull() } }

    /** Çoğu telefon bu dosyaları uygulamalara kapatır; açıksa işlemci, grafik ve kasa sıcaklığı gelir. */
    private fun isiBolgeleri(): List<Pair<String, Double>> = bolgeler.mapNotNull { (ad, f) ->
        val a = bolgeAdi(ad) ?: return@mapNotNull null
        runCatching { f.readText().trim().toDouble() }.getOrNull()?.let(::derece)?.let { a to it }
    }.groupBy { it.first }.map { (k, v) -> k to v.maxOf { it.second } }

    internal fun derece(ham: Double): Double? = (if (ham > 1000) ham / 1000 else if (ham > 150) ham / 10 else ham).takeIf { it in 5.0..125.0 }
    internal fun bolgeAdi(ad: String): String? = ad.lowercase().let { when {
        "cpu" in it || "soc" in it -> t("İşlemci", "Processor"); "gpu" in it -> "GPU"; "skin" in it || "shell" in it -> t("Kasa", "Case")
        "modem" in it -> "Modem"; "camera" in it -> t("Kamera", "Camera"); else -> null } }
}

data class DepoUyg(val paket: String, val ad: String, val uygulama: Long, val veri: Long, val onbellek: Long) { val toplam get() = uygulama + veri }
data class DepoOzeti(val toplam: Long, val bos: Long, val uygulama: Long, val foto: Long, val video: Long, val ses: Long, val liste: List<DepoUyg>) {
    val dolu get() = toplam - bos
    val diger get() = (dolu - uygulama - foto - video - ses).coerceAtLeast(0)
}

object Depolama {
    /** "Kullanım erişimi" izni gerekir. veri, önbelleği de içerir (Android'in tanımı). */
    fun oku(ctx: Context): DepoOzeti? = if (Build.VERSION.SDK_INT < 26) null else try {
        val s = ctx.getSystemService(StorageStatsManager::class.java); val u = StorageManager.UUID_DEFAULT; val ben = Process.myUserHandle()
        val k = s.queryStatsForUser(u, ben); val d = s.queryExternalStatsForUser(u, ben)
        val l = Paketler.liste(ctx).mapNotNull { p -> runCatching { s.queryStatsForPackage(u, p.paket, ben) }.getOrNull()?.let { DepoUyg(p.paket, p.ad, it.appBytes, it.dataBytes, it.cacheBytes) } }
        DepoOzeti(s.getTotalBytes(u), s.getFreeBytes(u), k.appBytes + k.dataBytes, d.imageBytes, d.videoBytes, d.audioBytes, l.sortedByDescending { it.toplam })
    } catch (_: Exception) { null }
}
