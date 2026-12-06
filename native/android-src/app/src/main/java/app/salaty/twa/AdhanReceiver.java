package app.salaty.twa;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.os.Build;

import androidx.core.content.ContextCompat;

/**
 * يتلقّى منبّهَ دخولِ الوقت فيَرفع الأذان، ثمّ يُسلّح الوقتَ الذي يليه.
 *
 * <p>بدءُ خدمةٍ أماميّةٍ من الخلفيّة ممنوعٌ في أندرويد ١٢ فما فوق إلّا في حالاتٍ
 * مستثناة، ومنها أن يكون البادئُ مُستقبِلَ منبّهٍ دقيق — وهي حالتُنا هذه.</p>
 */
public class AdhanReceiver extends BroadcastReceiver {

  public static final String ACTION_FIRE = "app.salaty.twa.ADHAN_FIRE";
  public static final String EXTRA_NAME  = "name";
  public static final String EXTRA_VOICE = "voice";   // مؤذّنُ هذه الصلاة إن اختاره المستخدم لها
  public static final String EXTRA_FAJR  = "fajr";
  public static final String EXTRA_KIND  = "kind";     // "pre" = تذكيرُ ما قبل الصلاة (لا أذان)
  public static final String EXTRA_TITLE = "title";
  public static final String EXTRA_BODY  = "body";

