/* أدوات المسلم — تُحمَّل عند الطلب من index.html (القبلة، التقويم الهجري، متابعة الصلوات، الصيام، مراجعة الحفظ، مؤقّت النوم).
   كلّها محلّيّة: لا خادمَ ولا حسابَ ولا تتبّع؛ ما تحفظه يبقى في الجهاز وينتقل مع النسخة الاحتياطيّة.
   الأرقامُ لاتينيّة دائمًا (AR=String). */
(function(){
'use strict';
if(window.SalTools) return;
const T = window.SalTools = {};
/* تأكيدُ الحذف بالنافذة المشتركة (بطراز العرض المتتالي)، وإن غابت فالنافذةُ الأصليّة */
T.ask=(m,ok)=>window.uiConfirm ? window.uiConfirm(m, ok||'احذف', true) : Promise.resolve(confirm(m));
const $ = s => document.querySelector(s);
const AR = n => String(n);
const lk = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');   // مفتاحُ يومٍ محلّيّ (لا UTC)
const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const vib = ms => { try{ vibrate(ms); }catch(e){} };
const toast = (m,ms) => { try{ showToast(m,ms||2600); }catch(e){} };
const sget = (k,d) => { try{ return store.get(k,d); }catch(e){ return d; } };
const sset = (k,v) => { try{ store.set(k,v); }catch(e){} };
const addDays = (d,n) => { const x=new Date(d.getFullYear(), d.getMonth(), d.getDate()+n, 12, 0, 0); return x; };
const DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const GMON = ['يناير','فبراير','مارس','أبريل','ماي','يونيو','يوليوز','غشت','شتنبر','أكتوبر','نونبر','دجنبر'];   // أسماءُ الأشهر المتداولة في المغرب
const HMON = ['محرّم','صفر','ربيع الأوّل','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوّال','ذو القعدة','ذو الحجّة'];
const gLabel = (d,withDay) => (withDay?DAYS[d.getDay()]+' ':'')+AR(d.getDate())+' '+GMON[d.getMonth()]+' '+AR(d.getFullYear());

/* ============ التقويم الهجريّ ============
   المصدر: حسابُ أمّ القرى في المتصفّح (Intl) من وزارة الأوقاف، فقد يختلف
   الحسابُ يومًا — ولذلك زرُّ التعديل ‎±1‎ ‎(وهو محفوظٌ على الجهاز)‎. */
let HF=null;
try{ HF=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}); }catch(e){ HF=null; }
T.hijriOk = () => { try{ if(!HF) return false; const p=HF.formatToParts(new Date(2026,9,10,12)); return p.some(x=>x.type==='year' && +x.value>1400); }catch(e){ return false; } };
const hAdj = () => { const v=sget('az_hj_adj',0); return (v===-1||v===1)?v:0; };
function hijri(d){
  const x = addDays(d, hAdj());
  const o = {}; HF.formatToParts(x).forEach(p=>{ if(p.type==='day'||p.type==='month'||p.type==='year') o[p.type]=parseInt(p.value,10); });
  return { y:o.year, m:o.month, d:o.day };
}
T.hijri = hijri;
T.hLabel = h => AR(h.d)+' '+HMON[h.m-1]+' '+AR(h.y)+' هـ';
const hLabel = h => AR(h.d)+' '+HMON[h.m-1]+' '+AR(h.y)+' هـ';
/* الأحداثُ بحسب (الشهر/اليوم) — كلُّ حكمٍ فيها مرويٌّ بنصٍّ ثابت، وما اختُلف فيه نُصَّ عليه */
function hEvents(h, g){
  const ev=[]; const wd=g.getDay();
  if(h.m===1 && h.d===1) ev.push({k:'new', t:'رأس السنة الهجريّة', n:'بدايةُ السنة الهجريّة ذكرى الهجرة؛ ولا عبادةَ مخصوصةً بهذا اليوم.'});
  if(h.m===1 && h.d===9) ev.push({k:'fast', t:'تاسوعاء', n:'يُستحبّ صيامُه مع عاشوراء (مسلم 1134: «لئن بقيتُ إلى قابلٍ لأصومنّ التاسع»).'});
  if(h.m===1 && h.d===10) ev.push({k:'fast', t:'يوم عاشوراء', n:'صيامُه يكفّر السنةَ الماضية (مسلم 1162). ويُستحبّ أن يُصام معه التاسعُ أو الحادي عشر.'});
  if(h.m===9 && h.d===1) ev.push({k:'ram', t:'أوّل رمضان (بالحساب)', n:'قد يُعلَن أوّلُ الشهر بالرؤية فيختلف يومًا عن الحساب؛ استعمل زرَّ ‎±1‎ لمطابقته.'});
  if(h.m===9 && h.d>=21) ev.push({k:'ram', t:'العشر الأواخر من رمضان', n:'«تحرَّوا ليلةَ القدر في الوتر من العشر الأواخر» (البخاري 2017).'});
  if(h.m===10 && h.d===1) ev.push({k:'eid', t:'عيد الفطر', n:'يومُ عيدٍ يحرم صيامُه (البخاري 1990).'});
  if(h.m===10 && h.d===2) ev.push({k:'fast', t:'يبدأ صيامُ ستٍّ من شوّال', n:'«من صام رمضانَ ثم أتبعه ستًّا من شوّال كان كصيام الدهر» (مسلم 1164) — في أيّ أيّام الشهر.'});
  if(h.m===12 && h.d>=1 && h.d<=9) ev.push({k:'hij', t:'العشر الأوائل من ذي الحجّة', n:'«ما من أيامٍ العملُ الصالحُ فيها أحبُّ إلى الله من هذه الأيام» (البخاري 969).'});
  if(h.m===12 && h.d===9) ev.push({k:'fast', t:'يوم عرفة', n:'صيامُه لغير الحاجّ يكفّر سنتين: الماضيةَ والباقية (مسلم 1162).'});
  if(h.m===12 && h.d===10) ev.push({k:'eid', t:'عيد الأضحى', n:'يومُ عيدٍ يحرم صيامُه (البخاري 1990).'});
  if(h.m===12 && h.d>=11 && h.d<=13) ev.push({k:'eid', t:'أيّام التشريق', n:'«أيّامُ أكلٍ وشربٍ وذكرٍ لله» (مسلم 1141) — لا تُصام.'});
  if(h.d>=13 && h.d<=15 && h.m!==9 && !(h.m===12 && h.d===13)) ev.push({k:'white', t:'من الأيّام البيض', n:'يُستحبّ صيامُ ثلاثةٍ من كلّ شهر: الثالثَ عشرَ والرابعَ عشرَ والخامسَ عشر (الترمذي، وصحّحه الألبانيّ).'});
  if(wd===1 || wd===4) ev.push({k:'mt', t:wd===1?'الاثنين':'الخميس', n:'يُستحبّ صيامُ الاثنين والخميس (الترمذي والنسائي).', minor:true});
  if(wd===5) ev.push({k:'fri', t:'يوم الجمعة', n:'يومٌ فاضل: سورةُ الكهف، والإكثارُ من الصلاة على النبيّ ﷺ، وساعةُ الإجابة.', minor:true});
  return ev;
}
T.hEvents = hEvents;
function hMonthOf(g){   // أيّامُ الشهر الهجريّ الذي يقع فيه التاريخُ g
  const h0=hijri(g); let first=g, c=0;
  while(c<31){ const p=addDays(first,-1); if(hijri(p).m!==h0.m) break; first=p; c++; }
  const days=[]; let cur=first;
  for(let i=0;i<31;i++){ const h=hijri(cur); if(h.m!==h0.m) break; days.push({g:cur,h}); cur=addDays(cur,1); }
  return { y:h0.y, m:h0.m, days };
}

