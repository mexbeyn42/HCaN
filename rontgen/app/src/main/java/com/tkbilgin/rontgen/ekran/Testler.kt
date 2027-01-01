package com.tkbilgin.rontgen.ekran

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.hardware.biometrics.BiometricPrompt
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.media.*
import android.os.Build
import android.os.CancellationSignal
import android.os.VibrationEffect
import android.os.Vibrator
import android.provider.MediaStore
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.changedToUp
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.tkbilgin.rontgen.Kayit
import androidx.lifecycle.compose.LifecycleStartEffect
import com.tkbilgin.rontgen.arayuz.*
import com.tkbilgin.rontgen.para.Reklam
import com.tkbilgin.rontgen.t
import com.tkbilgin.rontgen.veri.Durum
import com.tkbilgin.rontgen.veri.Paketler
import com.tkbilgin.rontgen.veri.Pil
import com.tkbilgin.rontgen.veri.sayi
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.sin
import kotlin.math.sqrt

enum class Test(val tr: String, val en: String, val trAlt: String, val enAlt: String, val ikon: ImageVector, val tam: Boolean = false) {
    RENK("Ekran renkleri", "Screen colours", "Ölü piksel, leke ve yanma izi için ekranı tek renge boyar. Dokundukça renk değişir.", "Fills the screen with one colour to reveal dead pixels and burn-in. Tap for the next.", Ikon.Palette, true),
    DOKUNMA("Dokunmatik yüzey", "Touch surface", "Parmağınızı gezdirerek bütün kareleri boyayın. Boyanmayan yer arızalıdır.", "Drag your finger over every square. Squares that stay empty are faulty.", Ikon.TouchApp, true),
    COKLU("Çoklu dokunma", "Multi-touch", "Birkaç parmağınızı aynı anda ekrana koyun.", "Put several fingers on the screen at once.", Ikon.PanTool, true),
    HOPARLOR("Hoparlör ve ahize", "Speaker and earpiece", "Her çıkıştan ayrı ayrı ses çalar. Cızırtı veya sessizlik arızadır.", "Plays a tone on each output. Crackling or silence means a fault.", Ikon.VolumeUp),
    MIKROFON("Mikrofon", "Microphone", "Üç saniye kaydeder, sonra size dinletir. Kayıt saklanmaz.", "Records three seconds and plays it back. Nothing is stored.", Ikon.Mic),
    TITRESIM("Titreşim", "Vibration", "Farklı güçlerde titreşim verir.", "Vibrates with different strengths.", Ikon.Vibration),
    SENSOR("Sensörler", "Sensors", "Telefonu çevirin, üstünü elinizle kapatın; her satır tepki vermeli.", "Turn the phone and cover the top; every row should react.", Ikon.Sensors),
    TUSLAR("Yan tuşlar", "Side buttons", "Ses açma ve kısma tuşlarına basın.", "Press volume up and volume down.", Ikon.SmartButton),
    BIYOMETRI("Parmak izi / yüz", "Fingerprint / face", "Kayıtlı parmak izinizle veya yüzünüzle doğrulama ister.", "Asks for your enrolled fingerprint or face.", Ikon.Fingerprint),
    KAMERA("Kameralar", "Cameras", "Kamera uygulamasını açar. Ön ve arka lensleri, netlemeyi deneyin.", "Opens the camera app. Try front and rear lenses and focus.", Ikon.PhotoCamera),
    FLAS("Flaş", "Flash", "El fenerini açıp kapatır.", "Turns the torch on and off.", Ikon.FlashlightOn),
    SARJ("Şarj girişi", "Charging port", "Şarj kablosunu takıp çıkarın; kabloyu hafifçe oynatın, bağlantı kopmamalı.", "Plug and unplug the charger; wiggle it gently, it should stay connected.", Ikon.Power);
    val ad get() = t(tr, en)
    val alt get() = t(trAlt, enAlt)

