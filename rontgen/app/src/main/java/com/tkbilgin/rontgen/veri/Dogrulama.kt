package com.tkbilgin.rontgen.veri

import android.os.Build
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.cert.X509Certificate
import java.security.spec.ECGenParameterSpec

/** DER parçası: etiket numarası ve içerik. */
internal class Der(val etiket: Int, val veri: ByteArray) {
    fun alt(): List<Der> = coz(veri)
    val sayi: Int get() = veri.fold(0) { a, b -> (a shl 8) or (b.toInt() and 0xff) }

    companion object {
        fun coz(b: ByteArray): List<Der> {
            val l = mutableListOf<Der>(); var i = 0
            fun bayt() = b[i++].toInt() and 0xff
            while (i < b.size) {
                var e = bayt() and 0x1f
                if (e == 0x1f) { e = 0; do { val x = bayt(); e = (e shl 7) or (x and 0x7f) } while (x and 0x80 != 0) }
                var n = bayt()
                if (n and 0x80 != 0) { val k = n and 0x7f; n = 0; repeat(k) { n = (n shl 8) or bayt() } }
                require(n >= 0 && i + n <= b.size) { "bozuk DER" }
                l += Der(e, b.copyOfRange(i, i + n)); i += n
            }
            return l
        }
    }
}

/** Güvenli donanımın imzaladığı açılış durumu. getprop değerlerinin aksine root ile kolayca değiştirilemez. */
data class AcilisKaniti(val kilitli: Boolean, val durum: Int, val donanim: Int)

object Dogrulama {
    private const val OID = "1.3.6.1.4.1.11129.2.1.17"
    private const val TAKMA = "rontgen_acilis"
    private var onbellek: AcilisKaniti? = null

    @Synchronized fun oku(): AcilisKaniti? = onbellek ?: try {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC, "AndroidKeyStore").run {
            initialize(KeyGenParameterSpec.Builder(TAKMA, KeyProperties.PURPOSE_SIGN).setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
                .setDigests(KeyProperties.DIGEST_SHA256).setAttestationChallenge(Build.FINGERPRINT.toByteArray().copyOf(32)).build())
            generateKeyPair()
        }
        val s = ks.getCertificateChain(TAKMA)[0] as X509Certificate
        ks.deleteEntry(TAKMA)
        s.getExtensionValue(OID)?.let(::coz).also { onbellek = it }
    } catch (_: Throwable) { null }

    /** KeyDescription > teeEnforced > rootOfTrust [704] */
    internal fun coz(uzanti: ByteArray): AcilisKaniti? {
        val dizi = Der.coz(Der.coz(uzanti)[0].veri)[0].alt()
        val kok = dizi[7].alt().firstOrNull { it.etiket == 704 }?.alt()?.get(0)?.alt() ?: return null
        return AcilisKaniti(kilitli = kok[1].sayi != 0, durum = kok[2].sayi, donanim = dizi[1].sayi)
    }
}
