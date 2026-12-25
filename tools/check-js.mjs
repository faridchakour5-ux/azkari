#!/usr/bin/env node
/* فحصٌ سريع بلا اعتماديّات: (1) كلُّ سكربتٍ في index.html وملفّاتِ js يُترجَم بلا خطأ نحوي،
   (2) لا دالّةَ مصرَّحةً مرّتين في المستوى الأعلى من index.html (الثانيةُ تحجب الأولى بصمت). */
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
let bad = 0;
const fail = m => { console.error('✗ ' + m); bad++; };

const html = fs.readFileSync('index.html', 'utf8');
const inline = h => [...h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim());
// السكربتُ الكبير فُصل إلى app.js (12 ديسمبر 2026) فيُفحص مع كتل index.html كأنّه منها
const blocks = inline(html).concat([fs.readFileSync('app.js', 'utf8')]).concat(inline(fs.readFileSync('waqf.html', 'utf8'))).concat(inline(fs.readFileSync('qudsi.html', 'utf8')));
blocks.forEach((src, i) => { try { new vm.Script(src, { filename: 'index.html#script' + (i + 1) }); } catch (e) { fail('index.html script ' + (i + 1) + ': ' + e.message); } });

const js = ['desktop.js', 'tools.js', 'qibla.js', 'theme.js', 'pagepdf.js', 'i18n_core.js', 'i18n_en.js', 'i18n_fr.js', 'quiz.js', 'quiz2.js', 'quiz3.js', 'sw.js', 'fiqh.js', 'fadl.js', 'wasaya.js', 'thabat.js', 'sunna.js', 'sharh.js', 'mutash.js', 'ma-habous.js', 'pt-regions.js'];
for (const f of js) { try { new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }); } catch (e) { fail(f + ': ' + e.message); } }

const seen = new Map();
for (const src of blocks) for (const m of src.matchAll(/^function\s+([A-Za-z_$][\w$]*)\s*\(/gm)) seen.set(m[1], (seen.get(m[1]) || 0) + 1);
for (const [n, c] of seen) if (c > 1) fail('دالّةٌ مكرَّرةٌ في index.html: ' + n + ' ×' + c);

// بصمةُ app.js/app.css في index.html وsw.js يجب أن تطابق المحتوى (tools/stamp-app.mjs)
try { execFileSync(process.execPath, ['tools/stamp-app.mjs', '--check'], { stdio: 'pipe' }); }
catch (e) { fail(String(e.stderr || e.stdout || e.message).trim()); }

// ألوانُ التطبيق: كلُّ لونٍ زمرّديٍّ/ذهبيٍّ في الأنماط يتبع اللونَ المختار (tools/theme-vars.mjs)
try { execFileSync(process.execPath, ['tools/theme-vars.mjs', '--check'], { stdio: 'pipe' }); }
catch (e) { fail(String(e.stderr || e.stdout || e.message).trim()); }

// الحزبُ الأوّل (wird_*_h1.js) مقتطعٌ حرفيًّا من المصحف؛ يُعاد توليدُه إن تغيّر المصدر
try { execFileSync(process.execPath, ['tools/build-wird-first.mjs', '--check'], { stdio: 'pipe' }); }
catch (e) { fail('الحزبُ الأوّل لا يطابق المصحف: ' + String(e.stderr || e.stdout || e.message).trim()); }

// سياسةُ المحتوى في ترويسة الموقع (_headers) هي نفسُها التي في <meta> بـ index.html
{ const meta = (/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(fs.readFileSync('index.html', 'utf8')) || [])[1];
  const hd = fs.readFileSync('_headers', 'utf8');
  if (!meta || !hd.includes('Content-Security-Policy: ' + meta + "; frame-ancestors 'self'")) fail('سياسةُ المحتوى في _headers لا تطابق <meta> في index.html'); }

if (bad) { console.error(bad + ' خطأ'); process.exit(1); }
console.log('✓ النحوُ سليمٌ في ' + (blocks.length + js.length) + ' سكربتًا، ولا دوالَّ مكرَّرة');
