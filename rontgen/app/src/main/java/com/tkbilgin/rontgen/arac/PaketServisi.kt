package com.tkbilgin.rontgen.arac

import com.tkbilgin.rontgen.IPaketServisi
import com.tkbilgin.rontgen.veri.Debloat
import kotlin.system.exitProcess

/** Shizuku'nun başlattığı yetkili süreçte çalışır; ad ve kurucu proguard-rules.pro ile korunur. */
class PaketServisi : IPaketServisi.Stub() {
    override fun destroy() = exitProcess(0)
    override fun kaldir(paket: String, kullanici: Int) = calistir(paket, "pm", "uninstall", "-k", "--user", "$kullanici", paket)
    override fun geriYukle(paket: String, kullanici: Int) = calistir(paket, "cmd", "package", "install-existing", "--user", "$kullanici", paket)
    override fun dondur(paket: String, kullanici: Int) = calistir(paket, "pm", "disable-user", "--user", "$kullanici", paket)
    override fun coz(paket: String, kullanici: Int) = calistir(paket, "pm", "enable", "--user", "$kullanici", paket)

    private fun calistir(paket: String, vararg k: String): String {
        if (!Debloat.izinli(paket)) return "Error: not allowed"
        return try {
            val p = ProcessBuilder(*k).redirectErrorStream(true).start()
            p.inputStream.bufferedReader().use { it.readText() }.trim().also { p.waitFor() }
        } catch (e: Exception) { "Error: ${e.message}" }
    }
}
