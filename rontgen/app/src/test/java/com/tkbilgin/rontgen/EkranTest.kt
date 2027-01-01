package com.tkbilgin.rontgen

import android.app.Application
import android.content.Intent
import android.os.BatteryManager
import android.os.Build
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.test.core.app.ApplicationProvider
import com.github.takahirom.roborazzi.captureRoboImage
import com.tkbilgin.rontgen.arac.Rapor
import com.tkbilgin.rontgen.arayuz.RontgenTema
import com.tkbilgin.rontgen.ekran.*
import com.tkbilgin.rontgen.para.SatinAlma
import org.junit.Assert.*
import org.junit.Before
import org.junit.Rule
import com.tkbilgin.rontgen.veri.Cihazlar
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowBuild

@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = "tr-w411dp-h890dp-xxhdpi")
class EkranTest {
    @get:Rule val k = createComposeRule()
    private val ctx get() = ApplicationProvider.getApplicationContext<Application>()

    @Before fun hazirla() {
        ShadowBuild.setModel("Örnek Telefon"); ShadowBuild.setManufacturer("Ornek"); ShadowBuild.setBrand("ornek"); ShadowBuild.setVersionSecurityPatch("2026-12-01"); if (Build.VERSION.SDK_INT >= 31) { ShadowBuild.setSystemOnChipManufacturer("Snapdragon"); ShadowBuild.setSystemOnChipModel("8 Gen 3") }
        @Suppress("DEPRECATION") ctx.sendStickyBroadcast(Intent(Intent.ACTION_BATTERY_CHANGED).putExtra(BatteryManager.EXTRA_LEVEL, 78).putExtra(BatteryManager.EXTRA_SCALE, 100).putExtra(BatteryManager.EXTRA_STATUS, BatteryManager.BATTERY_STATUS_CHARGING).putExtra(BatteryManager.EXTRA_PLUGGED, 1)
            .putExtra(BatteryManager.EXTRA_VOLTAGE, 4120).putExtra(BatteryManager.EXTRA_TEMPERATURE, 314).putExtra(BatteryManager.EXTRA_HEALTH, 2).putExtra(BatteryManager.EXTRA_TECHNOLOGY, "Li-poly").putExtra(BatteryManager.EXTRA_CYCLE_COUNT, 214))
        Shadows.shadowOf(ctx.getSystemService(BatteryManager::class.java)).apply { setLongProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW, 6_400_000); setLongProperty(BatteryManager.BATTERY_PROPERTY_CHARGE_COUNTER, 3_700_000) }
        Shadows.shadowOf(ctx.getSystemService(android.app.ActivityManager::class.java)).setMemoryInfo(android.app.ActivityManager.MemoryInfo().apply { totalMem = 7_900_000_000; availMem = 3_300_000_000; threshold = 200_000_000 })
        org.robolectric.shadows.ShadowStatFs.registerStats(android.os.Environment.getDataDirectory(), 58_000_000, 21_000_000, 21_000_000)
        listOf("0", "1", "2", "3").forEach { Shadows.shadowOf(ctx.getSystemService(android.hardware.camera2.CameraManager::class.java)).addCamera(it, org.robolectric.shadows.ShadowCameraCharacteristics.newCameraCharacteristics()) }
        if (Build.VERSION.SDK_INT >= 26) Shadows.shadowOf(ctx.getSystemService(android.app.usage.StorageStatsManager::class.java)).setStorageDeviceFreeAndTotalBytes(android.os.storage.StorageManager.UUID_DEFAULT, 90_000_000_000, 256_000_000_000)
        Dil.sec(ctx, "tr"); com.tkbilgin.rontgen.arayuz.Tema.sec(ctx, "acik"); TestKayit.sifirla(ctx)
    }

    private val kok = if (SatinAlma.MAGAZA) "build/ekranlar" else "build/ekranlar-premium"

    private fun ac(yol: String, ad: String? = null) {
        k.setContent { RontgenTema { Uygulama(yol) } }
        repeat(12) { k.mainClock.advanceTimeBy(400); Thread.sleep(60); k.waitForIdle() }
        if (ad != null) k.onRoot().captureRoboImage("$kok/$ad.png")
    }

    @Test fun ozet() { ac("ozet", "1-ozet"); k.onNodeWithText("Örnek Telefon").assertExists(); k.onNodeWithText("%78  31°C").assertExists(); k.onNodeWithText("Canlı izleme").assertExists() }
    /** Röntgen canlandırmasının belirli anları: katmanlar, ayrık görünüm, birleşme, tarama, son hal. */
    private fun kareler(on: String) {
        val v = com.tkbilgin.rontgen.ekran.OzetVeri(com.tkbilgin.rontgen.veri.Pil.oku(ctx), 58, 12, 63, 256, 120, "Snapdragon 8 Gen 3", 5)
        var an by mutableStateOf(0f)
        k.setContent { RontgenTema { androidx.compose.runtime.key(an) { com.tkbilgin.rontgen.ekran.RontgenKarti(v, an) { } } } }
        listOf(.35f, .8f, 1.5f, 2.3f, 2.6f, 3.3f, 3.8f, 4.6f).forEachIndexed { i, s -> an = s; k.waitForIdle(); k.onRoot().captureRoboImage("$kok/$on-$i.png") }
    }
    private val modeller = listOf("SM-S928B" to "Samsung", "SM-S948B" to "Samsung", "SM-S931B" to "Samsung", "SM-A566B" to "Samsung", "SM-F766B" to "Samsung", "SM-F966B" to "Samsung",
        "Pixel 10 Pro" to "google", "Pixel 8" to "google", "Xiaomi 15 Ultra" to "Xiaomi", "Xiaomi 17 Pro" to "Xiaomi", "Xiaomi 15" to "Xiaomi", "Redmi Note 14 Pro" to "Redmi", "POCO X7 Pro" to "POCO", "OnePlus 13" to "OnePlus", "OnePlus 15" to "OnePlus", "Nothing Phone (3a)" to "Nothing", "Örnek" to "x", "motorola edge 60" to "motorola")
    /** Yaygın telefonların çizimleri yan yana görülsün diye tek tek kaydedilir. */
    @Test fun rontgenModelleri() {
        val v = com.tkbilgin.rontgen.ekran.OzetVeri(com.tkbilgin.rontgen.veri.Pil.oku(ctx), 58, 12, 63, 256, 120, "Snapdragon 8 Gen 3", 5)
        var an by mutableStateOf(0 to 4.6f)
        k.setContent { RontgenTema { androidx.compose.runtime.key(an) { val (m, b) = modeller[an.first]; val ad = Cihazlar.ad(m, "") ?: m; com.tkbilgin.rontgen.ekran.RontgenKarti(v, an.second, ad to Cihazlar.bicim(ad, b)) { } } } }
        modeller.indices.forEach { i -> an = i to 4.6f; k.waitForIdle(); k.onRoot().captureRoboImage("$kok/model-$i.png") }
        listOf(0, 1, 4, 5, 6).forEach { i -> an = i to 1.5f; k.waitForIdle(); k.onRoot().captureRoboImage("$kok/model-$i-acik.png") }
    }
    @Test fun pazarAdlari() {
        assertEquals("Galaxy S24 Ultra", Cihazlar.ad("SM-S928B", "e3q")); assertEquals("Galaxy A56 5G", Cihazlar.ad("SM-A566B", "")); assertNull(Cihazlar.ad("Örnek Telefon", ""))
        assertTrue(Cihazlar.bicim("Galaxy S24 Ultra", "samsung").kalem); assertEquals(com.tkbilgin.rontgen.ekran.Kat.KAPAKLI, Cihazlar.bicim("Galaxy Z Flip7", "samsung").kat); assertFalse(Cihazlar.bicim("Galaxy S24", "samsung").kalem)
    }
    /** Listedeki her ad için çizim kurulabilmeli ve kamera işlemciye taşmamalı. */
    @Test fun butunModellerCizilebilir() = ctx.assets.list("cihaz")!!.forEach { f -> ctx.assets.open("cihaz/$f").bufferedReader().forEachLine { l -> val ad = l.substringAfter('\t'); listOf("samsung", "xiaomi", "x").forEach { m -> val b = Cihazlar.bicim(ad, m); assertTrue(ad, b.alt <= .67f && b.sag <= 1f && b.kose in .02f.. .2f) } } }
    @Test fun sizinTelefon() { ShadowBuild.setModel("SM-S928B"); ShadowBuild.setBrand("samsung"); ac("ozet", "s24u"); k.onNodeWithText("Galaxy S24 Ultra").assertExists(); k.onNodeWithText("Galaxy S24 Ultra röntgeni").assertExists() }
    @Test fun rontgenKareleri() = kareler("kare")
    @Test fun koyuRontgenKareleri() { koyu(); kareler("k-kare") }
    @Test fun rontgenYenidenOynar() { ac("ozet"); k.onNodeWithContentDescription("Canlandırmayı yeniden oynat").performClick(); k.mainClock.advanceTimeBy(6000); k.waitForIdle(); k.onNodeWithText("%78  31°C").assertIsDisplayed() }
    @Test fun rontgen() { ac("rontgen", "1-rontgen"); k.onNodeWithText("%78  31°C").assertExists() }
    @Test fun koyuRontgen() { koyu(); ac("rontgen", "k-rontgen") }
    /** Ana ekrandaki her simge görünür ve kendi ekranını açar. */
    @Test fun anaEkranSimgeleri() {
        ac("ozet"); val son = mutableListOf("Röntgen" to "Güvenlik durumu", "İkinci el kontrolü" to "Otomatik kontroller", "Pusula" to "Pusula", "Ayarlar" to "Hakkında")
        son.forEach { (ad, beklenen) -> k.onNode(hasScrollAction()).performScrollToNode(hasText(ad)); k.onNodeWithText(ad).performClick(); repeat(4) { k.mainClock.advanceTimeBy(400); Thread.sleep(40); k.waitForIdle() }
            if (k.onAllNodesWithText(beklenen).fetchSemanticsNodes().isEmpty()) k.onNode(hasScrollAction()).performScrollToNode(hasText(beklenen)); k.onNodeWithContentDescription("Geri").performClick(); k.waitForIdle() }
        (Kategori.entries.map { it.kisa } + Arac.entries.map { it.kisa } + "Forum").forEach { k.onNode(hasScrollAction()).performScrollToNode(hasText(it)); assertTrue(it, k.onAllNodesWithText(it).fetchSemanticsNodes().isNotEmpty()) }
        k.onRoot().captureRoboImage("$kok/1-ozet-alt.png")
    }
    /** Listelerde kullanılan her simgenin renkli karşılığı olmalı. */
    @Test fun renkliSimgeler() = (Kategori.entries.map { it.ikon } + Arac.entries.map { it.ikon } + com.tkbilgin.rontgen.ekran.Test.entries.map { it.ikon }).forEach { assertNotNull(ctx.getDrawable(com.tkbilgin.rontgen.arayuz.renkliSimge(it))) }
    @Test fun bilgi() { ac("bilgi", "2-bilgi"); k.onNodeWithText("Pil").performClick(); k.onNodeWithContentDescription("Geri").assertExists() }
    @Test fun pil() { ac("bilgi/PIL", "3-pil"); k.onNodeWithText("Şarj döngüsü").assertExists(); k.onNodeWithText("214").assertExists() }
    @Test fun testler() { TestKayit.yaz(ctx, com.tkbilgin.rontgen.ekran.Test.RENK, true); TestKayit.yaz(ctx, com.tkbilgin.rontgen.ekran.Test.TITRESIM, false); ac("testler", "4-testler") }
    @Test fun araclar() = ac("araclar", "5-araclar")
    @Test fun ikinciEl() { com.tkbilgin.rontgen.ekran.Test.entries.take(9).forEach { TestKayit.yaz(ctx, it, true) }; ac("ikinciel", "6-ikinciel"); k.onNodeWithText("Kaldığınız yerden sürdürün").assertExists() }
    @Test fun premium() { ac("premium", "7-premium"); k.onNodeWithText("Satın al").run { if (SatinAlma.MAGAZA) assertExists() else assertDoesNotExist() }; k.onNodeWithText("Her şey açık", true).run { if (SatinAlma.MAGAZA) assertDoesNotExist() else assertExists() } }
    @Test fun hakkinda() {
        ac("ayarlar"); k.onNode(hasScrollAction()).performScrollToNode(hasText("Sürüm", true)); k.waitForIdle(); k.onRoot().captureRoboImage("$kok/25-hakkinda.png"); k.onNodeWithText("HCaN").assertExists()
        val a = Shadows.shadowOf(ctx)
        k.onNodeWithText("Uygulamanın forum sayfası").performClick(); assertEquals(BuildConfig.FORUM_KONU.ifEmpty { "https://www.tkbilgin.com/forum/konular/android-kaynaklar.87/" }, a.nextStartedActivity?.dataString); assertTrue(com.tkbilgin.rontgen.ekran.FORUM.startsWith("https://www.tkbilgin.com/forum/"))
        k.onNodeWithText("can@tkbilgin.com").performClick(); assertTrue(a.nextStartedActivity.dataString!!.startsWith("mailto:can@tkbilgin.com?"))
    }
    @Test fun ad() = assertEquals(if (SatinAlma.MAGAZA) "TestTer" else "TestTer Premium", ctx.getString(R.string.app_name))
    @Test fun premiumIzinleri() {
        val p = ctx.packageManager.getPackageInfo(ctx.packageName, android.content.pm.PackageManager.GET_PERMISSIONS).requestedPermissions.orEmpty()
        assertEquals(SatinAlma.MAGAZA, "android.permission.INTERNET" in p)
        assertEquals(!SatinAlma.MAGAZA, runCatching { Class.forName("com.google.android.gms.ads.AdView") }.isFailure)
    }
    @Test fun reklamDurumu() { ac("ayarlar", "18-durum"); k.onNode(hasScrollAction()).performScrollToNode(hasText("Sürüm", true)); k.onNodeWithText("Sürüm", true).performClick(); k.onNodeWithText("Reklam durumu", true).assertExists() }
    @Test fun ayarlar() { ac("ayarlar", "8-ayarlar"); k.onNodeWithText("English").performClick(); k.onNodeWithText("Settings").assertExists() }
    @Test fun izle() {
        val az = listOf(3_300_000L, 3_150_000L, 3_150_000L, 2_960_000L, 2_960_000L, 2_260_000L, 2_260_000L, 2_260_000L); var n = 0
        val eski = com.tkbilgin.rontgen.arac.Izleme.olc
        com.tkbilgin.rontgen.arac.Izleme.olc = { c -> n++; val d = (Math.sin(n / 4.0) + Math.sin(n / 1.7)) / 2
            val h = az.mapIndexed { i, a -> com.tkbilgin.rontgen.veri.Islemci.Hizi((a * (.5 + .28 * d + .02 * i)).toLong(), 360_000, a) }
            com.tkbilgin.rontgen.arac.Anlik(com.tkbilgin.rontgen.veri.Islemci.tempo(h), h, (4_600_000_000 + 180_000_000 * d).toLong(), 7_900_000_000, (2_400_000 * (1 + d)).toLong(), (420_000 * (1 - d)).toLong(), com.tkbilgin.rontgen.veri.Pil.oku(c), 0, listOf("İşlemci" to 46.2, "Kasa" to 34.1)) }
        try {
            k.setContent { RontgenTema { Uygulama("arac/izle") } }
            repeat(64) { k.mainClock.advanceTimeBy(1000); Thread.sleep(15); k.waitForIdle() }
            k.onRoot().captureRoboImage("$kok/19-izle.png"); k.onNodeWithText("İşlemci temposu").assertExists()
        } finally { com.tkbilgin.rontgen.arac.Izleme.olc = eski }
    }
    @Test fun bellek() { ac("bilgi/BELLEK", "20-bellek"); k.onNodeWithText("Canlı izle").assertExists() }
    @Test fun depoIzinsiz() {
        Shadows.shadowOf(ctx.getSystemService(android.app.AppOpsManager::class.java)).setMode(android.app.AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), ctx.packageName, android.app.AppOpsManager.MODE_IGNORED)
        ac("arac/depo", "21-depo-izinsiz"); k.onNodeWithText("İzin ekranını aç").assertExists()
    }
    @Test fun depoAyrintili() {
        val gb = 1_000_000_000L; val ben = ctx.packageName
        val o = com.tkbilgin.rontgen.arac.DepoOzeti(256 * gb, 90 * gb, 62 * gb, 31 * gb, 28 * gb, 4 * gb, listOf("Mesajlaşma" to 14L, "Harita" to 6L, "Müzik" to 3L).mapIndexed { i, (a, n) -> com.tkbilgin.rontgen.arac.DepoUyg("$ben.$i", a, n * gb / 4, n * gb, gb / 3) })
        k.setContent { RontgenTema { androidx.compose.runtime.CompositionLocalProvider(com.tkbilgin.rontgen.arayuz.YerelGezgin provides com.tkbilgin.rontgen.arayuz.Gezgin(mutableListOf("arac/depo"))) { com.tkbilgin.rontgen.arayuz.Sayfa("Depolama çözümleyici") { depoIcerik(ctx, o) } } } }
        k.waitForIdle(); k.onNodeWithText("90,0 GB boş").assertExists(); k.onRoot().captureRoboImage("$kok/23-depo.png")
    }
    @Test fun islemci() = ac("bilgi/ISLEMCI", "22-islemci")
    @Test fun sarj() = ac("arac/sarj", "9-sarj")
    @Test fun debloat() = ac("arac/debloat", "10-debloat")
    @Test fun kodlar() = ac("arac/kodlar", "11-kodlar")
    @Test fun pusula() = ac("arac/pusula", "12-pusula")
    @Test fun terazi() = ac("arac/terazi", "13-terazi")
    @Test fun guvenlik() = ac("bilgi/GUVENLIK", "14-guvenlik")
    @Test fun testEkrani() { ac("sira/HOPARLOR", "15-test"); k.onNodeWithText("Sorunsuz").performScrollTo().performClick(); k.onNodeWithText("Mikrofon").assertExists(); assertEquals(true, TestKayit.sonuc[com.tkbilgin.rontgen.ekran.Test.HOPARLOR]) }

    @Test fun dokunmaTestiTamamlaninca() {
        ac("test/DOKUNMA"); k.onNodeWithText("Başlat").performClick(); k.waitForIdle()
        k.onRoot().performTouchInput { down(topLeft + percentOffset(.02f, .01f)); for (s in 0 until 18) for (c in 0 until 9) moveTo(percentOffset((c + .5f) / 9, (s + .5f) / 18)); up() }
        k.waitForIdle(); assertEquals(true, TestKayit.sonuc[com.tkbilgin.rontgen.ekran.Test.DOKUNMA])
    }

    private fun hepsi() {
        var yol by mutableStateOf("ozet")
        k.setContent { androidx.compose.runtime.key(yol) { RontgenTema { Uygulama(yol) } } }
        (Kategori.entries.map { "bilgi/${it.name}" } + com.tkbilgin.rontgen.ekran.Test.entries.map { "test/${it.name}" } + Arac.entries.map { "arac/${it.yol}" } + listOf("uyg/${ctx.packageName}", "uyg/yok.boyle", "premium", "ikinciel", "rontgen", "ayarlar", "rehber", "gizlilik")).forEach { yol = it; k.mainClock.advanceTimeBy(600); Thread.sleep(40); k.waitForIdle(); k.onRoot().assertExists() }
    }
    @Test fun butunEkranlarAcilir() = hepsi()
    @Test @Config(sdk = [26]) fun butunEkranlarEskiAndroidde() = hepsi()
    @Test @Config(sdk = [24]) fun butunEkranlarAndroid7() = hepsi()
    @Test fun video() { ac("arac/video", "24-video"); k.onNodeWithText("Hepsini sırayla oynat").assertExists() }
    @Test fun ingilizce() { Dil.sec(ctx, "en"); ac("ozet", "16-en"); k.onNodeWithText("Second-hand check").assertExists(); k.onNodeWithText("78%  31°C").assertExists() }
    @Test @Config(qualifiers = "tr-w320dp-h640dp-xhdpi") fun kucukEkran() { ctx.resources.configuration.fontScale = 1.3f; ac("ozet", "17-kucuk") }

    @Test fun metinRapor() { val l = Rapor.hepsi(ctx); val m = Rapor.metin(l); assertTrue(m, "Örnek Telefon" in m && "Android" in m) }
    @Test fun bilesen() { val m = android.appwidget.AppWidgetManager.getInstance(ctx); val id = Shadows.shadowOf(m).createWidget(DurumBileseni::class.java, R.layout.bilesen); val v = Shadows.shadowOf(m).getViewFor(id); assertEquals("%78", v.findViewById<android.widget.TextView>(R.id.pil).text.toString()) }

    private fun koyu() = com.tkbilgin.rontgen.arayuz.Tema.sec(ctx, "koyu")
    @Test fun koyuOzet() { koyu(); ac("ozet", "k-ozet") }
    @Test fun koyuBilgi() { koyu(); ac("bilgi", "k-bilgi") }
    @Test fun koyuTestler() { koyu(); TestKayit.yaz(ctx, com.tkbilgin.rontgen.ekran.Test.RENK, true); ac("testler", "k-testler") }
    @Test fun koyuAraclar() { koyu(); ac("araclar", "k-araclar") }
    @Test fun koyuPremium() { koyu(); ac("premium", "k-premium") }
    @Test fun koyuPil() { koyu(); ac("bilgi/PIL", "k-pil") }
    @Test fun koyuGuvenlik() { koyu(); ac("bilgi/GUVENLIK", "k-guvenlik") }
    @Test fun koyuPusula() { koyu(); ac("arac/pusula", "k-pusula") }
    @Test fun koyuTest() { koyu(); ac("sira/HOPARLOR", "k-test") }
    @Test fun koyuButunEkranlar() { koyu(); hepsi() }
    @Test fun temaSecimi() {
        val tema = com.tkbilgin.rontgen.arayuz.Tema; ac("ayarlar"); assertEquals(false, tema.koyu)
        k.onNodeWithText("Karanlık").performClick(); k.waitForIdle(); assertEquals(true, tema.koyu); k.onRoot().captureRoboImage("$kok/k-ayarlar.png")
        tema.yukle(ctx); assertEquals("koyu", tema.secim)
        k.onNodeWithText("Otomatik").performClick()
        listOf(android.content.res.Configuration.UI_MODE_NIGHT_YES to true, android.content.res.Configuration.UI_MODE_NIGHT_NO to false).forEach { (m, b) -> tema.sistemDegisti(android.content.res.Configuration().apply { uiMode = m }); assertEquals(b, tema.koyu) }
    }
    /** Yazı ve zemin çiftleri her iki temada okunur olmalı. */
    @Test fun karsitlik() = listOf("acik", "koyu").forEach { tm ->
        com.tkbilgin.rontgen.arayuz.Tema.sec(ctx, tm)
        val r = com.tkbilgin.rontgen.arayuz.Renk
        fun o(a: androidx.compose.ui.graphics.Color, b: androidx.compose.ui.graphics.Color) = androidx.core.graphics.ColorUtils.calculateContrast(android.graphics.Color.rgb(a.red, a.green, a.blue), android.graphics.Color.rgb(b.red, b.green, b.blue))
        listOf("yazi" to (r.yazi to r.kart), "soluk" to (r.soluk to r.kart), "soluk/zemin" to (r.soluk to r.zemin), "soluk/dugme" to (r.soluk to r.dugme), "ana" to (r.ana to r.kart), "ana/dugme" to (r.ana to r.dugme), "ana/acik" to (r.ana to r.anaAcik), "dugme" to (r.ustu to r.ana), "iyi" to (r.iyi to r.iyiAcik), "iyi dugme" to (r.ustu to r.iyi),
            "uyari" to (r.uyari to r.uyariAcik), "kotu" to (r.kotu to r.kotuAcik), "kotu/dugme" to (r.kotu to r.dugme), "mercan" to (r.mercan to r.kart), "mercan dugme" to (r.ustu to r.mercan), "mor" to (r.mor to r.kart)).forEach { (ad, c) -> assertTrue("$tm $ad ${o(c.first, c.second)}", o(c.first, c.second) >= 4.5) }
    }
    /** Uygulama arka plandayken ölçüm yapılmamalı. */
    @Test fun arkaPlandaOlcumDurur() {
        val sahip = object : androidx.lifecycle.LifecycleOwner { val d = androidx.lifecycle.LifecycleRegistry.createUnsafe(this); override val lifecycle get() = d }
        sahip.d.currentState = androidx.lifecycle.Lifecycle.State.RESUMED; val n = java.util.concurrent.atomic.AtomicInteger()
        k.setContent { androidx.compose.runtime.CompositionLocalProvider(androidx.lifecycle.compose.LocalLifecycleOwner provides sahip) { com.tkbilgin.rontgen.arayuz.oku(araMs = 1000) { n.incrementAndGet() } } }
        fun gec() = repeat(5) { k.mainClock.advanceTimeBy(1000); Thread.sleep(40); k.waitForIdle() }
        gec(); assertTrue("${n.get()}", n.get() >= 3)
        k.runOnUiThread { sahip.d.currentState = androidx.lifecycle.Lifecycle.State.CREATED }; k.waitForIdle(); val durdu = n.get(); gec(); assertEquals(durdu, n.get())
        k.runOnUiThread { sahip.d.currentState = androidx.lifecycle.Lifecycle.State.RESUMED }; gec(); assertTrue(n.get() > durdu)
    }
    @Test fun bilesenTelefonuUyandirmaz() {
        val m = android.appwidget.AppWidgetManager.getInstance(ctx); Shadows.shadowOf(m).createWidget(DurumBileseni::class.java, R.layout.bilesen)
        val a = Shadows.shadowOf(ctx.getSystemService(android.app.AlarmManager::class.java)).scheduledAlarms
        assertEquals(1, a.size); assertEquals(android.app.AlarmManager.ELAPSED_REALTIME, a[0].type)
        DurumBileseni().onDisabled(ctx); assertEquals(0, Shadows.shadowOf(ctx.getSystemService(android.app.AlarmManager::class.java)).scheduledAlarms.size)
    }

    /** Rehberdeki her satır çözülmeli, her bağlantı var olan bir ekrana gitmeli, öteki sürümün metni sızmamalı. */
    @Test fun rehberMetni() = listOf("tr", "en").forEach { dil ->
        Dil.sec(ctx, dil)
        listOf("rehber", "gizlilik").forEach { ad -> val l = com.tkbilgin.rontgen.ekran.Rehber.oku(ctx, ad); assertTrue(l.size >= 6)
            l.forEach { b -> assertTrue(b.ad, b.satirlar.isNotEmpty()); b.satirlar.forEach { assertTrue(it.yazi, it.yazi.isNotBlank() && '{' !in it.yazi && '}' !in it.yazi)
                if (it.tur == '>') { val y = it.yazi.substringBefore('|'); assertTrue(y, y in listOf("ozet", "rontgen", "bilgi", "testler", "araclar", "ayarlar", "ikinciel", "bilgi/PIL") || Arac.entries.any { a -> "arac/${a.yol}" == y }) } } } }
        assertEquals(!SatinAlma.MAGAZA, com.tkbilgin.rontgen.ekran.Rehber.oku(ctx, "rehber").flatMap { it.satirlar }.any { "APK" in it.yazi })
    }
    @Test fun rehber() {
        ac("rehber", "26-rehber"); k.onNodeWithText("İkinci el telefon kontrolü").performScrollTo().performClick(); k.waitForIdle(); k.onRoot().captureRoboImage("$kok/27-rehber-bolum.png")
        k.onNode(hasScrollAction()).performScrollToNode(hasText("Kontrolü aç")); k.onNodeWithText("Kontrolü aç").performClick(); k.waitForIdle(); k.onNodeWithText("Kontrole başla").assertExists()
    }
    @Test fun rehberButunBolumler() {
        var yol by mutableStateOf("rehber/0"); k.setContent { androidx.compose.runtime.key(yol) { RontgenTema { Uygulama(yol) } } }
        com.tkbilgin.rontgen.ekran.Rehber.oku(ctx, "rehber").forEachIndexed { i, b -> yol = "rehber/$i"; k.waitForIdle(); k.onNodeWithText(b.ad).assertExists() }
    }
    @Test fun gizlilik() { koyu(); ac("gizlilik", "k-gizlilik"); k.onNodeWithText("Reklamlar", true).assertExists(); k.onNode(hasScrollAction()).performScrollToNode(hasText("Web sayfasında aç")); k.onNodeWithText("Web sayfasında aç").performClick(); assertEquals("https://www.tkbilgin.com/testter-gizlilik/", Shadows.shadowOf(ctx).nextStartedActivity?.dataString) }
}
