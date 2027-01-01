package com.tkbilgin.indirici;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.FrameLayout;
import android.widget.Toast;
import com.google.android.ump.UserMessagingPlatform;
import java.util.Locale;

/** Mağaza sürümü: reklamlı; Premium uygulama içinden bir kez satın alınır. */
class Surum {
    static final boolean MAGAZA = true;

    static boolean premium(Context c) { return Satis.premium(c); }

    /** YouTube'un koşulları indirmeye izin vermez; mağaza sürümünde bu yüzden kapalıdır. */
    static boolean izinli(String adres) {
        String h = Uri.parse(adres).getHost();
        h = h == null ? "" : h.toLowerCase(Locale.ROOT);
        for (String s : new String[]{"youtube.com", "youtu.be", "youtube-nocookie.com", "youtubekids.com", "googlevideo.com"})
            if (h.equals(s) || h.endsWith("." + s)) return false;
        return true;
    }

    static void kur(Activity a, FrameLayout reklam, Runnable degisti) {
        Satis s = Satis.al(a);
        s.dinle(a, () -> { Reklam.kur(a, reklam); degisti.run(); });
        Reklam.kur(a, reklam);
    }

    private static long sonSorgu;

    static void devam(Activity a) {
        Reklam.devam(a);
        long an = android.os.SystemClock.elapsedRealtime();
        if (sonSorgu != 0 && an - sonSorgu < 10 * 60 * 1000) return;
        sonSorgu = an;
        Satis.al(a).sorgula();
    }
    static void dur(Activity a) { Reklam.dur(a); }
    static void birak(Activity a) { Satis.al(a).birak(a); Reklam.birak(a); }
    static void premiumAc(Activity a) { a.startActivity(new Intent(a, PremiumEkran.class)); }

    static void reklamTercihi(Activity a) {
        UserMessagingPlatform.showPrivacyOptionsForm(a, h -> {
            if (h != null) Toast.makeText(a, "Bulunduğun yerde değiştirilecek reklam tercihi yok.", Toast.LENGTH_LONG).show();
        });
    }
}
