package com.tkbilgin.rontgen.arac

import android.content.Context
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import androidx.core.content.res.ResourcesCompat
import com.tkbilgin.rontgen.R
import com.tkbilgin.rontgen.ekran.Kategori
import com.tkbilgin.rontgen.ekran.metin
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.Bolum
import com.tkbilgin.rontgen.veri.Durum
import com.tkbilgin.rontgen.veri.Paketler
import com.tkbilgin.rontgen.veri.Sistem
import java.io.OutputStream

object Rapor {
    fun hepsi(ctx: Context): List<Pair<String, List<Bolum>>> = Kategori.entries.map { it.ad to runCatching { it.oku(ctx) }.getOrDefault(emptyList()) }
    fun metin(l: List<Pair<String, List<Bolum>>>) = Sistem.pazarAdi() + "\n" + l.joinToString("\n\n") { "# ${it.first}\n" + it.second.metin() }

    fun pdf(ctx: Context, baslik: String, ozet: String?, l: List<Pair<String, List<Bolum>>>, cikis: OutputStream) {
        val kalin = ResourcesCompat.getFont(ctx, R.font.figtree_700) ?: Typeface.DEFAULT_BOLD; val duz = ResourcesCompat.getFont(ctx, R.font.figtree_400) ?: Typeface.DEFAULT
        val b = PdfDocument(); val kenar = 42f; val en = 595; val boy = 842
        fun f(tf: Typeface, s: Float, c: Long) = Paint(Paint.ANTI_ALIAS_FLAG).apply { typeface = tf; textSize = s; color = c.toInt() }
        val bb = f(kalin, 22f, 0xFF0E2A3B); val kb = f(kalin, 14f, 0xFF00718F); val sb = f(kalin, 10.5f, 0xFF0E2A3B); val a = f(duz, 9.5f, 0xFF52697A); val d = f(duz, 9.5f, 0xFF0E2A3B); val cz = f(duz, 1f, 0xFFD9E6EC)
        var n = 0; var s: PdfDocument.Page? = null; var y = 0f
        fun yeni() { s?.let(b::finishPage); n++; s = b.startPage(PdfDocument.PageInfo.Builder(en, boy, n).create()); y = kenar + 12; s!!.canvas.drawText("${t("Telefon Röntgeni", "Phone X-Ray")}  ·  $n", kenar, boy - 22f, a) }
        fun yer(h: Float) { if (y + h > boy - 46) yeni() }
        fun bol(m: String, p: Paint, w: Float): List<String> { val r = mutableListOf<String>(); m.split('\n').forEach { var k = it; do { val c = p.breakText(k, true, w, null).coerceAtLeast(1).let { c -> if (c < k.length) k.lastIndexOf(' ', c).takeIf { i -> i > c / 2 } ?: c else c }.coerceAtMost(k.length); r += k.substring(0, c).trim(); k = k.substring(c) } while (k.isNotBlank()) }; return r }
        yeni(); y += 8
        s!!.canvas.drawText(baslik, kenar, y, bb); y += 18
        s!!.canvas.drawText("${Sistem.pazarAdi()}  ·  ${Paketler.tarih(System.currentTimeMillis())}", kenar, y, a); y += 18
        ozet?.let { o -> bol(o, sb, en - 2 * kenar).forEach { yer(14f); s!!.canvas.drawText(it, kenar, y, sb); y += 14 }; y += 4 }
        l.filter { it.second.isNotEmpty() }.forEach { (ad, bl) ->
            yer(60f); y += 14; s!!.canvas.drawText(ad, kenar, y, kb); y += 6; s!!.canvas.drawRect(kenar, y, en - kenar, y + 1, cz); y += 14
            bl.forEach { x ->
                yer(30f); s!!.canvas.drawText(x.baslik, kenar, y, sb); y += 14
                x.satirlar.forEach { r ->
                    val sol = bol(r.ad, a, 175f); val sag = bol(r.deger, d, en - 2 * kenar - 190); val k = maxOf(sol.size, sag.size)
                    yer(k * 12.5f)
                    for (i in 0 until k) { sol.getOrNull(i)?.let { s!!.canvas.drawText(it, kenar, y, a) }; sag.getOrNull(i)?.let { s!!.canvas.drawText(it, kenar + 190, y, if (r.durum == Durum.KOTU) Paint(d).apply { color = 0xFFBB2D3B.toInt() } else d) }; y += 12.5f }
                }
                y += 6
            }
        }
        s?.let(b::finishPage); b.writeTo(cikis); b.close()
    }
}
