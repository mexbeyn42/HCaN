package com.tkbilgin.rontgen.arac

import android.media.MediaCodecList
import android.media.MediaFormat
import android.os.Build
import com.tkbilgin.rontgen.R
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.Durum
import kotlin.math.roundToInt

/** Uygulamayla gelen altışar saniyelik deneme videoları. */
enum class Klip(val ad: String, val tur: String, val ham: Int, val en: Int, val boy: Int, val kare: Int) {
    H264("H.264", "video/avc", R.raw.v_h264, 1920, 1080, 60),
    HEVC("H.265 / HEVC", "video/hevc", R.raw.v_hevc, 1920, 1080, 60),
    VP9("VP9", "video/x-vnd.on2.vp9", R.raw.v_vp9, 3840, 2160, 30),
    AV1("AV1", "video/av01", R.raw.v_av1, 1920, 1080, 60);
    val nitelik get() = (if (boy >= 2160) "4K" else "${boy}p") + " · $kare " + t("kare/sn", "fps")
}

object VideoOlcum {
    /** Çözücü adı; bu boyut ve hızda çözebilen yoksa null. */
    fun cozucu(k: Klip): String? = runCatching {
        MediaCodecList(MediaCodecList.REGULAR_CODECS).findDecoderForFormat(MediaFormat.createVideoFormat(k.tur, k.en, k.boy))
    }.getOrNull()

    fun donanim(ad: String): Boolean = runCatching {
        val c = MediaCodecList(MediaCodecList.ALL_CODECS).codecInfos.first { it.name == ad }
        if (Build.VERSION.SDK_INT >= 29) c.isHardwareAccelerated else !ad.startsWith("OMX.google") && !ad.startsWith("c2.android")
    }.getOrDefault(false)

    /** Ekranda görünen kare hızı; videonunkini aşan değer ölçüm payıdır. */
    fun hiz(kare: Int, ms: Long, hedef: Int): Int = if (ms <= 0) 0 else (kare * 1000.0 / ms).roundToInt().coerceAtMost(hedef)

    fun yorum(olculen: Int, hedef: Int): Pair<String, Durum> = when {
        olculen >= hedef * .93 -> t("Akıcı", "Smooth") to Durum.IYI
        olculen >= hedef * .7 -> t("Ara sıra takılıyor", "Some dropped frames") to Durum.UYARI
        else -> t("Takılıyor", "Stuttering") to Durum.KOTU
    }
}
