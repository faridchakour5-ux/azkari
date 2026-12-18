package app.salaty.twa;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * جدولُ الأذان: يحفظ مواقيتَ الأيّام القادمة، ويُسلّح منبّهَ أقربِ وقتٍ لم يَمضِ.
 *
 * <p>لا نُسلّح المواقيتَ كلَّها دفعةً واحدة: أندرويد يَخنق كثرةَ المنبّهات الدقيقة،
 * فنُسلّح واحدًا فقط ثمّ نُعيد التسليحَ عقِبَ كلّ أذان. والجدولُ محفوظٌ في
 * SharedPreferences ليُستعاد بعد إعادة تشغيل الهاتف أو تحديث التطبيق.</p>
 */
public final class AdhanScheduler {

  private static final String PREFS   = "salaty_adhan";
  private static final String K_TIMES = "times";     // JSONArray [{at:long, name:String, fajr:bool}]
  private static final String K_ON    = "enabled";
  private static final String K_PRE   = "pre";       // JSONArray [{at:long, title:String, body:String}] — تذكيراتُ «قبل الصلاة بعشر دقائق»
  private static final int    REQ     = 7301;

  private AdhanScheduler() {}

  public static SharedPreferences prefs(Context c) {
    return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
  }

  public static boolean enabled(Context c) {
    return prefs(c).getBoolean(K_ON, true);
  }

  public static void save(Context c, JSONArray times, boolean enabled) {
    prefs(c).edit().putString(K_TIMES, times.toString()).putBoolean(K_ON, enabled).apply();
  }

  public static JSONArray times(Context c) {
    try {
      return new JSONArray(prefs(c).getString(K_TIMES, "[]"));
    } catch (Exception e) {
      return new JSONArray();
    }
  }

