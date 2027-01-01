package com.tkbilgin.indirici;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * İndirilebilen dosya türleri. Seçim "ses:mp3:320", "video:mp4:1080" ya da "dosya" biçiminde saklanır;
 * videoda 0 en yüksek kalite, seste 0 kaynaktaki kalite demektir.
 */
class Bicim {
    static final String DOSYA = "dosya", VARSAYILAN = "ses:mp3:320";
    static final int[] SES_KALITE = {320, 256, 192, 128};
    static final int[] VIDEO_KALITE = {0, 2160, 1440, 1080, 720, 480, 360};

    final String kod, ad, uzanti, mime, not;
    final boolean video, kaliteli;
    /** yt-dlp'nin -x ile doğrudan ürettiği ses türü; null ise dönüştürmeyi biz yaparız. */
    final String hazir;
    /** ffmpeg dönüştürme seçenekleri, sırayla denenir. */
    final String[] donusum;

    private Bicim(boolean video, String kod, String ad, String uzanti, String mime, boolean kaliteli, String hazir, String not, String... donusum) {
        this.video = video; this.kod = kod; this.ad = ad; this.uzanti = uzanti; this.mime = mime;
        this.kaliteli = kaliteli; this.hazir = hazir; this.not = not; this.donusum = donusum;
    }

    private static final String X264 = "-c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k";
    private static final String SINIR = "Bu türde en fazla 1080p iner.", YAVAS = "En fazla 1080p iner; dönüştürme uzun sürebilir.";

    static final List<Bicim> SESLER = Arrays.asList(
        new Bicim(false, "mp3", "MP3", "mp3", "audio/mpeg", true, "mp3", "Her cihazda çalar."),
        new Bicim(false, "m4a", "M4A", "m4a", "audio/mp4", false, "m4a", "Kaynaktaki ses, yeniden sıkıştırmadan."),
        new Bicim(false, "aac", "AAC", "aac", "audio/aac", false, "m4a", "Kaynaktaki ses, yeniden sıkıştırmadan."),
        new Bicim(false, "opus", "OPUS", "opus", "audio/ogg", false, "opus", "YouTube'un özgün sesi; kalite kaybı yok."),
        new Bicim(false, "ogg", "OGG", "ogg", "audio/ogg", true, "vorbis", "Açık kaynak ses türü."),
        new Bicim(false, "flac", "FLAC", "flac", "audio/flac", false, "flac", "Kayıpsız tür; dosya büyük olur."),
        new Bicim(false, "wav", "WAV", "wav", "audio/x-wav", false, "wav", "Sıkıştırmasız; dosya çok büyük olur."),
        new Bicim(false, "alac", "ALAC", "m4a", "audio/mp4", false, "alac", "Apple kayıpsız türü; dosya büyük olur."),
        new Bicim(false, "aiff", "AIFF", "aiff", "audio/x-aiff", false, null, "Sıkıştırmasız; dosya çok büyük olur.", "-c:a pcm_s16be"),
        new Bicim(false, "wma", "WMA", "wma", "audio/x-ms-wma", true, null, "Windows ses türü.", "-c:a wmav2 -b:a {k}k"),
        new Bicim(false, "ac3", "AC3", "ac3", "audio/ac3", true, null, "Dolby Digital; ev sineması için.", "-c:a ac3 -b:a {k}k"),
        new Bicim(false, "mka", "MKA", "mka", "audio/x-matroska", false, null, "Kaynaktaki ses, yeniden sıkıştırmadan.", "-c:a copy"));

