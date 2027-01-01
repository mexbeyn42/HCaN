package com.tkbilgin.rontgen.ekran

import android.animation.ValueAnimator
import android.content.Context
import android.os.Build
import android.os.SystemClock
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.LifecycleStartEffect
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.Cihazlar
import com.tkbilgin.rontgen.veri.Ekran
import com.tkbilgin.rontgen.veri.Sistem
import com.tkbilgin.rontgen.veri.sayi
import com.tkbilgin.rontgen.veri.yuzde

class Lens(val x: Float, val y: Float, val r: Float)
class Ada(val x: Float, val y: Float, val en: Float, val boy: Float, val kose: Float)
enum class Kat { KAPAKLI, KITAP }

/** Bir telefonun arkadan biçimi; uzunluklar gövde genişliğine oranlıdır. [delik] ön kameranın yatay yeri. */
data class Bicim(val kose: Float, val lens: List<Lens>, val flas: Lens?, val ada: List<Ada> = emptyList(), val nokta: Lens? = null, val kalem: Boolean = false, val kat: Kat? = null, val oran: Float = .48f, val delik: Float = .5f) {
    /** Kameranın alt ve sağ sınırı. */
    val alt get() = maxOf(ada.maxOfOrNull { it.y + it.boy } ?: 0f, lens.maxOf { it.y + it.r })
    val sag get() = maxOf(ada.maxOfOrNull { it.x + it.en } ?: 0f, lens.maxOf { it.x + it.r })
}

/** Modelin çizimi; oran, köşe ve ön kamera yeri telefonun kendisinden okunabiliyorsa oradan alınır. */
fun bicimOku(ctx: Context): Bicim {
    val b = Cihazlar.bicim(Sistem.pazarAdi(), Build.BRAND)
    return runCatching {
        val d = Ekran.ekran(ctx); val en = minOf(d.mode.physicalWidth, d.mode.physicalHeight).toFloat(); val boy = maxOf(d.mode.physicalWidth, d.mode.physicalHeight)
        // Açık katlanır ekran ve tabletlerde çizim kapalı telefon ölçüsünde kalır.
        if (en / boy > .6f) return b
        val m = android.util.DisplayMetrics().also { @Suppress("DEPRECATION") d.getRealMetrics(it) }
        val kose = if (Build.VERSION.SDK_INT >= 31) d.getRoundedCorner(android.view.RoundedCorner.POSITION_TOP_LEFT)?.radius?.let { it.toFloat() / minOf(m.widthPixels, m.heightPixels) } else null
        val delik = if (Build.VERSION.SDK_INT >= 29 && d.rotation == 0) d.cutout?.boundingRectTop?.takeIf { !it.isEmpty }?.let { it.exactCenterX() / m.widthPixels } else null
        b.copy(oran = (en / boy * 1.04f).coerceIn(.42f, .6f), kose = kose?.takeIf { it > .01f }?.let { (it + .015f).coerceIn(.04f, .2f) } ?: b.kose, delik = delik?.takeIf { it in .05f.. .95f } ?: .5f)
    }.getOrDefault(b)
}

private data class Uc(val kategori: String, val ad: String, val deger: String, val hedef: Offset)

/**
 * Röntgen canlandırması. Bir kez oynar ve durur; dururken hiçbir kare çizilmez, pil harcanmaz.
 * Saniyeler: 0 katmanlar belirir, 0,2 ayrılır, 1,9 birleşir, 2,85 taranıp renklenir, 4 ölçü çizgisi.
 */
object RontgenOynatici {
    const val SURE = 4.6f
    /** Aynı açılışta sayfalar arasında gezerken her dönüşte yeniden oynamasın. */
    private const val ARA = 5 * 60_000L
    private var son = Long.MIN_VALUE
    fun zamani(): Boolean = (son == Long.MIN_VALUE || SystemClock.elapsedRealtime() - son > ARA).also { if (it) son = SystemClock.elapsedRealtime() }
}

private fun aralik(t: Float, a: Float, b: Float): Float { val x = ((t - a) / (b - a)).coerceIn(0f, 1f); return x * x * (3 - 2 * x) }

