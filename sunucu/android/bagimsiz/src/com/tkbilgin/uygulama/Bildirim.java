package com.tkbilgin.uygulama;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.webkit.CookieManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.SecureRandom;
import java.util.List;
import java.util.Map;

/**
 * Uygulama kapalıyken gelen bildirimler. Android yaklaşık 15 dakikada bir (telefon uyuyorsa daha seyrek) kısa bir soru sorar:
 * forumda okunmamış bildirim ve özel mesaj, Bilgin'de yeni mesaj, Blog uygulamasında yeni yazı var mı? Giriş yapılmamışsa sorulmaz.
 * İftar, kandil ve bayram haberlerinin yazısı ve saati telefonda durur (plan), sunucuya sorulmadan gösterilir.
 */
public class Bildirim extends JobService {
    private static final String FORUM = "https://www.tkbilgin.com/forum/", BILGIN = "https://bilgin.tkbilgin.com/";
    private static final int SUREKLI = 1, HEMEN = 2, EN_COK = 5;
    /** Uygulama ekrandayken site kendi içinde haber verir; telefona ayrıca düşmez. */
    static volatile boolean ekranda;

    static SharedPreferences ayar(Context c) { return c.getSharedPreferences("bildirim", MODE_PRIVATE); }

    static boolean izinli(Context c) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) return false;
        return Build.VERSION.SDK_INT < 24 || c.getSystemService(NotificationManager.class).areNotificationsEnabled();
    }

    static void kur(Context c) {
        JobScheduler s = c.getSystemService(JobScheduler.class);
        for (JobInfo j : s.getAllPendingJobs()) if (j.getId() == SUREKLI) return;
        s.schedule(is(c, SUREKLI).setPeriodic(15 * 60000L).setPersisted(true).build());
    }

    /** Uygulamadan çıkınca ve deneme bildirimi istenince beklemeden sorar. */
    static void hemen(Context c, long bekle) {
        if (izinli(c)) c.getSystemService(JobScheduler.class).schedule(is(c, HEMEN).setMinimumLatency(bekle).setOverrideDeadline(bekle + 60000).build());
    }

    private static JobInfo.Builder is(Context c, int no) {
        return new JobInfo.Builder(no, new ComponentName(c, Bildirim.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY);
    }

    @Override
    public boolean onStartJob(JobParameters p) {
        String cerez = null;
        try { if (forumSorulur()) cerez = CookieManager.getInstance().getCookie(FORUM); } catch (RuntimeException e) { /* web bileşeni o an güncelleniyor */ }
        final String k = cerez;
        new Thread(() -> {
            if (izinli(this)) {
                planBak(this);
                try { forum(k); } catch (Exception e) { /* bağlantı yoksa sonraki sefere */ }
                try { bilgin(); } catch (Exception e) { /* aynı */ }
                try { blog(); } catch (Exception e) { /* aynı */ }
            }
            jobFinished(p, false);
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters p) { return false; }

    private boolean blogMu() { return getPackageName().equals("com.tkbilgin.uygulama"); }

    /** Blog ve Forum uygulaması birlikte kuruluysa forum bildirimi yalnız Forum uygulamasından gelir. */
    private boolean forumSorulur() {
        if (!blogMu()) return true;
        try { getPackageManager().getPackageInfo("com.tkbilgin.forumuygulama", 0); return false; } catch (PackageManager.NameNotFoundException e) { return true; }
    }

    private void forum(String cerez) throws Exception {
        if (ekranda || cerez == null || !cerez.contains("xf_user=") && !cerez.contains("xf_session=")) return;
        SharedPreferences a = ayar(this);
        int oz = cerez.replaceAll(".*?(xf_user=[^;]*|$).*", "$1").hashCode();
        if (a.getInt("misafir", 0) == oz && a.contains("misafir")) return; // bu çerezle üye olunmadığı öğrenilmişti
        JSONObject j = al(FORUM + "tb-bildirim/?s=" + a.getLong("forum", 0), cerez, FORUM);
        if (j == null || !j.has("uye")) return;
        if (j.getInt("uye") == 0) { a.edit().putInt("misafir", oz).apply(); return; }
        boolean ilk = a.getInt("uye", 0) != j.getInt("uye"); // hesap yeni açıldıysa eskiler topluca düşmesin
        a.edit().remove("misafir").putInt("uye", j.getInt("uye")).putLong("forum", j.getLong("zaman")).apply();
        JSONArray l = j.getJSONArray("liste");
        for (int i = Math.min(l.length(), EN_COK) - 1; i >= 0 && !ilk; i--) {
            JSONObject x = l.getJSONObject(i);
            goster(this, x.getString("k"), "Forum", x.getString("b"), x.getString("m"), x.getString("a"));
        }
    }

    private void bilgin() throws Exception {
        String k = ayar(this).getString("cihaz", "");
        if (ekranda || k.isEmpty()) return;
        JSONObject j = al(BILGIN + "api/index.php?is=cihaz&k=" + k, null, null);
        if (j != null && j.optInt("n") > 0) goster(this, "bilgin", "Bilgin", "Bilgin", "Yeni bildirimin var.", BILGIN + "#bildirim");
    }

    private void blog() throws Exception {
        SharedPreferences a = ayar(this);
        long s = System.currentTimeMillis();
        if (!blogMu() || Math.abs(s - a.getLong("blogZaman", 0)) < 6 * 3600000L) return;
        String m = oku("https://www.tkbilgin.com/wp-json/wp/v2/posts?per_page=1&_fields=id,title,link", null, null);
        if (m == null) return;
        JSONObject x = new JSONArray(m).getJSONObject(0);
        int eski = a.getInt("blog", 0), no = x.getInt("id");
        a.edit().putLong("blogZaman", s).putInt("blog", Math.max(eski, no)).apply();
        if (eski > 0 && no > eski) goster(this, "blog", "Yeni yazılar", "Yeni yazı", android.text.Html.fromHtml(x.getJSONObject("title").getString("rendered")).toString(), x.getString("link"));
    }

    private JSONObject al(String adres, String cerez, String cerezYeri) throws Exception { String m = oku(adres, cerez, cerezYeri); return m == null ? null : new JSONObject(m); }

    private String oku(String adres, String cerez, String cerezYeri) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(adres).openConnection();
        try {
            c.setConnectTimeout(15000);
            c.setReadTimeout(20000);
            c.setInstanceFollowRedirects(false); // çerez başka adrese gitmesin
            c.setUseCaches(false);
            c.setRequestProperty("User-Agent", ayar(this).getString("ajan", "TekBilgin/1.0"));
            c.setRequestProperty("Accept", "application/json");
            c.setRequestProperty("X-Requested-With", "XMLHttpRequest");
            if (cerez != null) c.setRequestProperty("Cookie", cerez);
            if (c.getResponseCode() != 200) return null;
            if (cerezYeri != null) for (Map.Entry<String, List<String>> b : c.getHeaderFields().entrySet())
                if ("Set-Cookie".equalsIgnoreCase(b.getKey())) for (String x : b.getValue()) CookieManager.getInstance().setCookie(cerezYeri, x); // oturum yenilendiyse
            InputStream g = c.getInputStream();
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] t = new byte[8192];
            for (int n; (n = g.read(t)) > 0 && o.size() < 200000; ) o.write(t, 0, n);
            return o.toString("UTF-8");
        } finally { c.disconnect(); }
    }

    static void goster(Context c, String etiket, String kanal, String baslik, String metin, String adres) {
        if (!izinli(c)) return;
        NotificationManager y = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            y.createNotificationChannel(new NotificationChannel(kanal, kanal, NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, kanal);
        } else b = new Notification.Builder(c).setDefaults(Notification.DEFAULT_ALL);
        Intent i = new Intent(c, AnaEkran.class).setData(Uri.parse(adres)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        b.setSmallIcon(R.drawable.bildirim).setColor(0xff2d9cdb).setContentTitle(baslik).setContentText(metin).setStyle(new Notification.BigTextStyle().bigText(metin))
            .setAutoCancel(true).setShowWhen(true).setVisibility(Notification.VISIBILITY_PRIVATE) // kilitli ekranda yazısı gizlenebilir
            .setContentIntent(PendingIntent.getActivity(c, etiket.hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        y.notify(etiket, 1, b.build());
    }

    // ---- Bilgin'in sayfadan verdiği kimlik ve plan
    static String cihazAc(Context c) {
        byte[] r = new byte[32];
        new SecureRandom().nextBytes(r);
        StringBuilder s = new StringBuilder();
        for (byte x : r) s.append(String.format("%02x", x));
        ayar(c).edit().putString("cihaz", s.toString()).apply();
        return s.toString();
    }

    /** Vakti gelen haberi gösterir, sonrakine saat kurar. Saat çalmazsa 15 dakikalık soru sırasında yakalanır. */
    static synchronized void planBak(Context c) {
        try {
            JSONArray l = new JSONArray(ayar(c).getString("plan", "[]")), kal = new JSONArray();
            long s = System.currentTimeMillis() / 1000, sonraki = 0;
            for (int i = 0; i < l.length(); i++) {
                JSONObject x = l.getJSONObject(i);
                long t = x.getLong("t");
                if (t > s + 20) { kal.put(x); if (sonraki == 0 || t < sonraki) sonraki = t; }
                else if (t > s - 1200 && !ekranda) goster(c, "plan-" + t, "Günler ve vakitler", x.getString("b"), x.getString("m"), BILGIN);
            }
            if (kal.length() != l.length()) ayar(c).edit().putString("plan", kal.toString()).apply();
            if (sonraki > 0) c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, sonraki * 1000,
                PendingIntent.getBroadcast(c, 0, new Intent(c, Saat.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        } catch (org.json.JSONException e) { ayar(c).edit().remove("plan").apply(); }
    }

    public static class Saat extends BroadcastReceiver {
        @Override
        public void onReceive(Context c, Intent i) { planBak(c); }
    }
}