    fun uygun(ctx: Context): Boolean = when (this) {
        BIYOMETRI -> Build.VERSION.SDK_INT >= 28 && (ctx.packageManager.hasSystemFeature(PackageManager.FEATURE_FINGERPRINT) || ctx.packageManager.hasSystemFeature("android.hardware.biometrics.face"))
        FLAS -> ctx.packageManager.hasSystemFeature(PackageManager.FEATURE_CAMERA_FLASH)
        else -> true
    }
}

object TestKayit {
    val sonuc = mutableStateMapOf<Test, Boolean>()
    fun yukle(c: Context) = Test.entries.forEach { x -> Kayit.al(c).getInt("test_${x.name}", 0).let { if (it != 0) sonuc[x] = it == 1 } }
    fun yaz(c: Context, x: Test, iyi: Boolean) { sonuc[x] = iyi; Kayit.al(c).edit().putInt("test_${x.name}", if (iyi) 1 else 2).apply() }
    fun sifirla(c: Context) { sonuc.clear(); Kayit.al(c).edit().apply { Test.entries.forEach { remove("test_${it.name}") } }.apply() }
}

/** Yan tuş testi açıkken MainActivity ses tuşlarını buraya verir. */
object Tuslar { var dinle: ((Int) -> Unit)? = null }

@Composable
fun SonucEtiketi(x: Test) = when (TestKayit.sonuc[x]) {
    true -> Etiket(t("Sorunsuz", "OK"), Renk.iyi, Renk.iyiAcik)
    false -> Etiket(t("Sorunlu", "Faulty"), Renk.kotu, Renk.kotuAcik)
    null -> Etiket(t("Denenmedi", "Not run"), Renk.soluk, Renk.zemin)
}

@Composable
fun TestListesi() {
    val g = YerelGezgin.current; val ctx = LocalContext.current
    Sayfa(t("Donanım testleri", "Hardware tests"), geri = false, eylem = {
        if (TestKayit.sonuc.isNotEmpty()) TextButton({ TestKayit.sifirla(ctx) }) { Text(t("Sıfırla", "Reset"), style = MaterialTheme.typography.labelLarge, color = Renk.ana) }
    }) {
        item { AnaDugme(t("Hepsini sırayla test et", "Run all in order"), ikon = Ikon.PlayArrow) { Test.entries.first { it.uygun(ctx) }.let { g.git("sira/${it.name}") } } }
        listOf(t("Ekran", "Screen") to listOf(Test.RENK, Test.DOKUNMA, Test.COKLU), t("Ses ve titreşim", "Sound and vibration") to listOf(Test.HOPARLOR, Test.MIKROFON, Test.TITRESIM),
            t("Sensör ve tuşlar", "Sensors and buttons") to listOf(Test.SENSOR, Test.TUSLAR, Test.BIYOMETRI), t("Kamera ve şarj", "Camera and charging") to listOf(Test.KAMERA, Test.FLAS, Test.SARJ)).forEach { (b, l) ->
            item { Baslik(b) }
            item { Kart { l.filter { it.uygun(ctx) }.forEachIndexed { i, x -> if (i > 0) Ayirici(); Oge(x.ad, null, x.ikon, son = { SonucEtiketi(x) }) { g.git("test/${x.name}") } } } }
        }
    }
}