/** Başlığı ve yeniden oynatma düğmesiyle birlikte kart. [kare] verilirse canlandırma o saniyede durur. */
@Composable
fun RontgenKarti(v: OzetVeri?, kare: Float? = null, ornek: Pair<String, Bicim>? = null, git: (String) -> Unit) {
    val ctx = LocalContext.current; val ad = ornek?.first ?: remember { Sistem.pazarAdi() }; val bicim = ornek?.second ?: remember { bicimOku(ctx) }
    val an = remember { Animatable(kare ?: RontgenOynatici.SURE) }
    var tur by remember { mutableIntStateOf(0) }
    if (kare == null) {
        LifecycleStartEffect(Unit) { if (RontgenOynatici.zamani()) tur++; onStopOrDispose { } }
        LaunchedEffect(tur) {
            if (tur == 0) return@LaunchedEffect
            if (Build.VERSION.SDK_INT >= 26 && !ValueAnimator.areAnimatorsEnabled()) return@LaunchedEffect
            an.snapTo(0f); an.animateTo(RontgenOynatici.SURE, tween((RontgenOynatici.SURE * 1000).toInt(), easing = LinearEasing))
        }
    }
    Kart {
        Row(Modifier.padding(start = 18.dp, end = 6.dp, top = 4.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(t("$ad röntgeni", "$ad X-ray"), Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, maxLines = 2, overflow = TextOverflow.Ellipsis)
            IconButton({ tur++ }) { Icon(Ikon.PlayArrow, t("Canlandırmayı yeniden oynat", "Replay animation"), tint = Renk.soluk) }
        }
        RontgenCizimi(v, bicim, { an.value }, git)
    }
}

@Composable
private fun RontgenCizimi(v: OzetVeri?, c: Bicim, saniye: () -> Float, git: (String) -> Unit) {
    // hedef: telefon gövdesine göre 0..1 konum
    val sol = listOf(Uc("KAMERA", t("Kamera", "Cameras"), v?.let { "${it.kamera} " + t("adet", "total") } ?: "–", Offset(c.lens[0].x, c.lens[0].y * c.oran)),
        Uc("ISLEMCI", t("İşlemci", "Processor"), v?.soc ?: "–", Offset(.30f, .375f)), Uc("PIL", t("Pil", "Battery"), v?.let { "${yuzde(it.pil.yuzde)}  ${sayi(it.pil.sicaklik, 0)}°C" } ?: "–", Offset(.20f, .74f)))
    val sag = listOf(Uc("EKRAN", t("Ekran", "Display"), v?.let { "${it.hz} Hz" } ?: "–", Offset(.94f, .08f)), Uc("BELLEK", "RAM", v?.let { "${it.ramGb} GB  ${yuzde(it.ramYuzde)}" } ?: "–", Offset(.76f, .325f)),
        Uc("BELLEK", t("Depolama", "Storage"), v?.let { (if (it.depoGb >= 1024) "${it.depoGb / 1024} TB" else "${it.depoGb} GB") + "  ${yuzde(it.depoYuzde)}" } ?: "–", Offset(if (c.kalem) .71f else .76f, .927f)))
    val ctx = LocalContext.current; val olcer = rememberTextMeasurer()
    val kucuk = MaterialTheme.typography.labelSmall
    val mm = remember { Ekran.genislikMm(ctx)?.let { "≈ $it mm" } }
    val olcu = remember(mm, kucuk) { mm?.let { olcer.measure(it, kucuk.copy(fontSize = 10.sp)) } }
    val katman = listOf(t("Arka kapak", "Back cover"), if (c.kalem) t("Anakart, pil ve S Pen", "Board, battery, S Pen") else t("Anakart ve pil", "Board and battery"), t("Metal kasa", "Metal frame"), if (c.kat != null) t("Katlanır ekran", "Folding display") else t("Ekran", "Display"))
    Box(Modifier.fillMaxWidth().height(340.dp).padding(horizontal = 6.dp)) {
        Canvas(Modifier.fillMaxSize()) {
            val s = saniye()
            val h = minOf(size.height * .86f, size.width * .36f / c.oran); val w = h * c.oran
            zeminIzgarasi()
            val m = Offset(size.width / 2, size.height / 2 - 4.dp.toPx()); val o = Offset(m.x - w / 2, m.y - h / 2)
            katmanlar(s, m, Size(w, h), c, v, katman, olcer, kucuk)
            tarama(s, o, Size(w, h))
            listOf(sol to true, sag to false).forEach { (l, solda) -> l.forEachIndexed { i, u -> cizgiUcu(aralik(s, taramaAni(u.hedef.y), taramaAni(u.hedef.y) + .35f), Offset(o.x + w * u.hedef.x, o.y + h * u.hedef.y), if (solda) o.x else o.x + w, size.height * (i * 2 + 1) / 6f, solda) } }
            if (olcu != null) olcuCizgisi(aralik(s, 4f, 4.5f), o, Size(w, h), olcu)
        }
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val yan = (maxWidth - minOf(340.dp * .86f * c.oran, maxWidth * .36f)) / 2 - 10.dp
            EtiketSutun(sol, Modifier.align(Alignment.CenterStart).width(yan), TextAlign.End, saniye, git)
            EtiketSutun(sag, Modifier.align(Alignment.CenterEnd).width(yan), TextAlign.Start, saniye, git)
        }
    }
}

