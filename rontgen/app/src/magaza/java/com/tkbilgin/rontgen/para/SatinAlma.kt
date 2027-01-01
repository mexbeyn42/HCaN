package com.tkbilgin.rontgen.para

import android.app.Activity
import android.content.Context
import android.util.Base64
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.android.billingclient.api.AcknowledgePurchaseParams
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED
import com.android.billingclient.api.BillingClient.BillingResponseCode.OK
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import com.tkbilgin.rontgen.BuildConfig
import com.tkbilgin.rontgen.Kayit
import java.security.KeyFactory
import java.security.Signature
import java.security.spec.X509EncodedKeySpec
import android.os.Handler
import android.os.Looper

/** Tek seferlik "ömür boyu reklamsız" ürünü. Play Console'da aynı kimlikle açılmalıdır. */
object SatinAlma {
    const val MAGAZA = true
    const val URUN = "omur_boyu"

    var premium by mutableStateOf(false); private set
    var fiyat by mutableStateOf<String?>(null); private set
    var beklemede by mutableStateOf(false); private set
    /** Satın alma bilgisi en az bir kez okundu mu; öncesinde reklam yüklenmez. */
    var bilinen by mutableStateOf(false); private set

    private lateinit var istemci: BillingClient
    private lateinit var uyg: Context
    private var urun: ProductDetails? = null
    private val ana = Handler(Looper.getMainLooper())

    fun basla(ctx: Context) {
        if (::istemci.isInitialized) return
        uyg = ctx.applicationContext
        premium = Kayit.al(uyg).getBoolean("premium", false)
        istemci = BillingClient.newBuilder(uyg)
            .setListener { r, l -> 
                if (r.responseCode == OK) ana.post { isle(l.orEmpty(), false) }
                // Başka telefonda alınmış: ödeme yeniden istenmez, hak hemen açılır.
                else if (r.responseCode == ITEM_ALREADY_OWNED) ana.post { yenile() }
            }
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection().build()
        baglan()
    }

    /** İlk bağlantı başarısız olduysa (Play güncelleniyor, çevrimdışı) yeniden dener. */
    private fun baglan() { if (istemci.connectionState == BillingClient.ConnectionState.DISCONNECTED) baglantiAc() }

    private fun baglantiAc() = istemci.startConnection(object : BillingClientStateListener {
        override fun onBillingSetupFinished(r: BillingResult) { if (r.responseCode == OK) { urunOku(); yenile() } else ana.post { bilinen = true } }
        override fun onBillingServiceDisconnected() { ana.post { bilinen = true } }
    })

    private fun urunOku() {
        val p = QueryProductDetailsParams.Product.newBuilder().setProductId(URUN).setProductType(BillingClient.ProductType.INAPP).build()
        istemci.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(listOf(p)).build()) { r, s ->
            if (r.responseCode == OK) ana.post { urun = s.productDetailsList.firstOrNull(); fiyat = urun?.oneTimePurchaseOfferDetails?.formattedPrice }
        }
    }

    /** Google hesabındaki satın almayı okur; "geri yükle" düğmesi de bunu çağırır. Play'e ulaşılamazsa null verir. */
    fun yenile(bitti: (Boolean?) -> Unit = {}) {
        // Kitaplık bağlantıyı arka planda uzun süre deneyebilir: kullanıcı en geç 8 saniyede yanıt alır, geç gelen sonuç yine işlenir.
        var soylendi = false
        fun soyle(v: Boolean?) { if (!soylendi) { soylendi = true; bitti(v) } }
        ana.postDelayed({ soyle(if (premium) true else null) }, 8000)
        // Bağlantı kurulmadan sorulursa boş yanıt "satın alma yok" sanılır ve ücretli kullanıcıya reklam yüklenir.
        if (!::istemci.isInitialized || !istemci.isReady) { if (::istemci.isInitialized) baglan(); soyle(if (premium) true else null); return }
        if (urun == null) urunOku()
        istemci.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build()) { r, l ->
            ana.post { if (r.responseCode == OK) isle(l, true); bilinen = true; soyle(if (r.responseCode == OK || premium) premium else null) }
        }
    }

    /** tam = hesabın bütün satın almaları okundu; ürün yoksa (iade) premium kapanır. */
    internal fun isle(l: List<Purchase>, tam: Boolean) {
        val s = l.filter { URUN in it.products && gecerli(it) }
        beklemede = s.any { it.purchaseState == Purchase.PurchaseState.PENDING }
        val alinan = s.filter { it.purchaseState == Purchase.PurchaseState.PURCHASED }
        if (alinan.isNotEmpty() || tam) {
            premium = alinan.isNotEmpty()
            Kayit.al(uyg).edit().putBoolean("premium", premium).apply()
        }
        // Üç gün içinde onaylanmayan satın almayı Google iade eder.
        alinan.filterNot { it.isAcknowledged }.forEach {
            istemci.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(it.purchaseToken).build()) { }
        }
    }

    private fun gecerli(p: Purchase): Boolean {
        if (BuildConfig.PLAY_LISANS.isEmpty()) return true
        return try {
            val a = KeyFactory.getInstance("RSA").generatePublic(X509EncodedKeySpec(Base64.decode(BuildConfig.PLAY_LISANS, Base64.DEFAULT)))
            Signature.getInstance("SHA1withRSA").run { initVerify(a); update(p.originalJson.toByteArray()); verify(Base64.decode(p.signature, Base64.DEFAULT)) }
        } catch (_: Exception) { false }
    }

    /** Ürün bilgisi henüz gelmediyse false döner. */
    fun satinAl(a: Activity): Boolean {
        val u = urun ?: run { if (::istemci.isInitialized) { if (istemci.isReady) urunOku() else baglan() }; return false }
        val p = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(u)
            .apply { u.oneTimePurchaseOfferDetails?.offerToken?.takeIf { it.isNotEmpty() }?.let(::setOfferToken) }.build()
        return istemci.launchBillingFlow(a, BillingFlowParams.newBuilder().setProductDetailsParamsList(listOf(p)).build()).responseCode == OK
    }
}
