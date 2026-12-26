/* صلاتي — service worker v256 */
const CACHE = "azkari-v506";
/* في تطبيق أندرويد (Capacitor: https://localhost) ملفّاتُ التطبيق على الجهاز أصلًا، فلا نخزّن منها نسخةً ثانيةً
   ولا نمرّر طلباتِها بالعامل (طلبُ فريد «جدّ سريع»، 13 ديسمبر 2026): كان فتحُ القرآن يكتب نسخةَ المصحف
   (نحو 1.5 ميغابايت) في المخزن كلَّ مرّة. التلاواتُ المُنزَّلة (مخزنُ azkari-qdl) تبقى كما هي. */
const NATIVE = self.location.protocol === 'https:' && self.location.hostname === 'localhost' && !self.location.port;
/* ما يُخزَّن عند التثبيت: الضروريُّ لفتح التطبيق دون إنترنت فقط (المراجعة الشاملة، 12 ديسمبر 2026).
   كان كلُّ شيءٍ (المصحفان والفقه والاختبار وصور القرّاء والخطوط كلّها ونحو 7.6MB) يُنزَّل في أوّل زيارة.
   الباقي يُخزَّن حين يُفتح أوّلَ مرّة (المخزونُ أوّلًا في الأسفل)، ومصحفُ روايةِ المستخدم وخطُّه
   يُنزَّلان بهدوءٍ بعد الإقلاع (prefetchQuran في index.html) فيبقى القرآنُ دون إنترنت. */
const ASSETS = [
  './index.html',
  './app.css?v=32fd5c44',
  './app.js?v=697179a6',
  './tools.js',
  './data.js', './azkar_more.js',
  './adhan.min.js',
  './ma-habous.js',
  './ma-border.js',
  './qibla.js',
  './theme.js',
  './cities.js',
  './wird_warsh_h1.js',
  './wird_hafs_h1.js',
  './wird/idx.js',
  './manifest.json',
  './fonts/ui-400.woff2',
  './fonts/ui-600.woff2',
  './fonts/ui-700.woff2', './fonts/ui-latin-400.woff2', './fonts/ui-latin-700.woff2',
  './fonts/amiri-quran.woff2',
  './fonts/reemkufi-num-0c339200.woff2',
  './fonts/reemkufi-num-02a01064.woff2',
  './fonts/scheherazade-9302b38e.woff2',
  './icons/icon-192.png',
  './fonts/amiri-title-f33e2838.woff2',
  './icons/logo-emerald.webp',
  './icons/logo-noir.webp',
  './icons/drawer-zellige.webp',
  './icons/adhan-zellige-mask.webp'
];

self.addEventListener('install', e => {
  if (NATIVE) return;
  e.waitUntil(
    // لا نستعمل skipWaiting: تبقى النسخة الجديدة في الانتظار حتى يُغلق المستخدم التطبيق،
    // حتى لا تُعاد الصفحة تلقائيًّا أثناء الاستماع أو القراءة.
    /* cache:'reload' — نطلب كلَّ ملفٍّ من الخادم لا من مخزن المتصفّح. فالخطوطُ
       مخزَّنةٌ «immutable» سنةً، ولو أخذنا منه لبقيت نسخةٌ قديمةٌ حبيسةً إلى
       الأبد مهما تجدّد التطبيق — وهكذا بقي خطٌّ يرسم تنوينَ الضمّ ألفًا.
       صار 'no-cache' (12 ديسمبر 2026): يسأل الخادمَ دائمًا هل تغيّر الملفّ، فإن لم يتغيّر
       ردَّ 304 بلا جسم وأُخذ من مخزن المتصفّح — فلا يُنزَّل مرّةً ثانيةً ما نزّلته الصفحةُ للتوّ
       (index.html والخطوط)، ولا يبقى قديمٌ حبيسًا لأنّ الخادمَ يُسأل في كلّ مرّة. */
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'no-cache' }))))
  );
});

/* لا نُفعّل skipWaiting تلقائيًّا؛ ننتظر طلب المستخدم من شريط التحديث */
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'skipWaiting') self.skipWaiting();
});

