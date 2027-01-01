package com.tkbilgin.indirici;

import android.app.Activity;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.util.Log;
import android.widget.Toast;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import java.security.KeyFactory;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;

/** Google Play'den tek seferlik "premium" ürününün satın alınması, doğrulanması ve geri yüklenmesi. */
class Satis {
    static final String URUN = "premium";
    private static Satis tek;

    private final Context c;
    private final Handler ana = new Handler(Looper.getMainLooper());
    private final BillingClient istemci;
    private final Map<Activity, Runnable> dinleyen = new WeakHashMap<>();
    private volatile ProductDetails urun;
    private boolean baglaniyor;

    static Satis al(Context c) {
        if (tek == null) tek = new Satis(c.getApplicationContext());
        return tek;
    }

    static boolean premium(Context c) { return Uygulama.ayar(c).getBoolean("premium", false); }

    private Satis(Context c) {
        this.c = c;
        istemci = BillingClient.newBuilder(c).setListener((r, l) -> {
            int k = r.getResponseCode();
            if (k == BillingClient.BillingResponseCode.OK && l != null) isle(l, false);
            else if (k == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) sorgula();
            else if (k != BillingClient.BillingResponseCode.USER_CANCELED) uyar("Satın alma tamamlanamadı. Biraz sonra yeniden dene.");
        }).enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).build();
    }

    void dinle(Activity a, Runnable r) { dinleyen.put(a, r); }
    void birak(Activity a) { dinleyen.remove(a); }
    private void haberVer() { ana.post(() -> { for (Runnable r : new java.util.ArrayList<>(dinleyen.values())) r.run(); }); }
    private void uyar(String s) { ana.post(() -> Toast.makeText(c, s, Toast.LENGTH_LONG).show()); }

    /** Play'e bağlanır; sahip olunan satın almaları ve güncel fiyatı getirir. Ana iş parçacığında çağrılır. */
    void sorgula() {
        if (istemci.isReady()) { satinAlmalar(null); fiyatGetir(); return; }
        if (baglaniyor) return;
        baglaniyor = true;
        istemci.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                ana.post(() -> baglaniyor = false);
                if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) { satinAlmalar(null); fiyatGetir(); }
                else Log.i("Indirici", "satın alma kapalı: " + r.getDebugMessage());
            }
            @Override public void onBillingServiceDisconnected() { ana.post(() -> baglaniyor = false); }
        });
    }

    private void satinAlmalar(Runnable sonra) {
        istemci.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r, l) -> {
            if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) isle(l, true);
            if (sonra != null) ana.post(sonra);
        });
    }

    private void fiyatGetir() {
        if (urun != null) return;
        QueryProductDetailsParams p = QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(
                QueryProductDetailsParams.Product.newBuilder().setProductId(URUN).setProductType(BillingClient.ProductType.INAPP).build())).build();
        istemci.queryProductDetailsAsync(p, (r, s) -> {
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK || s.getProductDetailsList().isEmpty()) return;
            urun = s.getProductDetailsList().get(0);
            haberVer();
        });
    }

    String fiyat() {
        ProductDetails u = urun;
        return u == null || u.getOneTimePurchaseOfferDetails() == null ? null : u.getOneTimePurchaseOfferDetails().getFormattedPrice();
    }

    void satinAl(Activity a) {
        ProductDetails u = urun;
        if (u == null || !istemci.isReady()) {
            sorgula();
            uyar("Google Play'e ulaşılamadı. İnternetini ve Play Store hesabını denetle.");
            return;
        }
        BillingFlowParams.ProductDetailsParams.Builder b = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(u);
        String teklif = u.getOneTimePurchaseOfferDetails() == null ? null : u.getOneTimePurchaseOfferDetails().getOfferToken();
        if (teklif != null && !teklif.isEmpty()) b.setOfferToken(teklif);
        istemci.launchBillingFlow(a, BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(b.build())).build());
    }

    void geriYukle() {
        if (!istemci.isReady()) { sorgula(); uyar("Google Play'e ulaşılamadı. Biraz sonra yeniden dene."); return; }
        satinAlmalar(() -> uyar(premium(c) ? "Premium geri yüklendi." : "Bu hesapta Premium satın alma bulunamadı."));
    }

    /** tamListe: l hesabın bütün satın almalarıysa true; iade edilmişse Premium o zaman kapanır. */
    private void isle(List<Purchase> l, boolean tamListe) {
        boolean var = false;
        for (Purchase p : l) {
            if (!p.getProducts().contains(URUN)) continue;
            if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                if (!tamListe) uyar("Ödeme onayı bekleniyor. Onaylanınca Premium açılır.");
                continue;
            }
            if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED || !imzaDogru(p)) continue;
            var = true;
            // Üç gün içinde onaylanmayan satın almayı Google iade eder.
            if (!p.isAcknowledged()) istemci.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),
                    r -> Log.i("Indirici", "satın alma onayı: " + r.getResponseCode()));
        }
        if (var == premium(c) || (!var && !tamListe)) return;
        Uygulama.ayar(c).edit().putBoolean("premium", var).apply();
        if (var && !tamListe) uyar("Premium açıldı. Teşekkürler!");
        haberVer();
    }

    private boolean imzaDogru(Purchase p) {
        String k = c.getString(R.string.play_lisans);
        if (k.isEmpty()) return true; // lisans anahtarı derlemede verilmemiş
        try {
            Signature s = Signature.getInstance("SHA1withRSA");
            s.initVerify(KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(k, Base64.DEFAULT))));
            s.update(p.getOriginalJson().getBytes("UTF-8"));
            return s.verify(Base64.decode(p.getSignature(), Base64.DEFAULT));
        } catch (Exception e) { Log.w("Indirici", "imza", e); return false; }
    }
}
