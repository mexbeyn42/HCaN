package com.tkbilgin.rontgen.ekran

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.tkbilgin.rontgen.BuildConfig
import com.tkbilgin.rontgen.Dil
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.para.Reklam
import com.tkbilgin.rontgen.para.SatinAlma
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.Durum
import com.tkbilgin.rontgen.veri.Paketler

const val GIZLILIK = "https://mexbeyn42.github.io/rontgen/gizlilik.html"

@Composable
fun AyarlarEkrani() {
    val ctx = LocalContext.current; val g = YerelGezgin.current
    fun web(u: String) { if (!Paketler.baslat(ctx, Intent(Intent.ACTION_VIEW, Uri.parse(u)))) ctx.bildir(t("Açılamadı", "Could not open")) }
    Sayfa(t("Ayarlar", "Settings")) {
        item { Kart {
            if (SatinAlma.premium) Oge(t("Reklamsız sürüm etkin", "Ad-free version active"), t("Teşekkürler. Ömür boyu sizin.", "Thank you. Yours for life."), Icons.Rounded.WorkspacePremium, Renk.iyi, Renk.iyiAcik) { g.git("premium") }
            else Oge(t("Reklamları kaldır", "Remove ads"), t("Tek ödeme, ömür boyu", "One payment, for life"), Icons.Rounded.WorkspacePremium, Renk.mercan, Renk.mercanAcik) { g.git("premium") }
        } }
        item { Kart {
            Text(t("Dil", "Language"), Modifier.padding(start = 16.dp, top = 14.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
            listOf("sistem" to t("Telefonun dili", "Phone language"), "tr" to "Türkçe", "en" to "English").forEach { (k, a) ->
                Oge(a, null, son = { RadioButton(Dil.secim == k, null) }) { Dil.sec(ctx, k) }
            }
        } }
        item { Kart {
            Oge(t("Gizlilik politikası", "Privacy policy"), null, Icons.Rounded.PrivacyTip) { web(GIZLILIK) }
            if (Reklam.rizaGerekli) Oge(t("Reklam izni tercihleri", "Ad consent choices"), null, Icons.Rounded.Tune) { ctx.etkinlik()?.let(Reklam::rizaAc) }
            Oge(t("Uygulamayı değerlendir", "Rate the app"), null, Icons.Rounded.StarRate) { if (!Paketler.baslat(ctx, Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=${ctx.packageName}")))) web("https://play.google.com/store/apps/details?id=${ctx.packageName}") }
        } }
        item { var ac by remember { mutableStateOf(false) }
            val reklam = if (SatinAlma.premium) t("Reklamsız sürüm", "Ad-free version") else Reklam.durum.ifEmpty { t("Henüz başlamadı", "Not started") }
            Text(t("Sürüm", "Version") + " " + BuildConfig.VERSION_NAME + if (ac) "\n" + t("Reklam durumu", "Ad status") + ": " + reklam else "",
                Modifier.fillMaxWidth().clickable { ac = !ac }.padding(vertical = 14.dp), style = MaterialTheme.typography.bodySmall, color = Renk.soluk, textAlign = TextAlign.Center) }
    }
}

@Composable
fun PremiumEkrani() {
    val ctx = LocalContext.current
    Sayfa(t("Reklamsız sürüm", "Ad-free version")) {
        item { Kart(renk = Renk.mercanAcik) { Column(Modifier.padding(22.dp)) {
            IkonKutu(Icons.Rounded.WorkspacePremium, Renk.mercan, Color.White, 56); Spacer(Modifier.height(16.dp))
            Text(t("Bir kez öde,\nömür boyu kullan.", "Pay once,\nuse it for life."), style = MaterialTheme.typography.displaySmall)
            Spacer(Modifier.height(8.dp))
            Text(t("Abonelik yok, yenileme yok. Google hesabınıza bağlıdır; telefon değiştirince geri yüklenir.", "No subscription, no renewals. Linked to your Google account and restored on a new phone."), style = MaterialTheme.typography.bodyMedium)
        } } }
        item { Kart { listOf(Triple(Icons.Rounded.Block, t("Hiç reklam yok", "No ads at all"), t("Alt şerit ve geçiş reklamları kalkar.", "Banners and full-screen ads are gone.")),
            Triple(Icons.Rounded.PictureAsPdf, t("PDF rapor", "PDF report"), t("Cihaz dökümü ve ikinci el raporu PDF olarak kaydedilir.", "Save the device and second-hand reports as PDF.")),
            Triple(Icons.Rounded.AllInclusive, t("Gelecek sürümler dahil", "Future updates included"), t("Bütün güncellemelerde geçerli kalır.", "Stays valid with every update."))).forEach { (i, a, b) ->
            Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) { IkonKutu(i); Spacer(Modifier.width(14.dp)); Column { Text(a, style = MaterialTheme.typography.titleMedium); Text(b, style = MaterialTheme.typography.bodySmall, color = Renk.soluk) } }
        } } }
        if (SatinAlma.premium) item { Bilgi(t("Satın alma etkin. İyi kullanımlar!", "Purchase active. Enjoy!"), Durum.IYI) }
        else {
            if (SatinAlma.beklemede) item { Bilgi(t("Ödemeniz onay bekliyor. Tamamlanınca reklamlar kendiliğinden kalkar.", "Your payment is pending. Ads disappear once it completes."), Durum.UYARI) }
            item { AnaDugme(SatinAlma.fiyat?.let { t("$it karşılığında satın al", "Buy for $it") } ?: t("Satın al", "Buy"), renk = Renk.mercan) {
                if (ctx.etkinlik()?.let(SatinAlma::satinAl) != true) ctx.bildir(t("Google Play'e ulaşılamadı. Bağlantınızı denetleyip yeniden deneyin.", "Google Play is unavailable. Check your connection and try again."))
            } }
            item { TextButton({ SatinAlma.yenile { v -> ctx.bildir(if (v) t("Satın alma geri yüklendi", "Purchase restored") else t("Bu hesapta satın alma bulunamadı", "No purchase found on this account")) } }, Modifier.fillMaxWidth()) { Text(t("Satın almayı geri yükle", "Restore purchase"), style = MaterialTheme.typography.labelLarge, color = Renk.ana) } }
        }
    }
}
