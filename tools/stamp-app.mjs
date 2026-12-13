#!/usr/bin/env node
/* بصمةُ app.js وapp.css في روابطهما (المراجعة الشاملة، 12 ديسمبر 2026).
   فُصل أسلوبُ index.html وسكربتُه الكبير إلى app.css وapp.js، ويُشار إليهما بـ?v=<أوّل 8 من sha256>
   في index.html وsw.js؛ فكلُّ تعديلٍ يغيّر الرابط فلا يبقى ملفٌّ قديمٌ في المخزن مع صفحةٍ جديدة.
   شغّله بعد كلّ تعديلٍ في app.js أو app.css:   node tools/stamp-app.mjs
   وللتحقّق فقط (يفشل إن نُسي التشغيل):        node tools/stamp-app.mjs --check   */
import fs from 'node:fs';
import crypto from 'node:crypto';
const check = process.argv.includes('--check');
const h = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const want = { 'app.js': h('app.js'), 'app.css': h('app.css') };
let bad = 0;
for (const file of ['index.html', 'sw.js']) {
  let s = fs.readFileSync(file, 'utf8'); const before = s;
  for (const [name, v] of Object.entries(want)) {
    const re = new RegExp(name.replace('.', '\\.') + '\\?v=[0-9a-f]+', 'g');
    const found = s.match(re) || [];
    if (!found.length) { console.error('✗ لا رابطَ لـ' + name + ' في ' + file); bad++; continue; }
    s = s.replace(re, name + '?v=' + v);
  }
  if (s !== before) {
    if (check) { console.error('✗ بصمةٌ قديمة في ' + file + ' — شغّل: node tools/stamp-app.mjs'); bad++; }
    else { fs.writeFileSync(file, s); console.log('• حُدِّث ' + file); }
  }
}
if (bad) process.exit(1);
console.log('✓ app.js?v=' + want['app.js'] + '  app.css?v=' + want['app.css']);