/** sirali: sonuç verilince bir sonraki teste geçer. */
@Composable
fun TestEkrani(x: Test, sirali: Boolean) {
    val ctx = LocalContext.current; val g = YerelGezgin.current
    var calisiyor by remember(x) { mutableStateOf(false) }
    val liste = remember { Test.entries.filter { it.uygun(ctx) } }
    fun ver(iyi: Boolean?) {
        if (iyi != null) TestKayit.yaz(ctx, x, iyi)
        val sonraki = if (sirali) liste.getOrNull(liste.indexOf(x) + 1) else null
        if (sonraki != null) g.degistir("sira/${sonraki.name}") else {
            g.geri()
            if (iyi != null) ctx.etkinlik()?.let(Reklam::molada)
        }
    }
    if (calisiyor && x.tam) {
        TamEkran { calisiyor = false }
        when (x) {
            Test.RENK -> RenkTesti { calisiyor = false }
            Test.DOKUNMA -> DokunmaTesti { calisiyor = false; ver(true) }
            else -> CokluTesti()
        }
        return
    }
    Sayfa(x.ad, x.alt, eylem = { if (sirali) Text("${liste.indexOf(x) + 1} / ${liste.size}", Modifier.padding(end = 12.dp), style = MaterialTheme.typography.titleMedium, color = Renk.soluk) }) {
        if (sirali) item { LinearProgressIndicator({ (liste.indexOf(x) + 1f) / liste.size }, Modifier.fillMaxWidth(), trackColor = Renk.cizgi, drawStopIndicator = {}) }
        item {
            Kart { Column(Modifier.padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)) {
                IkonKutu(x.ikon, boy = 72)
                when (x) {
                    Test.RENK, Test.DOKUNMA, Test.COKLU -> AnaDugme(t("Başlat", "Start"), ikon = Ikon.PlayArrow) { calisiyor = true }
                    Test.HOPARLOR -> HoparlorTesti()
                    Test.MIKROFON -> MikrofonTesti()
                    Test.TITRESIM -> TitresimTesti()
                    Test.SENSOR -> SensorTesti()
                    Test.TUSLAR -> TusTesti()
                    Test.BIYOMETRI -> BiyometriTesti()
                    Test.KAMERA -> AnaDugme(t("Kamerayı aç", "Open camera"), ikon = Ikon.PhotoCamera) { if (!Paketler.baslat(ctx, Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA))) ctx.bildir(t("Kamera uygulaması bulunamadı", "No camera app found")) }
                    Test.FLAS -> FlasTesti()
                    Test.SARJ -> SarjTesti()
                }
            } }
        }
        item { Text(t("Sonuç nasıldı?", "How did it go?"), Modifier.padding(top = 6.dp), style = MaterialTheme.typography.titleMedium) }
        item { Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            YanDugme(t("Sorunlu", "Faulty"), Modifier.weight(1f), Ikon.Close, Renk.kotu) { ver(false) }
            AnaDugme(t("Sorunsuz", "OK"), Modifier.weight(1f), Ikon.Check, renk = Renk.iyi) { ver(true) }
        } }
        if (sirali) item { TextButton({ ver(null) }, Modifier.fillMaxWidth()) { Text(t("Bu testi atla", "Skip this test"), style = MaterialTheme.typography.labelLarge, color = Renk.soluk) } }
    }
}

@Composable
private fun TamEkran(cik: () -> Unit) {
    val a = LocalContext.current.etkinlik()
    BackHandler(onBack = cik)
    DisposableEffect(Unit) {
        val w = a?.window; val k = w?.let { WindowCompat.getInsetsController(it, it.decorView) }
        k?.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        k?.hide(WindowInsetsCompat.Type.systemBars())
        val p = w?.attributes?.screenBrightness ?: -1f
        w?.attributes = w?.attributes?.apply { screenBrightness = 1f }
        onDispose { k?.show(WindowInsetsCompat.Type.systemBars()); w?.attributes = w?.attributes?.apply { screenBrightness = p } }
    }
}

@Composable
private fun RenkTesti(bitti: () -> Unit) {
    val r = listOf(Color.White, Color.Black, Color.Red, Color.Green, Color.Blue, Color(0xFF808080))
    var i by remember { mutableIntStateOf(0) }
    Box(Modifier.fillMaxSize().background(r[i]).clickable(remember { androidx.compose.foundation.interaction.MutableInteractionSource() }, null, onClickLabel = t("Sonraki renk", "Next colour")) { if (i < r.lastIndex) i++ else bitti() }, Alignment.BottomCenter) {
        if (i == 0) Text(t("Dokunarak ilerleyin", "Tap to continue"), Modifier.padding(48.dp), color = Color(0xFF526575), style = MaterialTheme.typography.titleMedium)
    }
}

