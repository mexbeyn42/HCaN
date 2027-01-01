package com.tkbilgin.rontgen.arayuz

import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.ContextWrapper
import android.os.Build
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.Bolum
import com.tkbilgin.rontgen.veri.Durum
import com.tkbilgin.rontgen.veri.Satir
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

/** Gezinme: yol adlarından oluşan yığın. */
class Gezgin(val yigin: MutableList<String>) {
    val simdi get() = yigin.last()
    fun git(y: String) { if (y != simdi) yigin.add(y) }
    fun geri(): Boolean = if (yigin.size > 1) { yigin.removeAt(yigin.lastIndex); true } else false
    fun sekme(y: String) { yigin.clear(); yigin.add(y) }
    fun degistir(y: String) { yigin[yigin.lastIndex] = y }
}
val YerelGezgin = staticCompositionLocalOf<Gezgin> { error("gezgin yok") }

tailrec fun Context.etkinlik(): Activity? = when (this) { is Activity -> this; is ContextWrapper -> baseContext.etkinlik(); else -> null }
fun Context.bildir(m: String) = Toast.makeText(this, m, Toast.LENGTH_SHORT).show()
fun Context.kopyala(m: String) {
    getSystemService(ClipboardManager::class.java).setPrimaryClip(ClipData.newPlainText("", m))
    if (Build.VERSION.SDK_INT < 33) bildir(t("Kopyalandı", "Copied"))
}

/** Arka planda okur; araMs > 0 ise ekranda kaldıkça yeniler. */
@Composable
fun <T> oku(vararg anahtar: Any?, araMs: Long = 0, f: suspend () -> T): T? {
    val v by produceState<T?>(null, *anahtar) {
        while (true) { value = withContext(Dispatchers.Default) { f() }; if (araMs <= 0) break; delay(araMs) }
    }
    return v
}

val sayfaBosluk = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 28.dp)

@Composable
fun Sayfa(baslik: String, aciklama: String? = null, geri: Boolean = true, eylem: @Composable RowScope.() -> Unit = {}, icerik: LazyListScope.() -> Unit) {
    val g = YerelGezgin.current
    Column(Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Top + WindowInsetsSides.Horizontal)), horizontalAlignment = Alignment.CenterHorizontally) {
        Row(Modifier.widthIn(max = 680.dp).fillMaxWidth().padding(start = if (geri) 4.dp else 16.dp, end = 8.dp, top = 6.dp, bottom = 6.dp).heightIn(min = 52.dp), verticalAlignment = Alignment.CenterVertically) {
            if (geri) IconButton({ g.geri() }) { Icon(Icons.AutoMirrored.Rounded.ArrowBack, t("Geri", "Back")) }
            Text(baslik, Modifier.weight(1f).semantics { heading() }, style = if (geri) MaterialTheme.typography.titleLarge else MaterialTheme.typography.headlineMedium, maxLines = 2, overflow = TextOverflow.Ellipsis)
            eylem()
        }
        LazyColumn(Modifier.widthIn(max = 680.dp).fillMaxWidth().weight(1f), contentPadding = sayfaBosluk, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (aciklama != null) item { Text(aciklama, Modifier.padding(horizontal = 2.dp), style = MaterialTheme.typography.bodyMedium, color = Renk.soluk) }
            icerik()
        }
    }
}

@Composable
fun Kart(m: Modifier = Modifier, renk: Color = Renk.kart, tikla: (() -> Unit)? = null, icerik: @Composable ColumnScope.() -> Unit) {
    val b = if (renk == Renk.kart) BorderStroke(1.dp, Renk.cizgi) else null
    if (tikla != null) Surface(tikla, m.fillMaxWidth(), shape = RoundedCornerShape(18.dp), color = renk, border = b) { Column(content = icerik) }
    else Surface(m.fillMaxWidth(), shape = RoundedCornerShape(18.dp), color = renk, border = b) { Column(content = icerik) }
}

@Composable
fun BolumKart(b: Bolum) = Kart {
    Text(b.baslik, Modifier.padding(start = 16.dp, top = 14.dp, end = 16.dp, bottom = 4.dp).semantics { heading() }, style = MaterialTheme.typography.titleMedium, color = Renk.ana)
    b.satirlar.forEachIndexed { i, s ->
        if (i > 0) HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = Renk.cizgi)
        SatirGor(s)
    }
    Spacer(Modifier.height(4.dp))
}

@Composable
fun SatirGor(s: Satir) {
    val ctx = LocalContext.current
    Column(Modifier.fillMaxWidth().clickable(onClickLabel = t("Kopyala", "Copy")) { ctx.kopyala(s.deger) }.padding(horizontal = 16.dp, vertical = 11.dp)) {
        val uzun = s.deger.length + s.ad.length > 38
        if (uzun) {
            Text(s.ad, style = MaterialTheme.typography.bodyMedium, color = Renk.soluk)
            Row(verticalAlignment = Alignment.CenterVertically) { Nokta(s.durum); Text(s.deger, style = MaterialTheme.typography.titleSmall) }
        } else Row(verticalAlignment = Alignment.CenterVertically) {
            Text(s.ad, Modifier.weight(1f).padding(end = 12.dp), style = MaterialTheme.typography.bodyMedium, color = Renk.soluk)
            Nokta(s.durum)
            Text(s.deger, style = MaterialTheme.typography.titleSmall, textAlign = TextAlign.End)
        }
        if (s.not != null) Text(s.not, Modifier.padding(top = 3.dp), style = MaterialTheme.typography.bodySmall, color = if (s.durum == Durum.KOTU || s.durum == Durum.UYARI) Renk.durum(s.durum) else Renk.soluk)
    }
}

