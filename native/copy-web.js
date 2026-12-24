/* نسخ ملفات تطبيق الويب من جذر المستودع إلى www/ ليغلّفها Capacitor.
   يُشغَّل قبل كل مزامنة: npm run sync */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');   // جذر المستودع (index.html ...)
const WWW  = path.resolve(__dirname, 'www');

// ملفات ومجلدات تطبيق الويب المطلوبة داخل التطبيق الأصلي
const ITEMS = [
  'index.html', 'app.js', 'app.css', 'data.js', 'azkar_more.js', 'adhan.min.js', 'ma-habous.js', 'ma-border.js', 'qibla.js', 'theme.js', 'pt-regions.js', 'wird_hafs.js', 'wird_warsh.js', 'wird_warsh_kf.js', 'wird_hafs_nst.js', 'wird_hafs_h1.js', 'wird_warsh_h1.js', 'wird/idx.js',
  // ملفّاتٌ تُحمَّل عند الطلب من داخل index.html — بدونها تتعطّل صفحاتُها
  'tools.js', 'cities.js', 'i18n_core.js', 'i18n_fr.js', 'i18n_en.js', 'mutash.js', 'fadl.js', 'wasaya.js', 'fiqh.js', 'thabat.js', 'sunna.js', 'sharh.js', 'quiz.js', 'quiz2.js', 'duat.js', 'hadith_audio.js', 'stories_audio.js', 'quiz3.js', 'tafsir.js', 'hifz_warsh.js', 'qalun.js', 'tajweed_hafs.js', 'riwmap.js',
  'manifest.json', 'privacy.html', 'terms.html', 'credits.html', 'waqf.html', 'khayr.html', 'qudsi.html', 'tajweed.html', 'pagepdf.js', 'sw.js', 'fonts', 'icons', 'audio', 'reciters'
];

function rmrf(p){ if(fs.existsSync(p)) fs.rmSync(p, { recursive:true, force:true }); }
function copyRec(src, dst){
  const st = fs.statSync(src);
  if(st.isDirectory()){
    fs.mkdirSync(dst, { recursive:true });
    for(const name of fs.readdirSync(src)) copyRec(path.join(src,name), path.join(dst,name));
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive:true });
    fs.copyFileSync(src, dst);
  }
}

rmrf(WWW);
fs.mkdirSync(WWW, { recursive:true });
for(const item of ITEMS){
  const src = path.join(ROOT, item);
  if(!fs.existsSync(src)){ console.warn('تحذير: غير موجود', item); continue; }
  copyRec(src, path.join(WWW, item));
}
/* أذانُ وديع موجودٌ في res/raw (resources/adhan_wadee.mp3، الملفُّ نفسُه)؛ فلا يُحمَل في الحزمة مرّتين */
{
  const a = path.join(WWW, 'audio', 'adhan-wadee.mp3'), b = path.join(__dirname, 'resources', 'adhan_wadee.mp3');
  if(fs.existsSync(a) && fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b))) fs.rmSync(a);
}
console.log('تمّ نسخ ملفات الويب إلى www/ ✓');
