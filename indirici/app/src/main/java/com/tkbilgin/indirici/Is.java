package com.tkbilgin.indirici;

import android.net.Uri;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Tek bir indirme ve onun anlık durumu. */
class Is {
    static final String MP3 = "mp3", VIDEO = "video", V1080 = "1080", V720 = "720", DOSYA = "dosya";
    static final int SIRADA = 0, SURUYOR = 1, BITTI = 2, HATA = 3, IPTAL = 4;
    static final List<Is> HEPSI = new CopyOnWriteArrayList<>();
    private static final AtomicInteger SAYAC = new AtomicInteger(100);
    private static final Pattern BAGLANTI = Pattern.compile("https?://[^\\s<>\"]+", Pattern.CASE_INSENSITIVE);

    final int no = SAYAC.incrementAndGet();
    final String adres, tur;
    volatile String ad, bilgi = "Sırada", mime;
    volatile int durum = SIRADA, yuzde = -1;
    volatile Uri dosya;

    Is(String adres, String tur) { this.adres = adres; this.tur = tur; this.ad = adres; }

    boolean canli() { return durum == SIRADA || durum == SURUYOR; }

    static Is bul(int no) {
        for (Is i : HEPSI) if (i.no == no) return i;
        return null;
    }

    static String turAdi(String t) {
        switch (t) {
            case MP3: return "MP3 320 kbps";
            case VIDEO: return "Video, en yüksek kalite";
            case V1080: return "Video 1080p";
            case V720: return "Video 720p";
            default: return "Resim veya dosya";
        }
    }

    /** Paylaşılan metnin içindeki ilk bağlantı; yoksa null. */
    static String baglanti(String metin) {
        if (metin == null) return null;
        Matcher m = BAGLANTI.matcher(metin);
        return m.find() ? m.group().replaceAll("[.,;:!?)\\]'»”]+$", "") : null;
    }
}
