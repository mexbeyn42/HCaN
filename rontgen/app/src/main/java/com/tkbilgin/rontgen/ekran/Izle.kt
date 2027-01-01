package com.tkbilgin.rontgen.ekran

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.tkbilgin.rontgen.arac.*
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

@Composable
private fun GrafikKart(ad: String, deger: String, renk: Color, seriler: List<Pair<List<Double>, Color>>, ust: Double, alt: @Composable () -> Unit = {}) = Kart { Column(Modifier.padding(16.dp)) {
    Row(verticalAlignment = Alignment.CenterVertically) { Text(ad, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium); Text(deger, style = MaterialTheme.typography.titleLarge, color = renk) }
    Grafik(seriler, ust, Modifier.padding(top = 12.dp).height(92.dp)); alt()
} }

@Composable
internal fun CanliIzleme() {
    val ctx = LocalContext.current; val yasam = LocalLifecycleOwner.current
    var a by remember { mutableStateOf<Anlik?>(null) }
    val cpu = remember { mutableStateListOf<Double>() }; val ram = remember { mutableStateListOf<Double>() }; val inen = remember { mutableStateListOf<Double>() }; val cikan = remember { mutableStateListOf<Double>() }
    // Ekran görünmüyorken ölçüm durur.
    LaunchedEffect(Unit) { yasam.repeatOnLifecycle(Lifecycle.State.STARTED) { while (true) {
        val x = withContext(Dispatchers.Default) { Izleme.olc(ctx) }
        a = x; x.tempo?.let { cpu.kaydir(it.toDouble()) }; ram.kaydir(x.ramDolu * 100.0 / x.ramTop.coerceAtLeast(1)); x.indirme?.let { inen.kaydir(it.toDouble()) }; x.yukleme?.let { cikan.kaydir(it.toDouble()) }
        delay(ctx.olcumAra(1000))
    } } }
    Sayfa(Arac.IZLE.ad, t("Değerler saniyede bir yenilenir; grafikler son 60 saniyeyi gösterir.", "Values refresh every second; charts show the last 60 seconds.")) {
        val x = a
        if (x == null) { bolumListesi(null); return@Sayfa }
        if (x.tempo != null) item { GrafikKart(t("İşlemci temposu", "Processor pace"), yuzde(x.tempo), Renk.ana, listOf(cpu to Renk.ana), 100.0) {
            Text(t("Çekirdeklerin en düşük ve en yüksek hızları arasındaki yeri. Android gerçek işlemci yükünü uygulamalara kapatır.", "Where the cores run between their lowest and highest speed. Android hides the real processor load from apps."), Modifier.padding(top = 8.dp), style = MaterialTheme.typography.bodySmall, color = Renk.soluk)
        } }
        item { GrafikKart("RAM", yuzde(x.ramDolu * 100 / x.ramTop.coerceAtLeast(1)), Renk.mor, listOf(ram to Renk.mor), 100.0) {
            Text("${boyut(x.ramDolu)} / ${boyut(x.ramTop)}", Modifier.padding(top = 8.dp), style = MaterialTheme.typography.bodySmall, color = Renk.soluk) } }
        val cek = x.cekirdek.withIndex().filter { it.value.simdi > 0 }
        if (cek.isNotEmpty()) item { Kart { Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(t("Çekirdekler", "Cores"), style = MaterialTheme.typography.titleMedium)
            cek.chunked(2).forEach { s -> Row(horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                s.forEach { (i, h) -> Column(Modifier.weight(1f)) {
                    Row { Text("${i + 1}", Modifier.weight(1f), style = MaterialTheme.typography.bodySmall, color = Renk.soluk); Text(Islemci.ghz(h.simdi), style = MaterialTheme.typography.titleSmall) }
                    Spacer(Modifier.height(4.dp)); Cubuk(listOf((if (h.azami > 0) h.simdi.toFloat() / h.azami else 0f).coerceIn(0f, 1f) to Renk.ana), 7)
                } }
                if (s.size == 1) Spacer(Modifier.weight(1f))
            } }
        } } }
        if (x.indirme != null || inen.isNotEmpty()) item { GrafikKart(t("Ağ hızı", "Network speed"), "${boyut(x.indirme ?: 0)}/" + t("sn", "s"), Renk.iyi, listOf(inen to Renk.iyi, cikan to Renk.mercan), maxOf(inen.maxOrNull() ?: 0.0, cikan.maxOrNull() ?: 0.0, 10_240.0) * 1.15) {
            Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) { Isaret(t("İndirme", "Download"), "${boyut(x.indirme ?: 0)}/" + t("sn", "s"), Renk.iyi); Isaret(t("Yükleme", "Upload"), "${boyut(x.yukleme ?: 0)}/" + t("sn", "s"), Renk.mercan) } } }
        item { BolumKart(bolumler { bolum(t("Isı ve güç", "Heat and power")) {
            x.isil?.let { d -> val (ad, r) = Izleme.isilAd(d); satir(t("Isı durumu", "Thermal state"), r) { ad } }
            satir(t("Pil sıcaklığı", "Battery temperature"), if (x.pil.sicaklik >= 45) Durum.KOTU else if (x.pil.sicaklik >= 40) Durum.UYARI else Durum.IYI) { "${sayi(x.pil.sicaklik)} °C" }
            x.isi.forEach { (ad, c) -> satir(ad) { "${sayi(c)} °C" } }
            satir(if (x.pil.sarjda) t("Pile giren güç", "Power into battery") else t("Pilden çekilen güç", "Power from battery")) { x.pil.watt?.let { "${sayi(it)} W" } }
        } }.first()) }
    }
}

