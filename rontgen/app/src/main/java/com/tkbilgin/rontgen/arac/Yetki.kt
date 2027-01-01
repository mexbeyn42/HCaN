package com.tkbilgin.rontgen.arac

import android.content.ComponentName
import android.content.ServiceConnection
import android.content.pm.PackageManager
import android.os.IBinder
import android.os.Process
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.tkbilgin.rontgen.BuildConfig
import com.tkbilgin.rontgen.IPaketServisi
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import rikka.shizuku.Shizuku

enum class YetkiDurum { YOK, IZIN_GEREK, HAZIR }
enum class Islem { KALDIR, GERI_YUKLE, DONDUR, COZ }

/** Shizuku bağlantısı. Shizuku çalışmıyorsa durum YOK olur ve kullanıcı ADB komutuna yönlendirilir. */
object Yetki {
    var durum by mutableStateOf(YetkiDurum.YOK); private set

    fun yenile() {
        durum = try {
            if (!Shizuku.pingBinder() || Shizuku.isPreV11()) YetkiDurum.YOK
            else if (Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED) YetkiDurum.HAZIR
            else YetkiDurum.IZIN_GEREK
        } catch (_: Throwable) { YetkiDurum.YOK }
    }

    fun izinIste() = try { Shizuku.requestPermission(41) } catch (_: Throwable) { }

    private val dinle = Shizuku.OnBinderReceivedListener { yenile() }
    private val kopma = Shizuku.OnBinderDeadListener { servis = null; yenile() }
    private val sonuc = Shizuku.OnRequestPermissionResultListener { _, _ -> yenile() }
    fun basla() = try { Shizuku.addBinderReceivedListenerSticky(dinle); Shizuku.addBinderDeadListener(kopma); Shizuku.addRequestPermissionResultListener(sonuc) } catch (_: Throwable) { }

    @Volatile private var servis: IPaketServisi? = null

    private suspend fun baglan(): IPaketServisi? {
        servis?.takeIf { it.asBinder().pingBinder() }?.let { return it }
        val bekle = CompletableDeferred<IPaketServisi?>()
        val b = object : ServiceConnection {
            override fun onServiceConnected(n: ComponentName?, i: IBinder?) { servis = i?.let(IPaketServisi.Stub::asInterface); bekle.complete(servis) }
            override fun onServiceDisconnected(n: ComponentName?) { servis = null }
        }
        val a = Shizuku.UserServiceArgs(ComponentName(BuildConfig.APPLICATION_ID, PaketServisi::class.java.name))
            .daemon(false).processNameSuffix("paket").debuggable(BuildConfig.DEBUG).version(BuildConfig.VERSION_CODE)
        Shizuku.bindUserService(a, b)
        return withTimeoutOrNull(10_000) { bekle.await() }
    }

    /** Başarılıysa null, değilse hata metni döner. */
    suspend fun yap(i: Islem, paket: String): String? = withContext(Dispatchers.IO) {
        try {
            val s = baglan() ?: return@withContext "Shizuku timeout"
            val k = Process.myUid() / 100000
            val c = when (i) { Islem.KALDIR -> s.kaldir(paket, k); Islem.GERI_YUKLE -> s.geriYukle(paket, k); Islem.DONDUR -> s.dondur(paket, k); Islem.COZ -> s.coz(paket, k) }
            if (basarili(c)) null else c
        } catch (e: Exception) { e.message ?: e.javaClass.simpleName }
    }

    internal fun basarili(c: String) = !c.contains("error", true) && !c.contains("fail", true) && !c.contains("exception", true) &&
        (c.contains("Success") || c.contains("installed for user") || c.contains("new state"))
}
