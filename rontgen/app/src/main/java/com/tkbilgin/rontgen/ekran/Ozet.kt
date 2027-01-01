package com.tkbilgin.rontgen.ekran

import android.os.Build
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.para.SatinAlma
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.*
import kotlin.math.roundToInt

data class OzetVeri(val pil: PilOlcum, val ramYuzde: Int, val ramGb: Int, val depoYuzde: Int, val depoGb: Int, val hz: Int, val soc: String, val kamera: Int)

private class Kisayol(val ad: String, val ikon: ImageVector, val yol: String)

/** Ana ekran: bütün bölümler telefonun uygulama ızgarası gibi tek sayfada. */
@Composable
fun AnaEkran() {
    val ctx = LocalContext.current; val g = YerelGezgin.current; val v = ozetOku()
    // Bölümlerdeki simge sayıları 3, 4 ve 6 sütunda satırları tam doldurur.
    val en = LocalConfiguration.current.screenWidthDp
    val sutun = if (en >= 600) 6 else if (en / LocalDensity.current.fontScale.coerceIn(1f, 1.3f) >= 320) 4 else 3
    val ilk = when (sutun) { 3 -> 6; 6 -> 3; else -> 5 }
    val ust = listOf(Kisayol(t("Röntgen", "X-Ray"), Ikon.Home, "rontgen"), Kisayol(t("İkinci el kontrolü", "Second-hand check"), Ikon.FactCheck, "ikinciel"), Kisayol(t("Donanım testleri", "Hardware tests"), Ikon.CheckCircle, "testler"))
    val son = listOf(Kisayol(t("Kullanım rehberi", "Guide"), Ikon.Info, "rehber"), Kisayol("Forum", Ikon.Forum, "forum"), Kisayol(t("Ayarlar", "Settings"), Ikon.Settings, "ayarlar"))
    val bilgi = Kategori.entries.map { Kisayol(it.kisa, it.ikon, "bilgi/${it.name}") }
    val arac = Arac.entries.filter { it.uygun }.map { Kisayol(it.kisa, it.ikon, "arac/${it.yol}") }
    fun git(y: String) = when (y) { "forum" -> webAc(ctx, FORUM); "testler" -> g.sekme(y); else -> g.git(y) }
    Sayfa(Sistem.pazarAdi(), geri = false, eylem = {
        if (!SatinAlma.premium) IconButton({ g.git("premium") }) { Icon(Ikon.WorkspacePremium, t("Reklamsız sürüm", "Ad-free version"), tint = Renk.mercan) }
        IconButton({ g.git("ayarlar") }) { Icon(Ikon.Settings, t("Ayarlar", "Settings"), tint = Renk.soluk) }
    }) {
        item { AltBaslik() }
        item { RontgenKarti(v) { g.git("bilgi/$it") } }
        izgara(ust + arac.take(ilk), sutun, ::git)
        item { Baslik(t("Telefon bilgisi", "Phone info")) }
        izgara(bilgi, sutun, ::git)
        item { Baslik(t("Araçlar", "Tools")) }
        izgara(arac.drop(ilk) + son, sutun, ::git)
    }
}

