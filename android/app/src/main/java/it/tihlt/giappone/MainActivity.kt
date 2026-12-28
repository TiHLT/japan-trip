package it.tihlt.giappone

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.speech.RecognizerIntent
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale
import android.util.Log
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import java.io.File
import java.io.FileInputStream
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONObject

/**
 * Contenitore Android della PWA: carica i file web inclusi nell'APK
 * (funziona offline) e collega le funzioni native che una WebView non ha da sola:
 * salvataggio/importazione del backup, GPS, link esterni (Google Maps), tasto Indietro.
 */
class MainActivity : ComponentActivity() {

    private lateinit var web: WebView
    private val origin = "https://appassets.androidplatform.net"
    private val startUrl = "$origin/assets/www/index.html"

    private var pendingSave: String? = null
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private var geoOrigin: String? = null
    private var geoCallback: GeolocationPermissions.Callback? = null

    // Lettura vocale delle schede "Storia" (la WebView non ha speechSynthesis)
    private var tts: TextToSpeech? = null
    private var ttsReady = false
    private var pendingSpeak: String? = null

    // Salva il backup dove sceglie l'utente (Download, Drive…)
    private val createDoc = registerForActivityResult(
        ActivityResultContracts.CreateDocument("application/json")
    ) { uri ->
        val data = pendingSave
        pendingSave = null
        var ok = false
        if (uri != null && data != null) {
            ok = runCatching {
                contentResolver.openOutputStream(uri)?.use { it.write(data.toByteArray()) }
            }.isSuccess
        }
        js("window.__onSaved && window.__onSaved(${if (uri == null) "null" else ok.toString()})")
    }