@Composable
private fun DokunmaTesti(bitti: () -> Unit) {
    val sut = 9; val sat = 18
    val dolu = remember { mutableStateMapOf<Int, Boolean>() }
    LaunchedEffect(dolu.size) { if (dolu.size == sut * sat) bitti() }
    Box(Modifier.fillMaxSize().background(Renk.zemin).pointerInput(Unit) {
        awaitPointerEventScope { while (true) { awaitPointerEvent().changes.forEach { c ->
            // Hızlı harekette atlanan kareler için geçmiş noktalar da işlenir.
            (c.historical.map { it.position } + c.position).forEach { p -> if (p.x in 0f..<size.width.toFloat() && p.y in 0f..<size.height.toFloat()) dolu[(p.y * sat / size.height).toInt() * sut + (p.x * sut / size.width).toInt()] = true }
            c.consume()
        } } }
    }, Alignment.Center) {
        Canvas(Modifier.fillMaxSize()) {
            val w = size.width / sut; val h = size.height / sat
            for (i in 0 until sut * sat) { val o = Offset(i % sut * w, i / sut * h); if (dolu[i] == true) drawRect(if (Tema.koyu) Color(0xFF1F6E49) else Color(0xFF7CCFA0), o, Size(w, h)); drawRect(Renk.cizgi, o, Size(w, h), style = Stroke(1.dp.toPx())) }
        }
        Text("${dolu.size} / ${sut * sat}\n" + t("Çıkmak için geri gidin", "Go back to exit"), style = MaterialTheme.typography.titleMedium, textAlign = TextAlign.Center)
    }
}

@Composable
private fun CokluTesti() {
    val n = remember { mutableStateMapOf<Long, Offset>() }; var enCok by remember { mutableIntStateOf(0) }
    val renkler = listOf(Renk.ana, Renk.mercan, Renk.mor, Renk.iyi, Renk.uyari)
    Box(Modifier.fillMaxSize().background(Renk.zemin).pointerInput(Unit) {
        awaitPointerEventScope { while (true) { awaitPointerEvent().changes.forEach { c -> if (c.changedToUp() || !c.pressed) n.remove(c.id.value) else n[c.id.value] = c.position; c.consume() }; enCok = maxOf(enCok, n.size) } }
    }, Alignment.Center) {
        Canvas(Modifier.fillMaxSize()) { n.forEach { (k, p) -> val r = renkler[(k % renkler.size).toInt()]; drawCircle(r.copy(.2f), 62.dp.toPx(), p); drawCircle(r, 62.dp.toPx(), p, style = Stroke(3.dp.toPx())) } }
        Text(t("Şu an ${n.size} parmak, en çok $enCok\nÇıkmak için geri gidin", "${n.size} now, $enCok at most\nGo back to exit"), style = MaterialTheme.typography.titleLarge, textAlign = TextAlign.Center)
    }
}

/** kanal: 0 sol, 1 sağ, 2 ikisi */
internal fun ton(ornek: Int, ms: Int, hz: Double, kanal: Int): ShortArray {
    val n = ornek * ms / 1000; val b = ShortArray(n * 2)
    for (i in 0 until n) {
        // Baştaki ve sondaki kısa yumuşatma tıkırtıyı önler.
        val z = minOf(1.0, i / 400.0, (n - 1 - i) / 400.0); val s = (sin(2 * PI * hz * i / ornek) * 18000 * z).toInt().toShort()
        if (kanal != 1) b[i * 2] = s; if (kanal != 0) b[i * 2 + 1] = s
    }
    return b
}

private fun cal(ctx: Context, v: ShortArray, ornek: Int, kanal: Int, ahize: Boolean) {
    val a = AudioTrack.Builder().setAudioAttributes(AudioAttributes.Builder().setUsage(if (ahize) AudioAttributes.USAGE_VOICE_COMMUNICATION else AudioAttributes.USAGE_MEDIA).setContentType(if (ahize) AudioAttributes.CONTENT_TYPE_SPEECH else AudioAttributes.CONTENT_TYPE_MUSIC).build())
        .setAudioFormat(AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(ornek).setChannelMask(kanal).build())
        .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(v.size * 2).build()
    try {
        val tur = if (ahize) AudioDeviceInfo.TYPE_BUILTIN_EARPIECE else AudioDeviceInfo.TYPE_BUILTIN_SPEAKER
        ctx.getSystemService(AudioManager::class.java).getDevices(AudioManager.GET_DEVICES_OUTPUTS).firstOrNull { it.type == tur }?.let { a.preferredDevice = it }
        a.write(v, 0, v.size); a.play()
        Thread.sleep(v.size * 1000L / ornek / (if (kanal == AudioFormat.CHANNEL_OUT_STEREO) 2 else 1) + 150)
    } finally { a.release() }
}

