package app.salaty.twa;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.VolumeProvider;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import java.io.File;

/**
 * خدمةٌ أماميّةٌ ترفع الأذانَ كاملًا — ثلاثَ دقائقَ لا ثلاثين ثانية.
 *
 * <p>نغمةُ الإشعار في أندرويد تُقصَّر إلى نحوِ ثلاثين ثانية ولا حيلةَ في ذلك،
 * فالأذانُ الكامل يحتاج مُشغِّلًا حقيقيًّا. والخدمةُ الأماميّة هي السبيلُ
 * الوحيدُ المسموحُ به لتشغيل صوتٍ طويلٍ والتطبيقُ مغلق.</p>
 *
 * <p>تُستدعى من {@link AdhanReceiver} عند دخول الوقت. وتَستعمل
 * {@code USAGE_ALARM} فيُسمَع الأذانُ على مستوى صوتِ المنبّه، ولا يُسكِته وضعُ
 * كتمِ الرنين — وهو المقصود: من كتَم هاتفَه لم يَقصِد تفويتَ الصلاة.</p>
 */
public class AdhanService extends Service {

  public static final String ACTION_PLAY = "app.salaty.twa.ADHAN_PLAY";
  public static final String ACTION_STOP = "app.salaty.twa.ADHAN_STOP";
  public static final String EXTRA_NAME  = "name";
  public static final String EXTRA_FAJR  = "fajr";
  public static final String EXTRA_VOICE = "voice";   // معاينةٌ بصوتٍ معيَّن؛ وإلّا الصوتُ المحفوظ في الإعدادات

  private static final String CHANNEL = "adhan_play";
  private static final int    NOTIF_ID = 7311;
  /** حدٌّ أقصى للتشغيل: لو تعذّر بلوغُ النهاية لسببٍ ما لم تَبقَ الخدمةُ عالقة. */
  private static final long   MAX_MS  = 8 * 60 * 1000L;

  /** الأذانُ يُسمَع الآن (تقرؤه خدمةُ الاستماع لتُوقف التلاوةَ ولو فاتتها الإشارةُ الأولى) */
  static volatile boolean playing = false;
  private MediaPlayer player;
  private PowerManager.WakeLock wake;
  private AudioManager audio;
  private AudioFocusRequest focusReq;
  private AudioManager.OnAudioFocusChangeListener focusLegacy;
  private final Handler handler = new Handler(Looper.getMainLooper());
  private Runnable guard;
  private MediaSession session;
  private boolean prepared = false;
  private Runnable watch;
  private int busyTicks = 0, stallTicks = 0, lastPos = -1, snapTicks = 0;
  private android.content.BroadcastReceiver screenRx;

  /* الخدمةُ الجارية: يوقفها زرُّ «إيقاف» في الإشعار (عبر AdhanReceiver) وزرُّ صفحة الأذان مباشرةً،
     بلا إعادة تشغيلٍ للخدمة (كان زرُّ الإشعار لا يعمل على بعض الهواتف — شكوى فريد، 6 ديسمبر 2026) */
  private static AdhanService running;
  static void stopNow(Context c) {
    log(c, "stop-btn");
    final AdhanService s = running;
    if (s != null) { s.handler.post(() -> { try { s.stopEverything(); } catch (Exception ignored) {} }); return; }
    try { c.stopService(new Intent(c, AdhanService.class)); } catch (Exception ignored) {}
    try { android.app.NotificationManager nm = (android.app.NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); if (nm != null) nm.cancel(NOTIF_ID); } catch (Exception ignored) {}
  }

  /** سجلُّ تشخيصٍ قصير (آخر 40 سطرًا) يُعرَض في الإعدادات: لمعرفة سببِ انقطاعِ الأذان على بعض الهواتف */
  static void log(Context c, String m) {
    try {
      android.content.SharedPreferences sp = AdhanScheduler.prefs(c);
      String old = sp.getString("alog", "");
      String line = new java.text.SimpleDateFormat("dd HH:mm:ss", java.util.Locale.US).format(new java.util.Date()) + " " + m + "\n";
      String[] ls = (old + line).split("\n");
      StringBuilder sb = new StringBuilder();
      for (int i = Math.max(0, ls.length - 150); i < ls.length; i++) sb.append(ls[i]).append('\n');
      sp.edit().putString("alog", sb.toString()).apply();
    } catch (Exception ignored) {}
  }
  static String readLog(Context c) {
    try { return AdhanScheduler.prefs(c).getString("alog", ""); } catch (Exception e) { return ""; }
  }

