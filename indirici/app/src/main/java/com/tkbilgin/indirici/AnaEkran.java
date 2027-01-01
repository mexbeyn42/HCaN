package com.tkbilgin.indirici;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.InputType;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import com.yausername.youtubedl_android.YoutubeDL;

/** Bağlantı yapıştırma, indirme listesi ve ayarlar. */
public class AnaEkran extends Activity {
    private static final String[] TURLER = {null, Is.MP3, Is.VIDEO, Is.V1080, Is.V720, Is.DOSYA};
    private final Handler saat = new Handler(Looper.getMainLooper());
    private EditText kutu;
    private LinearLayout liste;
    private TextView secim, motor;
    private String sonIz = "";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Gecmis.yukle(this);
        int bos = Gor.dp(this, 20);
        LinearLayout p = new LinearLayout(this);
        p.setOrientation(LinearLayout.VERTICAL);
        p.setPadding(bos, bos, bos, bos);
        p.addView(Gor.yazi(this, "İndirici", 28, R.color.yazi, true));
        p.addView(Gor.yazi(this, "Beğendiğin videoda Paylaş'a dokun, listeden İndir'i seç. Ya da bağlantıyı buraya yapıştır.", 15, R.color.soluk, false), Gor.yer(this, -1, 0, 0, 4));

        kutu = new EditText(this);
        kutu.setHint("https://…");
        kutu.setSingleLine(true);
        kutu.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        kutu.setImeOptions(EditorInfo.IME_ACTION_GO);
        kutu.setTextColor(getColor(R.color.yazi));
        kutu.setHintTextColor(getColor(R.color.soluk));
        kutu.setBackground(Gor.kutu(this, R.color.kart, 14));
        kutu.setPadding(Gor.dp(this, 16), 0, Gor.dp(this, 16), 0);
        kutu.setMinHeight(Gor.dp(this, 52));
        kutu.setOnEditorActionListener((v, k, e) -> { indir(); return true; });
        p.addView(kutu, Gor.yer(this, -1, 0, 0, 20));
        LinearLayout s = new LinearLayout(this);
        TextView y = Gor.dugme(this, "Yapıştır", false, v -> yapistir());
        y.setBackground(Gor.kutu(this, R.color.kart, 14));
        s.addView(y, Gor.yer(this, 0, 1, 0, 0));
        s.addView(Gor.dugme(this, "İndir", true, v -> indir()), Gor.yer(this, 0, 1, 8, 0));
        p.addView(s, Gor.yer(this, -1, 0, 0, 8));

        p.addView(Gor.yazi(this, "İndirmeler", 18, R.color.yazi, true), Gor.yer(this, -1, 0, 0, 28));
        liste = new LinearLayout(this);
        liste.setOrientation(LinearLayout.VERTICAL);
        p.addView(liste);

        p.addView(Gor.yazi(this, "Ayarlar", 18, R.color.yazi, true), Gor.yer(this, -1, 0, 0, 28));
        secim = ayarSatiri(p, v -> secimSor());
        motor = ayarSatiri(p, v -> motoruYenile());
        ayarSatiri(p, v -> { Gecmis.temizle(this); ciz(true); }).setText("Listeyi temizle\nİndirilen dosyalar silinmez");
        motorYaz();