@Composable
private fun HoparlorTesti() {
    val ctx = LocalContext.current; val k = rememberCoroutineScope(); var calan by remember { mutableStateOf<Int?>(null) }
    listOf(t("Sol / üst kanal", "Left / top channel"), t("Sağ / alt kanal", "Right / bottom channel"), t("İki kanal birlikte", "Both channels"), t("Ahize (kulaklık)", "Earpiece")).forEachIndexed { i, a ->
        YanDugme(if (calan == i) t("Çalıyor…", "Playing…") else a, Modifier.fillMaxWidth(), Ikon.VolumeUp) {
            if (calan == null) { calan = i; k.launch { try { withContext(Dispatchers.IO) { cal(ctx, ton(44100, 1100, if (i == 3) 1000.0 else 660.0, if (i == 3) 2 else i), 44100, AudioFormat.CHANNEL_OUT_STEREO, i == 3) } } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (_: Exception) { ctx.bildir(t("Ses çalınamadı", "Could not play")) } finally { calan = null } } }
        }
    }
    Text(t("Medya sesini açın. Tek hoparlörlü telefonlarda iki kanal da aynı yerden gelir.", "Turn media volume up. Phones with one speaker play both channels from it."), style = MaterialTheme.typography.bodySmall, color = Renk.soluk)
}

@Composable
private fun MikrofonTesti() {
    val ctx = LocalContext.current; val k = rememberCoroutineScope()
    var d by remember { mutableIntStateOf(0) }; var sev by remember { mutableFloatStateOf(0f) }; var tepe by remember { mutableFloatStateOf(0f) }
    fun basla() { if (d == 0) k.launch { try { tepe = 0f; withContext(Dispatchers.IO) { d = 1; val v = kaydet { sev = it; tepe = maxOf(tepe, it) }; sev = 0f; d = 2; cal(ctx, v, 44100, AudioFormat.CHANNEL_OUT_MONO, false) } } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (_: Exception) { ctx.bildir(t("Mikrofon kullanılamadı", "Microphone unavailable")) } finally { d = 0 } } }
    val izin = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { if (it) basla() else ctx.bildir(t("Test için mikrofon izni gerekli", "Microphone permission is needed")) }
    LinearProgressIndicator({ sev }, Modifier.fillMaxWidth().height(14.dp), color = Renk.mercan, trackColor = Renk.cizgi, drawStopIndicator = {})
    Text(when (d) { 1 -> t("Kaydediliyor, konuşun…", "Recording, speak…"); 2 -> t("Kaydınız çalınıyor…", "Playing your recording…"); else -> if (tepe > 0) (if (tepe > .08f) t("Ses algılandı.", "Sound detected.") else t("Çok az ses algılandı.", "Very little sound detected.")) else "" }, style = MaterialTheme.typography.titleMedium)
    AnaDugme(t("Kaydı başlat", "Start recording"), ikon = Ikon.Mic, etkin = d == 0) { if (ctx.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) basla() else izin.launch(Manifest.permission.RECORD_AUDIO) }
}

@android.annotation.SuppressLint("MissingPermission") // çağıran izni denetler
private fun CoroutineScope.kaydet(seviye: (Float) -> Unit): ShortArray {
    val o = 44100; val t0 = maxOf(AudioRecord.getMinBufferSize(o, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), 4096)
    val r = AudioRecord(MediaRecorder.AudioSource.MIC, o, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, t0 * 2); val b = ShortArray(o * 3); var n = 0
    try { r.startRecording(); while (n < b.size && isActive) { val x = r.read(b, n, minOf(2048, b.size - n)); if (x <= 0) break; var m = 0; for (i in n until n + x) m = maxOf(m, abs(b[i].toInt())); seviye(sqrt(m / 32768f)); n += x } } finally { r.release() }
    return b.copyOf(maxOf(n, 1))
}

