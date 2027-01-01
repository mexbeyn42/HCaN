package com.tkbilgin.rontgen.ekran

import android.content.Context
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.*

enum class Kategori(val tr: String, val en: String, val trAlt: String, val enAlt: String, val ikon: ImageVector, val renk: Color, val acik: Color, val araMs: Long, val oku: (Context) -> List<Bolum>) {
    CIHAZ("Cihaz", "Device", "Model, kod adı, yaş", "Model, codename, age", Ikon.Smartphone, Renk.ana, Renk.anaAcik, 0, Sistem::cihazBolumleri),
    ISLEMCI("İşlemci ve GPU", "Processor and GPU", "Yonga, çekirdekler, önbellek, grafik", "Chip, cores, cache, graphics", Ikon.Memory, Renk.mor, Renk.morAcik, 2000, Islemci::bolumler),
    EKRAN("Ekran", "Display", "Çözünürlük, Hz, HDR", "Resolution, Hz, HDR", Ikon.AspectRatio, Renk.ana, Renk.anaAcik, 0, Ekran::bolumler),
    PIL("Pil", "Battery", "Sağlık, döngü, anlık güç", "Health, cycles, live power", Ikon.BatteryChargingFull, Renk.iyi, Renk.iyiAcik, 2000, Pil::bolumler),
    BELLEK("RAM ve depolama", "RAM and storage", "RAM, takas, dahili alan, SD kart", "RAM, swap, internal space, SD card", Ikon.Ram, Renk.mor, Renk.morAcik, 4000, Bellek::bolumler),
    KAMERA("Kameralar", "Cameras", "Her lensin ayrıntısı", "Details of every lens", Ikon.PhotoCamera, Renk.mercan, Renk.mercanAcik, 0, Kamera::bolumler),
    AG("Ağ ve bağlantı", "Network", "IP, DNS, Wi-Fi, SIM, NFC", "IP, DNS, Wi-Fi, SIM, NFC", Ikon.Wifi, Renk.ana, Renk.anaAcik, 4000, Ag::bolumler),
    SENSOR("Sensörler", "Sensors", "Anlaşılır gruplar halinde", "Grouped by purpose", Ikon.Sensors, Renk.uyari, Renk.uyariAcik, 0, Sensorler::bolumler),
    MEDYA("Medya ve DRM", "Media and DRM", "Widevine, video çözücüler", "Widevine, video decoders", Ikon.Movie, Renk.mercan, Renk.mercanAcik, 0, Medya::bolumler),
    SISTEM("Android sistemi", "Android system", "Sürüm, çekirdek, bileşenler", "Version, kernel, components", Ikon.Android, Renk.iyi, Renk.iyiAcik, 0, Sistem::bolumler),
    GUVENLIK("Güvenlik", "Security", "Bootloader, root, yama", "Bootloader, root, patch", Ikon.Shield, Renk.iyi, Renk.iyiAcik, 0, Guvenlik::bolumler),
    ROM("HyperOS, MIUI ve arayüz", "HyperOS, MIUI and vendor UI", "Sürüm kodu ve bölge çözümü", "Version code and region", Ikon.Layers, Renk.uyari, Renk.uyariAcik, 0, Sistem::romBolumleri);
    val ad get() = t(tr, en)
    val alt get() = t(trAlt, enAlt)
}

@Composable
fun BilgiListesi() {
    val g = YerelGezgin.current; val ctx = LocalContext.current
    var ara by rememberSaveable { mutableStateOf("") }
    // Aramada bütün bölümlerin değerleri bir kez okunur.
    val hepsi = oku(ara.length >= 2) { if (ara.length >= 2) Kategori.entries.flatMap { k -> runCatching { k.oku(ctx) }.getOrDefault(emptyList()).flatMap { b -> b.satirlar.map { Triple(k, b.baslik, it) } } } else null }
    Sayfa(t("Telefon bilgisi", "Phone info"), geri = false) {
        item { Arama(ara, t("Özellik ara, örneğin Hz", "Search, for example Hz")) { ara = it } }
        if (ara.length >= 2) {
            val b = hepsi.orEmpty().filter { (_, baslik, s) -> s.ad.contains(ara, true) || s.deger.contains(ara, true) || baslik.contains(ara, true) }.take(60)
            if (hepsi != null && b.isEmpty()) item { Text(t("\"$ara\" için sonuç yok.", "Nothing found for \"$ara\"."), color = Renk.soluk) }
            b.groupBy { it.first }.forEach { (k, l) -> item(k.name) { BolumKart(Bolum(k.ad, l.map { it.third })) } }
        } else item {
            Kart { Kategori.entries.forEachIndexed { i, k ->
                if (i > 0) HorizontalDivider(Modifier.padding(start = 70.dp, end = 16.dp), color = Renk.cizgi)
                Oge(k.ad, k.alt, k.ikon, k.renk, k.acik) { g.git("bilgi/${k.name}") }
            } }
        }
    }
}

@Composable
fun BilgiDetay(k: Kategori) {
    val ctx = LocalContext.current; val g = YerelGezgin.current
    val l = oku(k, araMs = k.araMs) { k.oku(ctx) }
    Sayfa(k.ad, eylem = { IconButton({ ctx.kopyala(l.orEmpty().metin()) }) { Icon(Ikon.ContentCopy, t("Tümünü kopyala", "Copy all"), tint = Renk.soluk) } }) {
        if (k == Kategori.PIL) item { Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            YanDugme(t("Şarj ölçer", "Charge meter"), Modifier.weight(1f), Ikon.Bolt) { g.git("arac/sarj") }
            YanDugme(t("Rapordan oku", "From bug report"), Modifier.weight(1f), Ikon.BugReport) { g.git("arac/rapor") }
        } }
        if (k == Kategori.BELLEK) {
            val m = Bellek.ram(ctx); val (top, bos) = Bellek.depo()
            item { Kart { Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) { Doluluk("RAM", m.totalMem - m.availMem, m.totalMem, Renk.mor); Doluluk(t("Depolama", "Storage"), top - bos, top, Renk.ana, taban = 1000) } } }
        }
        if (k == Kategori.BELLEK || k == Kategori.ISLEMCI) item { Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            YanDugme(t("Canlı izle", "Live monitor"), Modifier.weight(1f), Ikon.Pulse) { g.git("arac/izle") }
            if (k == Kategori.BELLEK && !Arac.DEPO.uygun) Unit
            else if (k == Kategori.BELLEK) YanDugme(t("Yer kullanımı", "Space usage"), Modifier.weight(1f), Ikon.Donut) { g.git("arac/depo") }
            else YanDugme(t("Hız testi", "Speed test"), Modifier.weight(1f), Ikon.Speed) { g.git("arac/hiz") }
        } }
        bolumListesi(l)
        if (k == Kategori.ROM && Sistem.xiaomi) item { AnaDugme(t("Sistem güncelleyiciyi aç", "Open system updater"), ikon = Ikon.SystemUpdate) {
            val u = GizliAyarlar.uygunlar(ctx).firstOrNull { it.first.en == "System updater" || it.first.en == "System update" }
            if (u == null || !Paketler.baslat(ctx, u.second)) ctx.bildir(t("Bu sürümde açılamıyor", "Not available on this build"))
        } }
    }
}

fun List<Bolum>.metin() = joinToString("\n\n") { b -> "## ${b.baslik}\n" + b.satirlar.joinToString("\n") { "${it.ad}: ${it.deger}" } }
