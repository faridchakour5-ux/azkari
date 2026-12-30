// تفسيرُ كلّ آيةٍ من «التفسير الميسّر» حرفيًّا من tafsir.js (فهرسُه بحفص؛ ولورش عبر riwmap.js).
// أوّلُ السورة في الملفّ يسبقه «تسمية السورة ومقاصدها» ثم «[التفسير]»: يُؤخذ ما بعدها وحدَه.
import fs from 'fs';const R=new URL('../../',import.meta.url).pathname;
export const clean=t=>{const k='[التفسير]',i=t.indexOf(k);if(i<0)return t.trim();return (/^\s*(تسمية السورة|من مقاصد السورة)/.test(t)?t.slice(i+k.length):t.slice(0,i).trim()+' '+t.slice(i+k.length).trim()).trim()};
export const load=()=>{const w=globalThis.window={};for(const f of ['wird_hafs.js','wird_warsh.js','tafsir.js','riwmap.js'])(0,eval)(fs.readFileSync(R+f,'utf8'));return w};
// في الخريطة [من، إلى] مجالٌ لا قائمة
export const span=m=>Array.isArray(m)?Array.from({length:m[1]-m[0]+1},(_,k)=>m[0]+k):[m];
export const tafsir=(s,n,riw)=>{const w=load(),W=riw==='warsh',Q=W?w.WIRD_WARSH:w.WIRD_HAFS,a=Q.sur.find(x=>x.s===s).i;return Array.from({length:n},(_,i)=>{const m=W?w.RIW_W2H[a+i]:a+i,o=[...new Set(span(m).map(k=>clean(w.TAFSIR[k])))].join(' ').replace(/\s+/g,' ');if(!o)throw 'تفسير '+(i+1);return o})};
