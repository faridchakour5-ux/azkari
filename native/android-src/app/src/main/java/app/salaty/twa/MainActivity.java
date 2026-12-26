package app.salaty.twa;

import android.os.Bundle;

import androidx.activity.EdgeToEdge;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    // التسجيلُ قبل super.onCreate شرطٌ في Capacitor: بعده لا يَرى الجسرُ الملحقَ
    registerPlugin(AdhanPlugin.class);
    super.onCreate(savedInstanceState);
    // من الحافّة إلى الحافّة في كلّ الإصدارات (هو الافتراضيّ إلزامًا من أندرويد 15):
    // الأشرطةُ شفّافة، وملحقُ SystemBars في Capacitor يمرّر المساحاتِ الآمنة إلى
    // الصفحة فتقرؤها بـ env(safe-area-inset-*) — أو يحشو حولها في WebView القديم.
    EdgeToEdge.enable(this);
    // لونُ شاشة البداية (عاجيٌّ نهارًا، أسودُ ليلًا: values/ وvalues-night/) حتى تُرسَم الصفحة (فلا ومضةَ بين شاشة إقلاع النظام وشاشتنا)، ثم يعود الأبيضُ كما في capacitor.config.json
    final android.webkit.WebView web = getBridge() == null ? null : getBridge().getWebView();
    if (web != null) {
      web.setBackgroundColor(getColor(R.color.splash_bg));
      web.postDelayed(() -> web.setBackgroundColor(0xFFFFFFFF), 4000);
    }
    // التكبيرُ بالإصبعين أُزيل بطلب فريد (13 ديسمبر 2026): لم يُعجب أكثرَ المستخدمين. الـviewport يمنعه (user-scalable=no) وWebView لا يُفعّله.
  }
}