  @Override public IBinder onBind(Intent i) { return null; }

  @Override
  public int onStartCommand(Intent intent, int flags, int startId) {
    String action = intent == null ? ACTION_PLAY : intent.getAction();

    if (ACTION_STOP.equals(action)) {
      stopEverything();
      return START_NOT_STICKY;
    }
    running = this;

    String name = intent == null ? "" : intent.getStringExtra(EXTRA_NAME);
    voiceOverride = intent == null ? null : intent.getStringExtra(EXTRA_VOICE);
    boolean fajr = intent != null && intent.getBooleanExtra(EXTRA_FAJR, false);
    if (name == null) name = "";

    /* لا بدّ من startForeground خلال خمسِ ثوانٍ من بدء الخدمة وإلّا قتَلها النظام.
       فنُقدّمه على كلّ شيء، قبل المُشغِّل وقبل قفلِ الاستيقاظ. */
    Notification n = buildNotification(name, fajr);
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
    } else {
      startForeground(NOTIF_ID, n);
    }

    // أذانٌ يعمل بالفعل: لا نَبدأ فوقه أذانًا آخر
    if (player != null && player.isPlaying()) return START_NOT_STICKY;

    /* مكالمةٌ أو تسجيلُ صوتٍ جارٍ: لا أذانَ (حتّى لو وصل الطلبُ من غير المستقبِل: معاينة…). الخدمةُ الأماميّة بدأت أعلاه فلا مخالفة */
    if (AdhanReceiver.busyAudio(this)) {
      AdhanReceiver.notifyQuiet(this, name);
      stopEverything();
      return START_NOT_STICKY;
    }

    busyTicks = 0; stallTicks = 0; lastPos = -1; snapTicks = 0; lastKickAt = 0; resumeAt = 0;
    log(this, "start " + name + " sdk=" + Build.VERSION.SDK_INT + " " + Build.MANUFACTURER);
    acquireWake();
    requestFocus();
    startScreenLog();
    play();
    if (player != null) startVolumeKeyStop();   // دائمًا: أزرارُ الصوت تتحكّم في صوت الأذان (خفضٌ/رفع)، أو خفضُه يوقفه إن فُعِّل الخيار
    if (player != null) playing = true;
    if (player != null && !signalled) { signalled = true; AdhanPlugin.emitAdhanState(true); }   // الأذانُ أولى: تُوقَف التلاوةُ مؤقّتًا