private const val TARA_BAS = 2.85f
private const val TARA_SON = 4f
private fun taramaAni(y: Float) = TARA_BAS + (TARA_SON - TARA_BAS) * y

/** Teknik resim kâğıdı: seyrek noktalar. */
private fun DrawScope.zeminIzgarasi() {
    val a = 20.dp.toPx(); val n = (size.width / a).toInt(); val x0 = (size.width - n * a) / 2; val boy = size.height
    val nokta = buildList { for (i in 0..n) { var y = a / 2; while (y < boy) { add(Offset(x0 + i * a, y)); y += a } } }
    drawPoints(nokta, PointMode.Points, Renk.cizgi, 1.6.dp.toPx(), StrokeCap.Round)
}

private fun DrawScope.cizgiUcu(k: Float, p: Offset, kenar: Float, y: Float, solda: Boolean) {
    if (k <= 0f) return
    val yon = if (solda) -1 else 1; val e = Offset(kenar + yon * 7.dp.toPx(), y); val u = Offset(e.x + yon * 7.dp.toPx(), y)
    val a = (k / .8f).coerceAtMost(1f); val b = ((k - .8f) / .2f).coerceIn(0f, 1f); val kal = 1.3.dp.toPx()
    drawLine(Renk.ana, p, Offset(p.x + (e.x - p.x) * a, p.y + (e.y - p.y) * a), kal, StrokeCap.Round)
    if (b > 0) drawLine(Renk.ana, e, Offset(e.x + (u.x - e.x) * b, y), kal, StrokeCap.Round)
    if (k < 1f) drawCircle(Renk.ana.copy((1 - k) * .5f), (4 + 12 * k).dp.toPx(), p, style = Stroke(1.5.dp.toPx()))
    drawCircle(Renk.bosluk, 4.5.dp.toPx() * a, p); drawCircle(Renk.ana, 3.dp.toPx() * a, p)
}

private fun DrawScope.olcuCizgisi(k: Float, o: Offset, b: Size, yazi: TextLayoutResult) {
    if (k <= 0f) return
    val y = o.y + b.height + 13.dp.toPx(); val x = o.x + b.width / 2; val bos = yazi.size.width / 2f + 5.dp.toPx(); val son = maxOf(b.width / 2, bos + 8.dp.toPx()); val u = 3.5.dp.toPx(); val r = Renk.govdeKenar; val kal = 1.dp.toPx()
    listOf(-1f, 1f).forEach { d ->
        val bas = x + d * bos; val uc = bas + d * (son - bos) * k
        drawLine(r, Offset(bas, y), Offset(uc, y), kal)
        if (k == 1f) { drawLine(r, Offset(uc, y), Offset(uc - d * u, y - u), kal); drawLine(r, Offset(uc, y), Offset(uc - d * u, y + u), kal) }
    }
    drawText(yazi, Renk.soluk, Offset(x - yazi.size.width / 2, y - yazi.size.height / 2), k)
}

private fun DrawScope.tarama(s: Float, o: Offset, b: Size) {
    val k = (s - TARA_BAS) / (TARA_SON - TARA_BAS); if (k <= 0f || k >= 1f) return
    val y = o.y + b.height * k; val iz = minOf(54.dp.toPx(), y - o.y); val tas = 9.dp.toPx()
    drawRect(Brush.verticalGradient(listOf(Color.Transparent, Renk.ana.copy(.32f)), y - 54.dp.toPx(), y), Offset(o.x, y - iz), Size(b.width, iz))
    drawLine(Renk.ana.copy(.25f), Offset(o.x - tas, y), Offset(o.x + b.width + tas, y), 7.dp.toPx(), StrokeCap.Round)
    drawLine(Renk.ana, Offset(o.x - tas, y), Offset(o.x + b.width + tas, y), 2.dp.toPx(), StrokeCap.Round)
}

