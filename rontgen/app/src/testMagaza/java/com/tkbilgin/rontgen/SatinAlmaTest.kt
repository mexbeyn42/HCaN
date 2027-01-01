package com.tkbilgin.rontgen

import android.app.Application
import androidx.test.core.app.ApplicationProvider
import com.android.billingclient.api.Purchase
import com.tkbilgin.rontgen.para.SatinAlma
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class SatinAlmaTest {
    private val ctx = ApplicationProvider.getApplicationContext<Application>()
    /** durum: 0 alındı, 4 beklemede (Play'in JSON değerleri) */
    private fun p(durum: Int, urun: String = SatinAlma.URUN) = Purchase("""{"productIds":["$urun"],"productId":"$urun","purchaseToken":"x","purchaseState":$durum,"acknowledged":false}""", "imza")

    @Test fun satinAlmaYasamDongusu() {
        SatinAlma.basla(ctx); SatinAlma.isle(emptyList(), true); assertFalse(SatinAlma.premium)
        SatinAlma.isle(listOf(p(4)), false); assertTrue(SatinAlma.beklemede); assertFalse("Bekleyen ödeme premium açmamalı", SatinAlma.premium)
        SatinAlma.isle(listOf(p(0, "baska")), false); assertFalse(SatinAlma.premium)
        SatinAlma.isle(listOf(p(0)), false); assertTrue(SatinAlma.premium); assertFalse(SatinAlma.beklemede)
        assertTrue("Çevrimdışı açılışta da geçerli kalmalı", Kayit.al(ctx).getBoolean("premium", false))
        SatinAlma.isle(emptyList(), false); assertTrue("Vazgeçilen yeni işlem hakkı silmemeli", SatinAlma.premium)
        SatinAlma.isle(emptyList(), true); assertFalse("İade edilince kapanmalı", SatinAlma.premium)
    }

    @Test fun playYokkenGeriYuklemeYanlisBilgiVermez() {
        SatinAlma.basla(ctx); SatinAlma.isle(emptyList(), true)
        var s: Boolean? = true; SatinAlma.yenile { s = it }
        org.robolectric.shadows.ShadowLooper.idleMainLooper(9, java.util.concurrent.TimeUnit.SECONDS)
        assertNull(s)
    }
}
