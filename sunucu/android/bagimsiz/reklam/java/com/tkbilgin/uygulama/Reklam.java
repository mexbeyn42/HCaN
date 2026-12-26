package com.tkbilgin.uygulama;

import android.webkit.CookieManager;
import android.webkit.WebView;

import com.google.android.gms.ads.MobileAds;

/**
 * Sitenin kendi AdSense reklamları uygulamada da görünür. Google bunun için web görünümünün reklam kitaplığına tanıtılmasını ister:
 * https://developers.google.com/admob/android/browser/webview/api-for-ads (AdMob hesabı ya da numarası gerekmez).
 */
class Reklam {
    static final boolean ACIK = true;

    static void tanit(WebView v) {
        CookieManager.getInstance().setAcceptThirdPartyCookies(v, true);
        v.getSettings().setMediaPlaybackRequiresUserGesture(false);
        MobileAds.registerWebView(v);
    }
}