/** Dört katman: önce açılı ve ayrık durur, sonra düz telefona birleşir. */
private fun DrawScope.katmanlar(s: Float, m: Offset, b: Size, c: Bicim, v: OzetVeri?, ad: List<String>, olcer: TextMeasurer, stil: TextStyle) {
    val e = 1 - aralik(s, 1.9f, 2.8f)                       // 1 açılı görünüm, 0 düz
    val acik = .25f + .75f * aralik(s, .2f, 1.25f)           // katmanların birbirinden uzaklığı
    val adim = size.height * .15f
    // 32 derece döndürülüp yassıltılmış izdüşüm ile düz görünüm arası
    fun ara(duz: Float, egik: Float) = duz + (egik - duz) * e
    val ax = ara(1f, .68f); val ay = ara(0f, -.22f); val bx = ara(0f, .42f); val by = ara(1f, .35f)
    fun yer(x: Float, y: Float, z: Float) = Offset(m.x + ax * (x - b.width / 2) + bx * (y - b.height / 2), m.y + ay * (x - b.width / 2) + by * (y - b.height / 2) - z)
    fun z(i: Int) = (i - 1.5f) * adim * acik * e

    fun gor(i: Int) = aralik(s, i * .14f, i * .14f + .5f)
    // katman köşelerini birleştiren kesik çizgiler
    val kesik = aralik(s, .6f, 1f) * aralik(e, .5f, 1f)
    if (kesik > 0) listOf(0f to 0f, 1f to 0f, 0f to 1f, 1f to 1f).forEach { (x, y) ->
        val kx = b.width * (.05f + .9f * x); val ky = b.height * (.025f + .95f * y)
        drawLine(Renk.govdeKenar.copy(.6f * kesik), yer(kx, ky, z(0)), yer(kx, ky, z(3)), 1.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 4.dp.toPx())))
    }
    for (i in 0..3) {
        val g = gor(i) * if (i == 3) aralik(e, 0f, .45f) else 1f
        if (g <= 0f) continue
        val p = yer(0f, 0f, z(i) - (1 - gor(i)) * 22.dp.toPx())
        val mt = Matrix().apply { this[0, 0] = ax; this[0, 1] = ay; this[1, 0] = bx; this[1, 1] = by; this[3, 0] = p.x; this[3, 1] = p.y }
        withTransform({ transform(mt) }) {
            when (i) {
                0 -> arkaKapak(b, c, g, e)
                1 -> {
                    val cekme = .16f * aralik(s, .7f, 1.3f) * (1 - aralik(s, 1.9f, 2.6f)) // kalem yuvasından çıkıp geri girer
                    val k = ((s - TARA_BAS) / (TARA_SON - TARA_BAS)).coerceIn(0f, 1f)
                    val pil = (v?.pil?.yuzde ?: 0) / 100f * aralik(s, 3.5f, 4.4f)
                    if (k < 1f) clipRect(-9f, b.height * k, b.width + 9f, b.height * 1.3f) { Parcalar(this, b, c, g, false).ciz(v, 0f, cekme) }
                    if (k > 0f) clipRect(-9f, -9f, b.width + 9f, if (k == 1f) b.height + 9f else b.height * k) { Parcalar(this, b, c, g, true).ciz(v, pil, 0f); akim(b, c, s) }
                }
                2 -> kasa(b, c, g)
                3 -> ekranPaneli(b, c, g)
            }
        }
        // ayrık haldeyken katman adı, sırayla sağda ve solda
        val yaz = aralik(s, .85f + i * .1f, 1.15f + i * .1f) * (1 - aralik(s, 1.75f, 2f))
        if (yaz > 0f) {
            val sagda = i % 2 == 1; val kose = if (sagda) yer(b.width, b.height * .97f, z(i)) else yer(0f, b.height * .03f, z(i)); val d = if (sagda) 1 else -1
            val yazi = olcer.measure(ad[i], stil, constraints = Constraints(maxWidth = ((if (sagda) size.width - kose.x else kose.x) - 20.dp.toPx()).toInt().coerceAtLeast(40)))
            val bas = kose.x + d * 5.dp.toPx(); val uc = kose.x + d * 14.dp.toPx()
            drawLine(Renk.ana.copy(yaz), Offset(bas, kose.y), Offset(bas + (uc - bas) * yaz, kose.y), 1.3.dp.toPx(), StrokeCap.Round)
            drawText(yazi, Renk.yazi, Offset(if (sagda) uc + 4.dp.toPx() else uc - 4.dp.toPx() - yazi.size.width, kose.y - yazi.size.height / 2), yaz)
        }
    }
}

