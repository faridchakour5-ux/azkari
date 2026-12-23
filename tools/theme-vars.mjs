#!/usr/bin/env node
/* ألوانُ التطبيق: يكتب كلَّ لونٍ زمرّديٍّ/ذهبيٍّ في الأنماط ‎var(--c-HEX,#HEX)‎ ليتبع اللونَ المختار (theme.js)،
   ويجمع قائمتَها في theme.js. شغّله بعد إضافة لونٍ جديد:  node tools/theme-vars.mjs   (و‎--check‎ في check-js.mjs).
   لا تُمَسّ: ألوانُ كتابة القرآن وأرقامِ آياته، والتجويد، وأيقوناتُ الأقسام الملوّنة، وخلفيّاتُ الأوضاع.   */
import fs from 'node:fs'; import vm from 'node:vm';
const check=process.argv.includes('--check');
const ctx={window:{},document:{documentElement:{removeAttribute(){},setAttribute(){}},querySelector(){return null}},localStorage:{getItem(){return null}}}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('theme.js','utf8'),ctx); const fam=ctx.window.TH._fam;
export const SKIP=/--qc-|--hm-|--ht-|--htd-|--nq|--k\d|--bg:|wird-num|\.as-aya|aya-t|playlogo|tj-|\.tj|theme-skip/;
const h6=(r,g,b)=>[r,g,b].map(v=>(+v).toString(16).padStart(2,'0')).join('').toUpperCase();
export function conv(src){ return src.split('\n').map(L=>{ if(SKIP.test(L)&&!/--accent:/.test(L)) return L;
  const mask=[]; const M=s=>{ mask.push(s); return '\u0001'+(mask.length-1)+'\u0002'; };
  L=L.replace(/--qtext:[^;}]*/g,M);   /* كتابةُ القرآن في الصفحات المستقلّة ثابتةُ اللون */
  L=L.replace(/var\(--[cn]-[0-9A-F]{6},[^)]*\)/g,M);
  if(/--accent:/.test(L)) L=L.replace(/--(bg|group|card|card-2|text|text-2|text-3|sep|fill|fill-2|blur|line|qc-[\w]+)\s*:[^;]*;/g,M);
  L=L.replace(/#([0-9a-fA-F]{6})\b/g,(m,x)=>fam(x)?`var(--c-${x.toUpperCase()},#${x})`:m)
     .replace(/rgba\((\d+), ?(\d+), ?(\d+)(, ?[.\d]+\))/g,(m,r,g,b,a)=>{ const x=h6(r,g,b); return fam(x)?`rgba(var(--n-${x},${r},${g},${b})${a}`:m; });
  while(/\u0001/.test(L)) L=L.replace(/\u0001(\d+)\u0002/g,(m,i)=>mask[+i]); return L; }).join('\n'); }
/* الأنماطُ كاملةً، أو داخل <style>، أو أسطرُ الأنماط في ملفّات JS */
const inStyle=s=>s.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g,(m,a,b,c)=>a+conv(b)+c);
const jsLines=(s,re)=>s.split('\n').map(L=>re.test(L)?conv(L):L).join('\n');
const JOB={ 'app.css':conv, 'tools.js':s=>jsLines(s,/^\.|^\s*'\.|^html\[|:root/), 'pagepdf.js':s=>jsLines(s,/\.pp-(btn|one)/),
  'index.html':s=>jsLines(s,/id="tsb-|tsb-bo|tsb-tas|stop-color/),
  'tools/khayr-template.html':inStyle,'tools/qudsi-template.html':inStyle,'tools/tajweed-template.html':inStyle,'tools/build-waqf.mjs':s=>{ const a=s.indexOf(':root{'), b=s.indexOf('BODY_JS'); if(a<0||b<a) throw new Error('waqf'); return s.slice(0,a)+conv(s.slice(a,b))+s.slice(b); },
  'privacy.html':inStyle,'terms.html':inStyle,'credits.html':inStyle };
let bad=0; const all=new Set();
for(const [f,fn] of Object.entries(JOB)){ const a=fs.readFileSync(f,'utf8'), b=fn(a);
  if(a!==b){ if(check){ console.error('✗ لونٌ لا يتبع لونَ التطبيق في '+f+' — شغّل: node tools/theme-vars.mjs'); bad++; } else { fs.writeFileSync(f,b); console.log('• '+f); } } }
for(const f of [...Object.keys(JOB),'app.js','qibla.js']) for(const m of fs.readFileSync(f,'utf8').matchAll(/var\(--[cn]-([0-9A-F]{6}),/g)) all.add(m[1]);
const t=fs.readFileSync('theme.js','utf8'), n=t.replace(/\/\*L\*\/'[^']*'\/\*L\*\//,`/*L*/'${[...all].sort().join(',')}'/*L*/`);
if(t!==n){ if(check){ console.error('✗ قائمةُ theme.js قديمة'); bad++; } else fs.writeFileSync('theme.js',n); }
if(bad) process.exit(1); console.log('✓ '+all.size+' لونًا يتبع لونَ التطبيق');
