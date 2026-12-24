package com.tkbilgin.uygulama;

import android.app.Activity;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** Bilgin'i çocuklar kullanır: bu sürümde reklam kodu da reklam kitaplığı da yoktur. */
class Reklam {
    interface Yer { void bosluk(int alt); }

    Reklam(Activity e, FrameLayout kok, Yer yer) { }
    void sayfaBasladi(String adres) { }
    void sayfaBitti(WebView v, String adres) { }
    void ort(boolean ortulu) { }
    void dondu() { }
    void durdur() { }
    void surdur() { }
    void bitir() { }
}
