package app.kinday.audio

import android.content.Context
import android.media.AudioManager
import android.media.ToneGenerator
import android.speech.tts.TextToSpeech
import java.util.Locale

class AudioTrainer(context: Context) : TextToSpeech.OnInitListener {
    private var tts: TextToSpeech? = TextToSpeech(context.applicationContext, this)
    private var isReady = false
    private val toneGen: ToneGenerator? = runCatching {
        ToneGenerator(AudioManager.STREAM_MUSIC, 45)
    }.getOrNull()

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            tts?.language = Locale.US
            isReady = true
        }
    }

    fun speak(text: String, slowMode: Boolean = true) {
        if (!isReady) return
        tts?.setSpeechRate(if (slowMode) 0.78f else 0.95f)
        tts?.setPitch(1.08f)
        tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, text.hashCode().toString())
    }

    fun playTapChime(enabled: Boolean = true) {
        if (!enabled) return
        toneGen?.startTone(ToneGenerator.TONE_PROP_BEEP, 110)
    }

    fun playSuccessChime(enabled: Boolean = true) {
        if (!enabled) return
        toneGen?.startTone(ToneGenerator.TONE_PROP_ACK, 200)
    }

    fun release() {
        tts?.stop()
        tts?.shutdown()
        tts = null
        toneGen?.release()
    }
}
