package com.tkbilgin.rontgen.ekran

import android.animation.ValueAnimator
import android.os.Build
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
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
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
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
    val genislik = minOf(LocalConfiguration.current.screenWidthDp, 680) - 24
    val sutun = (genislik / (86 * LocalDensity.current.fontScale.coerceIn(1f, 1.3f))).toInt().coerceIn(3, 7)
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
        item { DurumSeridi(v) { g.git(it) } }
        izgara(ust + arac.take(5), sutun, ::git)
        item { Baslik(t("Telefon bilgisi", "Phone info")) }
        izgara(bilgi, sutun, ::git)
        item { Baslik(t("Araçlar", "Tools")) }
        izgara(arac.drop(5) + son, sutun, ::git)
    }
}

private fun LazyListScope.izgara(l: List<Kisayol>, sutun: Int, git: (String) -> Unit) = items(l.chunked(sutun)) { satir ->
    Row(Modifier.fillMaxWidth()) {
        satir.forEach { x ->
            Column(Modifier.weight(1f).clip(RoundedCornerShape(20.dp)).clickable { git(x.yol) }.padding(vertical = 7.dp, horizontal = 2.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                IkonKutu(x.ikon, 66)
                Text(x.ad, Modifier.padding(top = 7.dp), style = MaterialTheme.typography.labelMedium, textAlign = TextAlign.Center, maxLines = 2, overflow = TextOverflow.Ellipsis)
            }
        }
        repeat(sutun - satir.size) { Spacer(Modifier.weight(1f)) }
    }
}

@Composable
private fun DurumSeridi(v: OzetVeri?, git: (String) -> Unit) = Kart { Row(Modifier.fillMaxWidth().padding(6.dp)) {
    listOf(Triple(t("Pil", "Battery"), v?.let { yuzde(it.pil.yuzde) }, "bilgi/PIL"), Triple(t("Isı", "Heat"), v?.let { "${sayi(it.pil.sicaklik, 0)}°C" }, "arac/izle"), Triple("RAM", v?.let { yuzde(it.ramYuzde) }, "arac/izle"), Triple(t("Depo", "Disk"), v?.let { yuzde(it.depoYuzde) }, "bilgi/BELLEK")).forEach { (ad, d, y) ->
        Column(Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).clickable { git(y) }.padding(vertical = 9.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(d ?: "–", style = MaterialTheme.typography.titleLarge, maxLines = 1); Text(ad, style = MaterialTheme.typography.bodySmall, color = Renk.soluk, maxLines = 1)
        }
    }
} }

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
        item { Kart { RontgenCizimi(v) { g.git("bilgi/$it") } } }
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

private data class Uc(val kategori: String, val ad: String, val deger: String, val hedef: Offset)

/** Telefonun iç yapısı; parçalar canlı değerlere göre çizilir, etiketler ilgili bölümü açar. */
@Composable
fun RontgenCizimi(v: OzetVeri?, git: (String) -> Unit) {
    val tara = remember { Animatable(0f) }
    LaunchedEffect(Unit) { if ((Build.VERSION.SDK_INT < 26 || ValueAnimator.areAnimatorsEnabled())) tara.animateTo(1f, tween(1800, 250, LinearEasing)) else tara.snapTo(1f) }
    // hedef: telefon gövdesine göre 0..1 konum
    val sol = listOf(Uc("KAMERA", t("Kamera", "Cameras"), v?.let { "${it.kamera} " + t("adet", "total") } ?: "–", Offset(.24f, .12f)),
        Uc("ISLEMCI", t("İşlemci", "Processor"), v?.soc ?: "–", Offset(.30f, .375f)), Uc("PIL", t("Pil", "Battery"), v?.let { "${yuzde(it.pil.yuzde)}  ${sayi(it.pil.sicaklik, 0)}°C" } ?: "–", Offset(.30f, .74f)))
    val sag = listOf(Uc("EKRAN", t("Ekran", "Display"), v?.let { "${it.hz} Hz" } ?: "–", Offset(.94f, .08f)), Uc("BELLEK", "RAM", v?.let { "${it.ramGb} GB  ${yuzde(it.ramYuzde)}" } ?: "–", Offset(.74f, .34f)),
        Uc("BELLEK", t("Depolama", "Storage"), v?.let { (if (it.depoGb >= 1024) "${it.depoGb / 1024} TB" else "${it.depoGb} GB") + "  ${yuzde(it.depoYuzde)}" } ?: "–", Offset(.76f, .925f)))
    Box(Modifier.fillMaxWidth().height(330.dp).padding(horizontal = 6.dp)) {
        Canvas(Modifier.fillMaxSize()) {
            val h = minOf(size.height * .88f, size.width * .36f / .48f); val w = h * .48f
            val s = Offset((size.width - w) / 2, (size.height - h) / 2)
            telefon(s, Size(w, h), v)
            fun uc(l: List<Uc>, solda: Boolean) = l.forEachIndexed { i, u ->
                val p = Offset(s.x + w * u.hedef.x, s.y + h * u.hedef.y); val y = size.height * (i * 2 + 1) / 6f
                val x = if (solda) s.x - 8.dp.toPx() else s.x + w + 8.dp.toPx()
                val y0 = Path().apply { moveTo(p.x, p.y); lineTo(x, y) }
                drawPath(y0, Renk.ana, style = Stroke(1.2.dp.toPx())); drawCircle(Renk.bosluk, 4.5.dp.toPx(), p); drawCircle(Renk.ana, 3.dp.toPx(), p)
            }
            uc(sol, true); uc(sag, false)
            if (tara.value in .001f..0.999f) {
                val y = s.y + h * tara.value
                drawRect(Brush.verticalGradient(listOf(Color.Transparent, Renk.ana.copy(.28f)), y - 46.dp.toPx(), y), Offset(s.x, maxOf(s.y, y - 46.dp.toPx())), Size(w, minOf(46.dp.toPx(), y - s.y)))
                drawLine(Renk.ana, Offset(s.x - 6.dp.toPx(), y), Offset(s.x + w + 6.dp.toPx(), y), 2.dp.toPx())
            }
        }
        Row(Modifier.fillMaxSize()) {
            BoxWithConstraints(Modifier.fillMaxSize()) {
                val yan = (maxWidth - minOf(330.dp * .88f * .48f, maxWidth * .36f)) / 2 - 10.dp
                EtiketSutun(sol, Modifier.align(Alignment.CenterStart).width(yan), TextAlign.End, git)
                EtiketSutun(sag, Modifier.align(Alignment.CenterEnd).width(yan), TextAlign.Start, git)
            }
        }
    }
}

/** En uzun sözcük sığmıyorsa yazıyı küçültür; "Snapdr-agon" gibi bölünmeyi önler. */
@Composable
private fun sigdir(s: String, stil: androidx.compose.ui.text.TextStyle, en: androidx.compose.ui.unit.Dp): androidx.compose.ui.text.TextStyle {
    val olcer = androidx.compose.ui.text.rememberTextMeasurer(); val px = with(androidx.compose.ui.platform.LocalDensity.current) { en.toPx() }
    val oran = remember(s, stil, px) { px / (s.split(' ').maxOf { olcer.measure(it, stil, softWrap = false).size.width } + 1) }
    return if (oran >= 1f) stil else stil.copy(fontSize = stil.fontSize * oran.coerceAtLeast(.55f))
}

@Composable
private fun EtiketSutun(l: List<Uc>, m: Modifier, yon: TextAlign, git: (String) -> Unit) = BoxWithConstraints(m.fillMaxHeight()) { val en = maxWidth - 12.dp; Column {
    l.forEach { u ->
        Box(Modifier.weight(1f).fillMaxWidth(), if (yon == TextAlign.End) Alignment.CenterEnd else Alignment.CenterStart) {
            Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).clickable { git(u.kategori) }.padding(horizontal = 6.dp, vertical = 8.dp)) {
                Text(u.ad, Modifier.fillMaxWidth(), style = sigdir(u.ad, MaterialTheme.typography.bodySmall, en), color = Renk.soluk, textAlign = yon, maxLines = 1, softWrap = false)
                Text(u.deger, Modifier.fillMaxWidth(), style = sigdir(u.deger, if (LocalConfiguration.current.screenWidthDp < 360) MaterialTheme.typography.titleSmall else MaterialTheme.typography.titleMedium, en), textAlign = yon, maxLines = 2, overflow = TextOverflow.Ellipsis)
            }
        }
    }
} }

