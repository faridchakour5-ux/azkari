import {createRequire} from 'module';const {chromium}=createRequire('/opt/node-tools/')('playwright');import fs from 'fs';
const R='/home/user/azkari/',b64=f=>fs.readFileSync(R+f).toString('base64');const DIR=process.argv[3]+'/',D=JSON.parse(fs.readFileSync(DIR+'cfg.json')),W_=D.riw==='warsh',RW=W_?'رواية ورش':'رواية حفص',RWL=W_?'رواية ورش عن نافع':'رواية حفص عن عاصم';if(!D.al)throw 'align';
const app=fs.readFileSync(R+'app.js','utf8');const m=app.match(/QR_ROWS\s*=\s*(\[[\s\S]*?\])/);const QR=eval(m[1]);
const FF=(n,f,x='')=>`@font-face{font-family:${n};src:url(data:font/x;base64,${b64('fonts/'+f)});${x}}`;
const qr=()=>{const n=QR.length;let p='';QR.forEach((r,y)=>{for(let x=0;x<n;x++){const on=typeof r==='string'?r[x]==='1'||r[x]==='#':(r>>(n-1-x))&1;if(on)p+=`M${x} ${y}h1v1h-1z`}});return `<svg viewBox="-2 -2 ${n+4} ${n+4}" width=250 height=250 shape-rendering=crispEdges style="background:#fff;border-radius:22px"><path d="${p}" fill="#063D30"/></svg>`};
const orn='<i class=orn><s></s><b></b><s></s></i>';
const play='<svg viewBox="0 0 24 24" width=46 height=46><path fill="#00D7FE" d="M3.6 1.8 13.8 12 3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1z"/><path fill="#00F076" d="m3.6 1.8 13.5 7L13.8 12z"/><path fill="#FF3A44" d="m3.6 22.2 13.5-7L13.8 12z"/><path fill="#FFC900" d="m17.1 8.8 3.7 2.1c.9.5.9 1.7 0 2.2l-3.7 2.1L13.8 12z"/></svg>';
export const HTML=`<!doctype html><meta charset=utf-8><style>
${FF('Q',W_?'kfgqpc-warsh-ca45fb74.woff':'kfgqpc-hafs-8d27bdd0.woff')}${FF('T','amiri-title-f33e2838.woff2')}${FF('P','ui-400.woff2')}${FF('P','ui-700.woff2','font-weight:700')}${FF('L','ui-latin-700.woff2')}${FF('N','reemkufi-num-0c339200.woff2','unicode-range:U+30-39')}
*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;overflow:hidden;direction:rtl;font-family:N,P,L;background:#F6F3EB;color:#0A3F31;position:relative}
.z{position:absolute;inset:0;background:#B8892E;opacity:.075;-webkit-mask:url(data:image/webp;base64,${b64('icons/adhan-zellige-mask.webp')}) right top/1100px auto no-repeat}
.z.l{transform:scaleX(-1) scaleY(-1)}
header{position:absolute;inset:0 0 auto;height:128px;background:linear-gradient(160deg,#0E6B52,#0A5441 48%,#063D30);color:#FFFBF1;display:flex;align-items:center;justify-content:space-between;padding:0 84px;overflow:hidden}
header .g{position:absolute;inset:0;background:url(data:image/webp;base64,${b64('icons/drawer-zellige.webp')}) left center/auto 260px no-repeat;opacity:.8}
header:after,.card:after{content:'';position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,transparent,#D9B15C 25%,#D9B15C 75%,transparent)}
header h1{font:400 62px/1 T;top:9px;position:relative}header div.r{position:relative;font-size:30px;color:#F0DDB0;background:rgba(6,61,48,.72);padding:12px 28px;border-radius:40px}
.pg{position:absolute;left:150px;right:150px;top:158px;height:836px;display:flex;align-items:center;justify-content:center;opacity:0}
.tx{font:64px/2.12 Q;text-align:justify;text-align-last:center;color:#042A21;width:100%}
.ay{opacity:.3}.nu{display:inline-flex;font:700 27px/1 N;width:56px;height:56px;border-radius:50%;background:#B8822C;color:#FFF9EA;align-items:center;justify-content:center;vertical-align:middle;margin:0 8px;box-shadow:0 0 0 3px #F6F3EB,0 0 0 5px rgba(184,130,44,.45)}
.bas{font:96px/2 Q;color:#042A21;text-align:center}
footer{position:absolute;bottom:26px;left:84px;right:84px;display:flex;justify-content:center;font:400 34px T;color:#A8741A}
.card{position:absolute;inset:0;background:linear-gradient(160deg,#0E6B52,#0A5441 48%,#063D30);color:#FFFBF1;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0}
.card>*:not(.z){position:relative;z-index:2}.card .z{background:#D9B15C;opacity:.16}
.card h2{font:190px/1.25 T}.card p{font-size:46px;margin-top:24px;color:#F0DDB0}.card p.s{font-size:38px;color:#FFFBF1;opacity:.9}
.orn{display:flex;align-items:center;gap:20px;margin:26px 0}#c0 .orn:first-of-type{margin-bottom:58px}#c0 h2+.orn{margin-top:62px}.orn s{width:260px;height:3px;background:linear-gradient(270deg,transparent,#D9B15C)}.orn s:last-child{transform:scaleX(-1)}.orn b{width:18px;height:18px;background:#D9B15C;transform:rotate(45deg)}
.row{display:flex;align-items:center;gap:60px}
</style><div class=z></div><div class="z l"></div><header><div class=g></div><h1>سورة ${D.sura}</h1><div class=r>${D.reciter} · ${D.note||RW}</div></header><main id=m></main><footer>صلاتي</footer>
<div class=card id=c0><div class=z></div><div class="z l"></div>${orn}<h2>سورة ${D.sura}</h2>${orn}<p>بصوت القارئ ${D.reciter}</p><p class=s>${D.note?D.note+' · ':''}${RWL}</p></div>
<div class=card id=c1><div class=z></div><div class="z l"></div><div class=row><div>${qr()}</div><div><h2 style="font-size:150px">صلاتي</h2><p style="margin-top:6px">القرآن والأذان والأذكار</p><p class=s>مجّانًا وبلا إعلانات</p><p class=s style="display:flex;gap:16px;align-items:center;font-size:40px;font-family:P,L">${play} Google Play</p></div></div></div>`;
export const INIT=async(p)=>{await p.setContent(HTML);await p.evaluate(()=>document.fonts.ready);
 return p.evaluate(async({D})=>{await Promise.all([...document.fonts].map(f=>f.load()));const M=document.getElementById('m');const mk=()=>{const g=document.createElement('div');g.className='pg';g.innerHTML='<div class=tx></div>';M.append(g);return g};
 const b=document.createElement('div');b.className='pg';b.innerHTML='<div class=bas></div>';b.firstChild.textContent=D.b;M.append(b);const pages=[{el:b,a:-1}],pa=[];
 let g=mk(),n=0;D.A.forEach((t,i)=>{const s=document.createElement('span');s.className='ay';const x=document.createElement('span');x.textContent=t;const c=document.createElement('span');c.className='nu';c.textContent=i+1;const k=t.lastIndexOf(' '),w=document.createElement('span');w.style.whiteSpace='nowrap';x.textContent=t.slice(0,k+1);w.append(t.slice(k+1),'\u00a0',c);s.append(x,w,' ');g.firstChild.append(s);
  if(n&&g.firstChild.offsetHeight>830){s.remove();g=mk();n=0;g.firstChild.append(s)}n++;for(let f=64;g.firstChild.offsetHeight>830&&f>40;)g.firstChild.style.fontSize=(f-=1)+'px';pa[i]=M.children.length-1;s.id='a'+i});
 const O=4,E=D.E,c=x=>Math.max(0,Math.min(1,x)),e=x=>{x=c(x);return x*x*(3-2*x)};
 const P=[...M.children],S=(D.S||D.T.map((x,i)=>[x[0],i+1])).map(([t,n])=>[t,n-1]),V=[[0,O-.3,1e9]];S.forEach(([t,i])=>{const k=pa[i],l=V.at(-1);if(l[0]!==k){l[2]=O+t-.3;V.push([k,O+t-.3,1e9])}});
 window.setT=t=>{const q=(id,o)=>document.getElementById(id).style.opacity=o;q('c0',e(t/.8)*(1-e((t-(O-.7))/.7)));q('c1',e((t-(O+E-.5))/.8));
  P.forEach((x,k)=>{let o=0;V.forEach(([p,a,z])=>{if(p===k)o=Math.max(o,e((t-a-.15)/.45)*(1-e((t-z)/.35)))});x.style.opacity=o});
  D.A.forEach((_,i)=>{let o=0;S.forEach(([a,n],j)=>{if(n===i){const z=j+1<S.length?O+S[j+1][0]-.1:1e9;o=Math.max(o,e((t-O-a+.1)/.4)*(1-e((t-z)/.4)))}});q('a'+i,.3+.7*o)})};
 const ev=[[0,.8],[O-.7,O+.35],[O+E-.5,O+E+.3]];V.slice(1).forEach(v=>ev.push([v[1],v[1]+.6]));S.forEach(x=>ev.push([O+x[0]-.1,O+x[0]+.3]));
 return {ev,total:O+E+6,pages:P.length,pa,over:P.map(x=>x.firstChild.offsetHeight),fs:P.map(x=>x.firstChild.style.fontSize||''),wide:P.map(x=>x.firstChild.scrollWidth>x.firstChild.clientWidth+2),text:D.A.every((t,i)=>{const q=document.querySelector('#a'+i).cloneNode(true);q.querySelector('.nu').remove();return q.textContent.replace(/\u00a0? *$/,'')===t})}},{D})};

