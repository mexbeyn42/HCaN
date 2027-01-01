package com.tkbilgin.rontgen.ekran

import android.content.Context
import android.content.Intent
import android.hardware.Sensor
import android.hardware.SensorManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.tkbilgin.rontgen.arac.Rapor
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.para.SatinAlma
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

object IkinciEl {
    fun otomatik(ctx: Context): List<Satir> {
        val p = Pil.oku(ctx); val (d, m) = Guvenlik.acilis(); val iz = Guvenlik.rootIzleri(ctx); val y = Guvenlik.yamaAy()
        val b = BolumYap("")
        b.satir("Bootloader", if (d == Durum.BILGI) null else d, if (d == Durum.KOTU) t("Yazılım değiştirilmiş olabilir; banka uygulamaları çalışmayabilir.", "Software may be modified; banking apps may not work.") else null) { m }
        b.satir("Root", if (iz.isEmpty()) Durum.IYI else Durum.KOTU) { if (iz.isEmpty()) t("İz yok", "None") else t("İz bulundu", "Found") }
        b.satir(t("Pil sağlığı (tahmini)", "Battery health (estimate)"), p.saglikYuzde?.let { if (it >= 85) Durum.IYI else if (it >= 70) Durum.UYARI else Durum.KOTU }) { p.saglikYuzde?.let { yuzde(it) } ?: t("Ölçülemedi", "Not measurable") }
        b.satir(t("Şarj döngüsü", "Charge cycles"), p.dongu?.let { if (it < 500) Durum.IYI else if (it < 900) Durum.UYARI else Durum.KOTU }) { p.dongu }
        b.satir(t("Güvenlik yaması", "Security patch"), y?.let { if (it <= 6) Durum.IYI else if (it <= 18) Durum.UYARI else Durum.KOTU }) { android.os.Build.VERSION.SECURITY_PATCH }
        if (Sistem.xiaomi) Sistem.romBolumleri(ctx).flatMap { it.satirlar }.firstOrNull { it.ad == t("Bölge uyumu", "Region match") }?.let(b::ekle)
        val sm = ctx.getSystemService(SensorManager::class.java)
        val eksik = listOf(Sensor.TYPE_ACCELEROMETER to t("ivmeölçer", "accelerometer"), Sensor.TYPE_PROXIMITY to t("yakınlık", "proximity"), Sensor.TYPE_LIGHT to t("ışık", "light")).filter { sm.getDefaultSensor(it.first) == null }
        b.satir(t("Temel sensörler", "Basic sensors"), if (eksik.isEmpty()) Durum.IYI else Durum.UYARI, if (eksik.isEmpty()) null else t("Görünmüyor: ", "Missing: ") + eksik.joinToString { it.second }) { if (eksik.isEmpty()) t("Tam", "Complete") else t("Eksik", "Incomplete") }
        if (Guvenlik.emulator()) b.satir(t("Cihaz", "Device"), Durum.KOTU) { t("Emülatör", "Emulator") }
        return b.bitir().satirlar
    }

    /** Değerlendirilen her kontrol 1, uyarı yarım puan. Hiç test yapılmadıysa null. */
    fun puan(oto: List<Satir>, test: Collection<Boolean>): Int? {
        if (test.isEmpty()) return null
        val o = oto.mapNotNull { when (it.durum) { Durum.IYI -> 1.0; Durum.UYARI -> .5; Durum.KOTU -> .0; else -> null } } + test.map { if (it) 1.0 else 0.0 }
        return (o.sum() / o.size * 100).toInt()
    }
}

