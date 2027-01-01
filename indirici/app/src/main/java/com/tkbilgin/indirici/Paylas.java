package com.tkbilgin.indirici;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.CheckBox;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.util.ArrayList;
import java.util.List;

/** Başka uygulamada "Paylaş" denince alttan açılan seçim paneli. */
public class Paylas extends Ekran {
    private String adres, secilen;
    private CheckBox hep;
    private LinearLayout icerik;
    private String tur;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Intent n = getIntent();
        adres = Is.baglanti(n.getStringExtra(Intent.EXTRA_TEXT));
        if (adres == null) adres = Is.baglanti(n.getStringExtra(Intent.EXTRA_SUBJECT));
        if (adres == null) {
            Toast.makeText(this, "Paylaşılan metinde bağlantı yok.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        if (!Surum.izinli(adres)) {
            Toast.makeText(this, "YouTube kendi koşulları gereği bu sürümde desteklenmiyor.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        if (b != null) secilen = b.getString("secilen");
        tur = b != null ? b.getString("tur") : null;
        if (tur == null) tur = Bicim.gecerli(Uygulama.ayar(this).getString("sonTur", Bicim.VARSAYILAN));
        if (tur == null || !Bicim.acik(this, tur)) tur = Bicim.VARSAYILAN;
        String kayitli = Bicim.gecerli(Uygulama.ayar(this).getString("hep", null));
        if (kayitli != null && Bicim.acik(this, kayitli) && !n.getBooleanExtra("sor", false)) {
            if (secilen == null) sec(kayitli); // döndürmede ikinci kez başlatma
            return;
        }
        ciz();
    }

    /** Panel açıkken başka bir bağlantı paylaşılırsa yenisiyle baştan açılır. */
    @Override protected void onNewIntent(Intent n) {
        super.onNewIntent(n);
        finish();
        startActivity(new Intent(n).setClass(this, Paylas.class).setFlags(0));
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putString("secilen", secilen); b.putString("tur", tur); }

    private void ciz() {
        int bos = Gor.dp(this, 20);
        LinearLayout p = new LinearLayout(this);
        p.setOrientation(LinearLayout.VERTICAL);
        p.setPadding(bos, bos, bos, Gor.dp(this, 12));
        p.addView(Gor.yazi(this, "Nasıl indirilsin?", 20, R.color.yazi, true));
        TextView a = Gor.yazi(this, String.valueOf(Uri.parse(adres).getHost()), 14, R.color.soluk, false);
        p.addView(a, Gor.yer(this, -1, 0, 0, 2));

        icerik = new LinearLayout(this);
        icerik.setOrientation(LinearLayout.VERTICAL);
        p.addView(icerik);
        secenekler();

        hep = new CheckBox(this);
        hep.setText("Bundan sonra sormadan böyle indir");
        hep.setTextColor(getColor(R.color.yazi));
        hep.setTextSize(15);
        hep.setMinHeight(Gor.dp(this, 48));
        p.addView(hep, Gor.yer(this, -1, 0, 0, 8));
        p.addView(Gor.dugme(this, "İndir", true, v -> sec(tur)), Gor.yer(this, -1, 0, 0, 4));

        ScrollView k = new ScrollView(this);
        android.graphics.drawable.GradientDrawable z = Gor.kutu(this, R.color.kart, 0);
        float r = Gor.dp(this, 30);
        z.setCornerRadii(new float[]{r, r, r, r, 0, 0, 0, 0});
        k.setBackground(z);
        k.setClickable(true);
        k.addView(p);
        Gor.kenar(k, false);

        FrameLayout d = new FrameLayout(this);
        d.setOnClickListener(v -> finish());
        d.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        int en = Math.min(getResources().getDisplayMetrics().widthPixels, Gor.dp(this, 520));
        d.addView(k, new FrameLayout.LayoutParams(en, -2, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL));
        setContentView(d);
    }

    /** Ses / Video / Dosya sekmesi, tür ve kalite düğmeleri. */
    private void secenekler() {
        icerik.removeAllViews();
        Bicim b = Bicim.bul(tur);
        int k = Bicim.kalite(tur);
        LinearLayout s = new LinearLayout(this);
        s.addView(sekme("Ses", R.drawable.i_muzik, b != null && !b.video, v -> degis(Bicim.VARSAYILAN)), Gor.yer(this, 0, 1, 0, 0));
        s.addView(sekme("Video", R.drawable.i_video, b != null && b.video, v -> degis(Bicim.video(this))), Gor.yer(this, 0, 1, 6, 0));
        s.addView(sekme("Resim, dosya", R.drawable.i_resim, b == null, v -> degis(Bicim.DOSYA)), Gor.yer(this, 0, 1.3f, 6, 0));
        icerik.addView(s, Gor.yer(this, -1, 0, 0, 14));
        if (b == null) {
            icerik.addView(Gor.yazi(this, "Bağlantıdaki dosyayı olduğu gibi indirir. Bağlantı bir sayfaysa sayfanın ana resmini alır.", 14, R.color.soluk, false), Gor.yer(this, -1, 0, 0, 14));
            return;
        }
        icerik.addView(Gor.yazi(this, "Dosya türü", 14, R.color.soluk, true), Gor.yer(this, -1, 0, 0, 16));
        List<TextView> l = new ArrayList<>();
        for (Bicim x : b.video ? Bicim.VIDEOLAR : Bicim.SESLER)
            l.add(secenek(x.ad, x == b, kur(x, k)));
        izgara(l);
        icerik.addView(Gor.yazi(this, b.not, 13, R.color.soluk, false), Gor.yer(this, -1, 0, 0, 8));
        if (!b.kaliteli) return;
        icerik.addView(Gor.yazi(this, "Kalite", 14, R.color.soluk, true), Gor.yer(this, -1, 0, 0, 14));
        l = new ArrayList<>();
        for (int x : b.video ? Bicim.VIDEO_KALITE : Bicim.SES_KALITE)
            if (!b.sinirli() || x <= 1080) l.add(secenek(Bicim.kaliteAdi(b.video, x), x == k, kur(b, x)));
        izgara(l);
    }

    private TextView sekme(String ad, int simge, boolean secili, View.OnClickListener t) {
        TextView c = Gor.cip(this, ad, false, t);
        android.graphics.drawable.Drawable g = getDrawable(simge);
        g.setBounds(0, 0, Gor.dp(this, 42), Gor.dp(this, 42));
        c.setCompoundDrawables(null, g, null, null);
        c.setCompoundDrawablePadding(Gor.dp(this, 4));
        c.setPadding(0, Gor.dp(this, 10), 0, Gor.dp(this, 8));
        c.setSelected(secili);
        if (secili) {
            android.graphics.drawable.GradientDrawable z = Gor.kutu(this, R.color.kart, 22);
            z.setStroke(Gor.dp(this, 2), getColor(R.color.vurgu));
            c.setBackground(z);
            c.setTextColor(getColor(R.color.vurgu));
        }
        return c;
    }

    /** Premium gerektiren seçenek yıldızla görünür, dokununca Premium ekranını açar. */
    private TextView secenek(String ad, boolean secili, String hedef) {
        boolean acik = Bicim.acik(this, hedef);
        TextView c = Gor.cip(this, acik ? ad : ad + " ★", secili, v -> { if (acik) degis(hedef); else Surum.premiumAc(this); });
        if (!acik) c.setContentDescription(ad + ", Premium gerekir");
        return c;
    }

    private String kur(Bicim b, int kalite) {
        if (!b.kaliteli) kalite = 0;
        else if (!b.video && kalite == 0) kalite = 320;
        else if (b.sinirli() && kalite > 1080) kalite = 0;
        if (b.video && !b.sinirli() && (kalite == 0 || kalite > 1080) && b != Bicim.bul(tur) && !Surum.premium(this)) kalite = 1080;
        return (b.video ? "video:" : "ses:") + b.kod + ":" + kalite;
    }

    private void izgara(List<TextView> l) {
        for (int n = 0; n < l.size(); n += 4) {
            LinearLayout s = new LinearLayout(this);
            for (int m = n; m < n + 4; m++) {
                View v = m < l.size() ? l.get(m) : new View(this);
                v.setPadding(0, 0, 0, 0);
                if (v instanceof TextView) ((TextView) v).setMaxLines(1);
                s.addView(v, Gor.yer(this, 0, 1, m == n ? 0 : 6, 0));
            }
            icerik.addView(s, Gor.yer(this, -1, 0, 0, 6));
        }
    }

    private void degis(String yeni) { tur = yeni; secenekler(); }

    private void sec(String tur) {
        secilen = tur;
        Uygulama.ayar(this).edit().putString("sonTur", tur).apply();
        if (hep != null && hep.isChecked()) Uygulama.ayar(this).edit().putString("hep", tur).apply();
        if (!Gor.izinIste(this)) basla();
    }

    @Override public void onRequestPermissionsResult(int k, String[] izinler, int[] sonuc) {
        if (sonuc.length == 0 || secilen == null) return;
        for (int n = 0; n < sonuc.length; n++)
            if (sonuc[n] != 0 && izinler[n].equals(android.Manifest.permission.WRITE_EXTERNAL_STORAGE)) {
                Toast.makeText(this, "Dosyayı kaydetmek için depolama izni gerekli.", Toast.LENGTH_LONG).show();
                finish();
                return;
            }
        basla();
    }

    private void basla() {
        IndirmeServisi.baslat(this, adres, secilen);
        Toast.makeText(this, "İndiriliyor: " + Bicim.ad(secilen), Toast.LENGTH_SHORT).show();
        finish();
    }
}
