/* يَزرع طبقةَ الأذان الأصليّة داخل مشروع أندرويد المولَّد من Capacitor.
   يُشغَّل بعد `npx cap sync android` — وهو جزءٌ من `npm run sync`.
   آمِنٌ للتشغيل مرارًا: يَستبدل ما زرَعه سابقًا ولا يُكرّره. */
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const SRC  = path.join(HERE, 'android-src', 'app', 'src', 'main', 'java', 'app', 'salaty', 'twa');
const APP  = path.join(HERE, 'android', 'app', 'src', 'main');
const DST  = path.join(APP, 'java', 'app', 'salaty', 'twa');
const MAN  = path.join(APP, 'AndroidManifest.xml');
const RAW  = path.join(APP, 'res', 'raw');
const MP3  = path.join(HERE, 'resources', 'adhan_wadee.mp3');

const OPEN = '<!-- صلاتي: طبقةُ الأذان — بداية (مولَّدة، لا تُحرَّر يدويًّا) -->';
const SHUT = '<!-- صلاتي: طبقةُ الأذان — نهاية -->';

function die(msg){ console.error('\n✗ ' + msg + '\n'); process.exit(1); }

if (!fs.existsSync(path.join(HERE, 'android'))) {
  die('مجلّد android/ غير موجود. شغّل أوّلًا:  npx cap add android');
}
if (!fs.existsSync(MAN)) die('AndroidManifest.xml غير موجود في ' + MAN);

/* 1) ملفّات جافا */
fs.mkdirSync(DST, { recursive: true });
let n = 0;
for (const f of fs.readdirSync(SRC)) {
  if (!f.endsWith('.java')) continue;
  fs.copyFileSync(path.join(SRC, f), path.join(DST, f));
  n++;
}
console.log('✓ نُسخ ' + n + ' ملفَّ جافا إلى app/src/main/java/app/salaty/twa/');

/* 1ب) أيقونةُ الإطلاق: شعارُ «صلاتي» (نفسُ المرفوع في Play Console) بدل أيقونة Capacitor الافتراضيّة.
   يُولَّد من tools/make-launcher-icons.py إلى native/android-res/ ثم يُنسخ فوق res/ */
const ICONS = path.join(HERE, 'android-res');
const RES   = path.join(APP, 'res');
if (fs.existsSync(ICONS)) {
  let k = 0;
  (function copy(from, to){
    for (const f of fs.readdirSync(from)) {
      const a = path.join(from, f), b = path.join(to, f);
      if (fs.statSync(a).isDirectory()) { fs.mkdirSync(b, { recursive: true }); copy(a, b); }
      else { fs.copyFileSync(a, b); k++; }
    }
  })(ICONS, RES);
  for (const d of ['mipmap-mdpi','mipmap-hdpi','mipmap-xhdpi','mipmap-xxhdpi','mipmap-xxxhdpi']) {
    for (const f of ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png']) {
      if (!fs.existsSync(path.join(RES, d, f))) die('أيقونةٌ ناقصة: ' + d + '/' + f);
    }
  }
  /* ملفّات Capacitor الافتراضيّة المتعارضة (متّجهاتُ الشعار الأزرق) */
  for (const f of ['drawable-v24/ic_launcher_foreground.xml']) { const x = path.join(RES, f); if (fs.existsSync(x)) fs.rmSync(x); }
  console.log('✓ نُسخت أيقونةُ الإطلاق (' + k + ' ملفًّا)');
} else { die('native/android-res غير موجود — شغّل tools/make-launcher-icons.py'); }

