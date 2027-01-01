package com.tkbilgin.rontgen.ekran

import android.content.Intent
import android.hardware.Sensor
import android.hardware.SensorManager
import android.net.Uri
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.LifecycleResumeEffect
import com.tkbilgin.rontgen.arac.*
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.para.SatinAlma
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.hypot
import kotlin.math.roundToInt

enum class Arac(val yol: String, val tr: String, val en: String, val trAlt: String, val enAlt: String, val ikon: ImageVector, val renk: Color, val acik: Color, val grup: Int) {
    GIZLI("gizli", "Gizli ayarlar", "Hidden settings", "Bu telefonda açılabilen ekranlar", "Screens that open on this phone", Icons.Rounded.SettingsSuggest, Renk.mor, Renk.morAcik, 0),
    KODLAR("kodlar", "Gizli kodlar", "Secret codes", "Markaya göre arama kodları", "Dialler codes by brand", Icons.Rounded.Dialpad, Renk.mor, Renk.morAcik, 0),
    UYGULAMA("uygulamalar", "Uygulama gezgini", "App explorer", "İzinler, imza, gizli ekranlar", "Permissions, signature, activities", Icons.Rounded.Apps, Renk.ana, Renk.anaAcik, 0),
    DEBLOAT("debloat", "Sistem temizliği", "Debloat", "Ön yüklü uygulamaları yönetin", "Manage preinstalled apps", Icons.Rounded.CleaningServices, Renk.iyi, Renk.iyiAcik, 0),
    RAPORCU("rapor", "Hata raporu çözümleyici", "Bug report analyser", "Gerçek pil sağlığı ve çökmeler", "True battery health and crashes", Icons.Rounded.BugReport, Renk.mercan, Renk.mercanAcik, 1),
    SARJ("sarj", "Şarj ölçer", "Charge meter", "Anlık watt ve akım grafiği", "Live wattage and current", Icons.Rounded.Bolt, Renk.uyari, Renk.uyariAcik, 1),
    HIZ("hiz", "Hız ve ısınma testi", "Speed and heat test", "İşlemci, bellek, depolama", "CPU, memory, storage", Icons.Rounded.Speed, Renk.mercan, Renk.mercanAcik, 1),
    SURE("sure", "Ekran süresi", "Screen time", "Bugünkü kullanım ve kilit açma", "Today's usage and unlocks", Icons.Rounded.HourglassBottom, Renk.ana, Renk.anaAcik, 1),
    DOKUM("dokum", "Cihaz dökümü", "Full report", "Bütün bilgiler tek raporda", "Every detail in one report", Icons.Rounded.Description, Renk.iyi, Renk.iyiAcik, 1),
    PUSULA("pusula", "Pusula", "Compass", "Manyetik kuzey", "Magnetic north", Icons.Rounded.Explore, Renk.mercan, Renk.mercanAcik, 2),
    TERAZI("terazi", "Su terazisi", "Spirit level", "Yüzey eğimi", "Surface tilt", Icons.Rounded.Straighten, Renk.iyi, Renk.iyiAcik, 2);
    val ad get() = t(tr, en)
    val alt get() = t(trAlt, enAlt)
}

