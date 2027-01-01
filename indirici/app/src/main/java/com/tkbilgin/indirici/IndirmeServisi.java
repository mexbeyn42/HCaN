package com.tkbilgin.indirici;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.util.Log;
import com.yausername.youtubedl_android.YoutubeDL;
import com.yausername.youtubedl_android.YoutubeDLRequest;
import java.io.File;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import kotlin.Unit;

/** İndirmeleri sırayla, uygulama kapalıyken de yapar. */
public class IndirmeServisi extends Service {
    private static final int ON_PLAN = 1;
    private static final String IPTAL = "iptal";
    private static final Pattern HEDEF = Pattern.compile("Destination: .*/([^/]+?)(?:\\.f[\\w-]+)?\\.\\w+$");
    private static class Iptal extends java.io.IOException { }

    private final ExecutorService kuyruk = Executors.newSingleThreadExecutor();
    private NotificationManager bildirimler;
    private PowerManager.WakeLock uyanik;
    private long sonBildirim;
    private static final String WIFI = "Yalnızca Wi-Fi ile indirme açık. Wi-Fi'ye bağlanınca yeniden dene.";
    private int bekleyen, sonBaslangic; // yalnız ana iş parçacığında

    static void baslat(Context c, String adres, String tur) {
        Is i = new Is(adres, tur);
        Is.HEPSI.add(0, i);
        Runnable h = Is.haber;
        if (h != null) h.run();
        Intent n = new Intent(c, IndirmeServisi.class).putExtra("no", i.no);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(n); else c.startService(n);
    }

    static void iptal(Context c, Is i) {
        boolean suruyor = i.durum == Is.SURUYOR;
        i.durum = Is.IPTAL;
        i.bilgi = "İptal edildi";
        durdur(i, suruyor);
    }

    private static void durdur(Is i, boolean suruyor) {
        Process p = i.islem;
        if (p != null) p.destroy();
        if (suruyor) new Thread(() -> YoutubeDL.INSTANCE.destroyProcessById("is" + i.no)).start();
    }

