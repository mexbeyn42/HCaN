package com.tkbilgin.rontgen

import com.tkbilgin.rontgen.arac.DepoOzeti
import com.tkbilgin.rontgen.arac.HataRaporu
import com.tkbilgin.rontgen.arac.Izleme
import com.tkbilgin.rontgen.arac.Kullanim
import com.tkbilgin.rontgen.arac.VideoOlcum
import com.tkbilgin.rontgen.arac.Yetki
import com.tkbilgin.rontgen.ekran.IkinciEl
import com.tkbilgin.rontgen.ekran.ton
import com.tkbilgin.rontgen.veri.*
import org.junit.Assert.*
import org.junit.Test
import java.io.ByteArrayOutputStream
import java.io.File
import java.time.LocalDate
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

class MantikTest {
    @Test fun yongaAdi() {
        assertEquals(Yonga("Snapdragon 8 Gen 2", 4), Yonga.bul("QTI SM8550-AB")); assertEquals("Exynos 2400", Yonga.bul("Samsung s5e9945")!!.ad)
        assertEquals("Google Tensor G3", Yonga.bul("Google Tensor G3")!!.ad); assertNull(Yonga.bul("ranchu"))
    }
    @Test fun bellekDagilimi() {
        val m = Bellek.memCoz("MemTotal:        7654321 kB\nActive(anon):     100 kB\nActive:             2048 kB\nHugePages_Total:       0\nSwapTotal:       4194300 kB\n")
        assertEquals(2048L * 1024, m["Active"]); assertEquals(4194300L * 1024, m["SwapTotal"]); assertNull(m["HugePages_Total"])
    }
    @Test fun canliOlcum() {
        val h = Islemci::Hizi
        assertEquals(50, Islemci.tempo(listOf(h(1_500_000, 1_000_000, 2_000_000), h(0, 0, 0)))); assertEquals(0, Islemci.tempo(listOf(h(900, 1000, 2000)))); assertNull(Islemci.tempo(listOf(h(0, 0, 0))))
        assertEquals(2000L, Izleme.hiz(1000, 2000, 500)); assertNull(Izleme.hiz(-1, -1, 1000)); assertNull(Izleme.hiz(5000, 10, 1000))
        assertEquals(41.5, Izleme.derece(41500.0)!!, .01); assertEquals(36.0, Izleme.derece(360.0)!!, .01); assertNull(Izleme.derece(-40000.0)); assertNull(Izleme.bolgeAdi("pmic-tz"))
        assertEquals(listOf("NEON", "DotProd", "AES"), Islemci.komutlar("processor : 0\nFeatures\t: fp asimd aes asimddp\n"))
    }
    @Test fun videoHizi() {
        assertEquals(60, VideoOlcum.hiz(362, 6000, 60)); assertEquals(30, VideoOlcum.hiz(180, 6000, 60)); assertEquals(0, VideoOlcum.hiz(10, 0, 60))
        assertEquals(Durum.IYI, VideoOlcum.yorum(58, 60).second); assertEquals(Durum.UYARI, VideoOlcum.yorum(45, 60).second); assertEquals(Durum.KOTU, VideoOlcum.yorum(20, 60).second)
    }
    @Test fun depoDagilimi() = assertEquals(10L, DepoOzeti(100, 40, 30, 10, 5, 5, emptyList()).diger)

    @Test fun getpropCozulur() {
        val m = Prop.coz("[ro.a]: [b c]\n[ro.bos]: []\nbozuk\n[ro.boot.x]: [1]")
        assertEquals(mapOf("ro.a" to "b c", "ro.bos" to "", "ro.boot.x" to "1"), m)
    }

    @Test fun romKoduAnlasilir() {
        assertEquals(RomKodu(15, "NA", "MI", "XM"), Sistem.romKodu("OS2.0.6.0.VNAMIXM"))
        assertEquals("TR", Sistem.romKodu("V14.0.9.0.TMRTRXM")!!.bolge)
        assertNull(Sistem.romKodu("S928BXXS4AXKA")); assertNull(Sistem.romKodu(""))
    }