if(process.argv[2]==='test'){const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});const r=await INIT(p);console.log(DIR,r.pages,'pages text',r.text,'max',Math.max(...r.over),'small',r.fs.filter(Boolean),'wide',r.wide.filter(Boolean).length,'min',Math.min(...r.over.slice(1)));if(process.argv[4]){const n=D.T.length;for(const [i,t] of [2,4+D.T[+process.argv[4]-1][0]+1].entries()){await p.evaluate(t=>setT(t),t);await p.screenshot({path:DIR+`t${i}.png`})}}await b.close()}
if(process.argv[2]==='render'){const b=await chromium.launch();const mk=async()=>{const p=await b.newPage({viewport:{width:1920,height:1080}});return [p,await INIT(p)]};const W=await Promise.all([0,1,2].map(mk));const r=W[0][1];if(!r.text)throw 'text';
const N=Math.round(r.total*25),need=new Set([0]);for(const [a,z] of r.ev)for(let f=Math.max(0,Math.floor(a*25));f<=Math.ceil(z*25)+1&&f<N;f++)need.add(f);const F=[...need].sort((a,b)=>a-b);fs.mkdirSync(DIR+'f',{recursive:true});let k=0;
await Promise.all(W.map(async([p])=>{while(k<F.length){const f=F[k++];await p.evaluate(t=>setT(t),f/25);await p.screenshot({path:DIR+`f/${f}.jpg`,type:'jpeg',quality:96})}}));
let o='';F.forEach((f,i)=>{o+=`file 'f/${f}.jpg'\nduration ${(((F[i+1]??N)-f)/25).toFixed(2)}\n`});o+=`file 'f/${F.at(-1)}.jpg'\n`;fs.writeFileSync(DIR+'l.txt',o);fs.writeFileSync(DIR+'total',String(r.total));await b.close();console.log(DIR,'frames',F.length,N)}