/* ============ هيكل الشاشة الكاملة ============ */
const css=document.createElement('style');
css.textContent=`
.tl-ov{position:fixed; inset:0; z-index:125; background:var(--bg); display:none; flex-direction:column;}
.tl-ov.show{display:flex;}
.tl-top{position:relative; overflow:hidden; display:flex; align-items:center; gap:12px; padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 18px; color:#fff; background:linear-gradient(160deg,var(--c-0E6B52,#0E6B52) 0%,var(--c-0A5441,#0A5441) 48%,var(--c-063D30,#063D30) 100%);}
/* ترويسةُ الأدوات بالشريط الأخضر والزليج والخطّ الذهبيّ كبقيّة الصفحات (أمرُ فريد، 6 ديسمبر 2026) */
.tl-top::before{content:''; position:absolute; inset-inline-end:-20px; top:-70px; width:220px; height:220px; background:var(--zl,url(icons/drawer-zellige.webp)) no-repeat center/contain; opacity:.85; pointer-events:none;}
html[lang="ar"] .tl-top::before{transform:scaleX(-1);}
.tl-top::after{content:''; position:absolute; inset-inline:0; bottom:0; height:2px; background:linear-gradient(90deg,transparent,var(--c-D9B15C,#D9B15C) 30%,var(--c-D9B15C,#D9B15C) 70%,transparent);}
.tl-top .tl-back{position:relative; border:0; background:rgba(255,255,255,.16); color:#fff;}
.tl-top .tl-title{position:relative; color:#fff; font-size:20px;}
.tl-back{border:1px solid var(--line); background:var(--card); color:var(--text); width:40px; height:40px; border-radius:50%; font:inherit; font-size:20px; display:flex; align-items:center; justify-content:center; flex:0 0 auto;}
.tl-title{font-size:18px; font-weight:800; color:var(--text); flex:1;}
.tl-ov::after{content:''; position:absolute; top:96px; left:0; right:0; height:min(118vw,620px); z-index:5; pointer-events:none; mix-blend-mode:multiply; background-color:var(--c-B8892E,#B8892E); opacity:.12; -webkit-mask:url(icons/adhan-zellige-mask.webp) center top/100% auto no-repeat; mask:url(icons/adhan-zellige-mask.webp) center top/100% auto no-repeat;}
html[data-bg="sepia"] .tl-ov::after{background-color:var(--c-A8792A,#A8792A);}
html[data-bg="dark"] .tl-ov::after{background-color:var(--c-D9B15C,#D9B15C); opacity:.09; mix-blend-mode:screen;}
.tl-body{flex:1; overflow-y:auto; -webkit-overflow-scrolling:touch; padding:12px max(10px, env(safe-area-inset-left), env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom,0px));}
.tl-card{background:var(--card); border-radius:18px; padding:15px 14px; margin:0 0 12px; border:1px solid var(--line); box-shadow:var(--shadow-1);}
.tl-card h3{margin:0 0 8px; font-size:15.5px; font-weight:800; color:var(--accent);}
.tl-note{font-size:13.5px; line-height:1.9; color:var(--text-2); margin:8px 2px 0;}
.tl-grid{display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;}
.tl-tile{background:var(--card); border:1px solid var(--line); border-radius:18px; padding:14px 10px 12px; font:inherit; color:var(--text); display:flex; flex-direction:column; align-items:center; gap:7px; text-align:center; box-shadow:var(--shadow-1); position:relative;}
.tl-tile:active{transform:scale(.97);}
.tl-tile .ic{width:46px; height:46px; border-radius:50%; background:var(--accent-soft,rgba(var(--n-2F9E44,47,158,68),.14)); color:var(--accent); display:flex; align-items:center; justify-content:center;}
.tl-tile .ic svg{width:24px; height:24px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round;}
.tl-tile b{font-size:14.5px; font-weight:800;}
.tl-tile small{font-size:12.5px; color:var(--text-2); line-height:1.5; font-weight:600;}
.tl-badge{position:absolute; top:8px; inset-inline-end:10px; background:var(--c-repeat); color:#fff; font-size:12.5px; font-weight:800; min-width:20px; height:20px; border-radius:10px; display:flex; align-items:center; justify-content:center; padding:0 5px;}
.tl-date{background:var(--card); border:1px solid var(--line); border-radius:18px; padding:14px; margin-bottom:12px; text-align:center;}
.tl-date .hj{font-size:20px; font-weight:800; color:var(--c-repeat);}
.tl-date .gr{font-size:13.5px; color:var(--text-2); margin-top:3px;}
.tl-date .ev{font-size:13px; margin-top:8px; color:var(--accent); font-weight:700; line-height:1.8;}
.tl-fri{background:var(--fill-2); border:1px solid var(--line); border-radius:18px; padding:13px 14px; margin-bottom:12px; font-size:13.5px; line-height:2;}
.tl-fri b{color:var(--accent);}
.tl-btn{display:block; width:100%; border:0; border-radius:15px; background:var(--accent); color:var(--on-accent,#fff); font:inherit; font-weight:800; font-size:15px; padding:13px; margin-top:10px;}
.tl-btn.alt{background:var(--fill-2); color:var(--accent); border:1px solid var(--line);}
.tl-chips{display:flex; flex-wrap:wrap; gap:7px; margin:6px 0;}
.tl-chips button{border:1px solid var(--line); background:var(--card); color:var(--text); font:inherit; font-size:13.5px; padding:7px 13px; border-radius:20px;}
.tl-chips button.on{background:var(--accent); color:var(--on-accent,#fff); border-color:var(--accent);}
.tl-row{display:flex; align-items:center; justify-content:space-between; gap:10px; padding:11px 2px; border-top:1px solid var(--sep); font-size:14.5px;}
.tl-row:first-child{border-top:0;}
.tl-row .v{color:var(--text-2); font-size:13.5px; text-align:end;}
.tl-sw{position:relative; width:50px; height:30px; border-radius:15px; background:var(--fill); border:0; flex:0 0 auto; padding:0;}
.tl-sw::after{content:''; position:absolute; top:3px; inset-inline-start:3px; width:24px; height:24px; border-radius:50%; background:#fff; box-shadow:0 1px 3px rgba(0,0,0,.3); transition:inset-inline-start .2s;}
.tl-sw.on{background:var(--accent);} .tl-sw.on::after{inset-inline-start:23px;}
.tl-in{width:100%; border:1px solid var(--line); background:var(--bg); color:var(--text); font:inherit; font-size:16px; padding:10px 12px; border-radius:12px; direction:ltr; text-align:start;}
.tl-lbl{font-size:13px; font-weight:700; color:var(--text-2); margin:11px 2px 5px;}
/* القبلة */
.ql-card{padding:18px 12px 16px; position:relative; z-index:6;} .ql-live .qd-wrap{width:min(82vw,330px);} .ql-live .qd-st b{font-size:21px;}
.ql-sun{display:flex; gap:12px; align-items:flex-start;} .ql-sun b{display:block; font-size:15px; font-weight:800; color:var(--rd-ink,var(--text)); line-height:1.6;} .ql-sun small{display:block; font-size:13.5px; line-height:1.85; color:var(--text-2);}
.ql-si{flex:none; width:42px; height:42px; border-radius:50%; background:rgba(var(--n-F2A71B,242,167,27),.16); color:var(--c-C97F0A,#C97F0A); display:flex; align-items:center; justify-content:center;} .ql-si svg{width:23px; height:23px; fill:none; stroke:currentColor; stroke-width:1.9; stroke-linecap:round;}
.ql-tips{margin:4px 0 0; padding-inline-start:20px; font-size:13.5px; line-height:2; color:var(--text-2);} .ql-tips li::marker{color:var(--c-C9973F,#C9973F);}
.tl-empty{text-align:center; padding:22px 18px 18px;} .tl-empty svg{width:132px; height:104px; display:block; margin:0 auto 10px;} .tl-empty b{display:block; font-size:17px; font-weight:800; color:var(--rd-ink,var(--text)); margin-bottom:4px;} .tl-empty p{margin:0; font-size:14px; line-height:1.95; color:var(--text-2);}
/* التقويم */
.cal-nav{display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;}
.cal-nav button{border:1px solid var(--line); background:var(--card); color:var(--text); width:40px; height:40px; border-radius:50%; font:inherit; font-size:18px;}
.cal-nav .t{text-align:center; font-weight:800; font-size:16px;}
.cal-nav .t small{display:block; font-size:13px; color:var(--text-2); font-weight:600;}
.cal-grid{display:grid; grid-template-columns:repeat(7,1fr); gap:4px;}
.cal-h{font-size:12.5px; text-align:center; color:var(--text-2); padding:4px 0; font-weight:700;}
.cal-h.fri{color:var(--accent);}
.cal-c{border:1px solid var(--line); border-radius:11px; background:var(--card); min-height:50px; padding:3px 0 2px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:0; font:inherit; color:var(--text); position:relative;}
.cal-c b{font-size:15px; font-weight:800; line-height:1.3;}
.cal-c small{font-size:12px; color:var(--text-2); line-height:1.2;}
.cal-c.e{border:0; background:transparent;}
.cal-c.fri{background:var(--fill-2);}
.cal-c.today{outline:2px solid var(--accent); outline-offset:-1px;}
.cal-c.sel{background:var(--accent); color:var(--on-accent,#fff);} .cal-c.sel small{color:#fff;}
.cal-c .dot{position:absolute; top:4px; inset-inline-end:5px; width:6px; height:6px; border-radius:50%; background:var(--c-repeat);}
.cal-c.eid .dot{background:var(--accent);} .cal-c.white{box-shadow:inset 0 -3px 0 var(--c-repeat);}
.ev-i{padding:9px 2px; border-top:1px solid var(--sep); font-size:13.5px; line-height:1.9;}
.ev-i:first-child{border-top:0;} .ev-i b{display:block; color:var(--accent); font-size:14.5px;}
/* متابعة الصلوات */
.pt-day{display:grid; grid-template-columns:repeat(5,1fr); gap:6px;}
.pt-p{border:1.5px solid var(--line); border-radius:15px; background:var(--card); color:var(--text-2); font:inherit; padding:11px 2px 9px; display:flex; flex-direction:column; align-items:center; gap:5px; font-size:13px; font-weight:700;}
.pt-p i{width:26px; height:26px; border-radius:50%; border:2px solid var(--line); display:flex; align-items:center; justify-content:center; font-style:normal; color:#fff;}
.pt-p small{font-size:12px; color:var(--text-3); font-weight:600;}
.pt-p.on{border-color:var(--accent); color:var(--accent); background:var(--fill-2);} .pt-p.on i{background:var(--accent); border-color:var(--accent);}
.pt-week{display:flex; justify-content:space-between; gap:5px; margin-top:6px;}
.pt-wd{flex:1; text-align:center; font-size:12.5px; color:var(--text-2);}
.pt-wd i{display:flex; width:34px; height:34px; border-radius:50%; margin:4px auto 0; align-items:center; justify-content:center; font-style:normal; font-weight:800; font-size:13px; background:var(--fill-2); color:var(--text-2);}
.pt-wd.full i{background:var(--accent); color:var(--on-accent,#fff);}
.pt-wd.today i{outline:2px solid var(--c-repeat); outline-offset:1px;}
/* يومي: متابعةٌ يوميّة على الجهاز وحدَه */
.dy-ring{display:flex; align-items:center; gap:14px; background:var(--card); border:1px solid var(--line); border-radius:20px; padding:14px 16px; margin:0 0 12px;}
.dy-ring svg{width:64px; height:64px; flex:0 0 auto; transform:rotate(-90deg);}
.dy-ring b{display:block; font-size:19px; color:var(--accent);} .dy-ring small{color:var(--text-2); font-size:13.5px; line-height:1.7;}
.dy-rows{display:grid; gap:7px;}
.dy-r{display:flex; align-items:center; gap:11px; border:1.5px solid var(--line); border-radius:15px; background:var(--card); color:var(--text); font:inherit; font-size:14px; font-weight:700; padding:11px 12px; text-align:start; min-height:48px;}
.dy-r i{width:26px; height:26px; flex:0 0 auto; border-radius:50%; border:2px solid var(--line); display:flex; align-items:center; justify-content:center; font-style:normal; color:#fff;}
.dy-r small{display:block; font-size:12.5px; color:var(--text-3); font-weight:600;}
.dy-r.on{border-color:var(--accent); color:var(--accent); background:var(--fill-2);} .dy-r.on i{background:var(--accent); border-color:var(--accent);}
.hq-cue{margin:0 0 10px;} .hq-cue .lbl,.hq-q .lbl{font-size:13px; color:var(--text-3); font-weight:700; margin:0 0 4px; display:block;}
.tl-ov .hz-aya.show{max-height:none; box-shadow:none; background:var(--card);}
.hq-q{position:relative;}
.hq-q .hz-aya.hid .wird-text{filter:blur(10px); -webkit-user-select:none; user-select:none; pointer-events:none;}
.hq-show{position:absolute; inset:28px 0 0 0; margin:auto; width:max-content; height:48px; padding:0 22px; border-radius:24px; border:0; background:var(--accent); color:var(--on-accent,#fff); font:inherit; font-weight:800; font-size:15px; box-shadow:var(--shadow-1);}
.hq-acts{display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:12px;}
.hq-seg{display:flex; gap:3px; background:var(--fill-2); border-radius:12px; padding:3px;}
.hq-seg button{border:0; background:transparent; font:inherit; font-size:13.5px; font-weight:700; color:var(--text-2); padding:8px 14px; border-radius:10px; min-height:40px;}
.hq-seg button.on{background:var(--card); color:var(--accent); box-shadow:0 1px 3px rgba(0,0,0,.12);}
.tl-row select,.tl-row input[type=number]{font:inherit; font-size:14px; border:1px solid var(--line); background:var(--card); color:var(--text); border-radius:12px; padding:8px 10px; min-height:44px; max-width:60%;}
.tl-row input[type=number]{width:90px; text-align:center;}
.hq-bar{height:6px; border-radius:3px; background:var(--fill-2); overflow:hidden; margin:0 0 12px;} .hq-bar i{display:block; height:100%; background:var(--accent); border-radius:3px;}
.hq-res{text-align:center; padding:6px 0 4px;} .hq-res b{display:block; font-size:30px; color:var(--accent);}
.hq-miss{display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin:10px 0 0;} .hq-miss span{background:var(--fill-2); border-radius:12px; padding:4px 10px; font-size:13px;}
.dy-r .go{margin-inline-start:auto; font-size:13px; color:var(--accent); font-weight:700;}
.us-hero{background:linear-gradient(135deg,var(--accent),var(--c-0A4A39,#0a4a39)); color:#fff; border-radius:22px; padding:20px 18px 18px; margin:0 0 12px; box-shadow:var(--shadow-1); position:relative; overflow:hidden;}
.us-hero:after{content:''; position:absolute; inset-inline-end:-40px; top:-40px; width:140px; height:140px; border-radius:50%; background:rgba(255,255,255,.08);}
.us-hero small{display:block; opacity:.85; font-size:12.5px; font-weight:600;}
.us-hero .big{display:flex; align-items:baseline; gap:6px; margin:4px 0 2px;} html:not([lang="ar"]) .us-hero .big{direction:ltr;}
.us-hero .big .n{font-size:44px; line-height:1.1; font-weight:800; letter-spacing:-.5px;} .us-hero .big u{text-decoration:none; font-size:15px; font-weight:700; opacity:.9;}
.rl-day{font-size:13.5px; font-weight:800; color:var(--text-2); margin:14px 4px 6px;}
.rl-i{display:flex; gap:10px; align-items:center; background:var(--card); border:1px solid var(--line); border-radius:16px; padding:10px 12px; margin-bottom:7px; box-shadow:var(--shadow-1);}
.rl-i .tm{font-size:13px; font-weight:800; color:var(--c-repeat); min-width:46px; text-align:center;}
.rl-i .tx{flex:1; font-size:14px; font-weight:700; color:var(--text); line-height:1.7;} .rl-i .tx small{display:block; font-size:13px; font-weight:500; color:var(--text-2);}
.us-kpis{display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin:0 0 12px;}
.us-kpis div{background:var(--card); border:1px solid var(--line); border-radius:16px; padding:12px 6px 10px; text-align:center; font-size:13px; color:var(--text-2); box-shadow:var(--shadow-1);}
.us-kpis b{display:block; line-height:1.35; white-space:nowrap;} .us-kpis .n{font-size:21px; font-weight:800; color:var(--c-repeat);} .us-kpis u{text-decoration:none; font-size:13px; font-weight:700; color:var(--text-2); margin-inline:2px 4px;}
.us-bars{display:flex; align-items:flex-end; justify-content:space-between; gap:6px; height:132px; margin-top:8px;}
.us-bar{flex:1; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; height:100%; font-size:12px; color:var(--text-2);}
.us-bar i{display:block; width:100%; max-width:30px; border-radius:9px 9px 5px 5px; background:var(--fill-2); min-height:4px;} .us-bar.today i{background:var(--accent);}
.us-bar b{font-size:12px; color:var(--text-3); font-weight:700; margin-bottom:3px;} .us-bar span{margin-top:5px;}
.us-split{display:flex; height:10px; border-radius:6px; overflow:hidden; background:var(--fill-2); margin:10px 0 8px;} .us-split i{display:block; background:var(--accent);}
.us-leg{display:flex; justify-content:space-between; font-size:13.5px; color:var(--text-2);} .us-leg b{color:var(--text);}
.pt-stat{display:flex; gap:8px; margin-bottom:12px;}
.pt-stat div{flex:1; background:var(--card); border:1px solid var(--line); border-radius:16px; padding:10px 6px; text-align:center; font-size:13px; color:var(--text-2);}
.pt-stat b{display:block; font-size:22px; color:var(--c-repeat); line-height:1.4;}
/* الصيام والفجر */
.fs-i{display:flex; align-items:center; gap:10px; padding:10px 2px; border-top:1px solid var(--sep);}
.fs-i:first-child{border-top:0;}
.fs-i .d{min-width:54px; text-align:center; background:var(--fill-2); border-radius:12px; padding:6px 4px; font-size:12.5px; color:var(--text-2); line-height:1.5;}
.fs-i .d b{display:block; font-size:19px; color:var(--c-repeat);}
.fs-i .x{flex:1; font-size:14px; line-height:1.7;} .fs-i .x small{display:block; font-size:13px; color:var(--text-2);}
.im-t{width:100%; border-collapse:collapse; font-size:13px;}
.im-t th,.im-t td{padding:6px 3px; text-align:center; border-top:1px solid var(--sep);} .im-t th{color:var(--text-2); font-weight:700; border-top:0;}
.im-t tr.td td{background:var(--fill-2); font-weight:800; color:var(--accent);}
/* مؤقّت النوم */
.sl-big{font-size:34px; font-weight:800; color:var(--c-repeat); text-align:center; direction:ltr; padding:6px 0;}
/* مراجعة الحفظ */
.rv-i{border:1px solid var(--line); border-radius:15px; padding:11px 12px; margin:8px 0; background:var(--card);}
.rv-i .h{display:flex; justify-content:space-between; align-items:center; gap:8px; font-weight:800; font-size:15px;}
.rv-i .h small{color:var(--text-2); font-weight:600; font-size:13px;}
.rv-acts{display:flex; gap:6px; margin-top:9px; flex-wrap:wrap;}
.rv-acts button{flex:1; min-width:70px; border:1px solid var(--line); background:var(--fill-2); color:var(--text); font:inherit; font-size:13px; font-weight:700; padding:8px 4px; border-radius:12px;}
.rv-acts .ez{background:var(--accent); color:var(--on-accent,#fff); border-color:var(--accent);} .rv-acts .hd{color:var(--c-repeat);}
.rv-pick{width:100%; border:1px solid var(--line); background:var(--bg); color:var(--text); font:inherit; font-size:15px; padding:10px 12px; border-radius:12px; display:flex; justify-content:space-between;}
.rv-rng{display:flex; gap:8px; margin-top:8px;} .rv-rng label{flex:1; font-size:13.5px; color:var(--text-2);}
.rv-rng input{width:100%; border:1px solid var(--line); background:var(--bg); color:var(--text); font:inherit; font-size:16px; padding:9px 10px; border-radius:12px; direction:ltr; text-align:center;}
/* ===== طرازُ المسبحة والاختبار لكلّ أدوات المسلم (طلبُ فريد، 18 ديسمبر 2026): بطاقاتٌ بزوايا 20، وعناوينُ بشرطةٍ ذهبيّة، وأرقامٌ ذهبيّة، وترويسةٌ خضراء ===== */
.tl-card{border-radius:20px; padding:16px 15px;}
.tl-card h3{display:flex; align-items:center; gap:8px; color:var(--rd-ink,var(--accent)); font-size:15.5px;}
.tl-card h3::before{content:''; flex:0 0 auto; width:16px; height:3px; border-radius:2px; background:var(--c-D9B15C,#D9B15C);}
.tl-tile{border-radius:20px; transition:transform .15s ease;}
.tl-tile .ic{background:var(--accent-bg); color:var(--rd-bar,var(--accent));}
.tl-tile b{color:var(--rd-ink,var(--text));}
.tl-badge{background:linear-gradient(160deg,var(--c-C9A14E,#C9A14E),var(--c-A8741A,#A8741A));}
.tl-date{position:relative; overflow:hidden; border:0; border-radius:20px; padding:16px 14px; color:#fff; background:linear-gradient(160deg,var(--c-0E6B52,#0E6B52),var(--c-0A5441,#0A5441) 48%,var(--c-063D30,#063D30)); box-shadow:var(--shadow-1), inset 0 -2px 0 var(--c-D9B15C,#D9B15C);}
.tl-date .hj{color:var(--c-E8C77A,#E8C77A);} .tl-date .gr{color:rgba(255,255,255,.85);} .tl-date .ev{color:#fff;}
.tl-btn{border-radius:16px; background:linear-gradient(160deg,var(--c-0E6B52,#0E6B52),var(--c-0A5441,#0A5441) 48%,var(--c-063D30,#063D30)); box-shadow:inset 0 -2px 0 var(--c-D9B15C,#D9B15C); transition:transform .15s ease;}
.tl-btn:active,.tl-chips button:active{transform:scale(.98);}
.tl-btn.alt{background:var(--card); color:var(--rd-bar,var(--accent)); box-shadow:var(--shadow-1);}
.tl-chips button.on,.cal-c.sel{background:linear-gradient(160deg,var(--c-0E6B52,#0E6B52),var(--c-0A5441,#0A5441) 48%,var(--c-063D30,#063D30)); border-color:transparent; color:#fff; box-shadow:inset 0 -2px 0 var(--c-D9B15C,#D9B15C);}
.rl-day{display:flex; align-items:center; gap:8px; color:var(--rd-ink,var(--text-2)); font-size:13.5px;}
.rl-day::before{content:''; width:16px; height:3px; border-radius:2px; background:var(--c-D9B15C,#D9B15C);}
.rl-i,.pt-stat div,.dy-ring,.tl-fri{border-radius:18px;}
.rl-i .tm,.pt-stat b,.fs-i .d b,.tl-date .hj{color:var(--rd-gold,var(--c-repeat));}
.tl-date .hj{color:var(--c-E8C77A,#E8C77A);}
/* «وقتي»: ترويسةٌ خضراءُ فيها أرقامٌ ذهبيّة */
.us-hero{background:var(--card); color:var(--rd-ink); border:1px solid var(--line); border-radius:20px; box-shadow:var(--shadow-1), inset 0 2px 0 var(--c-D9B15C,#D9B15C); padding:18px 16px 16px;}
.us-hero:after{display:none;}
.us-hero > *{position:relative; z-index:1;}
.us-hero .big .n{color:var(--rd-gold);}
.us-hero .us-kpis{grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; margin:14px 0 0;}
.us-hero .us-kpis div{background:var(--rd-box); border:0; box-shadow:none; border-radius:14px; color:var(--text-2); font-size:12.5px; padding:9px 3px 8px; line-height:1.4;}
.us-hero .us-kpis b{white-space:normal;} .us-hero .us-kpis .n{color:var(--rd-gold); font-size:18px;} .us-hero .us-kpis u{color:var(--text-2); font-size:12px; margin-inline:1px 2px;}
.us-kpis .n,.us-kpis > div > b.n{color:var(--rd-gold,var(--c-repeat));}
.us-kpis div{border-radius:16px;}
.us-bar.today i{background:linear-gradient(180deg,var(--c-0E6B52,#0E6B52),var(--c-063D30,#063D30)); box-shadow:inset 0 -2px 0 var(--c-D9B15C,#D9B15C);}
.us-bar.today span{color:var(--rd-ink,var(--text)); font-weight:800;}
.us-split i{background:linear-gradient(90deg,var(--c-0E6B52,#0E6B52),var(--c-0A5441,#0A5441));}
@media (max-width:360px){ .us-hero .us-kpis .n{font-size:16px;} .us-hero .us-kpis div{font-size:11.5px;} }
@media (prefers-reduced-motion: reduce){ .tl-tile,.tl-btn{transition:none;} }
`;
document.head.appendChild(css);

