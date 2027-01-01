package com.tkbilgin.indirici;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Map;
import java.util.WeakHashMap;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Ana ekranın altındaki reklam alanı: AdMob afişi. Afiş gelmezse internetteki reklam.json listesinden kendi reklamın,
 * o da yoksa Premium tanıtımı görünür. Premium'da alan tümüyle kapanır.
 */
class Reklam {
    private static final String ORNEK = "{\"reklamlar\":[{\"baslik\":\"Reklamları kaldır\",\"metin\":\"Premium ile 4K video ve kayıpsız ses de açılır.\",\"baglanti\":\"premium\"}]}";
    private static final long ARA = 24L * 60 * 60 * 1000;
    private static int sira;

    private static final Map<Activity, AdView> AFIS = new WeakHashMap<>();
    private static boolean basladi;

    static void kur(Activity a, FrameLayout yer) {
        if (Surum.premium(a)) { birak(a); yer.removeAllViews(); yer.setVisibility(View.GONE); return; }
        if (AFIS.containsKey(a)) return;
        AFIS.put(a, null);
        goster(a, yer);
        liste(a, yer);
        // Avrupa'da önce reklam izni sorulur; izin gerekmiyorsa doğrudan devam eder.
        ConsentInformation izin = UserMessagingPlatform.getConsentInformation(a);
        izin.requestConsentInfoUpdate(a, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(a, h -> afis(a, yer, izin)),
                h -> { Log.i("Indirici", "reklam izni: " + h.getMessage()); afis(a, yer, izin); });
    }

