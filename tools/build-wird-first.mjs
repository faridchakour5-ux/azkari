#!/usr/bin/env node
/* الحزبُ الأوّل من المصحف وحدَه، ليظهر فورًا عند أوّل فتحٍ للقرآن والباقي يُحمَّل خلفه (طلبُ فريد، 14 ديسمبر 2026).
 * يُولِّد wird_warsh_h1.js وwird_hafs_h1.js من wird_warsh.js وwird_hafs.js دون أن يمسّهما:
 * آياتُ الحزب الأوّل تُنسَخ كما هي، ويُتحقَّق أنّ نصَّها المكتوبَ بايتًا ببايت موجودٌ في أوّل الملفّ الأصليّ نفسِه،
 * فإن اختلف حرفٌ واحدٌ فشل التوليد. وبـ--check لا يكتب شيئًا ويفشل إن لم تطابق الملفّاتُ الموجودة ما يُولَّد.
 *   node tools/build-wird-first.mjs [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
let bad = 0;
for (const [src, G] of [['wird_warsh.js', 'WIRD_WARSH'], ['wird_hafs.js', 'WIRD_HAFS']]) {
  const text = fs.readFileSync(path.join(ROOT, src), 'utf8');
  const ctx = { window: {} }; vm.runInNewContext(text, ctx);
  const W = ctx.window[G];
  const n = W.hizb[1];                                   // أوّلُ آيةٍ في الحزب الثاني
  const items = JSON.stringify(W.a.slice(0, n));
  const head = 'window.' + G + '={"a":' + items.slice(0, -1) + ',';
  if (!text.startsWith(head)) { console.error('✗ ' + src + ': نصُّ الحزب الأوّل لا يطابق الملفَّ الأصليّ بايتًا ببايت'); bad++; continue; }
  const sur = W.sur.filter(s => s.i < n);
  const out = 'window.' + G + '_H1={"a":' + items + ',"sur":' + JSON.stringify(sur) +
    ',"N":' + W.a.length + ',"S":' + W.sur.length + '};\n';
  const dst = src.replace('.js', '_h1.js'), fp = path.join(ROOT, dst);
  if (check) {
    const cur = fs.existsSync(fp) ? fs.readFileSync(fp, 'utf8') : '';
    if (cur !== out) { console.error('✗ ' + dst + ' لا يطابق ما يُولَّد من ' + src + ' (شغِّل node tools/build-wird-first.mjs)'); bad++; }
    else console.log('✓ ' + dst + ': ' + n + ' آية، مطابقةٌ لـ' + src);
  } else {
    fs.writeFileSync(fp, out);
    console.log('✓ ' + dst + ': ' + n + ' آية (' + sur.length + ' سورة)، ' + Buffer.byteLength(out) + ' بايت');
  }
}
process.exit(bad ? 1 : 0);
