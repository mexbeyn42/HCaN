package com.tkbilgin.rontgen.veri

/** `getprop` çıktısı; gizli API kullanmadan sistem özelliklerini okur. */
object Prop {
    private val hepsi: Map<String, String> by lazy { coz(calistir("getprop")) }

    operator fun get(ad: String): String = hepsi[ad].orEmpty()
    fun ilk(vararg adlar: String): String = adlar.firstNotNullOfOrNull { a -> get(a).ifBlank { null } }.orEmpty()
    fun tumu(): Map<String, String> = hepsi

    internal fun coz(metin: String): Map<String, String> =
        Regex("""^\[(.+?)]: \[(.*?)]$""", RegexOption.MULTILINE).findAll(metin)
            .associate { it.groupValues[1] to it.groupValues[2] }

    private fun calistir(k: String): String = try {
        val p = ProcessBuilder(k).redirectErrorStream(true).start()
        p.inputStream.bufferedReader().use { it.readText() }.also { p.waitFor() }
    } catch (_: Throwable) { "" }
}