    private fun der(etiket: ByteArray, vararg ic: ByteArray): ByteArray {
        val v = ic.fold(byteArrayOf()) { a, b -> a + b }
        val u = if (v.size < 128) byteArrayOf(v.size.toByte()) else byteArrayOf(0x82.toByte(), (v.size shr 8).toByte(), v.size.toByte())
        return etiket + u + v
    }
    private fun b(x: Int) = byteArrayOf(x.toByte())
    private fun kanit(kilit: Int, durum: Int): ByteArray {
        val kok = der(b(0x30), der(b(4), ByteArray(32)), der(b(1), b(kilit)), der(b(0x0a), b(durum)), der(b(4), ByteArray(32)))
        val tee = der(b(0x30), der(b(0xa1), der(b(0x31), der(b(2), b(2)))), der(byteArrayOf(0xbf.toByte(), 0x85.toByte(), 0x40), kok))
        return der(b(4), der(b(0x30), der(b(2), b(4)), der(b(0x0a), b(1)), der(b(2), b(4)), der(b(0x0a), b(1)), der(b(4), ByteArray(200)), der(b(4)), der(b(0x30)), tee))
    }

    @Test fun acilisKanitiOkunur() {
        assertEquals(AcilisKaniti(true, 0, 1), Dogrulama.coz(kanit(0xff, 0)))
        assertEquals(AcilisKaniti(false, 2, 1), Dogrulama.coz(kanit(0, 2)))
    }

    private val rapor = """
        Build fingerprint: 'Xiaomi/test/test:15/AP3A/1:user/release-keys'
        Uptime: up 3 days, 2:11, load average: 1
          Estimated battery capacity: 5000 mAh
          Last learned battery capacity: 4300 mAh
        <14>[ 12.1] healthd: battery l=80 v=4100 t=30.0 h=2 st=3 c=-250 fc=4350000 cc=412 chg=
        01-01 E AndroidRuntime: FATAL EXCEPTION: main
        01-01 E AndroidRuntime: Process: com.ornek.uyg, PID: 1
        01-01 E ActivityManager: ANR in com.ornek.agir (com.ornek.agir/.A)
        pid: 5, tid: 5, name: x  >>> /system/bin/hizmet <<<
    """.trimIndent()

    private fun denetle(r: HataRaporu) {
        assertTrue(r.gecerli); assertEquals(5000, r.tasarim); assertEquals(4300, r.ogrenilen); assertEquals(412, r.dongu); assertEquals(4350, r.dolu)
        assertEquals(mapOf("com.ornek.uyg" to 1), r.cokme.toMap()); assertEquals(mapOf("com.ornek.agir" to 1), r.donma.toMap()); assertEquals(1, r.yerel.size)
        assertEquals("%86", r.bolumler().first().satirlar.first { it.ad == "Pil sağlığı" }.deger)
    }
    private fun zip(ad: String, v: ByteArray) = ByteArrayOutputStream().also { o -> ZipOutputStream(o).use { it.putNextEntry(ZipEntry("version.txt")); it.write(50); it.putNextEntry(ZipEntry(ad)); it.write(v); it.closeEntry() } }.toByteArray()

    @Test fun hataRaporuMetinZipVeIcIceZip() {
        denetle(HataRaporu.coz(rapor.byteInputStream()))
        val z = zip("bugreport-x.txt", rapor.toByteArray()); denetle(HataRaporu.coz(z.inputStream())); denetle(HataRaporu.coz(zip("bugreport-x.zip", z).inputStream()))
    }
    @Test fun ilgisizDosyaGecersiz() { assertFalse(HataRaporu.coz("merhaba".byteInputStream()).gecerli); assertFalse(HataRaporu.coz(ByteArray(0).inputStream()).gecerli) }

    @Test fun ekranSuresi() {
        val dk = 60_000L
        val o = Kullanim.hesapla(listOf(Triple(18, "", 0L), Triple(1, "a", 0L), Triple(1, "a", 2 * dk), Triple(1, "b", 5 * dk), Triple(23, "a", 5 * dk), Triple(16, "", 8 * dk), Triple(18, "", 20 * dk), Triple(1, "a", 20 * dk)), 0, 30 * dk)
        assertEquals(mapOf("a" to 15 * dk, "b" to 3 * dk), o.uygulamalar.toMap()); assertEquals(18 * dk, o.toplamMs); assertEquals(2, o.kilitAcma)
    }

