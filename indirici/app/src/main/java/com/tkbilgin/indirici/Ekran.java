package com.tkbilgin.indirici;

import android.app.Activity;
import android.app.UiModeManager;
import android.content.Context;
import android.content.res.Configuration;
import android.os.Build;

/** Seçilen görünümü (telefonla aynı, açık, koyu) uygulayan ortak ekran. */
class Ekran extends Activity {
    static final int SISTEM = 0, ACIK = 1, KOYU = 2;

    static int gorunum(Context c) { return Uygulama.ayar(c).getInt("gorunum", SISTEM); }

    @Override protected void attachBaseContext(Context c) {
        super.attachBaseContext(c);
        int g = gorunum(c);
        if (Build.VERSION.SDK_INT >= 31 || g == SISTEM) return; // yeni Android seçimi kendi saklar
        Configuration k = new Configuration();
        k.fontScale = 0; // yazı boyu telefonun ayarında kalsın
        k.uiMode = g == KOYU ? Configuration.UI_MODE_NIGHT_YES : Configuration.UI_MODE_NIGHT_NO;
        applyOverrideConfiguration(k);
    }

    void gorunumSec(int g) {
        Uygulama.ayar(this).edit().putInt("gorunum", g).apply();
        if (Build.VERSION.SDK_INT >= 31) getSystemService(UiModeManager.class).setApplicationNightMode(
                g == KOYU ? UiModeManager.MODE_NIGHT_YES : g == ACIK ? UiModeManager.MODE_NIGHT_NO : UiModeManager.MODE_NIGHT_AUTO);
        else recreate();
    }
}
