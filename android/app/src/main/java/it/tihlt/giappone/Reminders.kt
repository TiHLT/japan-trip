package it.tihlt.giappone

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import org.json.JSONArray

/**
 * Promemoria delle attività prenotate: la pagina web passa l'elenco
 * (istante + testo) e qui si programmano le sveglie di sistema.
 * L'elenco resta salvato, così dopo un riavvio del telefono si riprogramma da solo.
 */
object Reminders {
    const val CHANNEL = "promemoria"
    private const val PREFS = "promemoria"
    private const val BASE_CODE = 1000
    private const val TEST_CODE = 999
    const val ACTION_REMIND = "it.tihlt.giappone.REMIND"

    fun ensureChannel(ctx: Context) {
        if (Build.VERSION.SDK_INT >= 26) {
            val nm = ctx.getSystemService(NotificationManager::class.java)
            if (nm.getNotificationChannel(CHANNEL) == null) {
                val ch = NotificationChannel(CHANNEL, "Promemoria prenotazioni", NotificationManager.IMPORTANCE_HIGH)
                ch.description = "Alle 7:00 nei giorni con attività prenotate"
                nm.createNotificationChannel(ch)
            }
        }
    }

    fun save(ctx: Context, json: String) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("list", json).apply()
    }

    fun scheduleAll(ctx: Context) {
        val prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val am = ctx.getSystemService(AlarmManager::class.java) ?: return
        val old = prefs.getInt("count", 0)
        for (i in 0 until old) am.cancel(pending(ctx, BASE_CODE + i, null, null))
        val arr = runCatching { JSONArray(prefs.getString("list", "[]")) }.getOrDefault(JSONArray())
        val now = System.currentTimeMillis()
        var n = 0
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            val at = o.optLong("at")
            if (at <= now) continue
            setAlarm(am, at, pending(ctx, BASE_CODE + n, o.optString("title"), o.optString("text")))
            n++
        }
        prefs.edit().putInt("count", n).apply()
    }

    fun scheduleTest(ctx: Context) {
        val am = ctx.getSystemService(AlarmManager::class.java) ?: return
        setAlarm(am, System.currentTimeMillis() + 10_000,
            pending(ctx, TEST_CODE, "旅 Prova promemoria", "Così arriverà il promemoria delle 7:00 nei giorni con attività prenotate."))
    }

    private fun pending(ctx: Context, code: Int, title: String?, text: String?): PendingIntent {
        val i = Intent(ctx, ReminderReceiver::class.java).setAction(ACTION_REMIND)
        if (title != null) i.putExtra("title", title).putExtra("text", text).putExtra("id", code)
        return PendingIntent.getBroadcast(ctx, code, i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }

    private fun setAlarm(am: AlarmManager, at: Long, pi: PendingIntent) {
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
            } else {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
            }
        } catch (e: SecurityException) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
        }
    }

    fun canNotify(ctx: Context): Boolean =
        Build.VERSION.SDK_INT < 33 ||
            ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED

    fun show(ctx: Context, id: Int, title: String, text: String) {
        ensureChannel(ctx)
        if (!canNotify(ctx)) return
        val open = Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val pi = PendingIntent.getActivity(ctx, id, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val n = NotificationCompat.Builder(ctx, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_torii)
            .setColor(0xFFD9432F.toInt())
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(NotificationCompat.BigTextStyle().bigText(text))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setAutoCancel(true)
            .setContentIntent(pi)
            .build()
        try {
            NotificationManagerCompat.from(ctx).notify(id, n)
        } catch (e: SecurityException) { /* permesso revocato */ }
    }
}

class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        when (intent.action) {
            Reminders.ACTION_REMIND -> Reminders.show(
                ctx, intent.getIntExtra("id", 1),
                intent.getStringExtra("title") ?: "旅 Promemoria",
                intent.getStringExtra("text") ?: ""
            )
            Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED -> Reminders.scheduleAll(ctx)
        }
    }
}
