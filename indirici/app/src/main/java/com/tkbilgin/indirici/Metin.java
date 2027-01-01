package com.tkbilgin.indirici;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.text.Html;
import android.text.TextUtils;
import android.text.method.LinkMovementMethod;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;

/** Uygulamayla gelen metinler (assets/*.md): tanıtım, gizlilik, koşullar, lisanslar. İnternet istemez. */
public class Metin extends Ekran {
    static void ac(Context c, String dosya, String baslik) {
        c.startActivity(new Intent(c, Metin.class).putExtra("dosya", dosya).putExtra("baslik", baslik));
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        String baslik = getIntent().getStringExtra("baslik");
        setTitle(baslik);
        LinearLayout kok = new LinearLayout(this);
        kok.setOrientation(LinearLayout.VERTICAL);
        kok.setBackgroundColor(getColor(R.color.zemin));
        LinearLayout ust = new LinearLayout(this);
        ust.setGravity(Gravity.CENTER_VERTICAL);
        ust.setPadding(Gor.dp(this, 6), Gor.dp(this, 6), Gor.dp(this, 16), Gor.dp(this, 6));
        ust.addView(Gor.simgeDugme(this, R.drawable.i_kapat, R.color.yazi, "Geri", v -> finish()));
        ust.addView(Gor.yazi(this, baslik, 20, R.color.yazi, true), Gor.yer(this, 0, 1, 6, 0));
        kok.addView(ust);

        LinearLayout p = new LinearLayout(this);
        p.setOrientation(LinearLayout.VERTICAL);
        p.setPadding(Gor.dp(this, 20), Gor.dp(this, 4), Gor.dp(this, 20), Gor.dp(this, 32));
        for (String s : oku(getIntent().getStringExtra("dosya")).split("\n")) satir(p, s.trim());
        ScrollView k = new ScrollView(this);
        k.addView(p);
        kok.addView(k, new LinearLayout.LayoutParams(-1, 0, 1));
        Gor.kenar(kok, true);
        setContentView(kok);
    }

    /** {p} yalnız Premium, {m} yalnız mağaza sürümünde, {f} yalnız forum konusunda görünen satırdır. */
    private void satir(LinearLayout p, String s) {
        if (s.startsWith("{f}") || s.startsWith(Surum.MAGAZA ? "{p}" : "{m}")) return;
        if (s.startsWith("{p}") || s.startsWith("{m}")) s = s.substring(3);
        if (s.isEmpty()) return;
        s = s.replace("{ad}", getString(R.string.ad));
        boolean h1 = s.startsWith("# "), h2 = s.startsWith("## ");
        if (h1 || h2) {
            TextView t = Gor.yazi(this, s.substring(h1 ? 2 : 3), h1 ? 24 : 18, R.color.yazi, true);
            if (android.os.Build.VERSION.SDK_INT >= 28) t.setAccessibilityHeading(true);
            p.addView(t, Gor.yer(this, -1, 0, 0, h1 ? 8 : 24));
            return;
        }
        String isaret = s.startsWith("- ") ? "•" : s.matches("\\d+\\. .*") ? s.substring(0, s.indexOf(' ')) : null;
        if (isaret != null) s = s.substring(s.indexOf(' ') + 1);
        TextView t = Gor.yazi(this, "", 16, R.color.yazi, false);
        t.setText(Html.fromHtml(TextUtils.htmlEncode(s).replaceAll("\\*\\*(.+?)\\*\\*", "<b>$1</b>")
                .replaceAll("\\[(.+?)]\\((.+?)\\)", "<a href=\"$2\">$1</a>"), Html.FROM_HTML_MODE_LEGACY));
        t.setLineSpacing(0, 1.25f);
        t.setLinkTextColor(getColor(R.color.vurgu));
        if (t.getUrls().length > 0) t.setMovementMethod(LinkMovementMethod.getInstance());
        if (isaret == null) { p.addView(t, Gor.yer(this, -1, 0, 0, 8)); return; }
        LinearLayout k = new LinearLayout(this);
        TextView i = Gor.yazi(this, isaret, 16, R.color.vurgu, true);
        i.setLineSpacing(0, 1.25f);
        k.addView(i, new LinearLayout.LayoutParams(Gor.dp(this, 24), -2));
        k.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
        p.addView(k, Gor.yer(this, -1, 0, 0, 6));
    }

    private String oku(String dosya) {
        try (InputStream g = getAssets().open(dosya + ".md")) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] t = new byte[8192];
            for (int n; (n = g.read(t)) > 0; ) o.write(t, 0, n);
            return o.toString("UTF-8");
        } catch (IOException e) { throw new IllegalStateException(e); }
    }
}