  /** هل يَسمح النظامُ بالمنبّهات الدقيقة؟ (أندرويد ١٢ فما فوق يَشترط إذنًا خاصًّا) */
  public static boolean canExact(Context c) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true;
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    return am != null && am.canScheduleExactAlarms();
  }

  /** تذكيراتُ ما قبل الصلاة: تُسلَّم من الواجهة (العنوانُ والنصّ جاهزان) وتُطلَق بالمنبّه الدقيق نفسِه الذي يرفع الأذان */
  public static void savePre(Context c, JSONArray pre) {
    prefs(c).edit().putString(K_PRE, pre.toString()).apply();
  }

  public static JSONArray pre(Context c) {
    try {
      return new JSONArray(prefs(c).getString(K_PRE, "[]"));
    } catch (Exception e) {
      return new JSONArray();
    }
  }

  private static PendingIntent pending(Context c, String name, boolean fajr) {
    return pending(c, name, fajr, null, null, null, null);
  }

  private static PendingIntent pending(Context c, String name, boolean fajr, String kind, String title, String body, String voice) {
    return pending(c, name, fajr, kind, title, body, voice, 0L);
  }

  private static PendingIntent pending(Context c, String name, boolean fajr, String kind, String title, String body, String voice, long due) {
    Intent i = new Intent(c, AdhanReceiver.class)
        .setAction(AdhanReceiver.ACTION_FIRE)
        .putExtra(AdhanReceiver.EXTRA_AT, due)
        .putExtra(AdhanReceiver.EXTRA_NAME, name)
        .putExtra(AdhanReceiver.EXTRA_FAJR, fajr);
    if (voice != null && !voice.isEmpty()) i.putExtra(AdhanReceiver.EXTRA_VOICE, voice);
    if (kind != null) {
      i.putExtra(AdhanReceiver.EXTRA_KIND, kind).putExtra(AdhanReceiver.EXTRA_TITLE, title == null ? "" : title)
          .putExtra(AdhanReceiver.EXTRA_BODY, body == null ? "" : body);
    }
    int flags = PendingIntent.FLAG_UPDATE_CURRENT;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
    return PendingIntent.getBroadcast(c, REQ, i, flags);
  }

  /** يُلغي المسلَّحَ ثمّ يُسلّح أقربَ وقتٍ قادم. آمِنٌ للاستدعاء مرارًا. */
  public static void arm(Context c) {
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    if (am == null) return;

    // إلغاءُ ما سبق: الوسائطُ قد تغيّرت، وFLAG_UPDATE_CURRENT وحدَه لا يكفي بعد الإطفاء
    am.cancel(pending(c, "", false));

    long now = System.currentTimeMillis();
    long bestAt = Long.MAX_VALUE;
    String bestName = "";
    boolean bestFajr = false;
    String bestKind = null, bestTitle = null, bestBody = null, bestVoice = null;

    if (enabled(c)) {
      JSONArray list = times(c);
      for (int i = 0; i < list.length(); i++) {
        JSONObject o = list.optJSONObject(i);
        if (o == null) continue;
        long at = o.optLong("at", 0L);
        // هامشُ دقيقةٍ: منبّهٌ في اللحظة عينِها قد يَسبقه الاستدعاء بأجزاءِ ثانية
        if (at <= now + 1000L || at >= bestAt) continue;
        bestAt   = at;
        bestName = o.optString("name", "");
        bestFajr = o.optBoolean("fajr", false);
        bestVoice = o.optString("voice", "");
      }
    }
    /* «تجربة حقيقيّة بعد دقيقتين» (طلبُ فريد، 18 ديسمبر 2026): وقتٌ واحدٌ يُضاف بالمنبّه نفسِه الذي يرفع الصلوات،
       محفوظٌ وحدَه فلا يمحوه تحديثُ المواقيت ولا يمسّها. */
    if (enabled(c)) {
      long tAt = prefs(c).getLong("test_at", 0L);
      if (tAt > now + 1000L && tAt < bestAt) {
        bestAt = tAt; bestName = "تجربة"; bestFajr = false; bestVoice = prefs(c).getString("test_voice", "");
      }
    }
    /* تذكيرُ ما قبل الصلاة بعشر دقائق: مستقلٌّ عن تفعيل الأذان، وأقربُ المنبّهين يُسلَّح أوّلًا. كان يمرّ عبر
       إشعارات Capacitor فيتأخّر في الخمول العميق فيصل وقتَ الأذان؛ وهنا يعتمد المنبّهَ الدقيقَ نفسَه. */
    JSONArray pre = pre(c);
    for (int i = 0; i < pre.length(); i++) {
      JSONObject o = pre.optJSONObject(i);
      if (o == null) continue;
      long at = o.optLong("at", 0L);
      if (at <= now + 1000L || at >= bestAt) continue;
      bestAt = at; bestKind = "pre"; bestName = ""; bestFajr = false; bestVoice = null;
      bestTitle = o.optString("title", ""); bestBody = o.optString("body", "");
    }
    /* أذانٌ فائت (شكوى فريد، 18 ديسمبر 2026: لم يُرفع العشاء ولا سطرَ في السجلّ): كان المنبّهُ مسلَّحًا لوقتٍ مضى
       ولم يُطلَق — يُمحى المنبّهُ عند تحديث التطبيق، وقد تُؤخّر شاومي إعادةَ تسليحه حتّى يُفتح التطبيق. فإن وجدنا
       أذانًا سلّحناه بأنفسنا ومضى وقتُه بين 20 ثانيةً و15 دقيقةً ولم يُطلَق، رُفع الآن (بعد 3 ثوانٍ، بالمنبّه نفسِه). */
    long due = bestAt;
    SharedPreferences sp = prefs(c);
    try {
      JSONObject a = new JSONObject(sp.getString("armed", "{}"));
      long aAt = a.optLong("at", 0L), age = now - aAt;
      if (enabled(c) && aAt > 0 && !a.has("kind") && aAt != sp.getLong("fired_at", 0L)
          && age >= 20000L && age <= 15L * 60000L) {
        bestAt = now + 3000L; due = aAt; bestKind = null; bestTitle = null; bestBody = null;
        bestName = a.optString("name", ""); bestFajr = a.optBoolean("fajr", false); bestVoice = a.optString("voice", "");
        if (sp.getLong("late_logged", 0L) != aAt) {
          AdhanService.log(c, "missed " + bestName + " (" + (age / 1000) + "s) -> late");
          sp.edit().putLong("late_logged", aAt).apply();
        }
      }
    } catch (Exception ignored) {}
    if (bestAt == Long.MAX_VALUE) return;
    try {
      JSONObject a = new JSONObject().put("at", due).put("name", bestName).put("fajr", bestFajr).put("voice", bestVoice == null ? "" : bestVoice);
      if (bestKind != null) a.put("kind", bestKind);
      String js = a.toString();
      if (!js.equals(sp.getString("armed", ""))) {
        sp.edit().putString("armed", js).apply();
        String hm = new java.text.SimpleDateFormat("dd HH:mm", java.util.Locale.US).format(new java.util.Date(bestAt));
        AdhanService.log(c, "arm " + (bestKind != null ? "pre" : bestName) + " " + hm + (canExact(c) ? "" : " inexact"));
      }
    } catch (Exception ignored) {}

    PendingIntent p = pending(c, bestName, bestFajr, bestKind, bestTitle, bestBody, bestVoice, due);
    try {
      if (canExact(c)) {
        /* setAlarmClock أقوى منبّهٍ في أندرويد: يوقظ الهاتفَ من الخمول العميق، ولا تُؤخّره
           قيودُ البطارية ولا «التطبيقاتُ النائمة» عند سامسونغ وشاومي وغيرهما، وهو ما يعتمد
           عليه المنبّهُ الحقيقيّ. ثمنُه أيقونةُ منبّهٍ صغيرةٌ في شريط الحالة حتّى الأذان القادم.
           و showIntent يَفتح التطبيقَ إن لمس المستخدمُ الأيقونة. */
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int sf = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) sf |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent show = PendingIntent.getActivity(c, REQ + 1, open, sf);
        am.setAlarmClock(new AlarmManager.AlarmClockInfo(bestAt, show), p);
      } else {
        /* لا إذنَ للمنبّهات الدقيقة: يبقى المنبّهُ عاملًا في وضع الخمول لكنّه
           قد يتأخّر دقائق. نُبلّغ الواجهةَ بذلك عبر canExact() لتَعرِض للمستخدم
           طلبَ الإذن، ولا نَعِدُه بدقّةٍ لا نَملكها. */
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, bestAt, p);
      }
    } catch (SecurityException ignored) {
      am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, bestAt, p);
    }
  }

  /** وقتُ الأذان القادم المسلَّح، أو صفرٌ إن لم يكن ثَمّ واحد. */
  public static long nextAt(Context c) {
    if (!enabled(c)) return 0L;
    JSONArray list = times(c);
    long now = System.currentTimeMillis(), best = Long.MAX_VALUE;
    for (int i = 0; i < list.length(); i++) {
      JSONObject o = list.optJSONObject(i);
      if (o == null) continue;
      long at = o.optLong("at", 0L);
      if (at > now + 1000L && at < best) best = at;
    }
    return best == Long.MAX_VALUE ? 0L : best;
  }
}
