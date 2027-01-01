package com.tkbilgin.rontgen.ekran

import android.content.Context
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.para.SatinAlma
import com.tkbilgin.rontgen.t

/** tur: ' ' paragraf, '-' madde, '1' adım, '>' ekran bağlantısı (yol|yazı). */
class MetinSatiri(val tur: Char, val yazi: String, val no: Int = 0)
class MetinBolumu(val ad: String, val ikon: String, val satirlar: List<MetinSatiri>)

/** Tanıtım ve gizlilik metinleri: assets/rehber-*.txt, gizlilik-*.txt. Forum konuları da aynı metinden üretilir (magaza/forum/uret.py). */
object Rehber {
    private val secenek = Regex("\\{m:([^|}]*)\\|p:([^}]*)\\}")

    fun coz(metin: String, magaza: Boolean): List<MetinBolumu> {
        val l = mutableListOf<MetinBolumu>(); var ad = ""; var ikon = ""; var s = mutableListOf<MetinSatiri>()
        fun bitir() { if (ad.isNotEmpty()) l += MetinBolumu(ad, ikon, s); s = mutableListOf() }
        metin.lineSequence().filter { it.isNotBlank() && !it.startsWith(if (magaza) "{p}" else "{m}") }.forEach { ham ->
            val x = secenek.replace(ham.removePrefix("{m}").removePrefix("{p}")) { it.groupValues[if (magaza) 1 else 2] }
            when {
                x.startsWith("# ") -> { bitir(); ad = x.drop(2).substringBefore('|'); ikon = x.substringAfter('|') }
                x.startsWith("- ") || x.startsWith("> ") -> s += MetinSatiri(x[0], x.drop(2))
                x[0].isDigit() && ". " in x.take(4) -> s += MetinSatiri('1', x.substringAfter(". "), x.substringBefore('.').toInt())
                else -> s += MetinSatiri(' ', x)
            }
        }
        bitir(); return l
    }
    fun oku(c: Context, ad: String) = coz(c.assets.open("$ad-${t("tr", "en")}.txt").bufferedReader().use { it.readText() }, SatinAlma.MAGAZA)
}

private fun simge(ad: String): ImageVector = when (ad) {
    "Smartphone" -> Ikon.Smartphone; "PlayArrow" -> Ikon.PlayArrow; "Home" -> Ikon.Home; "Info" -> Ikon.Info; "BatteryChargingFull" -> Ikon.BatteryChargingFull; "CheckCircle" -> Ikon.CheckCircle; "FactCheck" -> Ikon.FactCheck
    "Pulse" -> Ikon.Pulse; "Donut" -> Ikon.Donut; "SettingsSuggest" -> Ikon.SettingsSuggest; "BugReport" -> Ikon.BugReport; "Speed" -> Ikon.Speed; "Layers" -> Ikon.Layers; "Palette" -> Ikon.Palette
    "PrivacyTip" -> Ikon.PrivacyTip; "WorkspacePremium" -> Ikon.WorkspacePremium; "Mail" -> Ikon.Mail; else -> error(ad)
}

@Composable
fun RehberListesi() {
    val ctx = LocalContext.current; val g = YerelGezgin.current; val l = remember(t("tr", "en")) { Rehber.oku(ctx, "rehber") }
    Sayfa(t("Tanıtım ve kullanım", "Guide"), t("TestTer'in bütün bölümleri, adım adım. İnternet gerekmez.", "Every part of TestTer, step by step. Works offline.")) {
        item { Kart { l.forEachIndexed { i, b -> if (i > 0) Ayirici(); Oge(b.ad, null, simge(b.ikon)) { g.git("rehber/$i") } } } }
    }
}

@Composable
fun RehberBolumu(i: Int) {
    val ctx = LocalContext.current; val g = YerelGezgin.current; val l = remember(t("tr", "en")) { Rehber.oku(ctx, "rehber") }; val b = l[i]
    Sayfa(b.ad) {
        item { Kart { Metin(b) } }
        b.satirlar.filter { it.tur == '>' }.forEach { x -> item { AnaDugme(x.yazi.substringAfter('|')) { x.yazi.substringBefore('|').let { y -> if (y in listOf("ozet", "bilgi", "testler", "araclar")) g.sekme(y) else g.git(y) } } } }
        l.getOrNull(i + 1)?.let { s -> item { YanDugme(t("Sonraki: ", "Next: ") + s.ad, Modifier.fillMaxWidth()) { g.degistir("rehber/${i + 1}") } } }
    }
}

@Composable
fun GizlilikEkrani() {
    val ctx = LocalContext.current; val l = remember(t("tr", "en")) { Rehber.oku(ctx, "gizlilik") }
    Sayfa(t("Gizlilik politikası", "Privacy policy")) {
        l.forEach { b -> item { Kart { Text(b.ad, Modifier.padding(start = 18.dp, top = 16.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana); Metin(b) } } }
        item { YanDugme(t("Web sayfasında aç", "Open on the web"), Modifier.fillMaxWidth(), Ikon.OpenInNew) { webAc(ctx, GIZLILIK) } }
    }
}

@Composable
private fun Metin(b: MetinBolumu) = SelectionContainer { Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
    b.satirlar.filter { it.tur != '>' }.forEach { x -> Row {
        if (x.tur == '-') Text("•", Modifier.width(18.dp), style = MaterialTheme.typography.bodyLarge, color = Renk.ana)
        if (x.tur == '1') Text("${x.no}", Modifier.width(26.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
        val bas = if (x.tur == '-') x.yazi.indexOf(": ") else -1
        Text(buildAnnotatedString { if (bas > 0) { withStyle(SpanStyle(fontWeight = FontWeight.Bold)) { append(x.yazi.take(bas).let { if (it.endsWith('?')) it else "$it:" }) }; append(x.yazi.drop(bas + 1)) } else append(x.yazi) }, Modifier.weight(1f), style = MaterialTheme.typography.bodyLarge)
    } }
} }
