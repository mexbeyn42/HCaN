package com.tkbilgin.rontgen.veri

import android.annotation.SuppressLint
import android.content.Context
import android.os.Build
import com.tkbilgin.rontgen.ekran.Ada
import com.tkbilgin.rontgen.ekran.Bicim
import com.tkbilgin.rontgen.ekran.Kat
import com.tkbilgin.rontgen.ekran.Lens
import java.util.zip.CRC32

/** Model kodundan pazar adı ("SM-S928B" -> "Galaxy S24 Ultra"). Liste Google Play'in desteklenen cihazlar listesidir; arac/cihaz.py üretir. */
@SuppressLint("StaticFieldLeak") // yalnızca uygulama bağlamı tutulur
object Cihazlar {
    private var ctx: Context? = null
    private var son: Pair<String, String?>? = null
    fun yukle(c: Context) { ctx = c.applicationContext }

    fun ad(model: String = Build.MODEL, aygit: String = Build.DEVICE): String? {
        val k = "$model|$aygit".lowercase(java.util.Locale.ROOT)
        son?.let { if (it.first == k) return it.second }
        val c = ctx ?: return null
        val m = k.substringBefore('|'); val no = CRC32().apply { update(m.toByteArray()) }.value % 64
        val b = runCatching { c.assets.open("cihaz/%02x".format(java.util.Locale.ROOT, no)).bufferedReader().useLines { l -> l.firstOrNull { it.startsWith("$m\t") || it.startsWith("$k\t") }?.substringAfter('\t') } }.getOrNull()
        son = k to b; return b
    }

    /** Yaygın telefon ailelerinin arkadan görünümü; eşleşmeyen model markasının genel çizimini alır. Uzunluklar gövde genişliğine oranlıdır, y üst kenardan ölçülür. */
    fun bicim(ad: String, marka: String): Bicim {
        val a = ad.lowercase(java.util.Locale.ROOT).replace(Regex("\\s+"), " "); val m = marka.lowercase(java.util.Locale.ROOT)
        fun v(r: String) = Regex(r).containsMatchIn(a)
        return when {
            v("galaxy s(22|23|24) ultra") -> ULTRA
            v("galaxy s25 ultra") -> ULTRA.copy(kose = .08f)
            v("galaxy s26 ultra") -> ULTRA.copy(kose = .11f, ada = listOf(Ada(.115f, .085f, .21f, .56f, .105f)))
            v("galaxy note ?(10|20)") -> Bicim(.05f, UC.lens, UC.flas, listOf(Ada(.08f, .08f, .42f, .50f, .09f)), kalem = true)
            v("galaxy z flip") || v("razr(?!.*fold)") || v("\\bflip\\b") -> Bicim(.12f, listOf(Lens(.22f, .20f, .085f), Lens(.44f, .20f, .085f)), Lens(.60f, .20f, .028f), kat = Kat.KAPAKLI)
            v("galaxy z (fold[78]|fold special|trifold)") -> HAP.copy(kose = .07f, kat = Kat.KITAP)
            v("galaxy z fold") -> HAP.copy(kose = .09f, kat = Kat.KITAP)
            v("pixel.*fold") -> KARE.copy(kat = Kat.KITAP)
            v("\\bfold\\b|magic v|find n|oneplus open|^open$") -> ORTA_DAIRE.copy(kose = .09f, kat = Kat.KITAP)
            v("galaxy (s26|a[2357]7|a[235]6|a17|m[1345]7|m[35]6)") -> HAP
            v("galaxy s25 edge|galaxy a07|galaxy m07") -> HAP2
            v("galaxy (a0[456]|m0[456])") -> UC.copy(lens = UC.lens.take(2))
            v("galaxy (s2[01]|a[3-7][1-3]|a[12][12]|m[1-5][1-3])") -> UC.copy(ada = listOf(Ada(.08f, .08f, .38f, .55f, .09f)))
            m == "samsung" -> UC

            v("pixel ([678]) ?(pro)?$|pixel [678]a|pixel [678] pro") -> BANT.copy(lens = if (v("pro")) BANT.lens else BANT.lens.take(2))
            v("pixel (9|10)a|pixel 11a") -> Bicim(.16f, listOf(Lens(.22f, .22f, .065f), Lens(.39f, .22f, .065f)), Lens(.53f, .22f, .026f), listOf(Ada(.12f, .13f, .47f, .18f, .09f)))
            v("pixel (9|1\\d)") -> BANT.copy(ada = listOf(Ada(.06f, .20f, .88f, .26f, .13f)), lens = if (v("pro")) BANT.lens else BANT.lens.take(2))

            v("xiaomi 1[3-7] ultra|xiaomi 15s") -> Bicim(.13f, listOf(Lens(.39f, .22f, .08f), Lens(.61f, .22f, .08f), Lens(.39f, .43f, .08f), Lens(.61f, .43f, .08f)), Lens(.5f, .325f, .026f), listOf(Ada(.23f, .055f, .54f, .54f, .27f)))
            v("xiaomi 17 pro") -> Bicim(.17f, listOf(Lens(.20f, .20f, .09f), Lens(.20f, .44f, .09f)), Lens(.35f, .32f, .028f), listOf(Ada(.06f, .07f, .88f, .51f, .15f), Ada(.42f, .10f, .49f, .45f, .12f)))
            v("(redmi note 1[4-8] pro|redmi note 1[578]\\b)|poco x7$|poco m8 pro") -> ORTA_KARE
            v("redmi (14c|15c|17c|a[57])|poco c[789]\\d") -> ORTA_DAIRE
            v("poco (x7 pro|x8|f7$|f8 pro)|redmi turbo|redmi 1[57]\\b|redmi 15a") -> HAP2
            v("poco f7 (pro|ultra)|redmi k[78]0") -> SOL_DAIRE
            v("poco f6$|redmi 13|redmi a[34]|poco (c6|m6|m5)") -> UC.copy(lens = listOf(Lens(.24f, .21f, .105f), Lens(.24f, .47f, .105f)), flas = Lens(.44f, .21f, .03f))
            m in listOf("xiaomi", "redmi", "poco") -> KARE

            v("oneplus (11|12|13)(r| 5g)?$|oneplus 1[123]\\b|ace [235]\\b") && !v("13[ts]") -> SOL_DAIRE
            v("oneplus 1[3-6]") -> KARE
            v("nord") -> HAP2
            v("find x[5-8]|find x10") -> ORTA_DAIRE
            m == "oppo" && v("find x9") -> KARE
            m == "oppo" -> HAP
            v("realme (gt ?[567]|1[2-4] ?pro|1[23]\\b)") || (m == "vivo" && v("x(80|90|100|200|300|500)")) -> ORTA_DAIRE
            m == "vivo" || m == "realme" -> HAP
            m == "huawei" && v("mate|p[56]0|nova") -> ORTA_DAIRE
            v("honor (magic[4-9]|200|300)") -> ORTA_KARE
            v("honor x9") -> ORTA_DAIRE
            v("phone \\((2a|3a|4a)") -> Bicim(.17f, listOf(Lens(.32f, .33f, .085f), Lens(.54f, .33f, .085f)) + if (v("2a")) listOf() else listOf(Lens(.74f, .33f, .06f)), Lens(.5f, .16f, .026f), listOf(Ada(.20f, .21f, .66f, .24f, .12f)))
            m == "nothing" -> Bicim(.17f, listOf(Lens(.22f, .20f, .10f), Lens(.22f, .44f, .10f)), Lens(.40f, .44f, .026f))
            m == "sony" -> HAP.copy(kose = .10f)
            m in listOf("motorola", "tecno", "infinix", "itel", "oneplus", "honor", "huawei", "general mobile", "casper", "reeder", "tcl", "omix") -> KARE
            else -> UCLU
        }
    }

