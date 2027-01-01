package com.tkbilgin.rontgen.para

import android.app.Activity
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

/** Premium sürümde reklam kodu yoktur. */
object Reklam {
    val rizaGerekli = false
    val durum = ""
    fun basla(a: Activity) {}
    fun rizaAc(a: Activity) {}
    fun molada(a: Activity) {}
}

@Composable
fun BannerAlani(m: Modifier = Modifier) {}
