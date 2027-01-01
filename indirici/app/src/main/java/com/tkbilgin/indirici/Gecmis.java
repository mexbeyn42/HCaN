package com.tkbilgin.indirici;

import android.content.Context;
import android.net.Uri;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Biten son indirmeler; uygulama kapanıp açılınca liste boş kalmasın diye saklanır. */
class Gecmis {
    private static final int SINIR = 50;
    private static boolean yuklendi;

    static synchronized void yukle(Context c) {
        if (yuklendi) return;
        yuklendi = true;
        JSONArray d = oku(c);
        for (int n = 0; n < d.length(); n++) {
            JSONObject o = d.optJSONObject(n);
            if (o == null) continue;
            Uri u = o.isNull("dosya") ? null : Uri.parse(o.optString("dosya"));
            boolean var = false;
            for (Is x : Is.HEPSI) if (u != null && u.equals(x.dosya)) var = true;
            if (var) continue;
            Is i = new Is(o.optString("adres"), o.optString("tur"));
            i.ad = o.optString("ad"); i.bilgi = o.optString("bilgi"); i.mime = o.optString("mime");
            i.dosya = u; i.durum = Is.BITTI;
            Is.HEPSI.add(i);
        }
    }

    static synchronized void ekle(Context c, Is i) {
        try {
            JSONArray eski = oku(c), yeni = new JSONArray();
            yeni.put(new JSONObject().put("adres", i.adres).put("tur", i.tur).put("ad", i.ad).put("bilgi", i.bilgi)
                    .put("mime", i.mime).put("dosya", i.dosya == null ? JSONObject.NULL : i.dosya.toString()));
            for (int n = 0; n < eski.length() && n < SINIR - 1; n++) yeni.put(eski.get(n));
            Uygulama.ayar(c).edit().putString("gecmis", yeni.toString()).apply();
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }

    static synchronized void temizle(Context c) {
        Uygulama.ayar(c).edit().remove("gecmis").apply();
        Is.HEPSI.removeIf(i -> !i.canli());
    }

    private static JSONArray oku(Context c) {
        try { return new JSONArray(Uygulama.ayar(c).getString("gecmis", "[]")); } catch (JSONException e) { return new JSONArray(); }
    }
}