/* 1ج) شاشةُ إقلاع النظام (قبل أن تجهز الصفحة): لونُ شاشة البداية نفسُه وشعارُنا (عاجيٌّ وزمرّديّ نهارًا، أسودُ وذهبيّ ليلًا). القالبُ يتركها على شعار Capacitor الأزرق
   (أندرويد ≤11) وأيقونةِ أندرويد العامّة (12+: القيمةُ الافتراضيّة في core-splashscreen) */
{
  const f = path.join(RES, 'values', 'styles.xml');
  let s = fs.readFileSync(f, 'utf8');
  const re = /(<style name="AppTheme\.NoActionBarLaunch" parent="Theme\.SplashScreen">)[\s\S]*?(<\/style>)/;
  if (!re.test(s)) die('لم أجد نمطَ شاشة الإقلاع في styles.xml — تغيّر قالبُ Capacitor؟');
  s = s.replace(re, `$1
        <item name="windowSplashScreenBackground">@color/splash_bg</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/splash_icon</item>
    $2`);
  fs.writeFileSync(f, s);
  for (const d of fs.readdirSync(RES)) { const x = path.join(RES, d, 'splash.png'); if (d.startsWith('drawable') && fs.existsSync(x)) fs.rmSync(x); }
  console.log('✓ شاشةُ الإقلاع: شعارُ صلاتي نهارًا وليلًا');
}

/* 2) ملفُّ الأذان في res/raw — بدونه لا صوتَ يُرفع */
if (fs.existsSync(MP3)) {
  fs.mkdirSync(RAW, { recursive: true });
  fs.copyFileSync(MP3, path.join(RAW, 'adhan_wadee.mp3'));
  console.log('✓ نُسخ صوتُ الأذان إلى res/raw/adhan_wadee.mp3');
} else {
  console.warn('⚠ لم يُعثَر على resources/adhan_wadee.mp3 — لن يُرفع صوتٌ حتّى تضعه');
}

/* 2-ب) صوتٌ ثانٍ اختياريّ للأذان (adhan_alt): الملفُّ خارج المستودع عمدًا (المستودعُ عامّ).
   يُمرَّر مساره بـ ADHAN_ALT_FILE، أو يُوضع في ~/.salatee-private/adhan_alt.(m4a|mp3|ogg)؛ وإن غاب بُني التطبيقُ دونه ولا يظهر الخيار. */
{
  const dir = path.join(process.env.HOME || '', '.salatee-private');
  const cands = [process.env.ADHAN_ALT_FILE, ...['m4a', 'mp3', 'ogg'].map(e => path.join(dir, 'adhan_alt.' + e))].filter(Boolean);
  const ALT = cands.find(f => fs.existsSync(f));
  if (ALT) {
    fs.mkdirSync(RAW, { recursive: true });
    fs.copyFileSync(ALT, path.join(RAW, 'adhan_alt' + path.extname(ALT)));
    console.log('✓ نُسخ الأذانُ الثاني إلى res/raw/adhan_alt' + path.extname(ALT));
  } else {
    console.log('• بلا أذانٍ ثانٍ (لم يُعثَر على الملفّ) — لن يظهر الخيار');
  }
}

/* 3) البيان (AndroidManifest) */
let m = fs.readFileSync(MAN, 'utf8');

// نزعُ ما زُرع سابقًا ليَحلَّ محلَّه الجديد
const between = new RegExp(
  OPEN.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&') + '[\\s\\S]*?' + SHUT.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&'),
  'g');
m = m.replace(between, '').replace(/\n{3,}/g, '\n\n');

const COMPONENTS = `
    ${OPEN}
    <!-- الخدمةُ الأماميّة: ترفع الأذانَ كاملًا، والنغمةُ العاديّة تُقصَّر إلى ~30 ثانية -->
    <service
        android:name=".AdhanService"
        android:enabled="true"
        android:exported="false"
        android:foregroundServiceType="mediaPlayback" />

    <!-- خدمةُ الاستماع: تُبقي التلاوةَ تعمل والشاشةُ مطفأة (قفلُ استيقاظٍ وWi-Fi + إشعار) -->
    <service
        android:name=".ListenService"
        android:enabled="true"
        android:exported="false"
        android:foregroundServiceType="mediaPlayback" />

    <!-- مُستقبِلُ المنبّه: يُطلق الخدمةَ عند دخول الوقت ثمّ يُسلّح الوقتَ التالي -->
    <receiver
        android:name=".AdhanReceiver"
        android:enabled="true"
        android:exported="false" />

    <!-- بعد إعادة التشغيل أو تحديث التطبيق: منبّهاتُ أندرويد تُمحى، فتُستعاد هنا -->
    <receiver
        android:name=".BootReceiver"
        android:enabled="true"
        android:exported="true">
        <intent-filter>
            <action android:name="android.intent.action.BOOT_COMPLETED" />
            <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            <action android:name="android.intent.action.TIME_SET" />
            <action android:name="android.intent.action.TIMEZONE_CHANGED" />
        </intent-filter>
    </receiver>

    <!-- ويدجتُ الشاشة الرئيسيّة: الصلاةُ القادمة -->
    <receiver
        android:name=".PrayerWidget"
        android:exported="true">
        <intent-filter>
            <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
        </intent-filter>
        <meta-data
            android:name="android.appwidget.provider"
            android:resource="@xml/prayer_widget_info" />
    </receiver>
    ${SHUT}
`;

