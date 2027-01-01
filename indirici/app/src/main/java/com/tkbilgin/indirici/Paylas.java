package com.tkbilgin.indirici;

import android.app.Activity;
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

/** Başka uygulamada "Paylaş" denince alttan açılan seçim paneli. */
public class Paylas extends Activity {
    private String adres, secilen;
    private CheckBox hep;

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
        if (b != null) secilen = b.getString("secilen");
        String kayitli = Uygulama.ayar(this).getString("hep", null);
        if (kayitli != null && !n.getBooleanExtra("sor", false)) {
            if (secilen == null) sec(kayitli); // döndürmede ikinci kez başlatma
            return;
        }
        ciz();
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putString("secilen", secilen); }

    private void ciz() {
        int bos = Gor.dp(this, 20);
        LinearLayout p = new LinearLayout(this);
        p.setOrientation(LinearLayout.VERTICAL);
        p.setPadding(bos, bos, bos, Gor.dp(this, 12));
        p.addView(Gor.yazi(this, "Nasıl indirilsin?", 20, R.color.yazi, true));
        TextView a = Gor.yazi(this, String.valueOf(Uri.parse(adres).getHost()), 14, R.color.soluk, false);
        p.addView(a, Gor.yer(this, -1, 0, 0, 2));

        p.addView(Gor.dugme(this, "MP3 müzik, 320 kbps", true, v -> sec(Is.MP3)), Gor.yer(this, -1, 0, 0, 16));
        p.addView(Gor.dugme(this, "Video, en yüksek kalite", false, v -> sec(Is.VIDEO)), Gor.yer(this, -1, 0, 0, 8));
        LinearLayout s = new LinearLayout(this);
        s.addView(Gor.dugme(this, "1080p", false, v -> sec(Is.V1080)), Gor.yer(this, 0, 1, 0, 0));
        s.addView(Gor.dugme(this, "720p", false, v -> sec(Is.V720)), Gor.yer(this, 0, 1, 8, 0));
        p.addView(s, Gor.yer(this, -1, 0, 0, 8));
        p.addView(Gor.dugme(this, "Resim veya dosya", false, v -> sec(Is.DOSYA)), Gor.yer(this, -1, 0, 0, 8));

        hep = new CheckBox(this);
        hep.setText("Bundan sonra sormadan böyle indir");
        hep.setTextColor(getColor(R.color.yazi));
        hep.setTextSize(15);
        hep.setMinHeight(Gor.dp(this, 48));
        p.addView(hep, Gor.yer(this, -1, 0, 0, 8));

        ScrollView k = new ScrollView(this);
        android.graphics.drawable.GradientDrawable z = Gor.kutu(this, R.color.kart, 0);
        float r = Gor.dp(this, 24);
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

    private void sec(String tur) {
        secilen = tur;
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
        Toast.makeText(this, "İndiriliyor: " + Is.turAdi(secilen), Toast.LENGTH_SHORT).show();
        finish();
    }
}