/* الترقيةُ تمحو مخزونَ النسخة السابقة — ولا تمسُّ تلاواتِ المستخدم أبدًا.
   وكان الشرطُ «كلُّ مخزنٍ سوى مخزون النسخة» فيمحو ما نزّله صاحبُ الجهاز
   من التلاوات في كلّ ترقية، وهي مئاتُ الميغابايت لا تُستردّ إلّا بتنزيلٍ
   جديد. فاستُثني مخزنُ التلاوات نصًّا. */
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(k => k !== QDL && (NATIVE || (k !== CACHE && k !== QURAN)))
        .map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* الشبكةُ أوّلًا لصفحة التطبيق وملفّات البيانات (فتصل النسخةُ الأحدث دائمًا)،
   والمخزونُ أوّلًا للخطوط والأيقونات. وكلُّ شيءٍ يبقى عاملًا دون إنترنت. */
/* مخزنُ التلاواتِ المُنزَّلة — منفصلٌ عن مخزون التطبيق فلا تمحوه الترقية */
const QDL = 'azkari-qdl';
/* مخزنُ نصّ القرآن والتفسير (14 ديسمبر 2026): كان المصحفُ (1.5MB) والتفسيرُ (2.8MB) في مخزون النسخة
   فيمحوهما كلُّ تحديثٍ ويُنزَّلان من جديد عند أوّل فتحٍ بعده. صارا في مخزنٍ ثابتٍ لا تمحوه الترقية،
   ويُجدَّدان في الخلفيّة (سؤالُ الخادم: «هل تغيّر؟» فيردّ 304 بلا جسم إن لم يتغيّر). */
const QURAN = 'azkari-quran';
/* السورةُ المُنزَّلةُ تُقدَّم من الجهاز، فتُسمَع دون إنترنت ولا تُستهلَك بياناتٌ
   في كلّ مرّة. والطلبُ قد يأتي بمدًى (Range) لأنّ المستمعَ ينقل الشريط،
   فنقتطعُ له من المخزون ما طلب ونردُّه 206 كما يفعل الخادم. */
async function serveRange(req, res) {
  const range = req.headers.get('range');
  if (!range) return res;
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const total = buf.byteLength;
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end   = m[2] ? parseInt(m[2], 10) : total - 1;
  if (isNaN(start) || start < 0) start = 0;
  if (isNaN(end) || end >= total) end = total - 1;
  if (start > end) return new Response(null, { status: 416 });
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': res.headers.get('content-type') || 'audio/mpeg',
      'Content-Length': String(end - start + 1),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
      'Accept-Ranges': 'bytes'
    }
  });
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;
  // الطلبات الخارجيّة تمرّ كما هي — إلّا تلاوةً نزّلها صاحبُ الجهاز
  try {
    if (new URL(url).origin !== self.location.origin) {
      /* تسجيلاتُ الأرشيف لا تُنزَّل إلى هذا المخزن: تمرّ مباشرةً بلا وسيطٍ يطيل طريقَ البثّ */
      if (/\.mp3(\?|$)/i.test(url) && !(/^https:\/\/archive\.org\//.test(url) && !/a51208aaaaaaaaaaaaaa|jafar-al-saadi|023_2hhhhhhhhhhhhhhhh0210503/.test(url))) {
        e.respondWith((async () => {
          const c = await caches.open(QDL);
          const hit = await c.match(url, { ignoreVary: true, ignoreSearch: true });
          if (hit) return serveRange(e.request, hit);
          return fetch(e.request);
        })());
      }
      return;
    }
  } catch (err) { return; }
  if (NATIVE) return;
  const isNav  = e.request.mode === 'navigate' || /\.html(\?|$)/.test(url);
  const isData = /\/(data|adhan\.min)\.js/.test(url);
  const isQuran = /\/(wird_hafs(_h1|_nst)?|wird_warsh(_h1|_kf)?|wird\/[a-z]+(-\d+)?|tafsir)\.js(\?|$)/.test(url);

  if (isQuran) {
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then(cached => {
        const net = fetch(e.request).then(res => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(QURAN).then(c => c.put(e.request, copy));
          }
          return res;
        }).catch(() => cached);
        if (cached) { e.waitUntil(net.then(() => {}, () => {})); return cached; }
        return net;
      })
    );
    return;
  }

  if (isNav) {
    // صفحةُ التطبيق: الشبكةُ أوّلًا، ولا يُنتظر فوقَ ثانيتين ونصف — وإلّا
    // قُدِّم المخزون. (على شبكةٍ بطيئةٍ أو متقطّعةٍ كان يُفتح في ثوانٍ.)
    e.respondWith((async () => {
      const cached = caches.match(e.request).then(r => r || caches.match('./index.html')).then(r => r || caches.match('./'));
      try {
        const res = await Promise.race([
          fetch(e.request).then(r => {
            if (r && r.status === 200) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
            return r;
          }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 2500))
        ]);
        return res;
      } catch (err) {
        const c = await cached;
        if (c) return c;
        return fetch(e.request);   // لا مخزونَ بعدُ: يُنتظر الشبكة
      }
    })());
    return;
  }

  if (isData) {
    // بياناتُ المصحف (نحوُ ثلاثة ميغابايت): يُقدَّم المخزونُ فورًا ويُجدَّد في
    // الخلفيّة، والنسخةُ الجديدة تعمل في الفتحة التالية — كسائر التطبيق.
    e.respondWith(
      caches.match(e.request).then(cached => {
        const net = fetch(e.request).then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, copy));
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  // الخطوطُ والأيقوناتُ والبيانُ وما يُحمَّل عند الحاجة: المخزونُ أوّلًا
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          caches.open(CACHE).then(c => c.put(e.request, res.clone()));
        }
        return res;
      });
    })
  );
});

