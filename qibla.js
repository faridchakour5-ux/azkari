/* محرّكُ بوصلة القبلة (2.0.194): مصدرٌ واحدٌ لبطاقة صفحة الأذان ولصفحة «اتجاه القبلة».
   كانت البوصلةُ القديمة تخطئ أحيانًا لأربعة أسباب: (1) تقفز بين «أعلى الهاتف» و«ظهرِه» إذا أُميل، (2) لا تنتبه لدوران الشاشة،
   (3) الشمالُ المغناطيسيّ ليس الشمالَ الحقيقيّ، (4) تعرض اتجاهًا خاطئًا بثقةٍ إن شوّش معدنٌ على المستشعر.
   الآن: اتجاهٌ متّصلٌ في كلّ ميل، وتصحيحُ الشمال بنموذج WMM2025 (NOAA/NCEI، ملكٌ عامّ) على الجهاز،
   ومقارنةُ المستشعر المغناطيسيّ بمستشعر الدوران: إن اختلفا قالت البوصلةُ «غيرُ دقيقةٍ الآن» بدل أن تؤكّد اتجاهًا خاطئًا. */
(function(){
'use strict';
const D=Math.PI/180, N=a=>((a%360)+360)%360, DF=(a,b)=>N(a-b+180)-180;
const KB={lat:21.4225,lng:39.8262};
function bearing(lat,lng){
  const f1=lat*D, f2=KB.lat*D, dl=(KB.lng-lng)*D;
  return N(Math.atan2(Math.sin(dl)*Math.cos(f2), Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl))/D);
}
/* ---- الانحرافُ المغناطيسيّ: معاملاتُ WMM2025 (g,h,ġ,ḣ لكلّ n,m حتى 12) ---- */
const COF=[-29351.8,0,12,0,-1410.8,4545.4,9.7,-21.5,-2556.6,0,-11.6,0,2951.1,-3133.6,-5.2,-27.7,1649.3,-815.1,-8,-12.1,1361,0,-1.3,0,-2404.1,-56.6,-4.2,4,1243.8,237.5,0.4,-0.3,453.6,-549.5,-15.6,-4.1,895,0,-1.6,0,799.5,278.6,-2.4,-1.1,55.7,-133.9,-6,4.1,-281.1,212,5.6,1.6,12.1,-375.6,-7,-4.4,-233.2,0,0.6,0,368.9,45.4,1.4,-0.5,187.2,220.2,0,2.2,-138.7,-122.9,0.6,0.4,-142,43,2.2,1.7,20.9,106.1,0.9,1.9,64.4,0,-0.2,0,63.8,-18.4,-0.4,0.3,76.9,16.8,0.9,-1.6,-115.7,48.8,1.2,-0.4,-40.9,-59.8,-0.9,0.9,14.9,10.9,0.3,0.7,-60.7,72.7,0.9,0.9,79.5,0,-0,0,-77,-48.9,-0.1,0.6,-8.8,-14.4,-0.1,0.5,59.3,-1,0.5,-0.8,15.8,23.4,-0.1,0,2.5,-7.4,-0.8,-1,-11.1,-25.1,-0.8,0.6,14.2,-2.3,0.8,-0.2,23.2,0,-0.1,0,10.8,7.1,0.2,-0.2,-17.5,-12.6,0,0.5,2,11.4,0.5,-0.4,-21.7,-9.7,-0.1,0.4,16.9,12.7,0.3,-0.5,15,0.7,0.2,-0.6,-16.8,-5.2,-0,0.3,0.9,3.9,0.2,0.2,4.6,0,-0,0,7.8,-24.8,-0.1,-0.3,3,12.2,0.1,0.3,-0.2,8.3,0.3,-0.3,-2.5,-3.3,-0.3,0.3,-13.1,-5.2,0,0.2,2.4,7.2,0.3,-0.1,8.6,-0.6,-0.1,-0.2,-8.7,0.8,0.1,0.4,-12.9,10,-0.1,0.1,-1.3,0,0.1,0,-6.4,3.3,0,0,0.2,0,0.1,-0,2,2.4,0.1,-0.2,-1,5.3,-0,0.1,-0.6,-9.1,-0.3,-0.1,-0.9,0.4,0,0.1,1.5,-4.2,-0.1,0,0.9,-3.8,-0.1,-0.1,-2.7,0.9,-0,0.2,-3.9,-9.1,-0,-0,2.9,0,0,0,-1.5,0,-0,-0,-2.5,2.9,0,0.1,2.4,-0.6,0,-0,-0.6,0.2,0,0.1,-0.1,0.5,-0.1,-0,-0.6,-0.3,0,-0,-0.1,-1.2,-0,0.1,1.1,-1.7,-0.1,-0,-1,-2.9,-0.1,0,-0.2,-1.8,-0.1,0,2.6,-2.3,-0.1,0,-2,0,0,0,-0.2,-1.3,0,-0,0.3,0.7,-0,0,1.2,1,-0,-0.1,-1.3,-1.4,-0,0.1,0.6,-0,-0,-0,0.6,0.6,0.1,-0,0.5,-0.1,-0,-0,-0.1,0.8,0,0,-0.4,0.1,0,-0,-0.2,-1,-0.1,-0,-1.3,0.1,-0,0,-0.7,0.2,-0.1,-0.1];
function decl(lat,lng,date){
  const d=date||new Date(), yr=d.getUTCFullYear()+(d-Date.UTC(d.getUTCFullYear(),0,1))/31557600000, dt=Math.max(0,Math.min(7,yr-2025));
  lat=Math.max(-89.9,Math.min(89.9,lat));
  const a=6378.137, b2=6356.7523142*6356.7523142, a2=a*a, sl=Math.sin(lat*D), cl=Math.cos(lat*D);
  const Rc=a2/Math.sqrt(a2*cl*cl+b2*sl*sl), px=Rc*cl, pz=Rc*b2/a2*sl, r=Math.hypot(px,pz), sp=pz/r, cp=px/r;   // إلى الإحداثيّات المركزيّة
  /* دوالُّ لوجندر المعياريّة (شميت) بالزاوية من القطب: cosθ=sp, sinθ=cp */
  const P=[[1]], dP=[[0]];
  for(let n=1;n<=12;n++){ P[n]=[]; dP[n]=[];
    for(let m=0;m<=n;m++){
      if(m===n){ const k=n===1?1:Math.sqrt((2*n-1)/(2*n)); P[n][m]=k*cp*P[n-1][m-1]; dP[n][m]=k*(cp*dP[n-1][m-1]+sp*P[n-1][m-1]); }
      else { const k=Math.sqrt(n*n-m*m), q=n-2>=m?Math.sqrt((n-1)*(n-1)-m*m):0, p2=n-2>=m?P[n-2][m]:0, d2=n-2>=m?dP[n-2][m]:0;
        P[n][m]=((2*n-1)*sp*P[n-1][m]-q*p2)/k; dP[n][m]=((2*n-1)*(sp*dP[n-1][m]-cp*P[n-1][m])-q*d2)/k; }
    } }
  let i=0, Xc=0, Y=0, Zc=0;
  for(let n=1;n<=12;n++){ const f=Math.pow(6371.2/r,n+2);
    for(let m=0;m<=n;m++,i+=4){
      const g=COF[i]+dt*COF[i+2], h=COF[i+1]+dt*COF[i+3], c=Math.cos(m*lng*D), s=Math.sin(m*lng*D);
      Xc+=f*(g*c+h*s)*dP[n][m]; Y+=f*m*(g*s-h*c)*P[n][m]/cp; Zc-=f*(n+1)*(g*c+h*s)*P[n][m];
    } }
  const psi=Math.asin(sp)-lat*D, X=Xc*Math.cos(psi)-Zc*Math.sin(psi);
  return Math.atan2(Y,X)/D;
}
/* ---- موضعُ الشمس (معادلاتُ NOAA المختصرة): السمتُ من الشمال والارتفاع ---- */
function sun(lat,lng,date){
  const n=((date||new Date())-Date.UTC(2000,0,1,12))/864e5, L=N(280.46+0.9856474*n), g=N(357.528+0.9856003*n)*D;
  const la=(L+1.915*Math.sin(g)+0.02*Math.sin(2*g))*D, e=(23.439-4e-7*n)*D;
  const ra=Math.atan2(Math.cos(e)*Math.sin(la),Math.cos(la)), dc=Math.asin(Math.sin(e)*Math.sin(la));
  const H=(N(280.46062+360.98564737*n+lng)*D)-ra, f=lat*D;
  return { alt:Math.asin(Math.sin(f)*Math.sin(dc)+Math.cos(f)*Math.cos(dc)*Math.cos(H))/D,
           az:N(Math.atan2(-Math.sin(H), Math.tan(dc)*Math.cos(f)-Math.sin(f)*Math.cos(H))/D) };
}
/* ---- اتجاهُ أعلى الشاشة من زوايا الجهاز ---- */
function heading(al,be,ga,scr){
  const a=al*D, b=be*D, c=ga*D, cA=Math.cos(a), sA=Math.sin(a), cB=Math.cos(b), sB=Math.sin(b), cG=Math.cos(c), sG=Math.sin(c);
  const o=(scr||0)*D, co=Math.cos(o), so=Math.sin(o);
  const E=-sA*cB*co+(cA*cG-sA*sB*sG)*so, M=cA*cB*co+(sA*cG+cA*sB*sG)*so, U=sB*co-cB*sG*so;   // أعلى الشاشة (شرق، شمال، فوق)
  const k=Math.pow(Math.max(0,U),3), rE=-cA*sG-sA*sB*cG, rN=-sA*sG+cA*sB*cG;                               // ظهرُ الهاتف
  return N(Math.atan2(E+k*rE, M+k*rN)/D);
}
function scrAngle(){ try{ const o=screen.orientation; if(o&&typeof o.angle==='number') return o.angle; }catch(e){} return typeof window.orientation==='number'?N(window.orientation):0; }
const needsPerm=()=>typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function';
async function ask(){ if(!needsPerm()) return true; try{ return (await DeviceOrientationEvent.requestPermission())==='granted'; }catch(e){ return false; } }

/* ---- المحرّك: start(g, cb) ← cb({h, q}) في كلّ إطارٍ يتغيّر؛ q: ok | good | bad | none. يُرجع دالّةَ الإيقاف ---- */
function start(g, cb){
  const dc=(()=>{ try{ return decl(g.lat,g.lng); }catch(e){ return 0; } })();
  let tgt=null, cur=null, last=0, raf=0, shown=null, q='ok', q0=null, rel=null, relT=0, smp=[], lastEv=0, ios=false, dead=false, t0=Date.now();
  const paint=()=>{ if(cur==null) return; if(shown!=null && Math.abs(DF(cur,shown))<0.15 && q===q0) return; shown=cur; q0=q; cb({h:cur,q}); };
  const frame=ts=>{ raf=0; if(dead||tgt==null) return;
    const dt=last?Math.min(200,ts-last):16; last=ts;
    if(cur==null) cur=tgt; else { const d=DF(tgt,cur), tau=Math.abs(d)>25?90:Math.abs(d)<2?260:150; cur=N(cur+d*(1-Math.exp(-dt/tau))); }
    paint();
    if(Math.abs(DF(tgt,cur))>0.1) raf=requestAnimationFrame(frame); else last=0;
  };
  const kick=()=>{ if(!raf) raf=requestAnimationFrame(frame); };
  /* المغناطيسُ ومستشعرُ الدوران يدوران معًا؛ فإن تغيّر الفرقُ بينهما كثيرًا فالمغناطيسُ مشوَّش */
  const judge=(ab,now)=>{
    if(rel==null || now-relT>400) return;
    const L=smp[smp.length-1]; if(L && now-L.t<120) return;
    smp.push({t:now,r:rel,o:N(ab-rel)}); while(smp.length && now-smp[0].t>14000) smp.shift();
    if(smp.length<8) return;
    let x=0,y=0; smp.forEach(s=>{ x+=Math.cos(s.o*D); y+=Math.sin(s.o*D); });
    const mean=Math.atan2(y,x)/D, dev=smp.map(s=>Math.abs(DF(s.o,mean))).sort((a,b)=>a-b), p90=dev[Math.floor(dev.length*0.9)];
    const sec=new Set(smp.map(s=>Math.floor(s.r/30))).size;
    if(p90>(q==='bad'?9:15)) q='bad'; else if(sec>=4 && p90<7) q='good'; else if(q==='bad') q='ok';
  };
  const onAbs=ev=>{
    let h=null; const now=Date.now();
    if(typeof ev.webkitCompassHeading==='number'){ ios=true; const ac=ev.webkitCompassAccuracy; h=N(ev.webkitCompassHeading+scrAngle());
      q = (ac==null) ? 'ok' : (ac<0||ac>25) ? 'bad' : ac<=12 ? 'good' : 'ok'; }
    else if(ev.alpha!=null && (ev.absolute===true || ev.type==='deviceorientationabsolute')) h=heading(ev.alpha,ev.beta||0,ev.gamma||0,scrAngle());
    if(h==null || !isFinite(h)) return;
    lastEv=now; if(!ios) judge(h,now);
    tgt=N(h+dc); kick(); if(q!==q0) paint();
  };
  const onRel=ev=>{
    if(typeof ev.webkitCompassHeading==='number' || ev.absolute===true){ onAbs(ev); return; }
    if(ev.alpha==null) return; rel=heading(ev.alpha,ev.beta||0,ev.gamma||0,scrAngle()); relT=Date.now();
  };
  const on=()=>{ window.addEventListener('deviceorientationabsolute',onAbs,true); window.addEventListener('deviceorientation',onRel,true); };
  const off=()=>{ window.removeEventListener('deviceorientationabsolute',onAbs,true); window.removeEventListener('deviceorientation',onRel,true); };
  const re=()=>{ off(); smp=[]; rel=null; if(!dead) on(); };
  const vis=()=>{ if(!document.hidden) re(); };                        // العودةُ إلى التطبيق: بعضُ الهواتف يوقف المستشعر
  document.addEventListener('visibilitychange',vis);
  let told=false;
  const wd=setInterval(()=>{ if(document.hidden) return; const now=Date.now();
    if(!lastEv){ if(now-t0>3500 && !told){ told=true; cb({h:null,q:'none'}); } if(now-t0<20000) re(); }
    else if(now-lastEv>6000){ lastEv=now; re(); } },2000);
  on();
  return ()=>{ dead=true; off(); clearInterval(wd); document.removeEventListener('visibilitychange',vis); if(raf) cancelAnimationFrame(raf); };
}

/* ---- القرص ---- */
let uid=0;
const pt=(r,a)=>[150+r*Math.sin(a*D),150-r*Math.cos(a*D)].map(v=>v.toFixed(1)).join(' ');
/* مع «كريميّ وورديّ» يصير النحاسُ ورديًّا؛ والشمسُ والكعبةُ والرسمةُ كما هي */
function brass(x){ return window.TH&&TH.q&&TH.q() ? x.replace(/#(F6E3AE|C9973F|EBCB80|96691E|C9A04F|DCC590|E9CF93|EFE0BC|F1D58F|7C5617|E3D3AE)\b/g, (m,h)=>({F6E3AE:'#F4DCD6',EFE0BC:'#F1DDD8',E3D3AE:'#EAD3CC'})[h]||TH.c(m)) : x; }
function dial(qb, sn){
  const u='qd'+(++uid), W=T('dirs'); let tk='';
  for(let a=0;a<360;a+=5){ const b=a%30===0; if(a%90===0) continue; tk+='<line x1="150" y1="'+(b?24:27)+'" x2="150" y2="'+(b?37:34)+'" transform="rotate('+a+' 150 150)" stroke="'+(b?'#F1D58F':'rgba(241,213,143,.5)')+'" stroke-width="'+(b?2.4:1.2)+'" stroke-linecap="round"/>'; }
  let star=''; for(let i=0;i<8;i++){ const a=i*45, big=i%2===0, R=big?84:60;
    star+='<path d="M150 150 L'+pt(24,a-22.5)+' L'+pt(R,a)+' Z" fill="'+(big?'#C9A04F':'#DCC590')+'"/><path d="M150 150 L'+pt(24,a+22.5)+' L'+pt(R,a)+' Z" fill="'+(big?'#E9CF93':'#EFE0BC')+'"/>'; }
  const lab=(a,t,c)=>{ const p=pt(117,a).split(' '); return '<g class="qd-l" data-x="'+p[0]+'" data-y="'+p[1]+'"><text x="'+p[0]+'" y="'+p[1]+'" text-anchor="middle" dominant-baseline="central" font-size="19" font-weight="800" fill="'+c+'">'+t+'</text></g>'; };
  return brass('<svg class="qdial" viewBox="0 0 300 300" role="img" aria-label="'+T('aria')+'"><defs>'+
    '<linearGradient id="'+u+'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E3AE"/><stop offset=".45" stop-color="#C9973F"/><stop offset=".7" stop-color="#EBCB80"/><stop offset="1" stop-color="#96691E"/></linearGradient>'+
    '<radialGradient id="'+u+'e" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="var(--c-0F7357,#0F7357)"/><stop offset="1" stop-color="var(--c-063D30,#063D30)"/></radialGradient>'+
    '<radialGradient id="'+u+'f" cx=".42" cy=".34" r=".8"><stop offset="0" stop-color="#FFFDF6"/><stop offset=".7" stop-color="#F6EEDB"/><stop offset="1" stop-color="#E3D3AE"/></radialGradient></defs>'+
    '<circle class="qd-halo" cx="150" cy="150" r="146"/>'+
    '<circle cx="150" cy="150" r="141" fill="url(#'+u+'g)"/><circle cx="150" cy="150" r="134" fill="url(#'+u+'e)"/>'+
    '<g class="qd-rot">'+tk+
      '<circle cx="150" cy="150" r="100" fill="url(#'+u+'f)" stroke="url(#'+u+'g)" stroke-width="4"/><circle cx="150" cy="150" r="91" fill="none" stroke="#C9A04F" stroke-width="1" opacity=".55"/>'+
      '<g opacity=".5">'+star+'</g>'+
      lab(0,W[0],'#FFD98A')+lab(90,W[1],'#FBF6EA')+lab(180,W[2],'#FBF6EA')+lab(270,W[3],'#FBF6EA')+
      '<path d="M150 14 l5.5 9 h-11z" fill="#E2574C"/>'+
      '<g class="qd-sun" style="display:none"><circle cx="150" cy="106" r="6.5" fill="#F2A71B" stroke="#fff" stroke-width="1.4"/>'+[0,45,90,135,180,225,270,315].map(a=>'<line x1="150" y1="96.6" x2="150" y2="93.4" stroke="#E08E00" stroke-width="1.8" stroke-linecap="round" transform="rotate('+a+' 150 106)"/>').join('')+'</g>'+
      '<g class="qd-k" transform="rotate('+qb.toFixed(1)+' 150 150)">'+
        '<path d="M150 84 L159.5 150 L150 163 Z" fill="#8A5F18"/><path d="M150 84 L140.5 150 L150 163 Z" fill="#E6BE63"/>'+
        '<g class="qd-kb"><circle cx="150" cy="73" r="22" fill="#FBF6EA" stroke="url(#'+u+'g)" stroke-width="3"/><g class="qd-kt" transform="rotate('+(-qb).toFixed(1)+' 150 73)"><path d="M138.5 63 h23 v21 h-23z" fill="#171513"/><path d="M138.5 68 h23 v3.8 h-23z" fill="#E0B455"/><path d="M152.8 75 h4.8 v9 h-4.8z" fill="#E0B455"/></g></g></g>'+
    '</g>'+
    '<circle cx="150" cy="150" r="9" fill="url(#'+u+'g)" stroke="#7C5617" stroke-width="1"/><circle cx="150" cy="150" r="3.4" fill="var(--c-063D30,#063D30)"/>'+
    '<path class="qd-top" d="M150 25 L140 1 Q150 6 160 1 Z"/></svg>');
}
/* ---- النصوص ---- */
const TX={
 ar:{dirs:['ش','ق','ج','غ'],aria:'بوصلة القبلة',ok:'أنت متّجهٌ نحو القبلة',r:n=>'أدِر يمينًا ⁦'+n+'°⁩',l:n=>'أدِر يسارًا ⁦'+n+'°⁩',back:'القبلةُ خلفك — استدِر',
   bad:'البوصلةُ غيرُ دقيقةٍ الآن',badS:'حرّك الهاتفَ في الهواء على شكل 8 بضعَ مرّات، وابتعد عن المعادن والمغانط',
   none:'لا تصل قراءةٌ من مستشعر البوصلة في هذا الجهاز',noneS:'اعتمد الزاويةَ المكتوبة، أو اتجاهَ الشمس نهارًا',
   wait:'جارٍ قراءةُ المستشعر…',tap:'اضغط لتشغيل البوصلة',den:'لم يُسمح بالمستشعر',good:'قراءةُ البوصلة مستقرّة',hint:'ضَع الهاتفَ مستويًا وأدِره حتى تصل الكعبةُ إلى العلامة أعلى البوصلة',
   sunR:n=>'القبلةُ عن يمين الشمس بـ ⁦'+n+'°⁩',sunL:n=>'القبلةُ عن يسار الشمس بـ ⁦'+n+'°⁩',sun0:'القبلةُ الآن في جهة الشمس',sunB:'القبلةُ الآن في الجهة المقابلة للشمس'},
 fr:{dirs:['N','E','S','O'],aria:'Boussole de la Qibla',ok:'Vous êtes face à la Qibla',r:n=>'Tournez à droite de '+n+'°',l:n=>'Tournez à gauche de '+n+'°',back:'La Qibla est derrière vous',
   bad:'Boussole imprécise pour l’instant',badS:'Faites quelques « 8 » dans l’air avec le téléphone, loin des métaux et des aimants',
   none:'Aucune mesure du capteur de boussole sur cet appareil',noneS:'Fiez-vous à l’angle indiqué ou, de jour, à la direction du soleil',
   wait:'Lecture du capteur…',tap:'Touchez pour activer la boussole',den:'Capteur non autorisé',good:'Mesure stable',hint:'Tenez le téléphone à plat et tournez jusqu’à amener la Kaaba sous le repère du haut',
   sunR:n=>'La Qibla est à '+n+'° à droite du soleil',sunL:n=>'La Qibla est à '+n+'° à gauche du soleil',sun0:'La Qibla est en ce moment du côté du soleil',sunB:'La Qibla est en ce moment à l’opposé du soleil'},
 en:{dirs:['N','E','S','W'],aria:'Qibla compass',ok:'You are facing the Qibla',r:n=>'Turn right '+n+'°',l:n=>'Turn left '+n+'°',back:'The Qibla is behind you',
   bad:'The compass is not accurate right now',badS:'Move the phone in a figure 8 a few times, away from metal and magnets',
   none:'No reading from this device’s compass sensor',noneS:'Use the angle shown or, by day, the direction of the sun',
   wait:'Reading the sensor…',tap:'Tap to start the compass',den:'Sensor not allowed',good:'Stable reading',hint:'Hold the phone flat and turn until the Kaaba reaches the mark at the top',
   sunR:n=>'The Qibla is '+n+'° to the right of the sun',sunL:n=>'The Qibla is '+n+'° to the left of the sun',sun0:'The Qibla is towards the sun right now',sunB:'The Qibla is opposite the sun right now'}};
const lang=()=>{ const l=document.documentElement.lang; return l==='fr'||l==='en'?l:'ar'; };
function T(k){ return TX[lang()][k]; }
function sunText(g){ const s=sun(g.lat,g.lng); if(s.alt<3 || s.alt>80) return ''; const d=Math.round(DF(bearing(g.lat,g.lng),s.az)), a=Math.abs(d); return a<6?T('sun0'):a>174?T('sunB'):d>0?T('sunR')(a):T('sunL')(a); }

/* ---- بوصلةٌ حيّةٌ داخل عنصر: يُرسم القرصُ والحالةُ، وتعمل ما دام ظاهرًا ---- */
function live(box, g, opt){
  opt=opt||{}; const qb=bearing(g.lat,g.lng);
  box.innerHTML='<div class="qd-wrap">'+dial(qb)+'<svg class="qd-8" viewBox="0 0 120 60" aria-hidden="true"><path d="M60 30 C75 5 110 5 110 30 C110 55 75 55 60 30 C45 5 10 5 10 30 C10 55 45 55 60 30Z"/><g><rect x="-6" y="-10" width="12" height="20" rx="2.6"/><animateMotion dur="2.6s" repeatCount="indefinite" path="M60 30 C75 5 110 5 110 30 C110 55 75 55 60 30 C45 5 10 5 10 30 C10 55 45 55 60 30Z"/></g></svg></div>'+
    '<div class="qd-st" data-noi18n aria-live="polite"><b></b><small></small></div>';
  const rot=box.querySelector('.qd-rot'), labs=[...box.querySelectorAll('.qd-l')], kt=box.querySelector('.qd-kt'), sn=box.querySelector('.qd-sun'), b=box.querySelector('.qd-st b'), sm=box.querySelector('.qd-st small');
  const say=(x,y,c)=>{ if(b.textContent!==x) b.textContent=x; if(sm.textContent!==(y||'')) sm.textContent=y||''; if(box.dataset.q!==c) box.dataset.q=c; };
  const sunPos=()=>{ const s=sun(g.lat,g.lng); sn.style.display=s.alt>3?'':'none'; sn.setAttribute('transform','rotate('+s.az.toFixed(1)+' 150 150)'); };
  sunPos();
  let stopE=null, ok=false, sT=0, vT=0;
  const show=e=>{
    if(e.h==null){ if(allowed) say(T('none'),T('noneS'),'none'); else say(T('tap'),'','tap'); return; }
    allowed=true;
    rot.setAttribute('transform','rotate('+(-e.h).toFixed(1)+' 150 150)');
    labs.forEach(l=>l.setAttribute('transform','rotate('+e.h.toFixed(1)+' '+l.dataset.x+' '+l.dataset.y+')'));
    kt.setAttribute('transform','rotate('+(e.h-qb).toFixed(1)+' 150 73)');
    const d=DF(qb,e.h), a=Math.abs(d);
    if(e.q==='bad'){ ok=false; say(T('bad'),T('badS'),'bad'); return; }
    const was=ok; ok=was?a<7:a<4;
    if(ok){ if(!was && !(opt.mute&&opt.mute()) && Date.now()-vT>6000){ vT=Date.now(); try{ (typeof vibrate==='function'?vibrate:x=>navigator.vibrate&&navigator.vibrate(x))([18,60,28]); }catch(x){} } say(T('ok'),e.q==='good'?T('good'):'','ok'); }
    else say(a>160?T('back'):(d>0?T('r'):T('l'))(Math.round(a)), opt.hint===false?'':T('hint'),'turn');
  };
  /* محرّكاتُ كروم الحديثة صارت تملك requestPermission كالآيفون، وتمنحه بلا سؤال: نستمع فورًا ونطلب الإذنَ بصمت، ولا نطلب لمسةً إلا إن لم تصل قراءة */
  let allowed=!needsPerm(), gen=0;
  const halt=()=>{ gen++; if(stopE){ stopE(); stopE=null; clearInterval(sT); ok=false; } };
  const run=()=>{ if(stopE) return; const me=++gen; say(T('wait'),'','wait'); sunPos(); sT=setInterval(sunPos,60000); stopE=start(g,show);
    if(!allowed) ask().then(v=>{ if(v && me===gen){ allowed=true; } else if(!v && !allowed && me===gen) say(T('tap'),'','tap'); }); };
  const tap=async()=>{ if(allowed) return true; allowed=await ask(); halt(); if(allowed) run(); else say(T('den'),T('noneS'),'none'); return false; };
  return { run, halt, tap, show };
}
window.QB={bearing,decl,sun,heading,start,dial,live,sunText,needsPerm};
})();
