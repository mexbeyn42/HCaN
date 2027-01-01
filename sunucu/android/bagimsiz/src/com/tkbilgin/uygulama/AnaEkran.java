package com.tkbilgin.uygulama;

import android.Manifest;
import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Message;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.animation.PathInterpolator;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.Toast;

import java.io.ByteArrayInputStream;

/** Tek Bilgin sitesini Chrome'a gerek kalmadan, telefonun kendi web bileşeniyle tam ekran açar. */
public class AnaEkran extends Activity {
    private String ANA;
    private static final int DOSYA = 1, IZIN = 2, BILDIRIM = 3;
    private FrameLayout kok;
    private WebView web;
    private ProgressBar cubuk;
    private View tamEkran;
    private View perde;
    private ObjectAnimator donen;
    private long perdeBas;
    private WebChromeClient.CustomViewCallback tamEkranBitti;
    private ValueCallback<Uri[]> dosyaBekleyen;
    private Ses ses;
    /** Ekrandaki sayfa Bilgin mi? Köprüler (ses, bildirim) yalnız orada yanıt verir, reklam orada hiç yüklenmez. */
    volatile boolean bilginde;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        ANA = getString(R.string.adres);
        kok = new FrameLayout(this);
        kok.setBackgroundColor(Color.rgb(0x21, 0x21, 0x21));
        // Android 15'te sayfa ekranın tamamına yayılır; içerik durum çubuğunun ve klavyenin altında kalmasın.
        kok.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets w) {
                if (tamEkran != null) { v.setPadding(0, 0, 0, 0); return w; }
                if (Build.VERSION.SDK_INT >= 30) {
                    android.graphics.Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    v.setPadding(i.left, i.top, i.right, i.bottom);
                    return WindowInsets.CONSUMED;
                }
                v.setPadding(w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(), w.getSystemWindowInsetRight(), w.getSystemWindowInsetBottom());
                return w.consumeSystemWindowInsets();
            }
        });
        setContentView(kok);
        ses = new Ses(this, js -> { if (web != null && web.getUrl() != null && bizim(Uri.parse(web.getUrl()))) web.evaluateJavascript(js, null); });
        webKur();
        perdeAc();
        String a = b == null ? null : b.getString("adres");
        if (a == null) a = gelen(getIntent());
        web.loadUrl(a != null && bizim(Uri.parse(a)) ? a : ANA);
        Bildirim.ayar(this).edit().putString("ajan", web.getSettings().getUserAgentString()).apply();
        Bildirim.kur(this);
    }

    /** Dokunulan bildirimin sayfası; yalnız kendi sitemiz açılır. */
    private static String gelen(Intent i) { return i == null || i.getData() == null || !bizim(i.getData()) ? null : i.getData().toString(); }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String a = gelen(i);
        if (a != null) web.loadUrl(a);
    }

    /** Android 13 ve üstünde bildirim izni bir kez sorulur; eskilerde kendiliğinden açıktır. */
    void izinIste() {
        if (Bildirim.izinli(this) || Build.VERSION.SDK_INT < 33 || Bildirim.ayar(this).getBoolean("soruldu", false)) { izinSonuc(); return; }
        requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, BILDIRIM);
    }

    private void izinSonuc() { if (web != null && bilginde) web.evaluateJavascript("window.tekIzin&&tekIzin()", null); }

    @Override
    public void onRequestPermissionsResult(int istek, String[] izin, int[] sonuc) {
        super.onRequestPermissionsResult(istek, izin, sonuc);
        if (istek != BILDIRIM) return;
        if (sonuc.length > 0) Bildirim.ayar(this).edit().putBoolean("soruldu", true).apply();
        izinSonuc();
    }

    private void webKur() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x21, 0x21, 0x21));
        if (Build.VERSION.SDK_INT >= 26) web.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_YES); // şifre kaydetme ve otomatik doldurma
        FrameLayout.LayoutParams yer = new FrameLayout.LayoutParams(-1, -1);
        kok.addView(web, 0, yer);
        if (cubuk == null) {
            cubuk = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
            cubuk.setVisibility(View.GONE);
            kok.addView(cubuk, new FrameLayout.LayoutParams(-1, Math.round(3 * getResources().getDisplayMetrics().density), Gravity.TOP));
        }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setSupportMultipleWindows(true);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setTextZoom(100); // telefonun yazı boyutu ayarı sayfa ölçüsünü bozmasın
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setUserAgentString(s.getUserAgentString() + " TekBilgin/1.0");
        CookieManager.getInstance().setAcceptCookie(true);
        web.setWebViewClient(new Sayfa());
        web.setWebChromeClient(new Pencere());
        web.addJavascriptInterface(ses, "TekSes"); // sesli okuma
        web.addJavascriptInterface(new Kopru(this), "TekBildirim");
        Reklam.tanit(web);
        web.setDownloadListener((adres, ajan, bicim, tur, boy) -> indir(adres, ajan, bicim, tur));
    }

    /** Site hazır olana kadar boş beyaz sayfa yerine logolu koyu ekran durur. */
    private void perdeAc() {
        FrameLayout p = new FrameLayout(this);
        p.setBackgroundColor(Color.rgb(0x21, 0x21, 0x21));
        p.setClickable(true);
        FrameLayout k = new FrameLayout(this); // 288 dp kare; ortasında 138 dp genişlikte logo (ölçüler sunucu/android/ikon.py çıktısından)
        float d = getResources().getDisplayMetrics().density, en = 288 * .48f * d;
        int b = Math.round(288 * d), boy = Math.round(en * .1927f);
        ImageView g = new ImageView(this);
        g.setImageResource(R.drawable.acilis_logo);
        k.addView(g, new FrameLayout.LayoutParams(b, b));
        ImageView i = new ImageView(this); // şeridin sağındaki power işareti sürekli döner
        i.setImageResource(R.drawable.guc);
        FrameLayout.LayoutParams o = new FrameLayout.LayoutParams(boy, boy);
        o.leftMargin = Math.round((b - en) / 2 + en * .7799f);
        o.topMargin = Math.round((b - en * .9655f) / 2 + en * .7566f);
        k.addView(i, o);
        ObjectAnimator tur = ObjectAnimator.ofFloat(i, "rotation", 0f, 360f);
        tur.setDuration(1100);
        tur.setRepeatCount(ValueAnimator.INFINITE);
        tur.setInterpolator(new PathInterpolator(.45f, 0f, .3f, 1f));
        tur.start();
        donen = tur;
        p.addView(k, new FrameLayout.LayoutParams(b, b, Gravity.CENTER));
        kok.addView(p, new FrameLayout.LayoutParams(-1, -1));
        perde = p;
        perdeBas = SystemClock.uptimeMillis();
        p.postDelayed(this::perdeKapat, 45000);
    }

    private void perdeKapat() {
        final View p = perde;
        if (p == null) return;
        perde = null;
        if (Build.VERSION.SDK_INT >= 33) izinIste();
        p.animate().alpha(0f).setDuration(200).withEndAction(() -> { kok.removeView(p); if (donen != null) { donen.cancel(); donen = null; } }).start();
    }

    private void perdeYokla() {
        if (perde == null) return;
        web.evaluateJavascript("(document.readyState==='complete'||performance.getEntriesByName('first-contentful-paint').length>0)&&!document.querySelector('#app>.acilis')", s -> {
            if (perde == null) return;
            if ("true".equals(s)) perde.postDelayed(this::perdeKapat, Math.max(250, perdeBas + 1300 - SystemClock.uptimeMillis())); // işaret en az bir tur atsın
            else perde.postDelayed(this::perdeYokla, 150);
        });
    }

    /** Bilgin'in kodu (ES2021) Chrome 85 ve üstünü ister; web bileşeni eski telefonda karanlık ekran yerine nedenini ve çözümünü yazar. */
    private void eskiMi(WebView v, String adres) {
        if (adres == null || !"bilgin.tkbilgin.com".equals(Uri.parse(adres).getHost())) return;
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("Chrome/(\\d{1,4})").matcher(v.getSettings().getUserAgentString());
        if (!m.find() || Integer.parseInt(m.group(1)) >= 85) return;
        v.evaluateJavascript("!!document.getElementById('app')", s -> {
            if (!"true".equals(s) || v != web) return;
            String p = "com.google.android.webview";
            if (Build.VERSION.SDK_INT >= 26 && WebView.getCurrentWebViewPackage() != null && "com.android.chrome".equals(WebView.getCurrentWebViewPackage().packageName)) p = "com.android.chrome";
            String b = "display:block;margin:0 24px 12px;padding:14px 28px;border-radius:12px;text-decoration:none;color:#fff;background:";
            v.loadDataWithBaseURL(ANA, "<!DOCTYPE html><html lang=tr><meta name=viewport content='width=device-width,initial-scale=1'><body style='margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#212121;color:#fff;font:17px sans-serif;text-align:center'><p style='font-size:22px;margin:0 24px 8px'>Telefonunun güncellemesi gerekiyor</p><p style='margin:0 24px 24px;color:#ccc;line-height:1.5'>Bilgin, telefonundaki eski web bileşeninde açılamıyor. Ücretsiz güncelledikten sonra uygulamayı kapatıp yeniden aç.</p><a href='market://details?id=" + p + "' style='" + b + "#1f7fb5'>Güncelle</a><a href='tarayici:" + adres.replace("&", "&amp;").replace("'", "%27").replace("<", "%3C") + "' style='" + b + "#444'>Tarayıcıda aç</a></body></html>", "text/html", "utf-8", null);
        });
    }

    private static boolean bizim(Uri u) {
        String h = u.getHost();
        return "https".equals(u.getScheme()) && h != null && (h.equals("tkbilgin.com") || h.endsWith(".tkbilgin.com"));
    }

    /** Site dışındaki bağlantılar kendi uygulamasında ya da tarayıcıda açılır. Adres dışarı gittiyse true. */
    private boolean disari(Uri u) {
        String s = u.getScheme();
        if (s == null || bizim(u) || s.equals("about") || s.equals("data") || s.equals("blob") || s.equals("javascript")) return false;
        if (s.equals("http") && bizim(u.buildUpon().scheme("https").build())) { web.loadUrl(u.buildUpon().scheme("https").build().toString()); return true; }
        try {
            Intent i;
            if (s.equals("intent")) {
                i = Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME);
                i.setComponent(null);
                i.setSelector(null);
                i.setFlags(0);
                String yedek = i.getStringExtra("browser_fallback_url");
                if (i.resolveActivity(getPackageManager()) == null && yedek != null && yedek.startsWith("https://")) i = new Intent(Intent.ACTION_VIEW, Uri.parse(yedek));
            } else if (s.equals("tarayici")) {
                Uri t = Uri.parse(u.getSchemeSpecificPart() + (u.getFragment() == null ? "" : "#" + u.getFragment()));
                if (!bizim(t)) return true;
                i = new Intent(Intent.ACTION_VIEW, t);
            } else if (s.equals("file") || s.equals("content")) {
                return true;
            } else {
                i = new Intent(Intent.ACTION_VIEW, u);
            }
            i.addCategory(Intent.CATEGORY_BROWSABLE);
            startActivity(i);
        } catch (ActivityNotFoundException | SecurityException | java.net.URISyntaxException e) {
            Toast.makeText(this, "Bu bağlantıyı açacak bir uygulama bulunamadı", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    private void indir(String adres, String ajan, String bicim, String tur) {
        if (!adres.startsWith("https://")) { Toast.makeText(this, "Bu dosya uygulamadan indirilemiyor", Toast.LENGTH_SHORT).show(); return; }
        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, IZIN);
            Toast.makeText(this, "İzin verdikten sonra indirmeye yeniden bas", Toast.LENGTH_LONG).show();
            return;
        }
        try {
            String ad = URLUtil.guessFileName(adres, bicim, tur);
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(adres));
            // Oturum çerezi yalnız kendi sitemize gider.
            if (bizim(Uri.parse(adres))) { String c = CookieManager.getInstance().getCookie(adres); if (c != null) r.addRequestHeader("Cookie", c); }
            r.addRequestHeader("User-Agent", ajan);
            r.setMimeType(tur);
            r.setTitle(ad);
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, ad);
            ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(r);
            Toast.makeText(this, "İndiriliyor: " + ad, Toast.LENGTH_SHORT).show();
        } catch (RuntimeException e) {
            Toast.makeText(this, "Dosya indirilemedi", Toast.LENGTH_SHORT).show();
        }
    }

    private class Sayfa extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return r.isForMainFrame() && disari(r.getUrl());
        }

        /** Reklam yalnız reklam kitaplığı olan uygulamada (Blog, Forum) ve Bilgin dışındaki sayfalarda yüklenir. */
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            String h = r.getUrl().getHost();
            if (r.isForMainFrame()) bilginde = "bilgin.tkbilgin.com".equals(h);
            if (h != null && (!Reklam.ACIK || bilginde)) for (String a : new String[]{"googlesyndication.com", "doubleclick.net", "googleadservices.com", "fundingchoicesmessages.google.com"})
                if (h.equals(a) || h.endsWith("." + a)) return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            return null;
        }

        @Override
        public void onPageStarted(WebView v, String adres, Bitmap simge) { bilginde = "bilgin.tkbilgin.com".equals(Uri.parse(adres).getHost()); ses.sus(); cubuk.setVisibility(View.VISIBLE); }

        @Override
        public void onPageCommitVisible(WebView v, String adres) { perdeYokla(); eskiMi(v, adres); }

        @Override
        public void onPageFinished(WebView v, String adres) { cubuk.setVisibility(View.GONE); CookieManager.getInstance().flush(); }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (!r.isForMainFrame()) return;
            String a = r.getUrl().toString();
            String h = "<!DOCTYPE html><html lang=tr><meta name=viewport content='width=device-width,initial-scale=1'><body style='margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#212121;color:#fff;font:17px sans-serif;text-align:center'><p style='font-size:22px;margin:0 0 8px'>Bağlantı kurulamadı</p><p style='margin:0 24px 24px;color:#bbb'>İnternetini kontrol edip yeniden dene.</p><a href='" + a.replace("&", "&amp;").replace("'", "%27").replace("<", "%3C") + "' style='background:#2d9cdb;color:#fff;padding:14px 28px;border-radius:12px;text-decoration:none'>Yeniden dene</a></body></html>";
            v.loadDataWithBaseURL(a, h, "text/html", "utf-8", a);
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            String a = v.getUrl();
            kok.removeView(v);
            v.destroy();
            webKur();
            web.loadUrl(a != null && bizim(Uri.parse(a)) ? a : ANA);
            return true;
        }
    }

    private class Pencere extends WebChromeClient {
        @Override
        public void onProgressChanged(WebView v, int y) { cubuk.setProgress(y); if (y == 100) cubuk.setVisibility(View.GONE); }

        /** Yeni sekmede açılan bağlantılar: bizimse aynı ekranda, değilse dışarıda. */
        @Override
        public boolean onCreateWindow(WebView v, boolean kutu, boolean dokunma, Message m) {
            if (!dokunma) return false;
            final WebView g = new WebView(AnaEkran.this);
            g.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                    if (!disari(r.getUrl()) && bizim(r.getUrl())) web.loadUrl(r.getUrl().toString());
                    w.post(w::destroy);
                    return true;
                }
            });
            ((WebView.WebViewTransport) m.obj).setWebView(g);
            m.sendToTarget();
            return true;
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
            if (dosyaBekleyen != null) dosyaBekleyen.onReceiveValue(null);
            dosyaBekleyen = c;
            try {
                Intent i = p.createIntent();
                if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                startActivityForResult(i, DOSYA);
                return true;
            } catch (ActivityNotFoundException e) {
                dosyaBekleyen = null;
                Toast.makeText(AnaEkran.this, "Dosya seçici açılamadı", Toast.LENGTH_SHORT).show();
                return false;
            }
        }

        @Override
        public void onShowCustomView(View g, CustomViewCallback c) {
            if (tamEkran != null) { c.onCustomViewHidden(); return; }
            tamEkran = g;
            tamEkranBitti = c;
            g.setBackgroundColor(Color.BLACK);
            kok.addView(g, new FrameLayout.LayoutParams(-1, -1));
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            kok.requestApplyInsets();
        }

        @Override
        public void onHideCustomView() { tamEkranKapat(); }
    }

    private void tamEkranKapat() {
        if (tamEkran == null) return;
        ((ViewGroup) tamEkran.getParent()).removeView(tamEkran);
        tamEkran = null;
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
        kok.requestApplyInsets();
        tamEkranBitti.onCustomViewHidden();
    }

    @Override
    protected void onActivityResult(int istek, int sonuc, Intent veri) {
        if (istek != DOSYA || dosyaBekleyen == null) { super.onActivityResult(istek, sonuc, veri); return; }
        Uri[] u = null;
        if (sonuc == RESULT_OK && veri != null) {
            if (veri.getClipData() != null) {
                u = new Uri[veri.getClipData().getItemCount()];
                for (int i = 0; i < u.length; i++) u[i] = veri.getClipData().getItemAt(i).getUri();
            } else u = WebChromeClient.FileChooserParams.parseResult(sonuc, veri);
        }
        dosyaBekleyen.onReceiveValue(u);
        dosyaBekleyen = null;
    }

    @Override
    public void onBackPressed() {
        if (tamEkran != null) tamEkranKapat();
        else if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putString("adres", web.getUrl()); }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); CookieManager.getInstance().flush(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onStart() { super.onStart(); Bildirim.ekranda = true; }

    @Override
    protected void onStop() { super.onStop(); Bildirim.ekranda = false; Bildirim.ayar(this).edit().remove("misafir").apply(); Bildirim.hemen(this, 20000); }

    @Override
    protected void onDestroy() { ses.bitir(); kok.removeView(web); web.destroy(); super.onDestroy(); }
}