@Composable
fun Nokta(d: Durum?) { if (d != null && d != Durum.BILGI) Box(Modifier.padding(end = 7.dp).size(8.dp).clip(CircleShape).background(Renk.durum(d))) }

@Composable
fun IkonKutu(i: ImageVector, renk: Color = Renk.ana, acik: Color = Renk.anaAcik, boy: Int = 42) =
    Box(Modifier.size(boy.dp).clip(RoundedCornerShape((boy * .3).dp)).background(acik), Alignment.Center) { Icon(i, null, Modifier.size((boy * .55).dp), tint = renk) }

/** İkon, başlık, açıklama ve ok içeren liste öğesi. */
@Composable
fun Oge(baslik: String, alt: String?, ikon: ImageVector? = null, renk: Color = Renk.ana, acik: Color = Renk.anaAcik, son: (@Composable () -> Unit)? = null, tikla: () -> Unit) =
    Row(Modifier.fillMaxWidth().clickable(onClick = tikla).padding(horizontal = 14.dp, vertical = 12.dp).heightIn(min = 44.dp), verticalAlignment = Alignment.CenterVertically) {
        if (ikon != null) { IkonKutu(ikon, renk, acik); Spacer(Modifier.width(13.dp)) }
        Column(Modifier.weight(1f)) {
            Text(baslik, style = MaterialTheme.typography.titleMedium)
            if (!alt.isNullOrBlank()) Text(alt, style = MaterialTheme.typography.bodySmall, color = Renk.soluk)
        }
        Spacer(Modifier.width(8.dp))
        if (son != null) son() else Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, null, tint = Renk.soluk)
    }

@Composable
fun Etiket(m: String, renk: Color, acik: Color) = Text(m, Modifier.clip(RoundedCornerShape(50)).background(acik).padding(horizontal = 10.dp, vertical = 4.dp), style = MaterialTheme.typography.labelMedium, color = renk)

@Composable
fun AnaDugme(m: String, mod: Modifier = Modifier, ikon: ImageVector? = null, etkin: Boolean = true, renk: Color = Renk.ana, tikla: () -> Unit) =
    Button(tikla, mod.fillMaxWidth().heightIn(min = 52.dp), enabled = etkin, shape = RoundedCornerShape(16.dp), colors = ButtonDefaults.buttonColors(containerColor = renk)) {
        if (ikon != null) { Icon(ikon, null, Modifier.size(20.dp)); Spacer(Modifier.width(8.dp)) }
        Text(m, style = MaterialTheme.typography.labelLarge, color = LocalContentColor.current)
    }

@Composable
fun YanDugme(m: String, mod: Modifier = Modifier, ikon: ImageVector? = null, renk: Color = Renk.ana, tikla: () -> Unit) =
    OutlinedButton(tikla, mod.heightIn(min = 52.dp), shape = RoundedCornerShape(16.dp), border = BorderStroke(1.dp, Renk.cizgi), colors = ButtonDefaults.outlinedButtonColors(containerColor = Renk.kart, contentColor = renk)) {
        if (ikon != null) { Icon(ikon, null, Modifier.size(20.dp)); Spacer(Modifier.width(8.dp)) }
        Text(m, style = MaterialTheme.typography.labelLarge, color = renk, textAlign = TextAlign.Center)
    }

@Composable
fun Arama(deger: String, ipucu: String, degis: (String) -> Unit) = OutlinedTextField(deger, degis, Modifier.fillMaxWidth(), placeholder = { Text(ipucu, style = MaterialTheme.typography.bodyLarge, color = Renk.soluk) }, singleLine = true,
    shape = RoundedCornerShape(16.dp), textStyle = MaterialTheme.typography.bodyLarge, colors = OutlinedTextFieldDefaults.colors(unfocusedContainerColor = Renk.kart, focusedContainerColor = Renk.kart, unfocusedBorderColor = Renk.cizgi))

fun LazyListScope.bolumListesi(l: List<Bolum>?) {
    if (l == null) item { Box(Modifier.fillMaxWidth().padding(40.dp), Alignment.Center) { CircularProgressIndicator() } }
    else if (l.isEmpty()) item { Text(t("Bu cihaz bu bilgiyi vermiyor.", "This device does not provide this information."), color = Renk.soluk, style = MaterialTheme.typography.bodyMedium) }
    else items(l) { BolumKart(it) }
}

@Composable
fun Bilgi(m: String, d: Durum? = null) = Kart(renk = if (d == null) Renk.anaAcik else Renk.durumAcik(d)) { Text(m, Modifier.padding(14.dp), style = MaterialTheme.typography.bodyMedium, color = if (d == null) Renk.yazi else Renk.durum(d)) }
