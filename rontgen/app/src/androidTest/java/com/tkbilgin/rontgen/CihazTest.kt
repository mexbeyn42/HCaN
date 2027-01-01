package com.tkbilgin.rontgen

import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import com.tkbilgin.rontgen.arac.Hiz
import com.tkbilgin.rontgen.arac.Rapor
import com.tkbilgin.rontgen.ekran.Kategori
import com.tkbilgin.rontgen.veri.GizliAyarlar
import com.tkbilgin.rontgen.veri.Paketler
import com.tkbilgin.rontgen.veri.Prop
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File

/** Gerçek cihazda ya da emülatörde çalışır: ./gradlew connectedDebugAndroidTest */
@RunWith(AndroidJUnit4::class)
class CihazTest {
    private val ctx = InstrumentationRegistry.getInstrumentation().targetContext

    @Test fun pdfYazilir() {
        Dil.sec(ctx, "tr"); val f = File(ctx.getExternalFilesDir(null), "rapor.pdf")
        f.outputStream().use { Rapor.pdf(ctx, "İkinci el kontrol raporu", "Puan: 95 / 100, ğüşıöç ĞÜŞİÖÇ", Rapor.hepsi(ctx), it) }
        assertTrue(f.length() > 2000)
    }
    @Test fun temelBolumlerDolu() = listOf(Kategori.CIHAZ, Kategori.ISLEMCI, Kategori.EKRAN, Kategori.PIL, Kategori.BELLEK, Kategori.SISTEM, Kategori.GUVENLIK, Kategori.AG).forEach { assertTrue(it.name, it.oku(ctx).isNotEmpty()) }
    @Test fun sistemOzellikleriOkunur() = assertTrue(Prop.tumu().size > 50)
    @Test fun gizliAyarlarBulunur() = assertTrue(GizliAyarlar.uygunlar(ctx).size > 15)
    @Test fun uygulamalarGorunur() = assertTrue(Paketler.liste(ctx).size > 3)
    @Test fun hizOlculur() { val s = Hiz.olc(ctx) { }; assertTrue(s.tek > 0 && s.yazma > 0); assertFalse(File(ctx.cacheDir, "hiz.bin").exists()) }
}
