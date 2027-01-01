package com.tkbilgin.rontgen.arac

import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.Bolum
import com.tkbilgin.rontgen.veri.Durum
import com.tkbilgin.rontgen.veri.bolumler
import com.tkbilgin.rontgen.veri.yuzde
import java.io.BufferedInputStream
import java.io.InputStream
import java.util.zip.ZipInputStream

/** Android bugreport (.zip veya .txt) dosyasını telefonda çözer; dosya hiçbir yere gönderilmez. */
class HataRaporu {
    var tasarim: Int? = null; var ogrenilen: Int? = null; var dongu: Int? = null; var dolu: Int? = null
    var parmakIzi: String? = null; var acik: String? = null; var satir = 0; private set
    val cokme = sortedMapOf<String, Int>(); val donma = sortedMapOf<String, Int>(); val yerel = sortedMapOf<String, Int>()
    var bellekOldurme = 0; private set
    private var sonCokme = false

    fun oku(s: String) {
        satir++
        if (sonCokme) CP.find(s)?.let { ekle(cokme, it.groupValues[1]); sonCokme = false }
        when {
            "FATAL EXCEPTION" in s -> sonCokme = true
            "ANR in " in s -> ANR.find(s)?.let { ekle(donma, it.groupValues[1]) }
            ">>> " in s && "pid:" in s -> NATIVE.find(s)?.let { ekle(yerel, it.groupValues[1]) }
            "lowmemorykiller" in s && "ill" in s -> bellekOldurme++
            "stimated battery capacity" in s -> MAH.find(s)?.let { tasarim = sayi(it) }
            "earned battery capacity" in s -> if (ogrenilen == null || "Last learned" in s) MAH.find(s)?.let { ogrenilen = sayi(it) }
            "healthd" in s && "battery" in s -> {
                CC.find(s)?.let { dongu = it.groupValues[1].toInt() }
                FC.find(s)?.let { f -> f.groupValues[1].toLong().let { dolu = (if (it > 100000) it / 1000 else it).toInt() } }
            }
            parmakIzi == null && s.startsWith("Build fingerprint:") -> parmakIzi = s.substringAfter(':').trim(' ', '\'')
            acik == null && s.startsWith("Uptime:") -> acik = s.substringAfter(':').trim().substringBefore(", load")
        }
    }

    private fun sayi(m: MatchResult) = m.groupValues[1].toDouble().toInt().takeIf { it > 0 }
    private fun ekle(m: MutableMap<String, Int>, k: String) { m[k] = (m[k] ?: 0) + 1 }

    val gecerli get() = parmakIzi != null || tasarim != null || dongu != null

    fun bolumler(): List<Bolum> = bolumler {
        bolum(t("Pil", "Battery")) {
            val k = ogrenilen ?: dolu
            satir(t("Tasarım kapasitesi", "Design capacity")) { tasarim?.let { "$it mAh" } }
            satir(t("Gerçek kapasite", "Actual capacity")) { k?.let { "$it mAh" } }
            val o = if (tasarim != null && k != null) (k * 100 / tasarim!!).coerceAtMost(100) else null
            satir(t("Pil sağlığı", "Battery health"), o?.let { if (it >= 85) Durum.IYI else if (it >= 70) Durum.UYARI else Durum.KOTU }) { o?.let { yuzde(it) } }
            satir(t("Şarj döngüsü", "Charge cycles")) { dongu?.takeIf { it > 0 } }
        }
        bolum(t("Kararlılık", "Stability")) {
            satir(t("Çökme", "Crashes"), if (cokme.isEmpty()) Durum.IYI else Durum.UYARI) { cokme.values.sum() }
            satir(t("Yanıt vermeme (ANR)", "Not responding (ANR)"), if (donma.isEmpty()) Durum.IYI else Durum.UYARI) { donma.values.sum() }
            satir(t("Sistem düzeyinde çökme", "Native crashes"), if (yerel.isEmpty()) Durum.IYI else Durum.UYARI) { yerel.values.sum() }
            satir(t("Bellek yetersizliğinden kapatılan", "Killed for low memory")) { bellekOldurme }
        }
        listOf(t("Çöken uygulamalar", "Crashing apps") to cokme, t("Donan uygulamalar", "Hanging apps") to donma, t("Sistem çökmeleri", "Native crash sources") to yerel).forEach { (b, m) ->
            bolum(b) { m.entries.sortedByDescending { it.value }.take(10).forEach { e -> satir(e.key) { t("${e.value} kez", "${e.value}×") } } }
        }
        bolum(t("Rapor", "Report")) {
            satir(t("Yazılım", "Build")) { parmakIzi }
            satir(t("Açık kalma", "Uptime")) { acik }
            satir(t("Okunan satır", "Lines read")) { satir }
        }
    }

    companion object {
        private val CP = Regex("""Process: ([\w.:]+)"""); private val ANR = Regex("""ANR in ([\w.:]+)""")
        private val NATIVE = Regex(""">>> (\S+) <<<"""); private val MAH = Regex("""([\d.]+) ?mAh""")
        private val CC = Regex("""\bcc=(\d+)"""); private val FC = Regex("""\bfc=(\d+)""")

        fun coz(ham: InputStream): HataRaporu {
            val r = HataRaporu(); val b = BufferedInputStream(ham, 1 shl 16)
            b.mark(4); val zip = b.read() == 'P'.code && b.read() == 'K'.code; b.reset()
            if (!zip) b.bufferedReader().forEachLine(r::oku)
            else ZipInputStream(b).use { z ->
                while (true) {
                    val e = z.nextEntry ?: break
                    val ad = e.name.substringAfterLast('/')
                    // Xiaomi raporu iç içe zip olarak paketler.
                    if (ad.startsWith("bugreport") && ad.endsWith(".txt")) { z.bufferedReader().forEachLine(r::oku); break }
                    if (ad.startsWith("bugreport") && ad.endsWith(".zip")) {
                        val ic = ZipInputStream(z)
                        while (true) { val x = ic.nextEntry ?: break; if (x.name.startsWith("bugreport") && x.name.endsWith(".txt")) { ic.bufferedReader().forEachLine(r::oku); return r } }
                        break
                    }
                }
            }
            return r
        }
    }
}
