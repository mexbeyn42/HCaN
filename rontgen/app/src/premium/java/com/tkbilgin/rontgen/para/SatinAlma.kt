package com.tkbilgin.rontgen.para

import android.app.Activity
import android.content.Context

/** Premium sürüm: bütün özellikler baştan açıktır, ödeme kitaplığı pakette yoktur. Mağaza karşılığı src/magaza içindedir. */
object SatinAlma {
    const val MAGAZA = false
    val premium = true
    val bilinen = true
    val beklemede = false
    val fiyat: String? = null
    fun basla(ctx: Context) {}
    fun yenile(bitti: (Boolean?) -> Unit = {}) = bitti(true)
    fun satinAl(a: Activity) = false
}