const PERMS = `
    ${OPEN}
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />

    <!-- الموقعُ لحساب مواقيت الصلاة. بدونهما يَرفض أندرويد كلَّ طلبٍ للموقع في
         الـWebView فيظهر «تعذّر تحديد الموقع» ولا تُجدوَل الأذانات. Capacitor يطلب
         الإذنَ وقتَ التشغيل من تلقاء نفسه متى كان مُعلَنًا هنا. تقريبيٌّ يكفي. -->
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <!-- الدقيقُ لأندرويد 11 وما دونه فقط (maxSdkVersion=30): هناك لا يمنح Capacitor الموقعَ في الـWebView بلا الإذنين؛
         ومن أندرويد 12 يكفي التقريبيّ (سياسةُ Play للموقع، إلزاميّةٌ من 27 يناير 2027 لمن يستهدف API 37). -->
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" android:maxSdkVersion="30" />

    <!-- المنبّهاتُ الدقيقة. SCHEDULE_EXACT_ALARM يَطلبه المستخدمُ من الإعدادات
         (والتطبيقُ يَفتح له الشاشةَ بنفسه عبر openExactAlarmSettings).
         USE_EXACT_ALARM يُمنَح تلقائيًّا بلا سؤال، لكنّ سياسةَ Play تَقصُره على
         التطبيقات التي جوهرُها منبّهات — راجع CAPACITOR-BUILD.md قبل النشر. -->
    <!-- الميكروفون: لوضع «ردِّد وقارِن» في التحفيظ فقط؛ يُسجَّل ترديدُ المستخدم على جهازه ثم يُحذف ولا يُرسَل. وليس لازمًا للتثبيت (بلا مستشعرٍ يُحجَب الخيار). -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <!-- Capacitor يطلب مع RECORD_AUDIO إذنَ MODIFY_AUDIO_SETTINGS (عاديّ، يُمنح تلقائيًّا) حين يطلب الـWebView الميكروفون؛ وإن لم يكن مُعلَنًا هنا رُفض الطلبُ كلُّه ولو سمح المستخدمُ — فكان «ردِّد وقارِن» يقول «تعذّر استعمال الميكروفون». -->
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />

    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.USE_EXACT_ALARM" />
    ${SHUT}
`;

/* النسخُ الاحتياطيّ التلقائيّ مع حساب Google: تخزينُ الصفحة المحلّيّ فقط (res/xml/backup_rules.xml وdata_extraction_rules.xml) */
m = m.replace(/\s+android:fullBackupContent="[^"]*"/g, '').replace(/\s+android:dataExtractionRules="[^"]*"/g, '');
m = m.replace(/<application\b/, '<application android:fullBackupContent="@xml/backup_rules" android:dataExtractionRules="@xml/data_extraction_rules"');
if (!/android:allowBackup="true"/.test(m)) m = m.replace(/\s+android:allowBackup="[^"]*"/, '').replace(/<application\b/, '<application android:allowBackup="true"');

/* روابطُ salatee.org (تحدّي الاختبار المُرسَل إلى صديق) تُفتح في التطبيق لا في المتصفّح: App Links موثَّقةٌ بـ
   /.well-known/assetlinks.json على الموقع. المسارُ «/» وحده (يحمل ?quiz=1&…) فلا تُخطَف صفحاتُ الموقع الأخرى. */
