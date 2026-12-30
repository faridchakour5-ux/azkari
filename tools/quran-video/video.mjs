import {createRequire} from 'module';const {chromium}=createRequire('/opt/node-tools/')('playwright');import fs from 'fs';
const R='/home/user/azkari/',b64=f=>fs.readFileSync(R+f).toString('base64');const DIR=process.argv[3]+'/',D=JSON.parse(fs.readFileSync(DIR+'cfg.json')),W_=D.riw==='warsh',RW=W_?'رواية ورش':'رواية حفص',RWL=W_?'رواية ورش عن نافع':'رواية حفص عن عاصم';if(!D.al)throw 'align';
import {tafsir} from './tafsir.mjs';const TF=tafsir(D.s,D.A.length,D.riw);
// ارتفاعُ منطقة الآية، وللآيات الطويلة منطقةٌ أكبر وبطاقةٌ أقصر؛ وارتفاعُ البطاقتين
const H1=478,H2=610,K1=312,K2=182;
const app=fs.readFileSync(R+'app.js','utf8');const m=app.match(/QR_ROWS\s*=\s*(\[[\s\S]*?\])/);const QR=eval(m[1]);
const FF=(n,f,x='')=>`@font-face{font-family:${n};src:url(data:font/x;base64,${b64('fonts/'+f)});${x}}`;
const qr=()=>{const n=QR.length;let p='';QR.forEach((r,y)=>{for(let x=0;x<n;x++){const on=typeof r==='string'?r[x]==='1'||r[x]==='#':(r>>(n-1-x))&1;if(on)p+=`M${x} ${y}h1v1h-1z`}});return `<svg viewBox="-2 -2 ${n+4} ${n+4}" width=250 height=250 shape-rendering=crispEdges style="background:#fff;border-radius:22px"><path d="${p}" fill="#063D30"/></svg>`};
const orn='<i class=orn><s></s><b></b><s></s></i>';
const play='<svg viewBox="0 0 24 24" width=46 height=46><path fill="#00D7FE" d="M3.6 1.8 13.8 12 3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1z"/><path fill="#00F076" d="m3.6 1.8 13.5 7L13.8 12z"/><path fill="#FF3A44" d="m3.6 22.2 13.5-7L13.8 12z"/><path fill="#FFC900" d="m17.1 8.8 3.7 2.1c.9.5.9 1.7 0 2.2l-3.7 2.1L13.8 12z"/></svg>';
export const HTML=`<!doctype html><meta charset=utf-8><style>
${FF('Q',W_?'kfgqpc-warsh-ca45fb74.woff':'kfgqpc-hafs-8d27bdd0.woff')}${FF('HQ','kfgqpc-hafs-8d27bdd0.woff')}${FF('T','amiri-title-f33e2838.woff2')}${FF('P','ui-400.woff2')}${FF('P','ui-700.woff2','font-weight:700')}${FF('L','ui-latin-700.woff2')}${FF('N','reemkufi-num-0c339200.woff2','unicode-range:U+30-39')}
*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;overflow:hidden;direction:rtl;font-family:N,P,L;background:#F6F3EB;color:#0A3F31;position:relative}
.z{position:absolute;inset:0;background:#B8892E;opacity:.075;-webkit-mask:url(data:image/webp;base64,${b64('icons/adhan-zellige-mask.webp')}) right top/1100px auto no-repeat}
.z.l{transform:scaleX(-1) scaleY(-1)}
header{position:absolute;inset:0 0 auto;height:128px;background:linear-gradient(160deg,#0E6B52,#0A5441 48%,#063D30);color:#FFFBF1;display:flex;align-items:center;justify-content:space-between;padding:0 84px;overflow:hidden}
header .g{position:absolute;inset:0;background:url(data:image/webp;base64,${b64('icons/drawer-zellige.webp')}) left center/auto 260px no-repeat;opacity:.8}
header:after,.card:after{content:'';position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,transparent,#D9B15C 25%,#D9B15C 75%,transparent)}
header h1{font:400 62px/1 T;top:9px;position:relative}header div.r{position:relative;font-size:30px;color:#F0DDB0;background:rgba(6,61,48,.72);padding:12px 28px;border-radius:40px}
.pg{position:absolute;left:110px;right:110px;top:142px;height:${H1}px;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden}.pg.lg{height:${H2}px}.pg.bs{height:850px}
.tx{font:92px/2 Q;text-align:center;text-wrap:balance;color:#042A21;width:100%}.pg.lg .tx{text-wrap:wrap;text-align:justify;text-align-last:center}
.nu{display:inline-flex;font:700 30px/1 N;width:62px;height:62px;border-radius:50%;background:#B8822C;color:#FFF9EA;align-items:center;justify-content:center;vertical-align:middle;margin:0 8px;box-shadow:0 0 0 3px #F6F3EB,0 0 0 6px rgba(184,130,44,.45)}
.bas{font:112px/2 Q;color:#042A21;text-align:center}
.tc{position:absolute;left:110px;right:110px;bottom:92px;height:${K1}px;border-radius:34px;background:#FCFAF4;box-shadow:0 0 0 2px rgba(184,137,46,.28),0 16px 44px rgba(60,45,15,.08);opacity:0}.tc:before{content:'';position:absolute;left:0;right:0;top:-2px;height:4px;background:linear-gradient(90deg,transparent,#C08A2E 25%,#C08A2E 75%,transparent)}
.ch{position:absolute;top:-30px;left:50%;transform:translateX(-50%);display:flex;gap:16px;align-items:center;height:60px;padding:0 34px;border-radius:30px;background:#0A5441;color:#FFFBF1;font:700 31px/1 P;white-space:nowrap;box-shadow:0 0 0 3px #C08A2E}.ch svg{width:32px;height:32px;fill:none;stroke:#E6C377;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.ch b{width:8px;height:8px;background:#E6C377;transform:rotate(45deg)}.ch em{font:700 31px/1 N;color:#E6C377}
.tf{position:absolute;left:54px;right:54px;top:40px;bottom:20px;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden}.tf p{font:46px/1.62 N,P,L;color:#0A3F31;text-align:center;text-wrap:balance}.tf q{quotes:none;font-family:HQ,P;font-size:1.08em;line-height:1;color:#8A5E14}
.dt{position:absolute;bottom:-5px;left:0;right:0;display:flex;gap:10px;justify-content:center}.dt i{width:9px;height:9px;border-radius:50%;background:#C08A2E;opacity:.28}.dt i.on{opacity:1}
footer{position:absolute;bottom:20px;left:84px;right:84px;display:flex;justify-content:center}footer img{height:58px}
.card{position:absolute;inset:0;background:linear-gradient(160deg,#0E6B52,#0A5441 48%,#063D30);color:#FFFBF1;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0}
.card>*:not(.z){position:relative;z-index:2}.card .z{background:#D9B15C;opacity:.16}
.card h2{font:190px/1.25 T}.card p{font-size:46px;margin-top:24px;color:#F0DDB0}.card p.s{font-size:38px;color:#FFFBF1;opacity:.9}
.orn{display:flex;align-items:center;gap:20px;margin:26px 0}#c0 .orn:first-of-type{margin-bottom:58px}#c0 h2+.orn{margin-top:62px}.orn s{width:260px;height:3px;background:linear-gradient(270deg,transparent,#D9B15C)}.orn s:last-child{transform:scaleX(-1)}.orn b{width:18px;height:18px;background:#D9B15C;transform:rotate(45deg)}
.row{display:flex;align-items:center;gap:60px}
</style><div class=z></div><div class="z l"></div><header><div class=g></div><h1>سورة ${D.sura}</h1><div class=r>${D.reciter} · ${D.note||RW}</div></header><main id=m></main><section class=tc id=tc><div id=k></div><div class=ch><svg viewBox="0 0 24 24"><path d="M12 6.5C10.500 5 8 4.500 4 4.500v13.500c4 0 6.500.5 8 2 1.500-1.500 4-2 8-2V4.500c-4 0-6.500.5-8 2zM12 6.500V20"/></svg>التفسير الميسّر<b></b><span>الآية <em id=an></em></span></div></section><footer><img src="data:image/png;base64,${b64('tools/logo-emerald-word.png')}"></footer>
<div class=card id=c0><div class=z></div><div class="z l"></div>${orn}<h2>سورة ${D.sura}</h2>${orn}<p>بصوت القارئ ${D.reciter}</p><p class=s>${D.note?D.note+' · ':''}${RWL}</p></div>
<div class=card id=c1><div class=z></div><div class="z l"></div><div class=row><div>${qr()}</div><div><h2 style="font-size:150px">صلاتي</h2><p style="margin-top:6px">القرآن والأذان والأذكار</p><p class=s>مجّانًا وبلا إعلانات</p><p class=s style="display:flex;gap:16px;align-items:center;font-size:40px;font-family:P,L">${play} Google Play</p></div></div></div>`;
export const INIT=async(p)=>{await p.setContent(HTML);await p.evaluate(()=>document.fonts.ready);
 return p.evaluate(async({D,TF,K1,K2})=>{await Promise.all([...document.fonts].map(f=>f.load()));const M=document.getElementById('m');const mk=()=>{const g=document.createElement('div');g.className='pg';g.innerHTML='<div class=tx></div>';M.append(g);return g};
 const b=document.createElement('div');b.className='pg bs';b.innerHTML='<div class=bas></div>';b.firstChild.textContent=D.b;M.append(b);
 const O=4,E=D.E,c=x=>Math.max(0,Math.min(1,x)),e=x=>{x=c(x);return x*x*(3-2*x)},K=document.getElementById('k'),TC=document.getElementById('tc'),an=document.getElementById('an');
 // الآيات: كلُّ آيةٍ وحدَها كاملةً، وما طال منها يأخذ المنطقةَ الأكبر
 const fz=[],lg=[],big=x=>x.offsetHeight>x.parentNode.clientHeight||x.scrollWidth>x.clientWidth+1;
 const A=D.A.map((t,i)=>{const g=mk(),x=g.firstChild,k=t.lastIndexOf(' '),w=document.createElement('span'),n=document.createElement('span');w.style.whiteSpace='nowrap';n.className='nu';n.textContent=i+1;w.append(t.slice(k+1),'\u00a0',n);x.append(t.slice(0,k+1),w);
  let f=92;const fit=m=>{while(big(x)&&f>m)x.style.fontSize=(f-=2)+'px'};fit(60);if(big(x)){g.classList.add('lg');f=70;x.style.fontSize='70px';fit(38)}fz.push(f);lg.push(g.classList.contains('lg'));return g});
 // المسموعُ بترتيبه: [البداية، رقم الآية، النهاية]
 const S=(D.S||D.T.map((x,i)=>[x[0],i+1])).map(([t,n],j,a)=>[O+t,n-1,j+1<a.length?O+a[j+1][0]:O+E+9]);
 // التفسير: يُقسَّم على صفحاتٍ عند علامات الترقيم، وزمنُ كلّ صفحةٍ بقدر طولها؛ وآياتٌ متتاليةٌ لها تفسيرٌ واحدٌ تبقى بطاقتُها ثابتة
 const Z=[],tz=[],rate=[];let joined=true;
 const put=(q,p)=>{q.replaceChildren();p.split(/(﴿[^﴾]*﴾)/).forEach(z=>{if(z[0]==='﴿'&&/[\u06E1\u0671\u0670\u0653]/.test(z)){const h=document.createElement('q');h.textContent=z;q.append(h)}else q.append(z)})};
 for(let j=0;j<S.length;){let z=j+1;while(z<S.length&&TF[S[z][1]]===TF[S[j][1]]&&lg[S[z][1]]===lg[S[j][1]])z++;const L=lg[S[j][1]],t=TF[S[j][1]],s=S[j][0],n=Math.min(S[z-1][2],O+E);
  const g0=document.createElement('div');g0.className='tf';g0.innerHTML='<p></p>';TC.style.height=(L?K2:K1)+'px';K.append(g0);const q0=g0.firstChild,ok=(p,f)=>{q0.style.fontSize=f+'px';put(q0,p);return q0.offsetHeight<=g0.clientHeight};
  let F=46,pp;const min=L?38:40;while(!ok(t,F)&&F>min)F--;
  if(ok(t,F))pp=[t];else{F=L?40:42;const bits=t.split(/(?<=[.؛،:؟!])(?=\s)/),need=[];let cur='';for(const x of bits){if(cur&&!ok((cur+x).trim(),F)){need.push(cur);cur=x}else cur+=x}need.push(cur);
   // توزيعٌ متقارب: نفسُ العدد من الصفحات بأقلِّ أطوال
   const N=need.length;let lo=Math.max(...bits.map(x=>x.length)),hi=Math.max(...need.map(x=>x.length));const cutBy=m=>{const r=[];let c='';for(const x of bits){if(c&&((c+x).length>m||!ok((c+x).trim(),F))){r.push(c);c=x}else c+=x}r.push(c);return r};while(lo<hi){const m=(lo+hi)>>1;if(cutBy(m).length<=N)hi=m;else lo=m+1}pp=cutBy(hi);
   for(const p of pp)while(!ok(p.trim(),F)&&F>32)F--}
  if(pp.join('')!==t)joined=false;const all=t.length;let at=s;const W=t.split(/\s+/).length;rate.push([+(W/(n-s)).toFixed(1),S[j][1]+1,pp.length]);
  pp.forEach((p,k)=>{const g=g0.cloneNode(true),q=g.firstChild;q.style.fontSize=F+'px';put(q,p.trim());if(q.offsetHeight>g0.clientHeight+1)joined=false;if(pp.length>1){const d=document.createElement('div');d.className='dt';pp.forEach((_,m)=>{const i=document.createElement('i');if(m===k)i.className='on';d.append(i)});g.append(d)}
   K.append(g);const en=k+1<pp.length?at+(n-s)*p.length/all:S[z-1][2];Z.push([g,at,en,L]);tz.push(F);at=en});g0.remove();j=z}
 const vis=(x,o)=>{x.style.opacity=o;x.style.visibility=o>0?'visible':'hidden'},first=S[0][0];
 window.setT=t=>{const q=(id,o)=>document.getElementById(id).style.opacity=o;q('c0',e(t/.8)*(1-e((t-(O-.7))/.7)));q('c1',e((t-(O+E-.5))/.8));
  vis(b,e((t-O+.3)/.45)*(1-e((t-first+.25)/.25)));
  const o=A.map(()=>0);let cur=0;S.forEach(([a,i,z],j)=>{o[i]=Math.max(o[i],e((t-a+.05)/.32)*(1-e((t-z+.22)/.22)));if(t>=a-.05)cur=i});A.forEach((x,i)=>vis(x,o[i]));an.textContent=cur+1;
  let L=false;Z.forEach(([g,a,z,l])=>{const y=e((t-a)/.4);vis(g,y*(1-e((t-z+.22)/.22)));g.style.transform=`translateY(${(1-y)*12}px)`;if(t>=a-.02)L=l});TC.style.height=(L?K2:K1)+'px';TC.style.opacity=e((t-first+.05)/.4)};
 const ev=[[0,.8],[O-.7,O+.35],[O+E-.5,O+E+.3]];S.forEach(x=>ev.push([x[0]-.25,x[0]+.45]));Z.forEach(x=>ev.push([x[1]-.25,x[1]+.45]));
 return {ev,total:O+E+6,pages:Z.length,fz,lg:lg.filter(Boolean).length,tz,rate,over:A.map(g=>big(g.firstChild)).filter(Boolean).length,text:joined&&D.A.every((t,i)=>{const q=A[i].firstChild.cloneNode(true);q.querySelector('.nu').remove();return q.textContent.replace(/\u00a0$/,'')===t}),at:S.map(x=>[x[0],x[1]+1])}},{D,TF,K1,K2})};

