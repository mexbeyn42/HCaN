package com.tkbilgin.rontgen.arayuz

import android.app.UiModeManager
import android.content.Context
import android.content.res.Configuration
import android.os.Build
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.tkbilgin.rontgen.Kayit
import com.tkbilgin.rontgen.R
import com.tkbilgin.rontgen.veri.Durum

/** Görünüm seçimi: telefonun teması izlenir ya da ayarlardan sabitlenir. */
object Tema {
    var secim by mutableStateOf("sistem"); private set
    private var sistemKoyu by mutableStateOf(false)
    val koyu get() = if (secim == "sistem") sistemKoyu else secim == "koyu"

    fun yukle(ctx: Context) { secim = Kayit.al(ctx).getString("tema", "sistem")!!; sistemKoyu = gece(ctx.resources.configuration) }
    fun sistemDegisti(c: Configuration) { sistemKoyu = gece(c) }

    fun sec(ctx: Context, s: String) {
        Kayit.al(ctx).edit().putString("tema", s).apply(); secim = s
        // Açılış ekranı da seçime uysun; AUTO, sistem temasına geri döndürür.
        if (Build.VERSION.SDK_INT >= 31) ctx.getSystemService(UiModeManager::class.java)?.setApplicationNightMode(when (s) { "koyu" -> UiModeManager.MODE_NIGHT_YES; "acik" -> UiModeManager.MODE_NIGHT_NO; else -> UiModeManager.MODE_NIGHT_AUTO })
    }
    private fun gece(c: Configuration) = c.uiMode and Configuration.UI_MODE_NIGHT_MASK == Configuration.UI_MODE_NIGHT_YES
}

/** Karanlık temada zemin tam siyahtır: OLED ekranda siyah nokta ışık ve pil harcamaz. */
object Renk {
    private fun r(acik: Long, koyu: Long) = Color(if (Tema.koyu) koyu else acik)
    val zemin get() = r(0xFFF2F5F8, 0xFF000000)
    val kart get() = r(0xFFFFFFFF, 0xFF17191C)
    val cizgi get() = r(0xFFE3EAEF, 0xFF2B3035)
    val dugme get() = r(0xFFE2EAF0, 0xFF2A2F35)
    val yazi get() = r(0xFF0E2230, 0xFFF1F4F6)
    val soluk get() = r(0xFF526575, 0xFFA5B0B9)
    val ana get() = r(0xFF00718F, 0xFF6CCBE6)
    val ustu get() = r(0xFFFFFFFF, 0xFF04222C)
    val anaAcik get() = r(0xFFD9EFF6, 0xFF12323D)
    val iyi get() = r(0xFF16794C, 0xFF66D69E)
    val iyiAcik get() = r(0xFFDDF4E7, 0xFF11301F)
    val uyari get() = r(0xFF8F5A00, 0xFFF0BE62)
    val uyariAcik get() = r(0xFFFFEFCF, 0xFF35290F)
    val kotu get() = r(0xFFBB2D3B, 0xFFFF9199)
    val kotuAcik get() = r(0xFFFDE3E4, 0xFF3C191D)
    val mercan get() = r(0xFFCF4526, 0xFFFF9A7E)
    val mercanAcik get() = r(0xFFFFE6DF, 0xFF3A1E16)
    val mor get() = r(0xFF5B4BC4, 0xFFB3A7FF)
    val morAcik get() = r(0xFFE9E6FB, 0xFF27224A)
    val govdeUst get() = r(0xFFF3FBFD, 0xFF20343F)
    val govdeAlt get() = r(0xFFDDF1F6, 0xFF14242D)
    val govdeKenar get() = r(0xFF3B93AC, 0xFF5FB3CC)
    val govdeCizgi get() = r(0xFF8CC7D8, 0xFF3F7285)
    val govdeIc get() = r(0xFFC4E4EC, 0xFF1D3F4C)
    val bosluk get() = r(0xFFFFFFFF, 0xFF0C1418)
    val ibre get() = r(0xFFA9BECA, 0xFF5B6973)

    fun durum(d: Durum?) = when (d) { Durum.IYI -> iyi; Durum.UYARI -> uyari; Durum.KOTU -> kotu; else -> soluk }
    fun durumAcik(d: Durum?) = when (d) { Durum.IYI -> iyiAcik; Durum.UYARI -> uyariAcik; Durum.KOTU -> kotuAcik; else -> zemin }
}

private val figtree = FontFamily(Font(R.font.figtree_400, FontWeight.Normal), Font(R.font.figtree_500, FontWeight.Medium),
    Font(R.font.figtree_600, FontWeight.SemiBold), Font(R.font.figtree_700, FontWeight.Bold), Font(R.font.figtree_800, FontWeight.ExtraBold))

private fun s(b: Int, sat: Int, w: FontWeight, aralik: Double = 0.0) = TextStyle(fontFamily = figtree, fontWeight = w, fontSize = b.sp, lineHeight = sat.sp, letterSpacing = aralik.sp, color = Renk.yazi)

private fun yazilar() = Typography(
    displaySmall = s(32, 36, FontWeight.ExtraBold, -0.6), headlineMedium = s(26, 31, FontWeight.ExtraBold, -0.4), titleLarge = s(20, 25, FontWeight.Bold, -0.2),
    titleMedium = s(16, 22, FontWeight.SemiBold), titleSmall = s(14, 19, FontWeight.SemiBold), bodyLarge = s(16, 23, FontWeight.Normal), bodyMedium = s(14, 20, FontWeight.Normal),
    bodySmall = s(13, 18, FontWeight.Normal), labelLarge = s(15, 20, FontWeight.SemiBold), labelMedium = s(12, 16, FontWeight.SemiBold), labelSmall = s(11, 15, FontWeight.Medium),
)

@Composable
fun RontgenTema(icerik: @Composable () -> Unit) {
    val k = Tema.koyu
    val renkler = remember(k) { (if (k) darkColorScheme() else lightColorScheme()).copy(primary = Renk.ana, onPrimary = Renk.ustu, primaryContainer = Renk.anaAcik, onPrimaryContainer = Renk.yazi, secondaryContainer = Renk.anaAcik, onSecondaryContainer = Renk.yazi,
        background = Renk.zemin, onBackground = Renk.yazi, surface = Renk.zemin, onSurface = Renk.yazi, surfaceVariant = Renk.zemin, onSurfaceVariant = Renk.soluk, surfaceContainerLowest = Renk.kart, surfaceContainerLow = Renk.kart, surfaceContainer = Renk.kart,
        surfaceContainerHigh = Renk.kart, surfaceContainerHighest = Renk.dugme, outline = Renk.soluk, outlineVariant = Renk.cizgi, error = Renk.kotu) }
    MaterialTheme(colorScheme = renkler, typography = remember(k) { yazilar() }) { CompositionLocalProvider(LocalContentColor provides Renk.yazi, content = icerik) }
}