  @Override
  public void onReceive(Context context, Intent intent) {
    Context app = context.getApplicationContext();
    if (intent != null && AdhanService.ACTION_STOP.equals(intent.getAction())) { AdhanService.stopNow(app); return; }   // زرُّ «إيقاف» في الإشعار
    if (intent != null && "pre".equals(intent.getStringExtra(EXTRA_KIND))) {
      try { showPre(app, intent.getStringExtra(EXTRA_TITLE), intent.getStringExtra(EXTRA_BODY)); } catch (Exception ignored) {}
      try { AdhanScheduler.arm(app); } catch (Exception ignored) {}
      return;
    }
    try {
      if (AdhanScheduler.enabled(app)) {
        String name = intent == null ? "" : intent.getStringExtra(EXTRA_NAME);
        boolean fajr = intent != null && intent.getBooleanExtra(EXTRA_FAJR, false);

        /* مكالمةٌ جاريةٌ أو تسجيلُ صوتٍ (واتساب…): لا نرفع الأذانَ فوق صاحبِه، بل إشعارًا هادئًا باسم الصلاة */
        if (busyAudio(app)) {
          notifyQuiet(app, name);
          try { AdhanScheduler.arm(app); } catch (Exception ignored) {}
          return;
        }

        Intent svc = new Intent(app, AdhanService.class)
            .setAction(AdhanService.ACTION_PLAY)
            .putExtra(AdhanService.EXTRA_NAME, name == null ? "" : name)
            .putExtra(AdhanService.EXTRA_FAJR, fajr);
        String pv = intent == null ? null : intent.getStringExtra(EXTRA_VOICE);
        if (pv != null && !pv.isEmpty()) svc.putExtra(AdhanService.EXTRA_VOICE, AdhanService.cleanVoice(pv));

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          ContextCompat.startForegroundService(app, svc);
        } else {
          app.startService(svc);
        }
      }
    } catch (Exception ignored) {
      // لا نُسقِط إعادةَ التسليح مهما حدث للتشغيل: تفويتُ أذانٍ أهونُ من توقّفِ الجدول
    }
    // الوقتُ التالي: المنبّهاتُ الدقيقة تُطلَق مرّةً واحدة، فالتسليحُ يتجدّد هنا
    try { AdhanScheduler.arm(app); } catch (Exception ignored) {}
    try { PrayerWidget.refresh(app); } catch (Exception ignored) {}
  }

  /** إشعارُ «بقي عشر دقائق على الصلاة»: صوتُه صوتُ الإشعارات العاديّ (لا أذان) وقناتُه «التذكيرات» */
  private static void showPre(Context app, String title, String body) {
    NotificationManager nm = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
    if (nm == null) return;
    String channel = "reminders";
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm.getNotificationChannel(channel) == null) {
      NotificationChannel ch = new NotificationChannel(channel, "التذكيرات", NotificationManager.IMPORTANCE_HIGH);
      nm.createNotificationChannel(ch);
    }
    Intent open = new Intent(app, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    int f = PendingIntent.FLAG_UPDATE_CURRENT;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) f |= PendingIntent.FLAG_IMMUTABLE;
    PendingIntent pi = PendingIntent.getActivity(app, 7311, open, f);
    int icon = app.getResources().getIdentifier("ic_stat_icon", "drawable", app.getPackageName());
    Notification.Builder b = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) ? new Notification.Builder(app, channel) : new Notification.Builder(app);
    b.setContentTitle(title == null ? "" : title).setContentText(body == null ? "" : body)
        .setStyle(new Notification.BigTextStyle().bigText(body == null ? "" : body))
        .setSmallIcon(icon != 0 ? icon : android.R.drawable.ic_lock_idle_alarm)
        .setLargeIcon(largeLogo(app))
        .setContentIntent(pi).setAutoCancel(true);
    nm.notify((int) (System.currentTimeMillis() / 60000L % 100000L) + 800000, b.build());
  }

  /** شعارُ «صلاتي» الملوَّن كأيقونةٍ كبيرةٍ في الإشعار */
  static android.graphics.Bitmap largeLogo(android.content.Context c) {
    try {
      int id = c.getResources().getIdentifier("ic_notif_large", "drawable", c.getPackageName());
      return id != 0 ? android.graphics.BitmapFactory.decodeResource(c.getResources(), id) : null;
    } catch (Exception e) { return null; }
  }

  /** هل في الهاتف مكالمةٌ (خلويّةٌ أو تطبيق) أو تسجيلُ صوتٍ جارٍ؟ بلا أيّ إذن إضافيّ.
      إشاراتٌ متعدّدة لأنّ كلَّ واحدةٍ قد تغيب على هاتفٍ ما:
      1) وضعُ الصوت في النظام (رنين/مكالمة/اتّصالُ تطبيق).  2) مسارُ تشغيلٍ بغرض مكالمةٍ أو رنين (واتساب…).
      3) تسجيلٌ جارٍ من الميكروفون (رسالةٌ صوتيّة)؛ ونُهمل مصادرَ «التعرّف على الصوت/الكلمة المفتاحيّة» لأنّ المساعدَ الصوتيّ
         قد يُبقيها مفتوحةً دائمًا فيُكتم الأذانُ بلا سبب. */
  static boolean busyAudio(Context c) { return !busyReason(c).isEmpty(); }

  /** سببُ المنع نصًّا (للتشخيص)، أو "" إن لم يوجد مانع */
  static String busyReason(Context c) {
    String why = "";
    AudioManager am = null;
    try { am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE); } catch (Exception ignored) {}
    if (am == null) return "";
    try {
      int m = am.getMode();
      if (m == AudioManager.MODE_RINGTONE || m == AudioManager.MODE_IN_CALL || m == AudioManager.MODE_IN_COMMUNICATION
          || (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && m == AudioManager.MODE_CALL_SCREENING)) why += "mode=" + m + " ";
    } catch (Exception ignored) {}
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        java.util.List<android.media.AudioPlaybackConfiguration> pl = am.getActivePlaybackConfigurations();
        if (pl != null) for (android.media.AudioPlaybackConfiguration p : pl) {
          android.media.AudioAttributes at = p.getAudioAttributes();
          if (at == null) continue;
          int u = at.getUsage();
          if (u == android.media.AudioAttributes.USAGE_VOICE_COMMUNICATION
              || u == android.media.AudioAttributes.USAGE_VOICE_COMMUNICATION_SIGNALLING
              || u == android.media.AudioAttributes.USAGE_NOTIFICATION_RINGTONE) why += "play=" + u + " ";
        }
      }
    } catch (Exception ignored) {}
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        java.util.List<android.media.AudioRecordingConfiguration> rl = am.getActiveRecordingConfigurations();
        if (rl != null) for (android.media.AudioRecordingConfiguration r : rl) {
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && r.isClientSilenced()) continue;
          int src = r.getClientAudioSource();
          if (src == android.media.MediaRecorder.AudioSource.VOICE_RECOGNITION || src >= 1998) continue;
          why += "rec=" + src + " ";
        }
      }
    } catch (Exception ignored) {}
    return why.trim();
  }

  /** إشعارٌ هادئٌ بدل الأذان حين يوجد ما يمنعه (مكالمة/تسجيل) */
  static void notifyQuiet(Context c, String name) {
    try {
      String t = name == null || name.isEmpty() ? "حان وقتُ الصلاة" : "حان وقتُ صلاة " + name;
      showPre(c.getApplicationContext(), t, "الأذانُ لم يُرفع لوجود مكالمةٍ أو تسجيلٍ صوتيّ");
    } catch (Exception ignored) {}
  }
}
