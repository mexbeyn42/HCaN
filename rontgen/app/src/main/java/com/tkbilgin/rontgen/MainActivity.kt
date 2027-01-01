package com.tkbilgin.rontgen

import android.app.Application
import android.os.Build
import android.os.Bundle
import android.view.KeyEvent
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.runtime.snapshots.SnapshotStateList
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.unit.dp
import com.tkbilgin.rontgen.arac.Yetki
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.ekran.*
import com.tkbilgin.rontgen.para.BannerAlani
import com.tkbilgin.rontgen.para.Reklam
import com.tkbilgin.rontgen.para.SatinAlma

class RontgenApp : Application() {
    override fun onCreate() { super.onCreate(); com.tkbilgin.rontgen.veri.Cihazlar.yukle(this); Dil.yukle(this); Tema.yukle(this); TestKayit.yukle(this) }
    override fun onConfigurationChanged(c: android.content.res.Configuration) { super.onConfigurationChanged(c); Dil.yukle(this); Tema.sistemDegisti(c) }
}

class MainActivity : ComponentActivity() {
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        SatinAlma.basla(this); Yetki.basla()
        Tema.sistemDegisti(resources.configuration)
        setContent { LaunchedEffect(Tema.koyu) { cubuklar(Tema.koyu) }; RontgenTema { Uygulama(); LaunchedEffect(SatinAlma.bilinen) { if (SatinAlma.bilinen && !SatinAlma.premium) Reklam.basla(this@MainActivity) } } }
    }

    override fun onConfigurationChanged(c: android.content.res.Configuration) { super.onConfigurationChanged(c); Tema.sistemDegisti(c) }

    private fun cubuklar(koyu: Boolean) {
        // "auto" üç tuşlu gezinmede sistemin yarı saydam zeminini açar. Son renk, tuşları hep beyaz çizen Android 7 içindir.
        enableEdgeToEdge(SystemBarStyle.auto(0, 0) { koyu }, SystemBarStyle.auto(0xCCF2F5F8.toInt(), (if (koyu) 0xB3000000 else 0x990E2A3B).toInt()) { koyu })
        window.setBackgroundDrawable(android.graphics.drawable.ColorDrawable(Renk.zemin.toArgb()))
    }

    // Uygulama dışında tamamlanan veya iade edilen ödeme geri dönünce görülür.
    override fun onResume() { super.onResume(); DurumBileseni.tazele(this); SatinAlma.yenile(); if (SatinAlma.bilinen) Reklam.basla(this) }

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
    val sekmeler = listOf(Triple("ozet", t("Ana ekran", "Home"), Ikon.Home to Ikon.HomeBos), Triple("bilgi", t("Bilgi", "Info"), Ikon.Smartphone to Ikon.SmartphoneBos), Triple("testler", t("Testler", "Tests"), Ikon.CheckCircle to Ikon.CheckCircleBos), Triple("araclar", t("Araçlar", "Tools"), Ikon.Build to Ikon.BuildBos))
    val kok = sekmeler.any { it.first == g.simdi }
    BackHandler(g.yigin.size > 1 || g.simdi != "ozet") { if (!g.geri()) g.sekme("ozet") }
    CompositionLocalProvider(YerelGezgin provides g) {
        Column(Modifier.fillMaxSize().background(Renk.zemin)) {
            val tut = rememberSaveableStateHolder()
            Box(Modifier.weight(1f)) { tut.SaveableStateProvider(g.simdi) { Yonlendir(g.simdi) } }
            // Test ekranlarında reklam yok: yanlış dokunma olur ve dokunmatik testini bozar.
            if (!g.simdi.startsWith("test/") && !g.simdi.startsWith("sira/") && g.simdi != "premium") BannerAlani(if (kok) Modifier else Modifier.navigationBarsPadding())
            if (kok) NavigationBar(containerColor = Renk.kart, tonalElevation = 0.dp) {
                sekmeler.forEach { (y, a, i) -> NavigationBarItem(g.simdi == y, { g.sekme(y) }, { Icon(if (g.simdi == y) i.first else i.second, null) }, label = { Text(a, style = MaterialTheme.typography.labelMedium) }, colors = NavigationBarItemDefaults.colors(selectedIconColor = Renk.ana, selectedTextColor = Renk.ana, indicatorColor = Renk.anaAcik, unselectedIconColor = Renk.soluk, unselectedTextColor = Renk.soluk)) }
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
        "rehber" -> if (p.isEmpty()) RehberListesi() else RehberBolumu(p.toInt())
        "gizlilik" -> GizlilikEkrani()
        "rontgen" -> RontgenEkrani()
        else -> AnaEkran()
    }
}