private fun LazyListScope.izgara(l: List<Kisayol>, sutun: Int, git: (String) -> Unit) = items(l.chunked(sutun)) { satir ->
    Row(Modifier.fillMaxWidth()) {
        satir.forEach { x ->
            Column(Modifier.weight(1f).clip(RoundedCornerShape(20.dp)).clickable { git(x.yol) }.padding(vertical = 7.dp, horizontal = 2.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                IkonKutu(x.ikon, if (LocalConfiguration.current.screenWidthDp >= 440) 72 else 66)
                Text(x.ad, Modifier.padding(top = 7.dp), style = MaterialTheme.typography.labelMedium, textAlign = TextAlign.Center, maxLines = 2, overflow = TextOverflow.Ellipsis)
            }
        }
        repeat(sutun - satir.size) { Spacer(Modifier.weight(1f)) }
    }
}

@Composable
private fun AltBaslik() = Text(listOfNotNull("Android ${Build.VERSION.RELEASE}", Sistem.arayuz(), Build.MODEL.takeIf { it != Sistem.pazarAdi() }).joinToString("  ·  "), Modifier.padding(horizontal = 2.dp), style = MaterialTheme.typography.bodyMedium, color = Renk.soluk)

@Composable
private fun ozetOku(): OzetVeri? {
    val ctx = LocalContext.current
    // Değişmeyen bilgiler bir kez okunur.
    val sabit = remember { lazy { Triple(Bellek.etiket(Bellek.depoToplam(ctx), Bellek.DEPO), runCatching { Ekran.ekran(ctx).supportedModes.maxOf { it.refreshRate }.roundToInt() }.getOrDefault(60), runCatching { ctx.getSystemService(android.hardware.camera2.CameraManager::class.java).cameraIdList.size }.getOrDefault(0)) } }
    return oku(araMs = 5000) {
        val m = Bellek.ram(ctx); val (top, bos) = Bellek.depo()
        val (kapasite, hz, kamera) = sabit.value
        OzetVeri(Pil.oku(ctx), ((m.totalMem - m.availMem) * 100 / m.totalMem.coerceAtLeast(1)).toInt(), Bellek.etiket(m.totalMem, Bellek.RAM), ((top - bos) * 100 / top.coerceAtLeast(1)).toInt(), kapasite,
            hz, Islemci.soc(), kamera)
    }
}

@Composable
fun RontgenEkrani() {
    val ctx = LocalContext.current; val g = YerelGezgin.current; val v = ozetOku()
    val tempo = oku(araMs = 3000) { Islemci.tempo(Islemci.hizlar()) }
    val guv = oku { Guvenlik.ozet(ctx) }
    Sayfa(t("Röntgen", "X-Ray")) {
        item { AltBaslik() }
        item { RontgenKarti(v) { g.git("bilgi/$it") } }
        item { KaynakKarti(v, tempo) { g.git("arac/izle") } }
        item { GuvenlikKarti(guv) { g.git("bilgi/GUVENLIK") } }
    }
}

@Composable
private fun KaynakKarti(v: OzetVeri?, tempo: Int?, tikla: () -> Unit) = Kart(tikla = tikla) { Column(Modifier.padding(16.dp)) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        IkonKutu(Ikon.Pulse, boy = 36); Text(t("Canlı izleme", "Live monitor"), Modifier.weight(1f).padding(start = 11.dp), style = MaterialTheme.typography.titleMedium)
        Icon(Ikon.KeyboardArrowRight, null, tint = Renk.soluk)
    }
    Row(Modifier.fillMaxWidth().padding(top = 14.dp), horizontalArrangement = Arrangement.SpaceEvenly) {
        listOfNotNull(tempo?.let { Triple(t("İşlemci", "CPU"), it, Renk.ana) }, Triple("RAM", v?.ramYuzde ?: 0, Renk.mor), Triple(t("Depolama", "Storage"), v?.depoYuzde ?: 0, Renk.mercan)).forEach { (ad, n, r) ->
            Column(horizontalAlignment = Alignment.CenterHorizontally) { Halka(n / 100f, r, if (v == null) "–" else yuzde(n), 82); Text(ad, Modifier.padding(top = 6.dp), style = MaterialTheme.typography.bodySmall, color = Renk.soluk) }
        }
    }
} }

@Composable
private fun GuvenlikKarti(o: GuvenlikOzeti?, tikla: () -> Unit) = Kart(tikla = tikla) {
    Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
        val d = o?.let { if (it.puan >= 80) Durum.IYI else if (it.puan >= 55) Durum.UYARI else Durum.KOTU }
        Halka((o?.puan ?: 0) / 100f, Renk.durum(d), "${o?.puan ?: "–"}", 68)
        Spacer(Modifier.width(16.dp))
        Column(Modifier.weight(1f)) {
            Text(t("Güvenlik durumu", "Security status"), style = MaterialTheme.typography.titleMedium)
            if (o != null) {
                Text("Bootloader: ${o.acilisMetin}", style = MaterialTheme.typography.bodySmall, color = Renk.durum(o.acilis))
                Text(if (o.root) t("Root izi bulundu", "Root traces found") else t("Root izi yok", "No root traces"), style = MaterialTheme.typography.bodySmall, color = if (o.root) Renk.kotu else Renk.iyi)
                o.yamaAy?.let { Text(if (it <= 1) t("Güvenlik yaması güncel", "Security patch is current") else t("Güvenlik yaması $it ay önceden", "Security patch is $it months old"), style = MaterialTheme.typography.bodySmall, color = if (it <= 5) Renk.iyi else if (it <= 12) Renk.uyari else Renk.kotu) }
            }
        }
    }
}

@Composable
fun Halka(oran: Float, renk: Color, yazi: String, boy: Int) = Box(Modifier.size(boy.dp), Alignment.Center) {
    Canvas(Modifier.fillMaxSize().padding(4.dp)) {
        val k = Stroke(7.dp.toPx(), cap = androidx.compose.ui.graphics.StrokeCap.Round)
        drawArc(Renk.cizgi, 0f, 360f, false, style = k)
        if (oran > 0) drawArc(renk, -90f, 360 * oran, false, style = k)
    }
    Text(yazi, style = MaterialTheme.typography.titleLarge)
}