    @Override public void onCreate() {
        super.onCreate();
        bildirimler = getSystemService(NotificationManager.class);
        uyanik = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "indirici:indirme");
        kuyruk.execute(() -> Uygulama.sil(new File(getCacheDir(), "is"))); // yarım kalmış eski dosyalar
    }

    @Override public int onStartCommand(Intent n, int bayrak, int baslangic) {
        sonBaslangic = baslangic;
        Is i = n == null ? null : Is.bul(n.getIntExtra("no", 0));
        if (n != null && IPTAL.equals(n.getAction())) {
            if (i != null && i.canli()) iptal(this, i);
            if (bekleyen == 0) stopSelf(baslangic);
            return START_NOT_STICKY;
        }
        Notification b = ilerleme(i);
        if (Build.VERSION.SDK_INT >= 29) startForeground(ON_PLAN, b, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        else startForeground(ON_PLAN, b);
        if (i == null) { if (bekleyen == 0) stopSelf(baslangic); return START_NOT_STICKY; }
        bekleyen++;
        kuyruk.execute(() -> {
            uyanik.acquire(6L * 60 * 60 * 1000);
            try { if (i.durum == Is.SIRADA) yap(i); } finally { uyanik.release(); }
            anaIplikte(() -> { if (--bekleyen == 0) bitir(); });
        });
        return START_NOT_STICKY;
    }

    private void anaIplikte(Runnable r) { new android.os.Handler(android.os.Looper.getMainLooper()).post(r); }

    private void bitir() {
        stopForeground(true);
        stopSelf(sonBaslangic);
    }

    /** Android 15+: sistem uzun süren ön plan hizmetini durdurmak isterse. */
    @Override public void onTimeout(int baslangic, int tur) {
        for (Is i : Is.HEPSI) if (i.canli()) { iptal(this, i); i.durum = Is.HATA; i.bilgi = "Android süre sınırı doldu, yeniden dene."; }
        stopSelf();
    }

    @Override public void onDestroy() { kuyruk.shutdown(); super.onDestroy(); }
    @Override public IBinder onBind(Intent n) { return null; }

    private void yap(Is i) {
        i.durum = Is.SURUYOR;
        File klasor = new File(getCacheDir(), "is/" + i.no);
        klasor.mkdirs();
        boolean motorluydu = true;
        try {
            if (agYasak()) throw new java.io.IOException(WIFI);
            List<File> dosyalar;
            if (i.tur.equals(Bicim.DOSYA)) {
                motorluydu = false;
                durum(i, -1, "Bağlanıyor");
                dosyalar = Arrays.asList(DosyaIndir.indir(i.adres, klasor, (y, b) -> {
                    if (i.durum != Is.SURUYOR) throw new Iptal();
                    durum(i, y, b);
                }));
            } else dosyalar = motorla(i, klasor);
            if (i.durum != Is.SURUYOR) return;
            durum(i, -1, "Telefona kaydediliyor");
            for (File f : dosyalar) {
                i.mime = Bicim.mime(f.getName());
                Uri u = Kayit.tasi(this, f, i.mime);
                if (u != null) i.dosya = u;
            }
            String ad = dosyalar.get(0).getName();
            i.ad = dosyalar.size() > 1 ? ad + " ve " + (dosyalar.size() - 1) + " dosya daha" : ad;
            i.yuzde = 100;
            i.bilgi = yer(i.mime);
            i.durum = Is.BITTI;
            sonuc(i, i.ad, "İndi: " + i.bilgi);
        } catch (Throwable e) {
            if (i.durum != Is.SURUYOR) return;
            Log.w("Indirici", "indirme", e);
            i.bilgi = hata(e);
            i.durum = Is.HATA;
            sonuc(i, "İndirilemedi", i.bilgi);
        } finally { Uygulama.sil(klasor); }
        if (!Surum.MAGAZA && motorluydu && bostaMi()) try { Uygulama.motoruYenile(this, false); } catch (Exception e) { Log.w("Indirici", "motor yenilenemedi", e); }
    }

    private boolean agYasak() { return Uygulama.ayar(this).getBoolean("wifi", false) && Uygulama.sayacli(this); }

    private static boolean bostaMi() {
        for (Is i : Is.HEPSI) if (i.canli()) return false;
        return true;
    }

    private List<File> motorla(Is i, File klasor) throws Exception {
        durum(i, -1, "Hazırlanıyor");
        Uygulama.motoruHazirla(this);
        try { return donustur(i, calistir(i, klasor)); }
        catch (Exception e) {
            if (i.durum != Is.SURUYOR) throw e;
            List<File> f = bitenler(klasor);
            if (!f.isEmpty()) return donustur(i, f); // listede bazı öğeler açılmadı; inenleri kaydet
            if (Surum.MAGAZA) throw e; // mağaza kuralı: kod yalnız uygulama güncellemesiyle yenilenir
            // Site değişmiş olabilir: motoru yenileyip bir kez daha dene. Veri harcamamak için altı saatte en çok bir kez.
            if (System.currentTimeMillis() - Uygulama.ayar(this).getLong("motorDenetim", 0) < 6L * 60 * 60 * 1000) throw e;
            durum(i, -1, "Motor yenileniyor");
            boolean yeni;
            try { yeni = Uygulama.motoruYenile(this, true); } catch (Exception x) { throw e; }
            if (!yeni || i.durum != Is.SURUYOR) throw e;
            return donustur(i, calistir(i, klasor));
        }
    }

    private List<File> calistir(Is i, File klasor) throws Exception {
        durum(i, -1, "Bağlantı çözülüyor");
        YoutubeDL.INSTANCE.execute(istek(this, i.adres, i.tur, klasor), "is" + i.no, false, (yuzde, kalan, satir) -> {
            Matcher m = HEDEF.matcher(satir.trim());
            if (m.find()) i.ad = m.group(1);
            if (satir.startsWith("[ExtractAudio]")) durum(i, -1, "Ses dönüştürülüyor");
            else if (satir.startsWith("[Merger]")) durum(i, -1, "Görüntü ve ses birleştiriliyor");
            else if (satir.startsWith("[download]") && satir.contains("%"))
                durum(i, Math.round(yuzde), kalan > 0 ? "İniyor, " + sure(kalan) + " kaldı" : "İniyor");
            return Unit.INSTANCE;
        });
        List<File> f = bitenler(klasor);
        if (f.isEmpty()) throw new java.io.IOException("Dosya oluşmadı.");
        return f;
    }

    static YoutubeDLRequest istek(Context c, String adres, String tur, File klasor) {
        YoutubeDLRequest r = new YoutubeDLRequest(adres);
        r.addOption("--no-playlist").addOption("--playlist-end", Surum.premium(c) ? 50 : 3).addOption("--no-mtime").addOption("--newline");
        r.addOption("--windows-filenames").addOption("--retries", 5).addOption("--socket-timeout", 20).addOption("--progress-delta", 1).addOption("--embed-metadata");
        r.addOption("-o", klasor.getPath() + "/%(playlist_index&{} - |)s%(title).120B.%(ext)s");
        if (Surum.MAGAZA) r.addOption("--use-extractors", "default,-youtube.*"); // başka sayfaya gömülü YouTube da kapalı
        Bicim b = Bicim.bul(tur);
        int k = Bicim.kalite(tur);
        if (!b.video) {
            r.addOption("-f", b.kod.equals("m4a") || b.kod.equals("aac") ? "ba[ext=m4a]/ba/b" : "ba/b");
            r.addOption("-x").addOption("--audio-format", b.hazir == null ? "best" : b.hazir).addOption("--audio-quality", sesKalitesi(b, k));
            if (b.kapakli()) r.addOption("--embed-thumbnail").addOption("--convert-thumbnails", "jpg");
        } else if (b.sinirli()) {
            r.addOption("-f", "bv*[vcodec^=avc]+ba[ext=m4a]/b[vcodec^=avc]/bv*+ba/b").addOption("--merge-output-format", "mp4/mkv");
            r.addOption("-S", "res:" + (k == 0 || k > 1080 ? 1080 : k) + ",acodec:m4a");
        } else if (b.kod.equals("webm")) {
            r.addOption("-f", "bv*[ext=webm]+ba[ext=webm]/b[ext=webm]/bv*+ba/b").addOption("--merge-output-format", "webm/mkv");
            r.addOption("-S", k == 0 ? "res,fps" : "res:" + k + ",fps");
        } else {
            r.addOption("-f", "bv*+ba/b").addOption("--merge-output-format", b.kod);
            String boy = k == 0 ? "res" : "res:" + k;
            if (b.kod.equals("mkv")) r.addOption("-S", boy + ",fps");
            else r.addOption("-S", boy + (k > 0 && k <= 1080 ? ",vcodec:h264" : ",fps") + ",acodec:m4a");
        }
        return r;
    }

    /** OPUS ve OGG tek kanallı kayıtta yüksek bit hızını reddeder; onlara uygun değer verilir. */
    private static String sesKalitesi(Bicim b, int k) {
        if (b.kod.equals("opus")) return "160K";
        if (b.kod.equals("ogg")) return k >= 320 ? "1" : k >= 256 ? "2" : k >= 192 ? "4" : "6"; // değişken bit hızı, 0 en iyi
        return (k > 0 ? k : 256) + "K";
    }

    /** İnen dosyanın türü istenenden farklıysa çevirir. */
    private List<File> donustur(Is i, List<File> inen) throws Exception {
        Bicim b = Bicim.bul(i.tur);
        List<File> l = new ArrayList<>();
        for (File f : inen) {
            String a = f.getName();
            if (a.endsWith("." + b.uzanti)) { l.add(f); continue; }
            durum(i, -1, b.ad + " türüne dönüştürülüyor");
            File h = new File(f.getParentFile(), (a.contains(".") ? a.substring(0, a.lastIndexOf('.')) : a) + "." + b.uzanti);
            String son = "";
            boolean oldu = false;
            for (String d : b.donusum.length > 0 ? b.donusum : new String[]{"-c copy"}) {
                if (i.durum != Is.SURUYOR) throw new Iptal();
                son = ffmpeg(i, f, h, b.video, d.replace("{k}", String.valueOf(Bicim.kalite(i.tur))));
                if (son == null && h.length() > 0) { oldu = true; break; }
                h.delete();
            }
            if (!oldu) { Log.w("Indirici", "ffmpeg: " + son); throw new java.io.IOException(b.ad + " türüne dönüştürülemedi. Başka bir tür dene."); }
            f.delete();
            l.add(h);
        }
        return l;
    }

    /** Başarılıysa null, değilse ffmpeg'in son satırlarını döner. */
    private String ffmpeg(Is i, File giris, File cikis, boolean video, String secenek) throws Exception {
        List<String> k = new ArrayList<>(Arrays.asList(getApplicationInfo().nativeLibraryDir + "/libffmpeg.so",
                "-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-i", giris.getPath(), "-map", "0:a:0?"));
        if (video) k.addAll(Arrays.asList("-map", "0:V:0"));
        k.addAll(Arrays.asList("-map_metadata", "0"));
        k.addAll(Arrays.asList(secenek.split(" ")));
        k.add(cikis.getPath());
        ProcessBuilder p = new ProcessBuilder(k).redirectErrorStream(true);
        String kok = new File(getNoBackupFilesDir(), YoutubeDL.baseName + "/packages").getPath();
        p.environment().put("LD_LIBRARY_PATH", kok + "/ffmpeg/usr/lib:" + kok + "/python/usr/lib");
        p.environment().put("TMPDIR", getCacheDir().getPath());
        Process s = p.start();
        i.islem = s;
        try {
            if (i.durum != Is.SURUYOR) s.destroy(); // başlatılırken iptal edildiyse
            java.io.BufferedReader o = new java.io.BufferedReader(new java.io.InputStreamReader(s.getInputStream()));
            StringBuilder y = new StringBuilder();
            for (String a; (a = o.readLine()) != null; ) if (y.length() < 2000) y.append(a).append('\n');
            return s.waitFor() == 0 ? null : "kod " + s.exitValue() + " " + y;
        } finally { i.islem = null; }
    }

    private static List<File> bitenler(File klasor) {
        List<File> l = new ArrayList<>();
        File[] hepsi = klasor.listFiles();
        if (hepsi == null) return l;
        Arrays.sort(hepsi);
        for (File f : hepsi) {
            String a = f.getName(), m = Bicim.mime(a);
            if (a.matches(".*\\.(part|ytdl|temp)(\\..*)?$|.*\\.(temp|f[\\w-]+)\\.\\w+$|.*\\.part-Frag.*")) continue;
            if (m.startsWith("video/") || m.startsWith("audio/")) l.add(f);
        }
        return l;
    }

    private static String sure(long s) { return s >= 60 ? s / 60 + " dk " + s % 60 + " sn" : s + " sn"; }

    private static String yer(String mime) {
        String k = mime.startsWith("audio/") ? "Müzik" : mime.startsWith("video/") ? "Filmler" : mime.startsWith("image/") ? "Resimler" : "İndirilenler";
        return k + " › Indirici klasöründe";
    }

    private static String hata(Throwable e) {
        String m = String.valueOf(e.getMessage()), k = m.toLowerCase(java.util.Locale.ROOT);
        if (e instanceof java.net.UnknownHostException || k.contains("name resolution") || k.contains("no address associated") || k.contains("network is unreachable")) return "İnternet bağlantısı yok.";
        if (k.contains("unsupported url")) return "Bu sayfada video bulunamadı. \"Resim veya dosya\" seçeneğini dene.";
        if (k.contains("not a bot")) return "Site şu an bu ağdan indirmeye izin vermiyor. Başka bir bağlantıyla (Wi-Fi / mobil) dene.";
        if (k.contains("private") || k.contains("login") || k.contains("log in") || k.contains("sign in")) return "Bu içerik gizli ya da giriş istiyor.";
        if (k.contains("drm")) return "Bu içerik kopya korumalı, indirilemez.";
        if (k.contains("no space left")) return "Telefonda yer kalmadı.";
        if (k.contains("unavailable") || k.contains("not available")) return "İçerik kaldırılmış ya da bu ülkede açık değil.";
        int n = m.lastIndexOf("ERROR:");
        if (n >= 0) m = m.substring(n + 6).trim();
        return m.length() > 200 ? m.substring(0, 200) + "…" : m;
    }

    private void durum(Is i, int yuzde, String bilgi) {
        boolean asama = !bilgi.startsWith("İniyor") && !bilgi.endsWith("indi");
        i.yuzde = yuzde;
        i.bilgi = bilgi;
        long an = System.currentTimeMillis();
        if (!asama && an - sonBildirim < 2000) return; // sık bildirim pil harcar
        sonBildirim = an;
        if (!asama && i.durum == Is.SURUYOR && agYasak()) { // indirme sürerken mobil veriye geçildi
            i.bilgi = WIFI;
            i.durum = Is.HATA;
            durdur(i, true);
            sonuc(i, "İndirme durduruldu", WIFI);
            return;
        }
        bildirimler.notify(ON_PLAN, ilerleme(i));
    }

    private PendingIntent ac() {
        return PendingIntent.getActivity(this, 0, new Intent(this, AnaEkran.class), PendingIntent.FLAG_IMMUTABLE);
    }

    private Notification.Builder kur(String kanal) {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, kanal) : new Notification.Builder(this);
        return b.setSmallIcon(R.drawable.ok).setColor(getColor(R.color.ikonZemin)).setContentIntent(ac());
    }

    private Notification ilerleme(Is i) {
        Notification.Builder b = kur(Uygulama.KANAL_ILERLEME).setOngoing(true).setOnlyAlertOnce(true);
        if (i == null) return b.setContentTitle("İndirici").build();
        Intent n = new Intent(this, IndirmeServisi.class).setAction(IPTAL).putExtra("no", i.no);
        b.setContentTitle(i.ad).setContentText(i.bilgi).setProgress(100, Math.max(0, i.yuzde), i.yuzde < 0);
        b.addAction(new Notification.Action.Builder(null, "İptal", PendingIntent.getService(this, i.no, n, PendingIntent.FLAG_IMMUTABLE)).build());
        return b.build();
    }

    private void sonuc(Is i, String baslik, String metin) {
        Notification.Builder b = kur(Uygulama.KANAL_SONUC).setContentTitle(baslik).setContentText(metin)
                .setStyle(new Notification.BigTextStyle().bigText(metin)).setAutoCancel(true);
        if (i.dosya != null) b.setContentIntent(PendingIntent.getActivity(this, i.no, acma(i.dosya, i.mime), PendingIntent.FLAG_IMMUTABLE));
        bildirimler.notify(i.no, b.build());
    }

    static Intent acma(Uri u, String mime) {
        return new Intent(Intent.ACTION_VIEW).setDataAndType(u, mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
    }
}
