package com.tkbilgin.rontgen.arayuz

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.tkbilgin.rontgen.R
import com.tkbilgin.rontgen.veri.Durum

/** Işıklı röntgen panosu: soğuk beyaz zemin, lacivert yazı, camgöbeği iskelet. */
object Renk {
    val zemin = Color(0xFFF1F7FA); val kart = Color.White; val cizgi = Color(0xFFD9E6EC)
    val yazi = Color(0xFF0E2A3B); val soluk = Color(0xFF52697A)
    val ana = Color(0xFF00718F); val anaAcik = Color(0xFFD5EFF6)
    val iyi = Color(0xFF16794C); val iyiAcik = Color(0xFFDDF4E7)
    val uyari = Color(0xFF8F5A00); val uyariAcik = Color(0xFFFFEFCF)
    val kotu = Color(0xFFBB2D3B); val kotuAcik = Color(0xFFFDE3E4)
    val mercan = Color(0xFFD64A2B); val mercanAcik = Color(0xFFFFE6DF)
    val mor = Color(0xFF5B4BC4); val morAcik = Color(0xFFE9E6FB)

    fun durum(d: Durum?) = when (d) { Durum.IYI -> iyi; Durum.UYARI -> uyari; Durum.KOTU -> kotu; else -> soluk }
    fun durumAcik(d: Durum?) = when (d) { Durum.IYI -> iyiAcik; Durum.UYARI -> uyariAcik; Durum.KOTU -> kotuAcik; else -> zemin }
}

private val figtree = FontFamily(Font(R.font.figtree_400, FontWeight.Normal), Font(R.font.figtree_500, FontWeight.Medium),
    Font(R.font.figtree_600, FontWeight.SemiBold), Font(R.font.figtree_700, FontWeight.Bold), Font(R.font.figtree_800, FontWeight.ExtraBold))

private fun s(b: Int, sat: Int, w: FontWeight, aralik: Double = 0.0) = TextStyle(fontFamily = figtree, fontWeight = w, fontSize = b.sp, lineHeight = sat.sp, letterSpacing = aralik.sp, color = Renk.yazi)

private val yazilar = Typography(
    displaySmall = s(32, 36, FontWeight.ExtraBold, -0.6), headlineMedium = s(26, 31, FontWeight.ExtraBold, -0.4), titleLarge = s(20, 25, FontWeight.Bold, -0.2),
    titleMedium = s(16, 22, FontWeight.SemiBold), titleSmall = s(14, 19, FontWeight.SemiBold), bodyLarge = s(16, 23, FontWeight.Normal), bodyMedium = s(14, 20, FontWeight.Normal),
    bodySmall = s(13, 18, FontWeight.Normal), labelLarge = s(15, 20, FontWeight.SemiBold), labelMedium = s(12, 16, FontWeight.SemiBold), labelSmall = s(11, 15, FontWeight.Medium),
)

@Composable
fun RontgenTema(icerik: @Composable () -> Unit) = MaterialTheme(
    colorScheme = lightColorScheme(primary = Renk.ana, onPrimary = Color.White, primaryContainer = Renk.anaAcik, onPrimaryContainer = Renk.yazi, secondaryContainer = Renk.anaAcik, onSecondaryContainer = Renk.yazi,
        background = Renk.zemin, onBackground = Renk.yazi, surface = Renk.zemin, onSurface = Renk.yazi, surfaceVariant = Renk.zemin, onSurfaceVariant = Renk.soluk, surfaceContainer = Renk.kart,
        surfaceContainerHigh = Renk.kart, surfaceContainerHighest = Renk.zemin, outline = Renk.soluk, outlineVariant = Renk.cizgi, error = Renk.kotu),
    typography = yazilar, content = icerik)