if(process.argv[2]==='test'){const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});const r=await INIT(p);console.log(DIR,'صفحات التفسير',r.pages,'نصّ',r.text,'لا يتّسع',r.over,'طويلة',r.lg,'أصغر خطّ للآية',Math.min(...r.fz),'للتفسير',Math.min(...r.tz),'أسرع قراءة (كلمة/ث، الآية، الصفحات)',JSON.stringify(r.rate.sort((a,b)=>b[0]-a[0]).slice(0,6)));
 // test <المجلّد> <آية,آية…>: لقطةٌ بعد بداية كلّ آيةٍ بثانية ونصف
 for(const n of (process.argv[4]||'').split(',').filter(Boolean)){const t=n==='b'?5.2:n==='e'?r.total-2:r.at.find(x=>x[1]===+n)[0]+1.5;await p.evaluate(t=>setT(t),t);await p.screenshot({path:DIR+`t-${n}.png`})}await b.close()}
if(process.argv[2]==='render'){const b=await chromium.launch();const mk=async()=>{const p=await b.newPage({viewport:{width:1920,height:1080}});return [p,await INIT(p)]};const W=await Promise.all([0,1,2].map(mk));const r=W[0][1];if(!r.text||r.over)throw 'text';
const N=Math.round(r.total*25),need=new Set([0]);for(const [a,z] of r.ev)for(let f=Math.max(0,Math.floor(a*25));f<=Math.ceil(z*25)+1&&f<N;f++)need.add(f);const F=[...need].sort((a,b)=>a-b);fs.mkdirSync(DIR+'f',{recursive:true});let k=0;
await Promise.all(W.map(async([p])=>{while(k<F.length){const f=F[k++];await p.evaluate(t=>setT(t),f/25);await p.screenshot({path:DIR+`f/${f}.jpg`,type:'jpeg',quality:96})}}));
let o='';F.forEach((f,i)=>{o+=`file 'f/${f}.jpg'\nduration ${(((F[i+1]??N)-f)/25).toFixed(2)}\n`});o+=`file 'f/${F.at(-1)}.jpg'\n`;fs.writeFileSync(DIR+'l.txt',o);fs.writeFileSync(DIR+'total',String(r.total));await b.close();console.log(DIR,'frames',F.length,N)}
