package com.tkbilgin.uygulama;

import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;

import java.util.Locale;

/**
 * Android'in web bileşeninde tarayıcı seslendirmesi yoktur. Bu köprü sayfaya telefonun kendi seslendirme motorunu açar
 * (sayfadaki karşılığı: sunucu/kisisel/ses-kopru.js). Yalnız metin okur; sayfaya telefonla ilgili başka bilgi vermez.
 */
class Ses {
    interface Haber { void olay(String js); }

    private final AnaEkran ekran;
    private final Haber haber;
    private TextToSpeech motor;
    private boolean hazir, bozuk;
    private Runnable bekleyen;

    Ses(AnaEkran e, Haber h) { ekran = e; haber = h; }

    /** Motor ilk istekte açılır; açılınca sayfaya hangi dillerin bulunduğu bildirilir. */
    @JavascriptInterface
    public void ac() { if (ekran.bilginde) ekran.runOnUiThread(this::kur); }

    @JavascriptInterface
    public void soyle(int no, String metin, String dil, float hiz) {
        if (ekran.bilginde) ekran.runOnUiThread(() -> {
            if (bozuk) { olay(no, "synthesis-failed"); return; }
            bekleyen = () -> oku(no, metin, dil, hiz);
            if (hazir) bekleyeni(); else kur();
        });
    }

    @JavascriptInterface
    public void sus() { ekran.runOnUiThread(() -> { bekleyen = null; if (hazir) motor.stop(); }); }

    private void kur() {
        if (motor != null) { if (hazir) diller(); return; }
        if (ekran.isDestroyed()) return;
        motor = new TextToSpeech(ekran.getApplicationContext(), s -> ekran.runOnUiThread(() -> {
            if (motor == null) return;
            if (s != TextToSpeech.SUCCESS) { bozuk = true; diller(); bekleyeni(); return; }
            motor.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String n) { olay(Integer.parseInt(n), "start"); }
                @Override public void onDone(String n) { olay(Integer.parseInt(n), "end"); }
                @Override public void onError(String n) { olay(Integer.parseInt(n), "synthesis-failed"); }
            });
            hazir = true;
            diller();
            bekleyeni();
        }));
    }

    private void bekleyeni() { Runnable b = bekleyen; bekleyen = null; if (b != null) b.run(); }

    private boolean var(String d) {
        try { return hazir && motor.isLanguageAvailable(Locale.forLanguageTag(d)) >= TextToSpeech.LANG_AVAILABLE; } catch (RuntimeException e) { return false; }
    }

    private void diller() { haber.olay("window.tekSesDil&&tekSesDil(" + var("tr-TR") + "," + var("en-US") + ")"); }

    private void oku(int no, String metin, String dil, float hiz) {
        if (!hazir || metin == null) { olay(no, "synthesis-failed"); return; }
        String d = "en-US".equals(dil) ? "en-US" : "tr-TR";
        if (!var(d)) { olay(no, "language-unavailable"); return; }
        motor.setLanguage(Locale.forLanguageTag(d));
        motor.setSpeechRate(Math.max(.5f, Math.min(2f, hiz)));
        if (motor.speak(metin.length() > 3000 ? metin.substring(0, 3000) : metin, TextToSpeech.QUEUE_FLUSH, new Bundle(), String.valueOf(no)) != TextToSpeech.SUCCESS) olay(no, "synthesis-failed");
    }

    private void olay(int no, String ne) { ekran.runOnUiThread(() -> haber.olay("window.tekSesOlay&&tekSesOlay(" + no + ",'" + ne + "')")); }

    void bitir() { bekleyen = null; if (motor != null) { motor.stop(); motor.shutdown(); motor = null; hazir = false; } }
}