    guard = new Runnable() { @Override public void run() { stopEverything(); } };
    handler.postDelayed(guard, MAX_MS);
    return START_NOT_STICKY;
  }

  /* ===== الإشعار المصاحب ===== */

  private Notification buildNotification(String name, boolean fajr) {
    ensureChannel();

    Intent open = new Intent(this, MainActivity.class)
        .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    Intent stop = new Intent(this, AdhanReceiver.class).setAction(ACTION_STOP);

    int f = PendingIntent.FLAG_UPDATE_CURRENT;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) f |= PendingIntent.FLAG_IMMUTABLE;
    PendingIntent piOpen = PendingIntent.getActivity(this, 1, open, f);
    PendingIntent piStop = PendingIntent.getBroadcast(this, 2, stop, f);

    String title = name.isEmpty() ? "الأذان" : ("حان وقتُ صلاة " + name);
    String body  = (fajr ? "الصلاةُ خيرٌ من النوم" : "حيَّ على الصلاة · حيَّ على الفلاح") + (volStop() ? " — اضغط «خفض الصوت» للإيقاف" : (powerStop() ? " — اضغط زرّ القفل مرّتين للإيقاف" : ""));

    Notification.Builder b = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
        ? new Notification.Builder(this, CHANNEL)
        : new Notification.Builder(this);

    b.setContentTitle(title)
     .setContentText(body)
     .setSmallIcon(getResources().getIdentifier("ic_stat_icon", "drawable", getPackageName()) != 0
         ? getResources().getIdentifier("ic_stat_icon", "drawable", getPackageName())
         : android.R.drawable.ic_lock_idle_alarm)
     .setLargeIcon(AdhanReceiver.largeLogo(this))
     .setContentIntent(piOpen)
     .setOngoing(true)
     .setAutoCancel(false)
     .addAction(0, "إيقاف", piStop);

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
      b.setCategory(Notification.CATEGORY_ALARM);
      b.setVisibility(Notification.VISIBILITY_PUBLIC);
    }
    return b.build();
  }

  private void ensureChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
    /* أهمّيّةٌ منخفضة عن قصد: الصوتُ يأتي من المُشغِّل لا من الإشعار، فلو رفعناها
       صدَحت نغمةُ الإشعار فوق الأذان. */
    NotificationChannel ch = new NotificationChannel(CHANNEL, "رفعُ الأذان",
        NotificationManager.IMPORTANCE_LOW);
    ch.setDescription("الإشعارُ المصاحبُ للأذان أثناء رفعه، وفيه زرُّ الإيقاف");
    ch.setSound(null, null);
    ch.enableVibration(false);
    ch.setShowBadge(false);
    nm.createNotificationChannel(ch);
  }

  /* ===== التشغيل ===== */

  /** صوتُ المعاينة إن مُرِّر، وإلّا ما اختاره المستخدمُ ("wadee" الافتراضيّ أو "alt"). */
  private String voiceOverride = null;
  private String voice() {
    if (voiceOverride != null && !voiceOverride.isEmpty()) return voiceOverride;
    try { return AdhanScheduler.prefs(this).getString("voice", "saqqaf"); } catch (Exception e) { return "saqqaf"; }
  }

  /** مجلّدُ المؤذّنين المُنزَّلين (داخل مساحة التطبيق الخاصّة) */
  static File voiceDir(Context c) { return new File(c.getFilesDir(), "adhan"); }
  /** «alt» أو «dl_<id>» صالحٌ، وغيرُه ← الافتراضيّ */
  static String cleanVoice(String v) {
    if ("alt".equals(v)) return "alt";
    if (v != null && v.matches("dl_[a-z0-9]{3,24}")) return v;
    if ("wadee".equals(v) || "saqqafajr".equals(v) || "amrani".equals(v)) return v;
    return "saqqaf";   /* الافتراضيّ: هاشم السقاف المضمَّن (أمرُ فريد، 15 ديسمبر 2026)؛ «saqqafajr» أذانُه للفجر */
  }

  private void play() {
    /* "alt": صوتٌ ثانٍ اختياريّ (adhan_alt) لا يوجد إلّا في بناءٍ وُضع له الملفّ؛ فإن غاب رجعنا إلى الصوت الافتراضيّ */
    int res = 0;
    File dl = null;
    String v = cleanVoice(voice());
    if (v.startsWith("dl_")) {   /* مؤذّنٌ مُنزَّل: إن غاب الملفُّ أو تلف رجعنا إلى الافتراضيّ */
      File f = new File(voiceDir(this), v.substring(3) + ".m4a");
      if (f.isFile() && f.length() > 100 * 1024) dl = f;
    }
    /* هاشم السقاف (العاديّ والفجر) ومحمد العمراني مضمَّنون في الحزمة (assets/public/audio)؛ فإن تعذّر فتحُه رجعنا إلى وديع اليمني اليمني */
    String assetPath = null;
    if (dl == null && ("saqqaf".equals(v) || "saqqafajr".equals(v) || "amrani".equals(v))) {
      String ap = "public/audio/adhan-" + v + ".m4a";
      AssetFileDescriptor t = null;
      try { t = getAssets().openFd(ap); assetPath = ap; } catch (Exception e) { log(this, "asset-missing " + ap); }
      finally { if (t != null) { try { t.close(); } catch (Exception ignored) {} } }
    }
    if (dl == null && "alt".equals(v)) res = getResources().getIdentifier("adhan_alt", "raw", getPackageName());
    if (dl == null && assetPath == null && res == 0) res = getResources().getIdentifier("adhan_wadee", "raw", getPackageName());
    if (dl == null && assetPath == null && res == 0) { stopEverything(); return; }   // لا ملفَّ صوت: لا نُبقي الخدمةَ عالقة
    /* نبني المُشغِّلَ يدويًّا ولا نستعمل MediaPlayer.create: تلك تُحضِّر الملفَّ
       فورًا، وضبطُ خصائصِ الصوت بعد التحضير يرمي IllegalStateException. وضبطُها
       قبلَه هو ما يجعل الأذانَ يخرج على مسار المنبّه لا على مسار الوسائط. */
    AssetFileDescriptor afd = null;
    try {
      player = new MediaPlayer();
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
        player.setAudioAttributes(new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build());
      } else {
        player.setAudioStreamType(AudioManager.STREAM_ALARM);
      }
      if (dl != null) {
        player.setDataSource(dl.getAbsolutePath());
      } else if (assetPath != null) {
        afd = getAssets().openFd(assetPath);
        player.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
      } else {
        afd = getResources().openRawResourceFd(res);
        if (afd == null) { stopEverything(); return; }
        player.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
      }
      player.setLooping(false);
      player.setOnCompletionListener(mp -> { log(this, "completed"); stopEverything(); });
      player.setOnErrorListener((mp, what, extra) -> { log(this, "error " + what + "/" + extra); stopEverything(); return true; });
      try { player.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK); } catch (Exception ignored) {}
      player.setOnPreparedListener(mp -> {
        prepared = true;
        if (resumeAt > 0) { try { mp.seekTo(resumeAt); } catch (Exception ignored) {} resumeAt = 0; }
        mp.start(); startWatch();
      });
      player.prepareAsync();
    } catch (Exception e) {
      stopEverything();
    } finally {
      if (afd != null) { try { afd.close(); } catch (Exception ignored) {} }
    }
  }

  private void requestFocus() {
    audio = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
    if (audio == null) return;
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        focusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
            .setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build())
            .setOnAudioFocusChangeListener(this::onFocus)
            .build();
        audio.requestAudioFocus(focusReq);
      } else {
        focusLegacy = this::onFocus;
        audio.requestAudioFocus(focusLegacy, AudioManager.STREAM_ALARM,
            AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
      }
    } catch (Exception ignored) {}
  }

  /** الأذانُ لا يتوقّف لأنّ غيرَه أخذ التركيز: نسجّل ونُعيد الطلبَ ونتأكّد من الصوت والتشغيل */
  private void onFocus(int change) {
    log(this, "focus=" + change);
    if (change == AudioManager.AUDIOFOCUS_GAIN) return;
    handler.post(() -> {
      try {
        if (player == null) return;
        player.setVolume(1f, 1f);
        if (prepared && !player.isPlaying()) player.start();
        if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) requestFocus();
      } catch (Exception ignored) {}
    });
  }

  /** لقطةُ حالةِ الصوت في النظام: لمعرفة هل يكتم النظامُ الصوتَ والمشغّلُ يعمل */
  private void snapshot() {
    try {
      AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
      StringBuilder sb = new StringBuilder("snap");
      if (am != null) {
        sb.append(" alarm=").append(am.getStreamVolume(AudioManager.STREAM_ALARM)).append('/').append(am.getStreamMaxVolume(AudioManager.STREAM_ALARM));
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) sb.append(" mute=").append(am.isStreamMute(AudioManager.STREAM_ALARM));
        sb.append(" ringer=").append(am.getRingerMode()).append(" mode=").append(am.getMode());
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          java.util.List<android.media.AudioPlaybackConfiguration> pl = am.getActivePlaybackConfigurations();
          sb.append(" players=");
          if (pl != null) for (android.media.AudioPlaybackConfiguration c : pl) { android.media.AudioAttributes a = c.getAudioAttributes(); sb.append(a == null ? "?" : String.valueOf(a.getUsage())).append(','); }
        }
      }
      android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
      if (nm != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) sb.append(" dnd=").append(nm.getCurrentInterruptionFilter());
      PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
      if (pm != null) { sb.append(" idle=").append(Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && pm.isDeviceIdleMode()).append(" scr=").append(pm.isInteractive()); }
      if (player != null) sb.append(" pos=").append(player.getCurrentPosition() / 1000);
      log(this, sb.toString());
    } catch (Exception ignored) {}
  }

  private void startScreenLog() {
    try {
      startedAt = android.os.SystemClock.elapsedRealtime(); lastFlipAt = 0;
      holdScreen();
      screenRx = new android.content.BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
          boolean on = Intent.ACTION_SCREEN_ON.equals(i.getAction());
          log(AdhanService.this, "screen " + (on ? "on" : "off"));
          long now = android.os.SystemClock.elapsedRealtime();
          /* إضاءةٌ وحدَها أو انطفاءٌ وحدَه لا يُوقف الأذانَ أبدًا (مهلةُ الشاشة، شاشةُ القفل، رفعُ الهاتف، إشعارٌ آخر…).
             الإيقافُ بضغطتين على زرّ القفل: تبدّلان للشاشة (إضاءةٌ ثم انطفاء، أو العكس) في أقلَّ من 4 ثوانٍ. */
          if (powerPressed(now)) { log(AdhanService.this, "power-stop " + (on ? "on" : "off") + " gap=" + (now - lastFlipAt)); stopEverything(); return; }
          lastFlipAt = now;
          try { if (player != null && prepared && !player.isPlaying()) player.start(); if (player != null) player.setVolume(1f, 1f); } catch (Exception ignored) {}
        }
      };
      android.content.IntentFilter f = new android.content.IntentFilter(Intent.ACTION_SCREEN_ON);
      f.addAction(Intent.ACTION_SCREEN_OFF);
      registerReceiver(screenRx, f);
    } catch (Exception ignored) { screenRx = null; }
  }

  /* ===== إيقافُ الأذان بزرّ القفل/التشغيل (طلبُ فريد، 16 ديسمبر 2026؛ 2.0.151؛ وأُصلح في 18 ديسمبر 2026) =====
     أندرويد لا يُبلغ التطبيقاتِ بضغطة زرّ التشغيل نفسِها، وإنّما بإضاءة الشاشة وانطفائها؛ وتنطفئ الشاشةُ وحدَها بانتهاء مهلتها
     (وعلى شاشة القفل بعد ثوانٍ)، وتُضيئها أشياءُ أخرى (رفعُ الهاتف، إشعار). وقد بيّن سجلُّ هاتف فريد (شاومي) أنّ كلّ انقطاعٍ للأذان
     كان من هذا: انطفاءٌ ذاتيٌّ عُدَّ ضغطةً (قفلُ الشاشة الخافتة لا يحترمه النظام)، أو إضاءةٌ بعد سكوت الأذان عُدَّت ضغطة.
     فصار الإيقافُ بضغطتين متتاليتين فقط: تبدّلان للشاشة في أقلَّ من 4 ثوانٍ (POWER_TAP_MS). والمهلةُ الذاتيّة لا تأتي بعد
     إضاءةٍ بأقلَّ من ذلك، ولا يُضيء الشاشةَ شيءٌ بعد انطفائها بأقلَّ من ذلك إلّا يدُ المستخدم. ويُهمَل أوّلُ ثانيتين من الأذان.
     قفلُ الشاشة الخافتة باقٍ (حيث يحترمه النظامُ لا تنطفئ الشاشةُ وحدَها أثناء الأذان) ولا يُضيئها إن كانت مطفأة.
     خيارٌ في الإعدادات (مفعَّلٌ افتراضيًّا). لم يُجرَّب على هاتف. */
  private static final long POWER_TAP_MS = 4000;
  private PowerManager.WakeLock screenLock;
  private long startedAt = 0, lastFlipAt = 0;
  private boolean powerStop() {
    try { return AdhanScheduler.prefs(this).getBoolean("power_stop", true); } catch (Exception e) { return true; }
  }
  @SuppressWarnings("deprecation")
  private void holdScreen() {
    if (!powerStop()) return;
    try {
      PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
      if (pm == null) return;
      screenLock = pm.newWakeLock(PowerManager.SCREEN_DIM_WAKE_LOCK, "salaty:adhan-screen");
      screenLock.setReferenceCounted(false);
      screenLock.acquire(MAX_MS);
    } catch (Exception e) { screenLock = null; log(this, "screen-lock-fail"); }
  }
  /** ضغطتان على زرّ القفل: هذا التبدّلُ جاء بعد تبدّلٍ سابقٍ (أثناء هذا الأذان) بأقلَّ من 4 ثوانٍ */
  private boolean powerPressed(long now) {
    if (!powerStop() || !playing) return false;
    if (now - startedAt < 2000) return false;
    return lastFlipAt > 0 && now - lastFlipAt < POWER_TAP_MS;
  }

  private void acquireWake() {
    try {
      PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
      if (pm == null) return;
      wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "salaty:adhan");
      wake.setReferenceCounted(false);
      wake.acquire(MAX_MS);
    } catch (Exception ignored) {}
  }

  /* ===== إيقافُ الأذان بزرّ «خفض الصوت» =====
     أندرويد لا يُتيح لتطبيقٍ في الخلفيّة أن يسمع أزرارَ الصوت إلا عبر جلسةِ وسائطَ فعّالةٍ تعمل. فنُنشئ جلسةً بمزوِّد صوتٍ نسبيّ
     (VolumeProvider)، فتصلنا ضغطةُ الزرّ ولو كانت الشاشةُ مطفأةً أو الهاتفُ مقفلًا:
       • خفض الصوت  ⇐ يُوقَف الأذان.
       • رفع الصوت  ⇐ يرتفع صوتُ المنبّه درجةً كالمعتاد.
     وزرُّ «إيقاف» في الإشعار باقٍ كما كان. الإيقافُ بخفض الصوت خيارٌ في الإعدادات (مفعَّلٌ افتراضيًّا)؛ وإن أُطفئ خفّض الزرُّ صوتَ الأذان درجةً كأيّ منبّه
     (الجلسةُ تُنشأ دائمًا، وإلّا ذهب الزرُّ إلى صوت الوسائط ولم يتغيّر الأذان — شكوى فريد، 4 ديسمبر 2026). */
  /** خيارٌ في الإعدادات (مفعَّلٌ افتراضيًّا): خفضُ الصوت يوقف الأذان بدل أن يخفّضه. */
  private boolean volStop() {
    try { return AdhanScheduler.prefs(this).getBoolean("vol_stop", false); } catch (Exception e) { return false; }
  }

  /* حارسُ الاستمرار: لا نُوقف الأذانَ مؤقّتًا أبدًا (لا زرَّ إيقافٍ مؤقّت)، فإن وُجد المُشغِّلُ واقفًا وهو لم يَنتهِ فالسببُ من النظام
     (تركيزُ صوتٍ، أو نومُ المعالج، أو جلسةُ وسائط) — فنُعيده فورًا بدل أن ينتظر لمسةً من المستخدم. */
  private void startWatch() {
    if (watch != null) return;
    watch = new Runnable() {
      @Override public void run() {
        try {
          /* بدأت مكالمةٌ أو تسجيلٌ والأذانُ يعمل: يُسكَت — بعد ثلاثِ ثوانٍ متتاليةٍ، كي لا تقطعه إشارةٌ عابرةٌ (يحدث على بعض الهواتف) */
          if (player != null) {
            String why = AdhanReceiver.busyReason(AdhanService.this);
            if (!why.isEmpty()) {
              if (++busyTicks >= 3) { log(AdhanService.this, "busy-stop " + why); stopEverything(); return; }
            } else busyTicks = 0;
          }
          if (player != null && prepared && (snapTicks++ % 10) == 0) snapshot();
          if (player != null && prepared) {
            player.setVolume(1f, 1f);
            int dur = player.getDuration(), pos = player.getCurrentPosition();
            if (!player.isPlaying()) {
              if (dur > 0 && pos < dur - 1500) { log(AdhanService.this, "restart paused pos=" + pos); player.start(); }   // لا نُعيد ما انتهى فعلًا
            } else if (pos == lastPos && dur > 0 && pos < dur - 1500) {
              /* يقول إنّه يعمل لكنّ الموضعَ لا يتقدّم (يحدث حين يوقف النظامُ المخرجَ بصمت): نُعيد تشغيلَه من موضعه */
              /* المرّةُ الأولى: نُعيد الطلبَ والتشغيلَ من الموضع نفسِه بلا إيقافٍ مؤقّت (pause كان يُسكته ثوانيَ أخرى)؛
                 فإن عَلِق ثانيةً في الدقيقة نفسِها بنينا المُشغِّلَ من جديد على الموضع نفسِه. لا شيءَ من هذا يُضيء الشاشة. */
              if (++stallTicks >= 3) {
                stallTicks = 0;
                long nowK = android.os.SystemClock.elapsedRealtime();
                if (lastKickAt > 0 && nowK - lastKickAt < 60000) { lastKickAt = nowK; log(AdhanService.this, "stall-rebuild pos=" + pos); rebuildAt(pos); }
                else { lastKickAt = nowK; log(AdhanService.this, "stall-kick pos=" + pos); requestFocus(); player.seekTo(pos); player.start(); }
              }
            } else stallTicks = 0;
            lastPos = pos;
          }
        } catch (Exception ignored) {}
        if (player != null && watch != null) handler.postDelayed(this, 1000);
      }
    };
    handler.postDelayed(watch, 1000);
  }

  /** مُشغِّلٌ جديدٌ للملفّ نفسِه يبدأ من الموضع الذي عَلِق عنده (الحارسُ يبقى يعمل) */
  private int resumeAt = 0;
  private long lastKickAt = 0;
  private void rebuildAt(int pos) {
    MediaPlayer old = player;
    player = null; prepared = false; lastPos = -1;
    try { if (old != null) { old.setOnCompletionListener(null); old.setOnErrorListener(null); old.release(); } } catch (Exception ignored) {}
    if (!playing) return;
    resumeAt = pos;
    play();
  }

  private void startVolumeKeyStop() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) return;
    try {
      session = new MediaSession(this, "salaty-adhan");
      session.setCallback(new MediaSession.Callback() {
        @Override public void onStop()  { stopEverything(); }
        @Override public void onPause() { stopEverything(); }
      });
      session.setPlaybackState(new PlaybackState.Builder()
          .setActions(PlaybackState.ACTION_STOP | PlaybackState.ACTION_PAUSE)
          .setState(PlaybackState.STATE_PLAYING, 0, 1f)
          .build());
      session.setPlaybackToRemote(new VolumeProvider(VolumeProvider.VOLUME_CONTROL_RELATIVE, 100, 50) {
        @Override public void onAdjustVolume(int direction) {
          if (direction < 0 && volStop()) {
            handler.post(() -> stopEverything());
          } else if (direction < 0 && audio != null) {
            /* الخيارُ مطفأ: خفضُ الصوت يخفّض صوتَ الأذان درجةً (كان لا يُنشأ جلسةٌ فيذهب الزرُّ إلى صوت الوسائط فلا يتغيّر الأذان) */
            try { audio.adjustStreamVolume(AudioManager.STREAM_ALARM, AudioManager.ADJUST_LOWER, AudioManager.FLAG_SHOW_UI); }
            catch (Exception ignored) {}
            log(AdhanService.this, "vol-down alarm=" + audio.getStreamVolume(AudioManager.STREAM_ALARM));
          } else if (direction > 0 && audio != null) {
            try { audio.adjustStreamVolume(AudioManager.STREAM_ALARM, AudioManager.ADJUST_RAISE, AudioManager.FLAG_SHOW_UI); }
            catch (Exception ignored) {}
          }
        }
      });
      session.setActive(true);
    } catch (Exception ignored) { session = null; }
  }

  private void stopVolumeKeyStop() {
    try { if (session != null) { session.setActive(false); session.release(); } } catch (Exception ignored) {}
    session = null;
  }

  /* ===== الإنهاء ===== */

  /** أُبلغت الواجهةُ ببدء الأذان (فتُبلَّغ بانتهائه مرّةً واحدة) */
  private boolean signalled = false;

  private void stopEverything() {
    playing = false;
    try { log(this, "stop pos=" + (player != null && prepared ? player.getCurrentPosition() : -1) + (player != null && prepared ? "/" + player.getDuration() : "")); } catch (Exception ignored) {}
    if (screenRx != null) { try { unregisterReceiver(screenRx); } catch (Exception ignored) {} screenRx = null; }
    try { if (screenLock != null && screenLock.isHeld()) screenLock.release(); } catch (Exception ignored) {}
    screenLock = null;
    if (signalled) { signalled = false; AdhanPlugin.emitAdhanState(false); }   // تستأنف التلاوةُ بعد الأذان
    if (guard != null) { handler.removeCallbacks(guard); guard = null; }
    stopVolumeKeyStop();
    if (watch != null) { handler.removeCallbacks(watch); watch = null; }
    prepared = false;
    try { if (player != null) { if (player.isPlaying()) player.stop(); player.release(); } } catch (Exception ignored) {}
    player = null;
    try {
      if (audio != null) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          if (focusReq != null) audio.abandonAudioFocusRequest(focusReq);
        } else if (focusLegacy != null) {
          audio.abandonAudioFocus(focusLegacy);
        }
      }
    } catch (Exception ignored) {}
    focusReq = null; focusLegacy = null;
    try { if (wake != null && wake.isHeld()) wake.release(); } catch (Exception ignored) {}
    wake = null;

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
      stopForeground(Service.STOP_FOREGROUND_REMOVE);
    } else {
      stopForeground(true);
    }
    stopSelf();
  }

  @Override
  public void onDestroy() {
    if (running == this) running = null;
    stopEverything();
    super.onDestroy();
  }
}