        ScrollView k = new ScrollView(this);
        k.setFillViewport(true);
        k.addView(p);
        k.setClipToPadding(false);
        Gor.kenar(k, true);
        setContentView(k);
        if (b == null) Gor.izinIste(this);
    }

    private TextView ayarSatiri(LinearLayout p, android.view.View.OnClickListener t) {
        TextView d = Gor.dugme(this, "", false, t);
        d.setTypeface(android.graphics.Typeface.DEFAULT);
        d.setTextSize(15);
        d.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
        d.setBackground(Gor.kutu(this, R.color.kart, 14));
        p.addView(d, Gor.yer(this, -1, 0, 0, 8));
        return d;
    }

    @Override protected void onResume() { super.onResume(); secimYaz(); sonIz = ""; saat.post(tik); }
    @Override protected void onPause() { super.onPause(); saat.removeCallbacks(tik); }
    private final Runnable tik = new Runnable() { @Override public void run() { ciz(false); saat.postDelayed(this, 500); } };

    private void yapistir() {
        ClipData c = getSystemService(ClipboardManager.class).getPrimaryClip();
        String a = c == null || c.getItemCount() == 0 ? null : Is.baglanti(String.valueOf(c.getItemAt(0).coerceToText(this)));
        if (a == null) Toast.makeText(this, "Panoda bağlantı yok.", Toast.LENGTH_SHORT).show();
        else { kutu.setText(a); kutu.setSelection(a.length()); }
    }

    private void indir() {
        String m = kutu.getText().toString().trim();
        if (!m.isEmpty() && !m.contains("://") && m.contains(".") && !m.contains(" ")) m = "https://" + m;
        String a = Is.baglanti(m);
        if (a == null) { Toast.makeText(this, "Geçerli bir bağlantı yaz.", Toast.LENGTH_SHORT).show(); return; }
        kutu.setText("");
        startActivity(new Intent(this, Paylas.class).putExtra(Intent.EXTRA_TEXT, a).putExtra("sor", true));
    }

    private void secimYaz() {
        String h = Uygulama.ayar(this).getString("hep", null);
        secim.setText("Paylaşınca\n" + (h == null ? "Her seferinde sor" : "Sormadan indir: " + Is.turAdi(h)));
    }

    private void secimSor() {
        String h = Uygulama.ayar(this).getString("hep", null);
        String[] adlar = new String[TURLER.length];
        int secili = 0;
        for (int n = 0; n < TURLER.length; n++) {
            adlar[n] = TURLER[n] == null ? "Her seferinde sor" : Is.turAdi(TURLER[n]);
            if (TURLER[n] != null && TURLER[n].equals(h)) secili = n;
        }
        new AlertDialog.Builder(this).setTitle("Paylaşınca").setSingleChoiceItems(adlar, secili, (d, n) -> {
            Uygulama.ayar(this).edit().putString("hep", TURLER[n]).apply();
            secimYaz();
            d.dismiss();
        }).show();
    }

    private void motorYaz() {
        String v = YoutubeDL.INSTANCE.versionName(this);
        motor.setText("İndirme motorunu yenile\n" + (v == null ? "Kendiliğinden de yenilenir" : "Sürüm: " + v));
    }

    private void motoruYenile() {
        for (Is i : Is.HEPSI) if (i.canli()) { Toast.makeText(this, "Önce indirme bitsin.", Toast.LENGTH_SHORT).show(); return; }
        motor.setEnabled(false);
        motor.setText("İndirme motorunu yenile\nDenetleniyor…");
        new Thread(() -> {
            String s;
            try { s = Uygulama.motoruYenile(this, true) ? "Motor yenilendi." : "Motor zaten güncel."; }
            catch (Exception e) { s = "Yenilenemedi, internet bağlantını denetle."; }
            String sonuc = s;
            runOnUiThread(() -> { motor.setEnabled(true); motorYaz(); Toast.makeText(this, sonuc, Toast.LENGTH_SHORT).show(); });
        }).start();
    }

    private void ciz(boolean zorla) {
        StringBuilder iz = new StringBuilder();
        for (Is i : Is.HEPSI) iz.append(i.no).append(i.durum).append(i.yuzde).append(i.bilgi).append(i.ad);
        if (!zorla && iz.toString().equals(sonIz) && liste.getChildCount() > 0) return;
        sonIz = iz.toString();
        liste.removeAllViews();
        if (Is.HEPSI.isEmpty()) liste.addView(Gor.yazi(this, "Henüz bir şey indirmedin.", 15, R.color.soluk, false), Gor.yer(this, -1, 0, 0, 8));
        for (Is i : Is.HEPSI) liste.addView(satir(i), Gor.yer(this, -1, 0, 0, 8));
    }

    private LinearLayout satir(Is i) {
        LinearLayout k = new LinearLayout(this);
        k.setGravity(Gravity.CENTER_VERTICAL);
        k.setBackground(Gor.kutu(this, R.color.kart, 14));
        k.setPadding(Gor.dp(this, 16), Gor.dp(this, 10), Gor.dp(this, 6), Gor.dp(this, 10));
        LinearLayout m = new LinearLayout(this);
        m.setOrientation(LinearLayout.VERTICAL);
        TextView ad = Gor.yazi(this, i.ad, 15, R.color.yazi, true);
        ad.setMaxLines(2);
        ad.setEllipsize(TextUtils.TruncateAt.END);
        m.addView(ad);
        m.addView(Gor.yazi(this, i.bilgi, 13, i.durum == Is.HATA ? R.color.hata : R.color.soluk, false));
        if (i.durum == Is.SURUYOR) {
            ProgressBar c = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
            c.setIndeterminate(i.yuzde < 0);
            c.setProgress(Math.max(0, i.yuzde));
            m.addView(c);
        }
        k.addView(m, Gor.yer(this, 0, 1, 0, 0));
        String d = i.canli() ? "İptal" : i.durum == Is.BITTI ? (i.dosya == null ? null : "Aç") : "Yinele";
        if (d != null) {
            TextView x = Gor.dugme(this, d, false, v -> {
                if (i.canli()) IndirmeServisi.iptal(this, i);
                else if (i.durum == Is.BITTI) ac(i);
                else { Is.HEPSI.remove(i); IndirmeServisi.baslat(this, i.adres, i.tur); }
                ciz(true);
            });
            x.setBackground(null);
            x.setTextColor(getColor(R.color.vurgu));
            k.addView(x);
        }
        return k;
    }

    private void ac(Is i) {
        try { startActivity(IndirmeServisi.acma(i.dosya, i.mime)); }
        catch (ActivityNotFoundException | SecurityException e) { Toast.makeText(this, "Bu dosyayı açacak uygulama yok ya da dosya silinmiş.", Toast.LENGTH_LONG).show(); }
    }
}
