package com.tkbilgin.indirici;

import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.StatFs;
import android.text.Editable;
import android.text.InputType;
import android.text.TextUtils;
import android.text.TextWatcher;
import android.text.format.DateUtils;
import android.util.LruCache;
import android.util.Size;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.widget.BaseAdapter;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.PopupMenu;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;
import com.yausername.youtubedl_android.YoutubeDL;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Dosya yöneticisi görünümlü ana ekran: Ana sayfa, Dosyalar, Ayarlar. */
public class AnaEkran extends Ekran {
    private static final String[] SIRALAMA = {"En yeni", "Ada göre", "En büyük"};
    private static final String SITE = "https://www.tkbilgin.com/", EPOSTA = "can@tkbilgin.com",
            KONU = SITE + "forum/konu/indirici-muzik-video-ve-dosya-indirme-uygulamasi-tanitim-ve-kullanim.197104/";
    private static final Locale TR = new Locale("tr");

    private final Handler saat = new Handler(Looper.getMainLooper());
    private final ExecutorService arka = Executors.newFixedThreadPool(2);
    private final LruCache<String, Bitmap> kapaklar = new LruCache<String, Bitmap>(12 << 20) {
        @Override protected int sizeOf(String k, Bitmap b) { return b.getByteCount(); }
    };
    private List<Dosyalar.Dosya> dosyalar = new ArrayList<>();
    private final List<Dosyalar.Dosya> gorunen = new ArrayList<>();

