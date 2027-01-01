package com.tkbilgin.rontgen.arac

import android.content.Context
import java.io.File
import java.io.RandomAccessFile
import java.util.concurrent.Executors
import kotlin.math.roundToInt
import kotlin.math.sqrt

data class HizSonuc(val tek: Int, val cok: Int, val bellek: Double, val yazma: Double, val okuma: Double, val surek: Int) { val toplam get() = tek + cok }

/** Kısa ve kendi içinde karşılaştırılabilir ölçüm; başka kıyaslama uygulamalarının puanıyla eşdeğer değildir. */
object Hiz {
    @Volatile private var cop = 0.0

    private fun is1(): Double {
        var h = 0x811c9dc5.toInt(); var d = 0.0
        for (i in 1..60_000) { h = (h xor i) * 16777619; d += sqrt((h and 0xffff).toDouble()) / i }
        return d
    }

    /** ms süre boyunca saniyedeki iş birimi. */
    private fun is2(ms: Long): Double {
        val b = System.nanoTime(); var n = 0; val son = b + ms * 1_000_000
        while (System.nanoTime() < son) { cop += is1(); n++ }
        return n / ((System.nanoTime() - b) / 1e9)
    }

    fun olc(ctx: Context, ilerleme: (Float) -> Unit): HizSonuc {
        is2(300)
        val tek = is2(1500); ilerleme(.25f)
        val n = Runtime.getRuntime().availableProcessors()
        val h = Executors.newFixedThreadPool(n)
        fun cok(ms: Long) = (1..n).map { h.submit<Double> { is2(ms) } }.sumOf { it.get() }
        try {
            val c = cok(1500); ilerleme(.45f)
            val a = ByteArray(32 shl 20); val k = ByteArray(32 shl 20)
            var t = System.nanoTime(); repeat(12) { System.arraycopy(a, 0, k, 0, a.size) }
            val bel = 12 * 32 / 1024.0 / ((System.nanoTime() - t) / 1e9); ilerleme(.55f)
            val f = File(ctx.cacheDir, "hiz.bin"); val p = ByteArray(1 shl 20) { (it * 31).toByte() }
            val yaz: Double; val oku: Double
            try {
                t = System.nanoTime(); RandomAccessFile(f, "rw").use { r -> repeat(128) { r.write(p) }; r.fd.sync() }
                yaz = 128 / ((System.nanoTime() - t) / 1e9); ilerleme(.7f)
                // Dosya önbellekte kaldığı için bu değer depolamanın değil, önbellekli okumanın hızıdır; ekranda böyle yazılır.
                RandomAccessFile(f, "r").use { r -> t = System.nanoTime(); while (r.read(p) > 0) Unit }
                oku = 128 / ((System.nanoTime() - t) / 1e9); ilerleme(.8f)
            } finally { f.delete() }
            // Isınma: aynı yük tekrarlandığında korunan hız.
            val son = (1..3).map { i -> cok(800).also { ilerleme(.8f + i * .06f) } }.last()
            return HizSonuc(tek.roundToInt(), c.roundToInt(), bel, yaz, oku, (son / c * 100).roundToInt().coerceIn(0, 100))
        } finally { h.shutdownNow() }
    }
}
