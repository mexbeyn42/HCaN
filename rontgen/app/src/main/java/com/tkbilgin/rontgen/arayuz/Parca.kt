package com.tkbilgin.rontgen.arayuz

import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.ContextWrapper
import android.os.Build
import android.os.PowerManager
import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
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

/** Pil tasarrufu açıkken canlı ölçümler üç kat seyrekleşir. */
fun Context.olcumAra(ms: Long) = if (getSystemService(PowerManager::class.java)?.isPowerSaveMode == true) ms * 3 else ms

/** Yan iş parçacığında okur; araMs > 0 ise yeniler. Uygulama görünmüyorken veya ekran kapalıyken ölçüm durur. */
@Composable
fun <T> oku(vararg anahtar: Any?, araMs: Long = 0, f: suspend () -> T): T? {
    val yasam = LocalLifecycleOwner.current; val ctx = LocalContext.current
    val v by produceState<T?>(null, *anahtar) {
        if (araMs <= 0) value = withContext(Dispatchers.Default) { f() }
        else yasam.repeatOnLifecycle(Lifecycle.State.STARTED) { while (true) { value = withContext(Dispatchers.Default) { f() }; delay(ctx.olcumAra(araMs)) } }
    }
    return v
}

val sayfaBosluk = PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 28.dp)