private fun Vibrator.titret(d: LongArray) = if (Build.VERSION.SDK_INT >= 26) vibrate(VibrationEffect.createWaveform(d, -1)) else @Suppress("DEPRECATION") vibrate(d, -1)

@Composable
private fun TitresimTesti() {
    val ctx = LocalContext.current
    @Suppress("DEPRECATION") val v = remember { ctx.getSystemService(Vibrator::class.java) }
    if (v?.hasVibrator() != true) { Text(t("Bu cihazda titreşim motoru yok.", "No vibration motor.")); return }
    AnaDugme(t("Kısa vuruşlar", "Short pulses"), ikon = Ikon.Vibration) { v.titret(longArrayOf(0, 60, 120, 60, 120, 60)) }
    YanDugme(t("Uzun ve güçlü", "Long and strong"), Modifier.fillMaxWidth()) { v.titret(longArrayOf(0, 900)) }
    if (Build.VERSION.SDK_INT >= 26 && v.hasAmplitudeControl()) YanDugme(t("Giderek artan", "Ramping up"), Modifier.fillMaxWidth()) { v.vibrate(VibrationEffect.createWaveform(longArrayOf(200, 200, 200, 200, 300), intArrayOf(30, 80, 140, 200, 255), -1)) }
}

/** Sensörü ekranda kaldıkça dinler. */
@Composable
fun sensor(tur: Int): FloatArray? {
    val ctx = LocalContext.current; var v by remember { mutableStateOf<FloatArray?>(null) }
    // Uygulama arka plana geçince sensör bırakılır.
    LifecycleStartEffect(tur) {
        val sm = ctx.getSystemService(SensorManager::class.java)
        val d = object : SensorEventListener { override fun onSensorChanged(e: SensorEvent) { v = e.values.clone() }; override fun onAccuracyChanged(s: Sensor?, a: Int) {} }
        sm.getDefaultSensor(tur)?.let { sm.registerListener(d, it, SensorManager.SENSOR_DELAY_UI) }
        onStopOrDispose { sm.unregisterListener(d) }
    }
    return v
}

@Composable
private fun SensorTesti() {
    val ctx = LocalContext.current; val sm = ctx.getSystemService(SensorManager::class.java)
    listOf(Triple(Sensor.TYPE_ACCELEROMETER, t("İvmeölçer", "Accelerometer"), 3f), Triple(Sensor.TYPE_GYROSCOPE, t("Jiroskop", "Gyroscope"), .8f), Triple(Sensor.TYPE_MAGNETIC_FIELD, t("Pusula", "Magnetometer"), 12f), Triple(Sensor.TYPE_LIGHT, t("Işık", "Light"), 15f), Triple(Sensor.TYPE_PROXIMITY, t("Yakınlık", "Proximity"), .5f)).forEach { (k, ad, esik) ->
        val yok = sm.getDefaultSensor(k) == null; val v = if (yok) null else sensor(k)
        var mn by remember { mutableFloatStateOf(Float.MAX_VALUE) }; var mx by remember { mutableFloatStateOf(-Float.MAX_VALUE) }
        LaunchedEffect(v) { v?.firstOrNull()?.let { mn = minOf(mn, it); mx = maxOf(mx, it) } }
        val tepki = mx - mn >= esik
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) { Text(ad, style = MaterialTheme.typography.titleMedium); Text(if (yok) t("Bu cihazda yok", "Not present") else v?.take(3)?.joinToString("   ") { sayi(it.toDouble()) } ?: "…", style = MaterialTheme.typography.bodySmall, color = Renk.soluk) }
            if (!yok) Etiket(if (tepki) t("Tepki verdi", "Reacted") else t("Bekleniyor", "Waiting"), if (tepki) Renk.iyi else Renk.soluk, if (tepki) Renk.iyiAcik else Renk.zemin)
        }
    }
}

