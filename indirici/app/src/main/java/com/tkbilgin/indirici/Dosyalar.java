package com.tkbilgin.indirici;

import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import java.io.File;
import java.util.ArrayList;
import java.util.List;

/** Uygulamanın indirdiği, telefondaki "Indirici" klasörlerinde duran dosyalar. */
class Dosyalar {
    static final int HEPSI = 0, MUZIK = 1, VIDEO = 2, RESIM = 3, DIGER = 4;
    static final String[] ADLAR = {"Tümü", "Müzik", "Video", "Resim", "Dosya"};
    static final int[] SIMGE = {R.drawable.i_klasor, R.drawable.i_muzik, R.drawable.i_video, R.drawable.i_resim, R.drawable.i_dosya};


    /** Uzantıya göre simge. */
    static int simge(Dosya d) {
        if (d.tur != DIGER) return SIMGE[d.tur];
        switch (d.uzanti()) {
            case "PDF": return R.drawable.i_pdf;
            case "APK": case "APKS": case "XAPK": return R.drawable.i_apk;
            case "ZIP": case "RAR": case "7Z": case "TAR": case "GZ": case "XZ": return R.drawable.i_arsiv;
            case "EPUB": case "MOBI": case "AZW3": return R.drawable.i_kitap;
            case "XLS": case "XLSX": case "CSV": case "ODS": return R.drawable.i_tablo;
            case "PPT": case "PPTX": case "ODP": return R.drawable.i_sunum;
            case "DOC": case "DOCX": case "ODT": case "TXT": case "RTF": return R.drawable.i_belge;
            default: return SIMGE[DIGER];
        }
    }

    static class Dosya {
        Uri adres;
        String ad, mime, yol;
        long boy, zaman;
        int tur;

        String uzanti() {
            int n = ad.lastIndexOf('.');
            return n < 0 || ad.length() - n > 6 ? "DOSYA" : ad.substring(n + 1).toUpperCase(java.util.Locale.ROOT);
        }
    }

    private static final Uri KOK = MediaStore.Files.getContentUri("external");

    static List<Dosya> oku(Context c) {
        boolean yeni = Build.VERSION.SDK_INT >= 29;
        String yer = yeni ? MediaStore.MediaColumns.RELATIVE_PATH : MediaStore.MediaColumns.DATA;
        String[] s = {"_id", MediaStore.MediaColumns.DISPLAY_NAME, MediaStore.MediaColumns.MIME_TYPE, MediaStore.MediaColumns.SIZE, MediaStore.MediaColumns.DATE_ADDED, MediaStore.MediaColumns.DATA};
        List<Dosya> l = new ArrayList<>();
        // Klasörün kendisi de kayıtlı olabilir; türü olmayan satırlar alınmaz.
        try (Cursor k = c.getContentResolver().query(KOK, s, yer + " LIKE ? AND " + MediaStore.MediaColumns.MIME_TYPE + " IS NOT NULL",
                new String[]{"%/Indirici/%"}, MediaStore.MediaColumns.DATE_ADDED + " DESC, _id DESC")) {
            while (k != null && k.moveToNext()) {
                Dosya d = new Dosya();
                d.yol = k.getString(5);
                d.ad = k.getString(1) != null ? k.getString(1) : d.yol == null ? "Adsız" : new File(d.yol).getName();
                String bizim = Bicim.mime(d.ad);
                d.mime = bizim.equals("application/octet-stream") ? k.getString(2) : bizim;
                d.boy = k.getLong(3);
                d.zaman = k.getLong(4) * 1000;
                d.tur = d.mime.startsWith("audio/") ? MUZIK : d.mime.startsWith("video/") ? VIDEO : d.mime.startsWith("image/") ? RESIM : DIGER;
                d.adres = ContentUris.withAppendedId(KOK, k.getLong(0));
                l.add(d);
            }
        } catch (SecurityException e) { return l; } // eski Android'de izin verilmemiş
        return l;
    }

    static boolean sil(Context c, Dosya d) {
        try {
            boolean oldu = c.getContentResolver().delete(d.adres, null, null) > 0;
            if (Build.VERSION.SDK_INT < 29 && d.yol != null) new File(d.yol).delete();
            return oldu;
        } catch (SecurityException e) { return false; }
    }

    static boolean adla(Context c, Dosya d, String ad) {
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, ad);
        try {
            if (Build.VERSION.SDK_INT < 29) {
                File e = new File(d.yol), y = new File(e.getParentFile(), ad);
                if (y.exists() || !e.renameTo(y)) return false;
                v.put(MediaStore.MediaColumns.DATA, y.getPath());
            }
            return c.getContentResolver().update(d.adres, v, null, null) > 0;
        } catch (RuntimeException e) { return false; } // aynı adda dosya var ya da yetki yok
    }

    static String boy(long b) {
        java.util.Locale t = new java.util.Locale("tr");
        if (b >= 1L << 30) return String.format(t, "%.1f GB", b / (double) (1L << 30));
        if (b >= 1L << 20) return String.format(t, "%.1f MB", b / (double) (1L << 20));
        return Math.max(b > 0 ? 1 : 0, b >> 10) + " KB";
    }
}
