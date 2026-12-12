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
    // التكبيرُ بالإصبعين (المراجعة الشاملة، المشكلة 4؛ 12 ديسمبر 2026): لضعاف البصر، كما في المتصفّح.
    // الصفحةُ لم تعد تمنعه (viewport بلا user-scalable=no)، وWebView لا يسمح به إلا بهذه الإعدادات؛ بلا أزرار تكبيرٍ ظاهرة.
    try {
      android.webkit.WebSettings ws = getBridge().getWebView().getSettings();
      ws.setSupportZoom(true);
      ws.setBuiltInZoomControls(true);
      ws.setDisplayZoomControls(false);
    } catch (Exception ignored) {}
  }
}