const IC = {
  qibla:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/></svg>',
  cal:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  pray:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/></svg>',
  fast:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  rev:'<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 1-15.5 6.2M3 12A9 9 0 0 1 18.5 5.8"/><path d="M18.5 2v4h-4M5.5 22v-4h4"/></svg>',
  clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg>',
  hq:'<svg viewBox="0 0 24 24"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>',
  day:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="17" rx="2.5"/><path d="M8 2.5v3M16 2.5v3M8.5 13l2.3 2.3 4.7-4.8"/></svg>',
  bell:'<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6z"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/></svg>'
};

let ov=null, page='hub', cleanup=null, fromDr=false, stk=[];
/* أداةٌ فُتحت من القائمة: الرجوعُ منها يُغلقها ويُعيد القائمة (أمرُ فريد، 6 ديسمبر 2026) */
/* الرجوعُ خطوةً خطوةً في ما فُتح فعلًا: أداةٌ فُتحت من صفحةٍ تعود إليها لا إلى «أدوات المسلم» (23 ديسمبر 2026) */
function backStep(){ if(stk.length){ const s=stk.pop(); T.go(s.p,true); $('#tl-body').scrollTop=s.y; return; }
  const d=fromDr; T.close(); if(d && window.__drOpen) window.__drOpen(); }
function ensureOv(){
  if(ov) return ov;
  ov=document.createElement('div'); ov.className='tl-ov'; ov.id='tl-ov';
  ov.innerHTML='<div class="tl-top"><button class="tl-back" id="tl-back" aria-label="رجوع">→</button><div class="tl-title" id="tl-title">أدوات المسلم</div></div><div class="tl-body" id="tl-body"></div>';
  document.body.appendChild(ov);
  ov.querySelector('#tl-back').addEventListener('click', ()=>{ vib(6); backStep(); });
  return ov;
}
T.open = function(p){ fromDr=!!window.__drNav; stk=[]; ensureOv(); ov.classList.add('show'); T.go(p||'hub',true); };
T.snap = () => ({p:page, y:$('#tl-body').scrollTop, k:stk.slice(), d:fromDr});
T.restore = function(s){ ensureOv(); ov.classList.add('show'); T.go(s.p,true); stk=s.k.slice(); fromDr=s.d; $('#tl-body').scrollTop=s.y; };
/* مغادرةُ الأداة إلى صفحةٍ في التطبيق: يُحفَظ مكانُها فيعود إليها الرجوع */
const leave = tab => { const o=navHere(); T.close(); if(tab){ window.__navFrom=o; document.querySelector('.tab[data-s="'+tab+'"]').click(); } else navPush(o); };
T.close = function(){ if(cleanup){ try{ cleanup(); }catch(e){} cleanup=null; } if(ov) ov.classList.remove('show'); };
const PAGES = {};
T.go = function(p, keep){
  if(!keep && p!==page) stk.push({p:page, y:$('#tl-body').scrollTop});
  if(cleanup){ try{ cleanup(); }catch(e){} cleanup=null; }
  page=p; const body=$('#tl-body'); body.scrollTop=0;
  const P=PAGES[p]||PAGES.hub; $('#tl-title').textContent=P.title;
  body.innerHTML=''; cleanup=P.render(body)||null;
};
T.isOpen = () => !!(ov && ov.classList.contains('show'));
/* زرُّ الرجوع في أندرويد/المتصفّح */
T.back = function(){ if(!T.isOpen()) return false; if(window.__mzpClose){ window.__mzpClose(); return true; } backStep(); return true; };

/* ============ الصفحة الرئيسيّة للأدوات ============ */
function fridayHtml(){
  return '<div class="tl-fri"><b>اليوم الجمعة</b><br>'+
   '• <b>سورة الكهف</b>: ورد في قراءتها يومَ الجمعة حديثٌ صحّحه جمعٌ من أهل العلم («أضاء له من النور ما بين الجمعتين»)، وفي رفعه ووقفِه خلافٌ بين المحدّثين.<br>'+
   '• <b>الصلاة على النبيّ ﷺ</b>: «أكثِروا الصلاةَ عليَّ يومَ الجمعة» (أبو داود 1047) — <u>بلا عدد</u>.<br>'+
   '• <b>ساعة الإجابة</b>: ثبت أنّ في الجمعة ساعةً لا يوافقها عبدٌ مسلمٌ قائمٌ يصلّي يسأل الله شيئًا إلّا أعطاه (البخاري 935، مسلم 852). وفي تحديدها خلافٌ: أرجحُ ما قيل ما بين جلوس الإمام إلى انقضاء الصلاة، وآخرُ ساعةٍ بعد العصر.<br>'+
   '• الاغتسالُ والتبكيرُ إلى الصلاة (البخاري 881).'+
   '<button class="tl-btn alt" id="fri-kahf">اقرأ سورة الكهف</button></div>';
}
PAGES.hub = { title:'أدوات المسلم', render(body){
  const now=new Date(); let hd=''; 
  if(T.hijriOk()){
    const h=hijri(now); const evs=hEvents(h,now).filter(e=>!e.minor);
    hd='<div class="tl-date"><div class="hj">'+hLabel(h)+'</div><div class="gr">'+gLabel(now,true)+'</div>'+
       (evs.length?'<div class="ev">'+evs.map(e=>esc(e.t)).join(' · ')+'</div>':'')+'</div>';
  } else hd='<div class="tl-date"><div class="gr">'+gLabel(now,true)+'</div></div>';
  const due=T.reviewDue().length;
  const tiles=[
    ['day','يومي','day','صلواتك وأذكارك وقراءتك اليوم'],
    ['qibla','القبلة','qibla','بوصلةٌ نحو الكعبة'],
    ['rlog','سجلّ القراءة','rev','كم قرأتَ ومتى'],
    ['cal','التقويم الهجريّ','cal','الأيّام والمناسبات'],
    ['pt','صلواتي','pray','تابِع صلواتك اليوم'],
    ['fast','الصيام','fast','التطوّع ووقت الفجر'],
    ['hq','اختبر حفظك','hq','أخفِ الآية ثم أظهِرها'],
    ['rev','مراجعة الحفظ','rev',due?('عندك '+AR(due)+' للمراجعة'):'تذكيرٌ متباعد'],
    ['use','وقتي','clock','يوميًّا وأسبوعيًّا وشهريًّا'],
    ['rem','تذكيراتي','bell','الجمعة والمراجعة']
  ];
  body.innerHTML=(now.getDay()===5?fridayHtml():'')+hd+'<div class="tl-grid">'+tiles.map(t=>
    '<button class="tl-tile" data-p="'+t[0]+'"><span class="ic">'+IC[t[2]]+'</span><b>'+t[1]+'</b><small>'+t[3]+'</small>'+(t[0]==='rev'&&due?'<span class="tl-badge">'+AR(due)+'</span>':'')+'</button>').join('')+'</div>';
  body.querySelectorAll('.tl-tile').forEach(b=>b.addEventListener('click',()=>{ vib(6); T.go(b.dataset.p); }));
  const fk=body.querySelector('#fri-kahf'); if(fk) fk.addEventListener('click',()=>{ window.__navFrom=navHere(); T.close(); try{ T.readKahf(); }catch(e){} });
}};
/* قراءة سورة الكهف في المصحف: السورةُ رقمُ 18 → الفهرسُ 17 */
T.readKahf = function(){
  try{
    document.querySelector('.tab[data-s="s-wird"]').click();
    setTimeout(()=>{ const sel=document.querySelector('#sura-select'); if(sel){ sel.value='17'; sel.dispatchEvent(new Event('change')); } },250);
  }catch(e){}
};

