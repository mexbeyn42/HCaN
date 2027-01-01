package com.tkbilgin.indirici;

import android.text.Html;
import android.webkit.MimeTypeMap;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Doğrudan dosya bağlantılarını indirir; adres bir sayfaysa sayfanın ana resmini alır. */
class DosyaIndir {
    interface Ilerleme { void bildir(int yuzde, String bilgi) throws IOException; }
    static class DosyaYok extends IOException { DosyaYok() { super("Bu sayfada indirilecek resim veya dosya bulunamadı."); } }

    private static final Pattern META = Pattern.compile("<meta\\b[^>]*>", Pattern.CASE_INSENSITIVE);
    private static final Pattern RESIM = Pattern.compile("(?:property|name)\\s*=\\s*[\"']?(?:og:image(?::secure_url|:url)?|twitter:image(?::src)?)[\"'\\s>]", Pattern.CASE_INSENSITIVE);
    private static final Pattern ICERIK = Pattern.compile("content\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')", Pattern.CASE_INSENSITIVE);

    static File indir(String adres, File klasor, Ilerleme il) throws IOException { return indir(adres, klasor, il, true); }

    private static File indir(String adres, File klasor, Ilerleme il, boolean sayfaOlabilir) throws IOException {
        HttpURLConnection b = ac(adres);
        try {
            String tur = b.getContentType() == null ? "" : b.getContentType().split(";")[0].trim().toLowerCase(java.util.Locale.ROOT);
            if (tur.equals("text/html") || tur.equals("application/xhtml+xml")) {
                String resim = sayfaOlabilir ? anaResim(b) : null;
                if (resim == null) throw new DosyaYok();
                return indir(new URL(b.getURL(), resim).toString(), klasor, il, false);
            }
            File f = new File(klasor, adBul(b, tur));
            long toplam = b.getContentLengthLong(), inen = 0, son = 0;
            try (InputStream g = b.getInputStream(); OutputStream o = new FileOutputStream(f)) {
                byte[] t = new byte[1 << 16];
                for (int n; (n = g.read(t)) > 0; ) {
                    o.write(t, 0, n);
                    inen += n;
                    long an = System.currentTimeMillis();
                    if (an - son > 300) {
                        son = an;
                        il.bildir(toplam > 0 ? (int) (inen * 100 / toplam) : -1, String.format(new java.util.Locale("tr"), "%.1f MB indi", inen / 1048576.0));
                    }
                }
            }
            if (toplam > 0 && inen < toplam) throw new IOException("Bağlantı yarıda kesildi.");
            return f;
        } finally { b.disconnect(); }
    }

    private static HttpURLConnection ac(String adres) throws IOException {
        for (int i = 0; i < 8; i++) {
            URL u = new URL(adres);
            if (!u.getProtocol().equals("http") && !u.getProtocol().equals("https")) throw new IOException("Desteklenmeyen adres.");
            HttpURLConnection b = (HttpURLConnection) u.openConnection();
            b.setConnectTimeout(20000);
            b.setReadTimeout(30000);
            b.setInstanceFollowRedirects(false); // http <-> https geçişini de izlemek için elle
            b.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36");
            b.setRequestProperty("Accept-Encoding", "identity");
            int k = b.getResponseCode();
            if (k >= 300 && k < 400 && b.getHeaderField("Location") != null) {
                adres = new URL(u, b.getHeaderField("Location")).toString();
                b.disconnect();
                continue;
            }
            if (k >= 400) { b.disconnect(); throw new IOException("Sunucu dosyayı vermedi (" + k + ")."); }
            return b;
        }
        throw new IOException("Çok fazla yönlendirme var.");
    }

    private static String anaResim(HttpURLConnection b) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        try (InputStream g = b.getInputStream()) {
            byte[] t = new byte[1 << 14];
            for (int n; o.size() < 2_000_000 && (n = g.read(t)) > 0; ) o.write(t, 0, n);
        }
        return resimBul(o.toString("UTF-8"));
    }

    static String resimBul(String html) {
        Matcher m = META.matcher(html);
        while (m.find()) {
            if (!RESIM.matcher(m.group()).find()) continue;
            Matcher i = ICERIK.matcher(m.group());
            if (i.find()) {
                String d = i.group(1) != null ? i.group(1) : i.group(2);
                if (!d.trim().isEmpty()) return Html.fromHtml(d, Html.FROM_HTML_MODE_LEGACY).toString().trim();
            }
        }
        return null;
    }

    private static String adBul(HttpURLConnection b, String tur) {
        String ad = null, cd = b.getHeaderField("Content-Disposition");
        if (cd != null) {
            Matcher m = Pattern.compile("filename\\*\\s*=\\s*[\\w-]+'[^']*'([^;]+)", Pattern.CASE_INSENSITIVE).matcher(cd);
            if (m.find()) ad = coz(m.group(1));
            else {
                m = Pattern.compile("filename\\s*=\\s*\"?([^\";]+)", Pattern.CASE_INSENSITIVE).matcher(cd);
                if (m.find()) ad = m.group(1);
            }
        }
        if (ad == null) {
            String y = b.getURL().getPath();
            ad = coz(y.substring(y.lastIndexOf('/') + 1));
        }
        ad = ad.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_").trim().replaceAll("^\\.+", "");
        if (ad.isEmpty()) ad = "dosya-" + System.currentTimeMillis();
        int n = ad.lastIndexOf('.');
        String uzanti = n > 0 && ad.length() - n <= 8 ? ad.substring(n) : "";
        if (uzanti.isEmpty()) {
            String u = MimeTypeMap.getSingleton().getExtensionFromMimeType(tur);
            if (u != null) uzanti = "." + u;
        } else ad = ad.substring(0, n);
        return (ad.length() > 80 ? ad.substring(0, 80) : ad) + uzanti;
    }

    private static String coz(String s) {
        try { return URLDecoder.decode(s.replace("+", "%2B"), "UTF-8"); } catch (Exception e) { return s; }
    }
}
