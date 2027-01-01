package com.tkbilgin.rontgen.para

import android.app.Activity
import android.os.SystemClock
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.LifecycleResumeEffect
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.ump.ConsentInformation
import com.google.android.ump.ConsentRequestParameters
import com.google.android.ump.UserMessagingPlatform
import com.tkbilgin.rontgen.BuildConfig
import com.tkbilgin.rontgen.arayuz.Renk
import com.tkbilgin.rontgen.t

/** AdMob. Önce rıza (GDPR/KVKK) alınır, ancak ondan sonra reklam istenir. Premium'da hiçbiri çalışmaz. */
object Reklam {
    private const val ARA_MS = 4 * 60_000L

    var hazir by mutableStateOf(false); private set
    var rizaGerekli by mutableStateOf(false); private set
    /** Reklamın neden gelip gelmediği; Ayarlar'da sürüm yazısına dokununca görünür. */
    var durum by mutableStateOf(""); internal set
    private var basladi = false
    private var gecis: InterstitialAd? = null
    private var son = SystemClock.elapsedRealtime()

    fun basla(a: Activity) {
        if (basladi || SatinAlma.premium) return
        basladi = true; durum = t("İzin bilgisi bekleniyor", "Waiting for consent info")
        val ci = UserMessagingPlatform.getConsentInformation(a)
        fun dene(hata: String? = null) {
            rizaGerekli = ci.privacyOptionsRequirementStatus == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED
            if (ci.canRequestAds() && !hazir) Thread {
                MobileAds.initialize(a.applicationContext)
                a.runOnUiThread { hazir = true; gecisYukle(a) }
            }.start()
            // İnternet yokken açılmış olabilir; uygulamaya dönünce yeniden denenir.
            if (!ci.canRequestAds()) { basladi = false; durum = t("İzin alınamadı", "No consent") + (hata?.let { ": $it" } ?: "") }
        }
        ci.requestConsentInfoUpdate(a, ConsentRequestParameters.Builder().build(),
            { UserMessagingPlatform.loadAndShowConsentFormIfRequired(a) { e -> dene(e?.run { "$errorCode $message" }) } }, { e -> dene("${e.errorCode} ${e.message}") })
    }

    fun rizaAc(a: Activity) = UserMessagingPlatform.showPrivacyOptionsForm(a) { }

    private fun gecisYukle(a: Activity) {
        if (BuildConfig.ADMOB_GECIS.isEmpty() || SatinAlma.premium || gecis != null) return
        InterstitialAd.load(a.applicationContext, BuildConfig.ADMOB_GECIS, AdRequest.Builder().build(), object : InterstitialAdLoadCallback() {
            override fun onAdLoaded(x: InterstitialAd) { gecis = x }
            override fun onAdFailedToLoad(e: LoadAdError) { gecis = null }
        })
    }

    /** Yalnızca doğal bir bitişte (test sonucu kaydedilince) çağrılır ve en fazla 4 dakikada bir gösterilir. */
    fun molada(a: Activity) {
        if (SatinAlma.premium || SystemClock.elapsedRealtime() - son < ARA_MS) return
        val g = gecis ?: return gecisYukle(a).let { }
        gecis = null; son = SystemClock.elapsedRealtime()
        g.fullScreenContentCallback = object : FullScreenContentCallback() {
            override fun onAdDismissedFullScreenContent() = gecisYukle(a)
            override fun onAdFailedToShowFullScreenContent(e: AdError) = gecisYukle(a)
        }
        g.show(a)
    }
}

private val bannerDinle = object : AdListener() {
    override fun onAdLoaded() { Reklam.durum = t("Reklam yüklendi", "Ad loaded") }
    override fun onAdFailedToLoad(e: LoadAdError) { Reklam.durum = t("Reklam gelmedi", "Ad failed") + ": ${e.code} ${e.message}" }
}

@Composable
fun BannerAlani(m: Modifier = Modifier) {
    if (!Reklam.hazir || SatinAlma.premium || !SatinAlma.bilinen) return
    val ctx = LocalContext.current
    val en = LocalConfiguration.current.screenWidthDp
    key(en) {
        val olcu = remember { AdSize.getLargeAnchoredAdaptiveBannerAdSize(ctx, en) }
        // Yükseklik baştan ayrılır: reklam gelince içerik zıplamaz. Üst boşluk yanlış dokunmayı önler.
        Box(m.fillMaxWidth().background(Renk.zemin).padding(vertical = 6.dp).height(olcu.height.dp), Alignment.Center) {
            var v by remember { mutableStateOf<AdView?>(null) }
            // Uygulama görünmüyorken reklam yenilenmez: veri ve pil harcamaz.
            LifecycleResumeEffect(v) { v?.resume(); onPauseOrDispose { v?.pause() } }
            AndroidView(factory = { AdView(it).apply { v = this; setAdSize(olcu); adUnitId = BuildConfig.ADMOB_BANNER; adListener = bannerDinle; Reklam.durum = t("Reklam isteniyor", "Requesting ad"); loadAd(AdRequest.Builder().build()) } }, onRelease = { it.destroy() })
        }
    }
}