/* مزامنةٌ دوريّةٌ في الخلفية — لغرضٍ واحد: فحصُ وجود نسخةٍ أحدث من التطبيق.
   فمن لم يفتح التطبيقَ أيّامًا تكون النسخةُ الجديدةُ قد نُزّلت وجاهزةً حين يفتحه،
   فيظهر له شريطُ التحديث فورًا ويعمل التطبيقُ دون إنترنت بأحدث ما فيه. ولا
   تُرسَل بها أيُّ بياناتٍ ولا يُقرأ بها موقعٌ ولا تُنبَّه بها أحدًا. والمتصفّحُ
   وحدَه يقرّر متى تُطلَق (للتطبيقات المثبَّتة وبإذنٍ تلقائيّ). */
self.addEventListener('periodicsync', e => {
  if (e.tag === 'salatee-update') e.waitUntil(self.registration.update());
});

/* إشعاراتٌ يُرسلها خادمُنا (Web Push) والتطبيقُ مغلق. يجب أن تُعرَض كلُّ رسالةٍ
   عند وصولها: المتصفّحُ يُلغي اشتراكَ موقعٍ يتلقّى رسائلَ ولا يُظهر بها شيئًا.
   والنصُّ كلُّه يأتي جاهزًا من الخادم، فلا يُحسب هنا شيءٌ. */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = {}; }
  e.waitUntil(self.registration.showNotification(d.title || 'وقت الذكر 🤍', {
    body: d.body || '',
    dir: 'rtl', lang: 'ar',
    icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
    tag: d.tag || 'azkar-push', renotify: true, vibrate: [40, 60, 40],
    data: d.data || null
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || null;
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if ('focus' in c) {
          if (data) c.postMessage({ type: 'navigate', data });
          return c.focus();
        }
      }
      if (clients.openWindow) {
        const qs = data ? ('?open=' + encodeURIComponent(JSON.stringify(data))) : '';
        return clients.openWindow('./index.html' + qs);
      }
    })
  );
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'notify') {
    self.registration.showNotification(e.data.title || 'وقت الذكر 🤍', {
      body: (e.data.lines || []).join('\n'),
      dir: 'rtl', lang: 'ar',
      icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
      tag: 'azkar-reminder', renotify: true, vibrate: [40, 60, 40]
    });
  }
});