    private static void afis(Activity a, FrameLayout yer, ConsentInformation izin) {
        if (a.isDestroyed() || !izin.canRequestAds() || Surum.premium(a) || AFIS.get(a) != null) return;
        if (!basladi) {
            basladi = true;
            Context u = a.getApplicationContext();
            new Thread(() -> MobileAds.initialize(u, s -> { })).start();
        }
        AdView v = new AdView(a);
        AFIS.put(a, v);
        v.setAdUnitId(a.getString(R.string.admob_afis));
        int en = a.getResources().getConfiguration().screenWidthDp - 24; // alanın iki yanındaki 12'şer dp boşluk
        v.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(a, en));
        v.setAdListener(new AdListener() {
            @Override public void onAdLoaded() {
                if (v.getParent() != null || a.isDestroyed() || Surum.premium(a)) return;
                yer.removeAllViews();
                yer.addView(v, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));
                yer.setVisibility(View.VISIBLE);
            }
            @Override public void onAdFailedToLoad(LoadAdError e) { Log.i("Indirici", "afiş: " + e.getMessage()); }
        });
        v.loadAd(new AdRequest.Builder().build());
    }

    static void devam(Activity a) { AdView v = AFIS.get(a); if (v != null) v.resume(); }
    /** Ekran görünmezken afiş yenilenmez, veri harcamaz. */
    static void dur(Activity a) { AdView v = AFIS.get(a); if (v != null) v.pause(); }
    static void birak(Activity a) { AdView v = AFIS.remove(a); if (v != null) v.destroy(); }
    private static boolean afisVar(Activity a) { AdView v = AFIS.get(a); return v != null && v.getParent() != null; }

    private static void liste(Activity a, FrameLayout yer) {
        if (System.currentTimeMillis() - Uygulama.ayar(a).getLong("reklamZamani", 0) < ARA) return;
        new Thread(() -> {
            try {
                String s = new String(indir(a.getString(R.string.reklam_adresi), 64 << 10), "UTF-8");
                new JSONObject(s).getJSONArray("reklamlar"); // bozuk dosya saklanmasın
                Uygulama.ayar(a).edit().putString("reklam", s).putLong("reklamZamani", System.currentTimeMillis()).apply();
                a.runOnUiThread(() -> { if (!a.isDestroyed() && !afisVar(a) && !Surum.premium(a)) goster(a, yer); });
            } catch (IOException | JSONException e) { Log.i("Indirici", "reklam listesi alınamadı: " + e.getMessage()); }
        }).start();
    }

    private static void goster(Activity a, FrameLayout yer) {
        yer.removeAllViews();
        JSONObject r = null;
        try {
            JSONArray l = new JSONObject(Uygulama.ayar(a).getString("reklam", ORNEK)).getJSONArray("reklamlar");
            if (l.length() > 0) r = l.optJSONObject(sira++ % l.length());
        } catch (JSONException e) { Log.w("Indirici", "reklam", e); }
        yer.setVisibility(r == null ? View.GONE : View.VISIBLE);
        if (r == null) return;

        LinearLayout k = new LinearLayout(a);
        k.setGravity(Gravity.CENTER_VERTICAL);
        k.setPadding(Gor.dp(a, 12), Gor.dp(a, 6), Gor.dp(a, 12), Gor.dp(a, 6));
        k.setBackground(Gor.basilir(a, R.color.kart, 22));
        k.setMinimumHeight(Gor.dp(a, 60));
        ImageView resim = new ImageView(a);
        resim.setScaleType(ImageView.ScaleType.CENTER_CROP);
        resim.setVisibility(View.GONE);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(Gor.dp(a, 48), Gor.dp(a, 48));
        p.rightMargin = Gor.dp(a, 12);
        k.addView(resim, p);
        LinearLayout m = new LinearLayout(a);
        m.setOrientation(LinearLayout.VERTICAL);
        TextView b = Gor.yazi(a, r.optString("baslik"), 14, R.color.yazi, true), t = Gor.yazi(a, r.optString("metin"), 13, R.color.soluk, false);
        b.setSingleLine(true); t.setSingleLine(true);
        b.setEllipsize(android.text.TextUtils.TruncateAt.END); t.setEllipsize(android.text.TextUtils.TruncateAt.END);
        m.addView(b); m.addView(t);
        k.addView(m, Gor.yer(a, 0, 1, 0, 0));
        TextView e = Gor.yazi(a, r.optString("baglanti").equals("premium") ? "" : "Reklam", 11, R.color.soluk, false);
        k.addView(e, Gor.yer(a, -2, 0, 8, 0));
        String bag = r.optString("baglanti");
        if (bag.equals("premium")) k.setOnClickListener(v -> Surum.premiumAc(a));
        else if (bag.startsWith("https://")) k.setOnClickListener(v -> {
            try { a.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(bag))); } catch (android.content.ActivityNotFoundException x) { Log.i("Indirici", "tarayıcı yok"); }
        });
        yer.addView(k);

        String adres = r.optString("resim");
        if (adres.startsWith("https://")) new Thread(() -> {
            try {
                byte[] d = indir(adres, 1 << 20);
                BitmapFactory.Options o = new BitmapFactory.Options();
                o.inJustDecodeBounds = true;
                BitmapFactory.decodeByteArray(d, 0, d.length, o);
                o.inSampleSize = Math.max(1, Math.min(o.outWidth, o.outHeight) / 192);
                o.inJustDecodeBounds = false;
                Bitmap g = BitmapFactory.decodeByteArray(d, 0, d.length, o);
                if (g != null) a.runOnUiThread(() -> { resim.setImageBitmap(g); resim.setVisibility(View.VISIBLE); });
            } catch (IOException x) { Log.i("Indirici", "reklam resmi alınamadı"); }
        }).start();
    }

    private static byte[] indir(String adres, int sinir) throws IOException {
        HttpURLConnection b = (HttpURLConnection) new URL(adres).openConnection();
        b.setConnectTimeout(10000);
        b.setReadTimeout(10000);
        try (InputStream g = b.getInputStream()) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] t = new byte[8192];
            for (int n; (n = g.read(t)) > 0; ) {
                o.write(t, 0, n);
                if (o.size() > sinir) throw new IOException("çok büyük");
            }
            return o.toByteArray();
        } finally { b.disconnect(); }
    }
}
