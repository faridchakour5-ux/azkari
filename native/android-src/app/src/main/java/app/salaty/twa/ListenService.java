package app.salaty.twa;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffColorFilter;
import android.graphics.Rect;
import android.graphics.Shader;
import android.net.wifi.WifiManager;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import java.io.InputStream;

/**
 * خدمةٌ أماميّةٌ تُبقي التطبيقَ حيًّا أثناء الاستماع (تلاوةٌ، تحفيظ، دروس).
 *
 * <p>الصوتُ نفسُه يُشغَّل في الـWebView. لكنّ أندرويد يُجمّد أو يُنهي التطبيقَ الذي في الخلفيّة
 * ما لم تكن له خدمةٌ أماميّة — فتنقطع التلاوةُ «وحدَها» بعد إطفاء الشاشة بقليل. وكذلك يُطفئ
 * الـWi-Fi والمعالجَ لتوفير البطارية فيتعثّر البثّ. هذه الخدمة تمسك قفلَ استيقاظٍ جزئيًّا وقفلَ
 * Wi-Fi ما دامت التلاوةُ تعمل، وتُظهر مشغّلًا في الإشعارات وشاشة القفل.</p>
 */
public class ListenService extends Service {

  public static final String ACTION_START = "app.salaty.twa.LISTEN_START";
  public static final String ACTION_USER_STOP = "app.salaty.twa.LISTEN_USER_STOP";
  /** أزرارُ الإشعار (قبل أندرويد 13): لكلّ زرٍّ لاحقةٌ كي لا تتشارك النيّات */
  private static final String ACTION_CTL = "app.salaty.twa.LISTEN_CTL";
  /** سُحب الإشعارُ والتلاوةُ موقوفة */
  private static final String ACTION_DISMISS = "app.salaty.twa.LISTEN_DISMISS";
  public static final String EXTRA_TITLE = "title";
  public static final String EXTRA_TEXT  = "text";

  private static final String CHANNEL  = "listen_play";
  private static final int    NOTIF_ID = 7312;
  /** حدٌّ أقصى للأقفال: لا تبقى ممسوكةً إن نُسي الإيقافُ لسببٍ ما */
  private static final long   MAX_MS   = 6 * 60 * 60 * 1000L;

