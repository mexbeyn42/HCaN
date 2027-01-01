package com.tkbilgin.rontgen.arayuz

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import com.tkbilgin.rontgen.veri.boyut
import com.tkbilgin.rontgen.veri.yuzde

const val GRAFIK_ADET = 60

/** Son 60 ölçüm, sağdan akar. Aynı eksende birden çok seri çizilebilir. */
@Composable
fun Grafik(seriler: List<Pair<List<Double>, Color>>, ust: Double, m: Modifier = Modifier) = Canvas(m.fillMaxWidth()) {
    for (i in 0..3) drawLine(Renk.cizgi, Offset(0f, size.height * i / 3), Offset(size.width, size.height * i / 3), 1.dp.toPx())
    seriler.forEach { (g, renk) ->
        if (g.size > 1) {
            fun n(i: Int) = Offset(size.width * (GRAFIK_ADET - g.size + i) / (GRAFIK_ADET - 1f), (size.height * (1 - (g[i] / ust).coerceIn(0.0, 1.0))).toFloat())
            val y = Path().apply { moveTo(n(0).x, n(0).y); for (i in 1 until g.size) lineTo(n(i).x, n(i).y) }
            drawPath(Path().apply { addPath(y); lineTo(n(g.size - 1).x, size.height); lineTo(n(0).x, size.height); close() }, Brush.verticalGradient(listOf(renk.copy(.22f), renk.copy(.02f))))
            drawPath(y, renk, style = Stroke(2.5.dp.toPx(), cap = StrokeCap.Round))
        }
    }
}

fun MutableList<Double>.kaydir(x: Double) { add(x); while (size > GRAFIK_ADET) removeAt(0) }

/** Parçalı doluluk çubuğu; oranlar toplamı 1'i geçmez. */
@Composable
fun Cubuk(parca: List<Pair<Float, Color>>, boy: Int = 12) = Row(Modifier.fillMaxWidth().height(boy.dp).clip(RoundedCornerShape(50)).background(Renk.cizgi)) {
    val x = parca.filter { it.first > .002f }
    x.forEach { (o, r) -> Box(Modifier.weight(o).fillMaxHeight().padding(end = if (x.size > 1) 1.5.dp else 0.dp).background(r)) }
    (1f - x.sumOf { it.first.toDouble() }.toFloat()).takeIf { it > .002f }?.let { Spacer(Modifier.weight(it)) }
}

@Composable
fun Doluluk(ad: String, dolu: Long, toplam: Long, renk: Color, m: Modifier = Modifier, taban: Int = 1024) = Column(m.fillMaxWidth()) {
    val o = if (toplam > 0) dolu.toFloat() / toplam else 0f
    Row(verticalAlignment = Alignment.Bottom) { Text(ad, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium); Text(yuzde((o * 100).toInt()), style = MaterialTheme.typography.titleLarge, color = renk) }
    Spacer(Modifier.height(8.dp)); Cubuk(listOf(o to renk))
    Text("${boyut(dolu, taban)} / ${boyut(toplam, taban)}", Modifier.padding(top = 5.dp), style = MaterialTheme.typography.bodySmall, color = Renk.soluk)
}
