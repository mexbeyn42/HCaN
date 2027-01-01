package com.tkbilgin.rontgen.veri

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import android.os.Build
import android.os.PowerManager
import com.tkbilgin.rontgen.t
import kotlin.math.abs

data class PilOlcum(
    val yuzde: Int, val sicaklik: Double, val voltaj: Double, val sarjda: Boolean, val dolu: Boolean,
    val kaynak: Int, val saglik: Int, val teknoloji: String, val akimMa: Double?,
    val dongu: Int?, val tasarim: Double?, val tahmini: Double?, val kalanMs: Long?,
) {
    val watt: Double? get() = akimMa?.let { it / 1000 * voltaj }
    /** Tahmini kalan kapasite yüzdesi; ölçüm güvenilmezse null. */
    val saglikYuzde: Int? get() {
        val d = tasarim ?: return null
        val g = tahmini ?: return null
        // Düşük dolulukta yuvarlama hatası büyür, anlamsız oranlar gösterilmez.
        if (yuzde < 20) return null
        return (g / d * 100).toInt().takeIf { it in 40..115 }?.coerceAtMost(100)
    }
}

object Pil {
    @Volatile private var mikro = false

    /** Bazı üreticiler µA yerine mA bildirir; büyük bir değer görülünce birim kesinleşir. */
    internal fun mA(ham: Long): Double {
        val a = abs(ham)
        if (a > 15000) mikro = true
        return if (mikro) a / 1000.0 else a.toDouble()
    }