    private val UC = Bicim(.14f, listOf(Lens(.22f, .20f, .082f), Lens(.22f, .385f, .082f), Lens(.22f, .57f, .082f)), Lens(.39f, .29f, .028f))
    private val ULTRA = Bicim(.045f, listOf(Lens(.22f, .19f, .086f), Lens(.22f, .375f, .086f), Lens(.22f, .56f, .086f), Lens(.43f, .47f, .058f)), Lens(.43f, .29f, .03f), nokta = Lens(.43f, .19f, .02f), kalem = true)
    private val HAP = Bicim(.14f, listOf(Lens(.22f, .195f, .072f), Lens(.22f, .36f, .072f), Lens(.22f, .525f, .072f)), Lens(.42f, .20f, .03f), listOf(Ada(.12f, .09f, .20f, .54f, .10f)))
    private val HAP2 = Bicim(.14f, listOf(Lens(.24f, .22f, .09f), Lens(.24f, .44f, .09f)), Lens(.46f, .22f, .03f), listOf(Ada(.115f, .09f, .25f, .48f, .125f)))
    private val KARE = Bicim(.15f, listOf(Lens(.22f, .22f, .088f), Lens(.45f, .22f, .088f), Lens(.22f, .45f, .088f)), Lens(.45f, .45f, .035f), listOf(Ada(.08f, .08f, .51f, .51f, .14f)))
    private val ORTA_KARE = Bicim(.14f, listOf(Lens(.39f, .25f, .085f), Lens(.61f, .25f, .085f), Lens(.39f, .47f, .085f)), Lens(.61f, .47f, .035f), listOf(Ada(.24f, .10f, .52f, .52f, .19f)))
    private val ORTA_DAIRE = Bicim(.13f, listOf(Lens(.5f, .20f, .078f), Lens(.36f, .42f, .078f), Lens(.64f, .42f, .078f)), Lens(.5f, .36f, .026f), listOf(Ada(.22f, .07f, .56f, .56f, .28f)))
    private val SOL_DAIRE = Bicim(.13f, listOf(Lens(.24f, .24f, .078f), Lens(.44f, .24f, .078f), Lens(.24f, .44f, .078f)), Lens(.44f, .44f, .03f), listOf(Ada(.08f, .08f, .52f, .52f, .26f)))
    private val BANT = Bicim(.15f, listOf(Lens(.22f, .33f, .07f), Lens(.39f, .33f, .07f), Lens(.56f, .33f, .07f)), Lens(.78f, .33f, .03f), listOf(Ada(0f, .21f, 1f, .24f, .01f)))
    /** Tanınmayan telefon: önceki sürümün çizimi. */
    private val UCLU = Bicim(.15f, listOf(Lens(.24f, .24f, .085f), Lens(.24f, .45f, .085f), Lens(.42f, .345f, .06f)), Lens(.42f, .20f, .026f), listOf(Ada(.11f, .12f, .42f, .44f, .08f)))
}