/* ============ القبلة ============ */
/* الحسابُ والقرصُ والمستشعرُ في qibla.js (المصدرُ الواحد لهذه الصفحة ولبطاقة صفحة الأذان) */
const KAABA={lat:21.4225, lng:39.8262};
const qiblaBearing=(lat,lng)=>QB.bearing(lat,lng);
T.qiblaBearing = qiblaBearing;
function dirName(a){ return ['الشمال','الشمال الشرقيّ','الشرق','الجنوب الشرقيّ','الجنوب','الجنوب الغربيّ','الغرب','الشمال الغربيّ'][Math.round(a/45)%8]; }
/* ترويسةٌ خضراءُ بأرقامٍ ذهبيّة بطراز المسبحة والاختبار (طلبُ فريد، 18 ديسمبر 2026): العنوان، سطرٌ تحته، ومربّعاتٌ [القيمة، التسمية] */
function heroHtml(t, d, kp){
  const dup=T.isOpen() && PAGES[page] && PAGES[page].title===t;   // الاسمُ مكتوبٌ في الشريط الأخضر فوقها فلا يُكرَّر
  return '<div class="qz-hero ls-hero tl-hero">'+(dup?'':'<div class="qz-hero-t">'+esc(t)+'</div>')+(d?'<div class="qz-hero-d">'+esc(d)+'</div>':'')+
    '<div class="qz-kpis'+(kp.length===3?' qz-kpis3':'')+'">'+kp.map(k=>'<div><b>'+esc(String(k[0]))+'</b><span>'+esc(k[1])+'</span></div>').join('')+'</div></div>';
}
T.heroHtml=heroHtml;
/* انتقالٌ من الأدوات إلى صفحات التطبيق (يومي، سجلّ القراءة) */
T.goAzkar=function(id){ try{ leave('s-azkar'); setTimeout(()=>{ try{ showAzkarPage(id); }catch(e){} },80); }catch(e){} };
T.goQuran=function(){ try{ leave('s-wird'); const m=settings.mushafMark; if(m&&m.ai!=null) setTimeout(()=>{ try{ jumpToMark(m.ai); }catch(e){} },400); }catch(e){} };
const WDN=['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
PAGES.qibla = { title:'اتجاه القبلة', render(body){
  const g=sget('az_geo',null);
  if(!g){
    body.innerHTML='<div class="tl-card"><h3>نحتاج موقعك</h3><div class="tl-note">يُحسب اتجاهُ القبلة على جهازك من إحداثيّات موقعك إلى الكعبة؛ لا يُرسَل الموقعُ إلى أيّ خادم.</div><button class="tl-btn" id="q-loc">حدِّد موقعي</button></div>';
    body.querySelector('#q-loc').addEventListener('click',()=>{
      if(!navigator.geolocation){ toast('الموقع غير مدعوم على هذا الجهاز',3500); return; }
      navigator.geolocation.getCurrentPosition(p=>{ sset('az_geo',{lat:p.coords.latitude,lng:p.coords.longitude,t:Date.now()}); try{ renderPrayers(); }catch(e){} T.go('qibla'); },
        ()=>toast('تعذّر تحديد الموقع — تأكّد من السماح به',3800), {enableHighAccuracy:false, timeout:12000});
    });
    return;
  }
  const qb=qiblaBearing(g.lat,g.lng), km=Math.round(geoKm(g,KAABA));
  body.innerHTML=heroHtml('اتجاه القبلة','من موقعك نحو الكعبة المشرّفة — يُحسب على هاتفك وحدَه',[[AR(Math.round(qb))+'°','من الشمال'],[dirName(qb),'الاتجاه'],[AR(km.toLocaleString('en-US')),'كم إلى مكّة']])+
    '<div class="tl-card ql-card"><div class="ql-live"></div></div>'+
    '<div class="tl-card ql-sun" style="display:none"><span class="ql-si"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg></span><div><b data-noi18n></b><small>علامةُ الشمس الصغيرةُ في البوصلة يجب أن تقابل الشمسَ في السماء؛ فإن خالفتها فالمستشعرُ يحتاج إلى معايرة. لا تنظر إلى الشمس مباشرةً: يكفي اتجاهُ الظلّ، فهو عكسُها.</small></div></div>'+
    '<div class="tl-card"><h3>لتكون القراءةُ دقيقة</h3><ul class="ql-tips"><li>ضَع الهاتفَ مستويًا كأنّه على طاولة.</li><li>ابتعد عن المعادن والمغانط والسيّارة، وانزع الغطاءَ إن كان فيه مغناطيس.</li><li>إن قالت البوصلةُ «غيرُ دقيقة» فحرّك الهاتفَ على شكل 8 بضعَ مرّات.</li></ul></div>';
  const L=QB.live(body.querySelector('.ql-live'), g), sb=body.querySelector('.ql-sun');
  const sunP=()=>{ const t=QB.sunText(g); sb.style.display=t?'':'none'; sb.querySelector('b').textContent=t; };
  sunP(); const it=setInterval(sunP,60000);
  body.querySelector('.ql-live').addEventListener('click',()=>L.tap());
  L.run();
  return ()=>{ clearInterval(it); L.halt(); };
}};

/* ============ مؤقّت النوم للاستماع ============ */
let slT=null, slEnd=0, slMode=null, slVolBase=1;
const slAudio=()=>$('#reciter-audio');
function slLabel(){ const b=$('#reciter-sleep-label'); if(!b) return;
  if(!slMode){ b.textContent='مؤقّت النوم'; return; }
  if(slMode==='sura'){ b.textContent='نهاية السورة'; return; }
  const s=Math.max(0,Math.round((slEnd-Date.now())/1000)); b.textContent=AR(Math.floor(s/60))+':'+String(s%60).padStart(2,'0');
  const bb=$('#reciter-sleep'); if(bb) bb.classList.add('on');
}
function slStop(restore){
  clearInterval(slT); slT=null; slMode=null; window.__sleepAtEnd=false;
  const bb=$('#reciter-sleep'); if(bb) bb.classList.remove('on');
  if(restore){ try{ slAudio().volume=slVolBase; }catch(e){} }
  slLabel();
}
function slFire(){
  clearInterval(slT); slT=null; slMode=null; window.__sleepAtEnd=false;
  try{ setWantPlay(false); }catch(e){}
  try{ const a=slAudio(); if(a){ a.pause(); a.volume=slVolBase; } }catch(e){}
  try{ if(typeof __hz!=='undefined' && __hz) hzStop(); }catch(e){}
  const bb=$('#reciter-sleep'); if(bb) bb.classList.remove('on');
  slLabel(); toast('أُوقف الاستماع — تقبّل الله منك 🌙',4200);
}
function slStart(min){
  slStop(true); slVolBase = (()=>{ try{ return slAudio().volume||1; }catch(e){ return 1; } })();
  if(min==='sura'){ slMode='sura'; window.__sleepAtEnd=true; slLabel(); const bb=$('#reciter-sleep'); if(bb) bb.classList.add('on'); toast('سيتوقّف الاستماعُ عند نهاية هذه السورة',3200); return; }
  slMode='time'; slEnd=Date.now()+min*60000;
  slT=setInterval(()=>{
    const left=slEnd-Date.now();
    if(left<=0){ slFire(); return; }
    if(left<20000){ try{ slAudio().volume=Math.max(0.02, slVolBase*left/20000); }catch(e){} }   // تخفيضٌ تدريجيّ في آخر 20 ثانية (لا يعمل على آيفون: يُوقَف دفعةً)
    slLabel();
  },1000);
  slLabel(); toast('سيتوقّف الاستماعُ بعد '+AR(min)+' دقيقة',3000);
}
T.sleepOff=()=>{ if(slMode) slStop(true); };   // إيقافُ الاستماع يُلغي المؤقّت
T.sleepEnded = function(){ if(window.__sleepAtEnd){ slFire(); return true; } return false; };
T.sleep = function(){
  let sh=$('#sl-ov');
  if(!sh){
    sh=document.createElement('div'); sh.className='sura-overlay'; sh.id='sl-ov';
    sh.innerHTML='<div class="sura-sheet"><div class="sura-sheet-head"><span>مؤقّت النوم</span><button class="sura-x" id="sl-x" aria-label="إغلاق" style="border:0;background:transparent;color:inherit;font-size:20px">✕</button></div><div style="padding:14px 16px 18px" id="sl-body"></div></div>';
    document.body.appendChild(sh);
    sh.addEventListener('click',e=>{ if(e.target===sh || e.target.id==='sl-x') sh.classList.remove('show'); });
  }
  const paint=()=>{
    const b=sh.querySelector('#sl-body');
    b.innerHTML=(slMode==='time'?'<div class="sl-big" id="sl-big"></div>':'')+
      '<div class="tl-note" style="margin:0 0 8px">يُخفِّض الصوتَ تدريجيًّا ثم يُوقف الاستماعَ ويُنهي خدمتَه، فلا يبقى الهاتف مشغولًا طوال الليل.</div>'+
      '<div class="tl-chips">'+[[15,'15 دقيقة'],[30,'30 دقيقة'],[45,'45 دقيقة'],[60,'ساعة'],[90,'ساعة ونصف'],['sura','عند نهاية السورة']].map(x=>'<button data-m="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+
      (slMode?'<button class="tl-btn alt" id="sl-off">إلغاء المؤقّت</button>':'');
    b.querySelectorAll('[data-m]').forEach(x=>x.addEventListener('click',()=>{ vib(6); const v=x.dataset.m; slStart(v==='sura'?'sura':parseInt(v,10)); sh.classList.remove('show'); }));
    const off=b.querySelector('#sl-off'); if(off) off.addEventListener('click',()=>{ slStop(true); sh.classList.remove('show'); toast('أُلغي المؤقّت',2000); });
    const bg=b.querySelector('#sl-big'); if(bg){ const s=Math.max(0,Math.round((slEnd-Date.now())/1000)); bg.textContent=AR(Math.floor(s/60))+':'+String(s%60).padStart(2,'0'); }
  };
  paint(); sh.classList.add('show');
};

/* ============ صفحة التقويم ============ */
PAGES.cal = { title:'التقويم الهجريّ', render(body){
  if(!T.hijriOk()){ body.innerHTML='<div class="tl-card"><div class="tl-note">هذا الجهاز لا يوفّر حسابَ التقويم الهجريّ في متصفّحه.</div></div>'; return; }
  let anchor=new Date(); let sel=lk(new Date());
  const draw=()=>{
    const M=hMonthOf(anchor); const today=lk(new Date());
    const first=M.days[0].g, startCol=(first.getDay()+6)%7;   // الأسبوعُ يبدأ بالاثنين كما في تقويم المغرب
    const names=['الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت','الأحد'];
    let cells=''; for(let i=0;i<startCol;i++) cells+='<div class="cal-c e"></div>';
    M.days.forEach(x=>{
      const evs=hEvents(x.h,x.g).filter(e=>!e.minor); const key=lk(x.g);
      const cls=['cal-c']; if(x.g.getDay()===5) cls.push('fri'); if(key===today) cls.push('today'); if(key===sel) cls.push('sel');
      if(evs.some(e=>e.k==='eid')) cls.push('eid'); if(evs.some(e=>e.k==='white')) cls.push('white');
      cells+='<button class="'+cls.join(' ')+'" data-k="'+key+'"><b>'+AR(x.h.d)+'</b><small>'+AR(x.g.getDate())+'/'+AR(x.g.getMonth()+1)+'</small>'+(evs.some(e=>e.k!=='white')?'<span class="dot"></span>':'')+'</button>';
    });
    const last=M.days[M.days.length-1].g;
    const NW=new Date(); NW.setHours(12,0,0,0); const hN=hijriParts(NW); let rm=null, wh=null;
    for(let i=0;i<400&&(rm==null||wh==null);i++){ const h=hijriParts(addDays(NW,i)); if(rm==null&&i>0&&h.month===9&&h.day===1) rm=i; if(wh==null&&h.month!==9&&!(h.month===12&&h.day===13)&&h.day>=13&&h.day<=15) wh=i; }
    body.innerHTML=heroHtml('التقويم الهجريّ','بتقويم أمّ القرى، مع المناسبات وأيّام الصيام',[[AR(hN.day),HMON[hN.month-1]||'اليوم'],[hN.month===9?'رمضان':AR(rm),hN.month===9?'نحن في':'يومًا إلى رمضان'],[wh===0?'اليوم':wh===1?'غدًا':AR(wh),wh>1?'يومًا للأيّام البيض':'الأيّامُ البيض']])+
      '<div class="tl-card"><div class="cal-nav"><button id="cal-n" aria-label="الشهر التالي">›</button><div class="t">'+HMON[M.m-1]+' '+AR(M.y)+' هـ<small>'+GMON[first.getMonth()]+(first.getMonth()!==last.getMonth()?' – '+GMON[last.getMonth()]:'')+' '+AR(last.getFullYear())+'</small></div><button id="cal-p" aria-label="الشهر السابق">‹</button></div>'+
      '<div class="cal-grid">'+names.map((n,i)=>'<div class="cal-h'+(i===4?' fri':'')+'">'+n+'</div>').join('')+cells+'</div></div>'+
      '<div class="tl-card" id="cal-det"></div>'+
      '<div class="tl-card"><h3>تعديل اليوم الهجريّ</h3><div class="tl-note" style="margin-top:0">الحسابُ هنا بتقويم أمّ القرى. فإن اختلف يومُك عنه فعدِّله:</div>'+
      '<div class="tl-chips" id="cal-adj">'+[[-1,'يوم أقلّ'],[0,'كما بالحساب'],[1,'يوم أكثر']].map(x=>'<button data-a="'+x[0]+'"'+(hAdj()===x[0]?' class="on"':'')+'>'+x[1]+'</button>').join('')+'</div></div>';
    body.querySelector('#cal-n').onclick=()=>{ vib(5); anchor=addDays(last,1); draw(); };
    body.querySelector('#cal-p').onclick=()=>{ vib(5); anchor=addDays(first,-1); draw(); };
    body.querySelectorAll('.cal-c[data-k]').forEach(c=>c.onclick=()=>{ vib(4); sel=c.dataset.k; draw(); });
    body.querySelectorAll('#cal-adj button').forEach(b=>b.onclick=()=>{ sset('az_hj_adj',parseInt(b.dataset.a,10)); vib(6); draw(); });
    const sd=M.days.find(x=>lk(x.g)===sel);
    const det=body.querySelector('#cal-det');
    if(sd){ const evs=hEvents(sd.h,sd.g);
      det.innerHTML='<h3>'+hLabel(sd.h)+'</h3><div class="tl-note" style="margin:0 0 6px">'+gLabel(sd.g,true)+'</div>'+
        (evs.length?evs.map(e=>'<div class="ev-i"><b>'+esc(e.t)+'</b>'+esc(e.n)+'</div>').join(''):'<div class="tl-note">لا مناسبةَ خاصّةً في هذا اليوم.</div>'); }
    else det.style.display='none';
  };
  draw();
}};

/* ============ متابعة الصلوات ============ */
const PK=[['fajr','الفجر'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
const ptData = () => sget('az_ptrack',{});
function ptCount(rec){ return rec? PK.filter(p=>rec[p[0]]).length : 0; }
function ptStreak(D){
  let n=0, d=new Date();
  if(ptCount(D[lk(d)])<5) d=addDays(d,-1);   // اليومُ الجاري لم يُكمَل بعد: لا يقطع السلسلة
  while(ptCount(D[lk(d)])===5){ n++; d=addDays(d,-1); }
  return n;
}
PAGES.pt = { title:'صلواتي', render(body){
  const draw=()=>{
    const D=ptData(), now=new Date(), key=lk(now), rec=D[key]||{};
    const g=sget('az_geo',null); let pt=null; try{ if(g) pt=computePrayers(g.lat,g.lng); }catch(e){}
    let wk=''; for(let i=6;i>=0;i--){ const d=addDays(now,-i), c=ptCount(D[lk(d)]); wk+='<div class="pt-wd'+(c===5?' full':'')+(i===0?' today':'')+'">'+['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'][d.getDay()]+'<i>'+AR(c)+'</i></div>'; }
    const mon=now.getMonth(); let mTot=0; Object.keys(D).forEach(k=>{ const dd=new Date(k+'T12:00:00'); if(dd.getMonth()===mon && dd.getFullYear()===now.getFullYear()) mTot+=ptCount(D[k]); });
    const st=ptStreak(D), dom=now.getDate(), pct=Math.round(mTot*100/(5*dom));
    /* لكلّ صلاةٍ: كم يومًا أُدّيت هذا الشهر */
    const per=PK.map(p=>{ let n=0; for(let i=0;i<dom;i++){ const r=D[lk(addDays(now,-i))]; if(r&&r[p[0]]) n++; } return [p[1],n]; });
    let heat=''; for(let i=29;i>=0;i--){ const d=addDays(now,-i), c=ptCount(D[lk(d)]); heat+='<i class="h'+c+(i===0?' t':'')+'" title="'+gLabel(d,true)+'"></i>'; }
    body.innerHTML=heroHtml('صلواتي','سجلٌّ بينك وبين نفسك، محفوظٌ على هاتفك وحدَه',[[AR(ptCount(rec))+'/5','اليوم'],[AR(st),'أيّامٌ كاملة متتالية'],[AR(mTot),'صلاةً هذا الشهر'],[AR(Math.min(100,pct))+'%','من صلوات الشهر']])+
      '<div class="tl-card"><h3>صلوات اليوم — '+gLabel(now,true)+'</h3><div class="pt-day">'+PK.map(p=>'<button class="pt-p'+(rec[p[0]]?' on':'')+'" data-k="'+p[0]+'"><i>'+(rec[p[0]]?'✓':'')+'</i>'+p[1]+(pt&&pt[p[0]]?'<small>'+fmtTime(pt[p[0]])+'</small>':'')+'</button>').join('')+'</div>'+
      '<div class="tl-note">اضغط على الصلاة التي أدّيتَها. هذا سجلٌّ بينك وبين نفسك: محفوظٌ على هاتفك فقط، ولا يُرسَل ولا يُقارَن بأحد.</div></div>'+
      '<div class="tl-card"><h3>آخر 7 أيّام</h3><div class="pt-week">'+wk+'</div><div class="tl-note">الدائرةُ الخضراء: خمسُ صلواتٍ كاملة. وإن فاتك يومٌ فلا تيأس، بل عُد فالسلسلةُ تبدأ من جديد بإذن الله.</div></div>'+
      '<div class="tl-card"><h3>كلُّ صلاةٍ هذا الشهر</h3><div class="pt-bars">'+per.map(x=>'<div><span>'+x[0]+'</span><i><b style="width:'+Math.round(x[1]*100/dom)+'%"></b></i><em>'+AR(x[1])+'/'+AR(dom)+'</em></div>').join('')+'</div></div>'+
      '<div class="tl-card"><h3>آخر 30 يومًا</h3><div class="pt-heat">'+heat+'</div><div class="pt-lg"><span>أقلّ</span><i class="h1"></i><i class="h3"></i><i class="h5"></i><span>خمسٌ كاملة</span></div></div>';
    body.querySelectorAll('.pt-p').forEach(b=>b.onclick=()=>{
      const D2=ptData(), k=lk(new Date()), r=Object.assign({},D2[k]||{}); r[b.dataset.k]=r[b.dataset.k]?0:1;
      if(!PK.some(p=>r[p[0]])) delete D2[k]; else D2[k]=r;
      // لا نُبقي في المخزن أكثرَ من 400 يوم
      const ks=Object.keys(D2).sort(); while(ks.length>400) delete D2[ks.shift()];
      sset('az_ptrack',D2); vib(r[b.dataset.k]?12:5); draw();
    });
  };
  draw();
}};

/* ============ يومي: متابعةٌ يوميّة بلا إزعاج (المراجعة الشاملة، 13 ديسمبر 2026) ============
   الصلواتُ الخمس (az_ptrack، نفسُ «صلواتي») وأذكارُ الصباح والمساء (az_daily، تُكتَب حين تُتَمّ في التطبيق)
   وقراءةُ القرآن (az_qread، تُكتَب حين تقرأ في المصحف). يُعلَّم باليد أيضًا لمن صلّى أو ذكر أو قرأ خارج التطبيق.
   كلُّه على الهاتف وحدَه، لا يُرسَل ولا يُقارَن. والسلسلةُ اختياريّة (az_day_opt.streak، ظاهرةٌ افتراضيًّا) ولا إشعارَ فيها. */
const DY_EXTRA=[['m','أذكار الصباح'],['e','أذكار المساء'],['q','قراءة القرآن']];
function dyRec(d){
  const k=lk(d), P=ptData()[k]||{}, A=sget('az_daily',{})[k]||{}, Q=sget('az_qread',{})[k];
  const r={}; PK.forEach(p=>{ if(P[p[0]]) r[p[0]]=1; }); if(A.m) r.m=1; if(A.e) r.e=1; if(Q) r.q=1;
  return r;
}
const dyCount = r => Object.keys(r).length;   // من 8
function dyStreak(){
  let n=0, d=new Date();
  if(dyCount(dyRec(d))<8) d=addDays(d,-1);   // اليومُ الجاري لم يكتمل بعد: لا يقطع السلسلة
  for(let i=0;i<400 && dyCount(dyRec(d))===8;i++){ n++; d=addDays(d,-1); }
  return n;
}
PAGES.day = { title:'يومي', render(body){
  const draw=()=>{
    const now=new Date(), r=dyRec(now), c=dyCount(r), opt=sget('az_day_opt',{streak:true});
    const g=sget('az_geo',null); let pt=null; try{ if(g) pt=computePrayers(g.lat,g.lng); }catch(e){}
    let wkN=0; for(let i=0;i<7;i++) wkN+=dyCount(dyRec(addDays(now,-i)));
    const miss=[]; PK.forEach(p=>{ if(!r[p[0]]) miss.push(['p',p[1]]); }); DY_EXTRA.forEach(x=>{ if(!r[x[0]]) miss.push([x[0],x[1]]); });
    let wk=''; for(let i=6;i>=0;i--){ const d=addDays(now,-i), n=dyCount(dyRec(d)); wk+='<div class="pt-wd'+(n===8?' full':'')+(i===0?' today':'')+'">'+['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'][d.getDay()]+'<i>'+AR(n)+'</i></div>'; }
    const st=opt.streak?dyStreak():0;
    body.innerHTML=
      heroHtml('يومي','الصلواتُ الخمس وأذكارُ الصباح والمساء والقراءة',[[AR(c)+'/8','اليوم'],[opt.streak?AR(st):'—','أيّامٌ كاملة متتالية'],[AR(Math.round(wkN*100/56))+'%','آخر 7 أيّام']])+
      (miss.length?'<div class="tl-card"><h3>'+(c?'ما بقي لك اليوم':'ابدأ يومك')+'</h3><div class="dy-miss">'+miss.map(x=>x[0]==='p'?'<span>'+x[1]+'</span>':'<button data-go="'+x[0]+'">'+x[1]+'</button>').join('')+'</div><div class="tl-note">المسْ «أذكار الصباح» أو «المساء» أو «قراءة القرآن» لتفتحها مباشرة.</div></div>'
        :'<div class="tl-card dy-full"><h3>أتممتَ يومك</h3><div class="tl-note" style="margin:0">الصلواتُ الخمس والأذكارُ والقراءة. تقبّل الله منك.</div></div>')+
      '<div class="tl-card"><h3>الصلوات</h3><div class="pt-day">'+PK.map(p=>'<button class="pt-p'+(r[p[0]]?' on':'')+'" data-k="'+p[0]+'" aria-pressed="'+(r[p[0]]?'true':'false')+'"><i>'+(r[p[0]]?'✓':'')+'</i>'+p[1]+(pt&&pt[p[0]]?'<small>'+fmtTime(pt[p[0]])+'</small>':'')+'</button>').join('')+'</div></div>'+
      '<div class="tl-card"><h3>الأذكار والقرآن</h3><div class="dy-rows">'+DY_EXTRA.map(x=>'<button class="dy-r'+(r[x[0]]?' on':'')+'" data-x="'+x[0]+'" aria-pressed="'+(r[x[0]]?'true':'false')+'"><i>'+(r[x[0]]?'✓':'')+'</i><span>'+x[1]+'<small>'+(x[0]==='q'?'يُعلَّم وحدَه حين تقرأ في المصحف':'يُعلَّم وحدَه حين تُتمّها في التطبيق')+'</small></span></button>').join('')+'</div>'+
        '<div class="tl-note">وإن صلّيتَ أو ذكرتَ أو قرأتَ من غير التطبيق فاضغط لتعليمه بنفسك.</div></div>'+
      '<div class="tl-card"><h3>آخر 7 أيّام</h3><div class="pt-week">'+wk+'</div></div>'+
      '<div class="tl-card"><div class="tl-row"><span>إظهار سلسلة الأيّام<div class="tl-note" style="margin:2px 0 0">عددُ الأيّام المتتالية التي أتممتَ فيها الثمانية. لا إشعارَ ولا إلحاح.</div></span><button class="tl-sw'+(opt.streak?' on':'')+'" id="dy-st" aria-label="إظهار سلسلة الأيّام" aria-pressed="'+(opt.streak?'true':'false')+'"></button></div>'+
        '<div class="tl-note">هذا سجلٌّ بينك وبين نفسك: محفوظٌ على هاتفك فقط، لا يُرسَل ولا يُقارَن بأحد. والعبادةُ لله، والسجلُّ عونٌ على المداومة لا غير.</div></div>';
    body.querySelectorAll('.pt-p').forEach(b=>b.onclick=()=>{
      const D=ptData(), k=lk(new Date()), rr=Object.assign({},D[k]||{}); rr[b.dataset.k]=rr[b.dataset.k]?0:1;
      if(!PK.some(p=>rr[p[0]])) delete D[k]; else D[k]=rr;
      const ks=Object.keys(D).sort(); while(ks.length>400) delete D[ks.shift()];
      sset('az_ptrack',D); vib(rr[b.dataset.k]?12:5); draw();
    });
    body.querySelectorAll('.dy-r').forEach(b=>b.onclick=()=>{
      const x=b.dataset.x, k=lk(new Date());
      if(x==='q'){ const Q=sget('az_qread',{}); if(Q[k]) delete Q[k]; else Q[k]=1; sset('az_qread',Q); try{ if(typeof renderWirdKpi==='function') renderWirdKpi(); }catch(e){} }
      else { const D=sget('az_daily',{}); const rr=Object.assign({},D[k]||{}); if(rr[x]) delete rr[x]; else rr[x]=1;
        if(Object.keys(rr).length) D[k]=rr; else delete D[k]; const ks=Object.keys(D).sort(); while(ks.length>400) delete D[ks.shift()]; sset('az_daily',D); }
      vib(8); draw();
    });
    body.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{ vib(6); const g=b.dataset.go; if(g==='q') T.goQuran(); else T.goAzkar(g==='m'?'morning':'evening'); });
    const sb=body.querySelector('#dy-st'); if(sb) sb.onclick=()=>{ const o=sget('az_day_opt',{streak:true}); o.streak=!o.streak; sset('az_day_opt',o); vib(6); draw(); };
  };
  draw();
}};

/* ============ اختبر حفظك (المراجعة الشاملة، 13 ديسمبر 2026) ============
   تُعرَض الآيةُ السابقة، ويتلو المستخدمُ التاليةَ من حفظه، ثم يُظهرها ليقارن. بورش أو حفص.
   نصُّ الآية من بيانات المصحف في التطبيق كما يُعرَض في المصحف وبطاقة التحفيظ (qFix وQWFIX نفسُهما)،
   والإخفاءُ تمويهٌ بالأسلوب فقط: لا يُقتطَع من النصّ حرفٌ ولا يُغيَّر. لا يُحفَظ شيءٌ خارج الجهاز. */
async function hqData(riw){
  const g=riw==='warsh'?'WIRD_WARSH':'WIRD_HAFS';
  if(!window[g]){ try{ await loadScript(riw==='warsh'?'wird_warsh.js':'wird_hafs.js'); }catch(e){} }
  try{ await loadKf(riw); applyQFont(); }catch(e){}      /* نصُّ مصحف المدينة وخطُّه لهذه الرواية */
  return window[g]||null;
}
function hqText(D, riw, ai){
  let x=qAya(ai, D.a[ai].t, riw);
  if(riw==='warsh' && !warshNaskh() && settings.riwaya!=='warsh'){ try{ for(const [re,rep] of QWFIX) x=x.replace(re,rep); }catch(e){} }
  return x;
}
function hqAyaBox(D, riw, si, ai, hid){
  return '<div class="hz-aya show '+(riw==='warsh'?'w':'h')+(hid?' hid':'')+'"><span class="n">'+escapeHtml(D.sur[si].n)+'</span>'+
    '<div class="wird-text"><span class="aya-t">'+hqText(D,riw,ai)+'</span><span class="wird-num circ">'+AR(ai-D.sur[si].i+1)+'</span></div></div>';
}
PAGES.hq = { title:'اختبر حفظك', render(body){
  const cfg=Object.assign({riw:(settings.riwaya==='hafs'?'hafs':'warsh'), si:0, from:1, to:0, ord:'seq'}, sget('az_hq',{}));
  let D=null, Q=null;
  const nAyat=si=>{ const nx=D.sur[si+1]; return (nx?nx.i:D.a.length)-D.sur[si].i; };
  const setup=async()=>{
    body.innerHTML='<div class="tl-card"><div class="tl-note">جارٍ التحميل…</div></div>';
    D=await hqData(cfg.riw); if(!D){ body.innerHTML='<div class="tl-card"><div class="tl-note">تعذّر تحميل بيانات المصحف. تحقّق من الإنترنت ثم أعد المحاولة.</div></div>'; return; }
    if(cfg.si>=D.sur.length) cfg.si=0;
    const N=nAyat(cfg.si); if(!cfg.to||cfg.to>N) cfg.to=N; if(cfg.from<1||cfg.from>cfg.to) cfg.from=1;
    const HH=sget('az_hq_hist',[])||[]; let hOk=0,hN=0; HH.forEach(x=>{ hOk+=x.ok; hN+=x.n; }); const L0=HH[HH.length-1];
    body.innerHTML=heroHtml('اختبر حفظك','الآيةُ السابقة أمامك، والتاليةُ من حفظك',[[AR(HH.length),'اختبارًا'],[hN?AR(Math.round(hOk*100/hN))+'%':'—','نسبة الإتقان'],[L0?AR(L0.ok)+'/'+AR(L0.n):'—','آخر اختبار']])+
      (HH.length?'<div class="tl-card"><h3>آخر اختباراتك</h3><div class="hq-hist">'+HH.slice(-5).reverse().map(x=>'<div><span>'+escapeHtml(x.s)+' <small>'+(x.riw==='warsh'?'ورش':'حفص')+' · '+gLabel(new Date(x.t),true)+'</small></span><b class="'+(x.ok===x.n?'ok':'')+'">'+AR(x.ok)+'/'+AR(x.n)+'</b></div>').join('')+'</div></div>':'')+
      '<div class="tl-card"><h3>كيف يعمل؟</h3><div class="tl-note" style="margin:0">تظهر لك الآيةُ السابقة، فتتلو التاليةَ من حفظك، ثم تُظهرها لتقارن. هذا بينك وبين نفسك، ولا يغني عن معلّمٍ يسمعك.</div></div>'+
      '<div class="tl-card">'+
        '<div class="tl-row"><span>الرواية</span><div class="hq-seg" id="hq-riw" role="group" aria-label="الرواية"><button data-r="warsh" aria-pressed="'+(cfg.riw==='warsh')+'" class="'+(cfg.riw==='warsh'?'on':'')+'">ورش</button><button data-r="hafs" aria-pressed="'+(cfg.riw==='hafs')+'" class="'+(cfg.riw==='hafs'?'on':'')+'">حفص</button></div></div>'+
        '<div class="tl-row"><span>السورة</span><select id="hq-sura" aria-label="السورة">'+D.sur.map((x,i)=>'<option value="'+i+'"'+(i===cfg.si?' selected':'')+'>'+AR(x.s)+' · '+escapeHtml(x.n)+'</option>').join('')+'</select></div>'+
        '<div class="tl-row"><span>من الآية</span><input id="hq-from" type="number" inputmode="numeric" min="1" max="'+N+'" value="'+cfg.from+'" aria-label="من الآية"></div>'+
        '<div class="tl-row"><span>إلى الآية</span><input id="hq-to" type="number" inputmode="numeric" min="1" max="'+N+'" value="'+cfg.to+'" aria-label="إلى الآية"></div>'+
        '<div class="tl-row"><span>الترتيب</span><div class="hq-seg" id="hq-ord" role="group" aria-label="الترتيب"><button data-o="seq" aria-pressed="'+(cfg.ord==='seq')+'" class="'+(cfg.ord==='seq'?'on':'')+'">بالتسلسل</button><button data-o="rnd" aria-pressed="'+(cfg.ord==='rnd')+'" class="'+(cfg.ord==='rnd'?'on':'')+'">عشوائيّ</button></div></div>'+
        '<button class="tl-btn" id="hq-go">ابدأ الاختبار</button></div>';
    const save=()=>sset('az_hq',{riw:cfg.riw,si:cfg.si,from:cfg.from,to:cfg.to,ord:cfg.ord});
    body.querySelectorAll('#hq-riw button').forEach(b=>b.onclick=()=>{ if(cfg.riw===b.dataset.r) return; cfg.riw=b.dataset.r; cfg.to=0; save(); setup(); });
    body.querySelectorAll('#hq-ord button').forEach(b=>b.onclick=()=>{ cfg.ord=b.dataset.o; save(); body.querySelectorAll('#hq-ord button').forEach(x=>{ x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b); }); });
    body.querySelector('#hq-sura').onchange=e=>{ cfg.si=+e.target.value; cfg.from=1; cfg.to=0; save(); setup(); };
    const num=v=>{ v=String(v||'').replace(/[\u0660-\u0669\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)%16)); return parseInt(v,10)||0; };   /* الأرقامُ الهنديّة تُحوَّل (والمستمعُ العامّ يحوّلها أيضًا) */
    body.querySelector('#hq-go').onclick=()=>{
      const N2=nAyat(cfg.si); let a=Math.max(1,Math.min(N2,num(body.querySelector('#hq-from').value))), z=Math.max(1,Math.min(N2,num(body.querySelector('#hq-to').value)));
      if(z<a){ const t=a; a=z; z=t; } cfg.from=a; cfg.to=z; save();
      let L=[]; for(let k=a;k<=z;k++) L.push(D.sur[cfg.si].i+k-1);
      if(cfg.ord==='rnd'){ for(let k=L.length-1;k>0;k--){ const j=Math.floor(Math.random()*(k+1)); [L[k],L[j]]=[L[j],L[k]]; } if(L.length>10) L=L.slice(0,10); }
      Q={L, k:0, ok:0, miss:[], shown:false}; vib(8); ask();
    };
  };
  const ask=()=>{
    const ai=Q.L[Q.k], si=cfg.si, first=ai===D.sur[si].i;
    body.innerHTML='<div class="hq-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+Q.L.length+'" aria-valuenow="'+Q.k+'"><i style="width:'+(Q.k*100/Q.L.length)+'%"></i></div>'+
      '<div class="tl-card hq-cue"><span class="lbl">'+(first?'أوّلُ السورة: اتلُ الآيةَ الأولى':'الآية السابقة')+'</span>'+(first?'<div class="hz-aya show '+(cfg.riw==='warsh'?'w':'h')+'"><span class="n" style="font-size:15px;text-align:center">'+escapeHtml(D.sur[si].n)+'</span></div>':hqAyaBox(D,cfg.riw,si,ai-1,false))+'</div>'+
      '<div class="tl-card hq-q"><span class="lbl">اتلُ الآيةَ '+AR(ai-D.sur[si].i+1)+' من حفظك، ثم أظهِرها</span>'+hqAyaBox(D,cfg.riw,si,ai,!Q.shown)+
        (Q.shown?'':'<button class="hq-show" id="hq-show">أظهِر الآية</button>')+'</div>'+
      (Q.shown?'<div class="hq-acts"><button class="tl-btn" id="hq-ok">أتقنتُها</button><button class="tl-btn alt" id="hq-no">أحتاج مراجعة</button></div>':'')+
      '<div class="tl-note" style="text-align:center">'+AR(Q.k+1)+' / '+AR(Q.L.length)+'</div>';
    const sh=body.querySelector('#hq-show'); if(sh) sh.onclick=()=>{ Q.shown=true; vib(6); ask(); const b=body.querySelector('#hq-ok'); if(b) b.focus({preventScroll:true}); };
    const nx=good=>{ if(good) Q.ok++; else Q.miss.push(Q.L[Q.k]); Q.k++; Q.shown=false; vib(good?10:5); body.scrollTop=0; if(Q.k>=Q.L.length) done(); else ask(); };
    const ok=body.querySelector('#hq-ok'); if(ok) ok.onclick=()=>nx(true);
    const no=body.querySelector('#hq-no'); if(no) no.onclick=()=>nx(false);
  };
  const done=()=>{
    const si=cfg.si, n=Q.L.length;
    if(!Q.retry){ const HH=sget('az_hq_hist',[])||[]; HH.push({t:Date.now(),n,ok:Q.ok,s:D.sur[si].n,riw:cfg.riw}); while(HH.length>60) HH.shift(); sset('az_hq_hist',HH); }
    body.innerHTML='<div class="tl-card hq-res"><b>'+AR(Q.ok)+' / '+AR(n)+'</b>'+(Q.ok===n?'أحسنتَ، أتقنتَها كلَّها. بارك الله فيك.':'بارك الله فيك. راجِع الآياتِ التي تحتاج مراجعة ثم أعِد الاختبار.')+
      (Q.miss.length?'<div class="hq-miss">'+Q.miss.map(ai=>'<span>'+escapeHtml(D.sur[si].n)+' '+AR(ai-D.sur[si].i+1)+'</span>').join('')+'</div>':'')+'</div>'+
      (Q.miss.length?'<button class="tl-btn" id="hq-again">أعِد ما يحتاج مراجعة</button>':'')+
      '<button class="tl-btn alt" id="hq-new">اختبارٌ جديد</button>';
    const ag=body.querySelector('#hq-again'); if(ag) ag.onclick=()=>{ Q={L:Q.miss.slice(), k:0, ok:0, miss:[], shown:false, retry:true}; ask(); };
    body.querySelector('#hq-new').onclick=()=>setup();
  };
  setup();
}};

/* ============ وقتي في التطبيق ============ */
const usMin = s => Math.round((s||0)/60);
function usUnit(m){   // رقمٌ + وحدتُه في عقدتين منفصلتين ليُترجَما
  return m>=60 ? ['<span class="n">'+AR(Math.floor(m/60))+'</span><u>س</u> <span class="n">'+AR(m%60)+'</span><u>د</u>'] : ['<span class="n">'+AR(m)+'</span><u>د</u>'];
}
function usageCalc(){
  let D={}; try{ D=(window.usageSnapshot&&window.usageSnapshot())||sget('az_usage',{}); }catch(e){ D=sget('az_usage',{}); }
  const now=new Date(), tk=lk(now);
  const sec=(k,i)=>((D[k]||[])[i]||0);
  let w=0, wl=0, m=0, ml=0, mDays=0; const bars=[];
  for(let i=6;i>=0;i--){ const d=addDays(now,-i), k=lk(d); w+=sec(k,0); wl+=sec(k,1); bars.push({k,m:usMin(sec(k,0)),d,t:i===0}); }
  Object.keys(D).forEach(k=>{ const dd=new Date(k+'T12:00:00'); if(dd.getMonth()===now.getMonth() && dd.getFullYear()===now.getFullYear()){ m+=sec(k,0); ml+=sec(k,1); if(sec(k,0)>0) mDays++; } });
  const td=sec(tk,0), tdl=sec(tk,1);
  /* أيّامٌ متتالية فتحتَ فيها التطبيق (اليومُ لا يقطعها إن لم يبدأ بعد) */
  let streak=0; for(let i=(td>0?0:1); i<400; i++){ if(sec(lk(addDays(now,-i)),0)>0) streak++; else break; }
  const mx=Math.max(1,...bars.map(b=>b.m));
  const avg=mDays?Math.round(usMin(m)/mDays):0;
  const totM=usMin(m), lisM=usMin(ml), pct=totM?Math.min(100,Math.round(lisM*100/totM)):0;
  return { td, tdl, w, totM, avg, bars, mx, pct, streak };
}
function usageKpiHtml(c){
  const { td, tdl, w, totM, avg, streak }=c;
  return '<div class="us-hero"><small>اليوم</small><div class="big">'+usUnit(usMin(td)).join('')+'</div><small><span>استماعٌ</span> <b>'+AR(usMin(tdl))+'</b> <span>د</span></small>'+
   '<div class="us-kpis"><div><b>'+usUnit(usMin(w)).join('')+'</b><span>آخر 7 أيّام</span></div><div><b>'+usUnit(totM).join('')+'</b><span>هذا الشهر</span></div><div><b>'+usUnit(avg).join('')+'</b><span>معدّل اليوم</span></div><div><b><span class="n">'+AR(streak)+'</span></b><span>'+(streak===1?'يومٌ متتالٍ':'أيّامٌ متتالية')+'</span></div></div></div>';
}
T.usageKpi = function(el){ el.innerHTML=usageKpiHtml(usageCalc()); };
/* رسمةٌ وجملةٌ بدل الصفحة الفارغة قبل أوّل استعمال */
function emptyArt(k,t,d){
  const G='var(--c-C9973F,#C9973F)', E='var(--c-0A5441,#0A5441)', P='#FBF6E8';
  const star=(x,y,r)=>'<path d="M'+x+' '+(y-r)+' L'+(x+r*.28)+' '+(y-r*.28)+' L'+(x+r)+' '+y+' L'+(x+r*.28)+' '+(y+r*.28)+' L'+x+' '+(y+r)+' L'+(x-r*.28)+' '+(y+r*.28)+' L'+(x-r)+' '+y+' L'+(x-r*.28)+' '+(y-r*.28)+'Z" fill="'+G+'"/>';
  const lines=(x,s)=>[0,1,2,3].map(i=>'<path d="M'+x+' '+(38+i*8)+' q'+(s*14)+' -5 '+(s*28)+' -2" stroke="'+E+'" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round" fill="none"/>').join('');
  const art = k==='book' ?
    '<ellipse cx="66" cy="97" rx="46" ry="4" fill="#000" opacity=".07"/><path d="M30 94 L98 66 M102 94 L34 66" stroke="#8A5F18" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M66 32 C52 20 32 20 16 26 V72 C32 66 52 67 66 78 C80 67 100 66 116 72 V26 C100 20 80 20 66 32Z" fill="'+E+'"/><path d="M66 34 C53 24 35 23 21 28 V66 C36 62 54 63 66 73 C78 63 96 62 111 66 V28 C97 23 79 24 66 34Z" fill="'+P+'"/>'+
    '<path d="M66 34V73" stroke="'+G+'" stroke-width="2"/>'+lines(74,1)+lines(28,1)+star(66,10,7)+star(24,12,4)+star(108,12,4)
   :'<ellipse cx="66" cy="98" rx="36" ry="4" fill="#000" opacity=".07"/><circle cx="66" cy="52" r="40" fill="'+E+'"/><circle cx="66" cy="52" r="34" fill="'+P+'"/><circle cx="66" cy="52" r="34" fill="none" stroke="'+G+'" stroke-width="2"/>'+
    [0,30,60,90,120,150,180,210,240,270,300,330].map(a=>'<path d="M66 '+(a%90?24:22)+'V28" stroke="'+(a%90?'#9DB7AC':G)+'" stroke-width="'+(a%90?2:3)+'" stroke-linecap="round" transform="rotate('+a+' 66 52)"/>').join('')+
    '<path d="M66 52V34M66 52L79 60" stroke="'+E+'" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="52" r="4" fill="'+G+'"/>'+star(17,18,6)+star(116,24,5)+star(112,86,4);
  return '<div class="tl-card tl-empty"><svg viewBox="0 0 132 104" aria-hidden="true">'+art+'</svg><b>'+t+'</b><p>'+d+'</p></div>';
}
PAGES.use = { title:'وقتي', render(body){
  const c=usageCalc(), { bars, mx, pct, totM }=c, lisM=0;
  if(!totM && !bars.some(b=>b.m)){
    body.innerHTML=usageKpiHtml(c)+emptyArt('clock','يبدأ العدُّ من الآن','اقرأ أو استمع أو سبِّح، وسترى هنا وقتَك مع القرآن والذكر يومًا بعد يوم.')+
     '<div class="tl-note">يُحسب الوقتُ حين تكون شاشةُ التطبيق أمامك أو حين تعمل تلاوةٌ أو تحفيظ. كلُّه محفوظٌ على هاتفك فقط، ولا يُرسَل إلى أحد.</div>';
    return;
  }
  body.innerHTML=usageKpiHtml(c)+
   '<div class="tl-card"><h3>آخر 7 أيّام</h3><div class="us-bars">'+bars.map(b=>'<div class="us-bar'+(b.t?' today':'')+'"><b>'+(b.m?AR(b.m):'')+'</b><i style="height:'+Math.max(4,Math.round(b.m*100/mx))+'%"></i><span>'+['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'][b.d.getDay()]+'</span></div>').join('')+'</div></div>'+
   '<div class="tl-card"><h3>هذا الشهر</h3><div class="us-split"><i style="width:'+pct+'%"></i></div><div class="us-leg"><span><span>استماعٌ</span> <b>'+AR(pct)+'%</b></span><span><span>نسبةُ الاستماع من وقت هذا الشهر</span></span></div></div>'+
   '<div class="tl-note">يُحسب الوقتُ حين تكون شاشةُ التطبيق أمامك أو حين تعمل تلاوةٌ أو تحفيظ. كلُّه محفوظٌ على هاتفك فقط، ولا يُرسَل إلى أحد.</div>';
}};


/* ============ المؤذّنون (أمرٌ من فريد، 18 ديسمبر 2026) ============
   صفحةٌ خاصّةٌ في القائمة الجانبيّة: مؤذّنُ كلّ صلاةٍ ببطاقةٍ تُلمَس فتُفتح قائمةٌ للاختيار مع الاستماع، ثم المؤذّنون كلُّهم
   بالاستماع والتحميل والحذف. المنطقُ كلُّه في app.js (window.SalMuez) وهو نفسُه منطقُ صفحة الأذان. */
const MZ_CSS='.mzp-hero{display:flex;gap:12px;align-items:center;padding:14px;border-radius:20px;margin:0 0 12px;background:var(--card);color:var(--rd-ink);border:1px solid var(--line);box-shadow:var(--shadow-1);position:relative;overflow:hidden}'+
'.mzp-hero::after{content:"";position:absolute;inset-inline:0;top:0;height:2px;background:linear-gradient(90deg,transparent,var(--c-D9B15C,#D9B15C) 30%,var(--c-D9B15C,#D9B15C) 70%,transparent)}'+
'.mzp-hero .ic{flex:0 0 46px;height:46px;border-radius:50%;background:var(--rd-gold-bg);display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 1.5px var(--c-D9B15C,#D9B15C)}'+
'.mzp-hero .ic svg{width:24px;height:24px;fill:none;stroke:var(--rd-gold);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'+
'.mzp-hero b{display:block;font-size:16px;font-weight:800;margin-bottom:2px}.mzp-hero span{font-size:13px;line-height:1.8;opacity:.92}'+
'.mzp-pr{display:flex;align-items:center;gap:11px;width:100%;border:0;background:none;font:inherit;text-align:start;padding:11px 2px;border-top:1px solid var(--line);color:inherit;cursor:pointer}'+
'.mzp-pr:first-of-type{border-top:0}.mzp-pr:disabled{cursor:default}'+
'.mzp-pn{flex:0 0 62px;height:62px;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:var(--rd-gold-bg,rgba(var(--n-D9B15C,217,177,92),.14));color:var(--rd-gold,var(--c-8A6A1E,#8A6A1E));font-weight:800;font-size:14px}'+
'.mzp-pn small{font-size:12.5px;font-weight:700;opacity:.85}'+
'.mzp-pv{flex:1;min-width:0}.mzp-pv b{display:block;font-size:15px;font-weight:800;color:var(--rd-ink,var(--accent));line-height:1.45}.mzp-pv small{display:block;font-size:13px;color:var(--text-3)}'+
'.mzp-go{flex:0 0 auto;font-size:13.5px;font-weight:800;color:var(--rd-bar,var(--accent));background:var(--accent-bg);padding:7px 12px;border-radius:999px}'+
'.mzp-all{display:block;width:100%;margin-top:10px;border:1px dashed color-mix(in srgb,var(--c-D9B15C,#D9B15C) 60%,transparent);background:var(--rd-gold-bg,rgba(var(--n-D9B15C,217,177,92),.12));color:var(--rd-gold,var(--c-8A6A1E,#8A6A1E));font:inherit;font-weight:800;font-size:14px;padding:12px;border-radius:15px}'+
'.mzp-list .mz-r:first-child{border-top:0}.mzp-list .mz-r{padding-inline:2px}'+
'.mzp-sheet{position:fixed;inset:0;z-index:140;display:flex;align-items:flex-end;justify-content:center;background:rgba(var(--n-041611,4,22,17),.55);opacity:0;pointer-events:none;transition:opacity .18s}'+
'.mzp-sheet.show{opacity:1;pointer-events:auto}'+
'.mzp-sh{width:100%;max-width:560px;max-height:82vh;display:flex;flex-direction:column;background:var(--card);border-radius:26px 26px 0 0;overflow:hidden;transform:translateY(24px);transition:transform .22s}'+
'.mzp-sheet.show .mzp-sh{transform:none}'+
'.mzp-sh .hd{position:relative;padding:16px 18px 14px;color:#fff;background:linear-gradient(160deg,var(--c-0E6B52,#0E6B52),var(--c-0A5441,#0A5441) 48%,var(--c-063D30,#063D30));text-align:center;font-weight:800;font-size:16px}'+
'.mzp-sh .hd small{display:block;font-weight:600;font-size:13.5px;opacity:.85;margin-top:2px}'+
'.mzp-sh .hd::after{content:"";position:absolute;inset-inline:0;bottom:0;height:2px;background:linear-gradient(90deg,transparent,var(--c-D9B15C,#D9B15C) 30%,var(--c-D9B15C,#D9B15C) 70%,transparent)}'+
'.mzp-sh .bd{overflow-y:auto;padding:6px 14px calc(14px + env(safe-area-inset-bottom,0px))}'+
'.mzp-opt{cursor:pointer}.mzp-opt .ck{flex:0 0 26px;height:26px;border-radius:50%;border:2px solid var(--line);display:flex;align-items:center;justify-content:center}'+
'.mzp-opt.on .ck{background:var(--rd-bar,var(--accent));border-color:var(--rd-bar,var(--accent))}.mzp-opt .ck svg{width:15px;height:15px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;display:none}.mzp-opt.on .ck svg{display:block}'+
'.mzp-opt.on{background:var(--accent-bg);border-radius:14px}'+
'.mzp-sh .tip{font-size:13.5px;color:var(--text-2);line-height:1.8;padding:10px 2px 2px}';
PAGES.muez = { title:'المؤذّنون', render(body){
  const M=window.SalMuez; if(!M){ body.innerHTML='<div class="tl-note">تعذّر فتح الصفحة.</div>'; return; }
  if(!document.getElementById('mzp-css')){ const st=document.createElement('style'); st.id='mzp-css'; st.textContent=MZ_CSS; document.head.appendChild(st); }
  let aud=null, btn=null, sheet=null;
  const stop=()=>{ if(aud){ try{ aud.pause(); }catch(_){} } if(btn) btn.classList.remove('playing'); btn=null; };
  const play=b=>{ vib(6); if(btn===b){ stop(); return; } stop(); if(!b.dataset.src) return;
    if(!aud){ aud=new Audio(); aud.addEventListener('ended',stop); aud.addEventListener('error',()=>{ stop(); M.toast('تعذّر التشغيل — تأكّد من اتّصالك بالإنترنت',3200); }); }
    btn=b; b.classList.add('playing'); muezSrc(b.dataset.src).then(u=>{ if(btn!==b) return; aud.src=u; aud.play().catch(()=>{ if(btn===b) stop(); }); }); };
  const PLAY='<svg class="pl" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg><svg class="ps" viewBox="0 0 24 24"><rect x="7" y="6" width="3.5" height="12" rx="1"/><rect x="13.5" y="6" width="3.5" height="12" rx="1"/></svg>';
  const av=o=>M.art(o.v);
  const nameOf=(L,v)=>{ const x=L.find(o=>o.v===v); return x?x.name:'هاشم السقاف'; };
  function paint(){
    const nat=M.native(), L=M.catalog();
    let h='<div class="mzp-hero"><span class="ic"><svg viewBox="0 0 24 24"><path d="M12 3v2M7 21h10M8 21V11a4 4 0 0 1 8 0v10M5 21h14"/><circle cx="12" cy="8" r="1"/></svg></span><span><b>اختر مؤذّنَ كلِّ صلاة</b><span>'+
      (nat?'المس الصلاةَ ثم اختر مؤذّنَها، واستمع قبل أن تختار. يُرفَع الأذانُ بصوته في وقته.':'استمع إلى المؤذّنين هنا. واختيارُ مؤذّنِ كلّ صلاةٍ في تطبيق «صلاتي» على أندرويد.')+'</span></span></div>';
    h+='<div class="tl-card"><h3>مؤذّنُ كلّ صلاة</h3>'+M.prayers.map(([k,nm])=>{
      const v=M.current(k), n=nameOf(L,v), fj=(k==='fajr' && v==='saqqaf');
      return '<button class="mzp-pr" data-k="'+k+'"'+(nat?'':' disabled')+'><span class="mzp-pn">'+nm+'</span><span class="mzp-pv"><b>'+escapeHtml(n)+'</b><small>'+(fj?'بأذان الفجر الخاصّ':'يُرفَع به أذانُ '+nm)+'</small></span>'+(nat?'<span class="mzp-go">تغيير</span>':'')+'</button>';
    }).join('')+(nat?'<button class="mzp-all" data-k="all">مؤذّنٌ واحدٌ لكلّ الصلوات</button>':'')+'</div>';
    h+='<div class="tl-card"><h3>المؤذّنون</h3><div class="mzp-list">'+L.map(o=>{
      let act='';
      if(nat && !o.base){ act = o.got ? '<button class="mz-del del" data-del="'+o.id+'" aria-label="حذف"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>' : '<button class="mz-dl" data-dl="'+o.id+'">تحميل</button>'; }
      const sub = o.base ? o.sub : (o.got ? 'مُحمَّلٌ على هاتفك' : o.sub);
      return '<div class="mz-r">'+av(o)+'<span class="mz-nm"><b>'+escapeHtml(o.name)+'</b><small>'+escapeHtml(sub)+'</small></span>'+
        (o.src?'<button class="mz-play" data-src="'+o.src+'" aria-label="استمع">'+PLAY+'</button>':'')+act+'</div>';
    }).join('')+'</div>'+(nat?'<div class="tl-note">المؤذّنون الثلاثة الأوائل في التطبيق دائمًا. والباقون يُحمَّلون مرّةً واحدة ثم يعملون بلا إنترنت، ويظهرون بعدها في اختيار كلّ صلاة.</div>':'')+'</div>';
    body.innerHTML=h;
  }
  function openPick(k){
    const L=M.catalog().filter(o=>o.got), nm=k==='all'?'':(M.prayers.find(x=>x[0]===k)||['',''])[1];
    const cur = k==='all' ? '' : M.current(k);
    if(!sheet){ sheet=document.createElement('div'); sheet.className='mzp-sheet'; document.body.appendChild(sheet);
      sheet.addEventListener('click',e=>{
        if(e.target===sheet){ closePick(); return; }
        const pl=e.target.closest('.mz-play'); if(pl){ e.stopPropagation(); play(pl); return; }
        const op=e.target.closest('.mzp-opt'); if(!op) return;
        vib(8); stop(); const kk=sheet.dataset.k, v=op.dataset.v, n=op.dataset.n;
        if(kk==='all'){ M.setAll(v); M.toast('صار «'+n+'» مؤذّنَ كلّ الصلوات',3000); }
        else { M.setFor(kk,v); M.toast('أذانُ '+(M.prayers.find(x=>x[0]===kk)||['',''])[1]+': '+n,2600); }
        closePick(); paint();
      }); }
    sheet.dataset.k=k;
    sheet.innerHTML='<div class="mzp-sh"><div class="hd">'+(k==='all'?'مؤذّنٌ واحدٌ لكلّ الصلوات':'مؤذّنُ صلاة '+nm)+'<small>المس الاسمَ لتختاره، و▶ لتستمع</small></div><div class="bd mzp-list">'+
      L.map(o=>'<div class="mz-r mzp-opt'+(o.v===cur?' on':'')+'" data-v="'+o.v+'" data-n="'+escapeHtml(o.name)+'"><span class="ck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'+av(o)+'<span class="mz-nm"><b>'+escapeHtml(o.name)+'</b><small>'+escapeHtml(k==='fajr'&&o.v==='saqqaf'?'بأذان الفجر الخاصّ':(o.base?o.sub:'مُحمَّلٌ على هاتفك'))+'</small></span>'+
        (o.src?'<button class="mz-play" data-src="'+(k==='fajr'&&o.v==='saqqaf'?'audio/adhan-saqqafajr.m4a':o.src)+'" aria-label="استمع">'+PLAY+'</button>':'')+'</div>').join('')+
      '<div class="tip">لمؤذّنين آخرين: حمِّلهم من قائمة «المؤذّنون» في هذه الصفحة، فيظهرون هنا.</div></div></div>';
    requestAnimationFrame(()=>sheet.classList.add('show'));
    window.__mzpClose=closePick;
  }
  function closePick(){ stop(); if(sheet) sheet.classList.remove('show'); window.__mzpClose=null; }
  body.addEventListener('click', async e=>{
    const pr=e.target.closest('.mzp-pr,.mzp-all'); if(pr && !pr.disabled){ vib(6); stop(); openPick(pr.dataset.k); return; }
    const pl=e.target.closest('.mz-play'); if(pl){ play(pl); return; }
    const dl=e.target.closest('[data-dl]');
    if(dl){ vib(6); stop(); dl.disabled=true; dl.textContent='…جارٍ التحميل';
      try{ await M.download(dl.dataset.dl); M.toast('تمّ التحميل — اختره الآن لأيّ صلاة',3600); }
      catch(err){ const why=String((err&&(err.message||err))||'').slice(0,60); M.toast('تعذّر التحميل — تأكّد من اتّصالك بالإنترنت'+(why?' ('+why+')':''),5200); }
      paint(); return; }
    const dd=e.target.closest('[data-del]');
    if(dd){ vib(6); stop(); if(!(await T.ask('حذف هذا المؤذّن من هاتفك؟'))) return; try{ await M.remove(dd.dataset.del); M.toast('حُذف المؤذّن من هاتفك',2500); }catch(_){} paint(); }
  });
  paint();
  return ()=>{ stop(); if(sheet){ sheet.remove(); sheet=null; } window.__mzpClose=null; };
}};

/* ============ سجلّ القراءة ============ */
PAGES.rlog = { title:'سجلّ القراءة', render(body){
  const log=(sget('az_readlog',[])||[]).slice().reverse();
  const goBtn='<button class="tl-btn" id="rl-go">'+(settings.mushafMark&&settings.mushafMark.ai!=null?'تابِع القراءة من حيث وصلت':'افتح المصحف')+'</button>';
  const bindGo=()=>{ const g=body.querySelector('#rl-go'); if(g) g.onclick=()=>{ vib(6); T.goQuran(); }; };
  if(!log.length){
    body.innerHTML=heroHtml('سجلّ القراءة','كم آيةً قرأتَ، ومتى، وكم استغرق ذلك',[['0','آياتُ اليوم'],['0','آخر 7 أيّام'],['0','المجموع']])+
      emptyArt('book','أوّلُ قراءةٍ تنتظرك','آيةٌ واحدةٌ اليومَ بدايةٌ طيّبة، وتظهر هنا قراءتُك يومًا بعد يوم.')+
      '<div class="tl-card"><h3>كيف تُسجَّل القراءة؟</h3><div class="tl-note">في صفحة القرآن اضغط على رقم الآية التي وصلتَ إليها، ثم على رقم آيةٍ أبعدَ بعد أن تقرأ: يظهر لك كم آيةً قرأتَ وكم استغرق ذلك، ويُسجَّل هنا باليوم والساعة. كلُّه محفوظٌ على هاتفك فقط.</div></div>'+goBtn;
    bindGo(); return;
  }
  const now=new Date(), todayK=lk(now), yK=lk(addDays(now,-1));
  const weekAgo=addDays(now,-6); weekAgo.setHours(0,0,0,0);
  let td=0, wk=0, tot=0;
  log.forEach(e=>{ tot+=e.n||0; const d=new Date(e.t); if(lk(d)===todayK) td+=e.n||0; if(d>=weekAgo) wk+=e.n||0; });
  const days=new Set(log.map(e=>lk(new Date(e.t)))).size;
  const bars=[]; for(let i=6;i>=0;i--){ const d=addDays(now,-i), k=lk(d); let n=0; log.forEach(e=>{ if(lk(new Date(e.t))===k) n+=e.n||0; }); bars.push([WDN[d.getDay()],n,i===0]); }
  const bmx=Math.max(1,...bars.map(b=>b[1]));
  let html=heroHtml('سجلّ القراءة','كم آيةً قرأتَ، ومتى، وكم استغرق ذلك',[[AR(td),'آياتُ اليوم'],[AR(wk),'آخر 7 أيّام'],[AR(tot),'المجموع'],[AR(days),'أيّامُ القراءة']])+goBtn+
    '<div class="tl-card"><h3>آخر 7 أيّام</h3><div class="rl-bars">'+bars.map(b=>'<div class="'+(b[2]?'t':'')+'"><em>'+(b[1]?AR(b[1]):'')+'</em><i style="height:'+Math.max(4,Math.round(b[1]*100/bmx))+'%"></i><span>'+b[0]+'</span></div>').join('')+'</div></div>'+
    '<div class="qz-sec">القراءات</div>';
  let lastK='';
  log.forEach(e=>{
    const d=new Date(e.t), k=lk(d);
    if(k!==lastK){ lastK=k; html+='<div class="rl-day">'+(k===todayK?'اليوم':(k===yK?'أمس':gLabel(d,true)))+'</div>'; }
    const hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
    const same=e.fa===e.ta;
    const where=same ? ('سورة '+esc(e.fa)+(e.fv===e.tv?' · الآية '+AR(e.fv):' · من الآية '+AR(e.fv)+' إلى '+AR(e.tv)))
                     : ('من سورة '+esc(e.fa)+' آية '+AR(e.fv)+' إلى سورة '+esc(e.ta)+' آية '+AR(e.tv));
    const m=e.d!=null ? Math.max(0,Math.round(e.d/60)) : null;
    const dur=m==null ? '' : ' · '+(m<1?'أقلّ من دقيقة':AR(m)+' د');
    html+='<div class="rl-i"><span class="tm">'+hm+'</span><span class="tx">'+where+'<small>'+AR(e.n)+' '+(e.n===1?'آية':'آيات')+dur+'</small></span></div>';
  });
  html+='<button class="tl-btn alt" id="rl-clear">حذف السجلّ</button><div class="tl-note">يُسجَّل كلُّ انتقالٍ للعلامة إلى آيةٍ أبعدَ. وتُعرض المدّةُ إن لم تزد على ساعة. السجلُّ على هاتفك فقط، ولا يُرسَل إلى أحد.</div>';
  body.innerHTML=html; bindGo();
  body.querySelector('#rl-clear').addEventListener('click',async()=>{ if(await T.ask('حذف سجلّ القراءة كلِّه؟')){ sset('az_readlog',[]); vib(8); T.go('rlog'); } });
}};
/* ============ الصيام ووقت الفجر ============ */
function nextFastDays(limit, horizon){
  const out=[]; const now=new Date();
  for(let i=0;i<horizon && out.length<limit;i++){
    const g=addDays(now,i), h=hijri(g), evs=hEvents(h,g);
    const e=evs.find(x=>x.k==='fast' || x.k==='white'); 
    if(!e) { const mt=evs.find(x=>x.k==='mt'); if(!mt || i>14) continue; out.push({g,h,e:mt,i}); continue; }
    out.push({g,h,e,i});
  }
  return out;
}
function ramadanStart(){   // أوّلُ يومٍ من رمضانَ الجاري أو القادم
  const now=new Date(); const h=hijri(now);
  let g=now; if(h.m===9){ g=addDays(now,-(h.d-1)); return g; }
  for(let i=0;i<400;i++){ const x=addDays(now,i), hx=hijri(x); if(hx.m===9 && hx.d===1) return x; }
  return null;
}
PAGES.fast = { title:'الصيام', render(body){
  if(!T.hijriOk()){ body.innerHTML='<div class="tl-card"><div class="tl-note">التقويمُ الهجريّ غير متاحٍ على هذا الجهاز.</div></div>'; return; }
  const now=new Date(); const list=nextFastDays(9,420);
  const rows=list.map(x=>{
    const d=x.i===0?'اليوم':(x.i===1?'غدًا':'بعد '+AR(x.i)+' يومًا');
    return '<div class="fs-i"><div class="d"><b>'+AR(x.g.getDate())+'</b>'+GMON[x.g.getMonth()]+'</div><div class="x"><b>'+esc(x.e.t)+'</b><small>'+d+' · '+hLabel(x.h)+'</small></div></div>';
  }).join('');
  const f0=list[0], n30=list.filter(x=>x.i<30).length;
  body.innerHTML=heroHtml('الصيام','صيامُ التطوّع القادم، ووقتُ الفجر الذي يبدأ به الصيام',[[f0?(f0.i===0?'اليوم':f0.i===1?'غدًا':AR(f0.i)):'—',f0&&f0.i>1?'يومًا للقادم':'الصيامُ القادم'],[AR(n30),'في 30 يومًا'],[HMON[hijri(now).m-1]||'—','الشهر الهجريّ']])+'<div class="tl-card"><h3>الصيامُ القادم</h3>'+rows+'<div class="tl-note">الاثنين والخميس (الترمذي والنسائي)، والأيّامُ البيض، وعاشوراء مع تاسوعاء، وعرفةُ لغير الحاجّ، وستٌّ من شوّال. التواريخُ بحساب أمّ القرى؛ عدِّل يومَ الشهر من «التقويم» إن اختلف يومُك عنه.</div></div>'+
   '<div class="tl-card"><h3>أيّامٌ لا يُصام فيها</h3><div class="tl-note" style="margin:0">يومُ عيد الفطر، ويومُ عيد الأضحى (البخاري 1990)، وأيّامُ التشريق الثلاثة بعده (مسلم 1141). ويُكره إفرادُ يوم الجمعة بالصيام (البخاري 1985).</div></div>'+
   '<div class="tl-card" id="im-card"></div>';
  const im=body.querySelector('#im-card'); const g=sget('az_geo',null);
  if(!g){ im.innerHTML='<h3>الفجر — بدءُ الصيام</h3><div class="tl-note" style="margin:0">فعِّل موقعك من صفحة الأذكار ليُحسَب لك وقتُ الفجر كلَّ يوم.</div>'; return; }
  let p=null, p2=null; try{ p=computePrayers(g.lat,g.lng,now); p2=computePrayers(g.lat,g.lng,addDays(now,1)); }catch(e){}
  if(!p){ im.style.display='none'; return; }
  const inRam=hijri(now).m===9;
  /* الإمساكُ عند أذان الفجر نفسِه: لا إمساكيّةَ احتياطيّةَ قبله */
  const upcoming = p.fajr && now>p.fajr && p2 ? p2.fajr : p.fajr;
  const lbl = upcoming===p.fajr ? 'الفجر اليوم' : 'الفجر غدًا';
  im.innerHTML='<h3>الفجر — بدءُ الصيام</h3>'+
    '<div class="tl-row"><span>'+lbl+'</span><span class="v" style="font-size:19px;color:var(--c-repeat);font-weight:800">'+fmtTime(upcoming)+'</span></div>'+
    (inRam && p.maghrib ? '<div class="tl-row"><span>المغرب اليوم (الإفطار)</span><span class="v">'+fmtTime(p.maghrib)+'</span></div>' : '')+
    '<div class="tl-note">يبدأ الصيامُ بطلوع الفجر، فيجب الإمساكُ عن الطعام والشراب إذا أُذِّن للفجر (البقرة 187) — فلا إمساكيّةَ قبل الأذان. الأوقاتُ حسب موقعك. وأوّلُ رمضان يُحدَّد بالرؤية فقد يختلف يومًا عن الحساب.</div>';
}};

/* ============ مراجعة الحفظ بالتكرار المتباعد ============
   نظامُ «لايتنر» مبسَّط: كلُّ مقطعٍ له مستوى؛ السهلُ يرتفع مستواه فتتباعد مراجعتُه، والصعبُ يرجع إلى أوّله فيعود غدًا. */
const INTV=[1,3,7,14,30,60,120];
const rvAll = () => sget('az_hifzrev',[]);
const rvSave = a => sset('az_hifzrev',a);
T.reviewDue = function(){ const t=lk(new Date()); return rvAll().filter(x=>x.due<=t); };
T.addReview = async function(si,a,b,o){
  o=o||{ riw:hzCfg().riw, wrec:hzCfg().wrec }; const w=o.riw==='warsh';
  if(!window.WIRD_HAFS){ try{ await hzLoad(o.riw); }catch(e){} }
  const all=rvAll(); const id=(w?'w':'')+si+':'+a+'-'+b;
  if(all.some(x=>x.id===id)){ toast('هذا المقطع موجودٌ في مراجعتك مسبقًا',2600); return false; }
  all.push({ id, s:si, a, b, riw:w?'warsh':'hafs', wrec:w?(o.wrec||null):null, lvl:0, due:lk(addDays(new Date(),1)) }); rvSave(all);
  toast('أُضيف إلى مراجعتك — أوّلُ موعدٍ غدًا',3200); return true;
};
const rvName = x => { try{ return 'سورة '+window.WIRD_HAFS.sur[x.s].n+' ('+AR(x.a)+(x.b!==x.a?'–'+AR(x.b):'')+')'+(x.riw==='warsh'?' — ورش':''); }catch(e){ return 'مقطع'; } };
PAGES.rev = { title:'مراجعة الحفظ', render(body){
  let draftSi=T.rvSi!=null?T.rvSi:null, a=1, b=1, ready=false; T.rvSi=null;
  const draw=async()=>{
    if(!window.WIRD_HAFS){ try{ await hzLoad(); }catch(e){} }
    ready=!!window.WIRD_HAFS; const today=lk(new Date()); const all=rvAll();
    const due=all.filter(x=>x.due<=today), later=all.filter(x=>x.due>today).sort((p,q)=>p.due<q.due?-1:1);
    const item=(x,isDue)=>'<div class="rv-i" data-id="'+esc(x.id)+'"><div class="h"><span>'+esc(rvName(x))+'</span><small>مستوى '+AR(x.lvl+1)+'</small></div>'+
      (isDue?'<div class="rv-acts"><button class="ls">▶ استمع</button><button class="ez">سهل</button><button class="md">متوسّط</button><button class="hd">صعب</button></div>'
            :'<div class="tl-note" style="margin:5px 0 0">موعدُ المراجعة: '+gLabel(new Date(x.due+'T12:00:00'),true)+' <button class="rm" style="border:0;background:transparent;color:var(--c-repeat);font:inherit;font-size:13px">حذف</button></div>')+'</div>';
    const si = draftSi!=null ? draftSi : 0;
    const n = ready ? hzCount(si) : 1; if(b>n) b=n; if(a>b) a=b;
    const nx=later.length?Math.round((new Date(later[0].due+'T12:00:00')-new Date(today+'T12:00:00'))/864e5):null;
    body.innerHTML=heroHtml('مراجعة الحفظ','ما حفظتَه يعود إليك في وقته قبل أن تنساه',[[AR(due.length),'تُراجَع اليوم'],[AR(all.length),'مقاطعُ محفوظة'],[due.length?'اليوم':nx==null?'—':nx===1?'غدًا':AR(nx),nx>1&&!due.length?'يومًا للموعد القادم':'الموعدُ القادم']])+
      '<div class="tl-card"><h3>اليوم'+(due.length?' — '+AR(due.length)+' للمراجعة':'')+'</h3>'+
      (due.length?due.map(x=>item(x,true)).join(''):'<div class="tl-note" style="margin:0">لا شيءَ مستحقًّا اليوم. أضِف ما حفظتَه ليذكّرك التطبيقُ بمراجعته في الوقت المناسب.</div>')+'</div>'+
      '<div class="tl-card"><h3>أضِف مقطعًا حفظتَه</h3><button class="rv-pick" id="rv-sura"><span>'+(ready?'سورة '+esc(window.WIRD_HAFS.sur[si].n):'…')+'</span><span class="chv"></span></button>'+
      '<div class="rv-rng"><label>من آية<input id="rv-a" inputmode="numeric" value="'+AR(a)+'"></label><label>إلى آية<input id="rv-b" inputmode="numeric" value="'+AR(b)+'"></label></div>'+
      '<button class="tl-btn" id="rv-add">أضِف إلى المراجعة</button>'+
      '<div class="tl-note">يعمل بالتكرار المتباعد: ما سهُل عليك تتباعد مراجعتُه (غدًا ← 3 أيّام ← أسبوع ← أسبوعان ← شهر…)، وما صعُب يعود قريبًا. وهو محفوظٌ على هاتفك فقط. ويمكنك أيضًا إضافة المقطع من شاشة «التحفيظ».</div></div>'+
      (later.length?'<div class="tl-card"><h3>القادم</h3>'+later.map(x=>item(x,false)).join('')+'</div>':'');
    body.querySelector('#rv-sura').onclick=async()=>{ vib(6); await needWird(); const sn=T.snap(); leave(); openSuraOverlay(si, k=>{ closeSuraOverlay(); T.rvSi=k; NAV.pop(); T.restore(sn); }, 'اختر السورة'); };
    body.querySelector('#rv-a').oninput=e=>{ a=Math.max(1,Math.min(n,parseInt(e.target.value,10)||1)); if(b<a) b=a; };
    body.querySelector('#rv-b').oninput=e=>{ b=Math.max(1,Math.min(n,parseInt(e.target.value,10)||1)); };
    body.querySelector('#rv-add').onclick=async()=>{ vib(8); if(b<a) b=a; if(await T.addReview(si,a,b)) draw(); };
    body.querySelectorAll('.rv-i').forEach(el=>{
      const id=el.dataset.id; const upd=f=>{ const L=rvAll(); const x=L.find(z=>z.id===id); if(!x) return; f(x,L); rvSave(L); vib(8); draw(); };
      const set=(x,lvl)=>{ x.lvl=Math.max(0,Math.min(INTV.length-1,lvl)); x.due=lk(addDays(new Date(),INTV[x.lvl])); };
      const q=s=>el.querySelector(s);
      if(q('.ez')) q('.ez').onclick=()=>upd(x=>set(x,x.lvl+1));
      if(q('.md')) q('.md').onclick=()=>upd(x=>set(x,x.lvl));
      if(q('.hd')) q('.hd').onclick=()=>upd(x=>{ x.lvl=0; x.due=lk(addDays(new Date(),1)); });
      if(q('.rm')) q('.rm').onclick=async()=>{ if(await T.ask('حذف هذا المقطع من المراجعة؟')) upd((x,L)=>{ L.splice(L.indexOf(x),1); }); };
      if(q('.ls')) q('.ls').onclick=async()=>{ const x=rvAll().find(z=>z.id===id); if(!x) return; leave(); try{ __hzSel={si:x.s,from:x.a,to:x.b}; const rw=x.riw==='warsh'?'warsh':'hafs'; await hzLoad(rw); hzStart(x.s,x.a,x.b,Object.assign(hzCfg(),{riw:rw},x.wrec?{wrec:x.wrec}:{})); }catch(e){ toast('تعذّر التشغيل — يحتاج اتصالًا',3000); } };
    });
  };
  draw();
}};

/* ============ تذكيراتي (التطبيق الأصليّ) ============ */
const remGet = () => Object.assign({fast:false, rev:false, mulk:false}, sget('az_tl_rem',{}));
PAGES.rem = { title:'تذكيراتي', render(body){
  const R=remGet(); const native=(typeof isNative==='function') && isNative();
  const sw=(k,t,s)=>'<div class="tl-row"><span>'+t+'<div class="tl-note" style="margin:2px 0 0">'+s+'</div></span><button class="tl-sw'+(R[k]?' on':'')+'" data-k="'+k+'" aria-label="'+t+'"></button></div>';
  const on=['fast','rev','mulk'].filter(k=>R[k]).length; let due=0; try{ due=rvAll().length; }catch(e){}
  const t1=new Date(); t1.setDate(t1.getDate()+1); let tmr='—'; try{ const ev=hEvents(hijri(t1),t1).find(e=>e.k==='fast'||e.k==='white'||e.k==='mt'); if(ev) tmr='غدًا'; }catch(e){}
  body.innerHTML=heroHtml('تذكيراتي','تنبيهاتٌ هادئةٌ تختارها أنت، بلا إلحاح',[[AR(on)+'/3','مفعّلة'],[AR(due),'مقاطعُ في المراجعة'],[tmr,'صيامُ تطوّع']])+
    '<div class="tl-card"><h3>تذكيراتٌ اختياريّة</h3>'+
    sw('fast','تذكير الصيام','مساءَ اليوم السابق: الاثنين والخميس، والأيّام البيض، وتاسوعاء وعاشوراء، وعرفة (الساعة 20:30)')+
    sw('rev','تذكير مراجعة الحفظ','كلَّ مساءٍ الساعة 20:00 إن كان لديك مقاطعُ في المراجعة')+
    sw('mulk','سورة الملك قبل النوم','كلَّ ليلةٍ الساعة 21:30. كان النبيّ ﷺ لا ينام حتى يقرأ «الم تنزيل» و«تبارك الذي بيده الملك» (رواه الترمذي)')+'</div>'+
    '<div class="tl-card"><h3>الجمعة</h3><div class="tl-note" style="margin:0">تذكيراتُ الجمعة (سورة الكهف، والصلاة على النبيّ ﷺ بلا عدد) موجودةٌ في الإعدادات ضمن «التنبيهات».</div></div>'+
    (native?'':'<div class="tl-note">هذه التذكيراتُ تعمل في تطبيق أندرويد؛ ففي الموقع لا يمكن للمتصفّح جدولةُ إشعاراتٍ محلّيّةٍ مضمونة.</div>');
  body.querySelectorAll('.tl-sw').forEach(b=>b.onclick=async()=>{
    const k=b.dataset.k; const R2=remGet(); R2[k]=!R2[k]; sset('az_tl_rem',R2); b.classList.toggle('on',R2[k]); vib(8);
    if(R2[k] && native){ try{ await askNotifPerm(); }catch(e){} }
    try{ scheduleNativeNotifs(); }catch(e){}
    PAGES.rem.render(body);
  });
}};
/* تُستدعى من scheduleNativeNotifs: إشعاراتُ الأيّام القادمة */
T.notifs = function(nowMs, days, nextId){
  const R=remGet(); const out=[]; let id=nextId;
  const base=new Date();
  for(let i=0;i<days;i++){
    const d=addDays(base,i);
    const at=(h,m)=>{ const x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m,0,0); return new Date(lclAt(x).getTime()); };
    if(R.fast && T.hijriOk()){
      const t=addDays(d,1), ev=hEvents(hijri(t),t).find(e=>e.k==='fast'||e.k==='white'||e.k==='mt');
      const a=at(20,30);
      if(ev && a.getTime()>nowMs+60000) out.push({ id:id++, channelId:'reminders', title:'غدًا: '+ev.t, body:'يُستحبّ صيامُه — '+(ev.k==='mt'?'تقبّل الله منك':'نوِ الصيامَ إن شئت'), schedule:{ at:a, allowWhileIdle:true }, smallIcon:'ic_stat_icon', largeIcon:'ic_notif_large' });
    }
    if(R.mulk){ const a=at(21,30);
      if(a.getTime()>nowMs+60000) out.push({ id:id++, channelId:'reminders', title:'سورة الملك قبل النوم', body:'كان النبيّ ﷺ لا ينام حتى يقرأ «الم تنزيل» و«تبارك الذي بيده الملك» (رواه الترمذي)', schedule:{ at:a, allowWhileIdle:true }, smallIcon:'ic_stat_icon', largeIcon:'ic_notif_large' });
    }
    if(R.rev && T.reviewDue){ const a=at(20,0); const any=rvAll().length>0;
      if(any && a.getTime()>nowMs+60000) out.push({ id:id++, channelId:'reminders', title:'مراجعة الحفظ', body:'حان وقتُ مراجعة محفوظك — افتح «مراجعة الحفظ» لترى ما حان موعدُه', schedule:{ at:a, allowWhileIdle:true }, smallIcon:'ic_stat_icon', largeIcon:'ic_notif_large' });
    }
  }
  return out;
};
T.anyReminder = () => { const R=remGet(); return !!(R.fast||R.rev||R.mulk); };