    static final List<Bicim> VIDEOLAR = Arrays.asList(
        new Bicim(true, "mp4", "MP4", "mp4", "video/mp4", true, null, "Her cihazda oynar.", "-c copy", X264),
        new Bicim(true, "mkv", "MKV", "mkv", "video/x-matroska", true, null, "En yüksek kalite için uygun.", "-c copy"),
        new Bicim(true, "webm", "WEBM", "webm", "video/webm", true, null, "YouTube'un özgün türü.", "-c copy",
            "-c:v libvpx-vp9 -deadline realtime -cpu-used 8 -row-mt 1 -crf 30 -b:v 0 -c:a libopus -b:a 160k"),
        new Bicim(true, "mov", "MOV", "mov", "video/quicktime", true, null, SINIR, "-c copy", X264),
        new Bicim(true, "avi", "AVI", "avi", "video/avi", true, null, SINIR, "-c copy", "-c:v mpeg4 -vtag xvid -q:v 3 -c:a libmp3lame -b:a 192k"),
        new Bicim(true, "flv", "FLV", "flv", "video/x-flv", true, null, SINIR, "-c copy", X264),
        new Bicim(true, "3gp", "3GP", "3gp", "video/3gpp", true, null, SINIR, "-c copy", X264),
        new Bicim(true, "ts", "TS", "ts", "video/mp2ts", true, null, SINIR, "-c copy", X264),
        new Bicim(true, "mpg", "MPG", "mpg", "video/mpeg", true, null, YAVAS, "-r 30 -c:v mpeg2video -q:v 3 -maxrate 15M -bufsize 6M -pix_fmt yuv420p -c:a mp2 -b:a 320k"),
        new Bicim(true, "wmv", "WMV", "wmv", "video/x-ms-wmv", true, null, YAVAS, "-c:v wmv2 -q:v 3 -c:a wmav2 -b:a 192k"));

    /** Yalnızca H.264 görüntüyle güvenle çalışan, bu yüzden 1080p ile sınırlı türler. */
    boolean sinirli() { return video && !kod.equals("mp4") && !kod.equals("mkv") && !kod.equals("webm"); }

    boolean kapakli() { return Arrays.asList("mp3", "m4a", "opus", "ogg", "flac", "alac").contains(kod); }

    static Bicim bul(String tur) {
        String[] p = tur.split(":");
        for (Bicim b : tur.startsWith("video") ? VIDEOLAR : SESLER) if (p.length > 1 && b.kod.equals(p[1])) return b;
        return null;
    }

    static int kalite(String tur) {
        String[] p = tur.split(":");
        try { return p.length > 2 ? Integer.parseInt(p[2]) : 0; } catch (NumberFormatException e) { return 0; }
    }

    /** Mağaza sürümünde Premium gerektiren seçimler: 1080p üstü video ve kayıpsız ses. */
    static boolean premiumlu(String tur) {
        Bicim b = bul(tur);
        if (b == null) return false;
        if (!b.video) return Arrays.asList("flac", "wav", "alac", "aiff").contains(b.kod);
        int k = kalite(tur);
        return !b.sinirli() && (k == 0 || k > 1080);
    }

    static boolean acik(android.content.Context c, String tur) { return !premiumlu(tur) || Surum.premium(c); }

    static String video(android.content.Context c) { return Surum.premium(c) ? "video:mp4:0" : "video:mp4:1080"; }

    static String kaliteAdi(boolean video, int k) {
        if (!video) return k + " kbps";
        return k == 0 ? "En iyi" : k == 2160 ? "4K" : k == 1440 ? "2K" : k + "p";
    }

    static String ad(String tur) {
        Bicim b = bul(tur);
        if (b == null) return "Resim veya dosya";
        int k = kalite(tur);
        return b.ad + (b.video || k > 0 ? ", " + kaliteAdi(b.video, k) : "");
    }

    /** 1.0 sürümünde saklanan seçimleri yeni biçime çevirir; tanınmayanı null yapar. */
    static String gecerli(String t) {
        if (t == null) return null;
        switch (t) {
            case "mp3": return VARSAYILAN;
            case "video": return "video:mp4:0";
            case "1080": case "720": return "video:mp4:" + t;
            case DOSYA: return t;
            default: return bul(t) == null ? null : t;
        }
    }

    static String mime(String ad) {
        int n = ad.lastIndexOf('.');
        String u = n < 0 ? "" : ad.substring(n + 1).toLowerCase(java.util.Locale.ROOT);
        List<Bicim> h = new ArrayList<>(SESLER);
        h.addAll(VIDEOLAR);
        for (Bicim b : h) if (b.uzanti.equals(u)) return b.mime;
        String m = android.webkit.MimeTypeMap.getSingleton().getMimeTypeFromExtension(u);
        return m != null ? m : "application/octet-stream";
    }
}