    // Selettore file per "Importa Backup JSON"
    private val pickFile = registerForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        fileCallback?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
        fileCallback = null
    }

    // Permesso notifiche (Android 13+), chiesto alla prima programmazione dei promemoria
    private var askedNotif = false
    private val askNotif = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        if (!ok) Toast.makeText(this, "Notifiche disattivate: attivale in Impostazioni → App → Giappone", Toast.LENGTH_LONG).show()
    }
    private fun ensureNotifPermission() {
        if (Build.VERSION.SDK_INT >= 33 && !Reminders.canNotify(this) && !askedNotif) {
            askedNotif = true
            askNotif.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    // Dettatura delle spese: usa il riconoscimento vocale di sistema (Google)
    private val speech = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { res ->
        val txt = res.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
        js("window.__onSpeech && window.__onSpeech(${if (txt == null) "null" else JSONObject.quote(txt)})")
    }

    private val askLocation = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { res ->
        val granted = res.values.any { it }
        geoCallback?.invoke(geoOrigin, granted, false)
        geoCallback = null
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        WindowCompat.getInsetsController(window, window.decorView).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }

        web = WebView(this)
        web.setBackgroundColor(Color.parseColor("#0E0E10"))
        // La WebView ignora il padding: la si mette in un contenitore che lascia
        // spazio a barra di stato (orologio), barra di navigazione e tastiera.
        val root = FrameLayout(this)
        root.setBackgroundColor(Color.parseColor("#0E0E10"))
        root.addView(web, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        setContentView(root)
        cleanOldTiles()
        Reminders.ensureChannel(this)

        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            v.setPadding(bars.left, bars.top, bars.right, maxOf(bars.bottom, ime.bottom))
            WindowInsetsCompat.CONSUMED
        }

        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // localStorage = dati del viaggio
            databaseEnabled = true
            setGeolocationEnabled(true)
            allowFileAccess = false
            allowContentAccess = true
            mediaPlaybackRequiresUserGesture = true
            setSupportZoom(false)
            builtInZoomControls = false
            textZoom = 100
            userAgentString = "$userAgentString GiapponeApp"
        }

        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                val url = request.url
                val host = url.host ?: ""
                if (host.endsWith("tile.openstreetmap.org") || host.endsWith("tile.openstreetmap.fr")) return tile(request)
                return loader.shouldInterceptRequest(url)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val url = request.url
                if (url.host == Uri.parse(origin).host) return false
                openExternal(url)
                return true
            }
        }

        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams
            ): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                return try {
                    pickFile.launch("*/*"); true
                } catch (e: ActivityNotFoundException) {
                    fileCallback = null; false
                }
            }

            override fun onGeolocationPermissionsShowPrompt(o: String, cb: GeolocationPermissions.Callback) {
                val fine = ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.ACCESS_FINE_LOCATION)
                val coarse = ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.ACCESS_COARSE_LOCATION)
                if (fine == PackageManager.PERMISSION_GRANTED || coarse == PackageManager.PERMISSION_GRANTED) {
                    cb.invoke(o, true, false)
                } else {
                    geoOrigin = o; geoCallback = cb
                    askLocation.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION))
                }
            }
        }

        web.addJavascriptInterface(Bridge(), "AndroidBridge")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript("(window.__back && window.__back()) ? 'y' : 'n'") { r ->
                    if (r?.contains("y") != true) {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                        isEnabled = true
                    }
                }
            }
        })

        if (savedInstanceState != null) web.restoreState(savedInstanceState) else web.loadUrl(startUrl)
    }

    override fun onDestroy() {
        tts?.stop(); tts?.shutdown(); tts = null
        super.onDestroy()
    }

    private fun speak(text: String) {
        val engine = tts
        if (engine == null) {
            pendingSpeak = text
            tts = TextToSpeech(this) { status ->
                ttsReady = status == TextToSpeech.SUCCESS
                if (ttsReady) {
                    tts?.language = Locale.ITALIAN
                    tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                        override fun onStart(id: String?) {}
                        override fun onDone(id: String?) { if (id == "end") js("window.__onSpeakEnd && window.__onSpeakEnd()") }
                        @Deprecated("Deprecated in Java")
                        override fun onError(id: String?) { js("window.__onSpeakEnd && window.__onSpeakEnd()") }
                    })
                    pendingSpeak?.let { speakNow(it) }
                } else {
                    js("window.__onSpeakEnd && window.__onSpeakEnd()")
                    Toast.makeText(this, "Sintesi vocale non disponibile", Toast.LENGTH_SHORT).show()
                }
                pendingSpeak = null
            }
        } else if (ttsReady) speakNow(text) else pendingSpeak = text
    }

    private fun speakNow(text: String) {
        // il motore ha un limite di lunghezza: si divide per frasi
        val parts = text.split(Regex("(?<=[.!?])\\s+")).filter { it.isNotBlank() }
        parts.forEachIndexed { i, p ->
            tts?.speak(p, if (i == 0) TextToSpeech.QUEUE_FLUSH else TextToSpeech.QUEUE_ADD, null,
                if (i == parts.lastIndex) "end" else "p$i")
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    private fun openExternal(url: Uri) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, url).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (e: ActivityNotFoundException) {
            Toast.makeText(this, "Nessuna app per aprire il link", Toast.LENGTH_SHORT).show()
        }
    }

    /**
     * Tessere della mappa salvate su disco: restano disponibili offline.
     * Se il download non riesce si restituisce null e la WebView scarica la tessera
     * da sola (come un normale browser), così la mappa si vede comunque.
     */
    private fun tile(request: WebResourceRequest): WebResourceResponse? {
        val url = request.url
        val dir = File(filesDir, "tiles").apply { mkdirs() }
        val name = "osm_" + (url.host ?: "t").substringBefore('.') + "_" +
            url.toString().hashCode().toUInt().toString(16) + "_" + (url.lastPathSegment ?: "t")
        val f = File(dir, name)
        if (f.exists() && f.length() > 0L) return tileResponse(f)
        val ok = runCatching {
            val c = URL(url.toString()).openConnection() as HttpURLConnection
            c.connectTimeout = 8000; c.readTimeout = 12000
            c.instanceFollowRedirects = true
            // stesse intestazioni del browser (User-Agent, Referer, Accept…)
            request.requestHeaders.forEach { (k, v) -> runCatching { c.setRequestProperty(k, v) } }
            if (c.getRequestProperty("User-Agent").isNullOrBlank()) c.setRequestProperty("User-Agent", web.settings.userAgentString)
            c.setRequestProperty("Referer", "$origin/")
            val code = c.responseCode
            if (code == 200) {
                val tmp = File(dir, "$name.tmp")
                c.inputStream.use { inp -> tmp.outputStream().use { inp.copyTo(it) } }
                tmp.length() > 0 && tmp.renameTo(f)
            } else {
                Log.w("Giappone", "Tessera $url -> HTTP $code"); c.disconnect(); false
            }
        }.onFailure { Log.w("Giappone", "Tessera $url: $it") }.getOrDefault(false)
        return if (ok) tileResponse(f) else null
    }

    /** Elimina le tessere CARTO salvate in passato (contenevano "API KEY REQUIRED"). */
    private fun cleanOldTiles() {
        Thread {
            File(filesDir, "tiles").listFiles()?.forEach { if (!it.name.startsWith("osm_")) it.delete() }
        }.start()
    }

    private fun tileResponse(f: File) = WebResourceResponse(
        if (f.name.endsWith(".jpg")) "image/jpeg" else "image/png", null, 200, "OK",
        mapOf("Access-Control-Allow-Origin" to "*", "Cache-Control" to "max-age=31536000"),
        FileInputStream(f)
    )

    private fun js(code: String) = runOnUiThread { web.evaluateJavascript(code, null) }

    inner class Bridge {
        @JavascriptInterface
        fun scheduleReminders(json: String) {
            Reminders.save(this@MainActivity, json)
            Reminders.scheduleAll(this@MainActivity)
            if (json.length > 2) runOnUiThread { ensureNotifPermission() }
        }

        @JavascriptInterface
        fun testReminder() {
            runOnUiThread { ensureNotifPermission() }
            Reminders.scheduleTest(this@MainActivity)
        }

        @JavascriptInterface
        fun listen() {
            runOnUiThread {
                val i = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "it-IT")
                    .putExtra(RecognizerIntent.EXTRA_PROMPT, "Detta la spesa: cosa, quanto, chi ha pagato")
                try {
                    speech.launch(i)
                } catch (e: ActivityNotFoundException) {
                    Toast.makeText(this@MainActivity, "Riconoscimento vocale non disponibile: usa il microfono della tastiera", Toast.LENGTH_LONG).show()
                    js("window.__onSpeech && window.__onSpeech(null)")
                }
            }
        }

        @JavascriptInterface
        fun shareText(title: String, text: String) {
            runOnUiThread {
                val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text).putExtra(Intent.EXTRA_SUBJECT, title)
                startActivity(Intent.createChooser(send, title))
            }
        }

        @JavascriptInterface
        fun speak(text: String) { runOnUiThread { this@MainActivity.speak(text) } }

        @JavascriptInterface
        fun stopSpeak() { runOnUiThread { tts?.stop() } }

        @JavascriptInterface
        fun saveFile(name: String, content: String) {
            runOnUiThread {
                pendingSave = content
                try {
                    createDoc.launch(name)
                } catch (e: ActivityNotFoundException) {
                    pendingSave = null
                    js("window.__onSaved && window.__onSaved(false)")
                }
            }
        }
    }
}