private fun DrawScope.telefon(s: Offset, b: Size, v: OzetVeri?) {
    fun x(o: Float) = s.x + b.width * o
    fun y(o: Float) = s.y + b.height * o
    fun kutu(r: Color, sol: Float, ust: Float, en: Float, boy: Float, kose: Float, cizgi: Float? = null) = drawRoundRect(r, Offset(x(sol), y(ust)), Size(b.width * en, b.height * boy), CornerRadius(kose.dp.toPx()), style = if (cizgi == null) androidx.compose.ui.graphics.drawscope.Fill else Stroke(cizgi.dp.toPx()))
    val isk = Renk.govdeCizgi; val ic = Renk.govdeIc
    // yan tuşlar
    kutu(isk, .985f, .20f, .035f, .09f, 2f); kutu(isk, .985f, .32f, .035f, .055f, 2f)
    drawRoundRect(Brush.verticalGradient(listOf(Renk.govdeUst, Renk.govdeAlt), s.y, s.y + b.height), s, b, CornerRadius(22.dp.toPx()))
    drawRoundRect(Renk.govdeKenar, s, b, CornerRadius(22.dp.toPx()), style = Stroke(2.2.dp.toPx()))
    kutu(isk, .035f, .017f, .93f, .966f, 19f, 1f)
    // anakart
    val p = Path().apply { moveTo(x(.08f), y(.045f)); lineTo(x(.92f), y(.045f)); lineTo(x(.92f), y(.51f)); lineTo(x(.5f), y(.51f)); lineTo(x(.5f), y(.46f)); lineTo(x(.08f), y(.46f)); close() }
    drawPath(p, ic.copy(.55f)); drawPath(p, isk, style = Stroke(1.dp.toPx()))
    // kameralar
    kutu(Renk.bosluk.copy(.7f), .11f, .06f, .30f, .215f, 9f); kutu(isk, .11f, .06f, .30f, .215f, 9f, 1f)
    listOf(Offset(.26f, .12f), Offset(.26f, .215f)).forEach { o -> val m = Offset(x(o.x), y(o.y)); drawCircle(Renk.govdeKenar, b.width * .088f, m, style = Stroke(1.6.dp.toPx())); drawCircle(Renk.ana.copy(.30f), b.width * .05f, m) }
    drawCircle(Color(0xFFFFD27A), b.width * .03f, Offset(x(.5f), y(.10f)))
    // yollar
    listOf(.40f, .44f, .48f).forEachIndexed { i, a -> drawLine(isk, Offset(x(a), y(.18f + i * .015f)), Offset(x(a), y(.315f)), 1.dp.toPx()) }
    listOf(.35f, .375f, .40f).forEach { a -> drawLine(isk, Offset(x(.49f), y(a)), Offset(x(.60f), y(a)), 1.dp.toPx()) }
    // işlemci
    kutu(Renk.ana, .16f, .315f, .32f, .12f, 4f); kutu(Color.White.copy(.35f), .22f, .338f, .20f, .074f, 2f, 1f)
    // RAM ve depolama: dolu oran kadar boyanır
    fun yonga(ust: Float, boy: Float, oran: Int?, r: Color) { kutu(Renk.bosluk, .62f, ust, .27f, boy, 3f); kutu(r, .62f, ust, .27f * ((oran ?: 0).coerceIn(4, 100) / 100f), boy, 3f); kutu(r, .62f, ust, .27f, boy, 3f, 1f) }
    yonga(.295f, .085f, v?.ramYuzde, Renk.mor); yonga(.898f, .056f, v?.depoYuzde, Color(0xFF2C8FB0)); kutu(Renk.bosluk.copy(.7f), .60f, .41f, .27f, .07f, 3f); kutu(isk, .60f, .41f, .27f, .07f, 3f, 1f)
    // pil
    kutu(Renk.bosluk, .10f, .545f, .80f, .33f, 9f)
    val d = (v?.pil?.yuzde ?: 0) / 100f
    val pr = if (d <= .15f) Color(0xFFE5717C) else if (d <= .35f) Color(0xFFF2BE58) else if (Tema.koyu) Color(0xFF2F9A66) else Color(0xFF7CCFA0)
    if (d > 0) kutu(pr, .10f, .545f + .33f * (1 - d), .80f, .33f * d, 9f)
    kutu(Renk.govdeKenar, .10f, .545f, .80f, .33f, 9f, 1.6f)
    // kablosuz bobin
    listOf(.25f, .19f, .13f).forEach { drawCircle(Color.White.copy(.65f), b.width * it, Offset(x(.5f), y(.71f)), style = Stroke(1.4.dp.toPx())) }
    // alt: hoparlör, USB
    (0..3).forEach { i -> drawCircle(isk, 1.6.dp.toPx(), Offset(x(.17f + i * .05f), y(.935f))) }
    kutu(Renk.govdeKenar, .40f, .922f, .16f, .026f, 4f)
}
