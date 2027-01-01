package com.tkbilgin.rontgen.arac

import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.os.Process
import java.util.Calendar

data class KullanimOzeti(val toplamMs: Long, val kilitAcma: Int, val uygulamalar: List<Pair<String, Long>>)

object Kullanim {
    @Suppress("DEPRECATION")
    fun izinVar(ctx: Context) = ctx.getSystemService(AppOpsManager::class.java)
        .checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName) == AppOpsManager.MODE_ALLOWED

    fun bugun(ctx: Context): KullanimOzeti {
        val b = Calendar.getInstance().apply { set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0) }.timeInMillis
        val simdi = System.currentTimeMillis()
        val ev = ctx.getSystemService(UsageStatsManager::class.java).queryEvents(b, simdi)
        val l = mutableListOf<Triple<Int, String, Long>>(); val e = UsageEvents.Event()
        while (ev.hasNextEvent()) { ev.getNextEvent(e); l += Triple(e.eventType, e.packageName.orEmpty(), e.timeStamp) }
        return hesapla(l, b, simdi)
    }

    /** Ön plan olaylarından süre: aynı anda tek uygulama sayılır, ekran kapanınca oturum biter. */
    internal fun hesapla(olaylar: List<Triple<Int, String, Long>>, bas: Long, simdi: Long): KullanimOzeti {
        val s = HashMap<String, Long>(); var acik: String? = null; var t0 = bas; var kilit = 0
        fun kapat(t: Long) { acik?.let { s[it] = (s[it] ?: 0) + (t - t0).coerceAtLeast(0) }; acik = null }
        olaylar.forEach { (tur, p, t) ->
            when (tur) {
                1 -> if (acik != p) { kapat(t); acik = p; t0 = t }   // ACTIVITY_RESUMED
                23 -> if (acik == p) kapat(t)                        // ACTIVITY_STOPPED
                16 -> kapat(t)                                       // SCREEN_NON_INTERACTIVE
                18 -> kilit++                                        // KEYGUARD_HIDDEN
            }
        }
        kapat(simdi)
        return KullanimOzeti(s.values.sum(), kilit, s.toList().filter { it.second >= 60_000 }.sortedByDescending { it.second })
    }
}