@Composable
fun IkinciElEkrani() {
    val ctx = LocalContext.current; val g = YerelGezgin.current; val k = rememberCoroutineScope()
    val oto = oku { IkinciEl.otomatik(ctx) }
    val testler = remember { Test.entries.filter { it.uygun(ctx) } }
    val yapilan = testler.filter { it in TestKayit.sonuc }; val kalan = testler.filter { it !in TestKayit.sonuc }; val bozuk = testler.filter { TestKayit.sonuc[it] == false }
    val puan = oto?.let { o -> IkinciEl.puan(o, yapilan.map { TestKayit.sonuc[it]!! }) }
    fun bolumler() = listOf(Bolum(t("Otomatik kontroller", "Automatic checks"), oto.orEmpty()), Bolum(t("Elle yapılan testler", "Manual tests"), testler.map { x -> TestKayit.sonuc[x].let { Satir(x.ad, when (it) { true -> t("Sorunsuz", "OK"); false -> t("Sorunlu", "Faulty"); null -> t("Denenmedi", "Not run") }, when (it) { true -> Durum.IYI; false -> Durum.KOTU; null -> null }) } }))
    fun ozet() = (puan?.let { t("Puan: $it / 100", "Score: $it / 100") + ", " } ?: "") + t("${yapilan.size} / ${testler.size} test yapıldı, ${bozuk.size} sorun.", "${yapilan.size} / ${testler.size} tests run, ${bozuk.size} faults.")
    val pdf = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/pdf")) { u -> if (u != null) k.launch {
        val tamam = withContext(Dispatchers.IO) { runCatching { ctx.contentResolver.openOutputStream(u)!!.use { Rapor.pdf(ctx, t("İkinci el kontrol raporu", "Second-hand check report"), ozet(), listOf(t("Sonuçlar", "Results") to bolumler(), Kategori.CIHAZ.ad to Kategori.CIHAZ.oku(ctx), Kategori.PIL.ad to Kategori.PIL.oku(ctx)), it) } }.isSuccess }
        ctx.bildir(if (tamam) t("PDF kaydedildi", "PDF saved") else t("PDF kaydedilemedi", "Could not save the PDF"))
    } }
    Sayfa(t("İkinci el kontrolü", "Second-hand check")) {
        item { Kart { Row(Modifier.padding(18.dp), verticalAlignment = Alignment.CenterVertically) {
            Halka((puan ?: 0) / 100f, Renk.durum(puan?.let { if (it >= 85) Durum.IYI else if (it >= 60) Durum.UYARI else Durum.KOTU }), puan?.toString() ?: "–", 92)
            Spacer(Modifier.width(18.dp))
            Column { Text(if (kalan.isEmpty()) (if (bozuk.isEmpty()) t("Testler tamam, sorun yok", "All tests passed") else t("${bozuk.size} sorun bulundu", "${bozuk.size} faults found")) else t("${kalan.size} test kaldı", "${kalan.size} tests left"), style = MaterialTheme.typography.titleLarge)
                Text(t("${yapilan.size} / ${testler.size} test yapıldı", "${yapilan.size} / ${testler.size} tests run"), style = MaterialTheme.typography.bodyMedium, color = Renk.soluk) }
        } } }
        if (kalan.isNotEmpty()) item { AnaDugme(if (yapilan.isEmpty()) t("Kontrole başla", "Start the check") else t("Kaldığın yerden sürdür", "Continue"), ikon = Icons.Rounded.PlayArrow) { g.git("sira/${kalan.first().name}") } }
        else item { YanDugme(t("Baştan yap", "Start over"), Modifier.fillMaxWidth(), Icons.Rounded.Refresh) { TestKayit.sifirla(ctx) } }
        if (yapilan.isNotEmpty()) item { Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            YanDugme(t("Paylaş", "Share"), Modifier.weight(1f), Icons.Rounded.Share) { paylas(ctx, t("İkinci el kontrol raporu", "Second-hand check report") + "\n${Sistem.pazarAdi()} (${android.os.Build.MODEL})\n${ozet()}\n\n" + bolumler().metin()) }
            YanDugme("PDF", Modifier.weight(1f), if (SatinAlma.premium) Icons.Rounded.PictureAsPdf else Icons.Rounded.Lock) { if (SatinAlma.premium) pdf.launch("ikinci-el-raporu.pdf") else g.git("premium") }
        } }
        item { Bilgi(t("Uygulama kayıp/çalıntı ve IMEI durumunu sorgulamaz. Satın almadan önce *#06# ile IMEI'yi öğrenip e-Devlet'teki IMEI sorgulamadan bakın, satıcının hesaplarından çıkış yaptığını da görün.", "This app cannot check whether a phone is lost or stolen. Get the IMEI with *#06#, check it with your national registry, and make sure the seller has signed out of their accounts.")) }
        if (oto != null) bolumler().forEach { b -> item { BolumKart(b) } }
    }
}

fun paylas(ctx: Context, m: String) = Paketler.baslat(ctx, Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, m), null))