private fun kose(b: Size, c: Bicim) = CornerRadius(b.width * c.kose)

private fun DrawScope.arkaKapak(b: Size, c: Bicim, g: Float, e: Float) {
    drawRoundRect(Brush.verticalGradient(listOf(Renk.govdeUst, Renk.govdeAlt), 0f, b.height), Offset.Zero, b, kose(b, c), alpha = g)
    izle(b, c, g, Renk.govdeKenar)
    // ayrık haldeyken kapağın içindeki bobin görünür
    if (e > 0) listOf(.25f, .21f, .17f, .13f).forEach { drawCircle(Renk.govdeCizgi.copy(g * e), b.width * it, Offset(b.width * .5f, b.height * .71f), style = Stroke(1.2.dp.toPx())) }
    if (e > 0) c.lens.forEach { drawCircle(Renk.govdeCizgi.copy(g * e), b.width * it.r, Offset(b.width * it.x, b.width * it.y), style = Stroke(1.2.dp.toPx())) }
    if (e > 0) c.ada.forEach { drawRoundRect(Renk.govdeCizgi.copy(g * e), Offset(b.width * it.x, b.width * it.y), Size(b.width * it.en, b.width * it.boy), CornerRadius(b.width * it.kose), style = Stroke(1.2.dp.toPx())) }
}

/** Dış çizgiyi kalemle çizilir gibi uzatır. */
private fun DrawScope.izle(b: Size, c: Bicim, k: Float, r: Color) {
    val y = Path().apply { addRoundRect(RoundRect(Rect(Offset.Zero, b), kose(b, c))) }; val kal = Stroke(2.dp.toPx())
    if (k >= 1f) { drawPath(y, r, style = kal); return }
    val o = PathMeasure().apply { setPath(y, false) }; val p = Path(); o.getSegment(0f, o.length * k, p, true); drawPath(p, r, style = kal)
}

private fun DrawScope.kasa(b: Size, bc: Bicim, g: Float) {
    val r = Renk.govdeKenar.copy(g); val c = Renk.govdeCizgi.copy(g); val k = b.width * .03f
    listOf(.20f to .09f, .32f to .055f).forEach { (y, h) -> drawRoundRect(r, Offset(b.width * .992f, b.height * y), Size(b.width * .026f, b.height * h), CornerRadius(2.dp.toPx())) }
    drawRoundRect(r, Offset.Zero, b, kose(b, bc), style = Stroke(2.2.dp.toPx()))
    drawRoundRect(c, Offset(k, k), Size(b.width - 2 * k, b.height - 2 * k), CornerRadius(b.width * (bc.kose - .025f).coerceAtLeast(.02f)), style = Stroke(1.dp.toPx()))
    when (bc.kat) { // menteşe
        Kat.KAPAKLI -> { drawRoundRect(Renk.govdeUst.copy(g), Offset(0f, b.height * .512f), Size(b.width, b.height * .028f)); listOf(.512f, .526f, .54f).forEach { drawLine(r, Offset(0f, b.height * it), Offset(b.width, b.height * it), 1.4.dp.toPx()) } }
        Kat.KITAP -> listOf(.045f, .07f).forEach { drawLine(r, Offset(b.width * it, k), Offset(b.width * it, b.height - k), 1.4.dp.toPx()) }
        null -> {}
    }
    // anten ayrımları
    listOf(.14f, .86f).forEach { y -> listOf(0f, b.width - k).forEach { x -> drawLine(c, Offset(x, b.height * y), Offset(x + k, b.height * y), 1.6.dp.toPx()) } }
}

private fun DrawScope.ekranPaneli(b: Size, c: Bicim, g: Float) {
    drawRoundRect(Brush.linearGradient(listOf(Renk.ana.copy(.34f), Renk.mor.copy(.34f)), Offset.Zero, Offset(b.width, b.height)), Offset.Zero, b, kose(b, c), alpha = g)
    val p = Path().apply { moveTo(b.width * .55f, b.height * .02f); lineTo(b.width * .97f, b.height * .02f); lineTo(b.width * .97f, b.height * .22f); lineTo(b.width * .05f, b.height * .72f); lineTo(b.width * .05f, b.height * .30f); close() }
    drawPath(p, Color.White.copy(.16f * g))
    izle(b, c, g, Renk.ana)
    if (c.kat == Kat.KAPAKLI) drawLine(Renk.ana.copy(.6f * g), Offset(0f, b.height * .526f), Offset(b.width, b.height * .526f), 1.2.dp.toPx())
    if (c.kat == Kat.KITAP) drawLine(Renk.ana.copy(.6f * g), Offset(b.width * .07f, 0f), Offset(b.width * .07f, b.height), 1.2.dp.toPx())
    drawCircle(Renk.ana.copy(g), b.width * .032f, Offset(b.width * c.delik, b.height * .045f))
}