const LINKS = `
            ${OPEN}
            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="salatee.org" android:path="/" />
            </intent-filter>
            ${SHUT}
        `;
const actRe = /(<activity\b[^>]*android:name="[^"]*MainActivity"[\s\S]*?)(<\/activity>)/;
if (!actRe.test(m)) die('لم أجد MainActivity في البيان');
m = m.replace(actRe, (_, a, b) => a + LINKS + b);

if (m.indexOf('</application>') < 0) die('لم أجد </application> في البيان');
m = m.replace('</application>', COMPONENTS + '</application>');

if (m.indexOf('</manifest>') < 0) die('لم أجد </manifest> في البيان');
m = m.replace('</manifest>', PERMS + '</manifest>');

fs.writeFileSync(MAN, m, 'utf8');
console.log('✓ حُدّث AndroidManifest.xml (خدمتان + مُستقبِلان + ويدجت + روابط salatee.org + نسخٌ احتياطيّ + 7 أذونات)');

/* 4) رقمُ الإصدار: يُقرأ من android-version.json لا من تحريرٍ يدويٍّ في build.gradle —
      فمجلّدُ android/ مُولَّدٌ ويُعاد توليدُه، وما يُكتب فيه باليد يضيع، ثمّ يُرفض
      الرفعُ في Play لأنّ الرقمَ لم يعلُ ما قبلَه. زِد الرقمَ هناك مع كلّ إصدار. */
const VER = path.join(HERE, 'android-version.json');
const GRADLE = path.join(APP, '..', '..', 'build.gradle');
if (fs.existsSync(VER) && fs.existsSync(GRADLE)) {
  const v = JSON.parse(fs.readFileSync(VER, 'utf8'));
  if (!Number.isInteger(v.versionCode) || v.versionCode < 1) die('versionCode في android-version.json يجب أن يكون عددًا صحيحًا موجبًا');
  if (typeof v.versionName !== 'string' || !v.versionName) die('versionName في android-version.json مفقود');
  let g = fs.readFileSync(GRADLE, 'utf8');
  const a = g.replace(/versionCode\s+\d+/, 'versionCode ' + v.versionCode)
             .replace(/versionName\s+"[^"]*"/, 'versionName "' + v.versionName + '"');
  if (a === g && !/versionCode\s+\d+/.test(g)) die('لم أجد versionCode في ' + GRADLE);
  fs.writeFileSync(GRADLE, a, 'utf8');
  console.log('✓ رقمُ الإصدار: versionCode ' + v.versionCode + ' · versionName "' + v.versionName + '"');
}
/* 5) مستوى أندرويد المستهدَف (اختياريّ): إن وُجد targetSdk/compileSdk في android-version.json
      كُتبا في android/variables.gradle؛ وإلّا بقي ما يضعه Capacitor (36). يُستعمل في فرع تجربة API 37. */
{
  const VG = path.join(HERE, 'android', 'variables.gradle');
  const v = fs.existsSync(VER) ? JSON.parse(fs.readFileSync(VER, 'utf8')) : {};
  if ((v.targetSdk || v.compileSdk) && fs.existsSync(VG)) {
    let g = fs.readFileSync(VG, 'utf8');
    if (v.compileSdk) { if (!/compileSdkVersion\s*=\s*\d+/.test(g)) die('لم أجد compileSdkVersion في variables.gradle'); g = g.replace(/compileSdkVersion\s*=\s*\d+/, 'compileSdkVersion = ' + v.compileSdk); }
    if (v.targetSdk)  { if (!/targetSdkVersion\s*=\s*\d+/.test(g))  die('لم أجد targetSdkVersion في variables.gradle');  g = g.replace(/targetSdkVersion\s*=\s*\d+/, 'targetSdkVersion = ' + v.targetSdk); }
    fs.writeFileSync(VG, g, 'utf8');
    console.log('✓ مستوى أندرويد: compileSdk ' + (v.compileSdk || '—') + ' · targetSdk ' + (v.targetSdk || '—'));
  }
}
console.log('\nتمّت زراعةُ طبقةِ الأذان ✓  — افتح الآن:  npx cap open android\n');
