package com.tkbilgin.rontgen.veri

import com.tkbilgin.rontgen.Dil
import com.tkbilgin.rontgen.t

enum class Durum { IYI, UYARI, KOTU, BILGI }

data class Satir(val ad: String, val deger: String, val durum: Durum? = null, val not: String? = null)
data class Bolum(val baslik: String, val satirlar: List<Satir>)

class BolumYap(private val baslik: String) {
    private val s = mutableListOf<Satir>()

    /** Boş ve hatalı değerleri atlar; cihazın vermediği bilgi ekranda yer kaplamaz. */
    fun satir(ad: String, durum: Durum? = null, not: String? = null, deger: () -> Any?) {
        val d = try { deger()?.toString()?.trim() } catch (_: Throwable) { null }
        if (!d.isNullOrEmpty() && d != "unknown" && d != "null") s += Satir(ad, d, durum, not)
    }

    fun ekle(x: Satir) { s += x }
    fun bitir() = Bolum(baslik, s)
}

class BolumlerYap {
    private val b = mutableListOf<Bolum>()
    fun bolum(baslik: String, f: BolumYap.() -> Unit) {
        val x = BolumYap(baslik).apply { try { f() } catch (_: Throwable) { } }.bitir()
        if (x.satirlar.isNotEmpty()) b += x
    }
    fun liste(): List<Bolum> = b
}

fun bolumler(f: BolumlerYap.() -> Unit): List<Bolum> = BolumlerYap().apply(f).liste()

fun varYok(v: Boolean) = if (v) t("Var", "Yes") else t("Yok", "No")
fun acikKapali(v: Boolean) = if (v) t("Açık", "On") else t("Kapalı", "Off")
fun destek(v: Boolean) = if (v) t("Destekleniyor", "Supported") else t("Desteklenmiyor", "Not supported")

fun sayi(x: Double, basamak: Int = 1): String = String.format(Dil.yerel, "%.${basamak}f", x)

/** Yüzde işareti Türkçede önde, İngilizcede sondadır. */
fun yuzde(n: Number): String = if (Dil.turkce) "%$n" else "$n%"

/** Depolamada taban 1000 verilir: telefonun kendi ayarlarıyla aynı sayı çıkar. */
fun boyut(b: Long, taban: Int = 1024): String {
    val birim = arrayOf("B", "KB", "MB", "GB", "TB")
    var x = b.toDouble(); var i = 0
    while (x >= taban && i < birim.lastIndex) { x /= taban; i++ }
    return sayi(x, if (i < 2) 0 else if (x >= 100) 0 else 1) + " " + birim[i]
}

fun sure(ms: Long): String {
    val dk = ms / 60000
    val g = dk / 1440; val s = dk / 60 % 24; val d = dk % 60
    return buildList {
        if (g > 0) add("$g " + t("gün", "d"))
        if (s > 0) add("$s " + t("sa", "h"))
        if (d > 0 || isEmpty()) add("$d " + t("dk", "min"))
    }.joinToString(" ")
}
