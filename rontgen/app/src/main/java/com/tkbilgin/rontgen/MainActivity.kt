package com.tkbilgin.rontgen

import android.app.Application
import android.os.Bundle
import android.view.KeyEvent
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Build
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Smartphone
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.runtime.snapshots.SnapshotStateList
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.tkbilgin.rontgen.arac.Yetki
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.ekran.*
import com.tkbilgin.rontgen.para.BannerAlani
import com.tkbilgin.rontgen.para.Reklam
import com.tkbilgin.rontgen.para.SatinAlma

class RontgenApp : Application() {
    override fun onCreate() { super.onCreate(); Dil.yukle(this); TestKayit.yukle(this) }
    override fun onConfigurationChanged(c: android.content.res.Configuration) { super.onConfigurationChanged(c); Dil.yukle(this) }
}

class MainActivity : ComponentActivity() {
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        enableEdgeToEdge(SystemBarStyle.light(0, 0), SystemBarStyle.light(0, 0))
        SatinAlma.basla(this); Yetki.basla()
        setContent { RontgenTema { Uygulama(); LaunchedEffect(SatinAlma.bilinen) { if (SatinAlma.bilinen && !SatinAlma.premium) Reklam.basla(this@MainActivity) } } }
    }

    // Uygulama dışında tamamlanan veya iade edilen ödeme geri dönünce görülür.
    override fun onResume() { super.onResume(); SatinAlma.yenile(); if (SatinAlma.bilinen) Reklam.basla(this) }

    override fun onKeyDown(k: Int, e: KeyEvent?): Boolean {
        val d = Tuslar.dinle
        if (d != null && (k == KeyEvent.KEYCODE_VOLUME_UP || k == KeyEvent.KEYCODE_VOLUME_DOWN)) { d(k); return true }
        return super.onKeyDown(k, e)
    }
}

private val kaydedici = listSaver<SnapshotStateList<String>, String>({ it.toList() }, { it.toMutableStateList() })

@Composable
fun Uygulama(ilk: String = "ozet") {
    val yigin = rememberSaveable(saver = kaydedici) { mutableStateListOf(ilk) }
    val g = remember(yigin) { Gezgin(yigin) }
    val sekmeler = listOf(Triple("ozet", t("Röntgen", "X-Ray"), Icons.Rounded.Home), Triple("bilgi", t("Bilgi", "Info"), Icons.Rounded.Smartphone), Triple("testler", t("Testler", "Tests"), Icons.Rounded.CheckCircle), Triple("araclar", t("Araçlar", "Tools"), Icons.Rounded.Build))
    val kok = sekmeler.any { it.first == g.simdi }
    BackHandler(g.yigin.size > 1 || g.simdi != "ozet") { if (!g.geri()) g.sekme("ozet") }
    CompositionLocalProvider(YerelGezgin provides g) {
        Column(Modifier.fillMaxSize().background(Renk.zemin)) {
            val tut = rememberSaveableStateHolder()
            Box(Modifier.weight(1f)) { tut.SaveableStateProvider(g.simdi) { Yonlendir(g.simdi) } }
            // Test ekranlarında reklam yok: yanlış dokunma olur ve dokunmatik testini bozar.
            if (!g.simdi.startsWith("test/") && !g.simdi.startsWith("sira/") && g.simdi != "premium") BannerAlani(if (kok) Modifier else Modifier.navigationBarsPadding())
            if (kok) NavigationBar(containerColor = Renk.kart, tonalElevation = 0.dp) {
                sekmeler.forEach { (y, a, i) -> NavigationBarItem(g.simdi == y, { g.sekme(y) }, { Icon(i, null) }, label = { Text(a, style = MaterialTheme.typography.labelMedium) }, colors = NavigationBarItemDefaults.colors(selectedIconColor = Renk.ana, selectedTextColor = Renk.ana, indicatorColor = Renk.anaAcik, unselectedIconColor = Renk.soluk, unselectedTextColor = Renk.soluk)) }
            }
        }
    }
}

@Composable
private fun Yonlendir(y: String) {
    val p = y.substringAfter('/', "")
    when (y.substringBefore('/')) {
        "bilgi" -> if (p.isEmpty()) BilgiListesi() else BilgiDetay(Kategori.valueOf(p))
        "testler" -> TestListesi()
        "test" -> TestEkrani(Test.valueOf(p), false)
        "sira" -> TestEkrani(Test.valueOf(p), true)
        "araclar" -> AracListesi()
        "arac" -> AracEkrani(Arac.entries.first { it.yol == p })
        "uyg" -> UygulamaDetay(p)
        "ikinciel" -> IkinciElEkrani()
        "ayarlar" -> AyarlarEkrani()
        "premium" -> PremiumEkrani()
        else -> OzetEkrani()
    }
}