    private FrameLayout govde;
    private final View[] sayfalar = new View[3];
    private LinearLayout altMenu, suren, turler, sonlar, cipler;
    private EditText kutu;
    private TextView yerYazi, secim, motor, premium, bos;
    private ProgressBar yerCubuk;
    private Liste liste;
    private int sayfa, tur, sira, bitenSayisi = -1;
    private String aranan = "", sonIz = "";

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (b != null) { sayfa = b.getInt("sayfa"); tur = b.getInt("tur"); sira = b.getInt("sira"); }
        LinearLayout k = new LinearLayout(this);
        k.setOrientation(LinearLayout.VERTICAL);
        govde = new FrameLayout(this);
        k.addView(govde, new LinearLayout.LayoutParams(-1, 0, 1));
        sayfalar[0] = anaSayfa();
        sayfalar[1] = dosyaSayfasi();
        sayfalar[2] = ayarSayfasi();
        for (View v : sayfalar) govde.addView(v);
        FrameLayout reklam = new FrameLayout(this);
        LinearLayout.LayoutParams rp = new LinearLayout.LayoutParams(-1, -2);
        rp.setMargins(Gor.dp(this, 12), Gor.dp(this, 4), Gor.dp(this, 12), Gor.dp(this, 6));
        k.addView(reklam, rp);
        altMenu = new LinearLayout(this);
        altMenu.setBackgroundColor(getColor(R.color.kart));
        k.addView(altMenu, new LinearLayout.LayoutParams(-1, -2));
        Gor.kenar(k, true, altMenu);
        setContentView(k);
        git(sayfa);
        Surum.kur(this, reklam, this::premiumYaz);
        if (b == null) Gor.izinIste(this);
    }

    @Override protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        b.putInt("sayfa", sayfa); b.putInt("tur", tur); b.putInt("sira", sira);
    }

    @Override protected void onResume() { super.onResume(); secimYaz(); premiumYaz(); Surum.devam(this); yenile(); sonIz = ""; Is.haber = this::izle; izle(); }
    @Override protected void onPause() { super.onPause(); Is.haber = null; saat.removeCallbacks(tik); Surum.dur(this); }

    /** Listeyi çizer; süren iş varsa bitene kadar saniyede bir yeniler. İş yokken hiçbir şey çalışmaz. */
    private void izle() { saat.removeCallbacks(tik); saat.post(tik); }
    @Override protected void onDestroy() { Surum.birak(this); arka.shutdownNow(); super.onDestroy(); }
    @Override public void onRequestPermissionsResult(int k, String[] i, int[] s) { yenile(); }
    @Override public void onBackPressed() { if (sayfa != 0) git(0); else super.onBackPressed(); }

    private final Runnable tik = new Runnable() {
        @Override public void run() {
            int biten = 0;
            for (Is i : Is.HEPSI) if (i.durum == Is.BITTI) biten++;
            if (bitenSayisi >= 0 && biten != bitenSayisi) yenile();
            bitenSayisi = biten;
            surenleriCiz();
            for (Is i : Is.HEPSI) if (i.canli()) { saat.postDelayed(this, 1000); return; }
        }
    };

    // ---- Sayfa geçişi ----

    private void git(int n) {
        sayfa = n;
        for (int i = 0; i < 3; i++) sayfalar[i].setVisibility(i == n ? View.VISIBLE : View.GONE);
        altMenu.removeAllViews();
        String[] ad = {"Ana sayfa", "Dosyalar", "Ayarlar"};
        int[] s = {R.drawable.i_ev2, R.drawable.i_klasor2, R.drawable.i_ayar2}, dolu = {R.drawable.i_ev, R.drawable.i_klasor, R.drawable.i_ayar};
        for (int i = 0; i < 3; i++) {
            int hedef = i, renk = i == n ? R.color.vurgu : R.color.soluk;
            LinearLayout d = new LinearLayout(this);
            d.setOrientation(LinearLayout.VERTICAL);
            d.setGravity(Gravity.CENTER);
            d.setMinimumHeight(Gor.dp(this, 60));
            d.addView(Gor.simge(this, i == n ? dolu[i] : s[i], i == n ? 0 : renk, 28, 1));
            d.addView(Gor.yazi(this, ad[i], 12, renk, i == n), new LinearLayout.LayoutParams(-2, -2));
            d.setContentDescription(ad[i]);
            d.setSelected(i == n);
            d.setBackground(Gor.basilir(this, R.color.kart, 0));
            d.setOnClickListener(v -> git(hedef));
            altMenu.addView(d, new LinearLayout.LayoutParams(0, -2, 1));
        }
    }

    private LinearLayout dikey() {
        LinearLayout p = new LinearLayout(this);
        p.setOrientation(LinearLayout.VERTICAL);
        int b = Gor.dp(this, 16);
        p.setPadding(b, b, b, b);
        return p;
    }

    private ScrollView kaydir(LinearLayout p) {
        ScrollView k = new ScrollView(this);
        k.setVerticalScrollBarEnabled(false);
        k.addView(p);
        return k;
    }

    private LinearLayout kart() {
        LinearLayout k = new LinearLayout(this);
        k.setOrientation(LinearLayout.VERTICAL);
        int b = Gor.dp(this, 14);
        k.setPadding(b, b, b, b);
        k.setBackground(Gor.kutu(this, R.color.kart, 26));
        return k;
    }

    // ---- Ana sayfa ----

    private View anaSayfa() {
        LinearLayout p = dikey();
        p.addView(Gor.yazi(this, "İndirici", 26, R.color.yazi, true));

        LinearLayout k = kart();
        LinearLayout s = new LinearLayout(this);
        s.setGravity(Gravity.CENTER_VERTICAL);
        s.setBackground(Gor.kutu(this, R.color.alan, 26));
        kutu = girdi("Bağlantıyı yapıştır", InputType.TYPE_TEXT_VARIATION_URI, EditorInfo.IME_ACTION_GO);
        kutu.setOnEditorActionListener((v, n, e) -> { indir(); return true; });
        s.addView(kutu, new LinearLayout.LayoutParams(0, -2, 1));
        s.addView(Gor.simgeDugme(this, R.drawable.i_yapistir, R.color.vurgu, "Panodan yapıştır", v -> yapistir()));
        k.addView(s);
        k.addView(Gor.dugme(this, "İndir", true, v -> indir()), Gor.yer(this, -1, 0, 0, 10));
        p.addView(k, Gor.yer(this, -1, 0, 0, 12));

        suren = new LinearLayout(this);
        suren.setOrientation(LinearLayout.VERTICAL);
        p.addView(suren);

        turler = new LinearLayout(this);
        turler.setOrientation(LinearLayout.VERTICAL);
        p.addView(turler, Gor.yer(this, -1, 0, 0, 2));

        LinearLayout d = kart();
        LinearLayout db = new LinearLayout(this);
        db.setGravity(Gravity.CENTER_VERTICAL);
        db.addView(Gor.renkli(this, R.drawable.i_depo, 42));
        db.addView(Gor.yazi(this, "Telefon depolaması", 15, R.color.yazi, true), Gor.yer(this, 0, 1, 12, 0));
        d.addView(db);
        yerCubuk = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        yerCubuk.setMax(1000);
        d.addView(yerCubuk, Gor.yer(this, -1, 0, 0, 6));
        yerYazi = Gor.yazi(this, "", 13, R.color.soluk, false);
        d.addView(yerYazi, Gor.yer(this, -1, 0, 0, 4));
        p.addView(d, Gor.yer(this, -1, 0, 0, 10));

        LinearLayout b = new LinearLayout(this);
        b.setGravity(Gravity.CENTER_VERTICAL);
        b.addView(Gor.yazi(this, "Son indirilenler", 18, R.color.yazi, true), Gor.yer(this, 0, 1, 0, 0));
        TextView t = Gor.dugme(this, "Tümü", false, v -> turAc(0));
        t.setBackground(null);
        t.setTextSize(15);
        t.setTextColor(getColor(R.color.vurgu));
        b.addView(t);
        p.addView(b, Gor.yer(this, -1, 0, 0, 10));
        sonlar = new LinearLayout(this);
        sonlar.setOrientation(LinearLayout.VERTICAL);
        p.addView(sonlar);
        return kaydir(p);
    }

    private EditText girdi(String ipucu, int tip, int eylem) {
        EditText e = new EditText(this);
        e.setHint(ipucu);
        e.setSingleLine(true);
        e.setInputType(InputType.TYPE_CLASS_TEXT | tip);
        e.setImeOptions(eylem);
        e.setTextSize(16);
        e.setTextColor(getColor(R.color.yazi));
        e.setHintTextColor(getColor(R.color.soluk));
        e.setBackground(null);
        e.setPadding(Gor.dp(this, 14), 0, Gor.dp(this, 4), 0);
        e.setMinHeight(Gor.dp(this, 50));
        return e;
    }

    private void turAc(int t) {
        tur = t;
        ciplerCiz();
        suz();
        git(1);
    }

    /** Dosya listesini arka planda okur, sayfaları tazeler. */
    private void yenile() {
        if (arka.isShutdown()) return;
        arka.execute(() -> {
            List<Dosyalar.Dosya> l = Dosyalar.oku(this);
            StatFs f = new StatFs(Environment.getDataDirectory().getPath());
            long tum = f.getTotalBytes(), bosYer = f.getAvailableBytes();
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                dosyalar = l;
                anaCiz(tum, bosYer);
                ciplerCiz();
                suz();
            });
        });
    }

    private void anaCiz(long tum, long bosYer) {
        int[] sayi = new int[5];
        long[] boy = new long[5];
        for (Dosyalar.Dosya d : dosyalar) { sayi[d.tur]++; boy[d.tur] += d.boy; sayi[0]++; boy[0] += d.boy; }
        turler.removeAllViews();
        LinearLayout r = sira4();
        for (int t = 1; t < 5; t++) { int hedef = t; karo(r, Dosyalar.SIMGE[t], Dosyalar.ADLAR[t], sayi[t] == 0 ? "Boş" : sayi[t] + " öğe", v -> turAc(hedef)); }
        r = sira4();
        karo(r, R.drawable.i_klasor, "Dosyalar", null, v -> turAc(0));
        karo(r, R.drawable.i_pano, "Yapıştır", null, v -> { if (yapistir()) indir(); });
        karo(r, R.drawable.i_paylasinca, "Paylaşınca", null, v -> secimSor());
        karo(r, R.drawable.i_tema, "Tema", null, v -> gorunumSec(karanlik() ? ACIK : KOYU));
        r = sira4();
        karo(r, R.drawable.i_kitap, "Kılavuz", null, v -> Metin.ac(this, "tanitim", "Kullanım kılavuzu"));
        karo(r, R.drawable.i_forum, "Forum", null, v -> baglan(KONU));
        if (Surum.MAGAZA) karo(r, R.drawable.i_odul, "Premium", null, v -> Surum.premiumAc(this));
        else karo(r, R.drawable.i_motor, "Motor", null, v -> motoruYenile());
        karo(r, R.drawable.i_ayar, "Ayarlar", null, v -> git(2));
        yerCubuk.setProgress((int) ((tum - bosYer) * 1000 / Math.max(1, tum)));
        yerYazi.setText(Dosyalar.boy(tum) + " alanın " + Dosyalar.boy(bosYer) + " kadarı boş. İndirdiklerin: " + Dosyalar.boy(boy[0]));
        sonlar.removeAllViews();
        if (dosyalar.isEmpty()) {
            LinearLayout k = kart();
            k.addView(Gor.yazi(this, "Henüz dosya yok", 15, R.color.yazi, true));
            k.addView(Gor.yazi(this, "Bir video ya da müzik uygulamasında Paylaş'a dokunup listeden İndir'i seç.", 14, R.color.soluk, false), Gor.yer(this, -1, 0, 0, 2));
            sonlar.addView(k, Gor.yer(this, -1, 0, 0, 4));
        }
        for (int n = 0; n < Math.min(5, dosyalar.size()); n++) {
            View v = satir(null);
            doldur(v, dosyalar.get(n));
            v.setBackground(Gor.basilir(this, R.color.kart, 22));
            sonlar.addView(v, Gor.yer(this, -1, 0, 0, n == 0 ? 2 : 8));
        }
    }

    private boolean karanlik() {
        return (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }

    private LinearLayout sira4() {
        LinearLayout s = new LinearLayout(this);
        turler.addView(s, Gor.yer(this, -1, 0, 0, 6));
        return s;
    }

    /** Ana ekran ızgarasında büyük simge, altında adı. */
    private void karo(LinearLayout s, int simge, String ad, String alt, View.OnClickListener t) {
        LinearLayout k = new LinearLayout(this);
        k.setOrientation(LinearLayout.VERTICAL);
        k.setGravity(Gravity.CENTER_HORIZONTAL);
        k.setPadding(0, Gor.dp(this, 8), 0, Gor.dp(this, 6));
        k.addView(Gor.renkli(this, simge, 66));
        TextView y = Gor.yazi(this, ad, 13, R.color.yazi, true);
        y.setSingleLine(true);
        y.setEllipsize(TextUtils.TruncateAt.END);
        k.addView(y, Gor.yer(this, -2, 0, 0, 5));
        if (alt != null) k.addView(Gor.yazi(this, alt, 12, R.color.soluk, false), new LinearLayout.LayoutParams(-2, -2));
        k.setContentDescription(alt == null ? ad : ad + ", " + alt);
        k.setBackground(Gor.basilir(this, R.color.zemin, 22));
        k.setOnClickListener(t);
        s.addView(k, new LinearLayout.LayoutParams(0, -2, 1));
    }

    private void surenleriCiz() {
        StringBuilder iz = new StringBuilder();
        for (Is i : Is.HEPSI) iz.append(i.no).append(i.durum).append(i.yuzde).append(i.bilgi).append(i.ad);
        if (iz.toString().equals(sonIz)) return;
        sonIz = iz.toString();
        suren.removeAllViews();
        for (Is i : Is.HEPSI) {
            if (!i.canli() && i.durum != Is.HATA) continue;
            LinearLayout k = kart();
            k.setOrientation(LinearLayout.HORIZONTAL);
            k.setGravity(Gravity.CENTER_VERTICAL);
            k.setPadding(Gor.dp(this, 14), Gor.dp(this, 10), Gor.dp(this, 4), Gor.dp(this, 10));
            LinearLayout m = new LinearLayout(this);
            m.setOrientation(LinearLayout.VERTICAL);
            TextView ad = Gor.yazi(this, i.ad, 15, R.color.yazi, true);
            ad.setMaxLines(2);
            ad.setEllipsize(TextUtils.TruncateAt.END);
            m.addView(ad);
            boolean hata = i.durum == Is.HATA;
            m.addView(Gor.yazi(this, hata ? i.bilgi : Bicim.ad(i.tur) + " · " + i.bilgi, 13, hata ? R.color.hata : R.color.soluk, false));
            if (i.durum == Is.SURUYOR) {
                ProgressBar c = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
                c.setIndeterminate(i.yuzde < 0);
                c.setProgress(Math.max(0, i.yuzde));
                m.addView(c);
            }
            k.addView(m, Gor.yer(this, 0, 1, 0, 0));
            if (hata) k.addView(Gor.simgeDugme(this, R.drawable.i_yinele, R.color.vurgu, "Yeniden dene", v -> { Is.HEPSI.remove(i); IndirmeServisi.baslat(this, i.adres, i.tur); }));
            k.addView(Gor.simgeDugme(this, R.drawable.i_kapat, R.color.soluk, hata ? "Listeden kaldır" : "İndirmeyi iptal et",
                    v -> { if (i.canli()) IndirmeServisi.iptal(this, i); else Is.HEPSI.remove(i); izle(); }));
            suren.addView(k, Gor.yer(this, -1, 0, 0, 10));
        }
    }

    private boolean yapistir() {
        ClipData c = getSystemService(ClipboardManager.class).getPrimaryClip();
        String a = c == null || c.getItemCount() == 0 ? null : Is.baglanti(String.valueOf(c.getItemAt(0).coerceToText(this)));
        if (a == null) { uyar("Panoda bağlantı yok."); return false; }
        kutu.setText(a);
        kutu.setSelection(a.length());
        return true;
    }

    private void indir() {
        String m = kutu.getText().toString().trim();
        if (!m.isEmpty() && !m.contains("://") && m.contains(".") && !m.contains(" ")) m = "https://" + m;
        String a = Is.baglanti(m);
        if (a == null) { uyar("Geçerli bir bağlantı yaz."); return; }
        kutu.setText("");
        startActivity(new Intent(this, Paylas.class).putExtra(Intent.EXTRA_TEXT, a).putExtra("sor", true));
    }

    private void uyar(String s) { Toast.makeText(this, s, Toast.LENGTH_SHORT).show(); }

    // ---- Dosyalar ----

    private View dosyaSayfasi() {
        LinearLayout p = dikey();
        p.setPadding(p.getPaddingLeft(), p.getPaddingTop(), p.getPaddingRight(), 0);
        LinearLayout b = new LinearLayout(this);
        b.setGravity(Gravity.CENTER_VERTICAL);
        b.addView(Gor.yazi(this, "Dosyalar", 26, R.color.yazi, true), Gor.yer(this, 0, 1, 0, 0));
        b.addView(Gor.simgeDugme(this, R.drawable.i_sirala, R.color.yazi, "Sırala", v -> {
            PopupMenu m = new PopupMenu(this, v);
            for (int n = 0; n < SIRALAMA.length; n++) m.getMenu().add(1, n, n, SIRALAMA[n]).setCheckable(true).setChecked(n == sira);
            m.getMenu().setGroupCheckable(1, true, true);
            m.setOnMenuItemClickListener(o -> { sira = o.getItemId(); suz(); return true; });
            m.show();
        }));
        p.addView(b);
        LinearLayout a = new LinearLayout(this);
        a.setGravity(Gravity.CENTER_VERTICAL);
        a.setBackground(Gor.kutu(this, R.color.kart, 26));
        a.addView(Gor.simge(this, R.drawable.i_ara, R.color.soluk, 44, 11));
        EditText e = girdi("Dosyalarda ara", 0, EditorInfo.IME_ACTION_SEARCH);
        e.setPadding(0, 0, Gor.dp(this, 12), 0);
        e.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int x, int y, int z) { }
            @Override public void onTextChanged(CharSequence s, int x, int y, int z) { }
            @Override public void afterTextChanged(Editable s) { aranan = s.toString().trim().toLowerCase(TR); suz(); }
        });
        a.addView(e, new LinearLayout.LayoutParams(0, -2, 1));
        p.addView(a, Gor.yer(this, -1, 0, 0, 8));
        HorizontalScrollView h = new HorizontalScrollView(this);
        h.setHorizontalScrollBarEnabled(false);
        cipler = new LinearLayout(this);
        h.addView(cipler);
        p.addView(h, Gor.yer(this, -1, 0, 0, 10));

        FrameLayout f = new FrameLayout(this);
        ListView l = new ListView(this);
        l.setDivider(null);
        l.setSelector(new android.graphics.drawable.ColorDrawable(0));
        l.setVerticalScrollBarEnabled(false);
        liste = new Liste();
        l.setAdapter(liste);
        bos = Gor.yazi(this, "", 15, R.color.soluk, false);
        bos.setGravity(Gravity.CENTER);
        f.addView(l);
        f.addView(bos, new FrameLayout.LayoutParams(-1, -1));
        l.setEmptyView(bos);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, 0, 1);
        lp.topMargin = Gor.dp(this, 6);
        p.addView(f, lp);
        return p;
    }

    private void ciplerCiz() {
        int[] sayi = new int[5];
        for (Dosyalar.Dosya d : dosyalar) { sayi[d.tur]++; sayi[0]++; }
        cipler.removeAllViews();
        for (int n = 0; n < 5; n++) {
            int t = n;
            TextView c = Gor.cip(this, Dosyalar.ADLAR[n] + " " + sayi[n], n == tur, v -> { tur = t; ciplerCiz(); suz(); });
            if (n != tur) c.setBackground(Gor.basilir(this, R.color.kart, 22));
            cipler.addView(c, Gor.yer(this, -2, 0, n == 0 ? 0 : 8, 0));
        }
    }

    private void suz() {
        gorunen.clear();
        for (Dosyalar.Dosya d : dosyalar)
            if ((tur == 0 || d.tur == tur) && (aranan.isEmpty() || d.ad.toLowerCase(TR).contains(aranan))) gorunen.add(d);
        if (sira == 1) { java.text.Collator c = java.text.Collator.getInstance(TR); gorunen.sort((x, y) -> c.compare(x.ad, y.ad)); }
        if (sira == 2) gorunen.sort((x, y) -> Long.compare(y.boy, x.boy));
        bos.setText(aranan.isEmpty() ? "Burada henüz dosya yok." : "\"" + aranan + "\" bulunamadı.");
        liste.notifyDataSetChanged();
    }

    private class Liste extends BaseAdapter {
        @Override public int getCount() { return gorunen.size(); }
        @Override public Object getItem(int n) { return gorunen.get(n); }
        @Override public long getItemId(int n) { return n; }
        @Override public View getView(int n, View v, ViewGroup g) { v = satir(v); doldur(v, gorunen.get(n)); return v; }
    }

    private static class Tutucu { ImageView resim; TextView ad, bilgi; View menu; Dosyalar.Dosya dosya; }

    private View satir(View eski) {
        if (eski != null) return eski;
        Tutucu t = new Tutucu();
        LinearLayout k = new LinearLayout(this);
        k.setGravity(Gravity.CENTER_VERTICAL);
        k.setPadding(Gor.dp(this, 10), Gor.dp(this, 8), 0, Gor.dp(this, 8));
        k.setBackground(Gor.basilir(this, R.color.zemin, 14));
        FrameLayout r = new FrameLayout(this);
        t.resim = new ImageView(this);
        r.addView(t.resim, new FrameLayout.LayoutParams(-1, -1));
        k.addView(r, new LinearLayout.LayoutParams(Gor.dp(this, 48), Gor.dp(this, 48)));
        LinearLayout m = new LinearLayout(this);
        m.setOrientation(LinearLayout.VERTICAL);
        t.ad = Gor.yazi(this, "", 15, R.color.yazi, true);
        t.ad.setSingleLine(true);
        t.ad.setEllipsize(TextUtils.TruncateAt.MIDDLE);
        t.bilgi = Gor.yazi(this, "", 13, R.color.soluk, false);
        m.addView(t.ad);
        m.addView(t.bilgi);
        k.addView(m, Gor.yer(this, 0, 1, 12, 0));
        t.menu = Gor.simgeDugme(this, R.drawable.i_menu, R.color.soluk, "Seçenekler", v -> menu(v, t.dosya));
        k.addView(t.menu);
        k.setOnClickListener(v -> ac(t.dosya));
        k.setOnLongClickListener(v -> { menu(t.menu, t.dosya); return true; });
        k.setTag(t);
        return k;
    }

    private void doldur(View v, Dosyalar.Dosya d) {
        Tutucu t = (Tutucu) v.getTag();
        t.dosya = d;
        t.ad.setText(d.ad);
        t.bilgi.setText(d.uzanti() + " · " + Dosyalar.boy(d.boy) + " · " + DateUtils.formatDateTime(this, d.zaman, DateUtils.FORMAT_SHOW_DATE | DateUtils.FORMAT_ABBREV_MONTH));
        t.resim.setImageResource(Dosyalar.simge(d));
        t.resim.setBackground(Gor.kutu(this, android.R.color.transparent, 12)); // kapağın köşelerini yuvarlar
        t.resim.setScaleType(ImageView.ScaleType.FIT_CENTER);
        t.resim.setClipToOutline(true);
        if (Build.VERSION.SDK_INT < 29 || d.tur == Dosyalar.DIGER) return;
        String anahtar = d.adres + "/" + d.boy;
        Bitmap b = kapaklar.get(anahtar);
        if (b != null) { kapak(t.resim, b); return; }
        if (arka.isShutdown()) return;
        arka.execute(() -> {
            if (t.dosya != d) return; // satır bu arada başka dosyaya geçti
            try {
                int p = Gor.dp(this, 48);
                Bitmap y = getContentResolver().loadThumbnail(d.adres, new Size(p, p), null);
                kapaklar.put(anahtar, y);
                runOnUiThread(() -> { if (t.dosya == d) kapak(t.resim, y); });
            } catch (java.io.IOException | RuntimeException e) { /* kapağı olmayan dosyada tür simgesi kalır */ }
        });
    }

    private static void kapak(ImageView v, Bitmap b) {
        v.setImageTintList(null);
        v.setPadding(0, 0, 0, 0);
        v.setScaleType(ImageView.ScaleType.CENTER_CROP);
        v.setImageBitmap(b);
    }

    private void menu(View v, Dosyalar.Dosya d) {
        PopupMenu m = new PopupMenu(this, v);
        String[] s = {"Aç", "Paylaş", "Yeniden adlandır", "Sil"};
        int[] sm = {R.drawable.i_ac, R.drawable.i_paylas, R.drawable.i_adla, R.drawable.i_sil};
        for (int n = 0; n < s.length; n++) {
            android.view.MenuItem o = m.getMenu().add(0, n, n, s[n]).setIcon(sm[n]);
            if (Build.VERSION.SDK_INT >= 26) o.setIconTintList(android.content.res.ColorStateList.valueOf(getColor(n == 3 ? R.color.hata : R.color.yazi)));
        }
        if (Build.VERSION.SDK_INT >= 29) m.setForceShowIcon(true);
        m.setOnMenuItemClickListener(o -> {
            switch (o.getItemId()) {
                case 0: ac(d); break;
                case 1:
                    Intent p = new Intent(Intent.ACTION_SEND).setType(d.mime).putExtra(Intent.EXTRA_STREAM, d.adres).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    p.setClipData(ClipData.newRawUri("", d.adres));
                    startActivity(Intent.createChooser(p, null));
                    break;
                case 2: adla(d); break;
                default:
                    new AlertDialog.Builder(this).setTitle("Dosya silinsin mi?").setMessage(d.ad + "\n\nTelefondan kalıcı olarak silinir.")
                            .setNegativeButton("Vazgeç", null)
                            .setPositiveButton("Sil", (x, y) -> { if (!Dosyalar.sil(this, d)) uyar("Dosya silinemedi."); yenile(); }).show();
            }
            return true;
        });
        m.show();
    }

    private void adla(Dosyalar.Dosya d) {
        int n = d.ad.lastIndexOf('.');
        String uzanti = n > 0 ? d.ad.substring(n) : "";
        EditText e = new EditText(this);
        e.setSingleLine(true);
        e.setText(n > 0 ? d.ad.substring(0, n) : d.ad);
        e.selectAll();
        FrameLayout f = new FrameLayout(this);
        f.setPadding(Gor.dp(this, 20), Gor.dp(this, 8), Gor.dp(this, 20), 0);
        f.addView(e);
        new AlertDialog.Builder(this).setTitle("Yeniden adlandır").setView(f).setNegativeButton("Vazgeç", null).setPositiveButton("Kaydet", (x, y) -> {
            String a = e.getText().toString().replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_").trim();
            if (a.isEmpty() || (a + uzanti).equals(d.ad)) return;
            if (!Dosyalar.adla(this, d, a + uzanti)) uyar("Bu ad verilemedi; aynı adda dosya olabilir.");
            yenile();
        }).show();
    }

    private void ac(Dosyalar.Dosya d) {
        try { startActivity(IndirmeServisi.acma(d.adres, d.mime)); }
        catch (ActivityNotFoundException | SecurityException e) { uyar("Bu dosyayı açacak uygulama bulunamadı."); }
    }

    // ---- Ayarlar ----

    private View ayarSayfasi() {
        LinearLayout p = dikey();
        p.addView(Gor.yazi(this, "Ayarlar", 26, R.color.yazi, true));
        LinearLayout k = grup(p, "Görünüm");
        gorunumSatiri(k);

        k = grup(p, "İndirme");
        secim = satir(k, R.drawable.i_paylasinca, "Paylaşınca", v -> secimSor());
        wifiSatiri(k);
        if (!Surum.MAGAZA) {
            motor = satir(k, R.drawable.i_motor, "İndirme motorunu yenile", v -> motoruYenile());
            motorYaz();
        }
        satir(k, R.drawable.i_klasor, "Dosyaların yeri", null).setText("Müzik, Filmler, Resimler ve İndirilenler içindeki Indirici klasörleri");

        if (Surum.MAGAZA) {
            k = grup(p, "Premium");
            premium = satir(k, R.drawable.i_odul, "Premium", v -> Surum.premiumAc(this));
            satir(k, R.drawable.i_reklam, "Reklam tercihleri", v -> Surum.reklamTercihi(this)).setText("Kişiselleştirilmiş reklam iznini değiştir");
        }

        k = grup(p, "Hakkında");
        satir(k, R.drawable.i_bilgi, getString(R.string.ad), null).setText("Sürüm " + surum());
        satir(k, R.drawable.i_kitap, "Tanıtım ve kullanım kılavuzu", v -> Metin.ac(this, "tanitim", "Kullanım kılavuzu")).setText("Özellikler, adım adım kullanım, ayarlar ve sorun giderme");
        satir(k, R.drawable.i_forum, "Forum konusu", v -> baglan(KONU)).setText("Ayrıntılı tanıtım, kullanım, soru ve öneriler");
        satir(k, R.drawable.i_kisi, "Geliştirici", v -> baglan(SITE)).setText("HCaN\nwww.tkbilgin.com");
        satir(k, R.drawable.i_posta, "E-posta", v -> baglan("mailto:" + EPOSTA + "?subject=" + android.net.Uri.encode(getString(R.string.ad) + " " + surum()))).setText(EPOSTA);
        satir(k, R.drawable.i_kalkan, "Gizlilik politikası", v -> Metin.ac(this, "gizlilik", "Gizlilik politikası")).setText("Hangi bilgiler kullanılır, hangileri kullanılmaz");
        satir(k, R.drawable.i_kosul, "Kullanım koşulları", v -> Metin.ac(this, "kosullar", "Kullanım koşulları")).setText("Yalnızca indirme hakkın olan içerikleri indir");
        satir(k, R.drawable.i_kod, "Açık kaynak lisansları", v -> Metin.ac(this, "lisanslar", "Açık kaynak lisansları")).setText("yt-dlp, FFmpeg, youtubedl-android, Fluent Icons");
        return kaydir(p);
    }

    private LinearLayout grup(LinearLayout p, String baslik) {
        p.addView(Gor.yazi(this, baslik, 14, R.color.soluk, true), Gor.yer(this, -1, 0, 8, 20));
        LinearLayout k = kart();
        k.setPadding(0, Gor.dp(this, 4), 0, Gor.dp(this, 4));
        k.setClipToOutline(true);
        p.addView(k, Gor.yer(this, -1, 0, 0, 8));
        return k;
    }

    /** Ayar satırı: renkli simge, başlık, açıklama. */
    private TextView satir(LinearLayout k, int simge, String baslik, View.OnClickListener t) {
        if (k.getChildCount() > 0) {
            View c = new View(this);
            c.setBackgroundColor(getColor(R.color.cizgi));
            LinearLayout.LayoutParams cp = new LinearLayout.LayoutParams(-1, Math.max(1, Gor.dp(this, .7f)));
            cp.setMargins(Gor.dp(this, 74), 0, Gor.dp(this, 16), 0);
            k.addView(c, cp);
        }
        LinearLayout s = new LinearLayout(this);
        s.setGravity(Gravity.CENTER_VERTICAL);
        s.setPadding(Gor.dp(this, 16), Gor.dp(this, 11), Gor.dp(this, 16), Gor.dp(this, 11));
        s.setMinimumHeight(Gor.dp(this, 62));
        s.addView(Gor.renkli(this, simge, 42));
        LinearLayout m = new LinearLayout(this);
        m.setOrientation(LinearLayout.VERTICAL);
        m.addView(Gor.yazi(this, baslik, 16, R.color.yazi, true));
        TextView y = Gor.yazi(this, "", 13, R.color.soluk, false);
        m.addView(y);
        s.addView(m, Gor.yer(this, 0, 1, 14, 0));
        if (t != null) { s.setBackground(Gor.basilir(this, R.color.kart, 0)); s.setOnClickListener(t); }
        k.addView(s);
        return y;
    }

    private void gorunumSatiri(LinearLayout k) {
        String[] ad = {"Telefonla aynı", "Aydınlık", "Karanlık"};
        int g = gorunum(this);
        satir(k, R.drawable.i_tema, "Tema", null).setText(ad[g]);
        LinearLayout s = new LinearLayout(this);
        s.setPadding(Gor.dp(this, 16), 0, Gor.dp(this, 16), Gor.dp(this, 12));
        for (int n = 0; n < 3; n++) {
            int hedef = n;
            TextView c = Gor.cip(this, ad[n], n == g, v -> { if (hedef != gorunum(this)) gorunumSec(hedef); });
            c.setPadding(0, 0, 0, 0);
            s.addView(c, Gor.yer(this, 0, n == 0 ? 1.3f : 1, n == 0 ? 0 : 6, 0));
        }
        k.addView(s);
    }

    private void wifiSatiri(LinearLayout k) {
        TextView y = satir(k, R.drawable.i_wifi, "Yalnızca Wi-Fi ile indir", null);
        y.setText("Mobil verin harcanmaz");
        LinearLayout s = (LinearLayout) k.getChildAt(k.getChildCount() - 1);
        Switch a = new Switch(this);
        a.setChecked(Uygulama.ayar(this).getBoolean("wifi", false));
        a.setContentDescription("Yalnızca Wi-Fi ile indir");
        a.setMinHeight(Gor.dp(this, 48));
        a.setOnCheckedChangeListener((v, acik) -> Uygulama.ayar(this).edit().putBoolean("wifi", acik).apply());
        s.addView(a);
        s.setBackground(Gor.basilir(this, R.color.kart, 0));
        s.setOnClickListener(v -> a.toggle());
    }

    private String surum() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
        catch (android.content.pm.PackageManager.NameNotFoundException e) { throw new IllegalStateException(e); }
    }

    private void baglan(String adres) {
        android.net.Uri u = android.net.Uri.parse(adres);
        try { startActivity(new Intent(adres.startsWith("mailto:") ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, u)); }
        catch (ActivityNotFoundException e) { uyar(adres.startsWith("mailto:") ? "E-posta uygulaması bulunamadı: " + EPOSTA : "Tarayıcı bulunamadı."); }
    }

    private void premiumYaz() {
        if (premium != null) premium.setText(Surum.premium(this) ? "Etkin. Desteğin için teşekkürler." : "Reklamları kaldır, 4K video ve kayıpsız sesi aç");
    }

    private void secimYaz() {
        String h = Bicim.gecerli(Uygulama.ayar(this).getString("hep", null));
        secim.setText(h == null ? "Her seferinde tür sorulur" : "Sormadan iner: " + Bicim.ad(h));
    }

    private void secimSor() {
        String h = Bicim.gecerli(Uygulama.ayar(this).getString("hep", null)), son = Bicim.gecerli(Uygulama.ayar(this).getString("sonTur", null));
        List<String> l = new ArrayList<>();
        l.add(null);
        for (String s : new String[]{Bicim.VARSAYILAN, "video:mp4:0", "video:mp4:1080", Bicim.DOSYA, son, h}) if (s != null && Bicim.acik(this, s) && !l.contains(s)) l.add(s);
        String[] adlar = new String[l.size()];
        for (int n = 0; n < adlar.length; n++) adlar[n] = l.get(n) == null ? "Her seferinde sor" : Bicim.ad(l.get(n));
        new AlertDialog.Builder(this).setTitle("Paylaşınca").setSingleChoiceItems(adlar, Math.max(0, l.indexOf(h)), (d, n) -> {
            Uygulama.ayar(this).edit().putString("hep", l.get(n)).apply();
            secimYaz();
            d.dismiss();
        }).show();
    }

    private void motorYaz() {
        String v = YoutubeDL.INSTANCE.versionName(this);
        motor.setText(v == null ? "Haftada bir, yalnızca Wi-Fi'deyken yenilenir" : "Sürüm " + v + ", haftada bir Wi-Fi'deyken yenilenir");
    }

    private void motoruYenile() {
        for (Is i : Is.HEPSI) if (i.canli()) { uyar("Önce indirme bitsin."); return; }
        motor.setText("Denetleniyor…");
        new Thread(() -> {
            String s;
            try { s = Uygulama.motoruYenile(this, true) ? "Motor yenilendi." : "Motor zaten güncel."; }
            catch (Exception e) { s = "Yenilenemedi, internet bağlantını denetle."; }
            String sonuc = s;
            runOnUiThread(() -> { motorYaz(); uyar(sonuc); });
        }).start();
    }
}