@Composable
fun Sayfa(baslik: String, aciklama: String? = null, geri: Boolean = true, eylem: @Composable RowScope.() -> Unit = {}, icerik: LazyListScope.() -> Unit) {
    val g = YerelGezgin.current
    Column(Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Top + WindowInsetsSides.Horizontal)), horizontalAlignment = Alignment.CenterHorizontally) {
        Row(Modifier.widthIn(max = 680.dp).fillMaxWidth().padding(start = if (geri) 4.dp else 16.dp, end = 8.dp, top = 6.dp, bottom = 6.dp).heightIn(min = 52.dp), verticalAlignment = Alignment.CenterVertically) {
            if (geri) IconButton({ g.geri() }) { Icon(Ikon.ArrowBack, t("Geri", "Back")) }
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
    if (tikla != null) Surface(tikla, m.fillMaxWidth(), shape = RoundedCornerShape(24.dp), color = renk, contentColor = Renk.yazi) { Column(content = icerik) }
    else Surface(m.fillMaxWidth(), shape = RoundedCornerShape(24.dp), color = renk, contentColor = Renk.yazi) { Column(content = icerik) }
}

/** Liste bölümü başlığı. */
@Composable
fun Baslik(m: String) = Text(m, Modifier.padding(start = 14.dp, top = 8.dp).semantics { heading() }, style = MaterialTheme.typography.titleSmall, color = Renk.soluk)

@Composable
fun Ayirici() = HorizontalDivider(Modifier.padding(start = 70.dp, end = 18.dp), color = Renk.cizgi)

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

/** Canlı renk geçişli yuvarlak kare; üst kenarda ince ışık, simgenin altında yumuşak gölge. */
@Composable
fun IkonKutu(i: ImageVector, boy: Int = 44) {
    val (ust, alt) = simgeZemini(i); val kose = RoundedCornerShape((boy * .34f).dp); val ic = Modifier.size((boy * .64f).dp)
    Box(Modifier.size(boy.dp).clip(kose).background(Brush.linearGradient(listOf(ust, alt))).border(1.dp, Brush.verticalGradient(listOf(Color.White.copy(.45f), Color.Transparent)), kose), Alignment.Center) {
        Icon(i, null, ic.offset(y = (boy * .03f).dp), tint = lerp(alt, Color.Black, .35f).copy(.45f)); Icon(i, null, ic, tint = Color.White)
    }
}

/** İkon, başlık, açıklama ve ok içeren liste öğesi. */
@Composable
fun Oge(baslik: String, alt: String?, ikon: ImageVector? = null, son: (@Composable () -> Unit)? = null, tikla: () -> Unit) =
    Row(Modifier.fillMaxWidth().clickable(onClick = tikla).padding(horizontal = 14.dp, vertical = 12.dp).heightIn(min = 44.dp), verticalAlignment = Alignment.CenterVertically) {
        if (ikon != null) { IkonKutu(ikon); Spacer(Modifier.width(14.dp)) }
        Column(Modifier.weight(1f)) {
            Text(baslik, style = MaterialTheme.typography.titleMedium)
            if (!alt.isNullOrBlank()) Text(alt, style = MaterialTheme.typography.bodySmall, color = Renk.soluk)
        }
        Spacer(Modifier.width(8.dp))
        if (son != null) son() else Icon(Ikon.KeyboardArrowRight, null, Modifier.size(20.dp), tint = Renk.soluk.copy(.7f))
    }

@Composable
fun Etiket(m: String, renk: Color, acik: Color) = Text(m, Modifier.clip(RoundedCornerShape(50)).background(acik).padding(horizontal = 10.dp, vertical = 4.dp), style = MaterialTheme.typography.labelMedium, color = renk)

@Composable
fun AnaDugme(m: String, mod: Modifier = Modifier, ikon: ImageVector? = null, etkin: Boolean = true, renk: Color = Renk.ana, tikla: () -> Unit) =
    Button(tikla, mod.fillMaxWidth().heightIn(min = 52.dp), enabled = etkin, shape = RoundedCornerShape(26.dp), colors = ButtonDefaults.buttonColors(containerColor = renk, contentColor = Renk.ustu, disabledContainerColor = Renk.dugme, disabledContentColor = Renk.soluk)) {
        if (ikon != null) { Icon(ikon, null, Modifier.size(20.dp)); Spacer(Modifier.width(8.dp)) }
        Text(m, style = MaterialTheme.typography.labelLarge, color = LocalContentColor.current)
    }

@Composable
fun YanDugme(m: String, mod: Modifier = Modifier, ikon: ImageVector? = null, renk: Color = Renk.ana, tikla: () -> Unit) =
    Button(tikla, mod.heightIn(min = 52.dp), shape = RoundedCornerShape(26.dp), colors = ButtonDefaults.buttonColors(containerColor = Renk.dugme, contentColor = renk)) {
        if (ikon != null) { Icon(ikon, null, Modifier.size(20.dp)); Spacer(Modifier.width(8.dp)) }
        Text(m, style = MaterialTheme.typography.labelLarge, color = renk, textAlign = TextAlign.Center)
    }

@Composable
fun Arama(deger: String, ipucu: String, degis: (String) -> Unit) = OutlinedTextField(deger, degis, Modifier.fillMaxWidth(), placeholder = { Text(ipucu, style = MaterialTheme.typography.bodyLarge, color = Renk.soluk) }, singleLine = true,
    shape = RoundedCornerShape(26.dp), textStyle = MaterialTheme.typography.bodyLarge, colors = OutlinedTextFieldDefaults.colors(unfocusedContainerColor = Renk.kart, focusedContainerColor = Renk.kart, unfocusedBorderColor = Renk.kart))

fun LazyListScope.bolumListesi(l: List<Bolum>?) {
    if (l == null) item { Box(Modifier.fillMaxWidth().padding(40.dp), Alignment.Center) { CircularProgressIndicator() } }
    else if (l.isEmpty()) item { Text(t("Bu cihaz bu bilgiyi vermiyor.", "This device does not provide this information."), color = Renk.soluk, style = MaterialTheme.typography.bodyMedium) }
    else items(l) { BolumKart(it) }
}

@Composable
fun Bilgi(m: String, d: Durum? = null) = Kart(renk = if (d == null) Renk.anaAcik else Renk.durumAcik(d)) { Text(m, Modifier.padding(14.dp), style = MaterialTheme.typography.bodyMedium, color = if (d == null) Renk.yazi else Renk.durum(d)) }