/** Tarama bitince işlemciden parçalara giden kısa sinyaller. */
private fun DrawScope.akim(b: Size, c: Bicim, s: Float) {
    val k = (s - 3.7f) / .85f; if (k <= 0f || k >= 1f) return
    fun n(x: Float, y: Float) = Offset(b.width * x, b.height * y)
    listOf(listOf(n(.46f, .345f), n(.62f, .345f)), listOf(n(.46f, .40f), n(.55f, .40f), n(.55f, .425f), n(.62f, .425f)), listOf(n(.31f, .32f), n(.31f, c.alt * c.oran)), listOf(n(.31f, .56f), n(.31f, .44f))).forEach { y ->
        val boy = y.zipWithNext { p, q -> (q - p).getDistance() }; var kalan = boy.sum() * ((k * 2) % 1f)
        for ((j, d) in boy.withIndex()) { if (kalan <= d) { val p = y[j] + (y[j + 1] - y[j]) * (kalan / d); drawCircle(Renk.mercan.copy(.3f), 5.dp.toPx(), p); drawCircle(Renk.mercan, 2.4.dp.toPx(), p); break }; kalan -= d }
    }
}

/** İç parçalar; [dolu] değilse yalnızca teknik çizgiler çizilir. Ölçüler gövdeye göre 0..1. */
private class Parcalar(val d: DrawScope, val b: Size, val c: Bicim, val g: Float, val dolu: Boolean) {
    private fun x(o: Float) = b.width * o
    private fun y(o: Float) = b.height * o
    private fun dp(n: Float) = with(d) { n.dp.toPx() }
    private val hat = if (dolu) Renk.govdeCizgi else Renk.govdeKenar

    private fun kutu(renk: Color?, sol: Float, ust: Float, en: Float, boy: Float, kose: Float, cizgi: Color? = hat, kalin: Float = 1f) {
        val o = Offset(x(sol), y(ust)); val s = Size(x(en), y(boy)); val k = CornerRadius(dp(kose))
        if (dolu && renk != null) d.drawRoundRect(renk, o, s, k, alpha = g * renk.alpha)
        if (cizgi != null) d.drawRoundRect(cizgi, o, s, k, alpha = g * cizgi.alpha, style = Stroke(dp(kalin)))
    }
    private fun daire(renk: Color?, mx: Float, my: Float, r: Float, cizgi: Color? = hat, kalin: Float = 1f) {
        if (dolu && renk != null) d.drawCircle(renk, x(r), Offset(x(mx), y(my)), alpha = g * renk.alpha)
        if (cizgi != null) d.drawCircle(cizgi, x(r), Offset(x(mx), y(my)), alpha = g * cizgi.alpha, style = Stroke(dp(kalin)))
    }
    private fun yol(vararg n: Float) { for (i in 0 until n.size / 2 - 1) d.drawLine(hat, Offset(x(n[i * 2]), y(n[i * 2 + 1])), Offset(x(n[i * 2 + 2]), y(n[i * 2 + 3])), dp(1f), alpha = g) }

