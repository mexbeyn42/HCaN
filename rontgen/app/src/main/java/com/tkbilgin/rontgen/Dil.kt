package com.tkbilgin.rontgen

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.util.Locale

/** Uygulama dili: sistem dilini izler ya da ayarlardan sabitlenir. */
object Dil {
    var secim by mutableStateOf("sistem"); private set
    var turkce by mutableStateOf(true); private set

    fun yukle(ctx: Context) = uygula(Kayit.al(ctx).getString("dil", "sistem")!!)

    fun sec(ctx: Context, s: String) {
        Kayit.al(ctx).edit().putString("dil", s).apply()
        uygula(s)
    }

    private fun uygula(s: String) {
        secim = s
        turkce = if (s == "sistem") Locale.getDefault().language == "tr" else s == "tr"
    }

    val yerel: Locale get() = if (turkce) Locale.forLanguageTag("tr-TR") else Locale.ENGLISH
}

/** İki dilli metin. */
fun t(tr: String, en: String): String = if (Dil.turkce) tr else en

object Kayit {
    fun al(ctx: Context) = ctx.getSharedPreferences("rontgen", Context.MODE_PRIVATE)!!
}