@Composable
private fun TusTesti() {
    var art by remember { mutableStateOf(false) }; var az by remember { mutableStateOf(false) }
    DisposableEffect(Unit) { Tuslar.dinle = { if (it == android.view.KeyEvent.KEYCODE_VOLUME_UP) art = true else az = true }; onDispose { Tuslar.dinle = null } }
    listOf(t("Ses açma", "Volume up") to art, t("Ses kısma", "Volume down") to az).forEach { (a, v) -> Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) { Text(a, Modifier.weight(1f), style = MaterialTheme.typography.titleMedium); Etiket(if (v) t("Algılandı", "Detected") else t("Bekleniyor", "Waiting"), if (v) Renk.iyi else Renk.soluk, if (v) Renk.iyiAcik else Renk.zemin) } }
}

@Composable
private fun BiyometriTesti() {
    val ctx = LocalContext.current; var m by remember { mutableStateOf<Pair<String, Durum>?>(null) }
    AnaDugme(t("Doğrulamayı başlat", "Start verification"), ikon = Ikon.Fingerprint) {
        if (Build.VERSION.SDK_INT >= 28) BiometricPrompt.Builder(ctx).setTitle(t("Biyometri testi", "Biometric test")).setNegativeButton(t("Vazgeç", "Cancel"), ctx.mainExecutor) { _, _ -> }.build()
            .authenticate(CancellationSignal(), ctx.mainExecutor, object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(r: BiometricPrompt.AuthenticationResult?) { m = t("Tanındı, çalışıyor.", "Recognised, working.") to Durum.IYI }
                override fun onAuthenticationError(k: Int, s: CharSequence?) { if (k != 10 && k != 5) m = (s?.toString() ?: "") to Durum.UYARI }
                override fun onAuthenticationFailed() { m = t("Okudu ama eşleşmedi.", "Read, but no match.") to Durum.UYARI }
            })
    }
    m?.let { Text(it.first, color = Renk.durum(it.second), style = MaterialTheme.typography.titleMedium, textAlign = TextAlign.Center) }
}

@Composable
private fun FlasTesti() {
    val ctx = LocalContext.current; val cm = remember { ctx.getSystemService(CameraManager::class.java) }
    val id = remember { runCatching { cm.cameraIdList.firstOrNull { cm.getCameraCharacteristics(it)[CameraCharacteristics.FLASH_INFO_AVAILABLE] == true } }.getOrNull() }
    var acik by remember { mutableStateOf(false) }
    fun yap(v: Boolean) { try { id?.let { cm.setTorchMode(it, v); acik = v } } catch (_: Exception) { ctx.bildir(t("Flaş kullanılamadı", "Flash unavailable")) } }
    LifecycleStartEffect(Unit) { onStopOrDispose { if (acik) { runCatching { cm.setTorchMode(id!!, false) }; acik = false } } }
    AnaDugme(if (acik) t("Flaşı kapat", "Turn off") else t("Flaşı aç", "Turn on"), ikon = Ikon.FlashlightOn, etkin = id != null) { yap(!acik) }
}

@Composable
private fun SarjTesti() {
    val ctx = LocalContext.current; val p = oku(araMs = 700) { Pil.oku(ctx) } ?: return
    var kopma by remember { mutableIntStateOf(0) }; var onceki by remember { mutableStateOf<Boolean?>(null) }
    LaunchedEffect(p.kaynak) { val v = p.kaynak != 0; if (onceki == true && !v) kopma++; onceki = v }
    Text(Pil.kaynakAdi(p.kaynak), style = MaterialTheme.typography.headlineMedium)
    p.watt?.let { Text("${sayi(it)} W   ·   ${p.akimMa?.toInt()} mA   ·   ${sayi(p.voltaj, 2)} V", style = MaterialTheme.typography.titleMedium, color = Renk.soluk) }
    Text(t("Bağlantı $kopma kez kesildi", "Disconnected $kopma times"), style = MaterialTheme.typography.bodyMedium, color = if (kopma > 1) Renk.uyari else Renk.soluk)
}
