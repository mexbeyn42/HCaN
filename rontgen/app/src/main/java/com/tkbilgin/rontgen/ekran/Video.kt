package com.tkbilgin.rontgen.ekran

import android.graphics.SurfaceTexture
import android.media.MediaPlayer
import android.os.SystemClock
import android.view.Surface
import android.view.TextureView
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.LifecycleResumeEffect
import com.tkbilgin.rontgen.arac.Klip
import com.tkbilgin.rontgen.arac.VideoOlcum
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.Durum

/** hiz null: oynatılamadı. */
private data class VideoSonuc(val hiz: Int?)

@Composable
internal fun VideoTesti() {
    val sonuc = remember { mutableStateMapOf<Klip, VideoSonuc>() }; var simdi by remember { mutableStateOf<Klip?>(null) }; var hepsi by remember { mutableStateOf(false) }
    val cozucu = oku { Klip.entries.associateWith { k -> VideoOlcum.cozucu(k)?.let { it to VideoOlcum.donanim(it) } } }
    LifecycleResumeEffect(Unit) { onPauseOrDispose { simdi = null; hepsi = false } }
    Sayfa(Arac.VIDEO.ad, t("Uygulamadaki dört deneme videosunu oynatır ve ekrana gelen kareleri sayar. Yandaki sayaç atlamadan artmalı, kırmızı çizgi kesintisiz kaymalı.", "Plays four built-in test clips and counts the frames that reach the screen. The counter should not skip and the red mark should glide.")) {
        simdi?.let { k -> item(key = "oynatici") { Oynatici(k) { h ->
            sonuc[k] = VideoSonuc(h)
            simdi = if (hepsi) Klip.entries.getOrNull(k.ordinal + 1) else null
            if (simdi == null) hepsi = false
        } } }
        item { AnaDugme(if (simdi != null) t("Oynatılıyor…", "Playing…") else t("Hepsini sırayla oynat", "Play all in turn"), ikon = Ikon.PlayArrow, etkin = simdi == null) { sonuc.clear(); hepsi = true; simdi = Klip.entries.first() } }
        item { Kart { Klip.entries.forEachIndexed { i, k ->
            if (i > 0) HorizontalDivider(Modifier.padding(start = 76.dp, end = 16.dp), color = Renk.cizgi)
            val c = cozucu?.get(k)
            val alt = k.nitelik + when { cozucu == null -> ""; c == null -> "\n" + t("Çözücü yok; oynamayabilir", "No decoder; may not play"); c.second -> "\n" + t("Donanımla çözülür, az pil harcar", "Hardware decoding, saves battery"); else -> "\n" + t("Yazılımla çözülür, çok pil harcar", "Software decoding, uses more battery") }
            Oge(k.ad, alt, Ikon.Movie, Renk.mor, Renk.morAcik, son = {
                val s = sonuc[k]
                if (s == null) Icon(Ikon.PlayArrow, t("Oynat", "Play"), tint = Renk.soluk)
                else { val (m, d) = s.hiz?.let { VideoOlcum.yorum(it, k.kare) } ?: (t("Oynamadı", "Did not play") to Durum.UYARI)
                    Column(horizontalAlignment = Alignment.End) { Etiket(m, Renk.durum(d), Renk.durumAcik(d)); if (s.hiz != null) Text("${s.hiz} / ${k.kare}", Modifier.padding(top = 3.dp), style = MaterialTheme.typography.labelSmall, color = Renk.soluk) } }
            }) { if (simdi == null) { hepsi = false; simdi = k } }
        } } }
    }
}

@Composable
private fun Oynatici(k: Klip, bitti: (Int?) -> Unit) {
    val ctx = LocalContext.current; val son by rememberUpdatedState(bitti)
    Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(Renk.yazi).aspectRatio(16 / 9f)) {
        key(k) {
            AndroidView(modifier = Modifier.fillMaxSize(), factory = { c -> TextureView(c).apply {
                surfaceTextureListener = object : TextureView.SurfaceTextureListener {
                    var mp: MediaPlayer? = null; var yuzey: Surface? = null; var kare = 0; var ilk = 0L; var bildirildi = false
                    fun bitir(h: Int?) { if (!bildirildi) { bildirildi = true; post { son(h) } } }
                    override fun onSurfaceTextureAvailable(s: SurfaceTexture, w: Int, h: Int) {
                        yuzey = Surface(s)
                        try {
                            val f = ctx.resources.openRawResourceFd(k.ham)
                            mp = MediaPlayer().apply {
                                f.use { setDataSource(it.fileDescriptor, it.startOffset, it.length) }
                                setSurface(yuzey)
                                setOnPreparedListener { it.start() }
                                setOnCompletionListener { bitir(if (kare > 1) VideoOlcum.hiz(kare - 1, SystemClock.elapsedRealtime() - ilk, k.kare) else null) }
                                setOnErrorListener { _, _, _ -> bitir(null); true }
                                prepareAsync()
                            }
                        } catch (_: Exception) { bitir(null) }
                    }
                    override fun onSurfaceTextureUpdated(s: SurfaceTexture) { if (kare++ == 0) ilk = SystemClock.elapsedRealtime() }
                    override fun onSurfaceTextureSizeChanged(s: SurfaceTexture, w: Int, h: Int) {}
                    override fun onSurfaceTextureDestroyed(s: SurfaceTexture): Boolean { bildirildi = true; mp?.release(); mp = null; yuzey?.release(); return true }
                }
            } })
        }
    }
}