    fun ciz(v: OzetVeri?, pil: Float, cekme: Float) {
        val kam = c.alt * c.oran // kameranın alt kenarı, boya oranla
        val sagBos = c.sag < .6f // kameranın sağında parça için yer var mı
        val pe = if (c.kalem) .71f else .80f
        // anakart
        val p = Path().apply { moveTo(x(.08f), y(.045f)); lineTo(x(.92f), y(.045f)); lineTo(x(.92f), y(.51f)); lineTo(x(.54f), y(.51f)); lineTo(x(.50f), y(.485f)); lineTo(x(.08f), y(.485f)); close() }
        if (dolu) d.drawPath(p, Renk.govdeIc, alpha = .6f * g)
        d.drawPath(p, hat, alpha = g, style = Stroke(dp(1f)))
        // vidalar
        listOf(.13f to .467f, .87f to .07f, .87f to .49f, .58f to .07f).forEach { (a, c) -> daire(Renk.bosluk, a, c, .018f) }
        // yollar
        yol(.46f, .345f, .62f, .345f); yol(.46f, .36f, .58f, .36f, .58f, .31f, .62f, .31f); yol(.46f, .40f, .55f, .40f, .55f, .425f, .62f, .425f)
        yol(.31f, .32f, .31f, kam); yol(.34f, .32f, .34f, kam); if (sagBos) yol(.37f, .32f, .37f, .306f, .58f, .306f, .58f, .24f); yol(.31f, .44f, .31f, .56f); yol(.35f, .44f, .35f, .56f)
        // ön kamera, ahize ve ekran bağlantısı
        if (sagBos) { kutu(Renk.govdeKenar, .62f, .058f, .17f, .012f, 2f); kutu(Renk.bosluk.copy(.8f), .64f, .10f, .23f, .12f, 4f); listOf(.12f, .145f, .17f, .195f).forEach { yol(.67f, it, .84f, it) } }
        // kameralar: genişliğe oranlı ölçü kullanır
        c.ada.forEach { a ->
            val o = Offset(x(a.x), x(a.y)); val s = Size(x(a.en), x(a.boy)); val k = CornerRadius(x(a.kose))
            if (dolu) d.drawRoundRect(Renk.bosluk, o, s, k, alpha = g * .8f); d.drawRoundRect(hat, o, s, k, alpha = g, style = Stroke(dp(1.2f)))
        }
        c.lens.forEach { l -> val ly = l.y * c.oran
            daire(Renk.govdeIc, l.x, ly, l.r, Renk.govdeKenar, 1.5f); daire(Color(0xFF17313D), l.x, ly, l.r * .68f)
            daire(Color(0xFF3A6FA8), l.x, ly, l.r * .36f, null); if (dolu) daire(Color.White.copy(.85f), l.x - l.r * .22f, ly - l.r * .12f, l.r * .13f, null)
        }
        c.flas?.let { daire(Color(0xFFFFD27A), it.x, it.y * c.oran, it.r) }; c.nokta?.let { daire(Color(0xFF17313D), it.x, it.y * c.oran, it.r) }
        // işlemci: bacaklar, gövde, çekirdekler
        for (i in 0..6) { val a = .175f + i * .045f; yol(a, .312f, a, .32f); yol(a, .44f, a, .448f) }
        for (i in 0..5) { val c = .333f + i * .019f; yol(.145f, c, .16f, c); yol(.46f, c, .475f, c) }
        kutu(Renk.ana, .16f, .32f, .30f, .12f, 4f, if (dolu) null else hat)
        for (i in 0..2) for (j in 0..1) kutu(Color.White.copy(.22f), .20f + i * .078f, .34f + j * .042f, .062f, .034f, 1.5f, if (dolu) Color.White.copy(.45f) else hat, .8f)
        // RAM ve depolama: dolu oran kadar boyanır
        fun yonga(ust: Float, oran: Int?, r: Color, boy: Float = .075f, ge: Float = .27f) {
            kutu(Renk.bosluk, .62f, ust, ge, boy, 3f, null); if (dolu) kutu(r, .62f, ust, ge * ((oran ?: 0).coerceIn(4, 100) / 100f), boy, 3f, null)
            kutu(null, .62f, ust, ge, boy, 3f, if (dolu) r else hat, 1.2f)
        }
        yonga(.29f, v?.ramYuzde, Renk.mor); yonga(.902f, v?.depoYuzde, Color(0xFF2C8FB0), .05f, if (c.kalem) .19f else .27f)
        kutu(Renk.bosluk.copy(.7f), .62f, .39f, .27f, .075f, 3f); listOf(.41f, .4275f, .445f).forEach { yol(.66f, it, .85f, it) }
        // pil
        kutu(Renk.bosluk, .10f, .555f, pe, .32f, 9f, null); kutu(Renk.govdeKenar, .26f, .54f, .14f, .018f, 2f)
        if (dolu && pil > 0) {
            val r = if (pil <= .15f) Color(0xFFE5717C) else if (pil <= .35f) Color(0xFFF2BE58) else if (Tema.koyu) Color(0xFF2F9A66) else Color(0xFF7CCFA0)
            val kap = Path().apply { addRoundRect(RoundRect(Rect(Offset(x(.10f), y(.555f)), Size(x(pe), y(.32f))), CornerRadius(dp(9f)))) }
            d.drawContext.canvas.save(); d.drawContext.canvas.clipPath(kap)
            val ust = .555f + .32f * (1 - pil); d.drawRect(Brush.verticalGradient(listOf(r, r.copy(.72f)), y(ust), y(.875f)), Offset(x(.10f), y(ust)), Size(x(pe), y(.32f * pil)), alpha = g); d.drawContext.canvas.restore()
        }
        kutu(null, .10f, .555f, pe, .32f, 9f, Renk.govdeKenar, 1.6f)
        // kablosuz şarj bobini
        listOf(.25f, .22f, .19f, .16f).forEach { daire(null, .10f + pe / 2, .715f, it, if (dolu) (if (Tema.koyu) Color.White.copy(.45f) else Color.White.copy(.85f)) else hat, 1.3f) }
        // alt: titreşim motoru ve USB
        kutu(Renk.ibre, .12f, .905f, .17f, .042f, 6f); daire(Renk.bosluk, .205f, .926f, .022f)
        kutu(Renk.bosluk, .40f, .93f, .20f, .03f, 4f, Renk.govdeKenar, 1.4f); kutu(Renk.govdeKenar, .44f, .942f, .12f, .006f, 1f, null)
        if (c.kalem) { // kalem yuvası ve kalem
            val u = y(cekme); val bas = y(.53f) + u; val son = y(.975f) + u; val en = x(.052f); val sol = x(.853f)
            if (!dolu || cekme > 0) d.drawRoundRect(hat, Offset(sol - dp(1.5f), y(.525f)), Size(en + dp(3f), y(.45f)), CornerRadius(dp(4f)), alpha = g * .5f, style = Stroke(dp(1f)))
            val kalem = Path().apply { moveTo(sol + en / 2, bas); lineTo(sol + en, bas + en * 1.5f); lineTo(sol + en, son - dp(2f)); lineTo(sol, son - dp(2f)); lineTo(sol, bas + en * 1.5f); close() }
            d.drawPath(kalem, if (dolu) Renk.govdeKenar else Renk.bosluk, alpha = g * .9f); d.drawPath(kalem, if (dolu) Renk.ana else hat, alpha = g, style = Stroke(dp(1.2f)))
            listOf(.66f, .70f).forEach { d.drawLine(if (dolu) Renk.bosluk else hat, Offset(sol + en * .3f, y(it) + u), Offset(sol + en * .7f, y(it) + u), dp(1.2f), alpha = g) }
        }
    }
}

