package com.tkbilgin.rontgen

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import android.widget.RemoteViews
import com.tkbilgin.rontgen.veri.Bellek
import com.tkbilgin.rontgen.veri.Pil
import com.tkbilgin.rontgen.veri.boyut
import com.tkbilgin.rontgen.veri.sayi
import com.tkbilgin.rontgen.veri.yuzde

/** Ana ekran bileşeni: pil, RAM, boş alan. Telefon uyanıkken en çok yarım saatte bir, uygulama açılınca ve dokununca yenilenir; uyuyan telefonu uyandırmaz. */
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
        v.setOnClickPendingIntent(R.id.yenile, yenileIstek(c))
        m.updateAppWidget(ids, v)
        // Uyandırmayan alarm: telefon uyurken bekler.
        val ara = AlarmManager.INTERVAL_HALF_HOUR
        c.getSystemService(AlarmManager::class.java).setInexactRepeating(AlarmManager.ELAPSED_REALTIME, SystemClock.elapsedRealtime() + ara, ara, yenileIstek(c))
    }
    override fun onDisabled(c: Context) { c.getSystemService(AlarmManager::class.java).cancel(yenileIstek(c)) }

    companion object {
        private const val YENILE = "com.tkbilgin.rontgen.YENILE"
        private fun yenileIstek(c: Context) = PendingIntent.getBroadcast(c, 1, Intent(c, DurumBileseni::class.java).setAction(YENILE), PendingIntent.FLAG_IMMUTABLE)
        fun tazele(c: Context) { val m = AppWidgetManager.getInstance(c) ?: return; m.getAppWidgetIds(ComponentName(c, DurumBileseni::class.java)).takeIf { it.isNotEmpty() }?.let { DurumBileseni().onUpdate(c, m, it) } }
    }
}
