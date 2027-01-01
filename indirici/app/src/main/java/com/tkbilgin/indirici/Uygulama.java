package com.tkbilgin.indirici;

import android.app.Application;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.SharedPreferences;
import android.os.Build;
import android.util.Log;
import com.yausername.ffmpeg.FFmpeg;
import com.yausername.youtubedl_android.YoutubeDL;
import java.io.File;

/** Ayarlar, bildirim kanalları ve indirme motorunun hazırlanması. */
public class Uygulama extends Application {
    static final String KANAL_ILERLEME = "ilerleme", KANAL_SONUC = "sonuc";
    private static final long HAFTA = 7L * 24 * 60 * 60 * 1000;
    private static boolean hazir;

    @Override public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager b = getSystemService(NotificationManager.class);
            b.createNotificationChannel(new NotificationChannel(KANAL_ILERLEME, "İndirme ilerlemesi", NotificationManager.IMPORTANCE_LOW));
            b.createNotificationChannel(new NotificationChannel(KANAL_SONUC, "Biten indirmeler", NotificationManager.IMPORTANCE_DEFAULT));
        }
    }

    static SharedPreferences ayar(android.content.Context c) { return c.getSharedPreferences("ayar", MODE_PRIVATE); }

    /** Mobil veri gibi kotalı bir ağda mıyız? */
    static boolean sayacli(android.content.Context c) { return c.getSystemService(android.net.ConnectivityManager.class).isActiveNetworkMetered(); }

    /** İlk kullanımda motoru açar (birkaç saniye sürer). Arka plan iş parçacığında çağrılır. */
    static synchronized void motoruHazirla(android.content.Context c) throws Exception {
        if (hazir) return;
        c = c.getApplicationContext();
        SharedPreferences a = ayar(c);
        int surum = c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode;
        if (a.getInt("motorPaketi", 0) != surum) {
            // Uygulama yenilendi: içindeki yeni motor eskisinin yerine geçsin.
            sil(new File(c.getNoBackupFilesDir(), YoutubeDL.baseName + "/" + YoutubeDL.ytdlpDirName));
            c.getSharedPreferences(YoutubeDL.baseName, MODE_PRIVATE).edit().remove("dlpVersion").remove("dlpVersionName").commit();
        }
        YoutubeDL.INSTANCE.init(c);
        FFmpeg.INSTANCE.init(c);
        a.edit().putInt("motorPaketi", surum).apply();
        hazir = true;
    }

    /** Siteler sık değişir; motor haftada en çok bir kez ve yalnız ücretsiz ağda (ya da zorlanınca) yenilenir. Yenilendiyse true döner. */
    static synchronized boolean motoruYenile(android.content.Context c, boolean zorla) throws Exception {
        SharedPreferences a = ayar(c);
        if (!zorla && (System.currentTimeMillis() - a.getLong("motorDenetim", 0) < HAFTA || sayacli(c))) return false;
        motoruHazirla(c);
        YoutubeDL.UpdateStatus s = YoutubeDL.INSTANCE.updateYoutubeDL(c, YoutubeDL.UpdateChannel._STABLE);
        a.edit().putLong("motorDenetim", System.currentTimeMillis()).apply();
        Log.i("Indirici", "motor: " + s);
        return s == YoutubeDL.UpdateStatus.DONE;
    }

    static void sil(File f) {
        File[] ic = f.listFiles();
        if (ic != null) for (File x : ic) sil(x);
        f.delete();
    }
}
