package com.tkbilgin.uygulama;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.view.Gravity;
import android.view.View;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/**
 * Sayfanın altındaki tek AdMob bandı. Bant sayfanın üstünü örtmez; sayfa bandın üstünde biter.
 * Yalnız sitenin kendisinin de reklam koyduğu blog ve forum sayfalarında görünür: reklamı kapalı üye grupları burada da reklam görmez.
 * Çocukların kullandığı bilgin.tkbilgin.com açıkken bant kapanır ve yeni reklam istenmez.
 */
class Reklam {
    interface Yer { void bosluk(int alt); }

    private final Activity ekran;
    private final LinearLayout kutu;
    private final Yer yer;
    private final ConsentInformation izin;
    private final TextView gizlilik;
    private AdView bant;
    private boolean sorgulandi, hazir, dolu, uygun, ortulu, bitti;
    private int en;

    Reklam(Activity e, FrameLayout kok, Yer y) {
        ekran = e;
        yer = y;
        izin = UserMessagingPlatform.getConsentInformation(e);
        kutu = new LinearLayout(e);
        kutu.setOrientation(LinearLayout.VERTICAL);
        kutu.setGravity(Gravity.CENTER_HORIZONTAL);
        kutu.setBackgroundColor(Color.rgb(0x21, 0x21, 0x21));
        kutu.setVisibility(View.GONE);
        gizlilik = new TextView(e);
        gizlilik.setText("Reklam gizliliği");
        gizlilik.setTextColor(Color.rgb(0xbb, 0xbb, 0xbb));
        gizlilik.setTextSize(11);
        gizlilik.setPadding(px(16), px(4), px(16), px(4));
        gizlilik.setVisibility(View.GONE);
        gizlilik.setOnClickListener(v -> UserMessagingPlatform.showPrivacyOptionsForm(ekran, h -> { }));
        kutu.addView(gizlilik);
        kok.addView(kutu, new FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM));
        kutu.addOnLayoutChangeListener((v, a, b, c, d, a0, b0, c0, d0) -> { if (d - b != d0 - b0) kutu.post(this::yerlestir); });
    }

    private int px(int dp) { return Math.round(dp * ekran.getResources().getDisplayMetrics().density); }

    private static boolean bilgin(String adres) {
        String h = adres == null ? null : Uri.parse(adres).getHost();
        return h == null || !(h.equals("tkbilgin.com") || h.equals("www.tkbilgin.com"));
    }

    void sayfaBasladi(String adres) { if (bilgin(adres)) uygunMu(false); }

    void sayfaBitti(WebView v, String adres) {
        if (bilgin(adres)) { uygunMu(false); return; }
        v.evaluateJavascript("!!document.querySelector('.tb-rk')&&!document.documentElement.classList.contains('tb-rksiz')", s -> {
            if (!bitti && !bilgin(v.getUrl())) uygunMu("true".equals(s));
        });
    }

    private void uygunMu(boolean u) {
        uygun = u;
        if (u) { if (hazir) { if (bant == null) yukle(); } else sor(); }
        goster();
    }

    /** Tam ekran video ya da klavye açıkken bant saklanır. */
    void ort(boolean o) { if (ortulu != o) { ortulu = o; goster(); } }

    private void goster() {
        boolean g = uygun && dolu && !ortulu;
        if (bant != null) { if (g) bant.resume(); else bant.pause(); }
        kutu.setVisibility(g ? View.VISIBLE : View.GONE);
        yerlestir();
    }

    private void yerlestir() { if (!bitti) yer.bosluk(kutu.getVisibility() == View.VISIBLE ? kutu.getHeight() : 0); }

    /** Avrupa'da reklamdan önce izin sorulur; Türkiye'de form çıkmaz. */
    private void sor() {
        if (sorgulandi) return;
        sorgulandi = true;
        izin.requestConsentInfoUpdate(ekran, new ConsentRequestParameters.Builder().build(),
            () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(ekran, h -> baslat()),
            h -> baslat());
    }

    private void baslat() {
        if (bitti || hazir) return;
        if (!izin.canRequestAds()) { sorgulandi = false; return; }
        gizlilik.setVisibility(izin.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED ? View.VISIBLE : View.GONE);
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder().setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_PG).build());
        new Thread(() -> MobileAds.initialize(ekran.getApplicationContext(), d -> ekran.runOnUiThread(() -> {
            if (bitti) return;
            hazir = true;
            if (uygun) yukle();
        }))).start();
    }

    private void yukle() {
        if (bant != null) { kutu.removeView(bant); bant.destroy(); }
        dolu = false;
        en = Math.round(((View) kutu.getParent()).getWidth() / ekran.getResources().getDisplayMetrics().density);
        if (en <= 0) en = ekran.getResources().getConfiguration().screenWidthDp;
        final AdView b = new AdView(ekran);
        bant = b;
        b.setAdUnitId(ekran.getString(R.string.admob_bant));
        b.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(ekran, en));
        b.setAdListener(new AdListener() {
            @Override
            public void onAdLoaded() { if (b == bant) { dolu = true; goster(); } }
            @Override
            public void onAdFailedToLoad(LoadAdError h) { android.util.Log.i("Reklam", "gelmedi: " + h.getCode() + " " + h.getMessage()); }
        });
        kutu.addView(b, 0, new LinearLayout.LayoutParams(-2, -2));
        b.loadAd(new AdRequest.Builder().build());
    }

    /** Telefon dönünce bant yeni genişliğe göre yeniden istenir. */
    void dondu() {
        if (bant == null) return;
        kutu.post(() -> {
            if (bitti || Math.round(((View) kutu.getParent()).getWidth() / ekran.getResources().getDisplayMetrics().density) == en) return;
            if (uygun) yukle();
            else { kutu.removeView(bant); bant.destroy(); bant = null; dolu = false; }
            goster();
        });
    }

    void durdur() { if (bant != null) bant.pause(); }
    void surdur() { if (bant != null && uygun && !ortulu) bant.resume(); }
    void bitir() { bitti = true; if (bant != null) bant.destroy(); }
}