    fun oku(ctx: Context): PilOlcum {
        val i = ctx.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED)) ?: Intent()
        val bm = ctx.getSystemService(BatteryManager::class.java)
        val olcek = i.getIntExtra(BatteryManager.EXTRA_SCALE, 100).coerceAtLeast(1)
        val yuzde = i.getIntExtra(BatteryManager.EXTRA_LEVEL, 0) * 100 / olcek
        val durum = i.getIntExtra(BatteryManager.EXTRA_STATUS, -1)
        var v = i.getIntExtra(BatteryManager.EXTRA_VOLTAGE, 0).toDouble()
        if (v > 100) v /= 1000
        fun ozellik(k: Int): Long? = try {
            bm?.getLongProperty(k)?.takeIf { it != Long.MIN_VALUE && it != Int.MIN_VALUE.toLong() && it != 0L }
        } catch (_: Throwable) { null }
        val sayac = ozellik(BatteryManager.BATTERY_PROPERTY_CHARGE_COUNTER)
        return PilOlcum(
            yuzde = yuzde,
            sicaklik = i.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) / 10.0,
            voltaj = v,
            sarjda = durum == BatteryManager.BATTERY_STATUS_CHARGING || durum == BatteryManager.BATTERY_STATUS_FULL,
            dolu = durum == BatteryManager.BATTERY_STATUS_FULL,
            kaynak = i.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0),
            saglik = i.getIntExtra(BatteryManager.EXTRA_HEALTH, 0),
            teknoloji = i.getStringExtra(BatteryManager.EXTRA_TECHNOLOGY).orEmpty(),
            akimMa = ozellik(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW)?.let(::mA),
            dongu = if (Build.VERSION.SDK_INT >= 34)
                i.getIntExtra(BatteryManager.EXTRA_CYCLE_COUNT, -1).takeIf { it >= 0 } else null,
            tasarim = tasarimKapasitesi(ctx),
            tahmini = sayac?.takeIf { it > 0 && yuzde > 0 }?.let { it / 1000.0 * 100 / yuzde }
                ?.takeIf { it in 500.0..30000.0 },
            kalanMs = if (Build.VERSION.SDK_INT >= 28) bm?.computeChargeTimeRemaining()?.takeIf { it > 0 } else null,
        )
    }

    fun kaynakAdi(k: Int) = when (k) {
        BatteryManager.BATTERY_PLUGGED_AC -> t("Priz", "AC")
        BatteryManager.BATTERY_PLUGGED_USB -> "USB"
        BatteryManager.BATTERY_PLUGGED_WIRELESS -> t("Kablosuz", "Wireless")
        0 -> t("Takılı değil", "Unplugged")
        else -> t("Dock", "Dock")
    }

    fun saglikAdi(s: Int) = when (s) {
        BatteryManager.BATTERY_HEALTH_GOOD -> t("İyi", "Good")
        BatteryManager.BATTERY_HEALTH_OVERHEAT -> t("Aşırı ısınmış", "Overheated")
        BatteryManager.BATTERY_HEALTH_DEAD -> t("Ömrü bitmiş", "Dead")
        BatteryManager.BATTERY_HEALTH_OVER_VOLTAGE -> t("Aşırı voltaj", "Over voltage")
        BatteryManager.BATTERY_HEALTH_COLD -> t("Soğuk", "Cold")
        else -> t("Bilinmiyor", "Unknown")
    }

    fun bolumler(ctx: Context): List<Bolum> = oku(ctx).let { p -> bolumler {
        bolum(t("Anlık", "Live")) {
            satir(t("Doluluk", "Level")) { yuzde(p.yuzde) }
            satir(t("Durum", "Status")) {
                if (p.dolu) t("Dolu", "Full") else if (p.sarjda) t("Şarj oluyor", "Charging") else t("Kullanılıyor", "Discharging")
            }
            satir(t("Kaynak", "Source")) { kaynakAdi(p.kaynak) }
            satir(t("Akım", "Current")) { p.akimMa?.let { "${it.toInt()} mA" } }
            satir(t("Güç", "Power")) { p.watt?.let { "${sayi(it)} W" } }
            satir(t("Voltaj", "Voltage")) { p.voltaj.takeIf { it > 0 }?.let { "${sayi(it, 2)} V" } }
            satir(t("Sıcaklık", "Temperature"), if (p.sicaklik >= 45) Durum.KOTU else if (p.sicaklik >= 40) Durum.UYARI else Durum.IYI) { "${sayi(p.sicaklik)} °C" }
            satir(t("Dolmasına kalan", "Time to full")) { p.kalanMs?.let(::sure) }
        }
        bolum(t("Sağlık", "Health")) {
            satir(t("Sistemin bildirdiği", "Reported by system"), if (p.saglik == BatteryManager.BATTERY_HEALTH_GOOD) Durum.IYI else Durum.UYARI) { saglikAdi(p.saglik) }
            satir(t("Tahmini sağlık", "Estimated health"), p.saglikYuzde?.let { if (it >= 85) Durum.IYI else if (it >= 70) Durum.UYARI else Durum.KOTU },
                t("Şarj sayacından hesaplanır. En doğru sonuç için pil %80 üstündeyken bakın.", "Derived from the charge counter. Check above 80% for the best accuracy.")) { p.saglikYuzde?.let { yuzde(it) } }
            satir(t("Tasarım kapasitesi", "Design capacity")) { p.tasarim?.let { "${it.toInt()} mAh" } }
            satir(t("Tahmini dolu kapasite", "Estimated full capacity")) { p.tahmini?.let { "${it.toInt()} mAh" } }
            satir(t("Şarj döngüsü", "Charge cycles"), p.dongu?.let { if (it < 500) Durum.IYI else if (it < 900) Durum.UYARI else Durum.KOTU }) { p.dongu }
            satir(t("Kimya", "Chemistry")) { p.teknoloji }
        }
        bolum(t("Güç yönetimi", "Power management")) {
            val pm = ctx.getSystemService(PowerManager::class.java)
            satir(t("Güç tasarrufu", "Battery saver")) { acikKapali(pm.isPowerSaveMode) }
            satir(t("Isı durumu", "Thermal status")) { if (Build.VERSION.SDK_INT >= 29) termal(pm.currentThermalStatus) else null }
        }
    } }

    fun termal(s: Int) = when (s) {
        0 -> t("Normal", "Normal"); 1 -> t("Hafif sıcak", "Light"); 2 -> t("Ilımlı kısma", "Moderate throttling")
        3 -> t("Ciddi kısma", "Severe throttling"); 4 -> t("Kritik", "Critical"); 5 -> t("Acil", "Emergency"); else -> t("Kapanma", "Shutdown")
    }

    // Kamuya açık API yok; okunamazsa satır gösterilmez. 1000, üreticinin doldurmadığı AOSP varsayılanıdır.
    private var tasarimOnbellek: Double? = null
    @android.annotation.SuppressLint("PrivateApi")
    private fun tasarimKapasitesi(ctx: Context): Double? = tasarimOnbellek ?: try {
        val s = Class.forName("com.android.internal.os.PowerProfile")
        val o = s.getConstructor(Context::class.java).newInstance(ctx.applicationContext)
        (s.getMethod("getBatteryCapacity").invoke(o) as Double).takeIf { it in 1001.0..30000.0 }.also { tasarimOnbellek = it }
    } catch (_: Throwable) { null }
}