  /* ===== التلاوةُ تُوقَف عند المكالمات وعند الأذان =====
     الصوتُ يعمل في الـWebView فلا يُوقفه أندرويد وحدَه. فنراقب وضعَ الصوت في النظام (بلا أيّ إذن):
     رنينُ المكالمة أو المكالمةُ الجارية ← kind=cell؛ ومكالماتُ التطبيقات (واتساب…) ← kind=voip.
     ونُعيد إبلاغَ الواجهة بالأذان من هنا أيضًا، تحوُّطًا إن فاتتها الإشارةُ الأولى من خدمة الأذان. */
  private final Handler poll = new Handler(Looper.getMainLooper());
  private AudioManager am;
  private String lastCall = "";      // "" | cell | voip
  private boolean lastAdhan = false, polling = false;
  private final Runnable pollTask = new Runnable() {
    @Override public void run() {
      try {
        if (am == null) am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
          String kind = AdhanReceiver.callKind(ListenService.this);
          if (!kind.equals(lastCall)) {
            if (!lastCall.isEmpty()) AdhanPlugin.emitCallState(false, lastCall);
            if (!kind.isEmpty()) AdhanPlugin.emitCallState(true, kind);
            lastCall = kind;
          }
        }
        boolean a = AdhanService.playing;
        if (a != lastAdhan) { lastAdhan = a; AdhanPlugin.emitAdhanState(a); }
      } catch (Exception ignored) {}
      poll.postDelayed(this, 700);
    }
  };
  private void startPoll() { polling = true; poll.removeCallbacks(pollTask); lastCall = ""; lastAdhan = false; poll.postDelayed(pollTask, 700); }
  private void stopPoll() { polling = false; poll.removeCallbacks(pollTask); }

  private PowerManager.WakeLock wake;
  private WifiManager.WifiLock wifi;

  /* ===== المشغّلُ خارج التطبيق (طلبُ فريد، 28 ديسمبر 2026) =====
     كان الإشعارُ عاديًّا فيه «إيقاف» وحدَه، فلا يعامله الهاتفُ كمشغّل صوت. الآن MediaSession + MediaStyle: يظهر في ستارة الإشعارات
     وشاشة القفل ومركز التحكّم باسم السورة والقارئ وصورته على لون التطبيق، وفيه السابق/تشغيل/التالي/إيقاف وشريطُ الموضع، ويطيع زرَّ السمّاعة.
     الصوتُ يبقى في الـWebView: الأزرارُ تُبلَّغ للواجهة (listenCtl) وهي التي تُنفّذ، ثم تُرسل الحالةَ الجديدة. */
  static volatile ListenService running;
  private final Handler main = new Handler(Looper.getMainLooper());
  private MediaSession session;
  private String title = "", text = "", artKey = "", sentMeta = "";
  private Bitmap art;
  private boolean playing = true, hold = false, nav = false, buffering = false;
  private long pos = 0, dur = 0;
  private int c1 = 0xFF0E6B52, c2 = 0xFF063D30, gold = 0xFFD9B15C;
  /** بعد إيقافٍ مؤقّتٍ طويلٍ من المستمع نترك الخدمة ويزول الإشعار */
  private static final long PAUSED_MS = 15 * 60 * 1000L;
  private final Runnable pausedOut = this::stopEverything;

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public void onCreate() {
    super.onCreate();
    running = this;
    try {
      session = new MediaSession(this, "salaty-listen");
      session.setCallback(new MediaSession.Callback() {
        @Override public void onPlay() { ctl("play", 0); }
        @Override public void onPause() { ctl("pause", 0); }
        @Override public void onStop() { ctl("stop", 0); }
        @Override public void onSkipToNext() { ctl("next", 0); }
        @Override public void onSkipToPrevious() { ctl("prev", 0); }
        @Override public void onSeekTo(long p) { pos = p; pushState(); ctl("seek", p); }
        @Override public void onCustomAction(String a, Bundle x) { if ("stop".equals(a)) ctl("stop", 0); }
      }, main);
      session.setActive(true);
    } catch (Exception ignored) { session = null; }
  }

  private void ctl(String act, long p) {
    if ("stop".equals(act)) {
      AdhanPlugin.emitListenStop();          // تُوقف الواجهةُ الصوتَ نفسَه
      stopEverything();
      return;
    }
    AdhanPlugin.emitListenCtl(act, p);
  }

  @Override
  public int onStartCommand(Intent intent, int flags, int startId) {
    String action = intent == null ? null : intent.getAction();
    if (ACTION_START.equals(action)) {
      apply(intent.getExtras());
      try {
        Notification n = buildNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
          startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
          startForeground(NOTIF_ID, n);
        }
      } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
      settle();
      return START_NOT_STICKY;
    }
    if (title.isEmpty()) { stopSelf(); return START_NOT_STICKY; }      // زرٌّ من إشعارٍ قديمٍ والتطبيقُ مُغلق: لا شيءَ يُشغَّل
    if (ACTION_USER_STOP.equals(action)) ctl("stop", 0);
    else if (ACTION_DISMISS.equals(action)) { if (!playing && !hold) ctl("stop", 0); }
    else if (action != null && action.startsWith(ACTION_CTL)) ctl(intent.getStringExtra("act"), 0);
    return START_NOT_STICKY;
  }

  /** حالةٌ جديدةٌ من الواجهة والخدمةُ تعمل: بلا startForegroundService (قد يمنعها أندرويد والتطبيقُ في الخلفيّة) */
  void update(final Bundle b) {
    main.post(() -> {
      if (running != this) return;
      apply(b);
      try {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.notify(NOTIF_ID, buildNotification());
      } catch (Exception ignored) {}
      settle();
    });
  }

  private void apply(Bundle b) {
    if (b == null) b = new Bundle();
    title = b.getString(EXTRA_TITLE, "");
    if (title.isEmpty()) title = "الاستماع";
    text = b.getString(EXTRA_TEXT, "");
    playing = b.getBoolean("playing", true);
    hold = b.getBoolean("hold", false);
    buffering = b.getBoolean("buf", false);
    nav = b.getBoolean("nav", false);
    pos = b.getLong("pos", 0);
    dur = b.getLong("dur", 0);
    c1 = color(b.getString("c1"), c1); c2 = color(b.getString("c2"), c2); gold = color(b.getString("gold"), gold);
    String a = b.getString("art", ""), k = a + '|' + c1 + '|' + c2 + '|' + gold;
    if (art == null || !k.equals(artKey)) { artKey = k; art = makeArt(a); sentMeta = ""; }
    pushMeta(); pushState();
  }
  private static int color(String s, int d) { try { return Color.parseColor(s); } catch (Exception e) { return d; } }

  /** الأقفالُ والمراقبةُ ما دام الصوتُ يعمل أو ينتظر العودة (أذان/مكالمة/ضعفُ شبكة)؛ وعند إيقاف المستمع تُطلَق ويبقى الإشعارُ ليُكمل منه */
  private void settle() {
    main.removeCallbacks(pausedOut);
    if (playing || hold) { acquireLocks(); if (!polling) startPoll(); }
    else { releaseLocks(); stopPoll(); main.postDelayed(pausedOut, PAUSED_MS); }
  }

  private void pushMeta() {
    if (session == null) return;
    String k = title + '|' + text + '|' + dur + '|' + artKey;
    if (k.equals(sentMeta)) return;
    sentMeta = k;
    try {
      MediaMetadata.Builder m = new MediaMetadata.Builder()
          .putString(MediaMetadata.METADATA_KEY_TITLE, title)
          .putString(MediaMetadata.METADATA_KEY_ARTIST, text)
          .putString(MediaMetadata.METADATA_KEY_ALBUM, "صلاتي")
          .putLong(MediaMetadata.METADATA_KEY_DURATION, dur > 0 ? dur : -1);
      if (art != null) m.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, art);
      session.setMetadata(m.build());
    } catch (Exception ignored) {}
  }

  private void pushState() {
    if (session == null) return;
    try {
      long acts = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP;
      if (nav) acts |= PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS;
      if (dur > 0) acts |= PlaybackState.ACTION_SEEK_TO;
      int st = !playing ? PlaybackState.STATE_PAUSED : buffering ? PlaybackState.STATE_BUFFERING : PlaybackState.STATE_PLAYING;
      session.setPlaybackState(new PlaybackState.Builder()
          .setActions(acts)
          .setState(st, dur > 0 ? pos : PlaybackState.PLAYBACK_POSITION_UNKNOWN, st == PlaybackState.STATE_PLAYING ? 1f : 0f)
          .addCustomAction(new PlaybackState.CustomAction.Builder("stop", "إيقاف", R.drawable.ic_lp_stop).build())
          .build());
    } catch (Exception ignored) {}
  }

  /** صورةُ المشغّل: تدرّجُ التطبيق وزليجُه، وصورةُ القارئ (أو شعارُ صلاتي) في حلقةٍ ذهبيّة. النظامُ يأخذ منها لونَ البطاقة */
  private Bitmap makeArt(String asset) {
    try {
      final int S = 480;
      Bitmap out = Bitmap.createBitmap(S, S, Bitmap.Config.ARGB_8888);
      Canvas c = new Canvas(out);
      Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
      p.setShader(new LinearGradient(S, 0, 0, S, c1, c2, Shader.TileMode.CLAMP));
      c.drawRect(0, 0, S, S, p);
      Bitmap z = asset("icons/adhan-zellige-mask.webp");
      if (z != null) {
        Paint q = new Paint(Paint.FILTER_BITMAP_FLAG);
        q.setColorFilter(new PorterDuffColorFilter(gold, PorterDuff.Mode.SRC_IN)); q.setAlpha(56);
        int side = Math.min(z.getWidth(), z.getHeight());
        c.drawBitmap(z, new Rect(z.getWidth() - side, 0, z.getWidth(), side), new Rect(0, 0, S, S), q);
      }
      Bitmap face = asset == null || asset.isEmpty() ? null : asset(asset);
      boolean logo = face == null;
      if (logo) face = asset("icons/icon-512.png");
      float r = S * .31f, m = S / 2f;
      Paint g = new Paint(Paint.ANTI_ALIAS_FLAG); g.setColor(gold);
      c.drawCircle(m, m, r + 14, g);
      g.setColor(0xFFFFF8EE); c.drawCircle(m, m, r + 6, g);
      if (face != null) {
        BitmapShader sh = new BitmapShader(face, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
        Matrix mt = new Matrix();
        float k = 2 * r / Math.min(face.getWidth(), face.getHeight());
        mt.setScale(k, k); mt.postTranslate(m - face.getWidth() * k / 2, m - face.getHeight() * k / 2);
        sh.setLocalMatrix(mt);
        Paint f = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG); f.setShader(sh);
        c.drawCircle(m, m, r, f);
      }
      return out;
    } catch (Throwable e) { return AdhanReceiver.largeLogo(this); }
  }
  private Bitmap asset(String path) {
    if (path.contains("..")) return null;
    try (InputStream in = getAssets().open("public/" + path)) { return BitmapFactory.decodeStream(in); }
    catch (Exception e) { return null; }
  }

  private PendingIntent act(int code, String action, String act) {
    int f = PendingIntent.FLAG_UPDATE_CURRENT;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) f |= PendingIntent.FLAG_IMMUTABLE;
    return PendingIntent.getService(this, code, new Intent(this, ListenService.class).setAction(action).putExtra("act", act), f);
  }

  private Notification buildNotification() {
    ensureChannel();
    int f = PendingIntent.FLAG_UPDATE_CURRENT;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) f |= PendingIntent.FLAG_IMMUTABLE;
    Intent open = new Intent(this, MainActivity.class)
        .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    PendingIntent piOpen = PendingIntent.getActivity(this, 11, open, f);
    Notification.Builder b = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
        ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
    int icon = getResources().getIdentifier("ic_stat_icon", "drawable", getPackageName());
    b.setContentTitle(title)
     .setContentText(text)
     .setSmallIcon(icon != 0 ? icon : android.R.drawable.ic_media_play)
     .setLargeIcon(art != null ? art : AdhanReceiver.largeLogo(this))
     .setContentIntent(piOpen)
     .setDeleteIntent(act(13, ACTION_DISMISS, ""))
     .setOngoing(playing || hold)
     .setShowWhen(false)
     .setOnlyAlertOnce(true)
     .setCategory(Notification.CATEGORY_TRANSPORT)
     .setVisibility(Notification.VISIBILITY_PUBLIC)
     .setColor(c1);
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) b.setColorized(true);
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
    int n = 0;
    if (nav) { b.addAction(R.drawable.ic_lp_prev, "السابق", act(14, ACTION_CTL + ".prev", "prev")); n++; }
    int main = n;
    b.addAction(playing ? R.drawable.ic_lp_pause : R.drawable.ic_lp_play, playing ? "إيقاف مؤقّت" : "تشغيل",
        playing ? act(15, ACTION_CTL + ".pause", "pause") : act(16, ACTION_CTL + ".play", "play")); n++;
    if (nav) { b.addAction(R.drawable.ic_lp_next, "التالي", act(17, ACTION_CTL + ".next", "next")); n++; }
    b.addAction(R.drawable.ic_lp_stop, "إيقاف", act(12, ACTION_USER_STOP, "stop"));
    Notification.MediaStyle st = new Notification.MediaStyle();
    if (session != null) st.setMediaSession(session.getSessionToken());
    if (nav) st.setShowActionsInCompactView(main, main + 1, n); else st.setShowActionsInCompactView(main, n);
    b.setStyle(st);
    return b.build();
  }

  private void ensureChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
    NotificationChannel ch = new NotificationChannel(CHANNEL, "الاستماع", NotificationManager.IMPORTANCE_LOW);
    ch.setDescription("يظهر أثناء الاستماع ليبقى الصوتُ يعمل والشاشةُ مطفأة، وفيه زرُّ الإيقاف");
    ch.setSound(null, null);
    ch.enableVibration(false);
    ch.setShowBadge(false);
    nm.createNotificationChannel(ch);
  }

  private void acquireLocks() {
    try {
      if (wake == null) {
        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (pm != null) {
          wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "salaty:listen");
          wake.setReferenceCounted(false);
        }
      }
      if (wake != null) wake.acquire(MAX_MS);
    } catch (Exception ignored) {}
    try {
      if (wifi == null) {
        WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        if (wm != null) {
          /* LOW_LATENCY لا يعمل إلّا والشاشةُ مضيئةٌ والتطبيقُ ظاهر، فلا ينفع التلاوةَ والشاشةُ مطفأة؛ وHIGH_PERF يعمل حتى أندرويد 13 */
          int mode = Build.VERSION.SDK_INT >= 34
              ? WifiManager.WIFI_MODE_FULL_LOW_LATENCY : WifiManager.WIFI_MODE_FULL_HIGH_PERF;
          wifi = wm.createWifiLock(mode, "salaty:listen");
          wifi.setReferenceCounted(false);
        }
      }
      if (wifi != null && !wifi.isHeld()) wifi.acquire();
    } catch (Exception ignored) {}
  }

  private void releaseLocks() {
    try { if (wake != null && wake.isHeld()) wake.release(); } catch (Exception ignored) {}
    try { if (wifi != null && wifi.isHeld()) wifi.release(); } catch (Exception ignored) {}
    wake = null; wifi = null;
  }

  private void stopEverything() {
    main.removeCallbacks(pausedOut);
    stopPoll(); releaseLocks();
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) stopForeground(Service.STOP_FOREGROUND_REMOVE);
    else stopForeground(true);
    stopSelf();
  }

  /** أُزيل التطبيقُ من «التطبيقات الأخيرة»: الصوتُ في صفحته ينتهي معه، فلا يبقى إشعارٌ بلا صوت */
  @Override public void onTaskRemoved(Intent i) { stopEverything(); super.onTaskRemoved(i); }

  @Override
  public void onDestroy() {
    if (running == this) running = null;
    main.removeCallbacksAndMessages(null);
    stopPoll(); releaseLocks();
    try { if (session != null) { session.setActive(false); session.release(); } } catch (Exception ignored) {}
    session = null;
    super.onDestroy();
  }
}
