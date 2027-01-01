package com.tkbilgin.indirici;

import android.app.Activity;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Premium'un neler açtığı, fiyatı ve satın alma düğmesi. */
public class PremiumEkran extends Activity {
    private TextView al;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        int bos = Gor.dp(this, 20);
        LinearLayout p = new LinearLayout(this);
        p.setOrientation(LinearLayout.VERTICAL);
        p.setPadding(bos, Gor.dp(this, 8), bos, bos);
        p.addView(Gor.simgeDugme(this, R.drawable.i_kapat, R.color.yazi, "Kapat", v -> finish()));
        p.addView(Gor.yazi(this, "İndirici Premium", 28, R.color.yazi, true), Gor.yer(this, -1, 0, 0, 8));
        p.addView(Gor.yazi(this, "Bir kez öde, hep kullan. Abonelik yok.", 16, R.color.soluk, false), Gor.yer(this, -1, 0, 0, 4));
        ozellik(p, R.drawable.i_kapat, R.color.muzik, "Reklamsız", "Uygulamada hiç reklam görünmez.");
        ozellik(p, R.drawable.i_video, R.color.video, "4K ve 2K video", "Videonun sunduğu en yüksek kalite.");
        ozellik(p, R.drawable.i_muzik, R.color.resim, "Kayıpsız ses", "FLAC, WAV, ALAC ve AIFF türleri.");
        ozellik(p, R.drawable.i_klasor, R.color.dosya, "Uzun listeler", "Tek bağlantıdan 3 yerine 50 öğeye kadar.");
        al = Gor.dugme(this, "", true, v -> Satis.al(this).satinAl(this));
        p.addView(al, Gor.yer(this, -1, 0, 0, 28));
        TextView g = Gor.dugme(this, "Satın almayı geri yükle", false, v -> Satis.al(this).geriYukle());
        p.addView(g, Gor.yer(this, -1, 0, 0, 10));
        TextView n = Gor.yazi(this, "Ödeme Google Play üzerinden alınır. Aynı Google hesabıyla başka telefonda da geçerlidir.", 13, R.color.soluk, false);
        n.setGravity(Gravity.CENTER);
        p.addView(n, Gor.yer(this, -1, 0, 0, 14));
        ScrollView k = new ScrollView(this);
        k.addView(p);
        Gor.kenar(k, true);
        setContentView(k);
        Satis.al(this).dinle(this, this::yaz);
        yaz();
    }

    private void ozellik(LinearLayout p, int simge, int renk, String baslik, String metin) {
        LinearLayout s = new LinearLayout(this);
        s.setGravity(Gravity.CENTER_VERTICAL);
        s.addView(Gor.karo(this, simge, renk, 48));
        LinearLayout m = new LinearLayout(this);
        m.setOrientation(LinearLayout.VERTICAL);
        m.addView(Gor.yazi(this, baslik, 17, R.color.yazi, true));
        m.addView(Gor.yazi(this, metin, 14, R.color.soluk, false));
        s.addView(m, Gor.yer(this, 0, 1, 14, 0));
        p.addView(s, Gor.yer(this, -1, 0, 0, 20));
    }

    private void yaz() {
        boolean var = Satis.premium(this);
        String f = Satis.al(this).fiyat();
        al.setText(var ? "Premium etkin" : f == null ? "Premium'u satın al" : "Satın al, " + f);
        al.setEnabled(!var);
    }

    @Override protected void onResume() { super.onResume(); Satis.al(this).sorgula(); yaz(); }
    @Override protected void onDestroy() { Satis.al(this).birak(this); super.onDestroy(); }
}
