package com.tkbilgin.indirici;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.MimeTypeMap;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Biten dosyayı telefonun Müzik / Filmler / Resimler / İndirilenler klasörüne taşır. */
class Kayit {
    static String mime(String ad) {
        int n = ad.lastIndexOf('.');
        String u = n < 0 ? "" : ad.substring(n + 1).toLowerCase(java.util.Locale.ROOT);
        String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(u);
        return m != null ? m : "application/octet-stream";
    }

    static Uri tasi(Context c, File f, String mime) throws Exception {
        String klasor; Uri koleksiyon = null;
        boolean yeni = Build.VERSION.SDK_INT >= 29;
        if (mime.startsWith("audio/")) { klasor = Environment.DIRECTORY_MUSIC; if (yeni) koleksiyon = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI; }
        else if (mime.startsWith("video/")) { klasor = Environment.DIRECTORY_MOVIES; if (yeni) koleksiyon = MediaStore.Video.Media.EXTERNAL_CONTENT_URI; }
        else if (mime.startsWith("image/")) { klasor = Environment.DIRECTORY_PICTURES; if (yeni) koleksiyon = MediaStore.Images.Media.EXTERNAL_CONTENT_URI; }
        else { klasor = Environment.DIRECTORY_DOWNLOADS; if (yeni) koleksiyon = MediaStore.Downloads.EXTERNAL_CONTENT_URI; }

        if (yeni) {
            ContentResolver r = c.getContentResolver();
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, f.getName());
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, klasor + "/Indirici");
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri u = r.insert(koleksiyon, v);
            if (u == null) throw new IOException("Dosya oluşturulamadı");
            try (InputStream g = new FileInputStream(f); OutputStream o = r.openOutputStream(u)) {
                kopyala(g, o);
            } catch (Exception e) { r.delete(u, null, null); throw e; }
            v.clear();
            v.put(MediaStore.MediaColumns.IS_PENDING, 0);
            r.update(u, v, null, null);
            return u;
        }
        File k = new File(Environment.getExternalStoragePublicDirectory(klasor), "Indirici");
        k.mkdirs();
        File h = new File(k, f.getName());
        int n = f.getName().lastIndexOf('.');
        String govde = n < 0 ? f.getName() : f.getName().substring(0, n), uzanti = n < 0 ? "" : f.getName().substring(n);
        for (int i = 1; h.exists(); i++) h = new File(k, govde + " (" + i + ")" + uzanti);
        try (InputStream g = new FileInputStream(f); OutputStream o = new FileOutputStream(h)) { kopyala(g, o); }
        Uri[] sonuc = new Uri[1];
        CountDownLatch kilit = new CountDownLatch(1);
        MediaScannerConnection.scanFile(c, new String[]{h.getPath()}, new String[]{mime}, (y, u) -> { sonuc[0] = u; kilit.countDown(); });
        kilit.await(10, TimeUnit.SECONDS);
        return sonuc[0];
    }

    static void kopyala(InputStream g, OutputStream o) throws IOException {
        byte[] b = new byte[1 << 16];
        for (int n; (n = g.read(b)) > 0; ) o.write(b, 0, n);
    }
}
