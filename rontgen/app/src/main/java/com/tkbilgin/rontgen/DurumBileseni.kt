package com.tkbilgin.rontgen

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.tkbilgin.rontgen.veri.Bellek
import com.tkbilgin.rontgen.veri.Pil
import com.tkbilgin.rontgen.veri.boyut
import com.tkbilgin.rontgen.veri.sayi
import com.tkbilgin.rontgen.veri.yuzde

/** Ana ekran bileşeni: pil, RAM, boş alan. Yarım saatte bir ve dokununca yenilenir. */
class DurumBileseni : AppWidgetProvider() {
    override fun onReceive(c: Context, i: Intent) {
        super.onReceive(c, i)
        if (i.action == YENILE) AppWidgetManager.getInstance(c).let { onUpdate(c, it, it.getAppWidgetIds(ComponentName(c, javaClass))) }
    }

    override fun onUpdate(c: Context, m: AppWidgetManager, ids: IntArray) {
        // BATTERY_CHANGED alıcı içinden yalnızca uygulama bağlamıyla okunabilir.
        val a = c.applicationContext; val p = Pil.oku(a); val r = Bellek.ram(a); val (_, bos) = Bellek.depo()
        val v = RemoteViews(c.packageName, R.layout.bilesen)
        v.setTextViewText(R.id.pil, yuzde(p.yuzde)); v.setTextViewText(R.id.isi, "${sayi(p.sicaklik, 0)}°C")
        v.setTextViewText(R.id.ram, yuzde((r.totalMem - r.availMem) * 100 / r.totalMem.coerceAtLeast(1))); v.setTextViewText(R.id.depo, boyut(bos))
        v.setProgressBar(R.id.pil_cubuk, 100, p.yuzde, false)
        v.setOnClickPendingIntent(R.id.kok, PendingIntent.getActivity(c, 0, Intent(c, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
        v.setOnClickPendingIntent(R.id.yenile, PendingIntent.getBroadcast(c, 1, Intent(c, javaClass).setAction(YENILE), PendingIntent.FLAG_IMMUTABLE))
        m.updateAppWidget(ids, v)
    }
    private companion object { const val YENILE = "com.tkbilgin.rontgen.YENILE" }
}
