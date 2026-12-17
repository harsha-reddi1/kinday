package app.kinday.audio

import android.content.Context
import android.media.AudioManager
import android.media.ToneGenerator
import android.speech.tts.TextToSpeech
import java.util.Locale

class AudioTrainer(context: Context) : TextToSpeech.OnInitListener {
    private var tts: TextToSpeech? = TextToSpeech(context.applicationContext, this)
    private var isReady = false
    var hasNativeTeluguVoice: Boolean = false
        private set

    private val toneGen: ToneGenerator? = runCatching {
        ToneGenerator(AudioManager.STREAM_MUSIC, 45)
    }.getOrNull()

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val teLocale = Locale("te", "IN")
            val avail = tts?.isLanguageAvailable(teLocale) ?: TextToSpeech.LANG_NOT_SUPPORTED
            if (avail >= TextToSpeech.LANG_AVAILABLE) {
                tts?.language = teLocale
                hasNativeTeluguVoice = true
            } else {
                tts?.language = Locale("en", "IN")
                hasNativeTeluguVoice = false
            }
            isReady = true
        }
    }

    fun speakTelugu(
        teluguText: String,
        phoneticFallback: String,
        slowMode: Boolean = true,
        childVoice: Boolean = true
    ) {
        if (!isReady) return
        val spoken = if (hasNativeTeluguVoice) teluguText else phoneticFallback
        tts?.setSpeechRate(if (slowMode) 0.74f else 0.9f)
        tts?.setPitch(if (childVoice) 1.42f else 1.08f)
        tts?.speak(spoken, TextToSpeech.QUEUE_FLUSH, null, spoken.hashCode().toString())
    }

    fun speakTeluguTrain(
        wordTelugu: String,
        phraseTelugu: String,
        wordPhonetic: String,
        phrasePhonetic: String,
        slowMode: Boolean = true,
        childVoice: Boolean = true
    ) {
        if (!isReady) return
        val w = if (hasNativeTeluguVoice) wordTelugu else wordPhonetic
        val p = if (hasNativeTeluguVoice) phraseTelugu else phrasePhonetic
        tts?.setSpeechRate(if (slowMode) 0.74f else 0.9f)
        tts?.setPitch(if (childVoice) 1.42f else 1.08f)
        tts?.speak(w, TextToSpeech.QUEUE_FLUSH, null, "w_${w.hashCode()}")
        if (p != w) {
            tts?.speak(p, TextToSpeech.QUEUE_ADD, null, "p_${p.hashCode()}")
        }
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