@Composable
fun AracListesi() {
    val g = YerelGezgin.current
    Sayfa(t("Araçlar", "Tools"), geri = false) {
        listOf(t("Sistem", "System"), t("Ölçüm ve çözümleme", "Measure and analyse"), t("Günlük", "Everyday")).forEachIndexed { n, b ->
            item { Text(b, Modifier.padding(start = 2.dp, top = if (n > 0) 8.dp else 0.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana) }
            item { Kart { Arac.entries.filter { it.grup == n }.forEachIndexed { i, a ->
                if (i > 0) HorizontalDivider(Modifier.padding(start = 70.dp, end = 16.dp), color = Renk.cizgi)
                Oge(a.ad, a.alt, a.ikon, a.renk, a.acik) { g.git("arac/${a.yol}") }
            } } }
        }
    }
}

@Composable
fun AracEkrani(a: Arac) = when (a) {
    Arac.GIZLI -> Gizli(); Arac.KODLAR -> Kodlar(); Arac.UYGULAMA -> Uygulamalar(); Arac.DEBLOAT -> DebloatEkrani(); Arac.RAPORCU -> RaporCoz()
    Arac.SARJ -> SarjOlcer(); Arac.HIZ -> HizEkrani(); Arac.SURE -> SureEkrani(); Arac.DOKUM -> Dokum(); Arac.PUSULA -> Pusula(); Arac.TERAZI -> Terazi()
}

@Composable
private fun Gizli() {
    val ctx = LocalContext.current; val l = oku { GizliAyarlar.uygunlar(ctx) }
    Sayfa(Arac.GIZLI.ad, t("Yalnızca telefonunuzda açılabilen ekranlar listelenir. Bilmediğiniz bir ayarı değiştirmeden önce eski değerini not alın.", "Only screens that open on your phone are listed. Note the old value before changing something unfamiliar.")) {
        if (l == null) bolumListesi(null)
        l?.groupBy { it.first.grup }?.toSortedMap()?.forEach { (gr, x) ->
            item { Kart {
                Text(GizliAyarlar.gruplar[gr], Modifier.padding(start = 16.dp, top = 14.dp, bottom = 2.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
                x.forEach { (s, i) -> Oge(s.ad, null) { if (!Paketler.baslat(ctx, i)) ctx.bildir(t("Bu sürümde açılamadı", "Could not open on this build")) } }
            } }
        }
    }
}

@Composable
private fun Kodlar() {
    val ctx = LocalContext.current
    val marka = listOf(android.os.Build.MANUFACTURER, android.os.Build.BRAND).map { it.lowercase() }
    val l = remember { GizliKodlar.gruplar.sortedByDescending { k -> marka.any { m -> m in k.ad.lowercase() } } }
    Sayfa(Arac.KODLAR.ad, t("Dokununca arama ekranı açılır. Bazı telefonlar kodu yalnızca elle yazınca çalıştırır; kod ayrıca panoya kopyalanır.", "Tap to open the dialler. Some phones only accept typed codes, so the code is also copied.")) {
        items(l) { k -> Kart {
            Text(k.ad, Modifier.padding(start = 16.dp, top = 14.dp, bottom = 2.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
            k.kodlar.forEach { x -> Oge(x.kod, t(x.tr, x.en), son = { if (x.dikkat) Etiket(t("Dikkat", "Caution"), Renk.uyari, Renk.uyariAcik) else Icon(Icons.Rounded.Dialpad, null, tint = Renk.soluk) }) {
                ctx.kopyala(x.kod); Paketler.baslat(ctx, Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", x.kod, null)))
            } }
        } }
    }
}

@Composable
private fun Uygulamalar() {
    val ctx = LocalContext.current; val g = YerelGezgin.current
    var ara by rememberSaveable { mutableStateOf("") }; var sirala by rememberSaveable { mutableIntStateOf(0) }; var sistem by rememberSaveable { mutableStateOf(false) }
    val l = oku { Paketler.liste(ctx) }
    Sayfa(Arac.UYGULAMA.ad) {
        item { Arama(ara, t("Uygulama veya paket adı", "App or package name")) { ara = it } }
        item { Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf(t("Ada göre", "By name"), t("Boyuta göre", "By size"), t("Son güncellenen", "Recently updated")).forEachIndexed { i, a -> Cip(a, sirala == i) { sirala = i } }
            Cip(t("Sistem uygulamaları", "System apps"), sistem) { sistem = !sistem }
        } }
        if (l == null) bolumListesi(null)
        val x = l.orEmpty().filter { it.sistem == sistem && (it.ad.contains(ara, true) || it.paket.contains(ara, true)) }.let { when (sirala) { 1 -> it.sortedByDescending { u -> u.boyut }; 2 -> it.sortedByDescending { u -> u.guncelleme }; else -> it } }
        if (l != null) item { Text(t("${x.size} uygulama", "${x.size} apps"), style = MaterialTheme.typography.bodySmall, color = Renk.soluk) }
        items(x, { it.paket }) { u -> Kart { Oge(u.ad, "${u.surum.take(24)}  ·  ${boyut(u.boyut)}  ·  API ${u.hedef}", son = { UygIkon(u.paket) }) { g.git("uyg/${u.paket}") } } }
    }
}

@Composable
private fun Cip(a: String, sec: Boolean, t: () -> Unit) = FilterChip(sec, t, { Text(a, style = MaterialTheme.typography.titleSmall) }, colors = FilterChipDefaults.filterChipColors(containerColor = Renk.kart, selectedContainerColor = Renk.anaAcik), border = FilterChipDefaults.filterChipBorder(true, sec, borderColor = Renk.cizgi))

@Composable
private fun UygIkon(p: String) {
    val ctx = LocalContext.current
    val b = oku(p) { runCatching { ctx.packageManager.getApplicationIcon(p).let { d -> android.graphics.Bitmap.createBitmap(96, 96, android.graphics.Bitmap.Config.ARGB_8888).also { m -> d.setBounds(0, 0, 96, 96); d.draw(android.graphics.Canvas(m)) } } }.getOrNull() }
    Box(Modifier.size(40.dp)) { if (b != null) Canvas(Modifier.fillMaxSize()) { drawContext.canvas.nativeCanvas.drawBitmap(b, null, android.graphics.RectF(0f, 0f, size.width, size.height), android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG)) } }
}

@Composable
fun UygulamaDetay(p: String) {
    val ctx = LocalContext.current; val b = oku(p) { Paketler.ayrinti(ctx, p) }; val e = oku(p) { Paketler.etkinlikler(ctx, p) }
    val ad = remember(p) { Paketler.bilgi(ctx, p)?.applicationInfo?.loadLabel(ctx.packageManager)?.toString() ?: p }
    Sayfa(ad) {
        item { Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            YanDugme(t("Aç", "Open"), Modifier.weight(1f), Icons.Rounded.OpenInNew) { ctx.packageManager.getLaunchIntentForPackage(p)?.let { Paketler.baslat(ctx, it) } ?: ctx.bildir(t("Açılabilir ekranı yok", "No launchable screen")) }
            YanDugme(t("Sistem bilgisi", "App info"), Modifier.weight(1f), Icons.Rounded.Info) { bilgiAc(ctx, p) }
        } }
        bolumListesi(b)
        val acik = e.orEmpty().filter { it.acik }
        if (acik.isNotEmpty()) item { Kart {
            Text(t("Açılabilen ekranlar (${acik.size})", "Launchable screens (${acik.size})"), Modifier.padding(start = 16.dp, top = 14.dp, bottom = 2.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
            acik.take(150).forEach { x -> Oge(x.sinif.substringAfterLast('.'), x.sinif.substringBeforeLast('.', "")) { if (!Paketler.ac(ctx, p, x.sinif)) ctx.bildir(t("Bu ekran açılamadı", "Could not open this screen")) } }
        } }
    }
}

private fun bilgiAc(ctx: android.content.Context, p: String) = Paketler.baslat(ctx, Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", p, null)))

@Composable
private fun DebloatEkrani() {
    val ctx = LocalContext.current; val k = rememberCoroutineScope()
    var tur by remember { mutableIntStateOf(0) }; var secili by remember { mutableStateOf<Pair<Bloat, PaketDurum>?>(null) }; var suruyor by remember { mutableStateOf(false) }
    LifecycleResumeEffect(Unit) { Yetki.yenile(); tur++; onPauseOrDispose { } }
    val l = oku(tur) { Debloat.cihazdakiler(ctx) }
    fun yap(i: Islem, b: Bloat) { suruyor = true; k.launch { val h = Yetki.yap(i, b.paket); suruyor = false; secili = null; tur++; ctx.bildir(if (h == null) t("${b.ad}: tamam", "${b.ad}: done") else t("Yapılamadı: ", "Failed: ") + h.take(120)) } }
    Sayfa(Arac.DEBLOAT.ad, t("Uygulamalar yalnızca sizin hesabınızdan kaldırılır, istediğiniz an geri yüklenir. Kritik sistem paketleri listede yoktur.", "Apps are removed for your user only and can be restored at any time. Critical packages are not listed.")) {
        item { when (Yetki.durum) {
            YetkiDurum.HAZIR -> Bilgi(t("Shizuku bağlı. Kaldırma ve dondurma hazır.", "Shizuku connected. Ready to remove and freeze."), Durum.IYI)
            YetkiDurum.IZIN_GEREK -> Column(verticalArrangement = Arrangement.spacedBy(10.dp)) { Bilgi(t("Shizuku çalışıyor, izin vermeniz gerekiyor.", "Shizuku is running and needs your permission."), Durum.UYARI); AnaDugme(t("İzin ver", "Grant permission")) { Yetki.izinIste() } }
            YetkiDurum.YOK -> Kart { Column(Modifier.padding(16.dp)) {
                Text(t("Doğrudan kaldırmak için Shizuku gerekir", "Direct removal needs Shizuku"), style = MaterialTheme.typography.titleMedium)
                Text(t("Shizuku'yu Play'den kurun, geliştirici seçeneklerinden kablosuz hata ayıklamayı açıp Shizuku'yu başlatın. Kurmadan da her uygulamanın bilgi ekranını açabilir veya bilgisayar için ADB komutunu kopyalayabilirsiniz.", "Install Shizuku from Play, enable wireless debugging in developer options and start Shizuku. Without it you can still open app info or copy the ADB command for a computer."), Modifier.padding(vertical = 6.dp), style = MaterialTheme.typography.bodySmall, color = Renk.soluk)
                YanDugme(t("Shizuku'yu aç", "Get Shizuku"), Modifier.fillMaxWidth()) { (ctx.packageManager.getLaunchIntentForPackage("moe.shizuku.privileged.api") ?: Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=moe.shizuku.privileged.api"))).let { Paketler.baslat(ctx, it) } }
            } }
        } }
        if (l == null) bolumListesi(null)
        else if (l.isEmpty()) item { Bilgi(t("Bilinen gereksiz uygulama bulunmadı. Telefonunuz temiz.", "No known bloatware found. Your phone is clean."), Durum.IYI) }
        else l.groupBy { it.second }.forEach { (d, x) -> item(d) { Kart {
            Text(when (d) { PaketDurum.KURULU -> t("Kurulu", "Installed"); PaketDurum.DONUK -> t("Dondurulmuş", "Frozen"); PaketDurum.KALDIRILMIS -> t("Kaldırılmış", "Removed") } + " (${x.size})", Modifier.padding(start = 16.dp, top = 14.dp, bottom = 2.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
            x.forEach { s -> Oge(s.first.ad, t(s.first.tr, s.first.en), son = { Etiket(Debloat.riskAdi(s.first.risk), if (s.first.risk == Risk.GUVENLI) Renk.iyi else Renk.uyari, if (s.first.risk == Risk.GUVENLI) Renk.iyiAcik else Renk.uyariAcik) }) { secili = s } }
        } } }
    }
    secili?.let { (b, d) -> AlertDialog({ if (!suruyor) secili = null }, containerColor = Renk.kart, title = { Text(b.ad, style = MaterialTheme.typography.titleLarge) }, confirmButton = { TextButton({ secili = null }, enabled = !suruyor) { Text(t("Kapat", "Close"), style = MaterialTheme.typography.labelLarge, color = Renk.ana) } }, text = {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(t(b.tr, b.en), style = MaterialTheme.typography.bodyMedium); Text(b.paket, style = MaterialTheme.typography.bodySmall, color = Renk.soluk)
            if (Yetki.durum == YetkiDurum.HAZIR) {
                if (suruyor) LinearProgressIndicator(Modifier.fillMaxWidth())
                when (d) {
                    PaketDurum.KALDIRILMIS -> AnaDugme(t("Geri yükle", "Restore"), ikon = Icons.Rounded.Restore, etkin = !suruyor) { yap(Islem.GERI_YUKLE, b) }
                    else -> {
                        AnaDugme(t("Kaldır", "Remove"), ikon = Icons.Rounded.Delete, etkin = !suruyor, renk = Renk.kotu) { yap(Islem.KALDIR, b) }
                        if (d == PaketDurum.KURULU) YanDugme(t("Dondur", "Freeze"), Modifier.fillMaxWidth(), Icons.Rounded.AcUnit) { if (!suruyor) yap(Islem.DONDUR, b) }
                        else YanDugme(t("Çöz", "Unfreeze"), Modifier.fillMaxWidth()) { if (!suruyor) yap(Islem.COZ, b) }
                    }
                }
            } else {
                if (d != PaketDurum.KALDIRILMIS) AnaDugme(t("Uygulama bilgisini aç", "Open app info"), ikon = Icons.Rounded.Info) { bilgiAc(ctx, b.paket); secili = null }
                YanDugme(t("ADB komutunu kopyala", "Copy ADB command"), Modifier.fillMaxWidth(), Icons.Rounded.ContentCopy) { ctx.kopyala(Debloat.adbKomutu(b.paket, d != PaketDurum.KALDIRILMIS)) }
            }
        }
    }) }
}

@Composable
private fun RaporCoz() {
    val ctx = LocalContext.current; val k = rememberCoroutineScope()
    var d by remember { mutableIntStateOf(0) }; var r by remember { mutableStateOf<HataRaporu?>(null) }
    val sec = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { u -> if (u != null) { d = 1; k.launch { r = withContext(Dispatchers.IO) { runCatching { ctx.contentResolver.openInputStream(u)!!.use(HataRaporu::coz) }.getOrNull() }; d = if (r?.gecerli == true) 2 else 3 } } }
    Sayfa(Arac.RAPORCU.ad, t("Android'in kendi hata raporu, gerçek pil kapasitesini ve çöken uygulamaları içerir. Dosya telefonunuzda çözülür, hiçbir yere gönderilmez.", "Android's own bug report holds the real battery capacity and crashing apps. It is read on your phone and never uploaded.")) {
        if (d != 2) item { Kart { Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(t("Rapor nasıl alınır?", "How to get a report"), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
            listOf(if (Sistem.xiaomi) t("Arama ekranında *#*#284#*#* yazın.", "Dial *#*#284#*#*.") else t("Geliştirici seçenekleri > Hata raporu oluştur'a dokunun.", "Go to Developer options > Take bug report."), t("Bildirim gelene kadar 2–5 dakika bekleyin.", "Wait 2–5 minutes for the notification."), t("Dosyayı kaydedip buradan seçin (.zip veya .txt).", "Save the file and pick it here (.zip or .txt).")).forEachIndexed { i, m -> Text("${i + 1}.  $m", style = MaterialTheme.typography.bodyMedium) }
            if (!Sistem.xiaomi) YanDugme(t("Geliştirici seçeneklerini aç", "Open developer options"), Modifier.fillMaxWidth()) { if (!Paketler.baslat(ctx, Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))) ctx.bildir(t("Önce geliştirici seçeneklerini etkinleştirin", "Enable developer options first")) }
        } } }
        item { AnaDugme(if (d == 1) t("Okunuyor…", "Reading…") else t("Rapor dosyasını seç", "Choose report file"), ikon = Icons.Rounded.FolderOpen, etkin = d != 1) { sec.launch(arrayOf("application/zip", "text/plain", "application/octet-stream", "application/x-zip-compressed")) } }
        if (d == 1) item { LinearProgressIndicator(Modifier.fillMaxWidth()) }
        if (d == 3) item { Bilgi(t("Bu dosya bir Android hata raporu gibi görünmüyor.", "This file does not look like an Android bug report."), Durum.KOTU) }
        if (d == 2) bolumListesi(r!!.bolumler())
    }
}

@Composable
private fun SarjOlcer() {
    val ctx = LocalContext.current; val p = oku(araMs = 1000) { Pil.oku(ctx) }; val g = remember { mutableStateListOf<Double>() }; var sayac by remember { mutableIntStateOf(0) }
    var azami by remember { mutableDoubleStateOf(0.0) }
    LaunchedEffect(Unit) { while (true) { kotlinx.coroutines.delay(1000); sayac++ } }
    LaunchedEffect(p?.sarjda) { g.clear(); azami = 0.0 }
    LaunchedEffect(sayac) { p?.watt?.let { g += it; azami = maxOf(azami, it); if (g.size > 60) g.removeAt(0) } }
    Sayfa(Arac.SARJ.ad, t("Ölçülen değer pile giren veya pilden çıkan güçtür; ekran açıkken adaptörün verdiğinden düşük görünür.", "This is power going into or out of the battery; with the screen on it reads lower than the charger output.")) {
        item { Kart { Column(Modifier.padding(18.dp)) {
            Text(if (p?.sarjda == true) t("Şarj oluyor · ", "Charging · ") + Pil.kaynakAdi(p.kaynak) else t("Pilden kullanılıyor", "Running on battery"), style = MaterialTheme.typography.titleMedium, color = if (p?.sarjda == true) Renk.iyi else Renk.soluk)
            Text(p?.watt?.let { "${sayi(it)} W" } ?: "–", style = MaterialTheme.typography.displaySmall)
            Canvas(Modifier.fillMaxWidth().height(150.dp).padding(top = 12.dp)) {
                val ust = maxOf(azami, 1.0) * 1.15
                for (i in 0..3) drawLine(Renk.cizgi, Offset(0f, size.height * i / 3), Offset(size.width, size.height * i / 3), 1.dp.toPx())
                if (g.size > 1) {
                    fun n(i: Int) = Offset(size.width * (60 - g.size + i) / 59f, (size.height * (1 - g[i] / ust)).toFloat())
                    val y = Path().apply { moveTo(n(0).x, n(0).y); for (i in 1 until g.size) lineTo(n(i).x, n(i).y) }
                    drawPath(Path().apply { addPath(y); lineTo(size.width, size.height); lineTo(n(0).x, size.height); close() }, Renk.ana.copy(.12f)); drawPath(y, Renk.ana, style = Stroke(2.5.dp.toPx(), cap = StrokeCap.Round))
                }
            }
            Row(Modifier.padding(top = 6.dp)) { Text(t("Son 60 saniye", "Last 60 seconds"), Modifier.weight(1f), style = MaterialTheme.typography.bodySmall, color = Renk.soluk); Text(t("En yüksek ", "Peak ") + "${sayi(azami)} W", style = MaterialTheme.typography.bodySmall, color = Renk.soluk) }
        } } }
        if (p != null) item { BolumKart(bolumler { bolum(t("Anlık değerler", "Live values")) {
            satir(t("Akım", "Current")) { p.akimMa?.let { "${it.toInt()} mA" } }; satir(t("Voltaj", "Voltage")) { "${sayi(p.voltaj, 2)} V" }; satir(t("Doluluk", "Level")) { yuzde(p.yuzde) }
            satir(t("Sıcaklık", "Temperature"), if (p.sicaklik >= 45) Durum.KOTU else if (p.sicaklik >= 40) Durum.UYARI else Durum.IYI) { "${sayi(p.sicaklik)} °C" }; satir(t("Dolmasına kalan", "Time to full")) { p.kalanMs?.let(::sure) }
        } }.first()) }
    }
}

@Composable
private fun HizEkrani() {
    val ctx = LocalContext.current; val k = rememberCoroutineScope(); var i by remember { mutableFloatStateOf(-1f) }; var s by remember { mutableStateOf<HizSonuc?>(null) }; var isi by remember { mutableStateOf<Pair<Double, Double>?>(null) }
    Sayfa(Arac.HIZ.ad, t("Yaklaşık on saniye sürer. Puanlar yalnızca bu uygulamanın kendi ölçümleriyle karşılaştırılır.", "Takes about ten seconds. Scores only compare with other runs of this app.")) {
        item { AnaDugme(if (i >= 0) t("Ölçülüyor…", "Measuring…") else if (s == null) t("Testi başlat", "Start test") else t("Yeniden ölç", "Run again"), ikon = Icons.Rounded.PlayArrow, etkin = i < 0) { i = 0f; k.launch { try { val a = Pil.oku(ctx).sicaklik; s = withContext(Dispatchers.Default) { Hiz.olc(ctx) { v -> i = v } }; isi = a to Pil.oku(ctx).sicaklik } catch (e: java.io.IOException) { ctx.bildir(t("Depolamada yeterli yer yok", "Not enough storage space")) } finally { i = -1f } } } }
        if (i >= 0) item { LinearProgressIndicator({ i }, Modifier.fillMaxWidth(), trackColor = Renk.cizgi, drawStopIndicator = {}) }
        s?.let { x -> item { BolumKart(bolumler { bolum(t("Sonuç", "Result")) {
            satir(t("Tek çekirdek", "Single core")) { x.tek }; satir(t("Bütün çekirdekler", "All cores")) { x.cok }
            satir(t("Isınınca korunan hız", "Speed kept under load"), if (x.surek >= 85) Durum.IYI else if (x.surek >= 65) Durum.UYARI else Durum.KOTU) { yuzde(x.surek) }
            satir(t("Bellek kopyalama", "Memory copy")) { "${sayi(x.bellek)} GB/s" }; satir(t("Depolamaya yazma", "Storage write")) { "${x.yazma.roundToInt()} MB/s" }; satir(t("Önbellekli okuma", "Cached read")) { "${x.okuma.roundToInt()} MB/s" }
            satir(t("Pil sıcaklığı", "Battery temperature")) { isi?.let { "${sayi(it.first)} → ${sayi(it.second)} °C" } }
        } }.first()) } }
    }
}

@Composable
private fun SureEkrani() {
    val ctx = LocalContext.current; var tur by remember { mutableIntStateOf(0) }; LifecycleResumeEffect(Unit) { tur++; onPauseOrDispose { } }
    val izin = remember(tur) { runCatching { Kullanim.izinVar(ctx) }.getOrDefault(false) }; val o = oku(izin, tur) { if (izin) Kullanim.bugun(ctx) else null }
    Sayfa(Arac.SURE.ad) {
        if (!izin) { item { Bilgi(t("Bugünkü ekran sürenizi hesaplamak için \"kullanım erişimi\" izni gerekir. Veriler telefonunuzdan çıkmaz; izni istediğiniz zaman kapatabilirsiniz.", "Usage access is needed to compute today's screen time. The data never leaves your phone and you can revoke access at any time.")) }
            item { AnaDugme(t("İzin ekranını aç", "Open permission screen")) { if (!Paketler.baslat(ctx, Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS, Uri.fromParts("package", ctx.packageName, null)))) Paketler.baslat(ctx, Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)) } } }
        else if (o == null) bolumListesi(null)
        else {
            item { Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { listOf(t("Bugün ekranda", "On screen today") to sure(o.toplamMs), t("Kilit açma", "Unlocks") to "${o.kilitAcma}").forEach { (a, b) -> Kart(Modifier.weight(1f)) { Column(Modifier.padding(16.dp)) { Text(a, style = MaterialTheme.typography.bodySmall, color = Renk.soluk); Text(b, style = MaterialTheme.typography.headlineMedium) } } } } }
            val en = o.uygulamalar.firstOrNull()?.second ?: 1
            if (o.uygulamalar.isNotEmpty()) item { Kart { Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) { o.uygulamalar.take(20).forEach { (p, ms) -> Column {
                Row { Text(remember(p) { Paketler.bilgi(ctx, p)?.applicationInfo?.loadLabel(ctx.packageManager)?.toString() ?: p }, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall); Text(sure(ms), style = MaterialTheme.typography.bodyMedium, color = Renk.soluk) }
                LinearProgressIndicator({ ms.toFloat() / en }, Modifier.fillMaxWidth().padding(top = 5.dp).height(6.dp), trackColor = Renk.zemin, drawStopIndicator = {})
            } } } } }
        }
    }
}

@Composable
private fun Dokum() {
    val ctx = LocalContext.current; val g = YerelGezgin.current; val k = rememberCoroutineScope(); val l = oku { Rapor.hepsi(ctx) }
    val pdf = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/pdf")) { u -> if (u != null && l != null) k.launch { val o = withContext(Dispatchers.IO) { runCatching { ctx.contentResolver.openOutputStream(u)!!.use { Rapor.pdf(ctx, t("Cihaz dökümü", "Device report"), null, l, it) } }.isSuccess }; ctx.bildir(if (o) t("PDF kaydedildi", "PDF saved") else t("PDF kaydedilemedi", "Could not save the PDF")) } }
    Sayfa(Arac.DOKUM.ad, t("Rapor, IP adresi ve cihaz adı gibi bilgileri de içerir. Paylaşmadan önce gözden geçirin.", "The report includes details such as IP address and device name. Review it before sharing.")) {
        item { Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            YanDugme(t("Metin paylaş", "Share text"), Modifier.weight(1f), Icons.Rounded.Share) { if (l != null) paylas(ctx, Rapor.metin(l)) }
            YanDugme("PDF", Modifier.weight(1f), if (SatinAlma.premium) Icons.Rounded.PictureAsPdf else Icons.Rounded.Lock) { if (SatinAlma.premium) pdf.launch("cihaz-dokumu.pdf") else g.git("premium") }
        } }
        if (l == null) bolumListesi(null)
        l?.forEach { (a, b) -> if (b.isNotEmpty()) item { BolumKart(Bolum(a, b.flatMap { it.satirlar })) } }
    }
}

@Composable
private fun Pusula() {
    val ctx = LocalContext.current; val v = sensor(Sensor.TYPE_ROTATION_VECTOR); val m = sensor(Sensor.TYPE_MAGNETIC_FIELD)
    val var_ = remember { ctx.getSystemService(SensorManager::class.java).getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR) != null }
    val aci = v?.let { val r = FloatArray(9); val o = FloatArray(3); SensorManager.getRotationMatrixFromVector(r, it.take(4).toFloatArray()); SensorManager.getOrientation(r, o); ((Math.toDegrees(o[0].toDouble()) + 360) % 360).toFloat() } ?: 0f
    val yon = listOf(t("Kuzey", "North"), t("Kuzeydoğu", "Northeast"), t("Doğu", "East"), t("Güneydoğu", "Southeast"), t("Güney", "South"), t("Güneybatı", "Southwest"), t("Batı", "West"), t("Kuzeybatı", "Northwest"))[((aci + 22.5f) / 45).toInt() % 8]
    Sayfa(Arac.PUSULA.ad) {
        if (!var_) item { Bilgi(t("Bu telefonda pusula sensörü yok.", "This phone has no compass sensor."), Durum.UYARI) } else {
            item { Kart { Column(Modifier.padding(24.dp).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                Canvas(Modifier.size(250.dp)) { val c = center; val r = size.minDimension / 2
                    drawCircle(Renk.zemin, r); drawCircle(Renk.cizgi, r, style = Stroke(2.dp.toPx()))
                    rotate(-aci) { for (i in 0 until 72) { val b = i % 18 == 0; rotate(i * 5f) { drawLine(if (b) Renk.yazi else Color(0xFFA9BECA), Offset(c.x, c.y - r + 8.dp.toPx()), Offset(c.x, c.y - r + (if (b) 24 else 16).dp.toPx()), (if (b) 3 else 1.5f).let { it.toFloat() }.dp.toPx()) } }
                        drawPath(Path().apply { moveTo(c.x, c.y - r * .66f); lineTo(c.x + r * .13f, c.y); lineTo(c.x - r * .13f, c.y); close() }, Renk.mercan); drawPath(Path().apply { moveTo(c.x, c.y + r * .66f); lineTo(c.x + r * .13f, c.y); lineTo(c.x - r * .13f, c.y); close() }, Color(0xFFA9BECA)) }
                    drawCircle(Color.White, 7.dp.toPx()) }
                Text("${aci.roundToInt() % 360}°", Modifier.padding(top = 16.dp), style = MaterialTheme.typography.displaySmall); Text(yon, style = MaterialTheme.typography.titleMedium, color = Renk.soluk)
            } } }
            m?.let { val s = hypot(hypot(it[0], it[1]), it[2]); item { BolumKart(Bolum(t("Manyetik alan", "Magnetic field"), listOf(Satir(t("Şiddet", "Strength"), "${s.roundToInt()} µT", if (s in 20f..70f) Durum.IYI else Durum.UYARI, if (s in 20f..70f) null else t("Yakında metal veya mıknatıs var, yön sapabilir. Telefonu 8 çizerek kalibre edin.", "Metal or a magnet is nearby. Move the phone in a figure 8 to calibrate."))))) } }
        }
    }
}

@Composable
private fun Terazi() {
    val v = sensor(Sensor.TYPE_GRAVITY) ?: sensor(Sensor.TYPE_ACCELEROMETER)
    val x = v?.let { Math.toDegrees(atan2(it[0].toDouble(), hypot(it[1], it[2]).toDouble())) } ?: 0.0; val y = v?.let { Math.toDegrees(atan2(it[1].toDouble(), hypot(it[0], it[2]).toDouble())) } ?: 0.0
    val duz = v != null && abs(x) < 1 && abs(y) < 1
    Sayfa(Arac.TERAZI.ad, t("Telefonu ölçmek istediğiniz yüzeye yatırın.", "Lay the phone flat on the surface.")) { if (v == null) item { Bilgi(t("Eğim sensörü bekleniyor. Mesaj kaybolmazsa telefonunuzda bu sensör yoktur.", "Waiting for the tilt sensor. If this stays, your phone does not have one."), Durum.UYARI) } else item { Kart { Column(Modifier.padding(24.dp).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        Canvas(Modifier.size(250.dp)) { val r = size.minDimension / 2; val b = 26.dp.toPx()
            drawCircle(if (duz) Renk.iyiAcik else Renk.zemin, r); drawCircle(Renk.cizgi, r, style = Stroke(2.dp.toPx())); drawCircle(Renk.soluk, b + 5.dp.toPx(), style = Stroke(1.5.dp.toPx()))
            var dx = (x / 20 * r).toFloat(); var dy = (-y / 20 * r).toFloat(); val u = hypot(dx, dy); val en = r - b; if (u > en) { dx *= en / u; dy *= en / u }
            drawCircle(if (duz) Renk.iyi else Renk.mercan, b, center + Offset(dx, dy)) }
        Text(if (duz) t("Düz", "Level") else "${sayi(abs(x))}°  /  ${sayi(abs(y))}°", Modifier.padding(top = 16.dp), style = MaterialTheme.typography.displaySmall, color = if (duz) Renk.iyi else Renk.yazi, textAlign = TextAlign.Center)
        Text(t("yatay / dikey", "sideways / lengthways"), style = MaterialTheme.typography.bodyMedium, color = Renk.soluk)
    } } } }
}