/** En uzun sözcük sığmıyorsa yazıyı küçültür; "Snapdr-agon" gibi bölünmeyi önler. */
@Composable
private fun sigdir(s: String, stil: TextStyle, en: Dp): TextStyle {
    val olcer = rememberTextMeasurer(); val px = with(LocalDensity.current) { en.toPx() }
    val oran = remember(s, stil, px) { px / (s.split(' ').maxOf { olcer.measure(it, stil, softWrap = false).size.width } + 1) }
    return if (oran >= 1f) stil else stil.copy(fontSize = stil.fontSize * oran.coerceAtLeast(.55f))
}

@Composable
private fun EtiketSutun(l: List<Uc>, m: Modifier, yon: TextAlign, saniye: () -> Float, git: (String) -> Unit) = BoxWithConstraints(m.fillMaxHeight()) { val en = maxWidth - 12.dp; Column {
    l.forEach { u ->
        Box(Modifier.weight(1f).fillMaxWidth(), if (yon == TextAlign.End) Alignment.CenterEnd else Alignment.CenterStart) {
            Column(Modifier.graphicsLayer { val k = aralik(saniye(), taramaAni(u.hedef.y) + .2f, taramaAni(u.hedef.y) + .5f); alpha = k; translationX = (1 - k) * 8.dp.toPx() * if (yon == TextAlign.End) 1 else -1 }
                .fillMaxWidth().clip(RoundedCornerShape(12.dp)).clickable { git(u.kategori) }.padding(horizontal = 6.dp, vertical = 8.dp)) {
                Text(u.ad, Modifier.fillMaxWidth(), style = sigdir(u.ad, MaterialTheme.typography.bodySmall, en), color = Renk.soluk, textAlign = yon, maxLines = 1, softWrap = false)
                Text(u.deger, Modifier.fillMaxWidth(), style = sigdir(u.deger, if (LocalConfiguration.current.screenWidthDp < 360) MaterialTheme.typography.titleSmall else MaterialTheme.typography.titleMedium, en), textAlign = yon, maxLines = 2, overflow = TextOverflow.Ellipsis)
            }
        }
    }
} }
