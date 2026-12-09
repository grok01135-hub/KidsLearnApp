package com.kidslearn.playlearn

import android.annotation.SuppressLint
import android.content.pm.ApplicationInfo
import android.graphics.Color
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import java.util.Locale

/**
 * Hosts the offline learning app in assets/www and gives it the phone's text-to-speech voice.
 * All lessons, games, songs and animations live in the HTML/JS/CSS files, so you can edit them
 * without touching Kotlin. The page falls back to the browser voice when this bridge is missing.
 */
class MainActivity : AppCompatActivity(), TextToSpeech.OnInitListener {

    private lateinit var webView: WebView
    private var tts: TextToSpeech? = null
    private var ttsReady = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        tts = TextToSpeech(this, this)

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#BFE9FF"))
            overScrollMode = WebView.OVER_SCROLL_NEVER
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true          // saves stars and settings
                allowFileAccess = true            // lets the page read its own files in assets/www
                allowContentAccess = false
                mediaPlaybackRequiresUserGesture = false
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                textZoom = 100                    // ignore the phone's font-size setting so layouts stay tidy
            }
            webViewClient = object : WebViewClient() {
                // Kids stay inside the app: nothing outside the bundled pages is ever opened.
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                    !request.url.toString().startsWith("file:///android_asset/")
            }
            // Must be registered before loadUrl so the page sees it when it starts.
            addJavascriptInterface(TtsBridge(), "AndroidTTS")
        }
        if ((applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true)   // chrome://inspect works for debug builds only
        }
        setContentView(webView)
        webView.loadUrl("file:///android_asset/www/index.html")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                // The page goes back one screen if it can; at the home screen the app closes.
                webView.evaluateJavascript(
                    "(function(){return window.onAndroidBack ? window.onAndroidBack() : false;})()"
                ) { handled -> if (handled != "true") finish() }
            }
        })
    }

    // ---- text to speech ----
    override fun onInit(status: Int) {
        val engine = tts ?: return
        if (status != TextToSpeech.SUCCESS) return
        val result = engine.setLanguage(Locale.US)
        if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
            engine.setLanguage(Locale.getDefault())
        }
        engine.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(utteranceId: String?) {}
            override fun onDone(utteranceId: String?) = notifyDone(utteranceId)
            @Deprecated("Deprecated in Java")
            override fun onError(utteranceId: String?) = notifyDone(utteranceId)
            override fun onError(utteranceId: String?, errorCode: Int) = notifyDone(utteranceId)
        })
        ttsReady = true
    }

    /** Tells the page that an utterance finished, so lessons that speak in sequence can carry on. */
    private fun notifyDone(id: String?) {
        val safe = (id ?: "").filter { it.isDigit() }
        runOnUiThread {
            if (::webView.isInitialized) webView.evaluateJavascript("window.__ttsDone && window.__ttsDone('$safe')", null)
        }
    }

    /** Called from JavaScript as window.AndroidTTS.speak(...) / stop(). */
    inner class TtsBridge {
        @JavascriptInterface
        fun speak(text: String, rate: Double, pitch: Double, id: String) {
            val engine = tts
            if (engine == null || !ttsReady) {
                // No voice available (yet): let the lesson carry on instead of freezing.
                webView.postDelayed({ notifyDone(id) }, 600)
                return
            }
            engine.setSpeechRate(rate.toFloat().coerceIn(0.3f, 2.0f))
            engine.setPitch(pitch.toFloat().coerceIn(0.5f, 2.0f))
            val code = engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, id)
            if (code != TextToSpeech.SUCCESS) notifyDone(id)
        }

        @JavascriptInterface
        fun stop() {
            tts?.stop()
        }
    }

    // ---- full-screen, lifecycle ----
    private fun hideSystemBars() {
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
    }

    override fun onPause() {
        webView.evaluateJavascript("window.__pauseAudio && window.__pauseAudio()", null)
        tts?.stop()
        webView.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        tts?.stop()
        tts?.shutdown()
        tts = null
        webView.destroy()
        super.onDestroy()
    }
}
