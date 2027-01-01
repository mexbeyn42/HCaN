package com.tkbilgin.indirici;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.pm.PackageManager;
import android.content.res.ColorStateList;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.os.Build;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;

/** Ekranların ortak yapı taşları ve izin isteme. */
class Gor {
    static int dp(Context c, float d) { return Math.round(d * c.getResources().getDisplayMetrics().density); }

    static TextView yazi(Context c, String s, float boy, int renk, boolean kalin) {
        TextView t = new TextView(c);
        t.setText(s);
        t.setTextSize(boy);
        t.setTextColor(c.getColor(renk));
        if (kalin) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    static GradientDrawable kutu(Context c, int renk, float kose) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(c.getColor(renk));
        g.setCornerRadius(dp(c, kose));
        return g;
    }

    static TextView dugme(Context c, String s, boolean ana, View.OnClickListener t) {
        TextView d = yazi(c, s, 16, ana ? R.color.vurguYazi : R.color.yazi, true);
        d.setGravity(Gravity.CENTER);
        d.setMinHeight(dp(c, 52));
        d.setPadding(dp(c, 14), dp(c, 8), dp(c, 14), dp(c, 8));
        GradientDrawable z = kutu(c, ana ? R.color.vurgu : R.color.alan, 26);
        d.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33808080), z, null));
        d.setOnClickListener(t);
        d.setAccessibilityDelegate(new View.AccessibilityDelegate() {
            @Override public void onInitializeAccessibilityNodeInfo(View v, android.view.accessibility.AccessibilityNodeInfo n) {
                super.onInitializeAccessibilityNodeInfo(v, n);
                n.setClassName("android.widget.Button");
            }
        });
        return d;
    }

    static android.graphics.drawable.Drawable basilir(Context c, int renk, float kose) {
        return new RippleDrawable(ColorStateList.valueOf(0x22808080), kutu(c, renk, kose), kutu(c, renk, kose));
    }

    static ImageView simge(Context c, int kaynak, int renk, int boy, int ic) {
        ImageView v = new ImageView(c);
        v.setImageResource(kaynak);
        if (renk != 0) v.setImageTintList(ColorStateList.valueOf(c.getColor(renk)));
        v.setPadding(dp(c, ic), dp(c, ic), dp(c, ic), dp(c, ic));
        v.setLayoutParams(new LinearLayout.LayoutParams(dp(c, boy), dp(c, boy)));
        return v;
    }

    static ImageView simgeDugme(Context c, int kaynak, int renk, String aciklama, View.OnClickListener t) {
        ImageView v = simge(c, kaynak, renk, 48, 12);
        v.setContentDescription(aciklama);
        v.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33808080), null, kutu(c, renk, 24)));
        v.setOnClickListener(t);
        return v;
    }

    /** Kendi renkleriyle çizilen simge. */
    static ImageView renkli(Context c, int kaynak, int boy) { return simge(c, kaynak, 0, boy, 0); }

    /** Dosya listesindeki kapak boyunda, yumuşak karede renkli simge. */
    static ImageView karo(Context c, int kaynak, int boy) {
        ImageView v = simge(c, kaynak, 0, boy, Math.round(boy * .17f));
        v.setBackground(kutu(c, R.color.alan, boy * .3f));
        return v;
    }

    /** Seçilebilir küçük düğme. */
    static TextView cip(Context c, String s, boolean secili, View.OnClickListener t) {
        TextView d = dugme(c, s, secili, t);
        d.setTextSize(14);
        d.setMinHeight(dp(c, 44));
        d.setBackground(basilir(c, secili ? R.color.vurgu : R.color.alan, 22));
        d.setSelected(secili);
        return d;
    }

    static LinearLayout.LayoutParams yer(Context c, int en, float agirlik, int sol, int ust) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(en, LinearLayout.LayoutParams.WRAP_CONTENT, agirlik);
        p.setMargins(dp(c, sol), dp(c, ust), 0, 0);
        return p;
    }

    /** Sistem çubuklarının ve klavyenin altında kalmamak için kenar boşluğu. */
    static void kenar(View v, boolean ustDe) { kenar(v, ustDe, null); }

    /** altta: gezinme çubuğunun altına kadar boyanacak menü. */
    static void kenar(View v, boolean ustDe, View altta) {
        int l = v.getPaddingLeft(), t = v.getPaddingTop(), r = v.getPaddingRight(), b = v.getPaddingBottom();
        v.setOnApplyWindowInsetsListener((x, w) -> {
            int ust, alt, sol, sag;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                ust = i.top; alt = i.bottom; sol = i.left; sag = i.right;
            } else {
                ust = w.getSystemWindowInsetTop(); alt = w.getSystemWindowInsetBottom();
                sol = w.getSystemWindowInsetLeft(); sag = w.getSystemWindowInsetRight();
            }
            if (altta != null) {
                int cubuk = Build.VERSION.SDK_INT >= 30 ? w.getInsets(WindowInsets.Type.systemBars()).bottom : alt;
                altta.setPadding(0, 0, 0, Math.min(cubuk, alt));
                alt = Math.max(0, alt - cubuk);
            }
            x.setPadding(l + sol, t + (ustDe ? ust : 0), r + sag, b + alt);
            return w;
        });
    }

    /** Eksik izin varsa ister ve true döner. */
    static boolean izinIste(Activity a) {
        List<String> l = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= 33) ekle(a, l, Manifest.permission.POST_NOTIFICATIONS);
        if (Build.VERSION.SDK_INT <= 28) ekle(a, l, Manifest.permission.WRITE_EXTERNAL_STORAGE);
        if (l.isEmpty()) return false;
        a.requestPermissions(l.toArray(new String[0]), 1);
        return true;
    }

    private static void ekle(Activity a, List<String> l, String izin) {
        if (a.checkSelfPermission(izin) != PackageManager.PERMISSION_GRANTED) l.add(izin);
    }
}
