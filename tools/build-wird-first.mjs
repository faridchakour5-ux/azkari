#!/usr/bin/env node
/* الحزبُ الأوّل من المصحف وحدَه، ليظهر فورًا عند أوّل فتحٍ للقرآن والباقي يُحمَّل خلفه (طلبُ فريد، 14 ديسمبر 2026).
 * يُولِّد wird_warsh_h1.js وwird_hafs_h1.js من wird_warsh.js وwird_hafs.js دون أن يمسّهما.
 * ويُولِّد أيضًا (14 ديسمبر 2026، «السورةُ المطلوبة أوّلًا») ملفًّا لكلّ حزب في wird/ (warsh-02.js … hafs-60.js)
 * وفهرسًا صغيرًا wird/idx.js (أوّلُ آيةٍ في كلّ حزبٍ وكلّ سورة)، للموقع وحدَه: من فتح رابطَ آيةٍ أو موضعَه
 * ولم يُنزَّل المصحفُ بعدُ يرى حزبَ تلك الآية فورًا والباقي يُحمَّل خلفه.
 * الضمانُ: نصُّ آيات المصحف كلِّها كما هو مكتوبٌ في الملفّ الأصليّ يُتحقَّق منه بايتًا ببايت ("a":[…] بتمامه)،
 * وكلُّ ملفٍّ مُولَّدٍ نسخةٌ من أجزائه، فإن اختلف حرفٌ واحدٌ فشل التوليد.
 * وبـ--check لا يكتب شيئًا ويفشل إن لم تطابق الملفّاتُ الموجودة ما يُولَّد.
 *   node tools/build-wird-first.mjs [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
let bad = 0;
const outputs = [];          // [ملفّ, محتوى]
const idx = {};
for (const [src, G, R] of [['wird_warsh.js', 'WIRD_WARSH', 'warsh'], ['wird_hafs.js', 'WIRD_HAFS', 'hafs']]) {
  const text = fs.readFileSync(path.join(ROOT, src), 'utf8');
  const ctx = { window: {} }; vm.runInNewContext(text, ctx);
  const W = ctx.window[G];
  const all = JSON.stringify(W.a);
  if (!text.startsWith('window.' + G + '={"a":' + all + ',')) {
    console.error('✗ ' + src + ': نصُّ الآيات لا يطابق الملفَّ الأصليّ بايتًا ببايت'); bad++; continue;
  }
  // كلُّ آيةٍ تُكتب في الملفّات المولَّدة بالسلسلة نفسِها التي في الأصل
  const items = W.a.map(a => JSON.stringify(a));
  if ('[' + items.join(',') + ']' !== all) { console.error('✗ ' + src + ': تقطيعُ الآيات لا يعيد الأصل'); bad++; continue; }
  const H = W.hizb, N = W.a.length;
  if (H.length !== 61 || H[0] !== 0 || H[60] !== N) { console.error('✗ ' + src + ': حدودُ الأحزاب غيرُ متوقَّعة'); bad++; continue; }
  idx[R] = { h: H, s: W.sur.map(s => s.i) };
  // الحزبُ الأوّل (للاستعمال الأوّل؛ مخزَّنٌ عند التثبيت ومضمَّنٌ في التطبيق)
  {
    const n = H[1];
    const sur = W.sur.filter(s => s.i < n);
    outputs.push([src.replace('.js', '_h1.js'), 'window.' + G + '_H1={"a":[' + items.slice(0, n).join(',') + '],"sur":' + JSON.stringify(sur) +
      ',"N":' + N + ',"S":' + W.sur.length + '};\n']);
  }
  // بقيّةُ الأحزاب (للموقع وحدَه)
  for (let h = 2; h <= 60; h++) {
    const o = H[h - 1], e = H[h];
    const sur = W.sur.map((s, k) => ({ s, k })).filter(({ s, k }) => s.i < e && (k + 1 >= W.sur.length || W.sur[k + 1].i > o))
      .map(({ s, k }) => Object.assign({ k }, s));
    outputs.push(['wird/' + R + '-' + String(h).padStart(2, '0') + '.js',
      '(window.' + G + '_P=window.' + G + '_P||{})[' + h + ']={"o":' + o + ',"a":[' + items.slice(o, e).join(',') + '],"sur":' + JSON.stringify(sur) + '};\n']);
  }
}
if (!bad) outputs.push(['wird/idx.js', 'window.WIRD_IDX=' + JSON.stringify(idx) + ';\n']);
for (const [dst, out] of outputs) {
  const fp = path.join(ROOT, dst);
  if (check) {
    const cur = fs.existsSync(fp) ? fs.readFileSync(fp, 'utf8') : '';
    if (cur !== out) { console.error('✗ ' + dst + ' لا يطابق ما يُولَّد (شغِّل node tools/build-wird-first.mjs)'); bad++; }
  } else {
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, out);
  }
}
if (check) {
  const extra = fs.existsSync(path.join(ROOT, 'wird')) ? fs.readdirSync(path.join(ROOT, 'wird')).filter(f => !outputs.some(([d]) => d === 'wird/' + f)) : [];
  if (extra.length) { console.error('✗ ملفّاتٌ زائدةٌ في wird/: ' + extra.join(' ')); bad++; }
}
if (!bad) console.log('✓ ' + outputs.length + ' ملفًّا من المصحفين (' + (check ? 'مطابقة' : 'كُتبت') + ')');
process.exit(bad ? 1 : 0);