/* ============ الجولة التعريفيّة (أوّل فتح) ============ */
const onbCss=document.createElement('style');
onbCss.textContent=`
.onb{position:fixed; inset:0; z-index:300; background:var(--bg); display:flex; flex-direction:column; padding:calc(env(safe-area-inset-top,0px) + 14px) 22px calc(22px + env(safe-area-inset-bottom,0px));}
.onb .skip{align-self:flex-start; border:1px solid var(--line); background:var(--card); color:var(--text-2); font:inherit; font-size:14.5px; font-weight:700; padding:8px 16px; border-radius:999px; min-height:40px;}
.onb .skip:empty{visibility:hidden;}
.onb .sl{flex:1; min-height:0; overflow-y:auto; display:flex; flex-direction:column; align-items:center; justify-content:safe center; text-align:center; gap:16px; animation:onbIn .35s ease;}
@media (max-height:700px){ .onb .ico{width:80px; height:80px;} .onb .ico svg{width:40px; height:40px;} .onb h2{font-size:22px;} .onb p{font-size:15px; line-height:1.85;} }
@keyframes onbIn{ from{opacity:0; transform:translateY(10px);} to{opacity:1; transform:none;} }
.onb .ico{width:112px; height:112px; border-radius:50%; background:var(--accent-soft,rgba(var(--n-2F9E44,47,158,68),.14)); color:var(--accent); display:flex; align-items:center; justify-content:center;}
.onb .ico svg{width:56px; height:56px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round;}
.onb h2{margin:0; font-size:25px; font-weight:800; color:var(--c-repeat);}
.onb p{margin:0; font-size:16px; line-height:2; color:var(--text); max-width:420px;}
.onb .onb-terms{margin:12px auto 0; text-align:center; font-size:13px; line-height:1.6; color:var(--text-2);} .onb .onb-terms a{color:var(--accent); font-weight:700; padding:8px 2px;}
.onb .dots{display:flex; justify-content:center; gap:8px; margin:6px 0 16px;}
.onb .dots i{width:8px; height:8px; border-radius:50%; background:var(--line);} .onb .dots i.on{background:var(--accent); width:22px; border-radius:6px;}
`;
document.head.appendChild(onbCss);
T.onboard = function(force){
  if(!force && sget('az_onb',false)) return;
  if(document.getElementById('onb')) return;
  const SL=[
    {ic:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>', t:'مرحبًا بك في صلاتي',
     p:'لا حسابَ ولا إعلانات. في أسفل الشاشة خمسةُ أزرار: «الأذان» و«القرآن» و«الاستماع» و«الأذكار» و«القائمة» التي تفتح بقيّةَ الصفحات والإعدادات. سنمرّ سريعًا على كلّ شيء.'},
    {ic:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', t:'مواقيت الصلاة والأذان',
     p:'صفحةُ «الأذان» أوّلُ ما تراه: فعِّل موقعك فيها ليُحسب لك وقتُ كلّ صلاة حسب مدينتك، مع عدٍّ تنازليٍّ للصلاة القادمة. وفي تطبيق أندرويد يُرفَع الأذانُ في وقته حتى والتطبيقُ مغلق، وتختار من «المؤذّنون» مؤذّنًا لكلّ صلاة. ضغطتان على زرّ القفل توقفان الأذان، و«تجربة حقيقيّة بعد دقيقتين» تطمئنك أنّه يعمل وهاتفك مقفل.'},
    {ic:'<svg viewBox="0 0 24 24"><path d="M2 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/></svg>', t:'القرآن',
     p:'مصحفُ المدينة برواية ورش أو حفص، ومعه مصحفٌ ملوَّنٌ بأحكام التجويد (حفص والأرديّ) من القائمة. المسْ أيَّ آيةٍ يتجلَّ لك شرحُها من التفسير الميسّر، والمسْ رقمَها يُحفَظْ موضعُك — للتلاوة، أو للحفظ إن اخترتَه من الإعدادات — فتعود إليه متى شئت. وفيه البحثُ عن سورةٍ أو كلمة، و«تمرير للقراءة» يمضي بالصفحة معك.'},
    {ic:'<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/></svg>', t:'الاستماع',
     p:'تلاواتٌ بأصوات قرّاء كثيرين، مع إمكان تنزيل السور للاستماع دون إنترنت. ومن اسم القسم في أعلى الصفحة تنتقل إلى: التحفيظ، والسيرة النبوية، وقصص الأنبياء، والأحاديث الصحيحة، ودروس الدعاة.'},
    {ic:'<svg viewBox="0 0 24 24"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>', t:'التحفيظ ومراجعته',
     p:'اختر سورةً ومقطعًا ورواية (ورش أو حفص) فتتكرّر الآيات لتحفظها. وبطريقة «ردِّد وقارِن» يُسجَّل صوتُك على جهازك ثم يُعاد عليك لتقارنه بالقارئ. ومن «مراجعة الحفظ» تراجع ما حفظتَه مراجعةً متباعدة. وهذا لا يغني عن معلّمٍ يسمع قراءتك.'},
    {ic:'<svg viewBox="0 0 24 24"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/></svg>', t:'الأذكار والمسبحة',
     p:'أذكار الصباح والمساء والصلاة والنوم والمرض وغيرها في 16 قسمًا، مع «فضل الذكر»، وتُفتح الصفحةُ على أذكار وقتك. و«العرض المتتالي» يعرض الذكرَ كبيرًا ويعدّه بلمسة ثم ينتقل وحدَه. وفي «المسبحة» أذكارٌ صحيحةٌ بمصادرها وفضلها، وعدّادٌ ليومك ومجموعك.'},
    {ic:'<svg viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 8h7"/><path d="M8 12h7"/></svg>', t:'الفقه والثقافة الإسلاميّة',
     p:'الفقه المبسّط: الطهارة والصلاة وفقه النساء والصيام والزكاة والحجّ، مع التنبيه على مواضع الخلاف. وفيه «اختبار الثقافة الإسلاميّة»، و«وصايا النبي ﷺ». وهو عرضٌ تعليميّ لا يغني عن سؤال أهل العلم.'},
    {ic:'<svg viewBox="0 0 24 24"><path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5"/></svg>', t:'التجويد والوقف وأبواب الخير',
     p:'«تعلّم التجويد»: درسٌ في النون الساكنة والتنوين بحفص وورش مع استماع وترديد. و«الوقف والابتداء»: أين تقف وأين تبدأ. و«أبواب الخير»: أعمالٌ بسيطة تعملها يومًا بيوم وتسجّل أنّك فعلتَها. و«الأحاديث القدسية الصحيحة» من البخاري ومسلم. وكلّها في «القائمة».'},
    {ic:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/></svg>', t:'أدوات المسلم',
     p:'«يومي» لمتابعة صلواتك وأذكارك وقراءتك، و«صلواتي» بإحصاء كلّ صلاة، و«سجلّ القراءة» لما قرأتَ ومتى، و«اختبر حفظك»، و«وقتي»، والقِبلة، والتقويم الهجريّ، والصيام، و«مؤقّت النوم»، و«تذكيراتي». كلُّه على هاتفك وحدَه، وتجده في «القائمة».'},
    {ic:'<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>', t:'شارِك الخير',
     p:'من أيّ ذكرٍ أو آيةٍ أو بابٍ في الفقه: «أرسِل لصديق» برابطٍ يفتح التطبيقَ عنده على الموضع نفسِه، أو صورةً أو ملفَّ PDF. وتحدَّ أصدقاءك في اختبار الثقافة الإسلاميّة. «مَن دلَّ على خيرٍ فله مثلُ أجرِ فاعلِه» (رواه مسلم).'},
    {ic:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>', t:'الإعدادات وخصوصيّتك',
     p:'من «الإعدادات»: الرواية، وحجمُ الخطّ ولونُ القرآن، والخلفيّة، والأذان وتذكيراتك. المصحفُ والأذكارُ والأدواتُ تعمل دون إنترنت، والاستماعُ يحتاجه إلا ما نزّلتَه، وتقدّمُك محفوظٌ على هاتفك. ويمكنك إعادة هذه الجولة من «القائمة ← الجولة التعريفيّة».'},
  ];
  let i=0; const el=document.createElement('div'); el.className='onb'; el.id='onb'; document.body.appendChild(el);
  const done=()=>{ sset('az_onb',true); el.remove(); };
  const draw=()=>{
    const x=SL[i];
    el.innerHTML='<div class="onb-hd"><div class="onb-ht"><b>الجولة التعريفيّة</b><span>'+AR(i+1)+' / '+AR(SL.length)+'</span></div><button class="skip" id="onb-skip">'+(i<SL.length-1?'تخطَّ':'')+'</button></div>'+
      '<div class="sl"><div class="ico">'+x.ic+'</div><h2>'+x.t+'</h2><p>'+x.p+'</p></div>'+
      '<div class="dots">'+SL.map((_,k)=>'<i'+(k===i?' class="on"':'')+'></i>').join('')+'</div>'+
      '<button class="tl-btn" id="onb-next" style="margin-top:0">'+(i<SL.length-1?'التالي':'ابدأ')+'</button>'+
      (i===0?'<p class="onb-terms"><span>باستعمالك التطبيقَ فأنت توافق على</span> <a href="terms.html">شروط الاستعمال</a></p>':'');
    el.querySelector('#onb-skip').onclick=done;
    el.querySelector('#onb-next').onclick=()=>{ vib(6); if(i<SL.length-1){ i++; draw(); } else done(); };
  };
  draw();
  /* التقليبُ بالإصبع كالأزرار (طلبُ فريد، 13 ديسمبر 2026) */
  if(typeof swipeNav==='function') swipeNav(el, ()=>{ if(i<SL.length-1){ i++; draw(); } }, ()=>{ if(i>0){ i--; draw(); } });
};

})();