@Composable
private fun Isaret(ad: String, deger: String, renk: Color) = Row(verticalAlignment = Alignment.CenterVertically) {
    Box(Modifier.size(9.dp).clip(CircleShape).background(renk)); Spacer(Modifier.width(6.dp))
    Text("$ad ", style = MaterialTheme.typography.bodySmall, color = Renk.soluk); Text(deger, style = MaterialTheme.typography.labelMedium)
}

/** "Kullanım erişimi" izni; sistem ayarından dönünce yeniden bakılır. */
@Composable
internal fun kullanimIzni(ctx: Context): Pair<Boolean, Int> {
    var tur by remember { mutableIntStateOf(0) }; LifecycleResumeEffect(Unit) { tur++; onPauseOrDispose { } }
    return remember(tur) { runCatching { Kullanim.izinVar(ctx) }.getOrDefault(false) } to tur
}

internal fun LazyListScope.kullanimIzniIste(ctx: Context, neden: String) {
    item { Bilgi(neden) }
    item { AnaDugme(t("İzin ekranını aç", "Open permission screen")) { if (!Paketler.baslat(ctx, Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS, Uri.fromParts("package", ctx.packageName, null)))) Paketler.baslat(ctx, Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)) } }
}

@Composable
internal fun DepoEkrani() {
    val ctx = LocalContext.current; val (izin, tur) = kullanimIzni(ctx)
    val o = oku(izin, tur) { if (izin) Result.success(Depolama.oku(ctx)) else null }; val d = remember(tur) { Bellek.depo() }
    Sayfa(Arac.DEPO.ad) {
        val x = o?.getOrNull()
        if (x == null) {
            item { Kart { Doluluk(t("Dahili depolama", "Internal storage"), d.first - d.second, d.first, Renk.ana, Modifier.padding(16.dp), 1000) } }
            if (!izin) kullanimIzniIste(ctx, t("Yeri neyin doldurduğunu göstermek için \"kullanım erişimi\" izni gerekir. Veriler telefonunuzdan çıkmaz; izni istediğiniz zaman kapatabilirsiniz.", "Usage access is needed to show what fills your storage. The data never leaves your phone and you can revoke access at any time."))
            else if (o == null) bolumListesi(null) else item { Bilgi(t("Bu telefon ayrıntılı depolama bilgisini vermiyor.", "This phone does not provide detailed storage data.")) }
        } else depoIcerik(ctx, x)
    }
}

internal fun LazyListScope.depoIcerik(ctx: Context, x: DepoOzeti) {
    val l = listOf(Triple(t("Uygulamalar", "Apps"), x.uygulama, Renk.ana), Triple(t("Fotoğraflar", "Photos"), x.foto, Renk.mercan), Triple(t("Videolar", "Videos"), x.video, Renk.mor), Triple(t("Ses dosyaları", "Audio"), x.ses, Color(0xFFE0A030)), Triple(t("Sistem ve diğer", "System and other"), x.diger, Color(0xFF8BA3B0)))
    item { Kart { Column(Modifier.padding(16.dp)) {
        Text(t("${boyut(x.bos, 1000)} boş", "${boyut(x.bos, 1000)} free"), style = MaterialTheme.typography.displaySmall)
        Text(t("Toplam ${boyut(x.toplam, 1000)}", "Total ${boyut(x.toplam, 1000)}"), Modifier.padding(bottom = 12.dp), style = MaterialTheme.typography.bodyMedium, color = Renk.soluk)
        Cubuk(l.map { it.second.toFloat() / x.toplam.coerceAtLeast(1) to it.third }, 16)
        l.forEach { (ad, b, r) -> Row(Modifier.padding(top = 11.dp), verticalAlignment = Alignment.CenterVertically) { Box(Modifier.size(11.dp).clip(CircleShape).background(r)); Text(ad, Modifier.weight(1f).padding(start = 9.dp), style = MaterialTheme.typography.bodyMedium); Text(boyut(b, 1000), style = MaterialTheme.typography.titleSmall) } }
    } } }
    if (x.liste.isNotEmpty()) item { Text(t("En çok yer kaplayanlar", "Largest apps"), Modifier.padding(start = 2.dp, top = 8.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
        Text(t("Önbelleği silmek için uygulamaya dokunup Depolama bölümünü açın.", "To clear a cache, tap the app and open its Storage section."), Modifier.padding(start = 2.dp, top = 2.dp), style = MaterialTheme.typography.bodySmall, color = Renk.soluk) }
    items(x.liste.take(40), { it.paket }) { u -> Kart { Oge(u.ad, "${boyut(u.toplam, 1000)}  ·  " + t("önbellek ", "cache ") + boyut(u.onbellek, 1000), son = { UygIkon(u.paket) }) { bilgiAc(ctx, u.paket) } } }
}
