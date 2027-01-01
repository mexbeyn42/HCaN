package com.tkbilgin.uygulama;

import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONException;

/** Bilgin sayfasındaki bildirim düğmelerinin telefondaki karşılığı (sayfadaki yarısı: sunucu/kisisel/bildirim-kopru.js). Yalnız Bilgin açıkken yanıt verir. */
class Kopru {
    private final AnaEkran ekran;

    Kopru(AnaEkran e) { ekran = e; }

    @JavascriptInterface
    public String izin() { return !ekran.bilginde ? "denied" : Bildirim.izinli(ekran) ? "granted" : Bildirim.ayar(ekran).getBoolean("soruldu", false) ? "denied" : "default"; }

    @JavascriptInterface
    public void iste() { if (ekran.bilginde) ekran.runOnUiThread(ekran::izinIste); }

    @JavascriptInterface
    public String cihaz() { return ekran.bilginde ? Bildirim.ayar(ekran).getString("cihaz", "") : ""; }

    @JavascriptInterface
    public String abone() { return ekran.bilginde ? Bildirim.cihazAc(ekran) : ""; }

    @JavascriptInterface
    public void birak() { if (ekran.bilginde) Bildirim.ayar(ekran).edit().remove("cihaz").apply(); }

    @JavascriptInterface
    public void yokla() { if (ekran.bilginde) Bildirim.hemen(ekran, 4000); }

    @JavascriptInterface
    public void goster(String baslik, String metin) { if (ekran.bilginde) Bildirim.goster(ekran, "sayfa", "Bilgin", baslik, metin, "https://bilgin.tkbilgin.com/"); }

    @JavascriptInterface
    public void plan(String l) {
        if (!ekran.bilginde || l.length() > 100000) return;
        try { new JSONArray(l); } catch (JSONException e) { return; }
        Bildirim.ayar(ekran).edit().putString("plan", l).apply();
        Bildirim.planBak(ekran);
    }
}
