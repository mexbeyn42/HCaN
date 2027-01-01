package com.tkbilgin.rontgen.ekran

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.foundation.layout.*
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

const val SITE = "https://www.tkbilgin.com"
const val GIZLILIK = "$SITE/gizlilik-politikasi/"
/** Uygulamanın forumdaki konusu (gradle.properties: FORUM_KONU); açılmadıysa Android Kaynaklar bölümü. */
val FORUM = com.tkbilgin.rontgen.BuildConfig.FORUM_KONU.ifEmpty { "$SITE/forum/konular/android-kaynaklar.87/" }
const val GELISTIRICI = "HCaN"
const val EPOSTA = "can@tkbilgin.com"

fun webAc(ctx: android.content.Context, u: String) { if (!Paketler.baslat(ctx, Intent(Intent.ACTION_VIEW, Uri.parse(u)))) ctx.bildir(t("Tarayıcı bulunamadı", "No browser found")) }

@Composable
fun AyarlarEkrani() {
    val ctx = LocalContext.current; val g = YerelGezgin.current
    fun web(u: String) = webAc(ctx, u)
    Sayfa(t("Ayarlar", "Settings")) {
        item { Kart {
            if (!SatinAlma.MAGAZA) Oge("TestTer Premium", t("Bütün özellikler açık, reklam yok", "All features unlocked, no ads"), Ikon.WorkspacePremium) { g.git("premium") }
            else if (SatinAlma.premium) Oge(t("Reklamsız sürüm etkin", "Ad-free version active"), t("Teşekkürler. Ömür boyu sizin.", "Thank you. Yours for life."), Ikon.WorkspacePremium) { g.git("premium") }
            else Oge(t("Reklamları kaldır", "Remove ads"), t("Tek ödeme, ömür boyu", "One payment, for life"), Ikon.WorkspacePremium) { g.git("premium") }
        } }
        item { Kart { Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(t("Görünüm", "Appearance"), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(Triple("sistem", t("Otomatik", "Auto"), Ikon.Contrast), Triple("acik", t("Aydınlık", "Light"), Ikon.LightMode), Triple("koyu", t("Karanlık", "Dark"), Ikon.DarkMode)).forEach { (k, a, i) ->
                    val sec = Tema.secim == k
                    Column(Modifier.weight(1f).clip(RoundedCornerShape(18.dp)).background(if (sec) Renk.anaAcik else Renk.dugme.copy(.5f)).selectable(sec, role = Role.RadioButton) { Tema.sec(ctx, k) }.padding(vertical = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(i, null, tint = if (sec) Renk.ana else Renk.soluk); Text(a, Modifier.padding(top = 6.dp), style = MaterialTheme.typography.titleSmall, color = if (sec) Renk.ana else Renk.yazi)
                    }
                }
            }
            Text(t("Karanlık tema tam siyahtır; OLED ekranlarda pil kazandırır.", "The dark theme is true black and saves battery on OLED screens."), style = MaterialTheme.typography.bodySmall, color = Renk.soluk)
        } } }
        item { Kart {
            Text(t("Dil", "Language"), Modifier.padding(start = 14.dp, top = 14.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
            listOf("sistem" to t("Telefonun dili", "Phone language"), "tr" to "Türkçe", "en" to "English").forEach { (k, a) ->
                Oge(a, null, son = { RadioButton(Dil.secim == k, null) }) { Dil.sec(ctx, k) }
            }
        } }
        item { Kart {
            Text(t("Hakkında", "About"), Modifier.padding(start = 14.dp, top = 14.dp), style = MaterialTheme.typography.titleMedium, color = Renk.ana)
            Oge(t("Tanıtım ve kullanım", "Guide"), t("Bütün özellikler, adım adım", "Every feature, step by step"), Ikon.Description) { g.git("rehber") }
            Oge(GELISTIRICI, t("Geliştirici", "Developer"), Ikon.Person, son = {}) { web(SITE) }
            Oge(EPOSTA, t("E-posta", "Email"), Ikon.Mail) {
                if (!Paketler.baslat(ctx, Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:$EPOSTA?subject=" + Uri.encode("TestTer ${BuildConfig.VERSION_NAME}"))))) ctx.bildir(t("E-posta uygulaması bulunamadı", "No email app found"))
            }
            Oge(SITE.substringAfter("//"), t("Web sitesi", "Website"), Ikon.Public) { web(SITE) }
            Oge(t("Uygulamanın forum sayfası", "App page on the forum"), t("Ayrıntılı bilgi, kullanım ve sorular", "Details, guide and questions"), Ikon.Layers) { web(FORUM) }
            Oge(t("Gizlilik politikası", "Privacy policy"), null, Ikon.PrivacyTip) { g.git("gizlilik") }
            if (Reklam.rizaGerekli) Oge(t("Reklam izni tercihleri", "Ad consent choices"), null, Ikon.Tune) { ctx.etkinlik()?.let(Reklam::rizaAc) }
            if (SatinAlma.MAGAZA) Oge(t("Uygulamayı değerlendir", "Rate the app"), null, Ikon.StarRate) { if (!Paketler.baslat(ctx, Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=${ctx.packageName}")))) web("https://play.google.com/store/apps/details?id=${ctx.packageName}") }
        } }
        if (!SatinAlma.MAGAZA) item { Bilgi(t("Bu sürümün internet izni yoktur. Telefonunuzun bilgileri cihazdan çıkmaz.", "This version has no internet permission. Your phone's details never leave the device."), Durum.IYI) }
        item { var ac by remember { mutableStateOf(false) }
            val reklam = if (!SatinAlma.MAGAZA) t("Yok", "None") else if (SatinAlma.premium) t("Reklamsız sürüm", "Ad-free version") else Reklam.durum.ifEmpty { t("Henüz başlamadı", "Not started") }
            Text(t("Sürüm", "Version") + " " + BuildConfig.VERSION_NAME + if (ac) "\n" + t("Reklam durumu", "Ad status") + ": " + reklam else "",
                Modifier.fillMaxWidth().clickable { ac = !ac }.padding(vertical = 14.dp), style = MaterialTheme.typography.bodySmall, color = Renk.soluk, textAlign = TextAlign.Center) }
    }
}

@Composable
fun PremiumEkrani() {
    val ctx = LocalContext.current; val m = SatinAlma.MAGAZA
    Sayfa(if (m) t("Reklamsız sürüm", "Ad-free version") else "TestTer Premium") {
        item { Kart(renk = if (m) Renk.mercanAcik else Renk.uyariAcik) { Column(Modifier.padding(22.dp)) {
            IkonKutu(Ikon.WorkspacePremium, 56); Spacer(Modifier.height(16.dp))
            Text(if (m) t("Bir kez ödeyin,\nömür boyu kullanın.", "Pay once,\nuse it for life.") else t("Her şey açık,\nreklam yok.", "Everything unlocked,\nno ads."), style = MaterialTheme.typography.displaySmall)
            Spacer(Modifier.height(8.dp))
            Text(if (!m) t("Hesap, ödeme ve internet bağlantısı gerekmez.", "No account, payment or internet connection needed.") else t("Abonelik yok, yenileme yok. Google hesabınıza bağlıdır; telefon değiştirince geri yüklenir.", "No subscription, no renewals. Linked to your Google account and restored on a new phone."), style = MaterialTheme.typography.bodyMedium)
        } } }
        item { Kart { listOf(Triple(Ikon.Block, t("Hiç reklam yok", "No ads at all"), t("Uygulamanın hiçbir ekranında reklam görünmez.", "No ads on any screen.")),
            Triple(Ikon.PictureAsPdf, t("PDF rapor", "PDF report"), t("Cihaz dökümü ve ikinci el raporu PDF olarak kaydedilir.", "Save the device and second-hand reports as PDF.")),
            if (!m) Triple(Ikon.PrivacyTip, t("İnternet izni yok", "No internet permission"), t("Telefonunuzun bilgileri cihazdan çıkmaz.", "Your phone's details never leave the device.")) else Triple(Ikon.AllInclusive, t("Gelecek sürümler dahil", "Future updates included"), t("Bütün güncellemelerde geçerli kalır.", "Stays valid with every update."))).forEach { (i, a, b) ->
            Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) { IkonKutu(i); Spacer(Modifier.width(14.dp)); Column { Text(a, style = MaterialTheme.typography.titleMedium); Text(b, style = MaterialTheme.typography.bodySmall, color = Renk.soluk) } }
        } } }
        if (!m) Unit
        else if (SatinAlma.premium) item { Bilgi(t("Satın alma etkin. İyi kullanımlar!", "Purchase active. Enjoy!"), Durum.IYI) }
        else {
            if (SatinAlma.beklemede) item { Bilgi(t("Ödemeniz onay bekliyor. Tamamlanınca reklamlar kendiliğinden kalkar.", "Your payment is pending. Ads disappear once it completes."), Durum.UYARI) }
            item { AnaDugme(SatinAlma.fiyat?.let { t("$it karşılığında satın al", "Buy for $it") } ?: t("Satın al", "Buy"), renk = Renk.mercan) {
                if (ctx.etkinlik()?.let(SatinAlma::satinAl) != true) ctx.bildir(t("Google Play'e ulaşılamadı. Bağlantınızı denetleyip yeniden deneyin.", "Google Play is unavailable. Check your connection and try again."))
            } }
            item { TextButton({ SatinAlma.yenile { v -> ctx.bildir(if (v == null) t("Google Play'e ulaşılamadı. Bağlantınızı denetleyip yeniden deneyin.", "Google Play is unavailable. Check your connection and try again.") else if (v) t("Satın alma geri yüklendi", "Purchase restored") else t("Bu hesapta satın alma bulunamadı", "No purchase found on this account")) } }, Modifier.fillMaxWidth()) { Text(t("Satın almayı geri yükle", "Restore purchase"), style = MaterialTheme.typography.labelLarge, color = Renk.ana) } }
        }
    }
}