    @Test fun manifestVeDebloatListesiAyni() {
        val m = File("src/main/AndroidManifest.xml").readText().substringAfter("DebloatTest denetler").substringBefore("</queries>")
        assertEquals(Debloat.liste.map { it.paket }.sorted(), Regex("""package android:name="([^"]+)"""").findAll(m).map { it.groupValues[1] }.toList().sorted())
        assertEquals(Debloat.liste.size, Debloat.liste.distinctBy { it.paket }.size)
    }
    @Test fun kritikPaketlerYonetilemez() = listOf("com.android.systemui", "com.miui.home", "com.miui.securitycenter", "com.xiaomi.finddevice", "com.google.android.gms", "android", "a; rm -rf /").forEach { assertFalse(it, Debloat.izinli(it)) }

    @Test fun paketKomutuSonucu() {
        assertTrue(Yetki.basarili("Success")); assertTrue(Yetki.basarili("Package x installed for user: 0")); assertTrue(Yetki.basarili("Package x new state: disabled-user"))
        assertFalse(Yetki.basarili("Failure [not installed for 0]")); assertFalse(Yetki.basarili("Error: not allowed")); assertFalse(Yetki.basarili(""))
    }

    @Test fun guvenlikPuaniVeYama() {
        assertEquals(100, Guvenlik.puan(false, Durum.IYI, 1, true, true, false, 0)); assertEquals(0, Guvenlik.puan(true, Durum.KOTU, 30, false, false, true, 1))
        assertEquals(7, Guvenlik.yamaAy("2026-06-01", LocalDate.of(2027, 1, 1))); assertNull(Guvenlik.yamaAy("bozuk"))
    }
    @Test fun ikinciElPuani() {
        assertNull(IkinciEl.puan(listOf(Satir("a", "b", Durum.IYI)), emptyList()))
        assertEquals(50, IkinciEl.puan(listOf(Satir("a", "b", Durum.IYI), Satir("a", "b", Durum.KOTU), Satir("x", "y")), listOf(true, false)))
    }
    @Test fun pilSagligi() {
        fun p(y: Int, t: Double?, g: Double?) = PilOlcum(y, 30.0, 4.0, false, false, 0, 2, "", 500.0, null, t, g, null)
        assertEquals(86, p(80, 5000.0, 4300.0).saglikYuzde); assertNull(p(10, 5000.0, 4300.0).saglikYuzde); assertNull(p(80, 5000.0, 900.0).saglikYuzde); assertNull(p(80, null, 4300.0).saglikYuzde); assertEquals(2.0, p(80, null, null).watt!!, .001)
    }
    @Test fun akimBirimi() { assertEquals(450.0, Pil.mA(-450), 0.0); assertEquals(1500.0, Pil.mA(1_500_000), 0.0); assertEquals(0.45, Pil.mA(450), .001) }
    @Test fun bellekEtiketi() { assertEquals(8, Bellek.etiket(7_900_000_000, Bellek.RAM)); assertEquals(256, Bellek.etiket(256_000_000_000, Bellek.DEPO)); assertEquals(12, Bellek.etiket(11_900_000_000, Bellek.RAM)) }
    @Test fun kanallarAyri() { val s = ton(44100, 100, 660.0, 0); assertTrue(s.filterIndexed { i, _ -> i % 2 == 1 }.all { it.toInt() == 0 }); assertTrue(s.any { it > 10000 }); val g = ton(44100, 100, 660.0, 1); assertTrue(g.filterIndexed { i, _ -> i % 2 == 0 }.all { it.toInt() == 0 }) }
    @Test fun cekirdekAdlari() = assertEquals(listOf("Cortex-A55", null), Islemci.parcalar("processor\t: 0\nCPU implementer\t: 0x41\nCPU part\t: 0xd05\n\nprocessor\t: 1\nCPU implementer\t: 0x99\nCPU part\t: 0x1\n"))
}
