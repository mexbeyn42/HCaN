package com.tkbilgin.indirici;

import android.app.Activity;
import android.content.Context;
import android.widget.FrameLayout;

/** Premium sürüm: her şey açık; reklam, satın alma ve bunların kitaplıkları yok. */
class Surum {
    static final boolean MAGAZA = false;

    static boolean premium(Context c) { return true; }
    static boolean izinli(String adres) { return true; }
    static void kur(Activity a, FrameLayout reklam, Runnable degisti) { reklam.setVisibility(android.view.View.GONE); }
    static void devam(Activity a) { }
    static void dur(Activity a) { }
    static void birak(Activity a) { }
    static void premiumAc(Activity a) { }
    static void reklamTercihi(Activity a) { }
}
