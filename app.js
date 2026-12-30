
/* سجلُّ أخطاءٍ على الجهاز وحدَه (المراجعة الشاملة، 12 ديسمبر 2026): آخرُ 30 خطأ في az_errlog،
   لا يُرسَل إلى أيّ مكان، ويُعرَض من الإعدادات ← «سجلّ الأخطاء» ليُنسخ عند الشكوى. */
(function(){
  function errLog(msg){
    try{
      const a=JSON.parse(localStorage.getItem('az_errlog')||'[]');
      a.push({t:Date.now(), m:String(msg).slice(0,300)}); while(a.length>30) a.shift();
      localStorage.setItem('az_errlog', JSON.stringify(a));
    }catch(e){}
  }
  window.addEventListener('error', e=>{ errLog((e.message||'error')+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||0)+':'+(e.colno||0)); });
  window.addEventListener('unhandledrejection', e=>{ const r=e.reason; errLog('promise: '+((r&&r.message)||r)); });
})();

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const AR = n => String(n);
const todayKey = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };   // اليومُ المحلّيّ لا UTC
function vibrate(ms){ try{ navigator.vibrate && navigator.vibrate(ms); }catch(e){} }

const store = {
  get(k,d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v);}catch(e){return d;} },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};

/* حاسبةُ الزكاة حُذفت: تُمحى أرقامُها المحفوظةُ سابقًا من الجهاز */
try{ localStorage.removeItem('az_zakat'); }catch(e){}
/* ---------- settings ---------- */
/* الخطُّ المغربيُّ لورشٍ وحدَها: هو خطُّها الأصيل. وحفصٌ بخطّ مصحف الملك
   فهد وحدَه — إذ لا يرسم المغربيُّ رموزَ حفص كما هي: الفاءُ نقطتُها تحتها،
   والقافُ نقطةٌ واحدة، وسكونُ حفص (رأسُ الخاء) لا مِحرفَ له فيه أصلًا. */
const SETTINGS_DEFAULTS = { riwaya:'warsh', bg:'soft', font:'1.1', notif:true, salat:true, adhan:true, duaFont:'scheh', wirdAmount:'lines4', quranScale:1.2, reciter:'ghamdi', quranColor:'g5', autoReadLevel:1.6, bgPicked:false };
/* هل للتطبيق إعداداتٌ محفوظةٌ من قبل؟ يُسأل قبل الدمج، ويُبنى عليه في
   ترقية ‎__d12‎: من كان يستعمل التطبيقَ لا يُغيَّر عليه لونُه. */
const __hadSettings = store.get('az_settings', null) !== null;
const settings = Object.assign({}, SETTINGS_DEFAULTS, store.get('az_settings', {}));
// migration unique: ورش devient la rivaya par défaut, zoom Coran 140%
if(!settings.__d2){ settings.__d2=1; settings.riwaya='warsh'; if(!settings.quranScale || settings.quranScale==1) settings.quranScale=1.4; store.set('az_settings', settings); }
// ترقية: اللون الأزرق الغامق افتراضيًّا لخطّ القرآن
if(!settings.__d3){ settings.__d3=1; settings.quranColor='navy'; store.set('az_settings', settings); }
// ترقية: خطّ النسخ افتراضيًّا لرواية حفص (بدل المغربي)
if(!settings.__d4){ settings.__d4=1; store.set('az_settings', settings); }
// ترقية: تفعيل تذكير الأذكار والصلاة على النبي ﷺ افتراضيًّا
if(!settings.__d5){ settings.__d5=1; settings.notif=true; settings.salat=true; store.set('az_settings', settings); }
// ترقية: الأزرق المتوسّط (بين الفاتح والغامق) افتراضيًّا لخطّ القرآن
if(!settings.__d6){ settings.__d6=1; settings.quranColor='blue2'; store.set('az_settings', settings); }
// ترقية: رواية ورش (بالخط المغربي) هي الافتراضية للعرض والكتابة
if(!settings.__d9){ settings.__d9=1; settings.riwaya='warsh'; store.set('az_settings', settings); }
// ترقية: فصلُ علامة القراءة اليدويّة عن موضع التمرير المحفوظ تلقائيًّا
if(!settings.__d10){ settings.__d10=1;
  if(settings.mushafPos && settings.mushafPos.ai!=null) settings.mushafMark={ ai: settings.mushafPos.ai };
  store.set('az_settings', settings); }
// ترقية: «زيتوني غامق» أُبدل بـ«زيتوني فاتح»، فمن كان اختاره يُنقل إليه
if(settings.bg==='olive'){ settings.bg='sagelite'; store.set('az_settings', settings); }
// ترقية: سرعةُ التمرير الافتراضيّة ‎1.6‎ بخطوات ‎0.1‎ (كانت ‎1.75‎ بخطوات ‎0.25‎)
if(!settings.__d11){ settings.__d11=1; settings.autoReadLevel=1.6; store.set('az_settings', settings); }
/* ترقية: اللونُ يتبع وضعَ الهاتف في أوّل فتحةٍ ما لم يختر المستخدمُ لونًا.
   ومن كان يستعمل التطبيقَ من قبلُ يُعدُّ مختارًا، فلا يُقلَب عليه لونُه
   فجأةً — ولو كان هاتفُه ليليًّا. والاختيارُ اليدويُّ يعلو دائمًا. */
if(!settings.__d12){ settings.__d12=1; settings.bgPicked = __hadSettings; store.set('az_settings', settings); }
/* ترقية: حجمُ الكتابة 120٪ افتراضًا (كان 100٪). ومن كان على القياس القديم
   نُقل إليه، ومن اختار حجمًا غيرَه تُرك على اختياره. */
if(!settings.__d13){ settings.__d13=1;
  if(String(settings.font)==='1') settings.font='1.2';
  store.set('az_settings', settings); }
/* ترقية: القارئُ الافتراضيُّ سعد الغامدي (كان سعود الشريم). من كان على
   الافتراضيّ القديم نُقل إليه، ومن اختار غيرَه تُرك على اختياره. */
if(!settings.__d14){ settings.__d14=1;
  if(settings.reciter==='shur') settings.reciter='ghamdi';
  store.set('az_settings', settings); }

/* ترقية: لونُ خطّ القرآن الافتراضيُّ زمرّديٌّ عميق (كان أزرق). يُنقَل إليه من كان على اللون القديم الافتراضيّ
   أو على أيّ لونٍ لم يختره يدويًّا؛ ويظلّ حرًّا في تغييره من الإعدادات بعد ذلك. */
if(!settings.__d15){ settings.__d15=1; settings.quranColor='g3'; store.set('az_settings', settings); }

/* ترقية (أمرٌ من فريد، 16 أكتوبر 2026): لونُ خطّ القرآن الافتراضيُّ أغمقُ زمرّديٍّ في التطبيق (g4 = #063D30). من كان على الافتراضيّ السابق (g3) نُقل إليه، ومن اختار لونًا آخرَ يدويًّا تُرك على اختياره. */
if(!settings.__d17){ settings.__d17=1; if(!settings.quranColor||settings.quranColor==='g3') settings.quranColor='g4'; store.set('az_settings', settings); }

/* ترقية (أمرٌ من فريد، 16 أكتوبر 2026): لونُ خطّ القرآن ثلاثةٌ فقط: زمرّديّ غامق (الافتراضيّ) وأزرق غامق جدًّا وأسود. من كان على لونٍ محذوف نُقل إلى أقربِ ما بقي: الأزرق ← الأزرق الغامق، والزمرّديّات ← الزمرّديّ الغامق. */
if(!settings.__d18){ settings.__d18=1; const q=settings.quranColor; if(q==='blue'||q==='blue2') settings.quranColor='navy'; else if(/^g[123]$/.test(q||'')) settings.quranColor='g4'; store.set('az_settings', settings); }
/* __d19 (أمرٌ من فريد، 17 أكتوبر 2026): الافتراضيّ الجديد — القرآن 120٪ والأذكار 110٪. يُنقَل من بقي على الافتراضيّ السابق (140٪ و120٪) ويُترَك من اختار حجمًا آخرَ */
if(!settings.__d19){ settings.__d19=1; if(parseFloat(settings.quranScale)===1.4) settings.quranScale=1.2; if(String(settings.font)==='1.2') settings.font='1.1'; store.set('az_settings', settings); }
/* __d20 (أمرٌ من فريد، 21 أكتوبر 2026): الافتراضيّ الجديد لخطّ القرآن زمرّديٌّ أغمقُ (g5). يُنقَل من بقي على الافتراضيّ السابق (g4)، ويُترَك من اختار navy أو الأسود. */
if(!settings.__d20){ settings.__d20=1; if(!settings.quranColor||settings.quranColor==='g4') settings.quranColor='g5'; store.set('az_settings', settings); }
/* __d22 (اختيارُ فريد، 22 ديسمبر 2026): خطُّ الأذكار الافتراضيّ «شهرزاد». يُنقَل من بقي على الافتراضيّ السابق (plex)، ويُترَك من اختار خطًّا آخر. */
if(!settings.__d22){ settings.__d22=1; if(!settings.duaFont||settings.duaFont==='plex') settings.duaFont='scheh'; store.set('az_settings', settings); }
/* __d21 (أمرٌ من فريد، 15 ديسمبر 2026): المؤذّنون الافتراضيّون لكلّ صلاة، لكلّ من يُحدِّث التطبيقَ مرّةً واحدة (ثم يغيّر من شاء):
   الفجر هاشم السقاف (بأذان الفجر الخاصّ) · الظهر والعصر محمد العمراني · المغرب وديع اليمني · العشاء هاشم السقاف */
if(!settings.__d21){ settings.__d21=1; settings.adhanVoice='saqqaf';
  settings.adhanVoiceBy={fajr:'saqqaf', dhuhr:'amrani', asr:'amrani', maghrib:'wadee', isha:'saqqaf'}; store.set('az_settings', settings); }

/* ترقية: الخلفيّاتُ ثلاثٌ فقط (أبيض، ورقي، أسود). من كان على خلفيّةٍ محذوفةٍ نُقل إلى الورقيّ الافتراضيّ. */
if(!settings.__d16){ settings.__d16=1; if(!['white','soft','sepia','dark','deep'].includes(settings.bg)) settings.bg='sepia'; store.set('az_settings', settings); }

/* __d23 (أمرٌ من فريد، 23 ديسمبر 2026): الليليّ الافتراضيّ هو الأسود، و«ليل هادئ» اختياريّ. 2.0.206 كان يحفظ «ليل هادئ» وحدَه عند التبديل، فيُعاد مرّةً واحدة. */
if(!settings.__d23){ settings.__d23=1; if(settings.bgNight==='deep') delete settings.bgNight; if(settings.bg==='deep') settings.bg='dark'; store.set('az_settings', settings); }

/* مصحفُ المدينة بورش تلقائيًّا في صفحة القرآن (أمرٌ من فريد، 30 ديسمبر 2026): riwDef هو ما يفتح به القرآنُ دائمًا (ورش، ولا يغيّره إلا
   اختيارُ «الرواية» في الإعدادات). والملوّنُ والأرديُّ وحفصٌ من القائمة أو من زرّ الصفحة زيارةٌ: يعود بعدها زرُّ «القرآن» إلى riwDef.
   ‏az_mview: الجلسةُ نفسُها (العودةُ من صفحةٍ مستقلّة أو إعادةُ التحميل) فلا يُقطَع على القارئ. */
if(!settings.__d24){ settings.__d24=1; settings.riwDef='warsh'; store.set('az_settings', settings); }
const riwDef=()=> settings.riwDef==='hafs' ? 'hafs' : 'warsh';
const mushafAway=()=> settings.riwaya!==riwDef() || settings.tjQ===true || settings.nstQ===true;
(function(){
  let same=false; try{ same=!!sessionStorage.getItem('az_mview'); sessionStorage.setItem('az_mview','1'); }catch(e){}
  if(same || !mushafAway()) return;
  const old=settings.riwaya==='warsh'?'warsh':'hafs';
  for(const k of ['mushafMark','hifzMark','mushafPos']){ const m=settings[k]; if(m && m.ai!=null && !m.riw) m.riw=old; }   // قبل التبديل: على أيّ روايةٍ وُضعت
  settings.riwaya=riwDef(); settings.tjQ=false; settings.nstQ=false; store.set('az_settings', settings);
})();

const BG_COLORS = { white:'#F2F2F7', soft:'#F6F3EB', sepia:'#EFE6D4', dark:'#121212', deep:'#0B1D18' };
/* خلفيّتا «أبيض لطيف» و«ليل هادئ» تتبعان لونَ التطبيق */
const bgColor = b => (window.TH && (b==='soft' ? TH.bg() : b==='deep' ? TH.deep() : '')) || BG_COLORS[b] || '#EFE6D4';
const BG_LIST = [
  {id:'white',  name:'أبيض',  c:'#F2F2F7'},
  {id:'soft',   name:'أبيض لطيف', c:'#F6F3EB'},
  {id:'sepia',  name:'ورقي',  c:'#EFE6D4'},
  {id:'dark',   name:'أسود',  c:'#121212'},
  {id:'deep',   name:'ليل هادئ', c:'#0B1D18'},
];
/* النهاريّ والليليّ والتلقائيّ (طلبُ فريد، 23 ديسمبر 2026): التلقائيّ يتبع وضعَ الهاتف حيًّا، وهو الافتراضيّ لمن لم يختر لونًا بنفسه؛ ومن اختار بقي على اختياره.
   settings.bg هو الظاهرُ الآن دائمًا (تقرؤه الصفحاتُ المستقلّة)، وbgDay/bgNight ما يُستعمل لكلّ وضع. */
const __darkMQ = (window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null);
let __sysNight=null;                                       // من أندرويد نفسِه إن وُجد (AdhanPlugin.systemNight)، وإلّا فمن المتصفّح
const isNightBg = b => b==='dark' || b==='deep';
const sysNight = () => __sysNight!=null ? __sysNight : !!(__darkMQ && __darkMQ.matches);
const bgAuto = () => settings.bgAuto!==undefined ? !!settings.bgAuto : !settings.bgPicked;
function systemBg(){ return sysNight() ? (settings.bgNight||'dark') : (settings.bgDay||'soft'); }
function syncBgWithSystem(){
  if(!bgAuto()) return false;
  const want=systemBg();
  if(settings.bg===want) return false;
  settings.bg=want; saveSettings(); applyBg();
  try{ renderSwatches(); }catch(e){}
  return true;
}
function askSysNight(){
  let P=null; try{ P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Adhan; }catch(e){}
  if(P && P.systemNight) P.systemNight().then(r=>{ if(r && typeof r.night==='boolean') __sysNight=r.night; syncBgWithSystem(); try{ paintBgMode(); }catch(e){} }).catch(()=>{ syncBgWithSystem(); });
  else { syncBgWithSystem(); try{ paintBgMode(); }catch(e){} }
}
if(__darkMQ){
  const on = ()=>{ try{ askSysNight(); }catch(e){} };
  if(__darkMQ.addEventListener) __darkMQ.addEventListener('change', on);
  else if(__darkMQ.addListener) __darkMQ.addListener(on);
}
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) try{ askSysNight(); }catch(e){} });
setTimeout(()=>{ try{ askSysNight(); }catch(e){} }, 400);
if(bgAuto() && settings.bg!==systemBg()){ settings.bg = systemBg(); try{ store.set('az_settings', settings); }catch(e){} }
/* m: day | night | auto */
function setBgMode(m){
  if(isNightBg(settings.bg)) settings.bgNight=settings.bg; else settings.bgDay=settings.bg;
  settings.bgPicked=true; settings.bgAuto = m==='auto';
  settings.bg = m==='auto' ? systemBg() : m==='night' ? (settings.bgNight||'dark') : (settings.bgDay||'soft');
  saveSettings(); applyBg(); renderSwatches();
}
/* اختيارُ لونٍ بعينه: يصير لونَ وضعه؛ وإن خالف وضعَ الهاتف الآن أُوقف التلقائيّ ليُرى ما اختاره */
function pickBg(id){
  const auto=bgAuto() && isNightBg(id)===sysNight();
  if(isNightBg(id)) settings.bgNight=id; else settings.bgDay=id;
  settings.bg=id; settings.bgPicked=true; settings.bgAuto=auto; saveSettings(); applyBg(); renderSwatches();
}
const BGM=[['day','نهاري','<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'],
  ['night','ليلي','<path d="M20 14.3A8.3 8.3 0 1 1 9.7 4a6.6 6.6 0 0 0 10.3 10.3z"/>'],
  ['auto','تلقائي','<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6"/><path d="M12 7.5a4 4 0 0 0 0 8z" fill="currentColor"/><circle cx="12" cy="11.5" r="4"/>']];
function paintBgMode(){
  const cur=bgAuto() ? 'auto' : isNightBg(settings.bg) ? 'night' : 'day';
  $$('.bgm').forEach(w=>{
    if(!w.childElementCount) w.innerHTML='<div class="bgm-s" role="group" aria-label="وضع العرض">'+BGM.map(x=>'<button type="button" data-bgm="'+x[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+x[2]+'</svg><span>'+x[1]+'</span></button>').join('')+'</div><p class="bgm-n"></p>';
    w.querySelectorAll('[data-bgm]').forEach(b=>{ const on=b.dataset.bgm===cur; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
    w.firstElementChild.style.setProperty('--i', BGM.findIndex(x=>x[0]===cur));
    const n=w.querySelector('.bgm-n'), tx=cur!=='auto' ? '' : sysNight() ? 'يتبع هاتفَك: هو الآن في الوضع الليليّ' : 'يتبع هاتفَك: هو الآن في الوضع النهاريّ'; if(n.__t!==tx+settings.lang){ n.__t=tx+settings.lang; n.textContent=tx; n.hidden=!tx; }
  });
}
document.addEventListener('click', e=>{ const b=e.target.closest && e.target.closest('[data-bgm]'); if(!b) return; vibrate(6); setBgMode(b.dataset.bgm); });
/* لونُ التطبيق (theme.js؛ طلبُ فريد، 23 ديسمبر 2026): الافتراضيّ الزمرّديّ والذهبيّ، والبقيّةُ من الإعدادات */
const thc = h => window.TH ? TH.c(h) : h;
syncThemeQuran();
function applyTheme(id){ if(!window.TH) return; if(id!==undefined){ settings.theme=id; saveSettings(); } TH.set(settings.theme); applyBg();
  if(id!==undefined){ syncThemeQuran(); applyQuranColor(); try{ syncSeg('#qcolor-seg','quranColor'); }catch(e){} qcTitles(); try{ paintVoiceRow(); }catch(e){} try{ if(__qbCard){ __qbCard.off(); __qbCard=null; } paintQiblaCard(geoStore()); }catch(e){} } }
/* «كريميّ وورديّ»: يتبعه لونُ كتابة القرآن (طلبُ فريد، 23 ديسمبر 2026). عند اختياره يصير لونُ القرآن لونَ الثيم، ويُحفَظ اختيارُه السابق
   فيعود إليه إن ترك هذا اللون؛ وإن اختار أثناءه لونًا آخر للقرآن بقي على ما اختار. لونٌ فقط، لا حرفَ يتغيّر. */
function syncThemeQuran(){
  if(!window.TH || !TH.q) return; const on=TH.q();
  if(on && !settings.__qcTh){ settings.__qcTh=settings.quranColor||'g5'; settings.quranColor='g5'; store.set('az_settings', settings); }
  else if(!on && settings.__qcTh){ if(settings.quranColor==='g5'||settings.quranColor==='g4') settings.quranColor=settings.__qcTh; delete settings.__qcTh; store.set('az_settings', settings); }
}
function qcTitles(){ const q=!!(window.TH&&TH.q&&TH.q()), t={g4:q?'ورديّ غامق':'زمرّديّ غامق', g5:q?'كاكاو':'زمرّديّ أغمق'};
  for(const k in t){ const b=document.querySelector('#qcolor-seg [data-r="'+k+'"]'); if(b) b.title=t[k]; } }
function renderThemes(){
  const w=$('#theme-swatches'); if(!w || !window.TH) return; const cur=TH.get();
  w.innerHTML=TH.list().map(t=>'<button type="button" class="swatch th'+(t.id===cur?' on':'')+'" data-th="'+t.id+'" aria-pressed="'+(t.id===cur)+'"><span class="dot" style="--a:'+t.c1+';--b:'+t.c2+'"></span><span class="lbl">'+t.name+'</span></button>').join('');
}
function applyBg(){
  const b = settings.bg || 'white';
  /* «أبيض لطيف» (soft): هو الأبيضُ بقواعده كلّها، بخلفيّةٍ وبطاقاتٍ أدفأ قليلًا (data-bgs) */
  document.documentElement.setAttribute('data-bg', b==='soft' ? 'white' : b==='deep' ? 'dark' : b);
  if(b==='soft' || b==='deep') document.documentElement.setAttribute('data-bgs',b); else document.documentElement.removeAttribute('data-bgs');
  const mc = $('meta[name=theme-color]'); if(mc) mc.setAttribute('content', bgColor(b));
  /* أيقوناتُ شريطَي الحالة والتنقّل (أندرويد): فاتحةٌ على الأسود، داكنةٌ على الأبيض والورقيّ —
     تتبع خلفيّةَ التطبيق لا وضعَ النظام، وإلا اختفت الساعةُ على خلفيّةٍ من لونها. */
  try{ const SB=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.SystemBars;
    if(SB&&SB.setStyle) SB.setStyle({style: (b==='dark'||b==='deep')?'DARK':'LIGHT'}).catch(()=>{}); }catch(e){}
}
/* المدى أوسعُ من ذي قبل: لمّا صار التكبيرُ للنصّ المقروء وحدَه — لا
   للعناوين والأزرار — أمكن أن يبلغ الضِّعفَ ونصفًا بلا أن تنكسر الشاشة. */
const T_MIN=0.8, T_MAX=2.5, T_STEP=0.1;
function applyFont(){
  let t=parseFloat(settings.font)||1; t=Math.min(T_MAX,Math.max(T_MIN,t));
  document.documentElement.style.setProperty('--tscale', t);
  const pct=Math.round(t*100)+'%';
  /* الأشرطةُ كلُّها تعرض النسبةَ نفسَها، فأيُّها ضُغط تبِعه سائرُها */
  document.querySelectorAll('.tzoom .tz-val').forEach(v=> v.textContent=pct);
  document.querySelectorAll('.tzoom .tz-minus').forEach(b=> b.disabled = t<=T_MIN+1e-9);
  document.querySelectorAll('.tzoom .tz-plus').forEach(b=> b.disabled = t>=T_MAX-1e-9);
  try{ qsClearYCache(); }catch(e){}   // تغيّرَ الحجمُ فتغيّرت مواضعُ الآيات
}
function bumpTextScale(delta){
  let t=parseFloat(settings.font)||1;
  t=Math.round((Math.min(T_MAX,Math.max(T_MIN,t+delta)))*100)/100;
  if(t===(parseFloat(settings.font)||1)) return;      // بلغ الطرفَ فلا شيء
  settings.font=t; saveSettings(); applyFont(); vibrate(6);
}
/* مستمعٌ واحدٌ للأشرطة كلِّها بالتفويض — ولو كثرت الصفحات */
document.addEventListener('click', e=>{
  const b = e.target.closest && e.target.closest('.tzoom button'); if(!b) return;
  if(b.classList.contains('tz-plus'))  bumpTextScale( T_STEP);
  if(b.classList.contains('tz-minus')) bumpTextScale(-T_STEP);
});
let __lastWarsh=null;
/* لكلِّ روايةٍ خطُّها لا يُبدَّل: مصحفُ المدينة (المجمع) لكلتيهما. */
function applyHafsFont(){
  // تغيّرت الرواية ⇒ تغيّر الخطُّ ⇒ يلزم إعادة بناء المصحف
  try{
    const now = qIsWarsh();
    if(__lastWarsh!==null && __lastWarsh!==now){
      const body=$('#wird-body');
      if(body && body.dataset.mode==='mushaf'){ __mushafRenderedRiwaya=null; renderMushaf(true); }
      else if(typeof renderWird==='function' && WIRD){ try{ renderWird(); }catch(e){} }
      try{ renderAzkar(); }catch(e){}
    }
    __lastWarsh=now;
  }catch(e){}
  applyQFont();
}
function applyQuranColor(){
  const c = settings.quranColor||'normal';
  document.body.classList.remove('qc-blue','qc-blue2','qc-navy','qc-g1','qc-g2','qc-g3','qc-g4','qc-g5','qc-brown');
  if(/^g[1-5]$/.test(c)) document.body.classList.add('qc-'+c);
  if(c==='blue')  document.body.classList.add('qc-blue');
  else if(c==='blue2') document.body.classList.add('qc-blue2');
  else if(c==='navy')  document.body.classList.add('qc-navy');
  else if(c==='brown') document.body.classList.add('qc-brown');
}
const Q_MIN=0.8, Q_MAX=2.2;
function applyQuranScale(){
  let q=parseFloat(settings.quranScale)||1; q=Math.min(Q_MAX,Math.max(Q_MIN,q));
  document.documentElement.style.setProperty('--qscale', q);
  const pct=Math.round(q*100)+'%';
  const v=$('#q-zoom-val'); if(v) v.textContent=pct;
  const qm=$('#q-minus'), qp=$('#q-plus');
  if(qm) qm.disabled = q<=Q_MIN+1e-9; if(qp) qp.disabled = q>=Q_MAX-1e-9;
  paintQPreview();
  try{ qsClearYCache(); }catch(e){}   // تغيّرَ الحجمُ فتغيّرت مواضعُ الآيات
}
/* معاينةُ خطّ القرآن في الإعدادات: من نصّ التطبيق نفسِه وبالرواية المختارة
   (آيةُ الكرسيّ من أذكار ما بعد الصلاة) — لا نصٌّ يُكتب باليد، فالخطُّ
   المغربيُّ لا يرسم ترميزَ حفص، وخطُّ حفص لا يرسم ترميزَ ورش. */
function paintQPreview(){
  const el=$('#q-preview'); if(!el) return;
  try{
    const z=(window.AZKAR && AZKAR.baad || []).find(x=>x.quran && x.hafs && x.warsh); if(!z) return;
    const raw=(settings.riwaya==='warsh' ? z.warsh : z.hafs).split('\n').pop().replace(/[﴿﴾]/g,'');
    const pv=raw.split(/\s+/).slice(0,6).join(' '); el.textContent=qAz({warsh:pv, hafs:pv});
  }catch(e){}
}
function bumpQuranScale(delta){
  let q=parseFloat(settings.quranScale)||1;
  q=Math.round((Math.min(Q_MAX,Math.max(Q_MIN,q+delta)))*100)/100;
  settings.quranScale=q; saveSettings(); applyQuranScale(); vibrate(6);
}
const DUA_FONTS=['scheh','plex','naskh','kufi','cairo','tajawal','ruqaa'];
function applyDuaFont(){
  DUA_FONTS.forEach(f=> document.body.classList.remove('dfont-'+f));
  if(!DUA_FONTS.includes(settings.duaFont)) settings.duaFont='scheh';      // «مغربي» حُذف (22 ديسمبر 2026)
  document.body.classList.add('dfont-'+settings.duaFont);
}
/* مصحفُ روايةِ المستخدم وخطُّه يُنزَّلان بهدوءٍ بعد الإقلاع (المراجعة الشاملة، 12 ديسمبر 2026):
   لم يعد المصحفان يُخزَّنان عند التثبيت (sw.js)، فيُطلب هنا ملفُّ الرواية المختارة وحدَها
   فيخزّنه العاملُ الخدميّ ويبقى القرآنُ عاملًا دون إنترنت. الملفّاتُ تُطلب كما هي، لا يُمَسّ منها شيء. */
function prefetchQuran(){
  try{
    if(isNative() || !navigator.serviceWorker || !navigator.serviceWorker.controller) return;
    const c=navigator.connection; if(c && c.saveData) return;
    const k=settings.riwaya+(kfOn()?'n':''); prefetchQuran.done=prefetchQuran.done||{}; if(prefetchQuran.done[k]) return; prefetchQuran.done[k]=1;
    const files=[wirdFile(), quranFontFile().u]; if(kfOn()) files.push('wird_'+(settings.riwaya==='warsh'?'warsh':'hafs')+'_kf.js');
    files.forEach(f=> fetch(f).catch(()=>{}));
  }catch(e){}
}
/* الصفحاتُ المستقلّة والفقهُ والاختبارُ دون إنترنت (13 ديسمبر 2026): لا تُخزَّن عند التثبيت
   كي يبقى خفيفًا، فتُنزَّل هنا بهدوءٍ بعد دقيقةٍ من الإقلاع، ملفًّا بعد ملفّ، وما كان في المخزن لا يُطلَب.
   ليس في التطبيق الأصليّ (ملفّاتُه في الحزمة) ولا مع «توفير البيانات» أو شبكة 2G. */
const PREFETCH_LATER=['waqf.html','khayr.html','qudsi.html','tajweed.html','pagepdf.js',
  'fiqh.js','thabat.js','sunna.js','fadl.js','wasaya.js','quiz.js','quiz2.js','quiz3.js','sharh.js','mutash.js','riwmap.js'];
async function prefetchPages(){
  try{
    if(prefetchPages.done || isNative() || !navigator.serviceWorker || !navigator.serviceWorker.controller || !window.caches) return;
    const c=navigator.connection; if(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType||''))) return;
    prefetchPages.done=1;
    for(const f of PREFETCH_LATER){
      if(document.hidden) await new Promise(r=>setTimeout(r, 5000));
      try{ if(await caches.match(f, {ignoreSearch:true})) continue; }catch(e){}
      try{ await fetch(f); }catch(e){ return; }      /* بلا شبكة: نتوقّف ونحاول في الفتحة التالية */
      await new Promise(r=>setTimeout(r, 1500));
    }
  }catch(e){}
}
/* مصحفُ المدينة (مجمع الملك فهد، الإصدار 3.0 من موقعه) وحدَه للروايتين (أمرا فريد، 22 ديسمبر 2026)، بنصّ المجمع وخطّه:
   - حفص: wird_hafs.js هو نصُّ وثيقة المجمع نفسُه، وخطُّه KFGQPCHafs يرسمه مباشرةً في كلّ الهواتف.
   - ورش: نصُّ المجمع بترميزٍ جديد (Unicode 14) لا يرسمه إلّا خطُّه، فهو في wird_warsh_kf.js، ولا يُفعَّل قبل تحميله؛ والاحتياطُ لمتصفّحٍ
     قديم (KF_OK) أو تعذُّر التحميل نصُّ wird_warsh.js بخطّ المجمع 2.1. لا خطَّ مغربيًّا ولا نسخًا آخرَ للقرآن.
   والفهرسُ واحد: الآيةُ i هنا هي WIRD_WARSH.a[i]، فالعلاماتُ والتفسيرُ والبحثُ كما هي. */
function kfData(riw){ return riw==='warsh' ? window.WIRD_WARSH_KF : null; }
function kfWant(riw){ return riw==='warsh'; }
function kfOn(riw){ riw=(riw||settings.riwaya)==='warsh'?'warsh':'hafs'; return kfWant(riw) && !!kfData(riw); }
function warshNaskh(){ return kfOn('warsh'); }
/* حروفُ ترميز ورش في المجمع من Unicode 14: متصفّحٌ أقدمُ منه يفكّ وصلَ الكلمات، فلا يُفعَّل فيه (وحفص لا يحتاجها) */
const KF_OK=(()=>{ try{ return new RegExp('^\\p{L}\\p{M}$','u').test('\u0870\u08CC'); }catch(e){ return false; } })();
async function loadKf(riw){
  if(!kfWant(riw) || (riw==='warsh' && !KF_OK)) return false;
  if(!kfData(riw)){ try{ await loadScript('wird_'+riw+'_kf.js'); }catch(e){ return false; } }
  return kfOn(riw);
}
/* المصحفُ بالخطّ الأرديّ (نستعليق) — حفص، بنصّ مجمع الملك فهد وخطّه (طلبُ فريد، 24 ديسمبر 2026): settings.nstQ، في صفحة المصحف وحدَها
   (وبطاقةُ التفسير والبحثُ والمشاركةُ بنصّ حفص المعتاد). wird_hafs_nst.js: a النصّ، w علامةُ الوقف فوق رقم الآية، tj الألوان، b البسملة؛ والفهرسُ فهرسُ حفص نفسُه. */
const nstWant=()=> settings.nstQ===true && settings.riwaya!=='warsh';
const nstOn=()=> nstWant() && !!window.WIRD_NST;
const mAya=(i,t)=> nstOn() ? WIRD_NST.a[i] : qAya(i,t);
const mNumW=i=> nstOn() && WIRD_NST.w[i] ? ' data-w="'+WIRD_NST.w[i]+'"' : '';
/* نصُّ الآية المعروض */
function qAya(i, t, riw){ riw=(riw||settings.riwaya)==='warsh'?'warsh':'hafs'; return kfOn(riw) ? kfData(riw).a[i] : qFix(t); }
/* آياتٌ خارج المصحف (الأذكار…): الكلمةُ بترميز التطبيق ← الكلمةُ نفسُها في نصّ المجمع */
function qAz(o){
  const riw=settings.riwaya==='warsh'?'warsh':'hafs', t=qFix(o[riw]);
  if(!kfOn(riw)) return t;
  const X=kfData(riw).x;
  return t.replace(/[^\s﴿﴾]+/g, w=> Object.prototype.hasOwnProperty.call(X,w) ? X[w] : w);
}
function basmalaTxt(sn){
  if(nstOn()) return WIRD_NST.b;
  if(kfOn()){ const K=kfData(settings.riwaya); return K.bx[sn]||K.b; }
  if(settings.riwaya!=='warsh' && (sn===95||sn===97)) return BASMALA.hafs.replace('\u0628\u0650','\u0628\u0651\u0650');   // شدّةُ الباء قبل التين والقدر كما في وثيقة المجمع
  return BASMALA[settings.riwaya]||BASMALA.hafs;
}
function applyQFont(){
  document.body.classList.toggle('tj-on', tjOn());
  document.body.classList.toggle('nst-on', nstOn());
  document.body.classList.toggle('wf-naskh', kfOn('warsh'));
}
let __qfKey='';
const qfKey=()=> settings.riwaya+(kfOn()?'+kf':'')+(tjOn()?'+tj':'')+(nstOn()?'+nst':'');
/* عند تبديل المصحف أو وصول نصّه: يُعاد رسمُ ما يعرض القرآن */
async function setQFont(user){
  const riw=settings.riwaya==='warsh'?'warsh':'hafs';
  if(kfWant(riw) && !(await loadKf(riw)) && settings.riwaya===riw && user){
    showToast(riw==='warsh' && !KF_OK ? 'مصحف المدينة برواية ورش يحتاج تحديث «Android System WebView» في هاتفك' : 'تعذّر تحميل مصحف المدينة — تحقّق من الاتصال ثم أعد المحاولة', 4200);
  }
  if(nstWant() && !window.WIRD_NST){ try{ await loadScript('wird_hafs_nst.js'); }catch(e){} if(!window.WIRD_NST && user) showToast('تعذّر تحميل المصحف بالخطّ الأرديّ — تحقّق من الاتصال', 3600); }
  applyQFont(); const k=qfKey(); if(__qfKey===k) return; const first=!__qfKey; __qfKey=k;
  try{ paintQPreview(); }catch(e){} if(first && !kfOn() && !nstOn()) return;
  try{ prefetchQuran(); }catch(e){}
  try{ const b=$('#wird-body');
    if(b && b.dataset.mode==='mushaf' && WIRD && WIRD.__riwaya===settings.riwaya){ __mushafRenderedRiwaya=null;
      if($('#s-wird').classList.contains('active')) renderMushaf(true); } }catch(e){}
  try{ renderAzkar(); }catch(e){}
  try{ const s=$('#adh-since'); if(s) delete s.dataset.k; }catch(e){}
}
function warshFF(){ return (kfOn('warsh') ? "'KFGQPCWarsh'," : '')+"'KFGQPCWarsh21','AmiriQuran',serif"; }
function applyRiwaya(){
  try{ paintQPreview(); }catch(e){}
  setTimeout(prefetchQuran, 4000);
  document.body.classList.toggle('riw-warsh', settings.riwaya==='warsh');
  document.body.classList.toggle('riw-hafs', settings.riwaya==='hafs');
  applyQFont();
  if(currentTab==='evening'||currentTab==='morning') renderAzkar();
  if(window.__wirdReady){ WIRD=null; if($('#s-wird').classList.contains('active')) qsalHold(async()=>{ openWird({part:true}); await waitFor(()=>mushafReady()||$('#wird-body').dataset.mode==='first', 6000); }, 900); }
  if(typeof syncRiwayaPills==='function') syncRiwayaPills();
  applyQFont();
}
function saveSettings(){ store.set('az_settings', settings); try{ pushSyncSoon(); }catch(e){} }

/* ---------- AZKAR screen ---------- */
/* «لا تترك الصلاة» انتقلت إلى صفحة الفقه، فهي بابُ حكمٍ لا بابُ ذِكر */
const CATS = [
  {id:'fadl',     name:'فضل الذكر',      title:'فضل الذكر'},
  {id:'wasaya',   name:'وصايا النبي ﷺ',  title:'من وصايا النبي ﷺ', hidden:true},   // في القائمة الجانبيّة لا بين أزرار الأذكار
  {id:'morning',  name:'الصباح',        title:'أذكار الصباح'},
  {id:'evening',  name:'المساء',        title:'أذكار المساء'},
  {id:'insalat',  name:'في الصلاة',     title:'أذكار الصلاة'},
  {id:'baad',     name:'بعد الصلاة',    title:'أذكار ما بعد الصلاة'},
  {id:'sleep',    name:'النوم',         title:'أذكار النوم'},
  {id:'wakeup',   name:'الاستيقاظ',     title:'أذكار الاستيقاظ'},
  {id:'dua',      name:'أدعية جامعة',   title:'أدعية جامعة من السنّة'},
  {id:'amma',     name:'أذكار عامّة',   title:'أذكار وأدعية عامّة'},
  {id:'taam',     name:'الطعام والبيت', title:'أذكار الطعام والبيت'},
  {id:'marad',    name:'المرض',         title:'أذكار المرض والألم'},
  {id:'janaza',   name:'الجنازة',       title:'أدعية الجنازة وزيارة القبور'},
  {id:'istiqama', name:'الاستقامة',     title:'أدعية الاستقامة'},
  {id:'shidda',   name:'الامتحان',      title:'أدعية الامتحان والشدّة'},
  {id:'travel',   name:'السفر',         title:'أذكار السفر'},
  {id:'riding',   name:'الركوب',        title:'أذكار الركوب'},
];
const catMeta = id => CATS.find(c=>c.id===id) || CATS[0];
/* الأذكارُ تُفتح على أذكار الوقت (المراجعة الشاملة، المشكلة 7؛ 12 ديسمبر 2026): كانت تُفتح دائمًا على «فضل الذكر».
   بالمواقيت إن وُجدت: من الفجر إلى الظهر الصباح، ومن العصر إلى العشاء المساء، ومن بعد العشاء بساعةٍ إلى الفجر النوم، وما بينها «فضل الذكر».
   وبلا مواقيت بالساعة: 4–12 الصباح، 15–20 المساء، 21–4 النوم. ومن اختار قسمًا بنفسه لا يُغيَّر له قبل 30 دقيقة. */
function azTimeCat(pt, now){
  now=now||new Date();
  try{
    if(pt && pt.fajr && pt.dhuhr && pt.asr && pt.isha){
      if(now>=pt.fajr && now<pt.dhuhr) return 'morning';
      if(now>=pt.asr && now<pt.isha) return 'evening';
      if(now>=new Date(+pt.isha+3600000) || now<pt.fajr) return 'sleep';
      return 'fadl';
    }
  }catch(e){}
  const h=now.getHours();
  if(h>=4 && h<12) return 'morning';
  if(h>=15 && h<20) return 'evening';
  if(h>=21 || h<4) return 'sleep';
  return 'fadl';
}
function azPicked(){ window.__userPickedTime=true; window.__azPickT=Date.now(); }
let currentTab = azTimeCat(null);     // الصفحة الأولى عند الفتح: أذكارُ الوقت (تُصحَّح بالمواقيت حين تُحسب)
function azAutoCat(force){
  if(!force && window.__azPickT && Date.now()-window.__azPickT < 30*60000) return;
  let pt=null; try{ pt=prayerToday; }catch(e){}
  const want=azTimeCat(pt);
  if(want===currentTab) return;
  currentTab=want; window.__userPickedTime=false;
  try{ $$('#time-seg button').forEach(b=>b.classList.toggle('on', b.dataset.t===want)); renderAzkar(); }catch(e){}
}

/* أيقوناتُ أقسام الأذكار (خطوطٌ بسيطة بلون التطبيق) */
const CAT_ICONS={
  fadl:'<path d="M12 3l2.3 4.9 5.2.7-3.8 3.6.9 5.2L12 15l-4.6 2.4.9-5.2-3.8-3.6 5.2-.7z"/>',
  morning:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
  evening:'<path d="M5 17a7 7 0 0114 0"/><path d="M2.5 17h19M12 6v2.5M5.3 9.3l1.6 1.6M18.7 9.3l-1.6 1.6M7 20.5h10"/>',
  insalat:'<circle cx="8" cy="6.5" r="2.2"/><path d="M4.5 19.5h15M6.5 19.5c0-5 .5-9 3.5-9 2.5 0 4 3 6 5.5h3.5"/>',
  dua:'<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.2 4.2 0 0112 7.6a4.2 4.2 0 017.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/><path d="M12 5V2.5"/>',
  taam:'<path d="M3.5 11.5h17a8.5 8.5 0 01-5.5 7.6V20.5H9v-1.4a8.5 8.5 0 01-5.5-7.6z"/><path d="M9 8c-1-1.3 1-2.2 0-3.5M13 8c-1-1.3 1-2.2 0-3.5"/>',
  marad:'<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8v8M8 12h8"/>',
  janaza:'<path d="M7 20.5V9a5 5 0 0110 0v11.5"/><path d="M3.5 20.5h17M10 10.500h4M10 14h4"/>',
  baad:'<path d="M4 20V11.5a8 8 0 0116 0V20"/><path d="M2.5 20h19M12 3.5V2M9.5 20v-4a2.5 2.5 0 015 0v4"/>',
  sleep:'<path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z"/><path d="M16 4h3l-3 3.5h3"/>',
  wakeup:'<path d="M5 18a7 7 0 0114 0"/><path d="M2.5 18h19M12 11V4M9 7l3-3 3 3"/>',
  amma:'<path d="M7 11V5.5a1.5 1.5 0 013 0V11M10 9V4a1.5 1.5 0 013 0v5M13 9.5V5.5a1.5 1.5 0 013 0V13c0 4-2.5 7-6 7s-5.5-2.5-6-5l-1-3.5a1.4 1.4 0 012.6-1L7 13"/>',
  istiqama:'<path d="M12 21V4M7 9l5-5 5 5"/><path d="M5 21h14"/>',
  shidda:'<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8.5 13l2 2 4-4.5"/>',
  travel:'<path d="M10.5 13.5L3 11l1.5-1.5 8 1L17 6c1-1 2.6-1.4 3.2-.8s.2 2.2-.8 3.2L15 13l1 8-1.5 1.5-2.5-7.5-3 3V20l-1.5 1.5-1-3.5-3.5-1L4.5 15.5H7z"/>',
  riding:'<path d="M3 16.5v-3l2-4.5A2 2 0 016.8 8h10.4a2 2 0 011.8 1l2 4.5v3H3z"/><path d="M5.5 13h13"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
};
function buildCats(){
  const seg=$('#time-seg'); seg.innerHTML=''; seg.classList.add('az-grid');
  CATS.forEach(c=>{
    if(c.hidden) return;
    const b=document.createElement('button');
    b.dataset.t=c.id;
    b.innerHTML='<span class="ag-ic"><svg viewBox="0 0 24 24" aria-hidden="true">'+(CAT_ICONS[c.id]||CAT_ICONS.fadl)+'</svg></span><span class="ag-nm"></span>';
    b.querySelector('.ag-nm').textContent=c.name;
    b.classList.toggle('on', c.id===currentTab);
    b.addEventListener('click', ()=>{
      $$('#time-seg button').forEach(x=>x.classList.remove('on'));
      b.classList.add('on'); currentTab=c.id; azPicked(); renderAzkar();
    });
    seg.appendChild(b);
  });
  const m=document.createElement('button'); m.type='button'; m.className='ag-more'; m.id='ag-more';
  m.innerHTML='<span class="ag-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></span><span class="ag-nm"></span>';
  m.addEventListener('click', ()=>{ vibrate(5); azGridSync(!window.__agOpen); });
  seg.appendChild(m); azGridSync(false);
}
/* شبكةُ الأقسام صفّان (سبعةٌ منها الجاري + «كلّ الأقسام») ليظهر أوّلُ ذكرٍ في الشاشة الأولى؛ وتنفتح كلُّها بلمسة وتعود بعد الاختيار */
function azGridSync(open){
  const seg=$('#time-seg'), m=$('#ag-more'); if(!seg||!m) return;
  window.__agOpen=!!open;
  const bs=$$('#time-seg button[data-t]'), N=(innerWidth<=360||innerHeight<=700)?3:7, at=bs.findIndex(b=>b.dataset.t===currentTab);
  bs.forEach((b,i)=>b.classList.toggle('ag-h', !open && !(at>=N ? (i<N-1||i===at) : i<N)));
  seg.classList.toggle('ag-open', !!open);
  m.querySelector('.ag-nm').textContent= open ? 'أقسامٌ أقلّ' : 'كلّ الأقسام';
  m.setAttribute('aria-expanded', open?'true':'false');
}

/* يفتح صفحةً من صفحات الأذكار مباشرةً (ومنها المخفيّة من الأزرار، كالوصايا) */
function showAzkarPage(id){
  currentTab=id; azPicked();
  $$('#time-seg button').forEach(b=>b.classList.toggle('on', b.dataset.t===id));
  renderAzkar();
}

function progressState(){
  const key = 'az_prog_'+todayKey();
  return store.get(key, {});
}
function saveProgress(p){ store.set('az_prog_'+todayKey(), p); }

// أذكار الصباح/المساء: عرض الصحيح من البخاري ومسلم فقط (دون الأدب المفرد أو غيره)
function isSahihayn(s){
  s = s || '';
  return /صحيح البخاري|صحيح مسلم/.test(s)
      || /البخاري\s*[،:(]/.test(s)
      || /البخاري\s*مع/.test(s)
      || /مسلم\s*[،:(]\s*\d/.test(s);
}
/* عدٌّ على مراحلَ في الذكر الواحد (طلبُ فريد، 13 ديسمبر 2026): ذكرٌ نصُّه يجمع أعدادًا — كالتسبيح والتحميد والتكبير عند النوم
   (33 و33 و34) — كان يُعَدّ «مرّةً» واحدة. المراحلُ بياناتٌ هنا فقط: نصُّ الذكر في data.js لا يتغيّر حرفًا،
   والتسمياتُ كلماتٌ منقولةٌ من النصّ نفسِه. والعدُّ المحفوظُ واحدٌ (المجموع)، والمرحلةُ تُحسب منه. */
const AZ_META = {
  sleep_6: {steps:[{w:'سُبْحَانَ اللَّهِ',n:33},{w:'الْحَمْدُ لِلَّهِ',n:33},{w:'اللَّهُ أَكْبَرُ',n:34}]},
  /* نصُّ الحديث: «يفعل ذلك ثلاث مرّات» */
  sleep_1: {count:3},
};
function azMeta(cat, d){
  const m=AZ_META[cat+'_'+d.id]; if(!m) return d;
  const o=Object.assign({}, d);
  if(m.steps){ o.steps=m.steps; o.count=m.steps.reduce((a,s)=>a+s.n,0); }
  if(m.count) o.count=m.count;
  return o;
}
/* المرحلةُ الجاريةُ من عددٍ مُنجَز: {k رقمُ المرحلة، at ما عُدَّ فيها، n عددُها} */
function azStep(d, done){
  let base=0;
  for(let k=0;k<d.steps.length;k++){ const n=d.steps[k].n; if(done<base+n) return {k, at:done-base, n}; base+=n; }
  const k=d.steps.length-1; return {k, at:d.steps[k].n, n:d.steps[k].n};
}
function azStepsLbl(d){ return d.steps.map(s=>AR(s.n)).join(' · '); }
function azStepLine(d, done){
  if(!d.steps) return '';
  if(done>=d.count) return azStepsLbl(d);
  const s=azStep(d, done); return d.steps[s.k].w+' · '+AR(s.at)+' / '+AR(s.n);
}
function azkarList(cat){
  let list = (AZKAR[cat] || []).map(d=>azMeta(cat, d));
  // الصباح/المساء: افتراضيًّا القرآن (آية الكرسي والمعوذات) + الصحيح من البخاري ومسلم،
  // وعند اختيار «جميع الأذكار» تُعرض كاملةً (حصن المسلم).
  if((cat==='morning' || cat==='evening') && (settings.azkarScope||'sahih')!=='all'){
    list = list.filter(d=> d.quran || isSahihayn(d.source));
  }
  return list;
}

/* ---------- صفحاتُ العرض بخطاطات داخل تبويب الأذكار ---------- */
const ARTICLES = {
  fadl:   {src:'fadl.js',   g:'FADL',   sub:'وأثرُه في حياتك اليوميّة',            file:'salaty-fadl'},
  wasaya: {src:'wasaya.js', g:'WASAYA', sub:'وصايا جامعةٌ بنصِّها ومصدرِها',        file:'salaty-wasaya'},
};
const __artLoading={};
function loadArticle(id){
  const a=ARTICLES[id];
  if(window[a.g]) return Promise.resolve(true);
  if(__artLoading[id]) return __artLoading[id];
  __artLoading[id]=new Promise(res=>{
    const s=document.createElement('script'); s.src=a.src;
    s.onload=()=>res(true); s.onerror=()=>res(false);
    document.head.appendChild(s);
  });
  return __artLoading[id];
}
function renderArticle(id){
  const a=ARTICLES[id], meta=catMeta(id);
  /* صفحةٌ مستقلّة (وصايا النبي ﷺ…): بلا تذكيرٍ ولا أدواتٍ ولا تبويبات الأذكار (أمرُ فريد، 6 ديسمبر 2026) */
  { const sec=$('#s-azkar'); if(sec) sec.classList.toggle('az-solo', !!meta.hidden); }
  const wrap=$('#az-list'); if(!wrap) return;
  $('#az-title').textContent=meta.title;
  $('#az-source').textContent=a.sub;
  $('#az-scope').style.display='none';
  $('.progressbar').style.display='none';
  $('.progresslabel').style.display='none';
  { const r=$('#azs-row'); if(r) r.style.display='none'; const u=$('#azs-auto'); if(u) u.style.display='none'; }
  const pgt=$('#pg-time'); if(pgt) pgt.style.display='none';
  if(!window[a.g]){
    wrap.innerHTML='<div class="search-hint">جارٍ التحميل…</div>';
    loadArticle(id).then(ok=>{
      if(currentTab!==id) return;
      if(ok) renderArticle(id);
      else wrap.innerHTML='<div class="search-hint">تعذّر التحميل — أعِد المحاولة.</div>';
    });
    return;
  }
  wrap.classList.toggle('wa-page', id==='wasaya');
  wrap.innerHTML=(id==='wasaya'? wasayaHeadHtml(meta, a) : '')+
    '<div class="fq-card az-fadl">'+window[a.g].map(fqBlock).join('')+
    '<div class="fq-share"><button class="share-btn" id="art-share-btn">'+SHARE_IC+'شارِك هذه الصفحة</button></div>'+
    '</div>';
  waPdfBtns(wrap, meta.title, a.file);
  if(id==='wasaya') wasayaDecor(wrap);
  const sb=$('#art-share-btn');
  if(sb) sb.addEventListener('click', ()=>{
    vibrate(6);
    openShareSheet(()=> cardShotHTML('#az-list .fq-card'), meta.title, a.sub, a.file);
  });
}

/* «وصايا النبي ﷺ» بطراز المسبحة والاختبار (طلبُ فريد، 18 ديسمبر 2026): بطاقةُ تعريفٍ بأرقامٍ تُحسب من الملفّ نفسِه،
   ووصيّةُ اليوم، وفهرسٌ بالوصايا، ورقمٌ لكلّ وصيّة، و«عملتُ بها اليوم» على الجهاز وحدَه (az_wasaya).
   العرضُ وحدَه تغيّر: نصُّ الوصيّة ومعناها ومصدرُها تُرسَم بـfqBlock كما كانت، حرفًا بحرف. */
const WA_KEY='az_wasaya';
function waList(){ return (window.WASAYA||[]).filter(b=>b.k==='wasiyya'); }
function waDone(){ const v=store.get(WA_KEY,null); return (v && v.d===todayKey() && Array.isArray(v.t))? v.t : []; }
function waDayIdx(n){ const d=new Date(); const day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5); return n? day % n : 0; }
const WA_IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.3 4.9 5.2.7-3.8 3.6.9 5.2L12 15l-4.6 2.4.9-5.2-3.8-3.6 5.2-.7z"/></svg>';
const WA_OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
function wasayaHeadHtml(meta, a){
  const W=waList(), n=W.length;
  const sah=W.filter(b=>/البخاري|مسلم/.test(b.s||'')).length;
  const sun=W.filter(b=>!/البخاري|مسلم/.test(b.s||'') && /الترمذي|أبو داود|النسائي|ابن ماجه/.test(b.s||'')).length;
  const done=waDone(), today=W[waDayIdx(n)];
  return '<div class="qz-hero wa-hero">'+
      '<div class="qz-hero-t">'+escapeHtml(meta.title)+'</div>'+
      '<div class="qz-hero-d">'+escapeHtml(a.sub)+'</div>'+
      '<div class="qz-kpis">'+
        '<div><b>'+AR(n)+'</b><span>وصيّة</span></div>'+
        '<div><b>'+AR(sah)+'</b><span>في الصحيحين</span></div>'+
        '<div><b>'+AR(sun)+'</b><span>في السنن</span></div>'+
        '<div><b id="wa-done-n">'+AR(done.length)+'</b><span>عملتَ بها اليوم</span></div>'+
      '</div>'+
      (today? '<button type="button" class="wa-today" data-wa="'+waDayIdx(n)+'"><span class="wa-today-ic">'+WA_IC+'</span>'+
        '<span class="wa-today-tx"><small>وصيّةُ اليوم</small><b>'+escapeHtml(today.t)+'</b></span><span class="wa-today-go" aria-hidden="true">‹</span></button>' : '')+
    '</div>'+
    '<div class="qz-sec">الوصايا</div>'+
    '<div class="wa-idx">'+W.map((b,i)=>'<button type="button" data-wa="'+i+'" class="'+(done.includes(b.t)?'done':'')+'">'+
      '<span class="wa-in">'+AR(i+1)+'</span><span class="wa-it">'+escapeHtml(b.t)+'</span><span class="wa-ik">'+WA_OK+'</span></button>').join('')+'</div>'+
    '<div class="qz-sec">نصُّها ومعناها ومصدرُها</div>';
}
function wasayaPaint(wrap){
  const W=waList(), done=waDone();
  wrap.querySelectorAll('.wa-idx button').forEach(b=>{ const w=W[+b.dataset.wa]; b.classList.toggle('done', !!w && done.includes(w.t)); });
  wrap.querySelectorAll('.wa-i').forEach((el,i)=>{ const w=W[i]; const on=!!w && done.includes(w.t);
    el.classList.toggle('done', on); const b=el.querySelector('.wa-do'); if(b){ b.classList.toggle('on', on); b.setAttribute('aria-pressed', on?'true':'false');
      b.lastChild.textContent= on? 'عملتُ بها اليوم' : 'سأعمل بها اليوم'; } });
  const k=wrap.querySelector('#wa-done-n'); if(k) k.textContent=AR(done.length);
}
function wasayaGo(wrap, i){
  const el=wrap.querySelectorAll('.wa-i')[i]; if(!el) return;
  vibrate(5);
  try{ el.scrollIntoView({behavior:'smooth', block:'start'}); }catch(e){ el.scrollIntoView(); }
  el.classList.remove('wa-flash'); void 0; requestAnimationFrame(()=> el.classList.add('wa-flash'));
  setTimeout(()=> el.classList.remove('wa-flash'), 1900);
}
function wasayaDecor(wrap){
  const W=waList(), today=waDayIdx(W.length);
  wrap.querySelectorAll('.wa-i').forEach((el,i)=>{
    const w=W[i]; if(!w) return;
    el.id='wa-'+(i+1);
    const num=document.createElement('div'); num.className='wa-num'; num.setAttribute('aria-hidden','true');
    num.innerHTML='<span>'+AR(i+1)+'</span>'+(i===today? '<em>وصيّةُ اليوم</em>' : '');
    el.insertBefore(num, el.firstChild);
    if(i===today) el.classList.add('today');
    const row=el.querySelector('.wa-pdf-row');
    if(row){ const b=document.createElement('button'); b.type='button'; b.className='share-btn wa-do';
      b.innerHTML=WA_OK+'<span></span>';
      b.addEventListener('click', e=>{ e.stopPropagation();
        let t=waDone().slice(); const k=t.indexOf(w.t);
        if(k>=0) t.splice(k,1); else { t.push(w.t); vibrate([8,40,8]); }
        store.set(WA_KEY, {d:todayKey(), t}); wasayaPaint(wrap);
        if(k<0) showToast('بارك الله فيك — عملتَ اليوم بـ'+AR(t.length)+' من '+AR(W.length)+' وصيّة', 2600); });
      row.insertBefore(b, row.firstChild); }
  });
  wrap.querySelectorAll('[data-wa]').forEach(b=> b.addEventListener('click', ()=> wasayaGo(wrap, +b.dataset.wa)));
  wasayaPaint(wrap);
}

/* الأذكارُ تُرسَم حين تظهر صفحتُها فقط (14 ديسمبر 2026، «جدّ سريع»): التطبيقُ يُفتح على صفحة الأذان، وكانت قائمةُ الأذكار
   تُبنى عند الإقلاع وعند كلّ عودةٍ إلى التطبيق وهي مخفيّة. الآن يُعلَّم أنّها تحتاج رسمًا، وتُرسَم لحظةَ تظهر الصفحةُ
   (مراقبٌ على صنف #s-azkar، يعمل قبل أوّل رسمٍ للشاشة) — مهما كان الطريقُ إليها: التبويب أو القائمة أو إشعارٌ أو رابط. */
let __azDirty=false;
(function(){ try{ const sec=document.getElementById('s-azkar'); if(!sec || !window.MutationObserver) return;
  new MutationObserver(()=>{ if(__azDirty && sec.classList.contains('active')){ try{ renderAzkar(); }catch(e){} } })
    .observe(sec, {attributes:true, attributeFilter:['class']}); }catch(e){} })();
function renderAzkar(){
  { const sec=$('#s-azkar'); if(sec && !sec.classList.contains('active') && window.MutationObserver){ __azDirty=true; return; } }
  __azDirty=false; azGridSync(false);
  if(ARTICLES[currentTab]) return renderArticle(currentTab);
  { const sec=$('#s-azkar'); if(sec) sec.classList.remove('az-solo'); }
  { const w=$('#az-list'); if(w) w.classList.remove('wa-page'); }
  $('.progressbar').style.display=''; $('.progresslabel').style.display='';
  { const r=$('#azs-row'); if(r){ r.style.display=''; { const u=$('#azs-auto'); if(u) u.style.display=''; } azsTip(); const tg=$('#azs-toggle'); if(tg) tg.checked=!!settings.azSlide; } }
  const list = azkarList(currentTab);
  const prog = progressState();
  const wrap = $('#az-list'); wrap.innerHTML='';
  const meta = catMeta(currentTab);
  $('#az-title').textContent = meta.title;
  const isME = (currentTab==='morning'||currentTab==='evening');
  const scope = settings.azkarScope||'sahih';
  $('#az-scope').style.display = isME ? '' : 'none';
  $$('#az-scope button').forEach(b=> b.classList.toggle('on', b.dataset.scope===scope));
  let fri=false; try{ fri=lclShift(new Date()).getDay()===5; }catch(e){}
  $('#az-source').textContent = !isME ? (fri?'اليوم الجمعة — سورة الكهف والصلاة على النبيّ ﷺ وساعة الإجابة':'') : (scope==='all' ? 'جميع الأذكار — حصن المسلم' : 'القرآن وصحيح البخاري ومسلم');

  let doneCount=0;
  list.forEach((d,idx)=>{
    const pid = currentTab+'_'+d.id;
    const done = prog[pid]||0;
    const isDone = done>=d.count;
    if(isDone) doneCount++;
    const text = d.quran ? qAz(d) : d.text;

    const card = document.createElement('div');
    card.className = 'card'+(d.quran?' quran':'')+(isDone?' done':'');
    card.dataset.pid = pid;
    card.innerHTML =
      '<div class="tick"><svg class="gh-ic" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg></div>'+
      '<div class="txt">'+dhikrHtml(text)+'</div>'+
      '<div class="meta">'+
        '<span class="badge"><span class="rem">'+AR(Math.max(d.count-done,0))+'</span> '+(d.count>1?('تكرار '+AR(d.count)):'مرّة\u200c')+'</span>'+
        (d.steps ? '<span class="az-stepl">'+azStepLine(d, done)+'</span>' : '')+
        (AZKAR_AUDIO[pid] ? '<button class="dhikr-play" data-pid="'+pid+'" aria-label="استماع">'+ICON_PLAY+'</button>':'')+
        '<button class="sharh-btn" aria-label="شرح الذكر">'+SHARH_IC+'الشرح</button>'+
        '<button class="share-btn" aria-label="مشاركة">'+SHARE_IC+'شارِك</button>'+
        '<button class="share-btn pdf-one" aria-label="PDF">'+PDF_IC+'PDF</button>'+
      '</div>'+
      (d.fadl||d.source ? '<div class="fadl">'+
        (d.fadl  ?'<p><span class="lbl">الفضل</span> '+escapeHtml(d.fadl)+'</p>':'')+
        (d.source?'<p><span class="lbl">المصدر</span> '+escapeHtml(d.source)+'</p>':'')+
        '</div>':'');

    // الضغط على البطاقة يَعُدّ — إلا على الفضل والمصدر أو أزرار الاستماع والمشاركة
    card.addEventListener('click', e=>{
      if(e.target.closest('.dhikr-play')){ toggleDhikrAudio(pid); return; }
      if(e.target.closest('.sharh-btn')){
        e.stopPropagation(); vibrate(6); openSharh(currentTab, d, text, meta.title); return;
      }
      if(e.target.closest('.pdf-one')){
        e.stopPropagation(); vibrate(6);
        sharePdfShot(dhikrShotHTML(d), meta.title, null, 'salaty-dhikr-'+currentTab+'-'+d.id); return;
      }
      if(e.target.closest('.share-btn')){
        e.stopPropagation();
        openShareSheet(()=> dhikrShotHTML(d), meta.title, null, 'salaty-dhikr',
          {url:shareUrl({go:'dhikr', c:currentTab, i:d.id}), text:'من «'+meta.title+'»:\n'+clipTxt(d.quran ? qFix(settings.riwaya==='warsh' ? d.warsh : d.hafs) : text, 260)});
        return;
      }
      if(e.target.closest('.fadl')) return;
      if(settings.azSlide){ azsOpen(idx); return; }
      tapAzkar(card, d, pid);
    });
    wrap.appendChild(card);
  });
  /* الأذكارُ كلُّها في ملفّ PDF أو صورة أو رابط (أمرُ فريد، 6 ديسمبر 2026: «PDF في كلّ صفحات القراءة») */
  if(list.length){
    const all=document.createElement('div'); all.className='fq-share az-all';
    all.innerHTML='<button class="share-btn" type="button">'+SHARE_IC+'شارِك «'+escapeHtml(meta.title)+'» كاملةً (PDF أو صورة)</button>';
    all.querySelector('button').addEventListener('click', ()=>{ vibrate(6);
      openShareSheet(()=> list.map(dhikrShotHTML).join(''), meta.title, $('#az-source').textContent||null, 'salaty-'+currentTab,
        {url:shareUrl({go:'dhikr', c:currentTab, i:list[0].id}), text:'«'+meta.title+'» كاملةً، ذكرًا بعد ذكر.'}); });
    wrap.appendChild(all);
  }
  updateProgressBar(doneCount, list.length);
  if(!window.__azsGuided && $('#s-azkar').classList.contains('active')) setTimeout(azsGuideMaybe, 900);
}

function tapAzkar(card, d, pid){
  const prog = progressState();
  let done = prog[pid]||0;
  if(done>=d.count) return;
  done++; prog[pid]=done; saveProgress(prog);
  vibrate(8);
  const rem = card.querySelector('.rem');
  rem.textContent = AR(Math.max(d.count-done,0));
  if(d.steps){ const sl=card.querySelector('.az-stepl'); if(sl) sl.textContent=azStepLine(d, done);
    if(done<d.count && azStep(d,done).at===0) vibrate([12,40,12]); }
  if(done>=d.count){
    card.classList.add('done'); vibrate([15,40,15]);
    const list = azkarList(currentTab);
    const doneCount = list.filter(x=> (prog[currentTab+'_'+x.id]||0)>=x.count).length;
    updateProgressBar(doneCount, list.length);
    if(doneCount>=list.length && (currentTab==='morning'||currentTab==='evening')) markDoneToday(currentTab);
  }
}

/* ===== العرضُ المتتالي للأذكار (طلبُ فريد، 4 ديسمبر 2026) =====
   نافذةٌ بحجم الشاشة تقريبًا بتصميم التطبيق (ترويسةٌ خضراءُ بالزليج وخطٌّ ذهبيّ): ذكرٌ واحدٌ في الوسط بخطٍّ كبير،
   كلُّ لمسةٍ تعدّ مرّة، فإذا تمّ العددُ انتقل إلى الذكر التالي وحدَه. يفتحها زرُّ «العرض المتتالي»، ولمسُ أيّ ذكرٍ إن فُعِّل المفتاح
   (settings.azSlide، مطفأٌ افتراضيًّا: الاختيارُ للمستخدم). العدُّ نفسُه الذي في القائمة (progressState). */
/* التقليبُ بالإصبع (طلبُ فريد، 13 ديسمبر 2026): سحبٌ أفقيٌّ واضح يقلب الصفحة كالسهمين، والتطبيقُ عربيّ (rtl):
   الإصبعُ إلى اليمين = التالي (يدخل من اليسار كما في الحركة)، وإلى اليسار = السابق. السحبُ لا يُعدّ لمسةً (تُلغى الضغطةُ التي تليه)،
   واللمسةُ لا تقلب. التمريرُ العموديّ داخل الذكر الطويل يبقى كما هو. */
function swipeNav(el, onNext, onPrev){
  if(!el) return;
  let sx=null, sy=0, st=0, kill=0;
  el.addEventListener('touchstart', e=>{ if(e.touches.length!==1){ sx=null; return; } sx=e.touches[0].clientX; sy=e.touches[0].clientY; st=Date.now(); }, {passive:true});
  el.addEventListener('touchcancel', ()=>{ sx=null; }, {passive:true});
  el.addEventListener('touchend', e=>{
    if(sx==null) return; const t=e.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy; sx=null;
    if(Math.abs(dx)>10 || Math.abs(dy)>10) kill=Date.now();   /* أيُّ حركةٍ ليست لمسةً للعدّ */
    if(Math.abs(dx)<50 || Math.abs(dx)<Math.abs(dy)*1.4 || Date.now()-st>900) return;
    vibrate(6); (dx>0 ? onNext : onPrev)();
  }, {passive:true});
  el.addEventListener('click', e=>{ if(Date.now()-kill<450){ e.stopPropagation(); e.preventDefault(); } }, true);
}
let __azs=null;
function azsText(d){ return d.quran ? qAz(d) : d.text; }
function azsOpen(startIdx){
  if(ARTICLES[currentTab]) return;
  const list=azkarList(currentTab); if(!list.length) return;
  const prog=progressState();
  let i = (startIdx!=null) ? startIdx : list.findIndex(d=> (prog[currentTab+'_'+d.id]||0) < d.count);
  if(i<0) i=0;
  const old=$('#az-slide'); if(old) old.remove();
  const P=document.createElement('div'); P.className='azs'; P.id='az-slide'; P.setAttribute('role','dialog'); P.setAttribute('aria-modal','true');
  P.innerHTML='<div class="azs-card"><div class="azs-head"><div class="azs-top"><div class="azs-ttl"></div><div class="azs-n"></div>'+
    '<button class="azs-pdf" type="button" aria-label="PDF">'+PDF_IC+'PDF</button>'+
    '<button class="azs-x" type="button" aria-label="إغلاق">×</button></div><div class="azs-bar"><i></i></div></div>'+
    '<div class="azs-pm" hidden><b class="azs-pm-h">هذا الذكر</b><div class="azs-pm-r"><button type="button" data-w="one" data-f="img">صورة</button><button type="button" data-w="one" data-f="pdf">PDF</button></div>'+
    '<b class="azs-pm-h azs-pm-all"></b><div class="azs-pm-r"><button type="button" data-w="all" data-f="img">صورة</button><button type="button" data-w="all" data-f="pdf">PDF</button></div></div>'+
    '<div class="azs-stage"></div>'+
    '<div class="azs-foot"><button class="azs-nav azs-prev" type="button" aria-label="السابق">›</button>'+
    '<button class="azs-cnt" type="button" aria-label="عُدّ"><svg viewBox="0 0 76 76"><circle class="bg" cx="38" cy="38" r="32"/><circle class="fg" cx="38" cy="38" r="32"/></svg><b></b></button>'+
    '<button class="azs-nav azs-next" type="button" aria-label="التالي">‹</button></div></div>';
  document.body.appendChild(P);
  __azs={P, list, i, cat:currentTab, title:catMeta(currentTab).title, busy:false};
  P.querySelector('.azs-ttl').textContent=__azs.title;
  P.querySelector('.azs-x').onclick=()=>{ vibrate(6); azsClose(); };
  /* PDF من العرض المتتالي (طلبُ فريد، 7 ديسمبر 2026): الذكرُ الظاهرُ وحدَه، أو القسمُ كلُّه */
  const pm=P.querySelector('.azs-pm');
  pm.querySelector('.azs-pm-all').textContent='«'+__azs.title+'» كاملةً';
  P.querySelector('.azs-pdf').onclick=e=>{ e.stopPropagation(); vibrate(6); pm.hidden=!pm.hidden; };
  /* الملفُّ بشكل العرض المتتالي نفسِه (طلبُ فريد، 7 ديسمبر 2026): الذكرُ كبيرٌ في الوسط بين زخرفتين ذهبيّتين — صورةً أو PDF */
  pm.onclick=e=>{
    e.stopPropagation(); const b=e.target.closest('button[data-w]'); if(!b) return;
    pm.hidden=true; vibrate(6); const z=__azs; if(!z) return;
    const all=b.dataset.w==='all', d=z.list[z.i] || z.list[z.list.length-1];
    const html= all ? z.list.map(azsShotHTML).join('') : azsShotHTML(d);
    const fname= all ? 'salaty-'+z.cat : 'salaty-dhikr-'+z.cat+'-'+d.id;
    if(b.dataset.f==='pdf'){ sharePdfShot(html, z.title, null, fname); return; }
    prepareShot(html, z.title, null, fname); shareShotNow();
  };
  P.querySelector('.azs-card').addEventListener('click', e=>{ if(!e.target.closest('.azs-pm,.azs-pdf')) pm.hidden=true; }, true);
  P.querySelector('.azs-prev').onclick=e=>{ e.stopPropagation(); vibrate(6); azsGo(__azs.i-1, 'prev'); };
  P.querySelector('.azs-next').onclick=e=>{ e.stopPropagation(); vibrate(6); azsGo(__azs.i+1, 'next'); };
  P.querySelector('.azs-cnt').onclick=e=>{ e.stopPropagation(); azsTap(); };
  P.querySelector('.azs-stage').addEventListener('click', e=>{ if(e.target.closest('.azs-done')) return; azsTap(); });
  swipeNav(P.querySelector('.azs-stage'), ()=>{ if(__azs) azsGo(__azs.i+1,'next'); }, ()=>{ if(__azs) azsGo(__azs.i-1,'prev'); });
  azsRender(null);
  requestAnimationFrame(()=> requestAnimationFrame(()=> P.classList.add('show')));
}
function azsShotHTML(d){
  const t=azsText(d), len=String(t||'').length;
  return '<div class="azsx"><span class="azsx-orn"></span>'+
    '<div class="card'+(d.quran?' quran':'')+(len>520?' xlong':len>260?' long':'')+'"><div class="txt">'+dhikrHtml(t)+'</div></div>'+
    '<span class="azsx-orn"></span>'+
    '<div class="azsx-cnt">'+(d.steps?azStepsLbl(d):d.count>1?('تكرار '+AR(d.count)):'مرّة')+'</div>'+
    (d.source ? '<div class="azsx-src">'+escapeHtml(d.source)+'</div>' : '')+'</div>';
}
function azsClose(){
  if(!__azs) return; const P=__azs.P; __azs=null;
  P.classList.remove('show'); setTimeout(()=>P.remove(), 320);
  try{ renderAzkar(); }catch(e){}
}
function azsPaintCount(){
  const z=__azs; if(!z) return;
  const d=z.list[z.i]; if(!d) return;
  const done=Math.min(progressState()[z.cat+'_'+d.id]||0, d.count), rem=d.count-done;
  const C=2*Math.PI*32, b=z.P.querySelector('.azs-cnt'), fg=b.querySelector('.fg');
  /* بالمراحل: الحلقةُ والرقمُ للمرحلة الجارية، والكلمةُ الجاريةُ مُبرَزةٌ فوقها */
  const st = d.steps && rem>0 ? azStep(d, done) : null;
  fg.style.strokeDasharray=C; fg.style.strokeDashoffset=C*(1-(st ? st.at/st.n : done/d.count));
  b.classList.toggle('ok', rem<=0);
  b.querySelector('b').innerHTML = rem<=0 ? '<svg viewBox="0 0 24 24" style="position:static;transform:none;width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round"><path d="M4 12.5l5 5L20 6.5"/></svg>'
    : st ? AR(st.n-st.at)+'<small>من '+AR(st.n)+'</small>'
    : AR(rem)+'<small>'+(d.count>1?('من '+AR(d.count)):'مرّة')+'</small>';
  if(d.steps){
    const cur = st ? st.k : d.steps.length;
    z.P.querySelectorAll('.azs-slide:not(.azs-leaving) .azs-st').forEach(el=>{
      const k=+el.dataset.k, n=d.steps[k].n, base=d.steps.slice(0,k).reduce((a,x)=>a+x.n,0), at=Math.max(0,Math.min(n, done-base));
      el.classList.toggle('on', k===cur); el.classList.toggle('ok', at>=n);
      el.querySelector('i').textContent = at>=n ? '✓' : AR(at)+' / '+AR(n);
    });
  }
  const doneN=z.list.filter(x=>(progressState()[z.cat+'_'+x.id]||0)>=x.count).length;
  z.P.querySelector('.azs-bar i').style.width=(doneN/z.list.length*100)+'%';
}
function azsRender(dir){
  const z=__azs; if(!z) return;
  const stage=z.P.querySelector('.azs-stage'), d=z.list[z.i];
  const S=document.createElement('div'); S.className='azs-slide'+(dir?' in-'+dir:'');
  if(!d){
    const prog=progressState(), left=z.list.filter(x=>(prog[z.cat+'_'+x.id]||0)<x.count).length;
    if(!left){
      S.innerHTML='<div class="azs-done"><div class="ring"><svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg></div>'+
        '<h3>أتممتَ '+escapeHtml(z.title)+'</h3><p>تقبّل الله منك</p><button type="button">الحمد لله</button>'+
        '<button type="button" class="azs-share">ذكِّر صديقًا بها</button></div>';
      S.querySelector('button').onclick=e=>{ e.stopPropagation(); vibrate(6); azsClose(); try{ rateMaybe('dhikr'); }catch(_){} };
      /* «ذكِّر صديقًا بها» (طلبُ فريد، 16 ديسمبر 2026): رابطٌ يفتح الأذكارَ نفسَها في التطبيق (العرضُ المتتالي من أوّلها) */
      const cat=z.cat, ttl=z.title;
      S.querySelector('.azs-share').onclick=e=>{ e.stopPropagation(); vibrate(6);
        shareLinkNow({ text:'أتممتُ «'+ttl+'» في تطبيق «صلاتي» والحمد لله. ذكِّر نفسك بها الآن:', url:shareUrl({go:'dhikr', c:cat}) }); };
    } else {
      /* وصل إلى الآخر بالتنقّل وبقيت أذكارٌ لم تكتمل: لا نقول «أتممتَ» */
      S.innerHTML='<div class="azs-done"><h3>بقي '+AR(left)+' '+(left===1?'ذكرٌ واحد':'أذكار')+' لم يكتمل عددُها</h3>'+
        '<p>بارك الله فيك</p><button type="button">أكمِلها</button></div>';
      S.querySelector('button').onclick=e=>{ e.stopPropagation(); vibrate(6);
        const k=z.list.findIndex(x=>(progressState()[z.cat+'_'+x.id]||0)<x.count); azsGo(k<0?0:k,'prev'); };
    }
    z.P.querySelector('.azs-n').textContent='';
    z.P.querySelector('.azs-foot').style.visibility='hidden';
  } else {
    const t=azsText(d), len=String(t||'').length;
    S.innerHTML='<div class="azs-mid"><span class="azs-orn"></span>'+
      '<div class="card'+(d.quran?' quran':'')+(len>520?' xlong':len>260?' long':'')+'"><div class="txt">'+dhikrHtml(t)+'</div></div>'+
      '<span class="azs-orn"></span>'+
      (d.steps ? '<div class="azs-steps">'+d.steps.map((x,k)=>'<span class="azs-st" data-k="'+k+'"><b>'+x.w+'</b><i></i></span>').join('')+'</div>' : '')+
      (d.source ? '<div class="azs-fadl">'+escapeHtml(d.source)+'</div>' : '')+
      '<div class="azs-hint">المسِ الشاشةَ للعدّ</div></div>';
    z.P.querySelector('.azs-n').textContent=AR(z.i+1)+' / '+AR(z.list.length);
    z.P.querySelector('.azs-foot').style.visibility='';
    z.P.querySelector('.azs-prev').disabled = z.i<=0;
  }
  /* الضغطُ السريع (شكوى فريد، 9 ديسمبر 2026): كان يُؤخذ أوّلُ شريحةٍ فقط — وقد تكون خارجةً أصلًا — فتبقى الجاريةُ ظاهرةً تحت الجديدة.
     الآن: ما كان خارجًا يُحذف فورًا، وكلُّ ما بقي يخرج، فلا تظهر إلّا شريحتان لحظةَ الانتقال. */
  stage.querySelectorAll('.azs-slide.azs-leaving').forEach(n=>n.remove());
  const olds=[...stage.querySelectorAll('.azs-slide')];
  stage.appendChild(S);
  olds.forEach(old=>{ old.classList.add('azs-leaving','out-'+(dir||'next')); setTimeout(()=>old.remove(), 440); });
  if(dir) requestAnimationFrame(()=> requestAnimationFrame(()=> S.classList.remove('in-'+dir)));
  if(d) azsPaintCount();
}
function azsGo(j, dir){
  const z=__azs; if(!z || z.busy) return;
  if(j<0) return;
  if(j>z.list.length) j=z.list.length;
  if(j===z.i) return;
  z.i=j; azsRender(dir);
}
function azsTap(){
  const z=__azs; if(!z || z.busy) return;
  const d=z.list[z.i]; if(!d) return;
  const pid=z.cat+'_'+d.id, prog=progressState();
  let done=prog[pid]||0;
  if(done>=d.count){ azsGo(z.i+1,'next'); return; }
  done++; prog[pid]=done; saveProgress(prog); vibrate(8);
  const b=z.P.querySelector('.azs-cnt'); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse');
  azsPaintCount();
  if(d.steps && done<d.count && azStep(d,done).at===0){
    vibrate([12,40,12]);
    const el=z.P.querySelector('.azs-slide:not(.azs-leaving) .azs-st.on'); if(el){ el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  }
  if(done>=d.count){
    vibrate([15,40,15]);
    const doneN=z.list.filter(x=>(prog[z.cat+'_'+x.id]||0)>=x.count).length;
    if(doneN>=z.list.length && (z.cat==='morning'||z.cat==='evening')) markDoneToday(z.cat);
    /* الانتقالُ وحدَه إلى أوّل ذكرٍ لم يكتمل بعده (أو إلى «أتممتَ» إن اكتملت كلُّها) */
    z.busy=true;
    setTimeout(()=>{ if(__azs!==z) return; z.busy=false;
      let k=z.i+1; while(k<z.list.length && (prog[z.cat+'_'+z.list[k].id]||0)>=z.list[k].count) k++;
      if(k>=z.list.length && doneN<z.list.length){ k=z.list.findIndex(x=>(prog[z.cat+'_'+x.id]||0)<x.count); }
      azsGo(k<0?z.list.length:k, 'next'); }, 650);
  }
}
/* سهمٌ ذهبيٌّ يشير إلى «اقرأ الأذكار ذكرًا ذكرًا» حتى يستعملَها مرّتين (و8 أيّامٍ على الأكثر، az_azstip) */
function azsTip(used){ const t=$('#azs-tip'); if(!t) return; const g=store.get('az_azstip',{})||{};
  if(used){ g.u=(g.u||0)+1; store.set('az_azstip',g); t.classList.remove('show'); return; }
  const k=todayKey(); if((g.u||0)>=2 || ((g.n||0)>=8 && g.d!==k)){ t.classList.remove('show'); return; }
  if(g.d!==k){ g.d=k; g.n=(g.n||0)+1; store.set('az_azstip',g); }
  t.classList.add('show'); }
/* الشرحُ عند دخول صفحة الأذكار: مرّتين فقط، بنافذة التطبيق */
function azsGuideMaybe(){
  if(!$('#s-azkar').classList.contains('active') || ARTICLES[currentTab] || __azs || window.__azsGuided) return;
  if(audioPopBusy() || document.querySelector('.quick-pop.show')) return;
  window.__azsGuided=true;
  maybeGuide('azslide', 2, ()=> guidePop([
    {t:'العرضُ المتتالي للأذكار', x:'اقرأ أذكارَك في نافذةٍ كبيرةٍ هادئة: ذكرٌ واحدٌ على الشاشة بخطٍّ كبير، ثم الذي يليه.', art:'<div class="mk-azs"><div class="h"></div><div class="l" style="width:70%;margin-top:22px"></div><div class="l" style="width:84%"></div><div class="l" style="width:56%"></div><div class="c"></div></div>'},
    {t:'المسْ للعدّ', x:'كلُّ لمسةٍ تَعُدّ مرّة، فإذا تمّ عددُ الذكر انتقلتَ إلى الذي يليه وحدَك، حتى تُتمّ أذكارك.', art:MK_TAP},
    {t:'الاختيارُ لك', x:'فعِّل «افتحه كلّما لمستُ ذكرًا» في آخر القائمة فيُفتح بلمس أيّ ذكر، أو أطفئه لتبقى القائمةُ كما هي. والبطاقةُ في أعلى القائمة تفتحه متى شئت.', art:'<div class="azs-row" style="margin:0;width:86%;pointer-events:none"><span class="azs-go" style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;color:#FBF3DF;background:linear-gradient(160deg,var(--c-0E6B52,#0E6B52),var(--c-063D30,#063D30))">▶</span><span class="azs-t" style="font-size:13px">العرض المتتالي</span><label class="sw"><input type="checkbox" checked disabled><span class="track"></span><span class="knob"></span></label></div>'}
  ], {doneLabel:'جرّبه الآن', onDone:()=> azsOpen()}));
  setTimeout(()=>{ try{ placeTap(); }catch(e){} }, 60);
}
(function(){
  const go=document.getElementById('azs-go'), tg=document.getElementById('azs-toggle');
  if(go) go.addEventListener('click', ()=>{ vibrate(6); azsTip(true); azsOpen(); });
  if(tg) tg.addEventListener('change', ()=>{
    settings.azSlide=tg.checked; saveSettings(); vibrate(6);
    showToast(tg.checked ? 'العرضُ المتتالي مفعَّل: المسْ أيَّ ذكرٍ ✓' : 'عادت الأذكارُ قائمةً كما كانت', 2600);
    if(tg.checked) setTimeout(()=>azsOpen(), 250);
  });
  document.addEventListener('keydown', e=>{ if(__azs && e.key==='Escape') azsClose(); });
})();

function updateProgressBar(done,total){
  $('#pg-fill').style.width = (total? (done/total*100):0)+'%';
  $('#pg-text').textContent = AR(done)+' من '+AR(total);
  $('#pg-reset-day').textContent = done>=total && total>0 ? 'أتممت أذكارك' : '';
  paintAzkarTime();
}
/* مدّةُ الأذكار تقريبًا: القراءةُ الأولى لكلّ ذكرٍ بقراءةٍ هادئةٍ (نحو كلمةٍ ونصف في الثانية)، وما بعدها من التكرار أسرعُ
   لأنّه محفوظ (نحو ثلاث كلماتٍ في الثانية) مع لمسةِ العدّ. فيعرف كلُّ شخصٍ أيبدأ الآن أم يؤجّل — تقديرٌ لا ساعةٌ دقيقة. */
const AZ_WPS_FIRST=1.7, AZ_WPS_REPEAT=3.2, AZ_TAP_S=0.3;
function azFmtDur(sec){
  const lang=(settings.lang==='fr'||settings.lang==='en')?settings.lang:'ar';
  const U={ar:['س','د'],en:['h','min'],fr:['h','min']}[lang];
  const m=Math.round(sec/60);
  if(sec<45) return 'أقلّ من دقيقة';
  if(m<60) return AR(m)+' '+U[1];
  const h=Math.floor(m/60), r=m%60;
  return AR(h)+' '+U[0]+(r?' '+AR(r)+' '+U[1]:'');
}
function azkarWords(d){
  const txt=d.quran ? (settings.riwaya==='warsh'? d.warsh : d.hafs) : d.text;
  return String(txt||'').trim().split(/\s+/).filter(Boolean).length;
}
/* ثواني ما بقي من ذكرٍ عدد مرّات إنجازه done من count */
function azkarSecsLeft(d, done){
  const w=azkarWords(d), first=w/AZ_WPS_FIRST+AZ_TAP_S, rep=w/AZ_WPS_REPEAT+AZ_TAP_S;
  if(done>=d.count) return 0;
  return done===0 ? first+(d.count-1)*rep : (d.count-done)*rep;
}
function paintAzkarTime(){
  const el=$('#pg-time'); if(!el) return;
  if(ARTICLES[currentTab]){ el.style.display='none'; return; }
  const list=azkarList(currentTab), prog=progressState();
  let all=0, left=0;
  list.forEach(d=>{ all+=azkarSecsLeft(d,0); left+=azkarSecsLeft(d, Math.min(prog[currentTab+'_'+d.id]||0, d.count)); });
  if(!list.length){ el.style.display='none'; return; }
  el.style.display='';
  el.title='تقديرٌ بقراءةٍ هادئة';
  el.innerHTML='<span>المدّة التقريبيّة: <b>'+azFmtDur(all)+'</b></span>'+(left<all-1 ? '<span>المتبقّي: <b>'+azFmtDur(left)+'</b></span>' : '');
}

function escapeHtml(s){ return s.replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
/* الاستعاذةُ قبل الآية ليست منها، فتُفرَد في سطرٍ متوسّطٍ لا يُخلَط بالتلاوة.
   وكانت تُترك في يمين السطر الأوّل فتبدو كأنّها أوّلُ الآية. */
const RE_ISTIADHA = /^(أَعُوذُ بِ[^\n]{0,60}?ٱ?لرَّجِيمِ)\n/;
function dhikrHtml(t){
  const x = String(t==null?'':t);
  const m = x.match(RE_ISTIADHA);
  if(!m) return escapeHtml(x);
  return '<span class="istiadha">'+escapeHtml(m[1])+'</span>'+escapeHtml(x.slice(m[0].length));
}

buildCats();
$$('#az-scope button').forEach(b=> b.addEventListener('click', ()=>{
  const sc=b.dataset.scope; if((settings.azkarScope||'sahih')===sc) return;
  settings.azkarScope=sc; saveSettings(); renderAzkar(); vibrate(6);
}));

/* ---------- TASBIH: المسبحة (أُعيد بناؤها بطلب فريد، 17 ديسمبر 2026) ----------
   نصُّ كلِّ ذكرٍ ومصدرُه وفضلُه يُقرأ من data.js (حصن المسلم في التطبيق) بالمفتاح، فلا يُكتب هنا حرفٌ من حديث.
   العددُ الافتراضيّ هو العددُ الوارد في مصدر الذكر أو فضله (33، 100، 7، 3)، وما لم يرد فيه عددٌ فبلا حدّ (لا نقيّد عبادةً بعددٍ لم يرد).
   وحُذف ما يُقال مرّةً في موضعٍ بعينه ولا يُكرَّر بالمسبحة (كفّارة المجلس، سيّد الاستغفار، الشهادة بعد الوضوء، دعاءا الكرب)، بطلب فريد، 18 ديسمبر 2026. */
const TSB_GROUPS=[['tasbih','التسبيح والتحميد والتهليل'],['istighfar','الاستغفار'],['salat','الصلاة على النبيّ ﷺ'],['dua','أذكارٌ وأدعية']];
const TSB_LIST=[
  {id:'subhan',    g:'tasbih', k:'baad_5', goal:33},
  {id:'hamd',      g:'tasbih', k:'baad_6', goal:33},
  {id:'takbir',    g:'tasbih', k:'baad_7', goal:33},
  {id:'tahlil',    g:'tasbih', k:'amma_4', cut:' وَحْدَهُ', note:'كلمةُ التوحيد'},
  {id:'tahlil100', g:'tasbih', k:'amma_4', goal:100},
  {id:'bihamdih',  g:'tasbih', k:'amma_5', goal:100},
  {id:'kalimatan', g:'tasbih', k:'amma_6'},
  {id:'adada',     g:'tasbih', k:'morning_31', goal:3},
  {id:'hawqala',   g:'tasbih', k:'amma_7'},
  {id:'hasbuna',   g:'tasbih', k:'shidda_3'},
  {id:'hasbiya',   g:'tasbih', k:'morning_17', goal:7},
  {id:'istighfar', g:'istighfar', k:'baad_1', goal:3},
  {id:'atubu',     g:'istighfar', k:'amma_3', goal:100},
  {id:'salat',     g:'salat', t:'اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ', fk:'amma_1', note:'الصلاةُ على النبيّ ﷺ بلا حدٍّ لعددها، فأكثِر منها'},
  {id:'ibrahimiya',g:'salat', k:'amma_1'},
  {id:'dhunnun',   g:'dua', k:'shidda_4'},
  {id:'rabbana',   g:'dua', k:'amma_28'}
];
const TSB_OLD=['subhan','hamd','takbir','tahlil','istighfar','hawqala'];   // ترتيبُ المسبحة القديمة (للترقية)
function tsbAz(key){
  const i=key.lastIndexOf('_'), c=key.slice(0,i), n=key.slice(i+1);
  return ((window.AZKAR||{})[c]||[]).find(x=>String(x.id)===n) || null;
}
/* أوّلُ «…» في الفضل: نصُّ الحديث كما في data.js حرفًا بحرف */
function tsbQuote(f){ const m=/«[^»]+»/.exec(f||''); return m ? m[0] : ''; }
function tsbItem(id){
  const it=TSB_LIST.find(x=>x.id===id) || TSB_LIST[0];
  if(it._r) return it._r;
  const d=it.k ? tsbAz(it.k) : null;
  let text=it.t || (d && d.text) || '';
  if(it.cut && text.indexOf(it.cut)>0) text=text.slice(0, text.indexOf(it.cut));
  let src='', fadl='';
  if(it.cut){ src=it.note||''; }
  else if(d){ src=d.source||''; fadl=d.fadl||''; }
  else if(it.fk){ const f=tsbAz(it.fk), q=f && tsbQuote(f.fadl); src=it.note||''; if(q) fadl=q+' (مسلم، برقم 408)'; }
  const r={id:it.id, g:it.g, text:String(text).replace(/\s+/g,' ').trim(), src:String(src).replace(/\s+/g,' ').trim(), fadl:String(fadl).trim(), goal:it.goal||0};
  if(r.text) it._r=r;
  return r;
}
const tsbS=(function(){
  let s=store.get('az_tsb', null);
  if(!s || typeof s!=='object'){
    const o=store.get('az_tasbih', null);
    s={cur:'subhan', c:{}, g:{}, rec:[], day:'', today:0, total:0};
    if(o && typeof o==='object'){
      const id=TSB_OLD[o.dhikr|0]||'subhan';
      s.cur=id; s.c[id]=o.count|0; if(o.goal!=null) s.g[id]=o.goal|0; s.total=o.count|0;
    }
  }
  s.c=s.c||{}; s.g=s.g||{}; s.rec=Array.isArray(s.rec)?s.rec:[];
  /* v2 (18 ديسمبر 2026): أذكارٌ صار لها عددُها الوارد (7، 3) فيُمحى اختيارُ «بلا حدّ» القديم لها مرّةً واحدة */
  if((s.v|0)<2){ ['hasbiya','adada','istighfar'].forEach(id=>{ delete s.g[id]; }); s.v=2; }
  s.rec=s.rec.filter(id=>TSB_LIST.some(x=>x.id===id));
  if(!TSB_LIST.some(x=>x.id===s.cur)) s.cur='subhan';
  return s;
})();
function tsbGoal(id){ id=id||tsbS.cur; return (id in tsbS.g) ? tsbS.g[id] : tsbItem(id).goal; }
function tsbCount(id){ return tsbS.c[id||tsbS.cur]|0; }
function saveTasbih(){ store.set('az_tsb', tsbS); }
function tsbToday(){ const k=todayKey(); if(tsbS.day!==k){ tsbS.day=k; tsbS.today=0; } }
function tsbGroupName(g){ const x=TSB_GROUPS.find(a=>a[0]===g); return x ? x[1] : ''; }
/* حلقةُ المسبحة بأسلوب iOS (طلبُ فريد «Modern pro, style iOS»، 23 ديسمبر 2026): حلقةٌ عريضةٌ تمتلئ، وعليها 33 نقطةً بعدد حبّات السبحة.
   الرسمُ وحدَه؛ العدُّ وحفظُه كما كانا */
const TB_P=360/33, TB_C=2*Math.PI*52;
(function(){
  const g=$('#tsb-beads'); if(!g) return; let h='';
  for(let i=0;i<33;i++){ const r=i*TB_P*Math.PI/180; h+='<circle class="tsb-bd" cx="'+(60+52*Math.sin(r)).toFixed(2)+'" cy="'+(60-52*Math.cos(r)).toFixed(2)+'" r="1.15"/>'; }
  g.innerHTML=h;
})();
function renderChips(){
  const c=$('#chips'); if(!c) return;
  const ids=[tsbS.cur].concat(tsbS.rec.filter(x=>x!==tsbS.cur)).slice(0,6);
  ['subhan','hamd','takbir','istighfar','salat','dhunnun'].forEach(x=>{ if(ids.length<6 && ids.indexOf(x)<0) ids.push(x); });
  c.innerHTML=ids.map(id=>'<button type="button" class="chip'+(id===tsbS.cur?' on':'')+'" data-id="'+id+'" data-noi18n>'+escapeHtml(clipTxt(tsbItem(id).text,26))+'</button>').join('');
}
function tsbSelect(id){
  if(!TSB_LIST.some(x=>x.id===id)) return;
  tsbS.cur=id; tsbS.rec=[id].concat(tsbS.rec.filter(x=>x!==id)).slice(0,8);
  saveTasbih(); renderChips(); paintTasbih(true);
}
function paintTasbih(fresh){
  const it=tsbItem(tsbS.cur), n=tsbCount(), goal=tsbGoal();
  if(fresh!==false){
    const t=$('#t-dhikr'); t.textContent=it.text; t.classList.toggle('long', it.text.length>70); t.classList.toggle('xlong', it.text.length>190);
    $('#tsb-src').textContent=it.src; $('#tsb-src').classList.toggle('wide', (it.src||'').length>24);
    $('#tsb-grp').textContent=tsbGroupName(it.g);
    $('#tsb-fadl-t').textContent=it.fadl; $('#tsb-fb').hidden=!it.fadl; tsbFadl(false);
  }
  $('#t-num').textContent=AR(n);
  $('#t-of').textContent= goal ? ('من '+AR(goal)) : 'بلا حدّ';
  const rnd=goal && n>=goal ? Math.floor(n/goal) : 0;
  $('#tsb-round').textContent= rnd ? ('أتممتَ '+AR(rnd)+(rnd===1?' دورة':' دورات')) : '';
  const per=goal||33, inRound=(n>0 && n%per===0) ? per : n%per, frac=Math.min(inRound/per,1);
  const pos=Math.max(0,frac*33-1), lit=inRound?Math.floor(pos+1e-6)+1:0;                  // موضعُ رأس الحلقة بالحبّات
  const fg=$('#tsb-fg'); if(fg){ fg.style.strokeDasharray=(frac===1?TB_C:pos*TB_P/360*TB_C+.01).toFixed(2)+' 999'; fg.classList.toggle('z',!inRound); }
  $$('#tsb-beads .tsb-bd').forEach((b,i)=> { b.classList.toggle('on', i<lit); b.classList.toggle('cur', i===lit-1); });
  const own=$('#t-own'), dg=it.goal;
  if(own){ const show=!!dg && [33,99,100].indexOf(dg)<0; own.hidden=!show; if(show){ own.dataset.g=dg; own.textContent=AR(dg); } }
  $$('#targets button').forEach(b=> b.classList.toggle('on', !b.hidden && +b.dataset.g===goal));
  const vis=$$('#targets button').filter(b=>!b.hidden), ti=vis.findIndex(b=>b.classList.contains('on')), tg=$('#targets');   // إبهامُ الشريط المقسَّم
  tg.style.setProperty('--n',vis.length); tg.style.setProperty('--i',Math.max(0,ti)); tg.classList.toggle('no',ti<0);
  tsbToday();
  $('#tsb-d').textContent=AR(tsbS.today|0); $('#tsb-t').textContent=AR(tsbS.total|0);
}
function tsbFadl(on){ $('#tsb-fadl').hidden=!on; const b=$('#tsb-fb'); b.classList.toggle('on',on); b.setAttribute('aria-expanded',on); }
$('#tsb-fb').addEventListener('click', ()=>{ vibrate(6); tsbFadl($('#tsb-fadl').hidden); });
function tsbPulse(cls){
  const c=$('#counter'); if(!c) return;
  c.classList.remove('tick','done');
  requestAnimationFrame(()=> c.classList.add(cls));
}
function tsbTap(){
  const id=tsbS.cur; tsbS.c[id]=tsbCount(id)+1; tsbToday(); tsbS.today=(tsbS.today|0)+1; tsbS.total=(tsbS.total|0)+1;
  const goal=tsbGoal(), n=tsbS.c[id];
  if(goal && n%goal===0){ vibrate([30,70,30]); tsbPulse('done'); showToast('تمّ العددُ '+AR(goal)+' — تقبّل الله منك', 2200); }
  else { vibrate(14); tsbPulse('tick'); }
  saveTasbih(); paintTasbih(false);
}
$('#tapzone').addEventListener('click', tsbTap);
/* «اضغط في أي مكان للعدّ»: المساحةُ الفارغة في الصفحة تعدّ أيضًا، لا الأزرار ولا بطاقةُ الذكر */
$('#tasbih-wrap').addEventListener('click', e=>{
  if(e.target.closest('button,a,details,summary,input,select,.tsb-card,.tsb-tools,.tsb-recent')) return;
  tsbTap();
});
$('#chips').addEventListener('click', e=>{ const b=e.target.closest('button[data-id]'); if(b){ vibrate(6); tsbSelect(b.dataset.id); } });
$$('#targets button').forEach(b=> b.addEventListener('click',()=>{ tsbS.g[tsbS.cur]=+b.dataset.g; vibrate(6); saveTasbih(); paintTasbih(false); }));
$('#t-undo').addEventListener('click', ()=>{
  const id=tsbS.cur, n=tsbCount(id); if(!n) return;
  tsbS.c[id]=n-1; tsbToday(); if(tsbS.today>0) tsbS.today--; if(tsbS.total>0) tsbS.total--;
  vibrate(6); saveTasbih(); paintTasbih(false);
});
$('#t-reset').addEventListener('click', async ()=>{
  const id=tsbS.cur; if(!tsbCount(id)) return;
  if(!(await uiConfirm('تصفيرُ عدّاد هذا الذكر؟ يبقى مجموعُ اليوم والمجموعُ الكلّيّ كما هما.','صفِّر'))) return;
  tsbS.c[id]=0; saveTasbih(); paintTasbih(false); vibrate(20);
});
function openTsbPicker(){
  const L=$('#tsb-list'); if(!L) return;
  L.innerHTML=TSB_GROUPS.map(([g,name])=>'<div class="tsb-gh">'+name+'</div>'+
    TSB_LIST.filter(x=>x.g===g).map(x=>{ const it=tsbItem(x.id), n=tsbCount(x.id), gl=tsbGoal(x.id);
      return '<button type="button" data-id="'+x.id+'"'+(x.id===tsbS.cur?' class="cur"':'')+'>'+
        '<span class="tl-t" data-noi18n>'+escapeHtml(it.text)+'</span>'+
        '<span class="tl-m"><span data-noi18n>'+escapeHtml(clipTxt(it.src,48))+'</span>'+(n?'<b>'+AR(n)+(gl?' / '+AR(gl):'')+'</b>':'')+'</span></button>'; }).join('')).join('');
  $('#tsb-overlay').classList.add('show');
  const cur=L.querySelector('button.cur'); if(cur) L.scrollTop=Math.max(0, cur.offsetTop-L.clientHeight/2+cur.offsetHeight/2);
}
function closeTsbPicker(){ $('#tsb-overlay').classList.remove('show'); }
$('#tsb-pick').addEventListener('click', ()=>{ vibrate(6); openTsbPicker(); });
$('#tsb-list').addEventListener('click', e=>{ const b=e.target.closest('button[data-id]'); if(!b) return; vibrate(6); closeTsbPicker(); tsbSelect(b.dataset.id); });
$('#tsb-overlay-close').addEventListener('click', closeTsbPicker);
$('#tsb-overlay').addEventListener('click', e=>{ if(e.target.id==='tsb-overlay') closeTsbPicker(); });
/* «أرسِل لصديق»: نصُّ الذكر ومصدرُه ورابطٌ يفتح المسبحةَ على الذكر نفسِه */
$('#tsb-send').addEventListener('click', ()=>{
  const it=tsbItem(tsbS.cur); vibrate(6);
  const text='سبِّح معي بهذا الذكر في «صلاتي»:\n'+it.text+(it.src ? '\n('+it.src+')' : '');
  shareLinkNow({ text, url: shareUrl({go:'tasbih', d:it.id}) });
});
renderChips(); paintTasbih(true);

/* ---------- SETTINGS bindings ---------- */
function bindSeg(sel, key, after){
  $$(sel+' button').forEach(b=> b.addEventListener('click', ()=>{
    /* لمسُ الخيار المختار نفسِه لا يغيّر شيئًا: كان يُفرِّغ المصحفَ فيبقى «جارٍ تحميل المصحف» حين تعود إلى الوِرد */
    if(settings[key]===(b.dataset.r||b.dataset.th||b.dataset.f)) return;
    $$(sel+' button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on');
    settings[key] = b.dataset.r||b.dataset.th||b.dataset.f;
    saveSettings(); after && after();
  }));
}
function syncSeg(sel,key){ $$(sel+' button').forEach(b=> b.classList.toggle('on',(b.dataset.r||b.dataset.th||b.dataset.f)===settings[key])); }

/* ضغطةُ المستخدم نفسِه هنا وحدَها تغيّر ما يفتح به القرآنُ دائمًا (والقائمةُ تضغط الزرَّ برمجيًّا فلا تُحسب) */
{ const sg=$('#riwaya-seg'); if(sg) sg.addEventListener('click', e=>{ const b=e.isTrusted && e.target.closest('button[data-r]'); if(!b) return;
  settings.riwDef=b.dataset.r; settings.tjQ=false; settings.nstQ=false; saveSettings(); setTimeout(()=>{ syncRiwayaPills(); setQFont(true); try{ setHero(); }catch(err){} },0); }, true); }
bindSeg('#riwaya-seg','riwaya', applyRiwaya);
bindSeg('#qcolor-seg','quranColor', applyQuranColor);
function renderSwatches(){
  /* في الإعدادات وفي صفحة الأذان تحت زرّ القبلة (طلبُ فريد، 6 ديسمبر 2026) */
  paintBgMode();
  ['#bg-swatches','#bg-swatches-adh','#bg-swatches-dr'].forEach(sel=>{
  const wrap=$(sel); if(!wrap) return; wrap.innerHTML='';
  BG_LIST.forEach(b=>{
    const el=document.createElement('button');
    el.type='button'; el.className='swatch'+(settings.bg===b.id?' on':''); el.title=b.name; el.setAttribute('aria-pressed',settings.bg===b.id);
    el.innerHTML='<span class="dot" style="background:'+(b.id==='deep' ? 'linear-gradient(145deg,'+thc('#12805F')+','+bgColor('deep')+' 68%) border-box' : bgColor(b.id))+'"></span><span class="lbl">'+b.name+'</span>';
    el.onclick=()=>{ pickBg(b.id); vibrate(6); };
    wrap.appendChild(el);
  });
  });
}
qcTitles();
$('#theme-swatches') && $('#theme-swatches').addEventListener('click', e=>{ const b=e.target.closest('[data-th]'); if(!b) return; applyTheme(b.dataset.th); renderThemes(); renderSwatches(); vibrate(6); });
renderThemes();
/* كان ‎#font-seg‎ ثلاثَ درجاتٍ (صغير/متوسط/كبير) في الإعدادات وحدَها، وحلّ
   محلَّه شريطُ ‎.tzoom‎ في كلّ صفحة، ويعمل بالتفويض فلا ربطَ له هنا. */

const fontSelect = $('#font-select');
fontSelect.value = settings.duaFont || 'scheh';
fontSelect.addEventListener('change', ()=>{
  settings.duaFont = fontSelect.value; saveSettings(); applyDuaFont(); vibrate(6);
});

/* طريقة حساب المواقيت (خارج المغرب فقط — المغرب يبقى بالأوقاف دائمًا) */
(function(){
  const sel=$('#ptm-select'), asr=$('#pta-select'), note=$('#pt-set-note'); if(!sel||!asr) return;
  /* pt-regions.js (222KB) لا يُحمَّل عند الإقلاع: يلزم خارج المغرب فقط (انظر ptEnsure)، فتُملأ القائمةُ حين يصل */
  window.fillPtSelect=function(){
    const M=window.PT_METHODS||{};
    sel.innerHTML='<option value="auto">تلقائي (حسب بلدك)</option>'+Object.keys(M).map(k=>'<option value="'+k+'">'+M[k].s+'</option>').join('');
    sel.value=settings.ptMethod||'auto';
  };
  fillPtSelect(); asr.value=settings.ptAsr||'auto';
  function refreshNote(){
    const g=geoStore(); const inMA=g && inMoroccoGeo(g.lat,g.lng);
    /* داخل المغرب لا يُكتب شيءٌ هنا: مصدرُ المواقيت في سياسة الخصوصية (طلبُ فريد، 26 نوفمبر 2026) */
    note.textContent = inMA ? '' : 'الاختيار «تلقائي» يعتمد طريقةَ بلدك من موقعك. اختر طريقةً أخرى إن كان مسجدك يعتمدها.';
    note.style.display = inMA ? 'none' : '';
  }
  function apply(){
    settings.ptMethod=sel.value; settings.ptAsr=asr.value; saveSettings(); vibrate(6);
    try{ renderPrayers(); }catch(e){}
    try{ scheduleNativeNotifs(); }catch(e){}
    refreshNote();
  }
  sel.addEventListener('change',apply); asr.addEventListener('change',apply);
  refreshNote();
})();

/* notifications */
const notifToggle = $('#notif-toggle');
notifToggle.checked = settings.notif;
notifToggle.addEventListener('change', async ()=>{
  if(notifToggle.checked){
    const p = await askNotifPerm();
    if(p!=='granted'){ notifToggle.checked=false; settings.notif=false; saveSettings();
      uiAlert('لتفعيل التذكير، اسمح بالإشعارات من إعدادات المتصفح.'); return; }
    settings.notif=true; saveSettings(); scheduleChecks(); try{ scheduleNativeNotifs(); }catch(e){}
    fireNotification('تم تفعيل التذكير ✓', ['ستصلك تذكيرات بأذكار الصباح والمساء والنوم','في مواعيدها كل يوم']);
  } else { settings.notif=false; saveSettings(); }
});
$('#notif-test').addEventListener('click', async ()=>{
  vibrate(6);
  let perm = isNative() ? await askNotifPerm() : (('Notification' in window) ? Notification.permission : 'denied');
  if(perm==='default'){ perm = await askNotifPerm(); }
  if(perm!=='granted'){ showToast('الإشعارات غير مسموح بها — فعّلها من إعدادات الهاتف للتطبيق', 3800); return; }
  fireNotification('وقت الذكر 🤍', pickThree(), null, true);
  showToast('تمّ إرسال إشعار تجريبي ✓ — قد لا يظهر ما دام التطبيق مفتوحًا؛ صغّره لتراه', 4000);
});

/* ===== إشعاراتٌ تصل والتطبيقُ مغلق (Web Push / VAPID) — المتصفّحُ والـPWA وحدَهما =====
   المتصفّحُ لا يُطلق شيئًا والتطبيقُ مغلق، فيُرسل خادمُنا (Netlify) رسالةً عبر خدمة
   الدفع التابعة للمتصفّح في وقتها. ولا يحفظ الخادمُ إلا ما يلزم لذلك: عنوانَ
   الإشعارات، وموقعًا مقرَّبًا إلى نحو 11 كم، ومنطقتَك الزمنيّة، واختياراتِك.
   وفي التطبيق الأصليّ لا حاجةَ إليها: التنبيهاتُ تُجدوَل فيه على الجهاز نفسِه. */
const PUSH_KEY = 'BBy3V-07bl4nCJQQ24joNaM-5UzFKpv2RQC2BnyBpK7b2x29BBtLHpCF-SJ_Qq5AeS-5r51ZEXW2pWjInExaXds';
const PUSH_API = '/api/push/';
function pushSupported(){ return !isNative() && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function isIOS(){ return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1); }
/* الآيفون لا يقبل الـPush إلا لتطبيقٍ أُضيف إلى الشاشة الرئيسيّة */
function pushNeedsInstall(){ return isIOS() && !isStandalone(); }
/* هل الخادمُ هو الذي يُرسل الآن؟ فيسكتُ المُجدوِلُ المحلّيُّ كيلا يصل الإشعارُ مرّتين */
function pushActive(){ try{ return !!settings.push && pushSupported() && Notification.permission==='granted'; }catch(e){ return false; } }
function b64ToU8(s){
  const b=atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));
  return Uint8Array.from(b, c=>c.charCodeAt(0));
}
function sameKey(sub){
  try{
    const a=new Uint8Array(sub.options.applicationServerKey), b=b64ToU8(PUSH_KEY);
    return a.length===b.length && a.every((x,i)=>x===b[i]);
  }catch(e){ return true; }
}
async function pushSubGet(){ try{ return await (await navigator.serviceWorker.ready).pushManager.getSubscription(); }catch(e){ return null; } }
function pushBody(sub){
  const g=geoStore();
  return {
    subscription: sub.toJSON(),
    lat: g ? g.lat : null, lng: g ? g.lng : null,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    prefs: { prayer: settings.pushPrayer!==false, pre: !!settings.notif && preMin()>0, preMin: preMin(), azkar: !!settings.notif, salat: !!settings.salat, kahf: !!settings.notif }
  };
}
async function pushPost(path, body){
  const r=await fetch(PUSH_API+path, { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(body) });
  if(!r.ok) throw new Error('push '+path+' '+r.status);
}
async function pushSync(){
  if(!pushActive()) return;
  const sub=await pushSubGet(); if(!sub) return;
  await pushPost('subscribe', pushBody(sub));
}
/* تغيّرُ الموقع أو الاختيارات: يُرسَل مرّةً واحدةً بعد سكون ثانيتين */
function pushSyncSoon(){
  if(!settings.push) return;
  clearTimeout(window.__pushT);
  window.__pushT=setTimeout(()=>{ pushSync().catch(()=>{}); }, 2000);
}
/* العاملُ الخدميّ القديم (قبل v224) لا يعرف رسائل push: لو اشتُرك المستخدمُ
   وهو النشِط، لَوصلت الرسائلُ ولم يعرضها أحد. والنسخةُ الجديدة تبقى «منتظِرة»
   حتى يُغلق المستخدمُ كلَّ النوافذ، فنُفعّلها هنا قبل الاشتراك — دون إعادة تحميل. */
async function pushEnsureFreshSW(reg){
  try{ await reg.update(); }catch(e){}
  const w = reg.installing;
  if(w && w.state==='installing'){
    await new Promise(res=>{ const f=()=>{ if(w.state!=='installing'){ w.removeEventListener('statechange',f); res(); } };
      w.addEventListener('statechange',f); setTimeout(res, 8000); });
  }
  if(reg.waiting){
    await new Promise(res=>{
      navigator.serviceWorker.addEventListener('controllerchange', res, { once:true });
      reg.waiting.postMessage({ type:'skipWaiting' });
      setTimeout(res, 4000);
    });
  }
}
async function pushEnable(){
  if(!pushSupported()) throw 'unsupported';
  if(pushNeedsInstall()) throw 'ios-install';
  const perm = Notification.permission==='granted' ? 'granted' : await Notification.requestPermission();
  if(perm!=='granted') throw 'denied';
  const reg=await navigator.serviceWorker.ready;
  await pushEnsureFreshSW(reg);
  let sub=await reg.pushManager.getSubscription();
  if(sub && !sameKey(sub)){ await sub.unsubscribe(); sub=null; }
  if(!sub) sub=await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:b64ToU8(PUSH_KEY) });
  try{ await pushPost('subscribe', pushBody(sub)); }
  catch(e){ try{ await sub.unsubscribe(); }catch(_){} throw e; }   // لا اشتراكَ محلّيًّا بلا سجلٍّ في الخادم
  settings.push=true; store.set('az_settings', settings);
}
async function pushDisable(){
  const sub=await pushSubGet();
  settings.push=false; store.set('az_settings', settings);
  if(!sub) return;
  try{ await pushPost('unsubscribe', { endpoint: sub.endpoint }); }catch(e){}   // إن تعذّر، يمحوه الخادمُ حين يُجيب الدفعُ بانتهائه
  try{ await sub.unsubscribe(); }catch(e){}
}
function pushRender(msg){
  const tg=$('#push-toggle'), row=$('#push-row'), prow=$('#push-prayer-row'), note=$('#push-note');
  if(!tg||!note) return;
  if(!pushSupported()){
    row.style.display='none'; prow.style.display='none'; $('#push-test').style.display='none';
    note.style.display = pushNeedsInstall() ? '' : 'none';
    if(isNative()) return;
    note.textContent = (isIOS() && 'serviceWorker' in navigator)
      ? 'على الآيفون: أضِف التطبيق إلى الشاشة الرئيسيّة (زرّ المشاركة ثم «إضافة إلى الشاشة الرئيسيّة») ثم افتح صفحة الإعدادات هذه منه لتفعيل التذكيرات.'
      : '';
    note.style.display = note.textContent ? '' : 'none';
    return;
  }
  const on = pushActive();
  tg.checked = on;
  prow.style.display = on ? '' : 'none';
  $('#push-test').style.display = on ? '' : 'none';
  $('#push-prayer-toggle').checked = settings.pushPrayer!==false;
  note.style.display='';
  if(msg){ note.textContent=msg; return; }
  if(pushNeedsInstall()){
    row.style.display='none';
    note.textContent='على الآيفون: أضِف التطبيق إلى الشاشة الرئيسيّة أوّلًا (زرّ المشاركة ثم «إضافة إلى الشاشة الرئيسيّة») ثم فعِّل هذا الخيار منه.';
  } else if(!on){
    note.textContent='عند التفعيل يحفظ خادمُنا ما يلزم لإرسال التذكير وحدَه: موقعَك مقرَّبًا إلى نحو 11 كم، ومنطقتَك الزمنيّة، واختياراتِك، وعنوانَ الإشعارات. لا اسمَ ولا حسابَ ولا تتبّع، ويُمحى كلُّه بإطفاء الخيار. تفاصيلُ أكثر في سياسة الخصوصيّة.';
  } else if(!geoStore()){
    note.textContent='مفعَّل: تصلك أذكارُ الصباح والمساء والصلاةُ على النبيّ ﷺ والتطبيقُ مغلق. ولإشعار أوقات الصلاة فعِّل الموقع من صفحة الأذان.';
  } else {
    note.textContent='مفعَّل: تصلك التذكيراتُ وإشعارُ كلّ صلاةٍ حتى والتطبيقُ مغلق.';
  }
  /* الآيفون لا يسمح لتطبيق الويب بتشغيل صوتٍ والتطبيقُ مغلق: الإشعارُ بنغمة الهاتف المعتادة (نصٌّ كاملٌ ليُترجَم) */
  if(on && isIOS() && !isNative()) note.textContent = geoStore()
    ? 'مفعَّل: تصلك التذكيراتُ وإشعارُ كلّ صلاةٍ حتى والتطبيقُ مغلق. وعلى الآيفون يصل الإشعارُ بنغمة الهاتف المعتادة لا بصوت الأذان.'
    : 'مفعَّل: تصلك أذكارُ الصباح والمساء والصلاةُ على النبيّ ﷺ بنغمة الهاتف المعتادة والتطبيقُ مغلق. ولإشعار أوقات الصلاة فعِّل الموقع من صفحة الأذان.';
}
const pushToggle = $('#push-toggle');
if(pushToggle){
  pushToggle.addEventListener('change', async ()=>{
    vibrate(6);
    const want = pushToggle.checked;
    pushToggle.disabled = true;
    try{
      if(want){
        await pushEnable();
        showToast('تمّ التفعيل ✓ — ستصلك التذكيراتُ والتطبيقُ مغلق', 4000);
        if(!geoStore()) refreshGeo(true, ()=>{ pushSyncSoon(); pushRender(); });
        pushRender();
      } else { await pushDisable(); pushRender(); }
    }catch(e){
      pushToggle.checked = !want;
      pushRender(
        e==='denied' ? 'الإشعاراتُ محظورةٌ لهذا الموقع — فعِّلها من إعدادات المتصفّح (أو إعدادات الهاتف) ثم أعد المحاولة.'
        : e==='ios-install' ? null
        : e==='unsupported' ? 'متصفّحُك لا يدعم هذه الميزة.'
        : 'تعذّر التفعيل — تأكّد من اتّصالك بالإنترنت ثم أعد المحاولة.');
    }
    pushToggle.disabled = false;
  });
  /* اختبارٌ فوريّ للسلسلة كلِّها: الخادمُ يُرسل إليك رسالةً الآن */
  $('#push-test').addEventListener('click', async ()=>{
    vibrate(6);
    const btn=$('#push-test'); if(btn.dataset.busy) return; btn.dataset.busy='1';
    try{
      const sub=await pushSubGet();
      if(!sub){ showToast('لا اشتراكَ في هذا الجهاز — أطفئ الخيارَ وأعد تفعيله', 4500); return; }
      const r=await fetch(PUSH_API+'test', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({ endpoint: sub.endpoint }) });
      if(r.ok) showToast('أُرسل إليك إشعارٌ من الخادم الآن ✓ — إن لم يظهر خلال ثوانٍ فأخبرنا', 5000);
      else if(r.status===429) showToast('انتظر نحو نصف دقيقة ثم أعد التجربة', 3500);
      else if(r.status===404 || r.status===410) showToast('انتهى اشتراكُك عند الخادم — أطفئ الخيارَ وأعد تفعيله', 4500);
      else showToast('تعذّر الإرسال من الخادم الآن ('+r.status+') — أعد المحاولة لاحقًا', 4500);
    }catch(e){ showToast('تعذّر الاتّصال بالخادم — تحقّق من الإنترنت', 3500); }
    finally{ delete btn.dataset.busy; }
  });
  $('#push-prayer-toggle').addEventListener('change', e=>{
    settings.pushPrayer = e.target.checked; saveSettings(); vibrate(6);
  });
  pushRender();
}
/* عند الفتح: لو زال الاشتراكُ من المتصفّح (مسحَ المستخدمُ بياناته، أو انتهى) أُعيد بصمتٍ
   إن كان الإذنُ قائمًا، وإلّا فيُطفأ الخيارُ ويعود التذكيرُ المحلّيُّ كما كان. */
async function pushInit(){
  try{
    if(!settings.push || !pushSupported()) return;
    if(Notification.permission!=='granted'){ settings.push=false; store.set('az_settings', settings); pushRender(); return; }
    const reg=await navigator.serviceWorker.ready;
    let sub=await reg.pushManager.getSubscription();
    if(sub && !sameKey(sub)){ await sub.unsubscribe(); sub=null; }
    if(!sub) sub=await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:b64ToU8(PUSH_KEY) });
    await pushPost('subscribe', pushBody(sub));
    pushRender();
  }catch(e){ /* بلا شبكة: نُعيد المحاولة في الفتحة التالية */ }
}
setTimeout(pushInit, 3000);

/* ===== الأذان على مستوى النظام — التطبيقُ الأصليّ وحدَه =====
   في متصفّح الويب لا سبيلَ إلى رفع الأذان والتطبيقُ مغلق، فنُخفي الخيار
   كيلا يَعِدَ التطبيقُ بما لا يفي به. وفي التطبيق الأصليّ نُظهره ونربطه. */
const adhanToggle = $('#adhan-toggle');
adhanToggle.checked = settings.adhan!==false;
adhanToggle.addEventListener('change', ()=>{
  settings.adhan = adhanToggle.checked; saveSettings(); vibrate(6);
  try{ scheduleNativeNotifs(); }catch(e){}
  showToast(settings.adhan ? 'سيُرفع الأذانُ عند دخول وقت كلّ صلاة ✓' : 'أُوقِف الأذان — تبقى التذكيراتُ النصّيّة', 3000);
});

const volStopToggle = $('#adhan-volstop-toggle');
if(volStopToggle){
  volStopToggle.checked = settings.adhanVolStop===true;      // افتراضًا: «خفض الصوت» يخفّض صوتَ الأذان ولا يوقفه (أمرٌ من فريد، 8 ديسمبر 2026)
  volStopToggle.addEventListener('change', ()=>{
    settings.adhanVolStop = volStopToggle.checked; saveSettings(); vibrate(6);
    try{ scheduleNativeNotifs(); }catch(e){}
    showToast(settings.adhanVolStop ? 'سيُوقَف الأذانُ بضغط «خفض الصوت» ✓' : 'زرُّ «خفض الصوت» يخفّض صوتَ الأذان فقط', 3200);
  });
}

/* زرُّ القفل/التشغيل يوقف الأذان (طلبُ فريد، 16 ديسمبر 2026؛ 2.0.151): مفعَّلٌ افتراضيًّا */
const powerStopToggle = $('#adhan-powerstop-toggle');
if(powerStopToggle){
  powerStopToggle.checked = settings.adhanPowerStop!==false;
  powerStopToggle.addEventListener('change', ()=>{
    settings.adhanPowerStop = powerStopToggle.checked; saveSettings(); vibrate(6);
    try{ scheduleNativeNotifs(); }catch(e){}
    showToast(settings.adhanPowerStop ? 'سيُوقَف الأذانُ بالضغط مرّتين على زرّ القفل ✓' : 'زرُّ القفل لا يوقف الأذان', 3200);
  });
}

/* ===== إبقاءُ الشاشة مضيئة (طلبُ فريد، 17 نوفمبر 2026): افتراضًا أثناء التلاوة/التحفيظ/الذكر المسموع/«تمرير للقراءة»، أو ما دام التطبيقُ مفتوحًا، أو لا ===== */
let __awakeOn=false, __awakeLastActive=0, __wakeLock=null;
function awakeWanted(){
  const m=settings.awake||'play';
  if(m==='off' || document.hidden) return false;
  if(m==='always') return true;
  const playing=['reciter-audio','hifz-audio','dhikr-audio'].some(id=>{ const a=document.getElementById(id); return a && !a.paused && !a.ended && a.currentTime>0; });
  if(playing || __autoRead) __awakeLastActive=Date.now();
  return Date.now()-__awakeLastActive < 8000;      // مهلةٌ قصيرةٌ للفواصل بين الآيات
}
async function awakeApply(want){
  if(want===__awakeOn) return; __awakeOn=want;
  try{
    const P=adhanPlugin();
    if(P && P.keepScreenOn){ await P.keepScreenOn({ on:want }); return; }
    if('wakeLock' in navigator){
      if(want){ __wakeLock=await navigator.wakeLock.request('screen'); __wakeLock.addEventListener('release',()=>{ __awakeOn=false; }); }
      else if(__wakeLock){ await __wakeLock.release(); __wakeLock=null; }
    }
  }catch(e){ __awakeOn=false; }
}
function awakeTick(){ try{ awakeApply(awakeWanted()); }catch(e){} }
setInterval(awakeTick, 2000);
document.addEventListener('visibilitychange', awakeTick);
const awakeSel=$('#awake-select');
if(awakeSel){ awakeSel.value=settings.awake||'play'; awakeSel.addEventListener('change', ()=>{ settings.awake=awakeSel.value; saveSettings(); vibrate(6); awakeTick(); }); }

const recqSel=$('#recq-select');
if(recqSel){ recqSel.value=recHQ()?'hi':'lo'; recqSel.addEventListener('change', ()=>{ settings.recQ=recqSel.value; saveSettings(); vibrate(6); try{ renderListenList(); }catch(e){}
  showToast(recHQ() ? 'التلاوةُ بأعلى جودةٍ متاحة' : 'التلاوةُ بحجمٍ أصغر لتوفير البيانات', 2600); }); }
const preMinSel=$('#premin-select');
if(preMinSel){ preMinSel.value=String(preMin()); preMinSel.addEventListener('change', ()=>{
  settings.preMin=Number(preMinSel.value); saveSettings(); vibrate(6);
  try{ scheduleNativeNotifs(); }catch(e){} try{ pushSyncSoon(); }catch(e){}
  showToast(settings.preMin ? 'سيصلك التنبيه قبل كلّ صلاةٍ بـ'+preMinTxt(settings.preMin) : 'لن يصلك تنبيهٌ قبل الصلاة، والأذانُ في وقته كما هو', 3200); }); }

const markModeSel=$('#markmode-select');
if(markModeSel){ markModeSel.value=settings.markMode||'read'; markModeSel.addEventListener('change', ()=>{
  settings.markMode=markModeSel.value; saveSettings(); vibrate(6);
  showToast(settings.markMode==='both' ? 'اضغط رقمَ الآية ثم اختر: التلاوة أو التحفيظ' : (settings.markMode==='hifz' ? 'رقمُ الآية يحفظ الآن موضعَ تحفيظك' : 'رقمُ الآية يحفظ الآن موضعَ تلاوتك'), 3200); }); }

const readRemToggle = $('#readrem-toggle');
if(readRemToggle){
  readRemToggle.checked = settings.readRem!==false;
  readRemToggle.addEventListener('change', ()=>{
    settings.readRem = readRemToggle.checked; saveSettings(); vibrate(6);
    try{ planReadReminder(); }catch(e){}
    showToast(settings.readRem ? 'سيصلك تذكيرٌ إن مضى يومٌ بلا قراءة ✓' : 'أُوقِف تذكيرُ القراءة', 2800);
  });
}

const salatToggle = $('#salat-toggle');
salatToggle.checked = settings.salat;
salatToggle.addEventListener('change', async ()=>{
  if(salatToggle.checked){
    settings.salat=true; saveSettings(); scheduleChecks();
    // تذكير داخل التطبيق يعمل دائمًا؛ وإشعارات النظام إن سُمح بها
    try{ const p = await askNotifPerm();
      if(p==='granted') fireNotification('صَلِّ على الحبيب ﷺ', ['اللهم صلِّ وسلّم على سيّدنا محمد ﷺ'], null, true);
    }catch(e){}
    showSalatToast();
  } else { settings.salat=false; saveSettings(); }
});


/* notification content pool (short, both riwayat-safe) */
const POOL = [
  'سبحان الله وبحمده، سبحان الله العظيم','لا إله إلا الله وحده لا شريك له',
  'الحمد لله رب العالمين','اللهم صلِّ وسلّم على نبينا محمد','أستغفر الله العظيم وأتوب إليه',
  'لا حول ولا قوة إلا بالله','حسبي الله لا إله إلا هو عليه توكلت','رضيت بالله رباً وبالإسلام ديناً وبمحمد ﷺ نبياً',
  'بسم الله الذي لا يضر مع اسمه شيء','اللهم أعني على ذكرك وشكرك وحسن عبادتك','يا حي يا قيوم برحمتك أستغيث','اللهم إني أسألك علماً نافعاً ورزقاً طيباً'
];
function pickThree(){
  const a=[...POOL]; const out=[];
  for(let i=0;i<3 && a.length;i++){ out.push(a.splice(Math.floor(Math.random()*a.length),1)[0]); }
  return out;
}
function fireNotification(title, lines, data, force){
  /* الأصليّ: التذكيراتُ الدوريّة مجدوَلةٌ على النظام (scheduleNativeNotifs)؛ فلا نُكرّرها هنا، وإنّما التجارب فقط */
  if(isNative()){ if(force) nativeTestNotif(title, lines); return; }
  const body = lines.join('\n');
  if(!('Notification' in window) || Notification.permission!=='granted') return;
  if(navigator.serviceWorker && navigator.serviceWorker.controller){
    navigator.serviceWorker.ready.then(reg=> reg.showNotification(title,{
      body, dir:'rtl', lang:'ar', icon:'icons/icon-192.png', badge:'icons/icon-192.png',
      tag:'azkar-reminder', renotify:true, vibrate:[40,60,40], data:data||null
    })).catch(()=>{});
  } else {
    const n=new Notification(title,{ body, dir:'rtl', lang:'ar', icon:'icons/icon-192.png' });
    if(data) n.onclick=()=>{ window.focus(); applyNotifNavigation(data); n.close(); };
  }
}
/* اختصاراتُ الأيقونة (الضغط المطوّل) وروابطُ المشاركة تحمل وسمًا في آخر
   الرابط: ‎#morning‎ و‎#evening‎ و‎#wird‎ و‎#tasbih‎ وسائرُ أقسام الأذكار.
   وكانت لا تُقرأ، فيُفتح التطبيقُ على تبويبه الافتراضيّ أيًّا كان المطلوب. */
function routeFromHash(){
  const h=(location.hash||'').replace(/^#/,'').trim();
  if(!h) return false;
  const direct={ wird:{action:'wird'}, mushaf:{action:'wird'}, kahf:{action:'kahf'},
                 tasbih:{action:'tasbih'}, listen:{action:'listen'}, settings:{action:'settings'} };
  if(direct[h]){ applyNotifNavigation(direct[h]); return true; }
  const tq=h.match(/^talqin-(\d{1,3})-(\d{1,3})(-w)?$/);   // من صفحة «تعلّم التجويد»: افتح «ردِّد وقارِن» على هذه الآية
  if(tq){ applyNotifNavigation({action:'talqin', s:+tq[1], a:+tq[2], riw:tq[3]?'warsh':'hafs'}); return true; }
  if(CATS.find(c=>c.id===h)){ applyNotifNavigation({action:'azkar', tab:h}); return true; }
  return false;
}
/* التنقّل المباشر عند الضغط على الإشعار — نفس الصفحة المقصودة لا الشاشة الرئيسية فقط */
function applyNotifNavigation(data){
  if(!data || !data.action) return;
  try{
    if(data.action==='azkar'){
      const t=document.querySelector('.tab[data-s="s-azkar"]'); if(t) t.click();
      if(data.tab && CATS.find(c=>c.id===data.tab)){
        currentTab=data.tab; azPicked();
        $$('#time-seg button').forEach(b=>b.classList.toggle('on', b.dataset.t===data.tab));
        renderAzkar();
      }
    } else if(data.action==='resume'){
      /* إشعارُ «تابِع القراءة»: يفتح القرآنَ عند علامتك بالضبط (لا عند أوّل المصحف) */
      const t=document.querySelector('.tab[data-s="s-wird"]'); if(t) t.click();
      let tries=0;
      const go=()=>{
        const mk=settings.mushafMark; if(!mk || mk.ai==null) return;
        if(WIRD && WIRD.sur && document.querySelector('#wird-body .wird-num[data-ai]')){ jumpToMark(mk.ai); return; }
        if(++tries<25) setTimeout(go, 250);
      };
      setTimeout(go, 400);
    } else if(data.action==='talqin'){
      (async()=>{
        try{
          /* الروايةُ تُضبَط قبل التحميل وحساب الآيات (من صفحة «تعلّم التجويد»: «-w» = ورش، وإلّا حفص) */
          const riw=data.riw==='warsh'?'warsh':'hafs';
          const pr=HZ_PRESETS.find(x=>x.id==='echo'); if(pr){ settings.hifz=Object.assign(hzCfg(), pr.c, {riw}); saveSettings(); }
          if(!(await hzLoad(riw))) return;
          const si=Math.min(Math.max((+data.s||1)-1,0),113), n=hzCount(si), a=Math.min(Math.max(+data.a||1,1),n);
          __hzSel={ si, from:a, to:a };
          const t=document.querySelector('.tab[data-s="s-listen"]'); if(t) t.click();
          applyListenMode('hifz');
        }catch(e){}
      })();
    } else if(data.action==='wird'){
      const t=document.querySelector('.tab[data-s="s-wird"]'); if(t) t.click();
    } else if(data.action==='kahf'){
      const t=document.querySelector('.tab[data-s="s-wird"]'); if(t) t.click();
      settings.wirdMode='mushaf'; saveSettings();
      $$('#wird-mode-seg button').forEach(b=>b.classList.toggle('on', b.dataset.m==='mushaf'));
      setTimeout(()=>{
        try{
          if(WIRD && WIRD.sur){
            const idx=WIRD.sur.findIndex(s=>s.s===KAHF_SURA_NUM);
            if(idx>=0){ settings.mushafSura=idx; saveSettings();
              const sel=$('#sura-select'); if(sel) sel.value=idx; scrollToSura(idx, true); }
          }
        }catch(e){}
      }, 900);
    } else if(data.action==='listen'){
      const t=document.querySelector('.tab[data-s="s-listen"]'); if(t) t.click();
    } else if(data.action==='tasbih'){
      const t=document.querySelector('.tab[data-s="s-tasbih"]'); if(t) t.click();
    } else if(data.action==='settings'){
      const t=document.querySelector('.tab[data-s="s-settings"]'); if(t) t.click();
    }
  }catch(e){}
}
/* يُقرأ الوسمُ عند الإقلاع وعند تغيّره — فمن ضغط اختصارًا والتطبيقُ مفتوحٌ
   أصلًا لا يُعاد تحميلُ الصفحة، وإنّما يتغيّر الوسمُ وحدَه. */
window.addEventListener('hashchange', ()=>{ try{ routeFromHash(); }catch(e){} });
/* الصفحةُ الأولى هي الوِرد: تُبنى عند الإقلاع كما لو ضُغط تبويبُها */
setTimeout(()=>{ try{ const t=document.querySelector('.tab.on'); if(t && t.dataset.s==='s-wird') openWird(); }catch(e){} }, 0);
setTimeout(()=>{ try{ routeFromHash(); }catch(e){} }, 300);
navigator.serviceWorker && navigator.serviceWorker.addEventListener('message', e=>{
  if(e.data && e.data.type==='navigate') applyNotifNavigation(e.data.data);
});
/* إمكانيّةُ الوصول: كلُّ مفتاحٍ وقائمةٍ في الإعدادات يأخذ اسمَه من نصّ صفّه، فيقرؤه قارئُ الشاشة */
(function labelSettingsControls(){
  try{
    let n=0;
    document.querySelectorAll('.row > .k, .selectrow > .k').forEach(k=>{
      const row=k.parentNode, c=row.querySelector('input,select');
      if(!c || c.getAttribute('aria-label') || c.getAttribute('aria-labelledby')) return;
      if(!k.id) k.id='k-lbl-'+(++n);
      c.setAttribute('aria-labelledby', k.id);
    });
    const q=document.getElementById('quran-search-input');
    if(q && !q.getAttribute('aria-label')) q.setAttribute('aria-label','ابحث في القرآن');
  }catch(e){}
})();
(function handleNotifOpenParam(){
  try{
    const u=new URL(location.href);
    const open=u.searchParams.get('open');
    if(open){
      const data=JSON.parse(open);
      u.searchParams.delete('open');
      history.replaceState({}, '', u.pathname+u.search);
      setTimeout(()=> applyNotifNavigation(data), 300);
    }
  }catch(e){}
})();

/* client-side scheduler: تذكير بأذكار الصباح/المساء/النوم + 6 تذكيرات متفرّقة بالصلاة على النبي ﷺ
   (أفضل جهد أثناء فتح التطبيق أو تشغيله في الخلفية) */
/* كلُّ التذكيرات تبدأ بعد الفجر بخمسين دقيقة وتنتهي عند العاشرة ليلًا (والأذانُ في وقته دائمًا).
   وبلا موقعٍ لا يُعرَف الفجرُ فيبدأ اليومُ عند الثامنة. */
const FAJR_LAG_MIN=50, NOTIF_FROM=8, NOTIF_TO=22;
const AFTER_PRAYER_MIN=20;                      // أذكارُ المساء بعد العصر بهذه الدقائق
const SALAT_HOURS=[5,7,9,11,13,15,17,19,21];    // الصلاةُ على النبيّ ﷺ كلَّ ساعتين (ما بعد بدء النافذة منها فقط)
const SALAT_HOURS_FRIDAY=SALAT_HOURS;
const SALAT_MSGS=[
  {t:'الصلاةُ الإبراهيميّة ﷺ',
   b:'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ'},
  {t:'صَلِّ على الحبيب المصطفى ﷺ', b:'اللهم صلِّ وسلِّم على حبيبنا المصطفى محمدٍ ﷺ', fri:true},
  {t:'صَلِّ على الحبيب ﷺ',        b:'اللهم صلِّ وسلّم على سيّدنا محمد ﷺ', fri:true},
  {t:'قال الله تعالى',
   b:'﴿إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا﴾ [الأحزاب: 56]'},
];
const FRIDAY_SALAT_TITLE='يوم الجمعة — أكثِر من الصلاة على الحبيب ﷺ';
const TAHLIL_TEXT='لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير';
/* ما يُكتب مع إشعار «بقي عشر دقائق على الصلاة» — بأسلوبٍ لطيف، وبلا حديثٍ منسوب */
const PRE_NOTES=[
  'اترك كلَّ ما بيدك الآن وتفرّغ للصلاة؛ فهي راحةُ قلبك وزادُ يومك.',
  'أمسِك عمّا أنت فيه، وتوضّأ وتهيّأ للصلاة — لحظاتٌ بينك وبين ربّك.',
  'اترك الدنيا قليلًا وأقبِل على الصلاة؛ ما شغلك سينتظرك، والصلاةُ لا تنتظر.',
];
/* الجهازُ (أو متصفّحُه) قد يحمل قاعدةَ توقيتٍ قديمةً: عاد المغربُ إلى توقيت غرينيتش (GMT) ثابتًا
   يومَ 20 سبتمبر 2026 (المرسوم 2.26.530)، ومن لم تُحدَّث قاعدتُه ما زال يحسب GMT+1، فتظهر المواقيتُ
   المعروضةُ بساعةٍ زائدة (والأذانُ الفعليّ صحيحٌ لأنّه يُجدوَل بلحظةٍ مطلقة).
   TZ_SKEW = ما زاد في حساب الجهاز عن الحقيقة بالدقائق (60 للجهاز القديم، 0 لغيره). يُصحَّح به العرضُ
   وساعاتُ التذكير فقط، ولا يمسّ حسابَ المواقيت ولا لحظةَ الأذان. */
const TZ_SKEW=(function(){
  try{
    const tz=Intl.DateTimeFormat().resolvedOptions().timeZone, now=new Date();
    if(/^Africa\/(Casablanca|El_Aaiun)$/.test(tz) && now.getTime()>=Date.UTC(2026,8,20,1,0)) return -now.getTimezoneOffset();
  }catch(e){}
  return 0;
})();
const lclShift=d=>TZ_SKEW ? new Date(d.getTime()-TZ_SKEW*60000) : d;    // حقولُ الساعة واليوم فيه صحيحة
const lclAt=d=>TZ_SKEW ? new Date(d.getTime()+TZ_SKEW*60000) : d;       // لحظةٌ بُنيت بـsetHours المحلّيّ فتُصحَّح
function isFridayNow(){ return lclShift(new Date()).getDay()===5; }
function salatHoursToday(){ return isFridayNow() ? SALAT_HOURS_FRIDAY : SALAT_HOURS; }
function dayOfYear(d){ const x=lclShift(d); return Math.floor((Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())-Date.UTC(x.getFullYear(),0,0))/864e5); }
/* نافذةُ التنبيهات ليومٍ: من الفجر + 50 دقيقة (أو 08:00 بلا موقع) إلى 22:00 */
function notifBounds(day, pt){
  const at=(h)=>{ const x=new Date(day); x.setHours(h,0,0,0); return new Date(lclAt(x).getTime()); };
  let from=null;
  try{
    if(!pt){ const g=geoStore(); if(g) pt=computePrayers(g.lat,g.lng,day); }
    if(pt && pt.fajr) from=new Date(+pt.fajr+FAJR_LAG_MIN*60000);
  }catch(e){}
  return { from: from||at(NOTIF_FROM), to: at(NOTIF_TO) };
}
function inNotifWindow(t, pt){ const b=notifBounds(new Date(t), pt); return +t>=+b.from && +t<=+b.to; }
function salatMsg(d, slot, friday){
  const m=SALAT_MSGS[(dayOfYear(d)+slot)%SALAT_MSGS.length];
  return { title:(friday && m.fri) ? FRIDAY_SALAT_TITLE : m.t, body:m.b };
}
/* مدّةُ التنبيه قبل الصلاة: يختارها المستخدم (0 = بلا تنبيه)، والافتراضيّ 10 — ومرآتُها في push-core.mts (preLeadMin) */
function preMin(){ const n=(settings.preMin==null) ? 10 : Number(settings.preMin); return [0,5,10,15,20,30].includes(n) ? n : 10; }
function preMinTxt(n){ return n<=10 ? n+' دقائق' : n+' دقيقة'; }
function preMsg(nm, d, idx, n){
  n=n||preMin()||10;
  return { title:'اقترب وقت صلاة '+nm, body:'تبقّى '+preMinTxt(n)+' على صلاة '+nm+'. '+PRE_NOTES[(dayOfYear(d)+idx)%PRE_NOTES.length] };
}
/* خطّةُ تذكيرات يومٍ واحد — مصدرٌ واحدٌ للتطبيق الأصليّ (يجدولها على النظام) وللمتصفّح (يُطلقها وهو مفتوح).
   d: يومٌ محلّيّ، pt: مواقيتُه (أو null بلا موقع). كلُّ عنصر: {id, flag:'notif'|'salat', at:Date, title, body, data} */
function dayReminders(d, pt){
  const out=[], fri=lclShift(d).getDay()===5;
  const atH=(h,m)=>{ const x=new Date(d); x.setHours(h,m||0,0,0); return new Date(lclAt(x).getTime()); };
  const win=notifBounds(d, pt);
  const add=(id,flag,at,title,body,data)=>{ if(at && +at>=+win.from && +at<=+win.to) out.push({id,flag,at,title,body,data:data||null}); };
  // أوّلُ تنبيهٍ في اليوم: أذكارُ الصباح عند بدء النافذة (الفجر + 50 دقيقة)، ثم الذكر العظيم بعده بربع ساعة
  add('morning','notif',win.from,'حان وقت أذكار الصباح 🌅','بعد صلاة الفجر — ابدأ يومك بأذكار الصباح، تحصينًا وبركة',{action:'azkar',tab:'morning'});
  add('tahlil','notif',new Date(+win.from+15*60000),'ذِكرٌ عظيمٌ كلَّ صباح 🤍',TAHLIL_TEXT+'\nوقد ورد فضلٌ عظيمٌ لمن قالها مئةَ مرّةٍ في اليوم (متّفقٌ عليه)',{action:'azkar',tab:'morning'});
  const ev=(pt&&pt.asr)?new Date(+pt.asr+AFTER_PRAYER_MIN*60000):atH(17,0);
  add('evening','notif',ev,'حان وقت أذكار المساء 🌇','بعد صلاة العصر — لا تنسَ أذكار المساء',{action:'azkar',tab:'evening'});
  add('sleep','notif',atH(22,0),'حان وقت أذكار النوم 🌙','قبل أن تنام، اختم يومك بأذكار النوم',{action:'azkar',tab:'sleep'});
  SALAT_HOURS.forEach((h,i)=>{ const mg=salatMsg(d,i,fri); add('salat-'+h,'salat',atH(h,0),mg.title,mg.body); });
  if(fri) add('kahf','notif',atH(KAHF_HOUR,0),'اليوم الجمعة — سورة الكهف 📖','من قرأ سورة الكهف يوم الجمعة أضاء له من النور ما بين الجمعتين',{action:'kahf'});
  /* ساعةُ الإجابة يومَ الجمعة (طلبُ فريد، 23 أكتوبر 2026): تذكيران قبل أذان المغرب بـ45 و30 دقيقة (يحتاجان الموقعَ لحساب المغرب).
     الحديث: «يومُ الجمعة ثنتا عشرةَ ساعةً … فالتمسوها آخرَ ساعةٍ بعد العصر» (رواه أبو داود والنسائي). والعلماءُ مختلفون في تعيين الساعة، فالنصُّ «من أرجى ساعات الإجابة». */
  if(fri && pt && pt.maghrib && isFinite(+pt.maghrib)){
    const mg=+pt.maghrib;
    add('dua45','notif',new Date(mg-45*60000),FRIDAY_DUA_TITLE,'بقي نحو 45 دقيقة على أذان المغرب — اقتربت من أرجى ساعات الإجابة يومَ الجمعة. جاء في الحديث: «فالتمسوها آخرَ ساعةٍ بعد العصر» (أبو داود والنسائي). أكثِر من الدعاء والصلاة على النبيّ ﷺ');
    add('dua30','notif',new Date(mg-30*60000),FRIDAY_DUA_TITLE,'بقي نحو 30 دقيقة على أذان المغرب — فرِّغ قلبَك للدعاء الآن، فهي من أرجى ساعات الإجابة يومَ الجمعة 🤲');
  }
  return out;
}
const FRIDAY_DUA_TITLE='ساعةُ الإجابة يوم الجمعة 🤲';
// تذكير قراءة سورة الكهف يوم الجمعة
const KAHF_HOUR=10;
const KAHF_SURA_NUM=18;
/* تذكير بقراءة القرآن مرّتين يوميًّا — يتوقّف تلقائيًّا إن كان قد قرأ اليوم */
const QURAN_READ_SLOTS=[
  {h:12, title:'📖 لا تنسَ وِردك من القرآن', body:['ولو 8 أسطر فقط تكفي — اقرأ وِردك اليوم'], data:{action:'wird'}},
  {h:20, title:'📖 تذكير بقراءة القرآن',     body:['خصّص دقائق لثمانية أسطر من القرآن قبل أن ينتهي يومك'], data:{action:'wird'}},
];
function scheduleChecks(){
  if(!window.__salatToastTimer){
    window.__salatToastTimer = setInterval(()=>{
      if(settings.salat && !document.hidden && inNotifWindow(Date.now())) showSalatToast();
    }, 40*60*1000);
  }
  if(window.__azTimer) return;
  const check=()=>{
    const now=lclShift(new Date()), h=now.getHours(), m=now.getMinutes();
    const srv=pushActive();   // الخادمُ يُرسل: لا نُكرّر الإشعار (وتبقى التنبيهاتُ داخل التطبيق)
    /* خطّةُ اليوم (أذكار الصباح والمساء والنوم، الصلاةُ على النبيّ ﷺ، سورةُ الكهف): يُطلَق ما حان في آخر 10 دقائق ولم يُطلَق */
    try{
      const g=geoStore(), pt=g ? computePrayers(g.lat,g.lng) : null, nowMs=Date.now();
      const fired = store.get('az_planfired_'+todayKey(), {});
      dayReminders(new Date(), pt).forEach(it=>{
        const dt=nowMs-it.at.getTime();
        if(dt<0 || dt>10*60000 || fired[it.id]) return;
        if(it.flag==='salat' ? !settings.salat : !settings.notif) return;
        fired[it.id]=1; store.set('az_planfired_'+todayKey(), fired);
        if(!srv) fireNotification(it.title, it.body.split('\n'), it.data);
        if(it.flag==='salat') showToast(it.body.length>90 ? it.title : it.body, 6000);
      });
    }catch(e){}
    if(settings.notif && m<10 && !qreadToday()){
      const qslot = QURAN_READ_SLOTS.find(s=>s.h===h);
      if(qslot){
        const fired = store.get('az_qreadfired_'+todayKey(), {});
        if(!fired[h]){ fired[h]=1; store.set('az_qreadfired_'+todayKey(),fired);
          fireNotification(qslot.title, qslot.body, qslot.data); }
      }
    }
    if(settings.notif && !srv) checkPrayerReminder(now);
  };
  check();
  window.__azTimer = setInterval(check, 60*1000);
}
/* تذكير قبل الأذان بالمدّة التي اختارها المستخدم (10 دقائق افتراضًا؛ يحتاج الموقع) */
function checkPrayerReminder(now){
  const PRAYER_REMIND_MIN=preMin(); if(!PRAYER_REMIND_MIN) return;
  const g=geoStore(); if(!g) return;
  const pt=computePrayers(g.lat,g.lng); if(!pt) return;
  const list=[['fajr','الفجر'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
  const fired=store.get('az_prayerfired_'+todayKey(), {});
  let changed=false;
  list.forEach(([k,nm],i)=>{
    const t=pt[k]; if(!t) return;
    const diffMin=(t-Date.now())/60000;
    if(diffMin<=PRAYER_REMIND_MIN && diffMin>PRAYER_REMIND_MIN-1 && !fired[k]){
      fired[k]=1; changed=true;
      if(!inNotifWindow(Date.now(), pt)) return;     // قبل (الفجر + 50 دقيقة) أو بعد العاشرة ليلًا: لا تنبيه
      const mg=preMsg(nm,new Date(),i,PRAYER_REMIND_MIN);
      fireNotification('🕌 '+mg.title, [mg.body]);
    }
  });
  if(changed) store.set('az_prayerfired_'+todayKey(), fired);
}
let __toastT=null;
function showToast(msg, ms, up){
  const el=$('#salat-toast'); if(!el) return;
  el.classList.toggle('up', !!up);   // فوق شريط أزرار التمرير فلا يغطّي «+/−»
  el.textContent=msg;
  el.classList.add('show'); vibrate([20,50,20]);
  clearTimeout(__toastT);
  __toastT=setTimeout(()=> el.classList.remove('show'), ms||6000);
}
function showSalatToast(){ showToast('اللهم صلِّ وسلّم على سيّدنا محمد ﷺ', 6000); }
$('#salat-toast') && $('#salat-toast').addEventListener('click', ()=> $('#salat-toast').classList.remove('show'));

/* ===== زرّ الرجوع (طلبُ فريد، 16 ديسمبر 2026؛ 2.0.151) =====
   كان الرجوعُ يعتمد على سجلّ المتصفّح (pushState/popstate)، وفي تطبيق أندرويد لا يصل ذلك دائمًا إلى الصفحة
   فلا يحدث شيءٌ عند الضغط. الآن خطواتُ الرجوع في دالّةٍ واحدة handleBack():
   في التطبيق يستدعيها زرُّ الرجوع في الهاتف مباشرةً (App «backButton»)، وفي الموقع يستدعيها popstate.
   الترتيب: أعلى نافذةٍ مفتوحة ← القائمةُ الجانبيّة ← العرضُ المتتالي ← أدواتُ المسلم ← المكانُ السابق (NAV)
   ← صفحةُ الأذان؛ وفي صفحة الأذان نافذةُ تأكيدٍ بطراز التطبيق «هل تريد الخروج؟»، ولا يُخرَج إلّا بـ«نعم». */
function closeTopLayer(){
  const mp=$('#mark-pick'); if(mp && mp.classList.contains('show')){ closeMarkPick(); return true; }
  const SEL='#ui-dlg.show, .adh-tour.show, .sinfo-ov.show, .sura-overlay.show, .vid-overlay.show, #quick-pop.show, #install-sheet.show';
  const all=[...document.querySelectorAll(SEL)]; if(!all.length) return false;
  const z=el=>{ const v=parseInt(getComputedStyle(el).zIndex,10); return isNaN(v)?0:v; };
  let top=all[0]; all.forEach(el=>{ if(z(el)>=z(top)) top=el; });     // الأعلى، وعند التساوي آخرُها في الصفحة
  if(top.id==='ui-dlg'){ const b=top.querySelector('.at-next')||top.querySelector('.at-yes'); if(b) b.click(); return true; }
  // كلُّ نافذةٍ هنا تُغلَق بلمس خلفيّتها، فنحاكي تلك اللمسة لتجري دالّةُ إغلاقها نفسُها (إيقافُ صوتٍ، حفظ…)
  top.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
  if(top.classList.contains('show') && !top.classList.contains('adh-tour')) top.classList.remove('show');
  return true;
}
/* ---- الرجوعُ إلى حيث كنتَ تمامًا (طلبُ فريد، 23 ديسمبر 2026) ----
   كلُّ انتقالٍ يحفظ المكانَ الذي غادرتَه: الصفحةُ وقسمُها وموضعُ التمرير، والقائمةُ الجانبيّة أو الأداةُ إن كانت مفتوحة.
   كلُّ صفحةٍ مرّةً واحدةً في السجلّ (آخرُ زيارة)، فلا يطول الرجوعُ ولا يدور. */
const NAV=[]; let __navBusy=false;
const navMode=()=>{ const b=document.querySelector('#tasbih-mode-seg button.on'); return b?b.dataset.t:'fiqh'; };
function navHere(){
  const t=document.querySelector('.tab.on'), o={s:t?t.dataset.s:'s-adhan', y:Math.round(window.scrollY), fd:window.__fromDrawer?1:0};
  try{
    if(o.s==='s-listen') o.m=__listenCat; else if(o.s==='s-tasbih') o.m=navMode(); else if(o.s==='s-azkar') o.m=currentTab;
    else if(o.s==='s-settings'){ const s=document.querySelector('#set-list .set-sec.open'); o.m=s?s.dataset.sec:null; }
    if(document.body.classList.contains('dr-open')){ const b=document.querySelector('#drawer .dr-body'); o.dr=1; o.dy=b?b.scrollTop:0; }
    if(window.SalTools && SalTools.isOpen()) o.tool=SalTools.snap();
  }catch(e){}
  return o;
}
const navKey=o=>o.s+'|'+(o.s==='s-listen'||o.s==='s-tasbih'?o.m:'')+'|'+(o.tool?o.tool.p:'');
function navPush(o){
  if(__navBusy || !o) return; const k=navKey(o);
  for(let i=NAV.length-1;i>=0;i--) if(navKey(NAV[i])===k) NAV.splice(i,1);
  NAV.push(o); if(NAV.length>8) NAV.shift();
}
function navBack(){
  const cur=navKey(navHere());
  while(NAV.length){ const o=NAV.pop(); if(!o.dr && navKey(o)===cur) continue; navTo(o); return true; }
  return false;
}
function navTo(o){
  __navBusy=true;
  try{
    const t=document.querySelector('.tab[data-s="'+o.s+'"]');
    if(t && !t.classList.contains('on')) t.click();
    if(o.s==='s-listen' && o.m!==__listenCat) applyListenMode(o.m);
    else if(o.s==='s-tasbih' && o.m!==navMode()) applyTasbihMode(o.m);
    else if(o.s==='s-azkar' && o.m!==currentTab) showAzkarPage(o.m);
    else if(o.s==='s-settings') setOpen(o.m);
  }catch(e){} finally{ __navBusy=false; }
  window.__fromDrawer=o.fd; hdBackSync();
  if(o.s!=='s-wird') navScroll(o.y);                       // المصحفُ يعود إلى موضعه بنفسه
  if(o.tool) openTools(null, o.tool);
  if(o.dr && window.__drOpen){ window.__drOpen(); const b=document.querySelector('#drawer .dr-body'); if(b) b.scrollTop=o.dy||0; }
}
/* الصفحةُ قد تكتمل بعد إطارٍ أو أكثر: يُعاد الموضعُ حتى يستقرّ، وأوّلُ لمسةٍ تُوقف ذلك */
function navScroll(y){
  let on=true; const off=()=>{ on=false; }, sid=(document.querySelector('.tab.on')||{dataset:{}}).dataset.s;
  ['touchstart','wheel','pointerdown'].forEach(e=>window.addEventListener(e, off, {once:true, passive:true}));
  const go=()=>{ if(on && Math.abs(window.scrollY-y)>2 && document.querySelector('.tab.on[data-s="'+sid+'"]')) window.scrollTo(0,y); };
  go(); requestAnimationFrame(go); [60,180,400,800].forEach(ms=>setTimeout(go, ms));
}
function handleBack(){
  if(closeTopLayer()) return true;
  if(window.__drClose && __drClose()) return true;
  if(__azs){ azsClose(); return true; }
  if(window.SalTools && SalTools.back()) return true;
  if(navBack()) return true;
  const active=document.querySelector('.tab.on');
  if(active && active.dataset.s!=='s-adhan'){ const homeTab=document.querySelector('.tab[data-s="s-adhan"]'); if(homeTab){ __navBusy=true; try{ homeTab.click(); }finally{ __navBusy=false; } } return true; }
  return false;
}
let __exitAsking=false;
function askExit(onYes){
  if(__exitAsking) return; __exitAsking=true;
  uiDialog({t:'الخروج من التطبيق', x:'هل تريد الخروج من تطبيق «صلاتي»؟', ok:'نعم، اخرج', no:'إلغاء'}).then(ok=>{
    __exitAsking=false; if(ok) onYes();
  });
}
(function backGuard(){
  const A=window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App;
  if(isNative() && A && A.addListener){
    // زرُّ الهاتف يصل هنا مباشرةً (وتسجيلُ المستمع يُلغي سلوكَ أندرويد الافتراضيّ)
    try{
      A.addListener('backButton', ()=>{
        if(handleBack()) return;
        askExit(()=>{ try{ A.exitApp(); }catch(e){} });
      });
      window.__nativeBack=1;
      return;
    }catch(e){}
  }
  try{ history.scrollRestoration='manual'; }catch(e){}      // وإلّا أعاد المتصفّحُ تمريرًا قديمًا عند كلّ رجوع
  try{ history.pushState({az:1}, ''); }catch(e){ return; }
  let leaving=false;
  window.addEventListener('popstate', ()=>{
    if(leaving) return;
    if(handleBack()){ history.pushState({az:1},''); return; }
    history.pushState({az:1},'');
    askExit(()=>{ leaving=true; history.go(-2); });
  });
})();
function goBack(){ if(window.__nativeBack){ if(!handleBack()) askExit(()=>{ try{ Capacitor.Plugins.App.exitApp(); }catch(e){} }); } else history.back(); }

/* زرُّ رجوعٍ في ترويسة الصفحات غير الرئيسيّة: يعمل كزرّ الرجوع في الهاتف (فيعود إلى القائمة إن فُتحت منها) */
function hdBackSync(){
  const t=document.querySelector('.tab.on'), sid=t&&t.dataset.s;
  ['s-listen','s-azkar','s-settings','s-tasbih'].forEach(id=>{
    const sec=document.getElementById(id), h=sec&&sec.querySelector('.head'); if(!h) return;
    let b=h.querySelector('.hd-back');
    if(!b){ b=document.createElement('button'); b.type='button'; b.className='hd-back'; b.setAttribute('aria-label','رجوع'); b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="transform:scaleX(var(--bkx,1))"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
      b.addEventListener('click', ()=>{ vibrate(6); goBack(); }); h.insertBefore(b, h.firstChild); }
    b.classList.toggle('on', sid===id && (id==='s-settings' || id==='s-tasbih' || !!window.__fromDrawer));
  });
}
/* ---------- tab switching ---------- */
$$('.tab').forEach(t=> t.addEventListener('click', ()=>{
  const __wasOn=t.classList.contains('on');
  { const from=window.__navFrom||navHere(); window.__navFrom=null; if(!__wasOn || from.dr || from.tool) navPush(from); }
  if(!window.__drNav) window.__fromDrawer=0;
  $$('.tab').forEach(x=>x.classList.remove('on')); t.classList.add('on');
  { const tm=document.getElementById('tab-menu'); if(tm) tm.classList.toggle('on', t.dataset.s==='s-tasbih'||t.dataset.s==='s-settings'); }
  /* صفحةُ الوِرد تُموضِع نفسَها بعدُ على آخر موضعٍ بلغه القارئ، فلا تُصفَّر
     هنا وإلّا رجع إلى أوّل الصفحة ثمّ قفز، وربّما كُتب الصفرُ مكانَ موضعه.
     وتُصفَّر قبل إظهار الصفحة الجديدة لا بعده، فلا يُرسَم إطارٌ واحدٌ على موضع الصفحة السابقة (شكوى فريد، 6 ديسمبر 2026) */
  if(t.dataset.s!=='s-wird') window.scrollTo(0,0);
  $$('.screen').forEach(s=>s.classList.remove('active'));
  $('#'+t.dataset.s).classList.add('active');
  if(t.dataset.s!=='s-wird'){ ['#mushaf-jump','#q-zoom-float','#riwaya-float','#mark-float'].forEach(x=>{ const e=$(x); if(e) e.classList.remove('show'); }); }
  if(t.dataset.s==='s-wird'){
    /* «صلِّ على الحبيب ﷺ» تزول حين يجهز المصحفُ، بعد حدٍّ أدنى قصير (كانت 2.7ث مع سطر الصلاة القادمة فبدت طويلةً على الهاتف — شكوى فريد، 6 ديسمبر 2026)،
       والانتظارُ الأقصى 6ث بدل 12 */
    if(!__wasOn){
      const tg=window.__qTarget; window.__qTarget=null;   // رابطُ آيةٍ: حزبُها أوّلًا
      const qf=tg==null && quranFirstUse() && !window.__wirdReady;   // أوّلُ فتحٍ للقرآن: الحزبُ الأوّل فورًا ونافذةُ الشرح
      qsalHold(async()=>{ openWird(qf?{first:true}:{part:true, target:tg}); await waitFor(()=>mushafReady()||$('#wird-body').dataset.mode==='first', 6000); },
        qf ? 900 : (nextPrayerInfo()?1500:1000), true).then(qf ? quranIntro : quranHint);
    }
    else openWird();
  }
  if(t.dataset.s==='s-listen') openListen();
  if(t.dataset.s==='s-adhan'){ try{ tickPrayerBar(); adhPaintDate(); }catch(e){} }
  if(t.dataset.s==='s-azkar' && !window.__drNav && !__navBusy){ try{ azAutoCat(catMeta(currentTab).hidden); }catch(e){} }
  if(t.dataset.s==='s-azkar' && !__wasOn) setTimeout(azsGuideMaybe, 1100);
  if(t.dataset.s==='s-settings'){ try{ renderBackupStatus(); }catch(e){} try{ renderQdlBar(); }catch(e){} }
  if(t.dataset.s==='s-tasbih'){
    const on=document.querySelector('#tasbih-mode-seg button.on');
    if(on && on.dataset.t==='fiqh' && !(__navBusy && window.FIQH && $('#fiqh-body').childElementCount)){ try{ openFiqh(); }catch(e){} }
  }
  if(t.dataset.s!=='s-wird'){ try{ stopAutoRead(); }catch(e){} }
  if(t.dataset.s!=='s-adhan' && window.__mzStop) window.__mzStop();
  try{ renderFollowPill(); renderAutoReadPill(); npBar(); }catch(e){}
  /* زرُّ الرجوع يوضَع في الإطار نفسِه: كان يُضاف بعد 120ms فتنزل الصفحةُ فجأةً فتبدو كأنّها حُمِّلت مرّتين */
  try{ hdBackSync(); }catch(e){}
  setTimeout(hdBackSync, 0);
}));

let __splashTimer=null;
/* لمسةٌ واحدةٌ تُغلق شاشةَ الافتتاح — لا يُنتظر من استعجل */
(function(){ const s=document.getElementById('splash'); if(!s) return;
  /* بعد زوالها تُزال من العرض تمامًا، فلا تبقى نجمتُها تدور خفيّةً طوالَ الجلسة (تستهلك البطارية) */
  const off=()=>{ s.style.display='none'; };
  s.addEventListener('animationend', e=>{ if(e.target===s && (e.animationName==='splashAuto'||e.animationName==='splashOut')) off(); });
  setTimeout(off, 3000);
  s.addEventListener('click', ()=>{ s.classList.add('gone'); }, {once:true}); })();
/* ===== «صلِّ على الحبيب ﷺ» عند فتح القرآن (طلبُ فريد، 20 أكتوبر 2026) =====
   نصٌّ بخطّ أميري ينزل من أعلى الشاشة إلى وسطها ثم يتلاشى، فلا يملّ المستخدمُ وهو ينتظر المصحف.
   لا يمسّ المصحفَ ولا إعداداتِه؛ طبقةٌ مستقلّةٌ تُلمَس فتزول. */
let __qsAt=0;
function qsalEl(){
  let o=document.getElementById('qsal');
  if(!o){
    o=document.createElement('div'); o.id='qsal'; o.setAttribute('aria-hidden','true');
    o.innerHTML='<div class="qs-z"></div><div class="qs-box"><div class="qs-orn"><i></i><b></b><i></i></div><div class="qs-t">صلِّ على الحبيب ﷺ</div><div class="qs-orn"><i></i><b></b><i></i></div><div class="qs-np" data-noi18n></div></div>';
    o.addEventListener('click',()=>qsalHide(0));
    document.body.appendChild(o);
  }
  return o;
}
/* سطرُ الصلاة القادمة تحت العبارة (طلبُ فريد، 24 نوفمبر 2026): أيُّ صلاةٍ وكم بقي عليها بالساعة والدقيقة */
function qsalNextHtml(){
  const np=nextPrayerInfo(); if(!np) return '';
  const L=uiLang();
  const nm = L==='fr' ? {fajr:'Fajr',dhuhr:'Dhuhr',asr:'‘Asr',maghrib:'Maghrib',isha:'‘Isha'}[np.key]
           : L==='en' ? {fajr:'Fajr',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'}[np.key] : np.name;
  const lbl = L==='fr' ? 'Prochaine prière' : L==='en' ? 'Next prayer' : 'الصلاة القادمة';
  return lbl+' · <b>'+nm+'</b> '+fmtTime(np.at)+'<br><span class="qs-left">'+fmtLeft(np.at-new Date())+'</span>';
}
function qsalShow(withNext){
  try{
    const o=qsalEl(), np=o.querySelector('.qs-np');
    if(np){ const h=withNext ? qsalNextHtml() : ''; if(np.innerHTML!==h) np.innerHTML=h; }
    if(o.classList.contains('go') && !o.classList.contains('out') && Date.now()-__qsAt<2000){ clearTimeout(window.__qsalT); window.__qsalT=setTimeout(()=>qsalHide(0), 8000); return; }   // ظهرت عند اللمس: لا تُعاد
    if(o.classList.contains('go')){ o.classList.remove('go','out','block'); requestAnimationFrame(()=>o.classList.add('go')); }   // إعادةٌ أثناء التلاشي: بلا إجبار التخطيط (كان offsetWidth يُخطِّط المصحفَ كلَّه)
    else o.classList.add('go');
    __qsAt=Date.now();
    clearTimeout(window.__qsalT); window.__qsalT=setTimeout(()=>qsalHide(0), 8000);   // حارس: لا تبقى الطبقةُ أبدًا
  }catch(e){}
}
/* تُخفى بعد أن تكون قد ظهرت minMs على الأقلّ (فتُقرأ)، بتلاشٍ قصير */
function qsalHide(minMs){
  const o=document.getElementById('qsal'); if(!o || !o.classList.contains('go')) return;
  const wait=Math.max(0, (minMs||0)-(Date.now()-__qsAt));
  clearTimeout(window.__qsalT);
  window.__qsalT=setTimeout(()=>{ o.classList.add('out'); o.classList.remove('block'); setTimeout(()=>{ if(o.classList.contains('out')) o.classList.remove('go','out'); }, 300); }, wait);
}
function playQuranSalat(ms){ qsalShow(false); qsalHide(ms||1500); }
/* تُظهر العبارةَ، وتُنفِّذ العملَ البطيء بعد أن تُرسَم، ولا تُخفيها إلا بعد انتهائه */
async function qsalHold(fn, minMs, withNext){
  qsalShow(!!withNext);
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  try{ const o=document.getElementById('qsal'); if(o && o.classList.contains('go')) o.classList.add('block'); }catch(e){}
  try{ await fn(); }catch(e){}
  qsalHide(minMs==null ? 1300 : minMs);
}
/* بعد زوال «صلِّ على الحبيب ﷺ» تظهر بطاقةٌ 3 ثوانٍ: التفسيرُ بلمس الآية، وحفظُ موضع القراءة بلمس رقمها.
   تظهر في أوّل 10 مرّاتٍ يُفتح فيها القرآن ثم تكفّ (az_qhint)، ولمسةٌ تُخفيها. */
async function quranHint(){
  try{
    const n=store.get('az_qhint',0)||0; if(n>=10) return;
    await waitFor(()=>!document.querySelector('#qsal.go'), 6000);
    if(!$('#s-wird').classList.contains('active') || !mushafReady()) return;
    store.set('az_qhint', n+1);
    const L=uiLang();
    const TX = L==='fr' ? ['Touchez un <b>verset</b> pour voir son tafsir','Touchez son <b>numéro</b> pour enregistrer votre place']
             : L==='en' ? ['Tap a <b>verse</b> to see its tafsir','Tap its <b>number</b> to save your place']
             : ['المسْ <b>الآية</b> لترى تفسيرَها','المسْ <b>رقمَها</b> لتحفظ أين وصلت'];
    const QI=['<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M8 8h7M8 12h5"/>','<path d="M6 3h12v18l-6-4-6 4z"/>'];
    const html=TX.map((x,k)=>'<div class="qh-r"><i><svg viewBox="0 0 24 24">'+QI[k]+'</svg></i><span>'+x+'</span></div>').join('');
    let h=document.getElementById('q-hint');
    if(!h){ h=document.createElement('div'); h.id='q-hint'; h.className='q-hint'; h.setAttribute('data-noi18n',''); h.setAttribute('role','status'); document.body.appendChild(h); h.addEventListener('click',()=>h.classList.remove('show')); }
    h.innerHTML=html; h.dir = L==='ar' ? 'rtl' : 'ltr';
    void h.offsetWidth; h.classList.add('show');
    clearTimeout(window.__qHintT); window.__qHintT=setTimeout(()=>h.classList.remove('show'), 3000);
  }catch(e){}
}
/* الطبقةُ لحظةَ اللمس: إن لم تتبعها ضغطةٌ (سحبٌ أو إلغاء) تزول بعد 900ms */
function pressShow(el, withNext, when){
  if(!el) return;
  let clicked=false;
  el.addEventListener('pointerdown', ()=>{
    if(when && !when()) return;
    clicked=false; qsalShow(withNext);
    setTimeout(()=>{ if(!clicked) qsalHide(0); }, 900);
  });
  el.addEventListener('click', ()=>{ clicked=true; }, true);
}
/* تبويبُ القرآن: الطبقةُ لحظةَ اللمس. والطبقةُ وخطُّها يُجهَّزان مسبقًا بعد الإقلاع فلا تتأخّر أوّلَ مرّة */
(function(){
  const t=document.querySelector('.tab[data-s="s-wird"]');
  if(t) pressShow(t, true, ()=>!t.classList.contains('on'));
  setTimeout(()=>{ try{ qsalEl(); if(document.fonts && document.fonts.load) document.fonts.load("48px 'AmiriQuran'","صلِّ على الحبيب ﷺ"); }catch(e){} }, 600);
})();
/* الرجوعُ إلى التطبيق من صفحةٍ مستقلّة (ذاكرة المتصفّح): لا تبقى الطبقةُ ظاهرة */
window.addEventListener('pageshow', ()=>{ try{ qsalHide(0); }catch(e){}
  /* العودةُ من صفحةٍ مستقلّة: القائمةُ فوق الصفحة التي كانت تحتها، ولو أُعيد تحميلُ التطبيق */
  try{ const r=sessionStorage.getItem('az_drret'); if(r){ sessionStorage.removeItem('az_drret'); const v=JSON.parse(r);
    setTimeout(()=>{ if(!NAV.length && v.n) NAV.push(...v.n); if(v.o && v.o.s) navTo(v.o); else if(window.__drOpen) window.__drOpen(); }, 250); } }catch(e){} });
function waitFor(cond, maxMs){
  return new Promise(res=>{ const t0=Date.now(); (function chk(){ let ok=false; try{ ok=!!cond(); }catch(e){} if(ok || Date.now()-t0>(maxMs||10000)) return res(ok); setTimeout(chk, 60); })(); });
}
const mushafReady = () => !!(window.__wirdReady && __mushafRenderedRiwaya===settings.riwaya && document.querySelector('#wird-body .aya-t'));
/* quick riwaya switcher on every page */
function syncRiwayaPills(){
  $$('.riwaya-quick button').forEach(b=> b.classList.toggle('on', b.dataset.r===settings.riwaya));
  $$('#riwaya-seg button').forEach(b=> b.classList.toggle('on', b.dataset.r===riwDef()));   // الإعدادات: ما يفتح به القرآنُ دائمًا
}
/* من يقرأ بحفص دائمًا: أين يجعلها دائمة (مرّتين فقط) */
function hafsHint(){
  if(settings.riwaya!=='hafs' || tjOn() || riwDef()==='hafs') return;
  const n=store.get('az_hafshint',0); if(n>=2) return; store.set('az_hafshint',n+1);
  setTimeout(()=>showToast('ليفتح القرآن دائمًا بحفص: الإعدادات، ثم القرآن، ثم الرواية', 5200), 2600);
}
/* «القرآن» من التبويب أو من صفّه في القائمة: مصحفُ المدينة تلقائيًّا */
function mushafHome(){
  if(!mushafAway()) return;
  settings.tjQ=false; settings.nstQ=false; saveSettings();
  if(settings.riwaya!==riwDef()){ settings.riwaya=riwDef(); saveSettings(); applyRiwaya(); syncRiwayaPills(); }
  setQFont(true);
}
{ const t=document.querySelector('.tab[data-s="s-wird"]');
  if(t) t.addEventListener('click', e=>{ if(e.isTrusted && !$('#s-wird').classList.contains('active')) mushafHome(); }, true); }
function initRiwayaPills(){
  /* الحبّةُ لا تُوضع إلا حيث تُغيّر شيئًا مرئيًّا: الأذكار (آياتُها) والوِرد (المصحف).
     وكانت تظهر في الاستماع والفقه بلا أثر، وفي الإعدادات فوق مفتاحٍ يفعل الشيء نفسَه.
     وأُخرجت من ترويسة الأذكار (المراجعة الشاملة، المشكلة 7؛ 12 ديسمبر 2026): مكانُها صفحةُ القرآن (#riwaya-float) والإعدادات (#riwaya-seg)،
     وآياتُ الأذكار تتبع الروايةَ المختارة هناك كما كانت. */
  const OK={'s-wird':1};
  $$('.head').forEach(h=>{
    const sec=h.closest('.screen');
    if(!sec || !OK[sec.id]) return;
    if(h.querySelector('.riwaya-quick')) return;
    const q=document.createElement('div'); q.className='riwaya-quick';
    q.innerHTML='<button data-r="warsh">ورش</button><button data-r="hafs">حفص</button>';
    h.appendChild(q);
  });
  $$('.riwaya-quick button').forEach(b=> b.addEventListener('click', ()=>{
    if(settings.riwaya===b.dataset.r) return;
    // إن كنّا وسط المصحف: احفظ السورة الحالية لنعود إليها بعد إعادة البناء بالرواية الجديدة
    markRiwayaKeep();
    // امسح نصّ الرواية السابقة فورًا: وإلّا ظهر بخطّ الرواية الجديدة (حروف مشوَّهة) حتى تُحمَّل بياناتها
    try{
      const body=$('#wird-body');
      if(body && $('#s-wird').classList.contains('active')){
        body.innerHTML='<div class="khatma-done">…جارٍ تحميل المصحف</div>';
        body.dataset.mode=''; __mushafRenderedRiwaya=null;
      }
    }catch(e){}
    settings.riwaya=b.dataset.r; saveSettings(); applyRiwaya(); syncRiwayaPills(); vibrate(6); hafsHint();
  }));
  syncRiwayaPills();
}

/* ================= WIRD (daily Qur'an portion) ================= */
let WIRD=null, wirdLoading=false;
const wirdState = ()=> store.get('az_wird', { hafs:0, warsh:0 });
function saveWirdState(s){ store.set('az_wird', s); }
function wirdFile(){ return settings.riwaya==='warsh' ? 'wird_warsh.js' : 'wird_hafs.js'; }
function wirdGlobal(){ return settings.riwaya==='warsh' ? window.WIRD_WARSH : window.WIRD_HAFS; }

/* تحميلٌ واحدٌ لكلّ ملفّ: طلبان متزامنان يتشاركان الوعدَ نفسَه فلا يُنزَّل الملفُّ (1.5MB للمصحف) ويُحلَّل مرّتين؛ والفاشلُ يُعاد */
const __lsCache={};
function loadScript(src){
  if(__lsCache[src]) return __lsCache[src];
  return (__lsCache[src]=new Promise((res,rej)=>{
    // Remove any stale element (covers the case where a previous load failed)
    [...document.scripts].filter(s=>s.src.endsWith(src)).forEach(s=>s.remove());
    const el=document.createElement('script'); el.src=src; el.onload=res;
    el.onerror=e=>{ delete __lsCache[src]; rej(e); }; document.body.appendChild(el);
  }));
}

const WIRD_AMOUNTS=[
  {id:'lines4', label:'4 أسطر', kind:'lines', n:4},
  {id:'lines8', label:'8 أسطر', kind:'lines', n:8},
  {id:'thumun', label:'ثُمن', kind:'thumun', riwaya:'warsh'},
  {id:'rub',    label:'ربع الحزب', kind:'rub'},
  {id:'nisf',   label:'نصف الحزب', kind:'nisf'},
  {id:'hizb',   label:'حزب كامل', kind:'hizb'},
];

/* أوّلُ فتحٍ للقرآن (طلبُ فريد، 14 ديسمبر 2026): يظهر الحزبُ الأوّلُ وحدَه فورًا من ملفٍّ صغير (wird_*_h1.js، ~6KB مضغوطًا)
   وبقيّةُ المصحف «جارٍ تحميلها» خلفه ثم تحلّ محلَّه. آياتُ الملفّ الصغير هي أوّلُ آياتِ الملفّ الكامل نفسِها بايتًا ببايت
   (يُولَّد ويُتحقَّق منه بـtools/build-wird-first.mjs)، والرسمُ بالقالب نفسِه الذي في buildMushaf. */
function wirdH1File(){ return settings.riwaya==='warsh' ? 'wird_warsh_h1.js' : 'wird_hafs_h1.js'; }
function wirdH1Global(){ return settings.riwaya==='warsh' ? window.WIRD_WARSH_H1 : window.WIRD_HAFS_H1; }
function quranFirstUse(){
  try{ return !store.get('az_qseen',0) && !settings.mushafPos && !settings.mushafMark && !settings.hifzMark && !(settings.mushafSura>0); }catch(e){ return false; }
}
function wirdFirstMore(){
  const L=uiLang();
  return L==='fr' ? 'Chargement du reste du Coran…' : L==='en' ? 'Loading the rest of the Quran…' : 'جارٍ تحميل بقيّة المصحف…';
}
/* الحزبُ الأوّل (أوّلُ استعمال) أو حزبُ الآية المطلوبة (14 ديسمبر 2026، «السورةُ المطلوبة أوّلًا»): رابطُ آيةٍ أو موضعٌ محفوظ
   والمصحفُ لم يُنزَّل بعدُ على الجهاز ← يُنزَّل حزبُ تلك الآية وحدَه (wird/<الرواية>-NN.js، ~25KB) ويُرسَم فورًا، والباقي خلفه.
   P.o أوّلُ آيةٍ في الجزء (0 للحزب الأوّل)، وP.sur السورُ التي تمسّه بفهرسها العامّ k؛ فأرقامُ الآيات وdata-tai كالمصحف الكامل تمامًا. */
function renderWirdFirst(body, P){
  const o=P.o||0, N=P.a.length;
  const S=P.sur.map((s,k)=> s.k!=null ? s : Object.assign({k}, s));
  const sOf=gi=>{ let ans=0; for(let k=0;k<S.length;k++){ if(S[k].i<=gi) ans=k; } return ans; };
  const basm=si=>{ if(S[si].s===9) return ''; const t=P.a[S[si].i-o].t||''; if(/^بِس[ْۡ]مِ/.test(t)) return '';
    return '<div class="wird-basmala">'+basmalaTxt(S[si].s)+'</div>'; };
  const more='<div class="wird-more" data-noi18n role="status"><span class="wm-txt">'+wirdFirstMore()+'</span><i class="wm-bar"><b></b></i></div>';
  const parts=[o>0 ? more : '', '<div class="wird-card">'];
  let textOpen=false, pgOpen=false, curSura=-1, prevPage= o>0 ? -1 : parseInt(P.a[0].p);
  for(let i=0;i<N;i++){
    const gi=o+i, a=P.a[i], pg=parseInt(a.p), si=sOf(gi);
    if(pg!==prevPage){
      if(textOpen){ parts.push('</div>'); textOpen=false; }
      if(pgOpen){ parts.push('</div>'); pgOpen=false; }
      parts.push('<div class="mushaf-pg" data-pg="'+pg+'"><div class="mushaf-page">'+pg+'</div>');
      pgOpen=true; prevPage=pg;
    }
    if(!pgOpen){ parts.push('<div class="mushaf-pg" data-pg="'+pg+'">'); pgOpen=true; }
    if(si!==curSura){
      curSura=si;
      if(textOpen){ parts.push('</div>'); textOpen=false; }
      if(S[si].i>=o){   // السورةُ تبدأ في هذا الجزء: عنوانُها وبسملتُها كما في المصحف
        parts.push('<div class="wird-sura" id="msura-'+S[si].k+'" data-si="'+S[si].k+'">﴾ سورة '+S[si].n+' ﴿</div>');
        const b=basm(si); if(b) parts.push(b);
      }
    }
    if(!textOpen){ parts.push('<div class="wird-text">'); textOpen=true; }
    parts.push('<span class="aya-t" data-tai="'+gi+'">'+mAya(gi,a.t)+'</span> <span class="wird-num circ" data-ai="'+gi+'"'+mNumW(gi)+'>'+(gi-S[si].i+1)+'</span> ');
  }
  if(textOpen) parts.push('</div>');
  if(pgOpen) parts.push('</div>');
  parts.push('</div>'+more);
  body.innerHTML=parts.join('');
  body.dataset.mode='first'; tjPaint();
  if(!o) window.scrollTo(0,0);
}
/* الآيةُ التي يُفتح عليها المصحف (بفهرس روايةِ العرض)، أو null */
function wirdSavedAya(X){
  const riw=settings.riwaya==='warsh'?'warsh':'hafs';
  if(__riwayaKeep && X.s[__riwayaKeep.sura]!=null){
    const st=X.s[__riwayaKeep.sura], en=__riwayaKeep.sura+1<X.s.length ? X.s[__riwayaKeep.sura+1] : X.h[60];
    return st+Math.min(Math.max(__riwayaKeep.no,1), en-st)-1;
  }
  const sp=settings.mushafPos; if(sp && sp.ai!=null && (!sp.riw || sp.riw===riw)) return sp.ai;
  const m=settings.mushafMark; if(m && m.ai!=null && (!m.riw || m.riw===riw)) return m.ai;
  if(settings.mushafSura>0 && X.s[settings.mushafSura]!=null) return X.s[settings.mushafSura];
  return null;
}
let __partY=null, __partDeep=false;
async function wirdPartShow(target){
  if(isNative() || wirdMode()!=='mushaf') return false;   // في التطبيق المصحفُ محلّيٌّ في الحزمة
  try{ if(window.caches && await caches.match(wirdFile())) return false; }catch(e){}   // نزل من قبل: يُحمَّل كاملًا بسرعة
  const riw=settings.riwaya==='warsh'?'warsh':'hafs';
  await loadScript('wird/idx.js');
  const X=window.WIRD_IDX && window.WIRD_IDX[riw]; if(!X) return false;
  const ai = target!=null ? target : wirdSavedAya(X);
  if(ai==null || !(ai>=0 && ai<X.h[60])) return false;
  let h=1; while(h<60 && X.h[h]<=ai) h++;
  if(wirdGlobal()) return false;
  let P;
  if(h===1){ await loadScript(wirdH1File()); P=wirdH1Global(); }
  else { await loadScript('wird/'+riw+'-'+String(h).padStart(2,'0')+'.js');
         P=(riw==='warsh'?window.WIRD_WARSH_P:window.WIRD_HAFS_P)||{}; P=P[h]; }
  if(!P || !P.a || wirdGlobal() || !$('#s-wird').classList.contains('active')) return false;
  const body=$('#wird-body');
  renderWirdFirst(body, P);
  body.dataset.part='1';
  __partDeep = target!=null;
  const sp=settings.mushafPos, num=body.querySelector('.wird-num[data-ai="'+ai+'"]');
  if(!__partDeep && sp && sp.ai===ai) restoreMushafSpot();
  else if(num) mushafGoto(num, -Math.round(window.innerHeight*0.42), false);
  setTimeout(()=>{ __partY=window.scrollY; }, 300);
  return true;
}
/* موضعُ التمرير المحفوظ برواية أخرى: يُحوَّل إلى آيتِه نفسِها قبل فتح المصحف (كالعلامتين) */
async function syncPosRiwaya(){
  const sp=settings.mushafPos, to=settings.riwaya==='warsh'?'warsh':'hafs';
  if(!sp || sp.ai==null || !sp.riw || sp.riw===to) return;
  if(!window.RIW_W2H){ try{ await loadScript('riwmap.js'); }catch(e){} }
  if(settings.mushafPos!==sp) return;
  const ai=window.RIW_W2H ? riwConvert(sp.ai, sp.riw, to) : null;
  settings.mushafPos=Object.assign({}, sp, { ai, riw:to }); saveSettings();
}
async function openWird(opt){
  const __sp=settings.mushafPos; if(__sp && __sp.ai!=null && __sp.riw && __sp.riw!==(settings.riwaya==='warsh'?'warsh':'hafs')) await syncPosRiwaya();
  /* المصحفُ قد يكون حُمِّل من «الاستماع» قبل فتح هذه الصفحة: بلا هذه العلامة كانت «صلِّ على الحبيب» تبقى 6 ثوانٍ فوق المصحف (23 ديسمبر 2026) */
  if(WIRD && WIRD.__riwaya===settings.riwaya){ window.__wirdReady=true; renderAmountChips(); renderWirdKpi(); applyWirdMode(); return; }
  if(wirdLoading) return;
  wirdLoading=true;
  if((kfWant(settings.riwaya==='warsh'?'warsh':'hafs') && !kfOn()) || (nstWant() && !nstOn())){ try{ await setQFont(); }catch(e){} }
  let first=false;
  if(opt && opt.first && !wirdGlobal() && quranFirstUse()){
    try{ await loadScript(wirdH1File()); const P=wirdH1Global(); if(P && P.a && P.a.length){ renderWirdFirst($('#wird-body'), P); $('#wird-body').dataset.qf='1'; first=true; } }catch(e){}
  }
  else if(opt && opt.part && !wirdGlobal()){
    try{ first=await wirdPartShow(opt.target); }catch(e){ first=false; }
  }
  if(first) await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));   // يُرسَم الحزبُ الأوّل قبل تحليل الملفّ الكامل
  else $('#wird-body').innerHTML='<div class="khatma-done">…جارٍ تحميل المصحف</div>';
  try{
    // Only load script if the global variable isn't set yet
    const rw=settings.riwaya;
    if(!wirdGlobal()) await loadScript(wirdFile());
    if(settings.riwaya!==rw){ wirdLoading=false; return openWird(); }   // بُدِّلت الروايةُ أثناء التحميل: تُحمَّل المطلوبةُ الآن
    WIRD=wirdGlobal();
    if(!WIRD) throw new Error('data unavailable');
    WIRD.__riwaya=settings.riwaya;
  }
  catch(e){ $('#wird-body').innerHTML='<div class="khatma-done">تعذّر تحميل المصحف — اضغط هنا للمحاولة مجدداً</div>'; $('#wird-body').onclick=()=>{wirdLoading=false;$('#wird-body').onclick=null;openWird();}; wirdLoading=false; return; }
  wirdLoading=false;
  window.__wirdReady=true;
  renderAmountChips(); renderWirdKpi(); applyWirdMode();
}

/* ---- reading KPI: did I read Qur'an today? ---- */
const QREAD_KEY='az_qread';
function qreadData(){ return store.get(QREAD_KEY, {}); }
function qreadToday(){ return !!qreadData()[todayKey()]; }
function markQuranReadToday(){
  const d=qreadData(); const t=todayKey(); d[t]=1;
  const keep={}; for(const k in d){ if(dayDiff(k,t)<400) keep[k]=1; }   /* 400 يومًا لسلسلة «يومي» (كانت 14) */
  store.set(QREAD_KEY, keep); renderWirdKpi();
}
function renderWirdKpi(){
  const el=$('#wird-kpi'); if(!el) return;
  const read=qreadToday(); const d=qreadData(); const now=new Date();
  let week='';
  for(let off=6; off>=0; off--){
    const dd=new Date(now); dd.setDate(now.getDate()-off);
    const key=dd.getFullYear()+'-'+String(dd.getMonth()+1).padStart(2,'0')+'-'+String(dd.getDate()).padStart(2,'0');
    week+='<i class="'+(d[key]?'on':'')+'"></i>';
  }
  el.className='wird-kpi'+(read?' read':'');
  el.innerHTML=
    '<div style="display:flex; align-items:center; gap:10px">'+
      '<span class="ic">'+(read
        ? '<svg class="gh-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>'
        : '<svg class="gh-ic" viewBox="0 0 24 24"><path d="M2 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/></svg>')+'</span>'+
      '<div class="lbl"><b>'+(read?'قرأتَ اليوم':'لم تقرأ بعد')+'</b>'+
      '<span>'+(read?'تقبّل الله، واصِل وردك':'اقرأ وردك ثم اضغط «تمّ»')+'</span></div>'+
    '</div>'+
    '<div class="kweek" title="آخر 7 أيام">'+week+'</div>';
}

/* ---- mode: daily wird vs full mushaf ---- */
function wirdMode(){ return 'mushaf'; }   // الوِرد اليوميّ أُزيل: المصحف وحدَه
let __suraBuiltRiwaya=null;
function buildSuraSelect(){
  if(!WIRD) return;
  const sel=$('#sura-select');
  if(__suraBuiltRiwaya===settings.riwaya && sel.options.length) { sel.value=settings.mushafSura||0; return; }
  sel.innerHTML='';
  WIRD.sur.forEach((s,idx)=>{ const o=document.createElement('option'); o.value=idx; o.textContent=(idx+1)+'. '+s.n; sel.appendChild(o); });
  sel.value = settings.mushafSura!=null ? settings.mushafSura : 0;
  __suraBuiltRiwaya=settings.riwaya;
  sel.onchange=()=>{ settings.mushafSura=parseInt(sel.value)||0; saveSettings(); scrollToSura(settings.mushafSura, true); };
}
/* نصُّ المصحف يصل إلى الشاشة كما هو، بلا تبديل رمزٍ برمز. */
function qIsWarsh(){ return settings.riwaya==='warsh'; }
/* موضعٌ واحد سقطت منه علامةٌ في ملفّ ورش:
   المجادلة 10 — «وعَلَى» بواوٍ بلا حركة، والصحيحُ فتحةٌ على الواو.
   يُصحَّح عند العرض فقط، فيبقى الملفّ على القرص كما ورد من مصدره. */
const QWFIX = [
  [/\u0646\u064F\u06E8\u062C/g, '\u0646\u064F\u0646\u062C'],   // نُنجِے (يوسف 110، الأنبياء 87): خطُّ المجمع 2.1 يُسقط الضمّةَ مع النون الصغيرة؛ وهذا ترميزُ وثيقة المجمع 3.0 نفسُه
  [/(^|\s)\u0648\u0639\u064E\u0644\u064E\u0649(?=\s|$)/g, '$1\u0648\u064E\u0639\u064E\u0644\u064E\u0649']
];
function qFix(t){
  if(t==null) return '';
  let x = String(t);
  // فراغٌ مزدوج زائد في أربعة مواضع من نصّ ورش (النساء 44، طه 86، النور 36 و42)
  // يُدمَج عند العرض فقط — ولا يُمَسّ حرفٌ ولا علامة، والملفّ على القرص كما هو.
  x = x.replace(/ {2,}/g, ' ');
  if(settings.riwaya==='warsh') for(const [re,rep] of QWFIX) x = x.replace(re, rep);
  return x;
}

/* ===== ترجمة المعاني والآيات المتشابهة (ورقة التفسير) ===== */
let __mutLoad=null;
function loadMutash(){ if(window.MUTASH) return Promise.resolve(true); return __mutLoad || (__mutLoad=loadScriptOnce('mutash.js').then(ok=>{ if(!ok) __mutLoad=null; return ok; })); }
const MS_DIA=/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const mSkel=w=>w.replace(MS_DIA,'').replace(/[\u0887\u0888\u08C9-\u08FF]/g,'').replace(/[\u0870-\u0882]/g,'ا').replace(/[آأإٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064A]/g,'');
function similarHtml(ai){
  const M=window.MUTASH && window.MUTASH[settings.riwaya==='warsh'?'w':'h']; const L=M && M[ai]; if(!L||!L.length) return '';
  const mine=new Set(String(qAya(ai,WIRD.a[ai].t)).split(/\s+/).map(mSkel).filter(Boolean));
  const rows=L.map(j=>{
    const sj=suraOf(j), no=j-WIRD.sur[sj].i+1;
    const tx=String(qAya(j,WIRD.a[j].t)).split(/\s+/).map(w=>{ const k=mSkel(w); return (k && !mine.has(k)) ? '<span class="df">'+w+'</span>' : w; }).join(' ');
    return '<div class="sv"><b>سورة '+WIRD.sur[sj].n+' — آية '+AR(no)+'</b><div class="tx">'+tx+'</div></div>';
  }).join('');
  return '<div class="t-sim"><h4>آياتٌ متشابهة اللفظ</h4><div class="nt">تُبرَز بالذهبيّ الكلماتُ المختلفة عن آيتك. هذا تشابهٌ آليٌّ من نصّ المصحف (كلماتٌ متتاليةٌ مشتركة)، وليس قائمةَ علماء المتشابه اللفظيّ.</div>'+rows+'</div>';
}

const BASMALA = {
  hafs:  'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ',
  warsh: 'بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ'
};
function basmalaHtml(si){
  if(WIRD.sur[si].s===9) return '';                 // التوبة: بلا بسملة
  const t = WIRD.a[WIRD.sur[si].i].t || '';
  if(/^بِس[ْۡ]مِ/.test(t)) return '';                // الآية الأولى هي البسملة أصلاً (الفاتحة برواية حفص)
  return '<div class="wird-basmala">'+basmalaTxt(WIRD.sur[si].s)+'</div>';
}
function suraOrn(si){ return '﴾ سورة '+WIRD.sur[si].n+' ﴿'; }
let __progScroll=false, __progScrollT=null;
/* القفزُ إلى موضعٍ في المصحف.
   صفحاتُ المصحف مؤجَّلةُ الرسم (content-visibility)، فارتفاعُها مقدَّرٌ حتى تُرسم.
   والتمريرُ الناعم عبر مئاتِ الصفحات يُرغم المتصفّحَ على رسمِ كلِّ ما يمرّ عليه،
   فيثقُل الجهازُ ويقعُ القارئُ في غيرِ ما طلب لأنّ الارتفاعاتِ تتغيّر أثناءَ التمرير.
   فإذا بعُدَ الهدفُ قفزنا إليه دَفعةً واحدة ثمّ صحّحنا الموضعَ مرّاتٍ بعد استقرارِ التخطيط. */
function mushafGoto(el, offset, smooth){
  if(!el) return;
  const off = offset||0;
  const at = ()=>{
    cvReveal(el);
    const r = el.getClientRects()[0] || el.getBoundingClientRect();
    return Math.max(0, Math.round(r.top + window.scrollY + off));
  };
  __progScroll=true; clearTimeout(__progScrollT);
  const target = at();
  const far = Math.abs(target - window.scrollY) > window.innerHeight*2.5;
  if(smooth && !far){
    window.scrollTo({ top:target, behavior:'smooth' });
    __progScrollT=setTimeout(()=>{ __progScroll=false; }, 700);
    return;
  }
  /* كلُّ تصحيحٍ يُرغم المتصفّحَ على حسابِ تخطيطِ مستندٍ طولُه مليونٌ وَنِصف
     بكسل، فلا نُكرّره إلّا ما دام الموضعُ يتزحزح، ونقف عند استقراره. */
  let last=-1, tries=0;
  const done = ()=>{ clearTimeout(__progScrollT); __progScrollT=setTimeout(()=>{ __progScroll=false; }, 140); };
  const go = ()=>{
    const y=at();
    if(Math.abs(y-last)<2){ done(); return; }               // استقرّ الموضع
    last=y; window.scrollTo(0, y);
    if(++tries<4) setTimeout(go, tries===1? 60 : 180);
    else done();
  };
  requestAnimationFrame(go);
  __progScrollT=setTimeout(()=>{ __progScroll=false; }, 900);
  try{ qsClearYCache(); }catch(e){}
}
function scrollToSura(si, smooth){
  mushafGoto(document.getElementById('msura-'+si), 0, smooth);
}
/* العودةُ إلى موضع القراءة بالضبط عند الرجوع إلى الوِرد.
   كان التطبيق يرجع إلى رأس السورة، فيضيع مكانُ القارئ إن لم يضع علامة.
   ونمرّر مرّتين: مرّةً ثمّ نُصحّح بعد استقرار التخطيط، لأنّ كشف الصفحات
   يُغيّر الارتفاعات فيزيح الموضعُ عن مكانه. */
function restoreMushafSpot(){
  const sp=settings.mushafPos;
  if(!sp || sp.ai==null) return false;
  const sel='#wird-body .aya-t[data-tai="'+sp.ai+'"]';
  if(!document.querySelector(sel)) return false;
  const go=()=>{
    const e=document.querySelector(sel); if(!e) return;
    cvReveal(e);
    const top=(e.getClientRects()[0]||e.getBoundingClientRect()).top+window.scrollY;
    window.scrollTo(0, Math.max(0, Math.round(top+(sp.d||0))));
  };
  __progScroll=true; clearTimeout(__progScrollT);
  go();
  requestAnimationFrame(()=> setTimeout(go, 70));
  setTimeout(go, 280);                       // بعد أن تستقرّ ارتفاعاتُ الصفحات المكشوفة
  __progScrollT=setTimeout(()=>{ __progScroll=false; }, 460);
  return true;
}
let __mushafRenderedRiwaya=null;
function renderMushaf(force){
  if(!WIRD) return;
  const body=$('#wird-body');
  // déjà rendu pour cette riwaya -> ne pas reconstruire, juste se positionner
  if(!force && body.dataset.mode==='mushaf' && __mushafRenderedRiwaya===settings.riwaya){
    updateResumeBtn();
    __lastJumpSura=-1;
    requestAnimationFrame(()=>{ if(!restoreMushafSpot()) scrollToSura(settings.mushafSura||0, false); });
    return;
  }
  // الحزبُ الأوّلُ ظاهرٌ (أوّلُ استعمال): يبقى كما هو حتى يُبنى المصحفُ كاملًا فيحلّ محلّه، بلا ومضة
  if(body.dataset.mode!=='first'){
    body.dataset.mode='mushaf';
    body.innerHTML='<div class="khatma-done">…جارٍ تحميل المصحف</div>';
  }
  setTimeout(()=> buildMushaf(body), 16);
}
function buildMushaf(body){
  if(!WIRD || wirdMode()!=='mushaf') return;
  const N=WIRD.a.length;
  const parts=['<div class="wird-card">'];
  let textOpen=false, pgOpen=false, curSura=-1, prevPage=parseInt(WIRD.a[0].p);
  for(let i=0;i<N;i++){
    const a=WIRD.a[i], pg=parseInt(a.p), si=suraOf(i);
    if(pg!==prevPage){
      if(textOpen){ parts.push('</div>'); textOpen=false; }
      if(pgOpen){ parts.push('</div>'); pgOpen=false; }
      parts.push('<div class="mushaf-pg" data-pg="'+pg+'"><div class="mushaf-page">'+pg+'</div>');
      pgOpen=true;
      prevPage=pg;
    }
    if(!pgOpen){ parts.push('<div class="mushaf-pg" data-pg="'+pg+'">'); pgOpen=true; }
    if(si!==curSura){
      curSura=si;
      if(textOpen){ parts.push('</div>'); textOpen=false; }
      parts.push('<div class="wird-sura" id="msura-'+si+'" data-si="'+si+'">'+suraOrn(si)+'</div>');
      const b=basmalaHtml(si); if(b) parts.push(b);
    }
    if(!textOpen){ parts.push('<div class="wird-text">'); textOpen=true; }
    parts.push('<span class="aya-t" data-tai="'+i+'">'+mAya(i,a.t)+'</span>\u00A0<span class="wird-num circ" data-ai="'+i+'"'+mNumW(i)+'>'+(i-WIRD.sur[si].i+1)+'</span> ');
  }
  if(textOpen) parts.push('</div>');
  if(pgOpen) parts.push('</div>');
  parts.push('</div>');
  const wasFirst = body.dataset.mode==='first', wasPart = wasFirst && body.dataset.part==='1', wasQf = wasFirst && body.dataset.qf==='1';
  const firstY = wasFirst && !wasPart ? window.scrollY : null;   // كان الحزبُ الأوّلُ ظاهرًا: يبقى القارئ حيث وصل
  /* كان حزبُ الآية المطلوبة ظاهرًا: إن حرّك القارئُ الصفحةَ أو جاء برابطٍ تبقى الآيةُ نفسُها في موضعها من الشاشة،
     وإلّا فالمسارُ المعتاد (الموضعُ المحفوظ) كما كان */
  let anchor=null;
  if(wasPart && (__partDeep || (__partY!=null && Math.abs(window.scrollY-__partY)>30))){
    const ai=currentAyaFromScroll(), el=ai!=null && body.querySelector('.aya-t[data-tai="'+ai+'"]');
    if(el) anchor={ ai, d: Math.round(window.scrollY-((el.getClientRects()[0]||el.getBoundingClientRect()).top+window.scrollY)) };
  }
  if(wasPart){ __partY=null; __partDeep=false; }
  body.innerHTML=parts.join('');
  body.dataset.mode='mushaf'; delete body.dataset.part; delete body.dataset.qf;
  __mushafRenderedRiwaya=settings.riwaya;
  if(wasQf){ try{ store.set('az_qseen',1); }catch(e){} }
  idleDo(prewarmSuraList);   // قائمةُ السور جاهزةٌ قبل أن يلمسها القارئ (انظر prewarmSuraList)
  $('#wird-sub').textContent='المصحف كامل — '+WIRD.sur.length+' سورة';
  try{ qsClearYCache(); }catch(e){}
  updateResumeBtn();
  tjPaint();
  markBookmarkedAya();
  collectSuraMarkers();
  requestAnimationFrame(()=>{
    if(anchor){ __riwayaKeep=null; const e=body.querySelector('.aya-t[data-tai="'+anchor.ai+'"]');
      if(e){ cvReveal(e); window.scrollTo(0, Math.max(0, Math.round((e.getClientRects()[0]||e.getBoundingClientRect()).top+window.scrollY+anchor.d))); } }
    else if(firstY!=null && firstY>40) window.scrollTo(0, firstY);
    else if(__riwayaKeep){ const k=__riwayaKeep; __riwayaKeep=null; restoreRiwayaKeep(k); }
    else if(!restoreMushafSpot()) scrollToSura(settings.mushafSura||0, false);
  });
}
/* علامتا الموضع (التلاوة والتحفيظ) تُحفظان بفهرس الآية في مصحف روايتها، وورش 6214 آيةً وحفص 6236،
   فكان تبديلُ الرواية ينقل العلامةَ إلى آيةٍ أخرى (الواقعة 46 بورش ← 22 بحفص). الآن تُحفظ الروايةُ مع العلامة،
   وتُحوَّل عند التبديل بخريطة riwmap.js (ورش ← حفص، والعكسُ مشتقٌّ منها). — إصلاحٌ في 30 نوفمبر 2026 */
function curRiw(){ const r=(WIRD && WIRD.__riwaya) || settings.riwaya; return r==='warsh' ? 'warsh' : 'hafs'; }
let __riwH2W=null, __riwMapLoading=null;
function riwH2W(){
  if(__riwH2W || !window.RIW_W2H) return __riwH2W;
  const W=window.RIW_W2H, inv=new Array(6236).fill(-1);
  W.forEach((m,i)=>{ if(m==null) return; const lo=Array.isArray(m)?m[0]:m, hi=Array.isArray(m)?m[1]:m;
    for(let k=lo; k<=hi; k++) if(inv[k]<0) inv[k]=i; });
  for(let k=0, last=0; k<inv.length; k++){ if(inv[k]<0) inv[k]=last; else last=inv[k]; }   // آيةُ حفصٍ بلا مقابلٍ (بسملةُ الفاتحة): أقربُ سابقةٍ
  return (__riwH2W=inv);
}
function riwConvert(ai, from, to){
  if(from===to || ai==null) return ai;
  if(from==='warsh'){ const m=window.RIW_W2H[ai]; return m==null ? null : (Array.isArray(m) ? m[0] : m); }
  const inv=riwH2W(); return inv ? inv[ai] : null;
}
/* يُرجع true إن صارت العلامتان على رواية العرض؛ وإلّا يُحمّل الخريطةَ ثم يُعيد الرسم */
function syncMarksRiwaya(){
  const to=curRiw(); let need=false;
  for(const k of ['mushafMark','hifzMark']){ const m=settings[k]; if(m && m.ai!=null && m.riw && m.riw!==to) need=true; }
  if(!need) return true;
  if(!window.RIW_W2H){
    if(!__riwMapLoading) __riwMapLoading=loadScript('riwmap.js').then(()=>{ __riwMapLoading=null; try{ markBookmarkedAya(); updateResumeBtn(); }catch(e){} }).catch(()=>{ __riwMapLoading=null; });
    return false;
  }
  for(const k of ['mushafMark','hifzMark']){
    const m=settings[k]; if(!m || m.ai==null || !m.riw || m.riw===to) continue;
    const ai=riwConvert(m.ai, m.riw, to);
    settings[k] = ai==null ? null : Object.assign({}, m, { ai, riw:to });
  }
  saveSettings();
  return true;
}
/* العلاماتُ القديمة بلا رواية: وُضعت على روايةِ المستخدم يومئذٍ، فتُوسَم بها مرّةً واحدة عند الإقلاع */
(function stampMarksRiw(){
  try{ const r=settings.riwaya==='warsh'?'warsh':'hafs'; let ch=false;
    for(const k of ['mushafMark','hifzMark']){ const m=settings[k]; if(m && m.ai!=null && !m.riw){ m.riw=r; ch=true; } }
    if(ch) saveSettings(); }catch(e){}
})();
/* وضع علامة مرئية عند الآية المحفوظة (إن وُجدت) */
function markBookmarkedAya(){
  if(!syncMarksRiwaya()) return;
  const old=document.querySelector('#wird-body .wird-num.bm'); if(old) old.classList.remove('bm');
  const oh=document.querySelector('#wird-body .wird-num.hm'); if(oh) oh.classList.remove('hm');
  const hk=settings.hifzMark;
  if(hk && hk.ai!=null){ const eh=document.querySelector('#wird-body .wird-num[data-ai="'+hk.ai+'"]'); if(eh) eh.classList.add('hm'); }
  const mk=settings.mushafMark;
  if(!mk || mk.ai==null) return;
  const el=document.querySelector('#wird-body .wird-num[data-ai="'+mk.ai+'"]');
  if(el) el.classList.add('bm');
}
/* ==================== قصص الأنبياء (الشيخ نبيل العوضي) ====================
   تُجلب قائمة الحلقات من أرشيف الإنترنت وقت الاستعمال، فلا تتعطّل بروابط ثابتة. */
/* المقاطعُ في stories_audio.js (مولَّدٌ بـtools/build-stories.py): أسماءٌ مصحَّحةٌ وترتيبُ السرد وأعلى تسجيلٍ وُجد لكلّ سلسلة.
   كانت تُجلَب من الأرشيف عند كلّ فتح: بطيئةً، ومُدَدُ بعضها «0 د»، وترتيبُها أبجديّ (فحصُ صفحة الاستماع، 24 ديسمبر 2026). */
const QISAS = [
  { id:'awadi',      name:'قصص الأنبياء — نبيل العوضي' },
  { id:'khamis',     name:'قصص الأنبياء — عثمان الخميس' },
  { id:'suwaidan',   name:'قصص الأنبياء — طارق السويدان' },
  { id:'abdelmalik', name:'قصص الأنبياء — محمد عبد الملك' },
  { id:'baqa',       name:'قصص الأنبياء — باقةٌ من الشيوخ' },
  { id:'ahsan',      name:'أحسن القصص' }
];
/* ==================== السيرة النبوية ==================== */
const SEERA = [
  { id:'s-awadi',    name:'السيرة النبوية — نبيل العوضي' },
  { id:'s-hajj',     name:'السيرة النبوية — محمد سيد حاج' },
  { id:'s-suwaidan', name:'السيرة النبوية — طارق السويدان' },
  { id:'s-sarjani',  name:'في ظلال السيرة النبوية — راغب السرجاني' }
];
/* ==================== الأحاديث الصحيحة ====================
   قراءةٌ صوتيّةٌ لكتب الصحيح وحدها — الصحيحان وما اتّفقا عليه — فكلُّ حديثٍ
   فيها صحيحٌ ومصدرُه اسمُ الكتاب. ولم تُدخَل الأربعون النوويّة ولا رياض
   الصالحين: فيهما أحاديثُ ضعّفها بعضُ أهل العلم، فلا تُعرض تحت «الصحيحة».
   المقاطعُ في hadith_audio.js (مولَّدٌ بـtools/build-hadith-audio.py): تسجيلاتٌ عاليةُ الجودة وحدَها (أمرُ فريد، 24 ديسمبر 2026). */
const HADITH = [
  { id:'h-bukhari',   name:'صحيح البخاري كاملًا',              src:'صحيح البخاري', rd:'بصوت د. يوسف بن نوح أحمد' },
  { id:'h-muslim',    name:'صحيح مسلم كاملًا',                 src:'صحيح مسلم',    rd:'بصوت د. يوسف بن نوح أحمد' },
  { id:'h-bukhari-m', name:'البخاري: مقاطع قصيرة',        src:'صحيح البخاري', rd:'قناة المجد للحديث النبويّ', nt:'تنقصه حلقاتٌ لم توجد' },
  { id:'h-lulu',      name:'اللؤلؤ والمرجان', src:'متّفقٌ عليه: البخاري ومسلم', rd:'ما اتّفق عليه الشيخان · قناة المجد', nt:'تنقصه 5 حلقاتٍ لم توجد' },
  { id:'h-mukhtasar', name:'تلخيص مسلم للقرطبي',          src:'صحيح مسلم',    rd:'من مجالس «عليكم بسنّتي»' }
];
/* الأقسامُ التي تُعرض سلاسلَ حلقات: لكلٍّ قائمتُه وعنوانُه ومفتاحُ حفظِ آخر اختيار */
const SERIES = {
  stories:{ list:QISAS,  pick:'اختر السلسلة', title:'قصص الأنبياء',     key:'az_qisas'  },
  seera:  { list:SEERA,  pick:'اختر السلسلة', title:'السيرة النبوية',   key:'az_seera'  },
  hadith: { list:HADITH, pick:'اختر الكتاب',  title:'الأحاديث الصحيحة', key:'az_hadith' }
};
let __seriesKind='stories';
const seriesOf = () => SERIES[__seriesKind] || SERIES.stories;
function seriesFind(id){ for(const k in SERIES){ const q=SERIES[k].list.find(x=>x.id===id); if(q) return q; } return null; }
let __stories=null, __storyLoading=false, __qisasCur=null;
const __qisasCache={};
function fmtDur(sec){
  const s=Math.round(parseFloat(sec)||0); if(!s) return '';
  const h=Math.floor(s/3600), m=Math.floor((s%3600)/60);
  return h ? AR(h)+' س'+(m?' و'+AR(m)+' د':'') : AR(Math.max(1,m))+' د';      // «1:26» كانت تُقرأ دقيقةً و26 ثانية
}
async function fetchQisas(q){
  if(__qisasCache[q.id]) return __qisasCache[q.id];
  if(HADITH.includes(q)){
    try{ if(!window.HADITH_LIB) await loadScript('hadith_audio.js'); }catch(e){}
    const L=window.HADITH_LIB && HADITH_LIB[q.id]; if(!L) return null;
    return __qisasCache[q.id]=L[1].map(f=>({ name:f[0], dur:fmtDur(f[1]*60), url:archiveUrl(L[0], f[2]) }));
  }
  try{ if(!window.STORIES_LIB) await loadScript('stories_audio.js'); }catch(e){}
  const L=window.STORIES_LIB && STORIES_LIB[q.id]; if(!L) return null;
  return __qisasCache[q.id]=L.f.map(f=>{ const l=f[4], url=archiveUrl(L.i[f[2]], f[3]);
    return { name:f[0], dur:fmtDur(f[1]*60), url, og: !l ? null : l.length ? archiveUrl(L.i[l[0]], l[1]) : url.replace(/\.[^.]+$/,'.ogg'), ogFirst:l===1 }; });
}
const RETRY_BTN='<button class="duat-add ls-retry" type="button"><svg class="gh-ic" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg>أعِد المحاولة</button>';
function renderStories(list){
  const box=$('#stories-list'); if(!box) return;
  if(!list || !list.length){
    box.innerHTML='<div class="search-hint">تعذّر تحميل هذه السلسلة — جرّب سلسلةً أخرى أو تحقّق من الإنترنت.</div>'+RETRY_BTN;
    try{ lsHeroSeries(); }catch(e){}
    box.querySelector('.ls-retry').addEventListener('click', ()=>{ vibrate(6); if(__qisasCur) pickQisas(__qisasCur.id); });
    return;
  }
  box.innerHTML=list.map((s,i)=>
    '<button class="story-item'+(s.bad?' bad':'')+'" data-i="'+i+'">'+
      '<span class="st-ic">'+ICON_PLAY+'</span>'+
      '<span class="st-nm">'+escapeHtml(s.name)+'</span>'+
      '<span class="st-du">'+escapeHtml(s.bad?'تعذّر':(s.dur||''))+'</span>'+
    '</button>').join('');
  box.querySelectorAll('.story-item').forEach(b=> b.addEventListener('click', ()=> playStory(parseInt(b.dataset.i))));
  markStory();
  try{ lsHeroSeries(); }catch(e){}
}
/* ===== شريطُ التشغيل للدعاة والقصص والسيرة والأحاديث (طلبُ فريد، 24 ديسمبر 2026): كان الصوتُ يُشغَّل بلا زرّ إيقافٍ ولا موضع.
   بطراز بطاقة القرآن نفسِها، ثابتٌ فوق شريط التبويب. __lsNow = ما في المشغّل الآن {it,kind,who,album}، وهو باقٍ وإن انتقل المستمعُ إلى قائمةٍ أخرى. ===== */
let __lsNow=null;
function lsMark(sel, attr, items, curSel){
  const a=$('#reciter-audio'), it=__lsNow&&__lsNow.it; let k=null;
  document.querySelectorAll(sel+' .story-item').forEach(b=>{
    const i=parseInt(b.dataset[attr]), on=!!it && items && items[i]===it; if(on) k=i;
    b.classList.toggle('on', on);
    b.querySelector('.st-ic').innerHTML = on && a && !a.paused ? ICON_PAUSE : ICON_PLAY;
  });
  const c=curSel && $(curSel); if(c) c.textContent=k!=null?AR(k+1):'—';
}
function lsBar(){
  const p=$('#ls-player'), a=$('#reciter-audio'); if(!p||!a) return;
  const n=__lsNow, on=!!n;
  p.hidden=!on; const sc=$('#s-listen'); if(sc) sc.classList.toggle('ls-on', on);
  if(!on) return;
  const playing=!a.paused && !a.ended;
  p.classList.toggle('is-playing', playing);
  if(!$('#lsp-who').classList.contains('wait')) $('#lsp-who').textContent=n.who; $('#lsp-name').textContent=n.it.name;
  const pb=$('#lsp-play'), ic=playing?'1':'0';
  if(pb.dataset.p!==ic){ pb.dataset.p=ic; pb.innerHTML=playing?ICON_PAUSE:ICON_PLAY; pb.setAttribute('aria-label', playing?'إيقافٌ مؤقّت':'تشغيل'); }
}
function lsToggle(){
  const a=$('#reciter-audio'); if(!a || !__lsNow) return; vibrate(6);
  if(a.paused){ if(a.ended) a.currentTime=0; setWantPlay(true); a.play().catch(()=>{}); } else { setWantPlay(false); a.pause(); }
}
/* تشغيلُ تسجيلٍ من قائمة: يُجرَّب رابطٌ بعد رابط، وإن تعذّرت كلُّها وُسم */
/* ترتيبُ المصادر (24 ديسمبر 2026، «ينقطع صوتُ نبيل العوضي»): ملفّاتُ 192–320 ك.ب/ث تنقطع على شبكةٍ متوسّطة. ولأكثرها في الأرشيف نسخةُ Ogg
   من الأصل نفسِه بربع الحجم، وصوتُها المقيسُ مطابقٌ له (فرقٌ نحو نصف ديسيبل)؛ فتُقدَّم، ويبقى الأصلُ بعدها. آيفون القديم لا يقرأ Ogg فيأخذ الأصل. */
let __ogg=null;
function oggOk(){ if(__ogg===null){ try{ __ogg=!!document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"'); }catch(e){ __ogg=false; } } return __ogg; }
function lsLight(c){ return c.og && (!/\.ogg$/.test(c.og) || oggOk()) ? c.og : null; }      // النسخةُ الأخفّ: Ogg من الأصل نفسِه، أو تسجيلٌ آخرُ أصغر
function lsSrcs(c){
  const og=lsLight(c);
  return (og && (c.ogFirst || !recHQ()) ? [og, c.url] : [c.url, og]).filter(Boolean);
}
function setAudioSrc(a, u, rec){
  if(!rec){ __recBusy=false; __recPos=0; __recTok++; }                 // مادّةٌ جديدة: لا موضعَ محفوظًا من سابقتها
  a.src=u;
}
function lsPlay(it, urls, o){
  const a=$('#reciter-audio'); if(!a || !it) return;
  if(__lsNow && __lsNow.it===it){ lsToggle(); return; }
  if(navigator.onLine===false && !o.auto){ showToast('لا اتّصال الآن — التسجيلاتُ تحتاج إلى الإنترنت', 3600); return; }
  try{ stopFollow(); }catch(e){}
  if(__audioSura!=null) __lastSura=__audioSura;                       // تعود السورةُ إلى المشغّل حين ينتهي الدرس
  __audioSura=null; __playTok++; __lsNow=Object.assign({it, urls, cat:__listenCat}, o); const me=__lsNow; __recTry=0;
  const tryUrl=k=>{
    if(__lsNow!==me) return;                      // اختير غيرُه أثناء المحاولة
    if(k>=urls.length){
      a.onerror=null; it.bad=navigator.onLine!==false;
      if(me.auto && me.auto<3 && navigator.onLine!==false && lsStep(1, me.auto+1)){ o.redraw(); return; }   // تعذّر التالي وحدَه: نتخطّاه إلى ما بعده (مرّتين على الأكثر)
      stopReciter(); showToast(o.fail, 4200); o.redraw(); return;
    }
    let dead=false; const next=()=>{ if(!dead){ dead=true; tryUrl(k+1); } };
    setAudioSrc(a, urls[k]); setWantPlay(true); a.onerror=next;
    a.play().then(()=>{ if(__lsNow===me){ a.onerror=null; it.bad=false; } }).catch(e=>{ if(e && e.name==='AbortError') return; if(e && e.name==='NotAllowedError'){ dead=true; setWantPlay(false); lsBar(); } else next(); });
  };
  tryUrl(0);
  if(!o.auto) vibrate(6);
  if('mediaSession' in navigator){
    try{ navigator.mediaSession.metadata=new MediaMetadata({ title:it.name, artist:o.who, album:o.album||'' }); }catch(e){}
  }
  markStory(); markDuat(); lsBar();
}
/* المقطعُ التالي يبدأ وحدَه في الأحاديث والقصص والسيرة (طلبُ فريد، 24 ديسمبر 2026): __lsNow.list القائمةُ التي بدأ منها،
   فيُكمل فيها وإن انتقل المستمعُ إلى غيرها. auto = كم مقطعًا متتاليًا حاولنا بلا اختيارٍ منه. الدعاةُ بلا تتابع. */
function lsStep(d, auto){
  const n=__lsNow; if(!n || !n.list) return false;
  const c=n.list[n.list.indexOf(n.it)+d]; if(!c) return false;
  lsPlay(c, lsSrcs(c), { who:n.who, album:n.album, fail:n.fail, redraw:n.redraw, list:n.list, cat:n.cat, auto:auto||0 });
  return true;
}
function markStory(){ lsMark('#stories-list','i',__stories,'#ls-cur'); }
function playStory(i){
  const L=__stories, c=L && L[i]; if(!c) return;
  lsPlay(c, lsSrcs(c), { list:__stories, who:(__qisasCur?(__qisasCur.src?__qisasCur.name.split(' — ')[0]:lsShort(__qisasCur.name)):seriesOf().title), album:seriesOf().title,
    fail:'تعذّر تشغيل هذه الحلقة — جرّب غيرها أو سلسلةً أخرى', redraw:()=>{ if(__stories===L) renderStories(L); } });
}
['play','pause','ended'].forEach(ev=> $('#reciter-audio') && $('#reciter-audio').addEventListener(ev, ()=>{ try{ markStory(); lsBar(); }catch(e){} }));
function openQisasPicker(){
  const S=seriesOf();
  openLabelOverlay(Object.assign(S.list.map(q=>({id:q.id,label:q.name})),{__ic:LO_IC.book}), __qisasCur?__qisasCur.id:null,
    id=>{ closeSuraOverlay(); pickQisas(id); }, S.pick);
}
async function pickQisas(id){
  const q=seriesOf().list.find(x=>x.id===id); if(!q) return;
  __qisasCur=q; __stories=null;
  const nm=$('#stories-name'); if(nm) nm.textContent=q.name;
  const nt=$('#stories-note');
  if(nt) nt.textContent=(q.src ? ('المصدر: '+q.src+' · ') : '')+'تُشغَّل من أرشيف الإنترنت';
  try{ store.set(seriesOf().key, id); }catch(e){}
  const box=$('#stories-list');
  if(box) box.innerHTML='<div class="search-hint">…جارٍ تحميل الحلقات</div>';
  __storyLoading=true;
  try{ lsHeroSeries(); }catch(e){}
  const list=await fetchQisas(q);
  if(__qisasCur!==q) return;
  __storyLoading=false; __stories=list;
  renderStories(list);
}
/* ===== أقسامُ الاستماع بطراز المسبحة والاختبار (طلبُ فريد، 18 ديسمبر 2026): ترويسةٌ خضراءُ بأرقامٍ ذهبيّة،
   وشبكةُ السلاسل/الدعاة بدل القائمة المنسدلة، ثم الحلقات. المنطقُ نفسُه (pickQisas/pickDuat) والمحتوى لم يتغيّر. ===== */
const IC_MIC='<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>';
function lsShort(n){ const p=String(n||'').split(' — '); return p.length>1 ? p.slice(1).join(' — ') : String(n||''); }
function lsCount(n, one, two, few, many){ return n===1?one:n===2?two:AR(n)+' '+(n<=10?few:many); }
function lsHeroSeries(){
  const el=$('#stories-hero'); if(!el || !SERIES[__seriesKind]) return;
  const S=seriesOf(), cat=LISTEN_CATS.find(c=>c.id===__seriesKind)||{}, q=__qisasCur;
  const n=__stories?__stories.length:0, cur=(__stories&&__lsNow)?__stories.indexOf(__lsNow.it)+1:0;
  const unit=__seriesKind==='hadith'?['مقطعٌ واحد','مقطعان','مقاطع','مقطعًا']:['حلقةٌ واحدة','حلقتان','حلقات','حلقةً'];
  el.innerHTML='<div class="qz-hero ls-hero">'+
      '<div class="qz-hero-t">'+escapeHtml(S.title)+'</div>'+
      '<div class="qz-hero-d">'+(q ? escapeHtml(lsShort(q.name))+(q.rd?'<br><span>'+escapeHtml(q.rd)+'</span>'+(q.nt?'<br><span>'+escapeHtml(q.nt)+'</span>':''):'') : escapeHtml(cat.sub||''))+'<br>'+(__seriesKind==='hadith'?'<span>تسجيلاتٌ عاليةُ الجودة (تحتاج اتّصالًا)</span>':'تُشغَّل من أرشيف الإنترنت (يحتاج اتصالًا)')+'</div>'+
      '<div class="qz-kpis qz-kpis3">'+
        '<div><b>'+AR(S.list.length)+'</b><span>'+(__seriesKind==='hadith'?'الكتب':'السلاسل')+'</span></div>'+
        '<div><b>'+(__storyLoading?'…':(n?AR(n):'—'))+'</b><span>'+(__seriesKind==='hadith'?'المقاطع':'الحلقات')+'</span></div>'+
        '<div><b id="ls-cur">'+(cur?AR(cur):'—')+'</b><span>تسمعُ الآن</span></div>'+
      '</div></div>'+
    '<div class="qz-sec">'+escapeHtml(S.pick)+'</div>'+
    '<div class="qz-grid ls-grid">'+S.list.map(x=>{
      const on=q&&x.id===q.id, c=__qisasCache[x.id] || (window.STORIES_LIB && STORIES_LIB[x.id] && STORIES_LIB[x.id].f);
      return '<button type="button" data-sq="'+x.id+'" class="'+(on?'on':'')+'"'+(on?' aria-current="true"':'')+'>'+
        '<span class="qz-gi">'+(cat.ic||IC_BOOK)+'</span><span class="qz-gt"><span class="qz-gn">'+escapeHtml(lsShort(x.name))+'</span>'+
        '<span class="qz-gc">'+(x.rd ? escapeHtml(x.rd) : c&&c.length ? lsCount(c.length,...unit) : escapeHtml(x.src||'من أرشيف الإنترنت'))+'</span></span></button>';
    }).join('')+'</div>'+
    '<div class="qz-sec">'+(__seriesKind==='hadith'?'المقاطع':'الحلقات')+(q?' · '+escapeHtml(lsShort(q.name)):'')+'</div>';
  el.querySelectorAll('[data-sq]').forEach(b=> b.addEventListener('click', ()=>{
    const id=b.dataset.sq; if(q && id===q.id && (__stories || __storyLoading)) return; vibrate(6); pickQisas(id);
  }));
}
function lsHeroDuat(){
  const el=$('#duat-hero'); if(!el) return;
  const d=__duatCur, n=__duatItems.length, hrs=Math.round(__duatItems.reduce((t,x)=>t+(x.min||0),0)/60);
  el.innerHTML='<div class="qz-hero ls-hero">'+
      '<div class="qz-hero-t">الدعاة</div>'+
      '<div class="qz-hero-d">'+(d ? 'خُطب ودروس '+escapeHtml(d.name) : 'اختر داعيةً ثمّ التسجيل')+'<br><span>تسجيلاتٌ عاليةُ الجودة (تحتاج اتّصالًا)</span></div>'+
      '<div class="qz-kpis qz-kpis3">'+
        '<div><b>'+AR(DUAT.length)+'</b><span>الدعاة</span></div>'+
        '<div><b>'+(__duatLoading?'…':(n?AR(n):'—'))+'</b><span>التسجيلات</span></div>'+
        '<div><b>'+(hrs?AR(hrs):'—')+'</b><span>ساعة</span></div>'+
      '</div></div>'+
    '<div class="qz-sec">اختر الداعية</div>'+
    '<div class="qz-grid ls-grid">'+DUAT.map(x=>{
      const on=d&&x.id===d.id;
      return '<button type="button" data-sd="'+x.id+'" class="'+(on?'on':'')+'"'+(on?' aria-current="true"':'')+'>'+
        '<span class="qz-gi">'+IC_MIC+'</span><span class="qz-gt"><span class="qz-gn">'+escapeHtml(x.name)+'</span>'+
        '<span class="qz-gc">'+(on&&n ? lsCount(n,'تسجيلٌ واحد','تسجيلان','تسجيلات','تسجيلًا') : 'خُطبٌ ودروس')+'</span></span></button>';
    }).join('')+'</div>'+
    (d ? '<div class="qz-sec">تسجيلات '+escapeHtml(d.name)+'</div>' : '');
  el.querySelectorAll('[data-sd]').forEach(b=> b.addEventListener('click', ()=>{
    const id=b.dataset.sd; if(d && id===d.id && (n || __duatLoading)) return; vibrate(6); pickDuat(id);
  }));
}
async function openStories(){
  const btn=$('#stories-pick');
  if(btn && !btn.__wired){ btn.__wired=true; btn.addEventListener('click', ()=>{ vibrate(6); openQisasPicker(); }); }
  const S=seriesOf();
  if(__qisasCur && S.list.includes(__qisasCur) && (__stories || __storyLoading)){ if(__stories) renderStories(__stories); return; }   // ما لم يُحمَّل من قبلُ يُعاد طلبُه
  __qisasCur=null; __stories=null;
  const saved=store.get(S.key, null);
  return pickQisas((saved && S.list.find(q=>q.id===saved)) ? saved : S.list[0].id);
}
/* ==================== المشاركة: صورة أو PDF لأيّ شيء ====================
   يُلتقط المحتوى كما هو معروضٌ بخطوطه وألوانه عبر SVG/foreignObject —
   بلا أيّ مكتبةٍ خارجيّة، فيبقى التطبيق يعمل دون إنترنت. */
const PDF_IC='<svg class="gh-ic" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 12v6M9.5 15.5 12 18l2.5-2.5"/></svg>';
/* PDF لكلّ وصيّةٍ أو حديثٍ وحدَه ليُرسَل موضوعًا خاصًّا (طلبُ فريد، 6 ديسمبر 2026) */
function waPdfBtns(box, pageTitle, fname){
  if(!box) return;
  box.querySelectorAll('.wa-i').forEach((w,idx)=>{
    if(w.querySelector('.wa-pdf')) return;
    const b=document.createElement('button'); b.type='button'; b.className='share-btn wa-pdf';
    b.innerHTML=PDF_IC+'PDF هذا الموضوع';
    b.addEventListener('click', e=>{ e.stopPropagation(); vibrate(6);
      const c=w.cloneNode(true); c.querySelectorAll('.wa-pdf, .wa-do, .wa-num em').forEach(x=>x.remove()); c.classList.remove('today','done','wa-flash');
      const t=((w.querySelector('.wa-t')||{}).textContent||'').trim();
      sharePdfShot('<div class="fq-card">'+c.outerHTML+'</div>', t||pageTitle, t?pageTitle:null, (fname||'salaty')+'-'+(idx+1)); });
    const row=document.createElement('div'); row.className='wa-pdf-row'; row.appendChild(b); w.appendChild(row);
  });
}
const SHARE_IC='<svg class="gh-ic" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
const SHARH_IC='<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
/* ==================== شرحُ الأذكار ====================
   على غرار تفسير الآية في المصحف: يُعرض معنى الذكر الإجماليّ ثمّ شرحُ ما
   قد يُشكل من كلماته، ومعهما فضلُه ومصدرُه. والملفُّ يُجلب عند أوّل طلبٍ
   لا مع فتح التطبيق، فلا يُثقل بدءَه. */
let __sharhLoading=null;
function loadSharh(){
  if(window.SHARH) return Promise.resolve(true);
  if(__sharhLoading) return __sharhLoading;
  __sharhLoading=new Promise(res=>{
    const el=document.createElement('script'); el.src='sharh.js';
    el.onload=()=>res(!!window.SHARH); el.onerror=()=>{ __sharhLoading=null; res(false); };
    document.head.appendChild(el);
  });
  return __sharhLoading;
}
function sharhHTML(sh, d, text){
  let h='<div class="sharh-txt">'+escapeHtml(d.quran ? qFix(settings.riwaya==='warsh' ? d.warsh : d.hafs) : text)+'</div>';
  if(sh){
    if(sh.m) h+='<div class="sh-h">المعنى</div><div class="t-txt">'+escapeHtml(sh.m)+'</div>';
    if(sh.k && sh.k.length){
      h+='<div class="sh-h">شرحُ الكلمات</div><div class="sh-k">'+
        sh.k.map(x=>'<div class="sh-ki"><b>'+escapeHtml(x[0])+'</b><span>'+escapeHtml(x[1])+'</span></div>').join('')+
      '</div>';
    }
  } else {
    h+='<div class="t-note">لا يوجد شرحٌ لهذا الذكر بعدُ.</div>';
  }
  if(d.fadl)   h+='<div class="sh-h">الفضل</div><div class="t-txt">'+escapeHtml(d.fadl)+'</div>';
  if(d.source) h+='<div class="t-src"><span class="lbl">المصدر</span> '+escapeHtml(d.source)+'</div>';
  return h;
}
async function openSharh(cat, d, text, title){
  const ov=$('#sharh-overlay'), body=$('#sharh-body'); if(!ov||!body) return;
  $('#sharh-title').textContent='شرح — '+(title||'الذكر');
  body.innerHTML='<div class="t-note">…جارٍ التحميل</div>';
  ov.classList.add('show'); document.body.style.overflow='hidden';
  const ok=await loadSharh();
  const sh=ok ? (window.SHARH||{})[cat+':'+d.id] : null;
  if(!ok){ body.innerHTML='<div class="t-note">تعذّر تحميل الشرح — أعِد المحاولة.</div>'; return; }
  const inner=sharhHTML(sh, d, text);
  body.innerHTML = inner +
    '<div class="fq-share"><button class="share-btn" id="sh-share-btn">'+SHARE_IC+'شارِك الذكر وشرحَه</button></div>';
  const sb=$('#sh-share-btn');
  if(sb) sb.addEventListener('click', ()=>{
    vibrate(6);
    openShareSheet(()=> inner, title||'شرح الذكر', null, 'salaty-sharh');
  });
}
function closeSharh(){
  const ov=$('#sharh-overlay'); if(!ov) return;
  ov.classList.remove('show'); document.body.style.overflow='';
}
$('#sharh-close') && $('#sharh-close').addEventListener('click', closeSharh);
$('#sharh-overlay') && $('#sharh-overlay').addEventListener('click', e=>{ if(e.target.id==='sharh-overlay') closeSharh(); });
let __shotCss=null, __shotKey='';
function quranFontFile(){
  const b=document.body;
  if(settings.riwaya!=='warsh') return { f:'KFGQPCHafs', u:'fonts/kfgqpc-hafs-8d27bdd0.woff' };
  if(settings.riwaya==='warsh' && warshNaskh()) return { f:'KFGQPCWarsh', u:'fonts/kfgqpc-warsh-ca45fb74.woff' };
  if(settings.riwaya==='warsh') return { f:'KFGQPCWarsh21', u:'fonts/kfgqpc-warsh21-02abffe5.ttf' };
}
async function fontDataUrl(u){
  const r=await fetch(u); if(!r.ok) throw new Error('font');
  const b=await r.blob();
  return await new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(fr.result); fr.onerror=rej; fr.readAsDataURL(b); });
}
const DUA_FILES={ scheh:['fScheh','fonts/scheherazade-9302b38e.woff2','size-adjust:120%;'], naskh:['fNaskh','fonts/naskh.woff2'], kufi:['fKufi','fonts/kufi.woff2'], cairo:['fCairo','fonts/cairo.woff2'], tajawal:['fTajawal','fonts/tajawal.woff2'], ruqaa:['fRuqaa','fonts/ruqaa.woff2'] };
async function shotCss(){
  const qf=quranFontFile(), df=DUA_FILES[settings.duaFont], key=qf.f+'|'+settings.duaFont+'|'+(settings.theme||'')+'|'+innerWidth;
  if(__shotCss && __shotKey===key) return __shotCss;
  let css='';
  for(const sh of Array.from(document.styleSheets)){
    let rules=null; try{ rules=sh.cssRules; }catch(e){ continue; }
    if(!rules) continue;
    for(const r of Array.from(rules)){
      if(r.type===5) continue;                       // @font-face: نُبدّلها بروابط مضمَّنة
      try{ css += r.cssText + '\n'; }catch(e){}
    }
  }
  const LAT='unicode-range:U+0020-002F,U+003A-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2014,U+2018-201E,U+2022,U+2026,U+2039-203A,U+2122,U+2191,U+2193,U+2212;';
  const list=[ {f:'PlexAr',w:400,u:'fonts/ui-400.woff2'},
               {f:'PlexAr',w:700,u:'fonts/ui-700.woff2'},
               {f:'PlexAr',w:400,u:'fonts/ui-latin-400.woff2',x:LAT}, {f:'PlexAr',w:700,u:'fonts/ui-latin-700.woff2',x:LAT},
               /* 600 وأرقامُ Reem Kufi كما في الصفحة تمامًا: كان عرضُها يختلف فيلتفّ سطرٌ زائدٌ في الصورة ويُقطَع آخرُها */
               {f:'PlexAr',w:600,u:'fonts/ui-600.woff2'}, {f:'PlexAr',w:600,u:'fonts/ui-latin-600.woff2',x:LAT},
               ...[[400,'02a01064'],[600,'0c339200'],[700,'0c339200']].map(z=>({f:'PlexAr',w:z[0],u:'fonts/reemkufi-num-'+z[1]+'.woff2',x:'unicode-range:U+0030-0039;'})),
               {f:qf.f,   w:400,u:qf.u} ];
  if(df) list.push({f:df[0], w:400, u:df[1], x:df[2]||''});   // خطُّ الأذكار المختار يدخل الصورةَ وPDF
  const faces=[];
  for(const x of list){
    try{ faces.push("@font-face{font-family:'"+x.f+"';font-weight:"+x.w+";src:url("+(await fontDataUrl(x.u))+") format('"+x.u.split('.').pop()+"');"+(/^KFGQPC/.test(x.f)?'unicode-range:U+0600-08FF,U+0020,U+00A0,U+200C-200F;':'')+(x.x||'')+"}"); }
    catch(e){}
  }
  // داخل SVG لا يوجد عنصر body، فتُحوَّل قواعده إلى جذر البطاقة نفسها
  css = css.replace(/(^|[\s,>+~])body\b/g, '$1.share-shot');
  css = css.replace(/(\d*\.?\d+)vw\b/g,(m,n)=>(n*innerWidth/100).toFixed(3)+'px');   // عرضُ الشاشة لا عرضُ الصورة
  __shotCss=faces.join('\n')+'\n'+css; __shotKey=key;
  return __shotCss;
}
/* الألوان والمقاسات تُنسخ إلى العنصر نفسه فلا تعتمد الصورة على :root */
function shotVarStyle(){
  const names=[...new Set((__shotCss||'').match(/--[a-zA-Z0-9_-]+/g)||[])];
  const cs=getComputedStyle(document.body);
  let out='';
  for(const n of names){ const v=cs.getPropertyValue(n); if(v && v.trim()) out+=n+':'+v.trim()+';'; }
  return out;
}
/* شعارُ صلاتي ورسمةُ الزليج مضمَّنَين في صورة المشاركة (داخل SVG لا تُحمَّل الروابط) */
const __ssU={};
async function shotArt(){
  const z=window.TH?TH.zl():'icons/drawer-zellige.webp';
  for(const u of ['icons/icon-192.png', z]) if(!__ssU[u]) try{ __ssU[u]=await fontDataUrl(u); }catch(e){}
  __ssU.logo=__ssU['icons/icon-192.png']||''; __ssU.zel=__ssU[z]||'';
}
function buildShotNode(innerHTML, title, sub, pdf){
  const el=document.createElement('div');
  // نحمل أصناف body (الوضع الليليّ، خطّ المصحف…) حتى تنطبق القواعد نفسها
  el.className='share-shot '+(pdf?'ss-pdf ':'')+(document.documentElement.getAttribute('data-bg')==='dark'?'dk ':'')+document.body.className;
  el.setAttribute('dir','rtl');
  el.style.cssText=shotVarStyle();
  el.innerHTML=
    /* في الصورة: شريطٌ زمرّديٌّ بالشعار والزليج (طلبُ فريد، 26 ديسمبر 2026)؛ وفي PDF لكلّ صفحةٍ شريطُها (drawPdfBands) فيبقى العنوانُ وحدَه */
    '<div class="ss-head">'+(!pdf && __ssU.zel?'<img class="ss-zl" src="'+__ssU.zel+'" alt=""/>':'')+(!pdf && __ssU.logo?'<img class="ss-logo" src="'+__ssU.logo+'" alt=""/>':'')+
      '<div class="ss-tt"><span class="ss-ttl">'+escapeHtml(title||'صلاتي')+'</span>'+
      (sub?'<span class="ss-sub">'+escapeHtml(sub)+'</span>':'')+'</div></div>'+
    '<div class="ss-body">'+innerHTML+'</div>'+
    '<div class="ss-foot"><span class="ss-fl">صلاتي salatee<small><span>حمِّل التطبيق من Google Play</span> '+playLogoSvg(13)+'</small></span><span class="ss-qr">'+qrSvg(58)+'</span></div>';
  shotStyleAya(el);
  return el;
}
/* الآيةُ في بطاقة المشاركة بخطّ الرواية التي يقرأ بها المستخدم ولونِه كما في ورقة التفسير (طلبُ فريد، 22 أكتوبر 2026):
   قواعدُ `.tafsir-body .t-aya` لا تنطبق داخل `.share-shot`، فكانت الآيةُ تخرج بخطٍّ عاديٍّ أسود. بخطّ المجمع للروايتين كما في القرآن. */
function shotStyleAya(el){
  const b=document.body, warsh=settings.riwaya==='warsh';
  const qc=(String(b.className).match(/\bqc-(\w+)\b/)||[])[1]||'';
  const dark=document.documentElement.getAttribute('data-bg')==='dark';
  const color = qc ? 'var(--qc-'+qc+')' : 'var(--accent)';
  el.querySelectorAll('.t-aya').forEach(a=>{
    let st='color:'+color+';font-size:'+(warsh?'25px':'22px')+';line-height:2.1;';
    if(warsh) st+="font-family:"+warshFF()+";"+"-webkit-text-stroke:var(--qink) currentColor;";
    else st+="font-family:'KFGQPCHafs','AmiriQuran',serif;-webkit-text-stroke:var(--qink) currentColor;";
    a.style.cssText+=st;
  });
}
/* دقّةُ صورة المشاركة وPDF: ثلاثةُ أضعاف الشاشة ما أمكن (كانت ضعفين) — فيخرج النصُّ العربيُّ ومعه التشكيلُ حادًّا عند التكبير والطباعة.
   وتنخفض الدقّةُ تلقائيًّا للمحتوى الطويل جدًّا حتى لا تتجاوز مساحةُ اللوحة (≈ 16 مليون بكسل) حدَّ المتصفّحات، فتفشل الصورة. */
function shotScale(W,H){
  const MAX=15e6; let S=3;
  while(S>1 && W*S*H*S>MAX) S-=0.5;
  return Math.max(1,S);
}
/* الخطوطُ المضمَّنةُ في صورة SVG تُحمَّل بعد decode() أحيانًا، فتخرج أوّلُ صورةٍ بلا نصّ: ننتظر حتى تثبت الرسمةُ (ثلاثُ لقطاتٍ مصغَّرةٍ متطابقة) */
async function svgSettled(img,W,H){
  const k=Math.min(.6,900/Math.max(W,H)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(W*k)); c.height=Math.max(1,Math.round(H*k));
  const x=c.getContext('2d',{willReadFrequently:true}), t0=Date.now(); let last=null, same=0;
  while(Date.now()-t0<3000){
    x.clearRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height);
    let h=0; try{ const d=x.getImageData(0,0,c.width,c.height).data; for(let i=0;i<d.length;i+=4) h=(h*31+d[i]*3+d[i+1]*5+d[i+3])|0; }catch(e){ return; }
    same = h===last ? same+1 : 0; last=h;
    if(same>=2 && Date.now()-t0>=260) return;
    await new Promise(r=>setTimeout(r,70));
  }
}
async function shotToCanvas(innerHTML, title, sub, pdf){
  const css=await shotCss(); await shotArt();
  const el=buildShotNode(innerHTML,title,sub,pdf);
  el.style.position='fixed'; el.style.top='0'; el.style.insetInlineStart='-20000px'; el.style.zIndex='-1';
  document.body.appendChild(el);
  await new Promise(r=> requestAnimationFrame(()=> requestAnimationFrame(r)));
  /* الخطوطُ تُطلَب حين يُرسَم النصُّ أوّلَ مرّة: ننتظرها قبل القياس وإلّا قُطع أسفلُ أوّل صورة */
  try{ await Promise.race([document.fonts.ready, new Promise(r=>setTimeout(r,4000))]); await new Promise(r=> requestAnimationFrame(()=> requestAnimationFrame(r))); }catch(e){}
  const W=el.offsetWidth||620, H=el.offsetHeight||420;
  const brk=shotBreaks(el, H);
  // تُنزع أنماط الإخفاء قبل التسلسل، وإلا رُسم العنصر خارج الصورة فخرجت فارغة
  el.style.cssText=shotVarStyle();
  const xml=new XMLSerializer().serializeToString(el);
  el.remove();
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'">'+
    '<defs><style type="text/css"><![CDATA['+css+']]></style></defs>'+
    '<foreignObject x="0" y="0" width="'+W+'" height="'+H+'">'+xml+'</foreignObject></svg>';
  const img=new Image();
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  await img.decode(); await svgSettled(img,W,H);
  const S=shotScale(W,H), cv=document.createElement('canvas');
  cv.width=Math.round(W*S); cv.height=Math.round(H*S);
  const c=cv.getContext('2d'); c.scale(S,S);
  c.fillStyle=cssVar('--bg','#F7F3E8'); c.fillRect(0,0,W,H);
  c.drawImage(img,0,0,W,H);
  cv.__brk={ clean:brk.clean.map(y=>Math.round(y*S)), soft:brk.soft.map(y=>Math.round(y*S)) };
  return cv;
}
/* مواضعُ قطع صفحات PDF (أمرُ فريد، 6 ديسمبر 2026: «PDF ليس متقنًا»): كان القطعُ بالبحث عن صفٍّ فارغٍ في الصورة فيشقّ البطاقاتِ
   ذاتَ الحدود نصفين. الآن تُحسب من التخطيط نفسِه: «نظيفٌ» = أسفلُ كتلةٍ لا يقع داخل صندوقٍ مُحدَّدٍ أو ملوَّنٍ (بين البطاقات)،
   و«ليّنٌ» = أسفلُ سطرٍ/فقرةٍ داخل بطاقة (يُستعمل إن لم يوجد نظيف). */
function shotBreaks(el, H){
  const top=el.getBoundingClientRect().top, boxes=[], cand=[];
  el.querySelectorAll('*').forEach(n=>{
    let cs; try{ cs=getComputedStyle(n); }catch(e){ return; }
    if(cs.display==='inline'||cs.display==='none'||cs.display==='contents'||cs.position==='absolute') return;
    const r=n.getBoundingClientRect(); if(r.height<6) return;
    const t=r.top-top, b=r.bottom-top;
    const bg=cs.backgroundColor, hasBg=bg && bg!=='transparent' && !/rgba\(\d+, \d+, \d+, 0\)/.test(bg);
    const hasBd=['Top','Bottom','Left','Right'].some(k=>parseFloat(cs['border'+k+'Width'])>0 && cs['border'+k+'Style']!=='none');
    if((hasBg||hasBd) && (b-t)<H*0.92) boxes.push([t,b]);
    /* لا قطعَ بعد عنوانٍ مباشرةً فيبقى وحدَه أسفلَ الصفحة بعيدًا عمّا تحته */
    const head = /^H[1-6]$/.test(n.tagName) || ((parseInt(cs.fontWeight,10)||400)>=700 && (b-t)<48 && !hasBd && n.children.length<=2);
    cand.push({y:b + Math.max(0, Math.min(14, parseFloat(cs.marginBottom)||0))/2, head});
  });
  const heads=new Set(cand.filter(c=>c.head).map(c=>Math.round(c.y)));
  const uniq=[...new Set(cand.map(c=>Math.round(c.y)))].filter(y=>!heads.has(y)).sort((a,b)=>a-b);
  const inBox=y=>boxes.some(([t,b])=> t<y-1 && b>y+1);
  return { clean:uniq.filter(y=>!inBox(y)), soft:uniq };
}
function saveFile(file, name){
  if(isNative()){ nativeShareBlob(file, name||file.name); return true; }
  try{
    const url=URL.createObjectURL(file);
    const a=document.createElement('a'); a.href=url; a.download=name||file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=> URL.revokeObjectURL(url), 5000);
    return true;
  }catch(e){ return false; }
}
/* تُحضَّر الصورة فور فتح ورقة الاختيار، فتُشارَك فورًا داخل نقرة المستخدم */
let __shotWork=null, __shotFile=null;
function prepareShot(innerHTML, title, sub, fname){
  __shotFile=null;
  __shotWork=(async()=>{
    try{
      const cv=await shotToCanvas(innerHTML,title,sub);
      const blob=await new Promise(r=> cv.toBlob(r,'image/png'));
      if(!blob) return null;
      __shotFile=new File([blob],(fname||'salaty')+'.png',{type:'image/png'});
      return __shotFile;
    }catch(e){ return null; }
  })();
  return __shotWork;
}
function doShareFile(f){
  if(navigator.canShare && navigator.share){
    let ok=false; try{ ok=navigator.canShare({files:[f]}); }catch(e){ ok=false; }
    if(ok){
      navigator.share({ files:[f] }).catch(err=>{
        if(err && err.name==='AbortError') return;
        if(saveFile(f)) showToast('حُفظت الصورة في هاتفك', 3800);
      });
      return true;
    }
  }
  if(saveFile(f)){ showToast('حُفظت الصورة في هاتفك', 3800); return true; }
  return false;
}
function shareShotNow(){
  if(__shotFile){ doShareFile(__shotFile); return; }
  showToast('…جارٍ تحضير الصورة', 1800);
  if(!__shotWork){ showToast('تعذّر إنشاء الصورة', 3000); return; }
  __shotWork.then(f=>{
    if(f) doShareFile(f);
    else showToast('تعذّر إنشاء الصورة — جرّب PDF', 3800);
  });
}
/* يبحث عن فراغٍ بين السطور قرب موضع القطع.
   السطر «فارغ» إذا كان لونه واحدًا على عرضه كلّه — أيًّا كان هذا اللون،
   فالقطع قد يقع داخل بطاقةٍ لونها غير لون الصفحة. ونشترط عدّة أسطرٍ
   متتالية ثمّ نقطع في وسطها، حتى لا يُقطع حرفٌ أبدًا. */
function findCutRow(ctx, W, from, to){
  from=Math.max(0,from); if(to-from<8) return to;
  let img; try{ img=ctx.getImageData(0,from,W,to-from+1); }catch(e){ return to; }
  const d=img.data, stride=W*4, rows=to-from+1;
  let run=0;
  for(let ry=rows-1; ry>=0; ry--){
    const o=ry*stride;
    /* لا يُنظر إلى أطراف الصفّ: الشريطُ الملوَّن على حافّة البطاقة (وزوايا الحواف) يمتدّ على ارتفاعها كلِّه،
       فكان يجعل كلَّ سطرٍ داخل البطاقة «غيرَ فارغ» فلا يوجد موضعُ قطعٍ إلا خارجها — فتُقطَع صفوفُ الجدول نصفين
       وتُترك صفحاتٌ شبه فارغة. النصُّ نفسُه يقع داخل ‎8٪–92٪‎ من العرض فيبقى محميًّا. */
    const xa=Math.floor(W*0.08)*4, xb=Math.floor(W*0.92)*4;
    const r=d[o+xa], g=d[o+xa+1], b=d[o+xa+2];
    let uniform=true;
    for(let i=o+xa+4; i<o+xb; i+=4){
      if(Math.abs(d[i]-r)>8 || Math.abs(d[i+1]-g)>8 || Math.abs(d[i+2]-b)>8){ uniform=false; break; }
    }
    if(uniform){ run++; if(run>=5) return from+ry+Math.floor(run/2); }
    else run=0;
  }
  return to;
}
let __pdfTitle='';
/* شعارُ صلاتي على لوحة canvas: مربّعٌ مستديرُ الزوايا بحدٍّ ذهبيّ (شريطُ PDF وصورةُ «تذكيرك اليوم») */
async function logoReady(){
  if(__ssU.im) return; await shotArt(); if(!__ssU.logo) return;
  const im=new Image(); im.src=__ssU.logo; try{ await im.decode(); __ssU.im=im; }catch(e){}
}
function logoDraw(g, x, y, q, lw){
  const r=q*.26; g.save();
  g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+q,y,x+q,y+q,r); g.arcTo(x+q,y+q,x,y+q,r); g.arcTo(x,y+q,x,y,r); g.arcTo(x,y,x+q,y,r); g.closePath();
  g.save(); g.clip(); g.drawImage(__ssU.im,x,y,q,q); g.restore(); g.strokeStyle=thc('#D9B15C'); g.lineWidth=lw; g.stroke(); g.restore();
}
/* ترويسةٌ وتذييلٌ في كلّ صفحة من PDF، فيهما اسم الموقع */
function drawPdfBands(g, W, pageH, HEAD, FOOT, S, no, total){
  const bg=cssVar('--bg','#F7F3E8'), acc=cssVar('--accent','#2F9E44'),
        t2=cssVar('--text-2','#6B6357'), sep=cssVar('--sep','rgba(0,0,0,.12)');
  const PAD=Math.round(22*S);
  g.save();
  g.direction='rtl'; g.textBaseline='alphabetic';
  // الترويسة: شريطٌ أخضرُ كترويسات التطبيق، بخطٍّ ذهبيٍّ سفليّ
  { const gr=g.createLinearGradient(0,0,W*0.6,HEAD); gr.addColorStop(0,thc('#0E6B52')); gr.addColorStop(.48,thc('#0A5441')); gr.addColorStop(1,thc('#063D30'));
    g.fillStyle=gr; g.fillRect(0,0,W,HEAD);
    g.fillStyle=thc('#D9B15C'); g.fillRect(0,HEAD-Math.max(2,Math.round(2*S)),W,Math.max(2,Math.round(2*S))); }
  g.strokeStyle=sep; g.lineWidth=Math.max(1,Math.round(S));
  g.font='700 '+Math.round(14*S)+"px 'PlexAr',sans-serif";
  g.textAlign='right'; g.fillStyle='#FBF3DF';
  let lx=W-PAD;
  if(__ssU.im){ const q=Math.round(32*S), x=W-PAD-q; lx=x-Math.round(9*S); logoDraw(g, x, Math.round((HEAD-2*S-q)/2), q, Math.max(1,S)); }
  g.fillText('صلاتي salatee', lx, HEAD-Math.round(15*S));
  if(__pdfTitle){ g.font='500 '+Math.round(12*S)+"px 'PlexAr',sans-serif"; g.textAlign='left'; g.fillStyle='rgba(251,243,223,.82)';
    let tt=__pdfTitle; while(tt.length>4 && g.measureText(tt).width>W*0.55) tt=tt.slice(0,-2); if(tt!==__pdfTitle) tt+='…';
    g.fillText(tt, PAD, HEAD-Math.round(15*S)); }
  // التذييل
  const fy=pageH-FOOT;
  g.fillStyle=bg; g.fillRect(0,fy,W,FOOT);
  g.beginPath(); g.moveTo(PAD,fy+0.5*S); g.lineTo(W-PAD,fy+0.5*S); g.stroke();
  const by=fy+Math.round(25*S);
  g.font='700 '+Math.round(13.5*S)+"px 'PlexAr',sans-serif";
  const qs=Math.round(Math.min(FOOT-12*S, 46*S));
  qrDraw(g, W-PAD-qs, fy+Math.round((FOOT-qs)/2), qs);
  g.textAlign='right'; g.fillStyle=acc;
  { const tx='حمِّل التطبيق من Google Play', rx=W-PAD-qs-Math.round(10*S), tw=g.measureText(tx).width, ls=Math.round(15*S);
    g.fillText(tx, rx, by); playLogoDraw(g, rx-tw-ls-Math.round(6*S), by-Math.round(ls*0.8), ls); }
  if(total>1){
    g.font='600 '+Math.round(12*S)+"px 'PlexAr',sans-serif";
    g.textAlign='left'; g.fillStyle=t2;
    g.fillText('صفحة '+AR(no)+' من '+AR(total), PAD, by);
  }
  g.restore();
}
/* الصورة نفسها مقسّمةً إلى صفحاتٍ بنسبة A4 — فيخرج PDF مطابقًا للهاتف بألوانه */
async function shotToPages(innerHTML, title, sub, fmt){
  await qpEnsureFonts();
  const cv=await shotToCanvas(innerHTML,title,sub,true);
  await logoReady();
  const W=cv.width, H=cv.height;
  // أقصر بقليلٍ من نسبة A4 حتى لا تفيض الصورة فتُولّد صفحةً بيضاء بعد كلّ صفحة
  const pageH=Math.floor(W*297/210)-2;
  const S=W/620;                              // البطاقة تُبنى بعرض 620 نقطة
  const HEAD=Math.round(44*S), FOOT=Math.round(44*S), TOPGAP=Math.round(10*S);
  __pdfTitle=title||'';
  const bodyH=pageH-HEAD-FOOT-TOPGAP;
  const g0=cv.getContext('2d');
  const bg=g0.getImageData(2,2,1,1).data;
  const bgcss='rgb('+bg[0]+','+bg[1]+','+bg[2]+')';
  // تمريرٌ أوّل: مواضع القطع، لنعرف عدد الصفحات قبل الرسم
  const cuts=[]; let y=0; const B=cv.__brk||{clean:[],soft:[]};
  const pick=(arr,lo,hi)=>{ let v=-1; for(const q of arr){ if(q>lo && q<=hi) v=q; } return v; };
  while(y<H && cuts.length<40){
    let end=Math.min(y+bodyH,H);
    if(end<H){
      let c=pick(B.clean, y+Math.round(bodyH*0.5), end);
      if(c<0) c=pick(B.soft, y+Math.round(bodyH*0.6), end);
      end = c>0 ? c : findCutRow(g0,W,y+Math.round(bodyH*0.55),end);
    }
    cuts.push([y,end]); y=end;
  }
  // تمريرٌ ثانٍ: الرسم مع الترويسة والتذييل
  const pages=[];
  cuts.forEach(([a,z],i)=>{
    const c2=document.createElement('canvas'); c2.width=W; c2.height=pageH;
    const g=c2.getContext('2d');
    g.fillStyle=bgcss; g.fillRect(0,0,W,pageH);
    g.drawImage(cv, 0,a,W,(z-a), 0,HEAD+TOPGAP,W,(z-a));
    drawPdfBands(g, W, pageH, HEAD, FOOT, S, i+1, cuts.length);
    pages.push(fmt==='jpeg' ? c2.toDataURL('image/jpeg',0.92) : c2.toDataURL('image/png'));
  });
  return pages;
}
async function printShot(innerHTML, title, sub){
  const pa=$('#print-area'); if(!pa) return;
  showToast('…جارٍ تحضير الصفحات', 2400);
  let pages=null;
  try{ pages=await shotToPages(innerHTML,title,sub); }catch(e){ pages=null; }
  if(pages && pages.length){
    pa.innerHTML=pages.map((u,i)=>
      '<img class="print-pg'+(i===pages.length-1?' last':'')+'" '+'src'+'="'+u+'" alt="">').join('');
    await Promise.all([...pa.querySelectorAll('img')].map(im=>
      im.complete ? Promise.resolve() : new Promise(r=>{ im.onload=im.onerror=r; })));
  } else {
    // احتياط: طباعة العناصر نفسها مع فرض الألوان
    pa.innerHTML=''; pa.appendChild(buildShotNode(innerHTML,title,sub));
  }
  document.body.classList.add('printing');
  setTimeout(()=>{
    try{ window.print(); }catch(e){}
    setTimeout(()=>{ document.body.classList.remove('printing'); pa.innerHTML=''; }, 1200);
  }, 150);
}
/* HTML بطاقةٍ معروضة (بابُ فقهٍ مثلًا) بعد نزع الأزرار */
function cardShotHTML(sel){
  const src=document.querySelector(sel); if(!src) return '';
  const c=src.cloneNode(true);
  c.querySelectorAll('.fq-share, .share-btn, .wa-pdf-row, .info-btn, .dhikr-play, .tick, .wa-num em').forEach(x=> x.remove());
  c.querySelectorAll('.wa-i').forEach(x=> x.classList.remove('today','done','wa-flash'));
  c.classList.remove('az-fadl');
  return c.outerHTML;
}
function dhikrShotHTML(d){
  const text = d.quran ? qAz(d) : d.text;
  return '<div class="card ss-dh'+(d.quran?' quran':'')+(String(text||'').length>420?' long':'')+'">'+
      '<span class="azsx-orn"></span><div class="txt">'+dhikrHtml(text)+'</div><span class="azsx-orn"></span>'+
      '<div class="meta"><span class="badge">'+(d.steps?azStepsLbl(d):d.count>1?('تكرار '+AR(d.count)):'مرّة\u200c')+'</span></div>'+
      (d.fadl  ?'<div class="ss-note"><b>الفضل</b> '+escapeHtml(d.fadl)+'</div>':'')+
      (d.source?'<div class="ss-note"><b>المصدر</b> '+escapeHtml(d.source)+'</div>':'')+
    '</div>';
}
/* ملفُّ PDF حقيقيّ (يُحفظ ويُرسَل). window.print لا يعمل داخل تطبيق الأندرويد فكان الضغطُ على «PDF» لا يُظهر شيئًا.
   كلُّ صفحةٍ صورةُ JPEG بنسبة A4 (من shotToPages) تُغلَّف في ملفّ PDF بلا أيّ مكتبةٍ خارجيّة. */
function buildPdfBlob(jpegUrls){
  const enc=new TextEncoder(), chunks=[], offs=[]; let len=0;
  const put=u8=>{ chunks.push(u8); len+=u8.length; };
  const str=t=>put(enc.encode(t));
  const n=jpegUrls.length, PW=595.28, PH=841.89;
  str('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const obj=(id,body)=>{ offs[id]=len; str(id+' 0 obj\n'+body+'\nendobj\n'); };
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Count '+n+' /Kids ['+jpegUrls.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
  jpegUrls.forEach((u,i)=>{
    const bin=atob(u.split(',')[1]), img=new Uint8Array(bin.length);
    for(let k=0;k<bin.length;k++) img[k]=bin.charCodeAt(k);
    // أبعاد JPEG من ترويسة SOF
    let w=0,h=0; for(let k=2;k<img.length-9;){ if(img[k]!==0xFF){k++;continue;} const m=img[k+1]; if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC){ h=(img[k+5]<<8)|img[k+6]; w=(img[k+7]<<8)|img[k+8]; break; } k+=2+((img[k+2]<<8)|img[k+3]); }
    const pid=3+i*3, cid=pid+1, iid=pid+2, content='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q';
    obj(pid,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 '+iid+' 0 R >> >> /Contents '+cid+' 0 R >>');
    obj(cid,'<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream');
    offs[iid]=len; str(iid+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>\nstream\n');
    put(img); str('\nendstream\nendobj\n');
  });
  const total=3+n*3, xref=len;
  let x='xref\n0 '+total+'\n0000000000 65535 f \n';
  for(let id=1;id<total;id++) x+=String(offs[id]).padStart(10,'0')+' 00000 n \n';
  str(x+'trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
}
async function sharePdfShot(innerHTML, title, sub, fname){
  showToast('…جارٍ تجهيز ملفّ PDF', 2600);
  let file=null;
  try{
    const pages=await shotToPages(innerHTML,title,sub,'jpeg');
    if(pages && pages.length) file=new File([buildPdfBlob(pages)],(fname||'salaty')+'.pdf',{type:'application/pdf'});
  }catch(e){ file=null; }
  if(!file){ showToast('تعذّر إنشاء PDF — جرّب «صورة»', 4000); return; }
  if(isNative()){ nativeShareBlob(file, file.name); return; }
  if(navigator.canShare && navigator.share){
    let ok=false; try{ ok=navigator.canShare({files:[file]}); }catch(e){ ok=false; }
    if(ok){ navigator.share({ files:[file] }).catch(err=>{ if(err && err.name==='AbortError') return; if(saveFile(file)) showToast('حُفظ ملفّ PDF في هاتفك', 3800); }); return; }
  }
  if(saveFile(file)) showToast('حُفظ ملفّ PDF في هاتفك', 3800);
}
/* ===== «أرسِل لصديق»: رابطٌ يفتح التطبيقَ على الذكر أو الآية أو باب الفقه نفسِه (أمرُ فريد، 6 ديسمبر 2026) =====
   الرابط https://salatee.org/?go=… يُفتح في التطبيق عبر App Links (المسار «/» نفسُه المعتمَد لروابط التحدّي)، وفي الموقع إن لم يكن مثبَّتًا. */
const SHARE_BASE='https://salatee.org/';
const SHARE_NUDGE='«مَن دلَّ على خيرٍ فله مثلُ أجرِ فاعلِه» (رواه مسلم)\nاقرأه ثم أرسِله لغيرك ليعمّ الخير.';
function shareUrl(o){ return SHARE_BASE+'?'+Object.keys(o).map(k=>k+'='+encodeURIComponent(o[k])).join('&'); }
function clipTxt(t, n){ t=String(t||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim(); return t.length>n ? t.slice(0,n).replace(/\s+\S*$/,'')+'…' : t; }
async function shareLinkNow(link){
  /* رابطُ Google Play لمن ليس عنده التطبيق (طلبُ فريد، 17 ديسمبر 2026) */
  const text=(link.text ? link.text+'\n\n' : '')+'افتحه في تطبيق «صلاتي»:\n'+link.url+'\n\nليس عندك التطبيق؟ حمِّله من Google Play:\n'+PLAY_URL+'\n\n'+SHARE_NUDGE;
  try{
    if(isNative()){ const SH=(window.Capacitor&&Capacitor.Plugins||{}).Share; if(SH){ await SH.share({ title:'صلاتي', text, dialogTitle:'أرسِل لصديق' }); return; } }
    if(navigator.share){ await navigator.share({ title:'صلاتي', text }); return; }
  }catch(e){ if(e && (e.name==='AbortError' || /cancel/i.test(String(e.message||'')))) return; }
  try{ await navigator.clipboard.writeText(text); showToast('نُسخ النصُّ والرابط — الصقه في واتساب أو أيّ تطبيق', 4200); return; }catch(e){}
  const u='https://wa.me/?text='+encodeURIComponent(text);
  try{ const w=window.open(u,'_blank','noopener'); if(!w) location.href=u; }catch(e){ location.href=u; }
}
/* فتحُ ما في الرابط: go=dhikr|aya|fiqh */
async function openDeepLink(q){
  try{
    const go=q.get('go'); if(!go) return false;
    const tab=sid=>{ const t=document.querySelector('.tab[data-s="'+sid+'"]'); if(t && !t.classList.contains('on')) t.click(); };
    if(go==='dhikr'){
      const c=q.get('c'), i=q.get('i'); if(!CATS.some(x=>x.id===c)) return false;
      tab('s-azkar'); currentTab=c; azPicked();
      try{ $$('#time-seg button').forEach(b=>b.classList.toggle('on', b.dataset.t===c)); }catch(e){}
      renderAzkar();
      const idx=azkarList(c).findIndex(d=>String(d.id)===String(i));
      setTimeout(()=>azsOpen(idx<0?0:idx), 450);
      return true;
    }
    if(go==='tasbih'){
      const d=q.get('d'); tab('s-tasbih'); applyTasbihMode('tasbih');
      if(TSB_LIST.some(x=>x.id===d)) tsbSelect(d);
      return true;
    }
    if(go==='aya'){
      let ai=parseInt(q.get('ai'),10); const r=q.get('r')==='warsh'?'warsh':'hafs'; if(!(ai>=0)) return false;
      const to=settings.riwaya==='warsh'?'warsh':'hafs';
      if(to!==r){ if(!window.RIW_W2H) await loadScript('riwmap.js').catch(()=>{}); const c2=riwConvert(ai, r, to); if(c2!=null) ai=c2; }
      window.__qTarget=ai;   // يُرسَم حزبُ الآية فورًا إن لم يكن المصحفُ على الجهاز
      tab('s-wird'); window.__qTarget=null;
      await waitFor(mushafReady, 15000);
      jumpToAyaFromSearch(ai);
      return true;
    }
    if(go==='fiqh'){
      const c=q.get('c'), b=parseInt(q.get('b'),10);
      tab('s-tasbih'); applyTasbihMode('fiqh');
      await waitFor(()=>!!window.FIQH, 12000);
      if(window.FIQH && FIQH[b] && FIQH[b].cat===c){ __fqCat=c; __fqCur=b; renderFiqh(); window.scrollTo(0,0); }
      return true;
    }
  }catch(e){}
  return false;
}
function openShareSheet(getHTML, title, sub, fname, link){
  let html='';
  try{ html=getHTML()||''; }catch(e){ html=''; }
  if(!html){ showToast('لا يوجد ما يُشارَك', 2500); return; }
  prepareShot(html, title, sub, fname);          // تُحضَّر أثناء اختيار المستخدم
  openLabelOverlay(
    (link ? [ {id:'link', label:'رابط — أرسِله لصديق يقرؤه في «صلاتي»', ic:LO_IC.link} ] : []).concat(
    [ {id:'img', label:'صورة — أرسِلها في واتساب', ic:LO_IC.img},
      {id:'pdf', label:'PDF — ملفّ للحفظ أو الإرسال', ic:LO_IC.pdf} ]),
    link ? 'link' : 'img',
    id=>{ closeSuraOverlay();
          if(id==='link') shareLinkNow(link);
          else if(id==='img') shareShotNow();
          else sharePdfShot(html, title, sub, fname); },
    'شارِك أو احفظ');
}

/* ==================== الدعاة ====================
   التسجيلاتُ في duat.js (مولَّدٌ بـtools/build-duat.py، يُحمَّل عند فتح القسم): منتقاةٌ باليد من أرشيف الإنترنت، عاليةُ الجودة
   وحدَها، وكلُّ ملفٍّ قيس صوتُه فعلًا لا رقمُه المكتوبُ فقط (أمرُ فريد، 24 ديسمبر 2026). فلا بحثَ آليًّا بعد اليوم:
   كان يأتي بتسجيلاتٍ رديئةٍ أو ليست للداعية. */
const DUAT = [
  { id:'kamali',   name:'سعيد الكملي' },
  { id:'awadi',    name:'نبيل العوضي' },
  /* الثلاثةُ من مشاركةٍ واحدةٍ موثّقةِ النسبة، بجودة 320؛ ولا يُضاف له غيرُها آليًّا: في الأرشيف «محمد سعود الرشيدي» وهو غيرُه. */
  { id:'rushaidi', name:'سعود الرشيدي',
    files:[ { name:'مقطع 1',      drive:'1sXzdsR23d3my3pct0f4Lpie9-Ttbko1l' },
            { name:'مقطع 2',      drive:'1EZVETLPrJPsqrP9EFfc9_7DhlD8vdL5W' },
            { name:'صفوة الصفوة', drive:'1RZpJyS14hxbnJdLolPTNO6Uwph8plzkf' } ] },
  { id:'shaarawi', name:'محمد متولّي الشعراوي' },
  { id:'kishk',    name:'عبد الحميد كشك' },
  { id:'hassan',   name:'محمد حسّان' },
  { id:'yaqub',    name:'محمد حسين يعقوب' },
  { id:'huwayni',  name:'أبو إسحاق الحويني' },
  { id:'abdelkafi',name:'عمر عبد الكافي' },
  { id:'nabulsi',  name:'محمد راتب النابلسي' },
  { id:'arifi',    name:'محمد العريفي' },
  { id:'qarni',    name:'عائض القرني' },
  { id:'rashed',   name:'خالد الراشد' },
  { id:'suwaidan', name:'طارق السويدان' },
  { id:'munajjid', name:'محمد صالح المنجّد' },
  { id:'uthaymin', name:'ابن عثيمين' },
  { id:'baz',      name:'ابن باز' },
  { id:'albani',   name:'الألباني' },
  { id:'benhamza', name:'مصطفى بنحمزة' }
];
/* Google Drive صار يرفض (403) تشغيلَ ملفّاته من أيّ موقعٍ أو تطبيقٍ آخر، فكانت مقاطعُ الرشيدي «تعذّر» كلُّها (لقطةُ فريد، 24 ديسمبر 2026):
   تُفتح في Drive نفسِه حيث تعمل، إلى أن يوجد لها مصدرٌ يُشغَّل هنا. */
function driveOpen(id){
  try{ const a=$('#reciter-audio'); if(a && !a.paused){ setWantPlay(false); a.pause(); } }catch(e){}
  window.open('https://drive.google.com/file/d/'+encodeURIComponent(id)+'/view', '_blank', 'noopener'); vibrate(6);
}
let __duatCur=null, __duatItems=[], __duatLoading=false;
const __duatCache={};

/* اسم الملفّ قد يحتوي مجلّدات، فيُرمَّز كلّ مقطعٍ وحده وإلّا صار / إلى %2F وفشل الرابط */
function archiveUrl(id, name){
  return 'https://archive.org/download/'+encodeURIComponent(id)+'/'
       + String(name).split('/').map(encodeURIComponent).join('/');
}
/* ==================== مقاطعُ يُضيفها صاحبُ الجهاز بنفسه ====================
   نسبةُ المقطع إلى قائله لا يعرفها البحثُ الآليّ معرفةً يقينيّة، ويعرفها من
   بيده الرابط. فمن كان عنده مقطعٌ لداعيةٍ أثبته هنا بنفسه، فيُثبَّت في أوّل
   قائمته ولا يزول. تُحفظ في الجهاز وحدَه ولا تُرسَل إلى أحد. */
function userClips(id){ const all=store.get('az_clips',{}); return Array.isArray(all[id])? all[id] : []; }
function saveUserClips(id, list){
  const all=store.get('az_clips',{});
  all[id]=list.slice(0,60); store.set('az_clips', all);
  delete __duatCache[id];                       // القائمةُ محفوظةٌ فتُبنى من جديد
}
/* يقبل رابطَ درايف بأشكاله، أو رابطًا مباشرًا لملفّ، أو معرّفَ درايف وحدَه */
function parseClipLink(t){
  const s=String(t||'').trim(); if(!s) return null;
  const m = s.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{20,})/)
         || s.match(/[?&]id=([A-Za-z0-9_-]{20,})/)
         || s.match(/drive\.google\.com\/open\?id=([A-Za-z0-9_-]{20,})/);
  if(m) return { drive:m[1] };
  if(/^https?:\/\//i.test(s)) return { url:s };
  if(/^[A-Za-z0-9_-]{20,}$/.test(s)) return { drive:s };
  return null;
}
function addUserClip(id, link, name){
  const c=parseClipLink(link);
  if(!c){ showToast('لم أفهم الرابط — الصقْ رابطَ درايف أو رابطًا مباشرًا لملفّ صوتٍ أو فيديو', 4200); return false; }
  const list=userClips(id);
  const key=(c.drive||c.url);
  if(list.some(x=>(x.drive||x.url)===key)){ showToast('هذا المقطع مُضافٌ من قبل', 2600); return false; }
  c.k=String(Date.now());
  c.name=String(name||'').trim() || ('مقطع '+AR(list.length+1));
  list.push(c); saveUserClips(id, list);
  return true;
}
function removeUserClip(id, k){
  saveUserClips(id, userClips(id).filter(x=>x.k!==k));
}
/* للبحث في أسماء التسجيلات: بلا تشكيلٍ ولا فرقٍ بين الهمزات */
function normAr(t){
  return String(t||'')
    .replace(/[ً-ْٰـٓ-ٟ]/g,'')
    .replace(/[أإآٱ]/g,'ا')
    .replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[^ء-يa-zA-Z0-9]+/g,' ')
    .toLowerCase().trim();
}
/* قائمةُ الداعية: {name, url|drive, min, g: المجموعة} — ما أضافه صاحبُ الجهاز أوّلًا ثم المكتبة */
async function fetchDuat(d){
  if(__duatCache[d.id]) return __duatCache[d.id];
  let out=userClips(d.id).map(c=>({ name:c.name, drive:c.drive, url:c.url, min:0, own:true, k:c.k, g:'مقاطعُك',
      vid:/\.(mp4|m4v|webm)(\?|$)/i.test(c.url||'') }))
    .concat((d.files||[]).map(f=>({ name:f.name, drive:f.drive, min:0, g:'مقاطعُ مختارة' })));
  if(!d.files){
    if(!window.DUAT_LIB) await loadScript('duat.js');
    for(const g of (DUAT_LIB[d.id]||[])) for(const s of g.s) for(const f of s.f)
      { const og=f[3] ? archiveUrl(s.i, f[2].replace(/\.[^.]+$/,'.ogg')) : null; out.push({ name:f[0], min:f[1], url:archiveUrl(s.i, f[2]), og, ogFirst:f[3]===1, g:g.t }); }
  }
  return __duatCache[d.id]=out;
}
const DUAT_SHOW=6;                       // من كلّ مجموعةٍ أوّلَ الأمر، ثم «كلّ التسجيلات»
let __duatOpen=new Set(), __duatQ='';
function duatRow(s,i){
  return '<button class="story-item'+(s.bad?' bad':'')+'" data-d="'+i+'">'+
      '<span class="st-ic">'+ICON_PLAY+'</span>'+
      '<span class="st-nm">'+escapeHtml(s.name)+'</span>'+
      (s.vid?'<span class="st-open" data-open="'+i+'">فيديو</span>':'')+
      '<span class="st-du">'+escapeHtml(s.drive?'يُفتح في Drive':s.bad?'تعذّر':(s.min?fmtDur(s.min*60):''))+'</span>'+
      (s.own?'<span class="st-del" role="button" data-del="'+i+'" aria-label="احذف هذا المقطع">'+
        '<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg></span>':'')+
    '</button>';
}
function duatRows(){
  const box=$('#duat-rows'); if(!box) return;
  const q=normAr(__duatQ), groups=[], by={};
  __duatItems.forEach((s,i)=>{
    if(q && !normAr(s.name+' '+s.g).includes(q)) return;
    if(!by[s.g]) groups.push(by[s.g]={ t:s.g, r:[] });
    by[s.g].r.push([s,i]);
  });
  const one=groups.length===1;
  box.innerHTML = groups.length ? groups.map((g,gi)=>{
    const n=g.r.length, all=q ? n<=60 : (__duatOpen.has(g.t) || n<=DUAT_SHOW+2), cap=all?n:(q?60:(one?20:DUAT_SHOW));
    return '<div class="dg-h"><b>'+escapeHtml(g.t)+'</b><span>'+AR(n)+'</span></div>'+
      g.r.slice(0,cap).map(x=>duatRow(x[0],x[1])).join('')+
      (cap<n ? '<button class="dg-more" type="button" data-g="'+gi+'"><span>كلّ التسجيلات</span><bdi>'+AR(n)+'</bdi><span class="chv" aria-hidden="true"></span></button>' : '');
  }).join('') : '<div class="search-hint">لا تسجيلَ بهذا الاسم.</div>';
  box.querySelectorAll('.dg-more').forEach(b=> b.addEventListener('click', ()=>{ vibrate(6); if(q) __duatQ=''; __duatOpen.add(groups[+b.dataset.g].t); if(q){ const i=$('#duat-q'); if(i) i.value=''; } duatRows(); }));
  markDuat();
}
function renderDuat(){
  const box=$('#duat-list'); if(!box) return;
  try{ lsHeroDuat(); }catch(e){}
  if(!__duatCur){ box.innerHTML='<div class="search-hint">اختر داعيةً من القائمة أعلاه.</div>'; return; }
  if(__duatLoading){ box.innerHTML='<div class="search-hint">…جارٍ التحميل</div>'; return; }
  box.innerHTML=(__duatItems.length>20 ? '<label class="duat-q"><svg class="gh-ic" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" id="duat-q" placeholder="ابحث في التسجيلات" autocomplete="off" enterkeyhint="search"></label>' : '')+
    (__duatItems.length ? '<div id="duat-rows"></div>' : '<div class="search-hint">تعذّر تحميل القائمة — تحقّق من الاتصال.</div>'+RETRY_BTN)+
    '<button class="duat-add" id="duat-add" type="button">'+
      '<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 5v14"/><path d="M5 12h14"/></svg>أضِف مقطعًا برابطه</button>';
  const qi=$('#duat-q'); if(qi){ qi.value=__duatQ; let t=0; qi.addEventListener('input', ()=>{ clearTimeout(t); t=setTimeout(()=>{ __duatQ=qi.value; duatRows(); }, 160); }); }
  duatRows();
  const rt=box.querySelector('.ls-retry'); if(rt) rt.addEventListener('click', ()=>{ vibrate(6); loadDuatList(__duatCur); });
  const rows=$('#duat-rows');
  if(rows) rows.addEventListener('click', e=>{
    const b=e.target.closest('.story-item'); if(!b) return;
    const o=e.target.closest('.st-open'), del=e.target.closest('.st-del');
    if(del){ const it=__duatItems[+del.dataset.del];
      if(it && it.k && __duatCur){ removeUserClip(__duatCur.id, it.k); vibrate(20); showToast('حُذف المقطع', 1800); loadDuatList(__duatCur); }
      return; }
    if(o){ openVideo(__duatItems[+o.dataset.open]); return; }
    playDuat(+b.dataset.d);
  });
  wireDuatAdd();
}
function wireDuatAdd(){
  const ab=$('#duat-add');
  if(ab) ab.addEventListener('click', ()=>{ vibrate(6); openClipSheet(); });
}
function openClipSheet(){
  const ov=$('#clip-overlay'); if(!ov || !__duatCur) return;
  $('#clip-title').textContent='أضِف مقطعًا — '+__duatCur.name;
  $('#clip-link').value=''; $('#clip-name').value='';
  ov.classList.add('show');
  setTimeout(()=>{ const el=$('#clip-link'); if(el) el.focus(); }, 60);
}
function closeClipSheet(){ const ov=$('#clip-overlay'); if(ov) ov.classList.remove('show'); }
$('#clip-close') && $('#clip-close').addEventListener('click', closeClipSheet);
$('#clip-overlay') && $('#clip-overlay').addEventListener('click', e=>{ if(e.target.id==='clip-overlay') closeClipSheet(); });
$('#clip-save') && $('#clip-save').addEventListener('click', async ()=>{
  if(!__duatCur) return;
  if(!addUserClip(__duatCur.id, $('#clip-link').value, $('#clip-name').value)) return;
  closeClipSheet(); vibrate([10,30,10]);
  showToast('أُضيف المقطع', 2000);
  await loadDuatList(__duatCur);
});
function markDuat(){ lsMark('#duat-list','d',__duatItems,null); }
/* ---- مشغّلُ الفيديو داخل التطبيق ----
   كانت ضغطةُ «فيديو» تفتح صفحةً في المتصفّح فيخرج المستمعُ من التطبيق.
   صارت تُشغّله في مكانه، ويبقى فتحُه في المتصفّح خيارًا إن تعذّر. */
function openVideo(it){
  if(!it) return;
  const ov=$('#vid-overlay'), v=$('#duat-video'); if(!ov||!v) return;
  try{ const a=$('#reciter-audio'); if(a){ setWantPlay(false); a.pause(); } }catch(e){}
  const urls=[it.url].filter(Boolean);
  $('#vid-title').textContent=it.name||'فيديو';
  const ob=$('#vid-open');
  if(ob) ob.onclick=()=>{ if(urls[0]) window.open(urls[0],'_blank','noopener'); };
  let k=0;
  const tryUrl=()=>{
    if(k>=urls.length){ showToast('تعذّر تشغيل الفيديو — جرّب فتحَه في المتصفّح', 3600); return; }
    v.src=urls[k++];
    v.play().catch(()=>{});          // بعضُ الأجهزة تمنع التشغيل التلقائيّ فيبقى الزرّ
  };
  v.onerror=tryUrl;
  ov.classList.add('show');
  tryUrl();
  vibrate(6);
}
function closeVideo(){
  const ov=$('#vid-overlay'), v=$('#duat-video'); if(!ov) return;
  ov.classList.remove('show');
  if(v){ try{ v.pause(); }catch(e){} v.onerror=null; v.removeAttribute('src'); v.load(); }
}
$('#vid-close') && $('#vid-close').addEventListener('click', closeVideo);
$('#vid-overlay') && $('#vid-overlay').addEventListener('click', e=>{ if(e.target.id==='vid-overlay') closeVideo(); });
function playDuat(i){
  const c=__duatItems[i]; if(!c) return;
  if(c.drive){ driveOpen(c.drive); return; }
  lsPlay(c, lsSrcs(c), { who:(__duatCur?__duatCur.name:''), album:'الدعاة',
    fail:'تعذّر تشغيل هذا التسجيل — جرّب غيره', redraw:()=>duatRows() });
}
['play','pause','ended'].forEach(ev=> $('#reciter-audio') && $('#reciter-audio').addEventListener(ev, ()=>{ try{ markDuat(); }catch(e){} }));

function openDuatPicker(){
  openLabelOverlay(Object.assign(DUAT.map(d=>({id:d.id,label:d.name})),{__ic:LO_IC.mic}), __duatCur?__duatCur.id:null,
    id=>{ closeSuraOverlay(); pickDuat(id); }, 'اختر الداعية');
}
async function loadDuatList(d){
  __duatLoading=true; renderDuat();
  let list=[]; try{ list=await fetchDuat(d); }catch(e){}
  if(__duatCur!==d) return;
  __duatItems=list; __duatLoading=false; renderDuat();
}
async function pickDuat(id){
  const d=DUAT.find(x=>x.id===id); if(!d) return;
  __duatCur=d; __duatOpen=new Set(); __duatQ='';
  const nm=$('#duat-name'); if(nm) nm.textContent=d.name;
  const nt=$('#duat-note'); if(nt) nt.textContent='خُطب ودروس '+d.name+' · تُشغَّل من الإنترنت مباشرةً';
  try{ store.set('az_duat', id); }catch(e){}
  await loadDuatList(d);
}
function openDuat(){
  const btn=$('#duat-pick');
  if(btn && !btn.__wired){ btn.__wired=true; btn.addEventListener('click', ()=>{ vibrate(6); openDuatPicker(); }); }
  if(!__duatCur){
    const saved=store.get('az_duat', null);
    if(saved && DUAT.find(d=>d.id===saved)) return pickDuat(saved);
    return renderDuat();
  }
  if(!__duatItems.length && !__duatLoading) return loadDuatList(__duatCur);      // تعذّرت في المرّة السابقة: تُطلب من جديد
  renderDuat();
}

/* أقسامُ الاستماع — القرآنُ أوّلُها وهو المفتوحُ افتراضًا */
const IC_BOOK='<svg class="gh-ic" viewBox="0 0 24 24"><path d="M2 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/></svg>';
const LISTEN_CATS=[
  { id:'quran',   name:'القرآن الكريم',     sub:'اختر القارئ ثمّ السورة للاستماع إليها', ic:IC_BOOK },
  { id:'duat',    name:'الدعاة',            sub:'اختر الداعية ثمّ التسجيل',
    ic:'<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>' },
  { id:'stories', name:'قصص الأنبياء',       sub:'سلاسلُ قصص الأنبياء عليهم السلام',
    ic:'<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 3v18"/><path d="M5 7h4"/><path d="M15 7h4"/><circle cx="12" cy="12" r="9"/></svg>' },
  { id:'seera',   name:'السيرة النبوية',     sub:'سيرةُ النبيّ ﷺ في سلاسلَ كاملة',
    ic:'<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 21s-7-4.5-7-11a7 7 0 0 1 14 0c0 6.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>' },
  { id:'hadith',  name:'الأحاديث الصحيحة',   sub:'من الصحيحين — والمصدرُ مذكورٌ مع كلّ كتاب', ic:IC_BOOK },
  { id:'hifz',    name:'التحفيظ',            sub:'كرِّر آيةً أو مقطعًا من أيّ سورةٍ لتحفظه (حفص أو ورش)',
    ic:'<svg class="gh-ic" viewBox="0 0 24 24"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>' }
];
let __listenCat='quran';
function applyListenMode(mode){
  const cat=LISTEN_CATS.find(c=>c.id===mode) || LISTEN_CATS[0];
  __listenCat=cat.id;
  const series = !!SERIES[cat.id];
  const duat   = cat.id==='duat';
  const quran  = cat.id==='quran';
  $('#reciter-box').style.display  = quran ? '' : 'none';
  $('#listen-list').style.display  = quran ? '' : 'none';
  $('#stories-box').style.display  = series ? '' : 'none';
  $('#duat-box').style.display     = duat ? '' : 'none';
  const hifz = cat.id==='hifz';
  $('#hifz-box').style.display     = hifz ? '' : 'none';
  $('#listen-sub').textContent = cat.sub;
  $('#listen-cat-name').textContent = cat.name;
  $('#listen-cat-ic').innerHTML = cat.ic;
  if(series){
    __seriesKind=cat.id;
    const nm=$('#stories-name'); if(nm && !(__qisasCur && seriesOf().list.includes(__qisasCur))) nm.textContent=seriesOf().pick;
    openStories();
  }
  if(duat) openDuat();
  if(hifz) openHifzListen();
}
$('#listen-cat') && $('#listen-cat').addEventListener('click', ()=>{
  vibrate(6);
  openLabelOverlay(LISTEN_CATS.map(c=>({id:c.id, label:c.name, ic:c.ic})), __listenCat,
    id=>{ closeSuraOverlay(); if(id!==__listenCat) navPush(navHere()); applyListenMode(id); }, 'اختر القسم');
});
applyListenMode('quran');

/* ==================== اختبار الثقافة الإسلامية ==================== */
/* الاختبار: 20 سؤالًا في الجولة فتكون النتيجةُ «من 20». ولكلّ جولةٍ رقمُ بذرةٍ يُرتّب الأسئلةَ والخيارات
   ترتيبًا ثابتًا، فإذا أرسلتَ نتيجتَك لصديقٍ فتح الرابطَ لعب الأسئلةَ نفسَها بالترتيب نفسِه (تحدٍّ عادل). */
/* شعارُ Google Play (المثلّثُ الملوَّن) يُرسَم مع كلّ كتابةٍ لـ«Google Play» بجانب الـQR (أمرٌ من فريد، 16 أكتوبر 2026) */
function playLogoSvg(h){ return '<svg class="playlogo" viewBox="0 0 24 24" width="'+h+'" height="'+h+'" aria-hidden="true"><path fill="#00C3FF" d="M4 2v20l8.5-10z"/><path fill="#00F076" d="M4 2l13 7.65L12.5 12z"/><path fill="#FF3A44" d="M4 22l13-7.65L12.5 12z"/><path fill="#FFD400" d="M12.5 12L17 9.65 21 12l-4 2.35z"/></svg>'; }
function playLogoDraw(g,x,y,s){
  const k=s/24, P=(pts,col)=>{ g.beginPath(); pts.forEach((q,i)=>i?g.lineTo(x+q[0]*k,y+q[1]*k):g.moveTo(x+q[0]*k,y+q[1]*k)); g.closePath(); g.fillStyle=col; g.fill(); };
  P([[4,2],[4,22],[12.5,12]],'#00C3FF'); P([[4,2],[17,9.65],[12.5,12]],'#00F076');
  P([[4,22],[17,14.35],[12.5,12]],'#FF3A44'); P([[12.5,12],[17,9.65],[21,12],[17,14.35]],'#FFD400');
}
/* QR لصفحة التطبيق في متجر Google Play — يحلّ محلَّ كتابة عنوان الموقع داخل التطبيق (أمرٌ من فريد، 15 أكتوبر 2026).
   المصفوفةُ ثابتةٌ مولَّدةٌ مرّةً واحدة (النسخة 4، تصحيحُ الخطأ M)، فلا مكتبةَ ولا شبكة. */
const PLAY_URL='https://play.google.com/store/apps/details?id=app.salaty.twa';
const QR_ROWS=["111111101001010001111101001111111", "100000101001010011100011001000001", "101110100100100000000011101011101", "101110101100001101000001101011101", "101110100100011000010010101011101", "100000100111101001111100101000001", "111111101010101010101010101111111", "000000001000100001101011000000000", "101101110011001011110101001001011", "010111011110100010111001101101111", "101010110010101001001011101111011", "001011000010111110101000000101010", "101011101111000101010011110111000", "010011011000110110110100100101010", "000010100001001000111100101011100", "011100000101001010010111011000100", "001001111101010010001110111011100", "101011011010101100000011101011001", "011110101100110110001100001110110", "011010001110011111000011011010001", "101111110100010101111100100101110", "101100011100000011011011101001001", "000001100110101000101111101100111", "011110000111010000101001010111010", "100100110111000101010010111110011", "000000001001110110110001100011010", "111111101011001010010011101010000", "100000101110010110001101100011110", "101110100111100010011111111110101", "101110101011100100000000000101001", "101110101101111101100011001100100", "100000100000000111101010110110001", "111111101001100101110101010010100"];
function qrSvg(px){
  const n=QR_ROWS.length; let d='';
  QR_ROWS.forEach((r,y)=>{ let x=0; while(x<n){ if(r[x]==='1'){ let e=x; while(e<n && r[e]==='1') e++; d+='M'+x+' '+y+'h'+(e-x)+'v1h-'+(e-x)+'z'; x=e; } else x++; } });
  return '<svg class="qr" width="'+px+'" height="'+px+'" viewBox="-2 -2 '+(n+4)+' '+(n+4)+'" shape-rendering="crispEdges" role="img" aria-label="QR"><rect x="-2" y="-2" width="'+(n+4)+'" height="'+(n+4)+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>';
}
/* يرسم الـQR على لوحة canvas داخل مربّعٍ أبيضَ بهامشٍ هادئ */
function qrDraw(g, x, y, size){
  const n=QR_ROWS.length, cell=size/(n+4);
  g.save(); g.fillStyle='#fff'; g.fillRect(x,y,size,size); g.fillStyle='#000';
  for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(QR_ROWS[r][c]==='1') g.fillRect(Math.round(x+(c+2)*cell), Math.round(y+(r+2)*cell), Math.ceil(cell), Math.ceil(cell));
  g.restore();
}
const QZ_LEN=20, QZ_URL='https://salatee.org/';
let __qzLoading=null, __qzCat='all', __qzSet=[], __qzI=0, __qzScore=0, __qzAnswered=false, __qzSeed=0, __qzChal=null;
function loadQuiz(){
  if(window.QUIZ && window.__qz2) return Promise.resolve(true);
  if(__qzLoading) return __qzLoading;
  /* quiz.js (الأسئلةُ الأولى والمجالات) ثم quiz2.js وquiz3.js (الإضافات)؛ فإن تعذّر أحدُهما بقي ما قبله يعمل */
  __qzLoading=loadScriptOnce('quiz.js').then(ok=>{
    if(!ok||!window.QUIZ){ __qzLoading=null; return false; }
    return loadScriptOnce('quiz2.js').then(()=>loadScriptOnce('quiz3.js')).catch(()=>{}).then(()=>{ window.__qz2=true; return true; });
  });
  return __qzLoading;
}
function qzBest(){ return store.get('az_quizbest20', {}); }
/* اسمُ اللاعب (اختياريّ): يُحفظ على الجهاز ويظهر في رسالة المشاركة والتحدّي */
function qzName(){ try{ return String(store.get('az_qzname','')||'').trim().slice(0,24); }catch(e){ return ''; } }
function qzSetName(v){ try{ store.set('az_qzname', String(v||'').replace(/[<>&"]/g,'').trim().slice(0,24)); }catch(e){} }
/* مولّد أعدادٍ عشوائيّةٍ ببذرة (mulberry32) */
function qzRng(seed){ let t=seed>>>0; return ()=>{ t=(t+0x6D2B79F5)>>>0; let r=Math.imul(t^(t>>>15),1|t); r=(r+Math.imul(r^(r>>>7),61|r))^r; return ((r^(r>>>14))>>>0)/4294967296; }; }
function shuffle(a, rnd){ rnd=rnd||Math.random; for(let i=a.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function qzSub(t){ const el=$('#tasbih-sub'); if(el) el.textContent=t; }
function qzCatName(id){ return (QUIZ_CATS.find(c=>c.id===id)||{name:''}).name; }
/* أيقوناتُ مجالات الاختبار (خطوطٌ بسيطة بلون التطبيق) */
const QZ_ICONS={
  all:'<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
  quran:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
  sira:'<path d="M4 20V11.5a8 8 0 0116 0V20"/><path d="M2.5 20h19M12 3.5V2M9.5 20v-4a2.5 2.5 0 015 0v4"/>',
  anbiya:'<path d="M2.5 19.5l6.5-11 4 6.5 3-4.5 5.5 9z"/><circle cx="17.5" cy="5.5" r="2"/>',
  ghazwa:'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4.5"/>',
  asma:'<path d="M12 3l2.3 4.9 5.2.7-3.8 3.6.9 5.2L12 15l-4.6 2.4.9-5.2-3.8-3.6 5.2-.7z"/>',
  fiqh:'<path d="M12 3.5s6 6.5 6 10.5a6 6 0 01-12 0c0-4 6-10.5 6-10.5z"/><path d="M9.5 14.5a2.5 2.5 0 002.5 2.5"/>',
  sahaba:'<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0111 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.6 14.2A4.5 4.5 0 0121 18.5"/>',
  amma:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/>',
  hadith:'<path d="M4 5h16v11H9.5L4 20z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>',
  aqeeda:'<path d="M18.5 15.5A7.5 7.5 0 118.5 4a6 6 0 0010 11.5z"/>',
  tajweed:'<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',
  akhlaq:'<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0112 7.3 4.2 4.2 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/>',
  tarikh:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>'
};
function qzIc(id){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(QZ_ICONS[id]||QZ_ICONS.all)+'</svg>'; }
/* نصُّ السؤال: يُهرَّب، وما بين ﴿ ﴾ يُعرض بخطّ المصحف كما هو (بلا تلوين) */
/* آيةٌ مقتطعةٌ من المصحف (رسمُه العثمانيّ: ۡ ٱ) تُعرَض بخطّ المجمع؛ والمكتوبةُ إملائيًّا في الشروح لا يرسم ترميزَها فتبقى بـAmiriQuran */
function qMs(t){ return /[\u06E1\u0671]/.test(t||'') ? ' ms' : ''; }
function qzFmt(t){ return escapeHtml(String(t||'')).replace(/﴿[^﴾]*﴾/g, m=>'<span class="qz-aya'+qMs(m)+'">'+m+'</span>'); }
/* إحصاءٌ على الجهاز وحدَه: عددُ الجولات والإجاباتُ الصحيحة */
function qzStats(){ const s=store.get('az_qzstats', null); return (s && typeof s==='object') ? s : {r:0, ok:0, n:0}; }
const QZ_LETTERS=['أ','ب','ج','د','هـ','و'];
async function qzHome(){
  const body=$('#quiz-body'); qzSub('اختر المجال ثمّ ابدأ الاختبار');
  body.innerHTML='<div class="qz-intro">…جارٍ التحميل</div>';
  const ok=await loadQuiz();
  if(!ok){ body.innerHTML='<div class="qz-intro">تعذّر تحميل الأسئلة.</div>'; return; }
  const ch=__qzChal;
  if(ch){
    qzSub('تحدٍّ من صديق');
    body.innerHTML=
      '<div class="qz-chal"><span class="qz-chal-ic">'+qzIc(ch.cat)+'</span><div class="t">'+(ch.name?'تحدّاك «'+escapeHtml(ch.name)+'»':'تحدّاك صديقٌ')+'</div>'+
      '<div class="d">حصل على <b>'+AR(ch.from)+' من '+AR(QZ_LEN)+'</b> في مجال «'+escapeHtml(qzCatName(ch.cat))+'».<br>أجِبْ عن الأسئلة نفسها وحاول أن تتجاوزه!</div></div>'+
      '<div class="qz-name"><label for="qz-name">اسمك (اختياري)</label><input id="qz-name" type="text" maxlength="24" autocomplete="off" value="'+escapeHtml(qzName())+'"></div>'+
      '<button class="qz-start" id="qz-start">ابدأ التحدّي</button>'+
      '<button class="qz-next qz-soft" id="qz-free">اختبارٌ حرّ بدل التحدّي</button>';
    const ni0=$('#qz-name'); if(ni0) ni0.addEventListener('input', ()=>qzSetName(ni0.value));
    $('#qz-start').addEventListener('click', ()=>qzStart());
    $('#qz-free').addEventListener('click', ()=>{ __qzChal=null; qzHome(); });
    return;
  }
  const best=qzBest(), st=qzStats(), cnt={};
  QUIZ.forEach(q=>{ cnt[q.c]=(cnt[q.c]||0)+1; });
  const nCats=QUIZ_CATS.filter(c=>c.id!=='all' && cnt[c.id]).length;
  const pct=st.n ? Math.round(st.ok/st.n*100) : null;
  body.innerHTML=
    '<div class="qz-hero">'+
      '<div class="qz-hero-t">'+AR(QZ_LEN)+' سؤالًا في كلّ جولة</div>'+
      '<div class="qz-hero-d">تُختار الأسئلةُ عشوائيًّا، وبعد كلّ إجابةٍ تظهر الإجابةُ الصحيحة ومصدرُها إن وُجد.</div>'+
      '<div class="qz-kpis">'+
        '<div><b>'+AR(QUIZ.length)+'</b><span>سؤالًا</span></div>'+
        '<div><b>'+AR(nCats)+'</b><span>مجالًا</span></div>'+
        '<div><b>'+AR(st.r||0)+'</b><span>جولةً لعبتَها</span></div>'+
        '<div><b>'+(pct==null?'—':AR(pct)+'٪')+'</b><span>إجاباتُك الصحيحة</span></div>'+
      '</div>'+
    '</div>'+
    '<div class="qz-sec">اختر المجال</div>'+
    '<div class="qz-grid">'+QUIZ_CATS.filter(c=>c.id==='all'||cnt[c.id]).map(c=>{
      const n=c.id==='all' ? QUIZ.length : cnt[c.id], b=best[c.id];
      return '<button data-c="'+c.id+'"'+(c.id===__qzCat?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+
        '<span class="qz-gi">'+qzIc(c.id)+'</span>'+
        '<span class="qz-gt"><span class="qz-gn">'+escapeHtml(c.name)+'</span><span class="qz-gc">'+AR(n)+' سؤالًا</span></span>'+
        (b!=null?'<span class="qz-gb" title="أفضل نتيجة">'+AR(b)+'/'+AR(QZ_LEN)+'</span>':'')+
      '</button>';
    }).join('')+'</div>'+
    '<div class="qz-name"><label for="qz-name">اسمك (اختياري — يظهر عند مشاركة نتيجتك)</label><input id="qz-name" type="text" maxlength="24" autocomplete="off" value="'+escapeHtml(qzName())+'"></div>'+
    '<button class="qz-start" id="qz-start"><span>ابدأ الاختبار</span><small>«'+escapeHtml(qzCatName(__qzCat))+'» · '+AR(QZ_LEN)+' سؤالًا</small></button>';
  body.querySelectorAll('.qz-grid button').forEach(btn=> btn.addEventListener('click', ()=>{
    __qzCat=btn.dataset.c; vibrate(5);
    body.querySelectorAll('.qz-grid button').forEach(x=>{ const on=x===btn; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on?'true':'false'); });
    const sm=$('#qz-start small'); if(sm) sm.textContent='«'+qzCatName(__qzCat)+'» · '+AR(QZ_LEN)+' سؤالًا';
  }));
  const ni=$('#qz-name'); if(ni) ni.addEventListener('input', ()=>qzSetName(ni.value));
  $('#qz-start').addEventListener('click', ()=>qzStart());
}
/* اختيارُ الجولة: في «الكل» تتناوب المجالاتُ بالتناوب فلا يطغى مجالٌ كثيرُ الأسئلة (كالقرآن) على الجولة.
   وكلُّه بالبذرة نفسِها، فيلعب المتحدَّى الأسئلةَ ذاتَها.
   v = عددُ الأسئلة حين أُنشئ التحدّي: تُؤخذ الأسئلةُ الأولى بهذا العدد فقط، فيبقى رابطٌ قديمٌ يعطي أسئلتَه نفسَها
   بعد إضافة أسئلةٍ جديدة (الإضافاتُ تُلحَق في آخر القائمة دائمًا). */
function qzPick(cat, seed, v){
  const rnd=qzRng(seed);
  const ALL=(v>0 && v<QUIZ.length) ? QUIZ.slice(0, v) : QUIZ;
  if(cat!=='all'){ const pool=ALL.filter(q=>q.c===cat); return shuffle(pool, rnd).slice(0, Math.min(QZ_LEN, pool.length)); }
  const by={}; ALL.forEach(q=>{ (by[q.c]=by[q.c]||[]).push(q); });
  const ids=shuffle(Object.keys(by).sort(), rnd); ids.forEach(id=>shuffle(by[id], rnd));
  const out=[]; let i=0;
  while(out.length<QZ_LEN && ids.some(id=>by[id].length)){
    const id=ids[i++%ids.length]; if(by[id].length) out.push(by[id].pop());
  }
  return shuffle(out, rnd);
}
let __qzV=0, __qzLog=[];
function qzStart(){
  const ch=__qzChal;
  if(ch){ __qzCat=ch.cat; __qzSeed=ch.seed; __qzV=ch.v; }
  else { __qzSeed=1+Math.floor(Math.random()*999998); __qzV=QUIZ.length; }
  __qzSet=qzPick(__qzCat, __qzSeed, __qzV);
  __qzI=0; __qzScore=0; __qzLog=[]; vibrate(8); qzRender();
}
function qzQuit(){
  const go=()=>{ __qzChal=null; qzHome(); };
  if(!__qzLog.length) return go();
  uiDialog({t:'إنهاء الجولة', x:'هل تريد إنهاء هذه الجولة؟ لن تُحسب نتيجتُها.', ok:'إنهاء', no:'متابعة', danger:true}).then(y=>{ if(y) go(); });
}
function qzRender(){
  const body=$('#quiz-body');
  if(__qzI>=__qzSet.length) return qzResult();
  const item=__qzSet[__qzI], n=__qzSet.length;
  __qzAnswered=false;
  qzSub('سؤال '+AR(__qzI+1)+' من '+AR(n));
  const opts=shuffle(item.o.map((t,i)=>({t, ok:i===item.a})), qzRng(__qzSeed*131+__qzI));
  const seg=__qzSet.map((_,k)=>'<i class="'+(k<__qzLog.length ? (__qzLog[k].ok?'ok':'no') : k===__qzI ? 'cur' : '')+'"></i>').join('');
  body.innerHTML=
    '<div class="qz-top">'+
      '<span class="qz-chip">'+qzIc(item.c)+escapeHtml(qzCatName(item.c))+'</span>'+
      '<span class="qz-pill" aria-label="الإجابات الصحيحة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'+AR(__qzScore)+'</span>'+
      '<button class="qz-quit" id="qz-quit" aria-label="إنهاء الجولة">إنهاء</button>'+
    '</div>'+
    '<div class="qz-seg" aria-hidden="true">'+seg+'</div>'+
    '<div class="qz-card qz-in">'+
      '<div class="qz-num">السؤال '+AR(__qzI+1)+' من '+AR(n)+'</div>'+
      '<div class="qz-q">'+qzFmt(item.q)+'</div>'+
    '</div>'+
    '<div class="qz-opts">'+opts.map((o,i)=>'<button data-i="'+i+'"><span class="qz-l">'+QZ_LETTERS[i]+'</span><span class="qz-ot">'+qzFmt(o.t)+'</span></button>').join('')+'</div>'+
    '<div id="qz-after"></div>';
  $('#qz-quit').addEventListener('click', qzQuit);
  const btns=[...body.querySelectorAll('.qz-opts button')];
  btns.forEach((btn,i)=> btn.addEventListener('click', ()=>{
    if(__qzAnswered) return; __qzAnswered=true;
    const right=opts[i].ok, ri=opts.findIndex(o=>o.ok);
    btns.forEach(b=>b.disabled=true);
    if(right){ __qzScore++; btn.classList.add('ok'); vibrate(10); }
    else { btn.classList.add('no'); btns[ri].classList.add('ok'); vibrate([30,60,30]); }
    btns.forEach((b,k)=>{ if(k!==i && k!==ri) b.classList.add('dim'); });
    __qzLog.push({item, pick:opts[i].t, ok:right});
    const segEl=body.querySelectorAll('.qz-seg i')[__qzI]; if(segEl) segEl.className=right?'ok':'no';
    const pill=body.querySelector('.qz-pill'); if(pill && right){ pill.lastChild.textContent=AR(__qzScore); pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
    const last=__qzI+1>=__qzSet.length;
    const after=$('#qz-after');
    after.innerHTML=
      '<div class="qz-fb '+(right?'ok':'no')+'">'+
        '<div class="qz-fb-t">'+(right?'أحسنت، إجابةٌ صحيحة':'الإجابةُ الصحيحة: '+qzFmt(opts[ri].t))+'</div>'+
        (item.s?'<div class="qz-fb-s"><b>المصدر:</b> '+escapeHtml(item.s)+'</div>':'')+
      '</div>'+
      '<button class="qz-next" id="qz-nx">'+(last?'عرض النتيجة':'السؤال التالي')+'</button>';
    $('#qz-nx').addEventListener('click', ()=>{ __qzI++; qzRender(); try{ const t=$('#quiz-body .qz-top'); if(t) t.scrollIntoView({block:'nearest'}); }catch(e){} });
    try{ after.scrollIntoView({block:'nearest', behavior:'smooth'}); }catch(e){}
  }));
}
/* رابط التحدّي: المجال والبذرة ونتيجةُ صاحبه وعددُ الأسئلة (v) */
function qzLink(){ const n=qzName(); return QZ_URL+'?quiz=1&c='+encodeURIComponent(__qzCat)+'&s='+__qzSeed+'&f='+__qzScore+'&v='+(__qzV||QUIZ.length)+(n?'&n='+encodeURIComponent(n):''); }
function qzShareText(){
  const n=qzName(), cat=qzCatName(__qzCat);
  return (n ? 'نتيجة «'+n+'» في اختبار الثقافة الإسلامية («'+cat+'»): '+__qzScore+' من '+QZ_LEN+' في تطبيق «صلاتي».\nهل تستطيع تجاوزَها؟ أجِبْ عن الأسئلة نفسها:\n'
            : 'حصلتُ على '+__qzScore+' من '+QZ_LEN+' في اختبار الثقافة الإسلامية («'+cat+'») في تطبيق «صلاتي».\nهل تستطيع تجاوزي؟ أجِبْ عن الأسئلة نفسها:\n')+qzLink()+
    /* رابطُ Google Play لمن ليس عنده التطبيق (طلبُ فريد، 18 ديسمبر 2026)، كما في «أرسِل لصديق» */
    '\n\nليس عندك التطبيق؟ حمِّله من Google Play:\n'+PLAY_URL;
}
async function qzShare(){
  const text=qzShareText();
  try{
    if(isNative()){
      const SH=(window.Capacitor&&Capacitor.Plugins||{}).Share;
      if(SH){ await SH.share({ title:'تحدّي صلاتي', text, dialogTitle:'أرسِل التحدّي' }); return; }
    }
    if(navigator.share){ await navigator.share({ title:'تحدّي صلاتي', text }); return; }
  }catch(e){ if(e && (e.name==='AbortError' || /cancel/i.test(String(e.message||'')))) return; }
  try{ await navigator.clipboard.writeText(text); showToast('نُسخ نصُّ التحدّي — الصقه في واتساب أو أيّ تطبيق', 4200); return; }catch(e){}
  const url='https://wa.me/?text='+encodeURIComponent(text);
  try{ const w=window.open(url,'_blank','noopener'); if(!w) location.href=url; }catch(e){ location.href=url; }
}
/* حركةُ النتيجة تزداد روعةً كلّما اقتربت النسبةُ من 100%:
   1 (دون 40%): عدٌّ هادئ · 2 (40–69%): حلقةٌ خضراء وشراراتٌ خفيفة · 3 (70–89%): وقصاصاتٌ ملوّنة
   4 (90–99%): حلقةٌ ذهبيّة ونجمةٌ وألعابٌ ناريّة · 5 (100%): احتفالٌ كامل: توهّجٌ وانفجاراتٌ متتابعة ومدافعُ قصاصات */
function qzLevel(p){ return p>=1 ? 5 : p>=0.9 ? 4 : p>=0.7 ? 3 : p>=0.4 ? 2 : 1; }
function qzFx(level, anchor){
  try{
    if(level<2 || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const old=document.querySelector('.qz-fx'); if(old) old.remove();
    const cv=document.createElement('canvas'); cv.className='qz-fx'; cv.setAttribute('aria-hidden','true');
    const dpr=Math.min(window.devicePixelRatio||1,2), W=innerWidth, H=innerHeight;
    cv.width=W*dpr; cv.height=H*dpr; document.body.appendChild(cv);
    const ctx=cv.getContext('2d'); ctx.scale(dpr,dpr);
    const COL=['#0B5742','#34C77B','#8AE8C6','#E3B25A','#A8741A'].map(thc).concat('#ffffff');
    const R=Math.random, rc=()=>COL[(R()*COL.length)|0];
    const r=anchor ? anchor.getBoundingClientRect() : {left:W/2-80,top:H/3,width:160,height:160};
    const cx=r.left+r.width/2, cy=r.top+r.height/2;
    const P=[];
    const conf=(n,x0,y0,vx0,vy0,spread)=>{ for(let i=0;i<n;i++) P.push({k:'c',x:x0+(R()-.5)*spread,y:y0,vx:vx0+(R()-.5)*3,vy:vy0+R()*-3,w:5+R()*5,h:3+R()*5,rot:R()*6.28,vr:(R()-.5)*.35,c:rc(),g:.09,t:0,life:150+R()*90}); };
    const burst=(bx,by,n,sp)=>{ for(let i=0;i<n;i++){ const a=R()*6.28, v=(.4+R())*sp; P.push({k:'b',x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rad:1.6+R()*1.6,c:rc(),g:.045,t:0,life:55+R()*35}); } };
    const spark=(n)=>{ for(let i=0;i<n;i++){ const a=R()*6.28, d=70+R()*40; P.push({k:'s',x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d,vx:Math.cos(a)*.4,vy:Math.sin(a)*.4-.3,rad:1.5+R()*2,c:rc(),g:0,t:-R()*40,life:70+R()*40}); } };
    const sched=[]; const at=(ms,fn)=>sched.push([ms,fn]);
    const dur=[0,0,2200,3200,4400,6200][level];
    if(level===2){ spark(26); at(500,()=>spark(16)); }
    if(level===3){ conf(70,W/2,-10,0,2,W); at(450,()=>conf(40,W/2,-10,0,2,W)); spark(14); }
    if(level===4){ conf(110,W/2,-10,0,2,W); at(500,()=>conf(60,W/2,-10,0,2,W)); at(300,()=>burst(cx-70,cy-30,50,3.6)); at(900,()=>burst(cx+70,cy-50,50,3.6)); spark(20); }
    if(level===5){
      conf(150,W/2,-10,0,2.4,W); at(350,()=>conf(60,0,H*.7,5,-9,6)); at(350,()=>conf(60,W,H*.7,-5,-9,6));
      [[0,-60,-20],[450,70,-60],[900,-20,-90],[1400,90,-10],[1900,-80,-70]].forEach(b=>at(b[0],()=>burst(cx+b[1],cy+b[2],70,4.4)));
      at(1200,()=>conf(120,W/2,-10,0,2.4,W)); at(2400,()=>conf(100,W/2,-10,0,2.4,W)); spark(28);
    }
    const t0=performance.now(); let done=false;
    (function frame(now){
      const el=now-t0;
      sched.forEach(x=>{ if(!x[2] && el>=x[0]){ x[2]=1; x[1](); } });
      ctx.clearRect(0,0,W,H);
      for(let i=P.length-1;i>=0;i--){
        const q=P[i]; q.t++; if(q.t<0) continue;
        q.vy+=q.g; q.x+=q.vx; q.y+=q.vy; if(q.k==='b'||q.k==='c'){ q.vx*=.992; }
        const f=Math.max(0,1-q.t/q.life); if(f<=0 || q.y>H+20){ P.splice(i,1); continue; }
        ctx.globalAlpha=q.k==='c' ? Math.min(1,f*2) : f; ctx.fillStyle=q.c;
        if(q.k==='c'){ q.rot+=q.vr; ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.rot); ctx.fillRect(-q.w/2,-q.h/2,q.w,q.h); ctx.restore(); }
        else { ctx.beginPath(); ctx.arc(q.x,q.y,q.rad,0,6.283); ctx.fill(); }
      }
      ctx.globalAlpha=1;
      if(el<dur || P.length || sched.some(x=>!x[2])) requestAnimationFrame(frame); else cv.remove();
    })(t0);
    setTimeout(()=>{ try{ cv.remove(); }catch(e){} }, dur+3500);
  }catch(e){}
}
function qzResult(){
  const n=__qzSet.length, s=__qzScore, pct=s/n, lv=qzLevel(pct), C=439.8;
  const best=qzBest(); if(best[__qzCat]==null || s>best[__qzCat]){ best[__qzCat]=s; store.set('az_quizbest20', best); }
  const st=qzStats(); st.r=(st.r||0)+1; st.ok=(st.ok||0)+s; st.n=(st.n||0)+n; store.set('az_qzstats', st);
  const nm=qzName();
  const msg = lv===5 ? 'ما شاء الله، تبارك الله! إجاباتٌ كاملة'
            : lv===4 ? 'ممتاز، ما شاء الله — قاربتَ الكمال'
            : lv===3 ? 'أحسنت، نتيجة طيّبة — واصِل.'
            : lv===2 ? 'جيّد، وفي الإعادة إفادة.'
            : 'لا بأس، العلم بالتعلّم — أعِد المحاولة.';
  qzSub('نتيجة الاختبار');
  const ch=__qzChal, who=ch ? (ch.name?'«'+escapeHtml(ch.name)+'»':'صديقُك') : '';
  const vs = ch ? '<div class="qz-vs">'+(s>ch.from?'تجاوزتَ '+who+'! ('+AR(ch.from)+' ← '+AR(s)+')': s===ch.from?'تعادلتما: '+AR(s)+' من '+AR(n): who+' حصل على '+AR(ch.from)+' وأنت '+AR(s)+' — أعِد المحاولة!')+'</div>' : '';
  const STAR='<svg class="qz-star" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
  const wrong=__qzLog.filter(x=>!x.ok);
  const review = wrong.length ?
    '<div class="qz-sec">راجِع ما أخطأتَ فيه ('+AR(wrong.length)+')</div>'+
    '<div class="qz-rev">'+wrong.map(x=>{
      const it=x.item, rt=it.o[it.a];
      return '<div class="qz-rv">'+
        '<div class="qz-rv-c">'+qzIc(it.c)+escapeHtml(qzCatName(it.c))+'</div>'+
        '<div class="qz-rv-q">'+qzFmt(it.q)+'</div>'+
        '<div class="qz-rv-a no"><span>إجابتك</span>'+qzFmt(x.pick)+'</div>'+
        '<div class="qz-rv-a ok"><span>الصحيحة</span>'+qzFmt(rt)+'</div>'+
        (it.s?'<div class="qz-rv-s"><b>المصدر:</b> '+escapeHtml(it.s)+'</div>':'')+
      '</div>';
    }).join('')+'</div>' : '';
  const body=$('#quiz-body');
  body.innerHTML='<div class="qz-res L'+lv+'">'+
    (nm?'<div class="qz-who">'+escapeHtml(nm)+'</div>':'')+
    '<div class="qz-ring L'+lv+'" id="qz-ring"><svg viewBox="0 0 160 160"><circle class="bg" cx="80" cy="80" r="70"/><circle class="fg" cx="80" cy="80" r="70" stroke-dasharray="'+C+'" stroke-dashoffset="'+C+'"/></svg>'+
      (lv>=4?STAR:'')+'<div class="in"><div class="score" id="qz-score">0</div><div class="of">من '+AR(n)+'</div></div></div>'+
    '<div class="msg">'+msg+'</div>'+vs+
    '<div class="qz-kpis qz-kpis3">'+
      '<div class="ok"><b>'+AR(s)+'</b><span>صحيحة</span></div>'+
      '<div class="no"><b>'+AR(n-s)+'</b><span>خاطئة</span></div>'+
      '<div><b>'+AR(Math.round(pct*100))+'٪</b><span>النسبة</span></div>'+
    '</div></div>'+
    '<button class="qz-start" id="qz-share">شارِك نتيجتك وتحدَّ أصدقاءك</button>'+
    '<button class="qz-next qz-soft" id="qz-again">إعادة الاختبار بأسئلةٍ جديدة</button>'+
    '<button class="qz-next qz-soft" id="qz-home">اختيار مجال آخر</button>'+
    review;
  $('#qz-share').addEventListener('click', qzShare);
  if(lv>=3) try{ rateMaybe('quiz'); }catch(e){}   // نتيجةٌ جيّدة: لحظةٌ مناسبةٌ لطلب التقييم (بعد امتلاء الحلقة)
  $('#qz-again').addEventListener('click', ()=>{ __qzChal=null; qzStart(); });
  $('#qz-home').addEventListener('click', ()=>{ __qzChal=null; qzHome(); });
  // الحلقةُ تمتلئ بنسبة النتيجة، والرقمُ يعدّ صاعدًا؛ ثم الاحتفال بحسب المستوى
  const ring=$('#qz-ring'), fg=ring.querySelector('.fg'), sc=$('#qz-score');
  const ms=700+lv*220, t0=performance.now();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ fg.style.strokeDashoffset=String(C*(1-pct)); }));
  (function tick(now){ const k=Math.min(1,(now-t0)/ms); sc.textContent=AR(Math.round(s*(1-Math.pow(1-k,3)))); if(k<1) requestAnimationFrame(tick); })(t0);
  setTimeout(()=>{ if(!document.body.contains(ring)) return; qzFx(lv, ring); vibrate([[8],[15,40,15],[20,60,20],[20,50,20,50,30],[30,60,30,60,30,60,60]][lv-1]); }, ms*0.7);
}
/* فتح رابط تحدٍّ: ‎?quiz=1&c=المجال&s=البذرة&f=نتيجة الصديق
   يصل من المتصفّح (عنوانُ الصفحة) أو من التطبيق الأصليّ (رابطُ salatee.org يفتحه أندرويد في التطبيق) */
async function openQuizChallenge(q){
  try{
    if(q.get('quiz')!=='1') return;
    if(!(await loadQuiz())) return;
    const cat=q.get('c')||'all', seed=parseInt(q.get('s'),10), from=parseInt(q.get('f'),10);
    if(!QUIZ_CATS.some(c=>c.id===cat) || !(seed>0) || !(from>=0 && from<=QZ_LEN)) return;
    let v=parseInt(q.get('v'),10); if(!(v>0)) v=1078;   /* روابطُ ما قبل 2.0.155 بلا v: أسئلتُها من أوّل 1078 */
    __qzChal={ cat, seed, from, v, name:String(q.get('n')||'').replace(/[<>&"]/g,'').trim().slice(0,24) };
    setTimeout(()=>{ const t=document.querySelector('.tab[data-s="s-tasbih"]'); if(t) t.click(); applyTasbihMode('quiz'); }, 900);
  }catch(e){}
}
(function(){
  try{
    const q=new URLSearchParams(location.search);
    if(q.get('go')){ setTimeout(()=>openDeepLink(q), 900); try{ history.replaceState(null,'',location.pathname); }catch(e){} return; }
    if(q.get('quiz')!=='1') return;
    openQuizChallenge(q);
    try{ history.replaceState(null,'',location.pathname); }catch(e){}
  }catch(e){}
})();
(function nativeAppLinks(){
  try{
    if(!isNative()) return;
    const A = Capacitor.Plugins && Capacitor.Plugins.App; if(!A) return;
    let last='', lastAt=0;
    const go=url=>{
      try{
        const u=new URL(url);
        if(u.hostname!=='salatee.org' || Date.now()-lastAt<3000 && url===last) return;
        last=url; lastAt=Date.now();
        if(u.searchParams.get('go')) setTimeout(()=>openDeepLink(u.searchParams), 600); else openQuizChallenge(u.searchParams);
      }catch(e){}
    };
    if(A.addListener) A.addListener('appUrlOpen', e=> go(e && e.url));
    if(A.getLaunchUrl) A.getLaunchUrl().then(r=>{ if(r && r.url) go(r.url); }).catch(()=>{});
  }catch(e){}
})();
/* تبديل صفحة المسبحة بين العدّاد والاختبار */
/* ==================== الفقه العملي ==================== */
let __fqLoading=null, __fqCur=0;
/* بابُ «لا تترك الصلاة» في ملفٍّ مستقلّ (thabat.js)، وكُتَلُه من نوع كُتَل
   الفقه نفسِها، فيُدرَج بابًا أوّلَ في الصلاة عند تحميل الفقه. */
const THABAT_CH = {
  id:'thabat', cat:'salat',
  t:'لا تترك الصلاة',
  sub:'ولو كنتَ على معصية — ماذا يقول أهلُ العلم؟',
  ic:'<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/></svg>'
};
/* أدوات المسلم (tools.js) تُحمَّل عند أوّل طلب */
let __toolsLoading=null;
function loadTools(){
  if(window.SalTools) return Promise.resolve(true);
  return __toolsLoading || (__toolsLoading=loadScriptOnce('tools.js').then(ok=>{ if(!ok) __toolsLoading=null; return ok; }));
}
/* أدواتُ المسلم تُحمَّل مسبقًا بعد الإقلاع (70KB) فتُفتح القبلةُ وغيرُها فورًا بلا طبقة «صلِّ على الحبيب» (شكوى فريد، 6 ديسمبر 2026) */
setTimeout(()=>{ try{ (window.requestIdleCallback||(f=>setTimeout(f,0)))(()=>loadTools()); }catch(e){} }, 3500);
async function openTools(page, snap){
  const fromDr=!!window.__drNav;
  let ok=!!window.SalTools;
  if(!ok) await qsalHold(async()=>{ ok=await loadTools(); }, 900);   // أوّلُ تحميلٍ للأدوات: «صلِّ على الحبيب ﷺ» تُغطّيه
  if(!ok){ showToast('تعذّر تحميل الأدوات — جرّب ثانيةً', 3200); return; }
  if(snap){ SalTools.restore(snap); return; }
  vibrate(6); const dn=window.__drNav; window.__drNav=fromDr; SalTools.open(page); window.__drNav=dn;
}
/* ===== الحاسوب (طلبُ فريد، 25 ديسمبر 2026) =====
   شاشةٌ عريضةٌ وفأرة، وفي المتصفّح وحدَه: يُحمَّل desktop.css وdesktop.js. الهاتفُ والتطبيقُ لا يحمّلانهما ولا يتغيّر فيهما شيء. */
const PC={on:false, mq:window.matchMedia('(min-width:1080px) and (hover:hover) and (pointer:fine)'), set:null};
function pcInit(){
  if(isNative()) return;
  let asked=false; const go=()=>{ if(PC.set){ PC.set(PC.mq.matches); return; } if(!PC.mq.matches || asked) return; asked=true;
    const l=document.createElement('link'); l.rel='stylesheet'; l.href='desktop.css'; l.media=PC.mq.media; l.onload=()=>loadScript('desktop.js').catch(()=>{ l.remove(); }); document.head.appendChild(l); };
  go(); try{ PC.mq.addEventListener('change', go); }catch(e){}
}
/* ===== القائمة الجانبيّة (هامبورغر): كلُّ صفحاتِ التطبيق وأدواتِه في مكانٍ واحد ===== */
(function(){
  const tabM=document.getElementById('tab-menu'), dr=document.getElementById('drawer'), sc=document.getElementById('dr-scrim');
  if(!tabM||!dr||!sc) return;
  const I=d=>'<svg viewBox="0 0 24 24">'+d+'</svg>';
  const IC={
    wird:I('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M9 7h6"/>'),
    listen:I('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1z"/>'),
    azkar:I('<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
    fiqh:I('<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 8h7M8 12h7M8 16h4"/>'),
    tasbih:I('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="1.4"/><circle cx="12" cy="20" r="1.4"/><circle cx="4" cy="12" r="1.4"/><circle cx="20" cy="12" r="1.4"/>'),
    qibla:I('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/>'),
    cal:I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    pt:I('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>'),
    fast:I('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
    rev:I('<path d="M21 12a9 9 0 0 1-15.5 6.2M3 12A9 9 0 0 1 18.5 5.8"/><path d="M18.5 2v4h-4M5.5 22v-4h4"/>'),
    bell:I('<path d="M18 8a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6z"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>'),
    sleep:I('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M15 3h4l-4 4h4"/>'),
    waqf:I('<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M10 9v6M14 9v6"/>'),
    khayr:I('<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>'),
    qudsi:I('<path d="M12 3v3M5.6 5.6l2.1 2.1M18.4 5.6l-2.1 2.1M3 12h3M18 12h3"/><path d="M7 18a5 5 0 0 1 10 0zM4 21h16"/>'),
    tajweed:I('<path d="M3 12h2.5l2-6 3.5 12 3-9 2 3H21"/>'),
    hifz:I('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>'),
    seera:I('<path d="M12 21s-7-4.5-7-11a7 7 0 0 1 14 0c0 6.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    stories:I('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M5 7h4M15 7h4"/>'),
    hadith:I('<path d="M2 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2zM22 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/>'),
    duat:I('<path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    wasaya:I('<path d="M12 3l2.2 5.5 5.8.5-4.4 3.8 1.4 5.7L12 15.2 7 18.5l1.4-5.7L4 9l5.8-.5z"/>'),
    quiz:I('<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 1 1 4 2.8c-.8.3-1.1 1-1.1 1.7v.5M12 17.5h.01"/>'),
    settings:I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    info:I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    terms:I('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>'),
    shield:I('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'),
    photo:I('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>')
  };
  IC.wirdw=IC.wird; IC.wirdh=IC.wird; IC.wirdt=I('<path d="M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3.2 3H16a2 2 0 0 0-1.4 3.4c.8.9.2 2.6-2.6 2.6z"/><circle cx="7.8" cy="11.5" r="1"/><circle cx="11" cy="7.6" r="1"/><circle cx="15.6" cy="8.8" r="1"/>'); IC.wirdn=IC.wirdt; IC.rlog=IC.wird; IC.hq=I('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'); IC.day=I('<rect x="4" y="4" width="16" height="17" rx="2.5"/><path d="M8 2.5v3M16 2.5v3M8.5 13l2.3 2.3 4.7-4.8"/>'); IC.adhan=IC.bell; IC.muez=I('<path d="M12 3v2M7 21h10M8 21V11a4 4 0 0 1 8 0v10M5 21h14"/><circle cx="12" cy="8" r="1"/>'); IC.use=I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>');
  /* المصحفُ من القائمة: الروايةُ وخطُّها معًا (kf: مصحفُ المدينة بنصّ المجمع وخطّه) */
  const drMushaf=(r,tj,nst)=>{ settings.tjQ=!!tj; settings.nstQ=!!nst;
    saveSettings(); drRiwaya(r); setQFont(true); hafsHint();
  };
  const drRiwaya=r=>{ if(settings.riwaya===r) return; const b=document.querySelector('#riwaya-seg button[data-r="'+r+'"]'); if(b) b.click(); try{ syncRiwayaPills(); }catch(e){} };
  const close=()=>{ sc.classList.remove('show'); dr.classList.remove('show'); dr.setAttribute('aria-hidden','true'); document.body.classList.remove('dr-open'); tabM.classList.remove('on'); };
  const isOpen=()=>dr.classList.contains('show');
  /* ما يُفتح من القائمة يعود إليها بالرجوع (أمرُ فريد، 6 ديسمبر 2026): __fromDrawer */
  const later=fn=>{ if(PC.on){ try{ if(window.SalTools && SalTools.isOpen()) SalTools.close(); }catch(e){} fn(); return; }   // الحاسوب: القائمةُ ثابتةٌ فلا تُغلَق
    close(); setTimeout(()=>{ window.__drNav=true; window.__fromDrawer=1; try{ fn(); }finally{ setTimeout(()=>{ window.__drNav=false; try{ hdBackSync(); }catch(e){} },120); } },190); };
  const goTab=(sid,fn,pre)=>()=>{ const from=navHere(); later(()=>{ if(pre) pre(); window.__navFrom=from; const t=document.querySelector('.tab[data-s="'+sid+'"]'); if(t) t.click(); if(fn) setTimeout(fn,70); }); };
  const tool=p=>()=>later(()=>openTools(p));
  const A={
    adhan:goTab('s-adhan'),
    wird:goTab('s-wird',null,()=>mushafHome()),
    /* اختصاران تحت «القرآن»: يفتحان المصحفَ بالرواية المختارة (بالضغط على زرّ الرواية نفسِه فيجري كلُّ ما يجري عند تبديلها) */
    wirdw:goTab('s-wird',null,()=>drMushaf('warsh')),
    wirdh:goTab('s-wird',null,()=>drMushaf('hafs')),
    wirdt:goTab('s-wird',()=>{ if(!store.get('az_tjintro',0)){ store.set('az_tjintro',1); setTimeout(tjLegend, 2600); } },()=>drMushaf('hafs',true)),
    wirdn:goTab('s-wird',()=>{ if(!store.get('az_tjintro',0)){ store.set('az_tjintro',1); setTimeout(tjLegend, 2600); } },()=>drMushaf('hafs',true,true)),
    listen:goTab('s-listen'), azkar:goTab('s-azkar',()=>{ azAutoCat(catMeta(currentTab).hidden); }),
    wasaya:goTab('s-azkar',()=>showAzkarPage('wasaya')),
    fiqh:goTab('s-tasbih',()=>applyTasbihMode('fiqh')), tasbih:goTab('s-tasbih',()=>applyTasbihMode('tasbih')), quiz:goTab('s-tasbih',()=>applyTasbihMode('quiz')),
    qibla:tool('qibla'), muez:tool('muez'), day:tool('day'), rlog:tool('rlog'), use:tool('use'), cal:tool('cal'), pt:tool('pt'), fast:tool('fast'), rev:tool('rev'), hq:tool('hq'), bell:tool('rem'),
    sleep:goTab('s-listen',async()=>{ if(await loadTools()) SalTools.sleep(); }),
    hifz:goTab('s-listen',()=>applyListenMode('hifz')), seera:goTab('s-listen',()=>applyListenMode('seera')), stories:goTab('s-listen',()=>applyListenMode('stories')),
    hadith:goTab('s-listen',()=>applyListenMode('hadith')), duat:goTab('s-listen',()=>applyListenMode('duat')),
    settings:goTab('s-settings'), info:()=>later(async()=>{ if(await loadTools()) SalTools.onboard(true); })
  };
  const GROUPS=[
    [null,[['adhan','الأذان ومواقيت الصلاة'],['muez','المؤذّنون'],['wird','القرآن برواية حفص ورواية ورش'],['wirdw','مصحف المدينة — ورش'],['wirdh','مصحف المدينة — حفص'],['wirdt','المصحف الملوّن — حفص'],['wirdn','المصحف الملوّن — الخطّ الأرديّ'],['listen','الاستماع'],['azkar','الأذكار'],['fiqh','الفقه'],['tasbih','المسبحة'],['use','وقتي'],['settings','الإعدادات']]],
    ['أدوات المسلم',[['day','يومي'],['qibla','القبلة'],['rlog','سجلّ القراءة'],['cal','التقويم الهجريّ'],['pt','صلواتي'],['fast','الصيام'],['rev','مراجعة الحفظ'],['hq','اختبر حفظك'],['sleep','مؤقّت النوم'],['bell','تذكيراتي']]],
    ['التعلّم والاستماع',[['hifz','التحفيظ'],['seera','السيرة النبوية'],['stories','قصص الأنبياء'],['hadith','الأحاديث الصحيحة'],['duat','الدعاة'],['wasaya','وصايا النبي ﷺ'],['waqf','الوقف والابتداء','waqf.html'],['khayr','أبواب الخير','khayr.html'],['qudsi','الأحاديث القدسية الصحيحة','qudsi.html'],['tajweed','تعلّم التجويد','tajweed.html'],['quiz','اختبار الثقافة الإسلامية']]],
    ['المزيد',[['info','الجولة التعريفيّة'],['terms','شروط الاستعمال','terms.html'],['shield','سياسة الخصوصية','privacy.html'],['photo','صور القرّاء (النَّسب والتراخيص)','credits.html']]]
  ];
  const curKey=()=>{
    const t=document.querySelector('.tab.on'); if(!t) return '';
    const sid=t.dataset.s;
    if(sid==='s-tasbih'){ const b=document.querySelector('#tasbih-mode-seg button.on'); const m=b&&b.dataset.t; return m==='tasbih'?'tasbih':m==='quiz'?'quiz':'fiqh'; }
    return {'s-adhan':'adhan','s-wird':'wird','s-listen':'listen','s-azkar':'azkar','s-settings':'settings'}[sid]||'';
  };
  const dueCount=()=>{ try{ const t=new Date(), k=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); return (store.get('az_hifzrev',[])||[]).filter(x=>x.due<=k).length; }catch(e){ return 0; } };
  const NAMES={fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
  function nextPrayerHtml(){
    try{
      const np=nextPrayerInfo(); if(!np) return '';
      return '<span>الصلاة القادمة</span> · <b>'+np.name+'</b> <b>'+fmtTime(np.at)+'</b> <span data-noi18n>'+fmtLeft(np.at-new Date())+'</span>';
    }catch(e){ return ''; }
  }
  function render(){
    const cur=curKey(), due=dueCount(), lang=(settings.lang==='fr'||settings.lang==='en')?settings.lang:'ar';
    const row=(it)=>{
      const [id,label,href]=it;
      const isSub=/^wird[whtn]$/.test(id);
      const on=(isSub ? (cur==='wird' && id===(settings.riwaya==='warsh' ? 'wirdw' : nstWant() ? 'wirdn' : tjOn() ? 'wirdt' : 'wirdh')) : (id===cur && id!=='wird')) ? ' on' : ''; const bdg=(id==='rev'&&due)?'<span class="dr-bdg">'+due+'</span>':'';
      const inner=IC[id]+'<span class="t">'+label+'</span>'+bdg;
      /* «hr'+'ef» مقسومةٌ عمدًا: كانت روبوتاتُ البحث تقرأ القالبَ في app.js رابطًا فتطلب المسارَ الحرفيّ «/'+href+'» (404) */
      return href ? '<a class="dr-i" hr'+'ef="'+href+'">'+inner+'</a>' : '<button type="button" class="dr-i'+(isSub?' sub':'')+on+'" data-a="'+id+'">'+inner+'</button>';
    };
    let h='<div class="dr-head"><div class="dr-logo"><img src="icons/icon-192.png" alt="" width="46" height="46"></div><div class="dr-txt"><div class="dr-name"><span>صلاتي</span> <span class="lt-nm">salatee</span></div>'+
      '<div class="dr-sub" id="dr-np">'+nextPrayerHtml()+'</div><div class="dr-sub" id="dr-hj"></div></div></div><div class="dr-body">'+
      '<div class="dr-look"><div class="bgm"></div><div class="swatches" id="bg-swatches-dr"></div></div>';
    GROUPS.forEach((g,gi)=>{
      if(g[0]) h+='<div class="dr-g">'+g[0]+'</div>'; else if(gi) h+='<div class="dr-sep"></div>';
      h+=g[1].map(row).join('');
    });
    h+='<div class="dr-sep"></div><div class="dr-g">اللغة</div><div class="dr-lang" id="dr-lang">'+
      [['ar','العربية'],['fr','Français'],['en','English']].map(l=>'<button type="button" data-l="'+l[0]+'"'+(l[0]===lang?' class="on"':'')+'>'+l[1]+'</button>').join('')+'</div>';
    const v=document.getElementById('app-ver'); h+='<div class="dr-ver">'+(v?v.textContent:'')+'</div></div>';
    dr.innerHTML=h; try{ renderSwatches(); }catch(e){}
    dr.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{ vibrate(6); const f=A[b.dataset.a]; if(f) f(); }));
    dr.querySelectorAll('a.dr-i').forEach(a=>a.addEventListener('click',()=>{ vibrate(5); try{ sessionStorage.setItem('az_drret',JSON.stringify({o:navHere(),n:NAV})); }catch(e){} qsalShow(false); }));   // صفحةٌ مستقلّة: «صلِّ على الحبيب ﷺ» حتى تُفتح
    dr.querySelectorAll('#dr-lang button').forEach(b=>b.addEventListener('click',()=>{ const v2=b.dataset.l; if(v2===lang) return; settings.lang=v2; saveSettings(); vibrate(6); location.reload(); }));
    // التاريخ الهجريّ: يأتي بعد تحميل tools.js (صغير ومُخزَّن)
    loadTools().then(ok=>{ const el=document.getElementById('dr-hj'); if(ok && el && window.SalTools && SalTools.hijriOk()) el.textContent=SalTools.hLabel(SalTools.hijri(new Date())); });
  }
  window.__drOpen=()=>open(); window.__dr={render, close, cur:curKey, np:nextPrayerHtml};
  function open(){ if(PC.on) return; render(); sc.classList.add('show'); dr.classList.add('show'); dr.setAttribute('aria-hidden','false'); document.body.classList.add('dr-open'); tabM.classList.add('on'); vibrate(6); }
  tabM.addEventListener('click',()=> isOpen()? close() : open());
  sc.addEventListener('click',close);
  document.addEventListener('keydown',e=>{ if(e.key==='Escape' && isOpen()) close(); });
  // سحبةٌ نحو حافّة الشاشة تُغلقه
  let sx=null; dr.addEventListener('touchstart',e=>{ sx=e.touches[0].clientX; },{passive:true});
  dr.addEventListener('touchend',e=>{ if(sx==null) return; const dx=e.changedTouches[0].clientX-sx; sx=null; if(document.documentElement.lang==='ar' ? dx>70 : dx<-70) close(); },{passive:true});
  window.__drClose=()=>{ if(isOpen()){ close(); return true; } return false; };
  window.openDrawer=open;
})();
pcInit();
/* الجولةُ التعريفيّة: لمن يفتح التطبيقَ لأوّل مرّة فقط (بعد شاشة الافتتاح)، ويمكن إعادتُها من الإعدادات */
try{ if(!__hadSettings && !store.get('az_onb', false)) setTimeout(async()=>{ if(await loadTools()) SalTools.onboard(); }, 4300); }catch(e){}
(function(){
  const o=document.getElementById('tools-open'); if(!o) return;
  const ob=document.getElementById('onb-again'); if(ob) ob.addEventListener('click', async()=>{ if(await loadTools()){ vibrate(6); SalTools.onboard(true); } });
  o.addEventListener('click', ()=>openTools());
  o.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openTools(); } });
  const sl=document.getElementById('reciter-sleep');
  if(sl) sl.addEventListener('click', async()=>{ if(await loadTools()){ vibrate(6); SalTools.sleep(); } });
  /* يوم الجمعة: نُلمِّح في بطاقة الأدوات */
})();
function loadScriptOnce(src){
  return new Promise(res=>{
    const s=document.createElement('script'); s.src=src;
    s.onload=()=>res(true); s.onerror=()=>res(false);
    document.head.appendChild(s);
  });
}
function loadFiqh(){
  if(window.FIQH) return Promise.resolve(true);
  if(__fqLoading) return __fqLoading;
  __fqLoading=(async()=>{
    const [okF, okT, okS] = await Promise.all([loadScriptOnce('fiqh.js'), loadScriptOnce('thabat.js'), loadScriptOnce('sunna.js')]);
    if(!okF) return false;
    if(okT && window.THABAT && !window.FIQH.some(c=>c.id==='thabat'))
      window.FIQH.unshift(Object.assign({}, THABAT_CH, {blocks: window.THABAT}));
    /* السيرةُ والأحاديثُ الصحيحة: ملفٌّ مستقلّ؛ فإن تعذّر تحميلُه بقي الفقهُ كاملًا */
    if(okS && window.FIQH_EXTRA && !window.FIQH.some(c=>c.cat==='sira')){
      window.FIQH_EXTRA.forEach(e=>window.FIQH.push(e));
      (window.FIQH_CATS_EXTRA||[]).forEach(c=>window.FIQH_CATS.push(c));
    }
    window.FIQH_CATS = window.FIQH_CATS.filter(c=>c.id!=='all');
    return true;
  })();
  return __fqLoading;
}
const FQ_DOWN='<svg viewBox="0 0 24 24"><path d="M12 5v14"/><path d="M6 13l6 6 6-6"/></svg>';
const FQ_CHK ='<svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg>';

function fqBlock(b){
  const T = b.t ? '<div class="fq-bt">'+escapeHtml(b.t)+'</div>' : '';
  switch(b.k){
    case 'list':
      return T + (b.note ? '<div class="fq-note info" style="margin-bottom:10px">'+escapeHtml(b.note)+'</div>' : '')
        + '<ul class="fq-ul'+(b.tone==='warn'?' warn':'')+'">'
        + b.v.map(x=>'<li>'+escapeHtml(x)+'</li>').join('') + '</ul>';

    case 'wasiyya':
      return '<div class="wa-i">'+
        (b.t ? '<div class="wa-t">'+escapeHtml(b.t)+'</div>' : '')+
        '<div class="wa-v">'+escapeHtml(b.v)+'</div>'+
        (b.d ? '<div class="wa-d">'+escapeHtml(b.d)+'</div>' : '')+
        (b.s ? '<div class="wa-s"><span class="lbl">المصدر</span> '+escapeHtml(b.s)+'</div>' : '')+
      '</div>';

    case 'steps':
      return T + '<div class="fq-steps">' + b.v.map((x,i)=>
        '<div class="fq-step"><span class="n">'+AR(i+1)+'</span><span class="b">'+
          '<span class="s">'+escapeHtml(x.s)+
            (x.tag ? ' <span class="fq-tag '+((x.tag==='فرض'||x.tag==='ركن')?'f':'s')+'">'+escapeHtml(x.tag)+'</span>' : '')+
          '</span>'+
          (x.d ? '<i>'+escapeHtml(x.d)+'</i>' : '')+
        '</span></div>').join('') + '</div>';

    case 'flow':
      return T + '<div class="fq-flow">' + b.v.map((x,i)=>
        (i ? '<div class="fq-arrow">'+FQ_DOWN+'</div>' : '') +
        '<div class="fq-fn"><span class="k">'+AR(i+1)+'</span><span class="v">'+
          '<b>'+escapeHtml(x.n)+'</b> <span>'+escapeHtml(x.d||'')+'</span></span></div>'
        ).join('') + '</div>';

    case 'tree':
      return T + '<div class="fq-tree">' + b.v.map(x=>
        '<div class="fq-tn"><div class="c">'+escapeHtml(x.c)+'</div>'+
          (x.e?'<div class="e">'+escapeHtml(x.e)+'</div>':'')+
          '<div class="r">'+FQ_CHK+'<span>'+escapeHtml(x.r)+'</span></div></div>').join('') + '</div>';

    case 'cols':
      return T + '<div class="fq-cols">' + ['a','b'].map(k=>{
        const c=b.v[k];
        return '<div class="fq-col '+(c.tone||'')+'"><h4>'+escapeHtml(c.t)+'</h4><ul>'+
          c.items.map(i=>'<li>'+escapeHtml(i)+'</li>').join('')+'</ul></div>';
      }).join('') + '</div>';

    case 'table':
      return T + '<div class="fq-tblw"><table class="fq-tbl"><thead><tr>'+
        b.v.head.map(h=>'<th>'+escapeHtml(h)+'</th>').join('')+'</tr></thead><tbody>'+
        b.v.rows.map(r=>'<tr>'+r.map(c=>'<td>'+escapeHtml(c)+'</td>').join('')+'</tr>').join('')+
        '</tbody></table></div>';

    case 'khilaf':
      return T + '<div class="fq-kh">' + b.v.map(x=>
        '<div class="fq-ki"><div class="q">'+escapeHtml(x.q)+'</div><div class="a">'+escapeHtml(x.a)+'</div></div>'
        ).join('') + '</div>';

    case 'aya':
      return '<div class="fq-aya">'+
        (b.t ? '<div class="fq-aya-t">'+escapeHtml(b.t)+'</div>' : '')+
        '<div class="fq-aya-v'+qMs(b.v)+'">﴿ '+escapeHtml(b.v)+' ﴾</div>'+
        '<div class="fq-aya-s">'+escapeHtml(b.s||'')+'</div>'+
        (b.d ? '<div class="wa-d">'+escapeHtml(b.d)+'</div>' : '')+
      '</div>';

    case 'note':
      return '<div class="fq-note '+(b.tone||'info')+'">'+escapeHtml(b.v)+'</div>';
  }
  return '';
}

const FQ_BOOK='<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
/* مصادرُ الباب: من أين أُخذ ما فيه — قرآنٌ وسنّةٌ وكتبُ الفقه المعتمدة.
   وهي معروضةٌ دائمًا في آخر الباب لا تُخفى خلف علامة. */
function fqSrcBlock(id, cat){
  const v=(window.FIQH_SRC||{})[id];
  if(!v || !v.length) return '';
  const TAG={ q:'قرآن', h:'سنّة', f:'فقه', s:'سيرة', n:'تنبيه' };
  return '<div class="fq-src"><div class="fq-src-h">'+FQ_BOOK+'مصادر هذا الباب</div>'+
    v.map(x=>'<div class="fq-si"><span class="tag '+(x.k||'n')+'">'+(TAG[x.k]||TAG.n)+'</span>'+
      '<span class="b"><b>'+escapeHtml(x.t)+'</b>'+(x.d?'<i>'+escapeHtml(x.d)+'</i>':'')+'</span></div>').join('')+
    ((cat==='sira'||cat==='hadith') ? '' : '<div class="fq-src-f">المذاهبُ الأربعة تُذكر بأسمائها عند الخلاف. وما لم يُنسب إلى مذهبٍ بعينه فهو المتّفق عليه بينها.</div>')+
  '</div>';
}
let __fqCat='hadith';
/* أيقونةٌ لكلّ قسم (كانت أيقونةَ أوّلِ بابٍ فيه، فتكرّرت القطرةُ وظهرت لبعض الأقسام أيقونةٌ لا تناسبها) */
const FQ_CIC={
  tahara:'<path d="M12 3s6 6.5 6 10.5a6 6 0 0 1-12 0C6 9.5 12 3 12 3z"/><path d="M9.3 14.2a2.8 2.8 0 0 0 2.3 2.6"/>',
  salat:'<path d="M4 20.5h16"/><path d="M6 20.5v-8.2C6 8.6 9.4 7.3 12 4.2c2.6 3.1 6 4.4 6 8.1v8.2"/><path d="M12 4.2V2.5"/><path d="M9.8 20.5v-4.3a2.2 2.2 0 0 1 4.4 0v4.3"/>',
  sawmzakat:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/><path d="M17.5 4.2v3.6M15.7 6h3.6"/>',
  nisa:'<path d="M12 20c0-6 0-9 0-10"/><path d="M12 10c-3.2 0-5-2-5-5.5 1.7 0 2.7.6 3.4 1.5C10.7 4.7 11.3 3.7 12 3c.7.7 1.3 1.7 1.6 3 .7-.9 1.7-1.5 3.4-1.5 0 3.5-1.8 5.5-5 5.5z"/><path d="M12 17c-1-2.5-3-3.5-5.5-3.5C6.8 16 9 17.5 12 17zM12 15c1-2 2.8-3 5-3-.2 2.2-2 3.5-5 3z"/>',
  hajj:'<path d="M5 7.5 12 5l7 2.5v11L12 21l-7-2.5z"/><path d="M5 11l7 2.5 7-2.5"/><path d="M12 13.5V21"/>',
  misc:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>'
};
function fqCatsList(){ return (window.FIQH_CATS||[]).filter(c=>c.id!=='all' && window.FIQH.some(x=>x.cat===c.id)); }
function fqCard(x, i){
  return '<div class="fq-card" data-bab="'+i+'">'+
      '<div class="fq-h">'+x.ic+' <b>'+escapeHtml(x.t)+'</b></div>'+
      '<div class="fq-sub">'+escapeHtml(x.sub||'')+'</div>'+
      x.blocks.map(fqBlock).join('')+
      fqSrcBlock(x.id, x.cat)+
      '<div class="fq-share"><button class="share-btn" type="button" data-fqsh="'+i+'">'+SHARE_IC+'شارِك هذا الباب</button></div>'+
    '</div>';
}
/* القراءةُ المتّصلة (طلبُ فريد، 23 ديسمبر 2026: «الصفحةُ تنتهي بسرعة»): كلّما قارب القارئُ آخرَ الباب ظهر البابُ التالي تحته،
   حتى يتمَّ القسم، ثم بطاقةُ القسم التالي. النصوصُ كما هي؛ العرضُ وحدَه يتّصل. */
let __fqIO=null;
function fqFlow(box, list, pos, CATS, F){
  if(__fqIO){ __fqIO.disconnect(); __fqIO=null; }
  const more=box.querySelector('#fq-more'); if(!more) return;
  let p=pos;
  const end=()=>{
    const ci=CATS.findIndex(c=>c.id===__fqCat), nc=CATS[(ci+1)%CATS.length], n=F.filter(x=>x.cat===nc.id).length;
    more.insertAdjacentHTML('beforeend','<div class="fq-end"><div class="fq-done">أتممتَ أبوابَ هذا القسم</div>'+
      '<button type="button" class="rr-cta" id="fq-nextcat">'+ctaIn((F.find(x=>x.cat===nc.id)||{ic:''}).ic.replace(/^<svg[^>]*>|<\/svg>$/g,''), nc.name, 'القسمُ التالي')+'</button></div>');
    more.querySelector('#fq-nextcat').addEventListener('click', ()=>{ vibrate(6); __fqCat=nc.id; __fqCur=F.findIndex(x=>x.cat===nc.id); renderFiqh(); fqGoCard(box); });
  };
  const add=()=>{
    if(p+1>=list.length){ if(__fqIO){ __fqIO.disconnect(); __fqIO=null; } end(); return; }
    p++; const o=list[p];
    const t=document.createElement('div');
    t.innerHTML='<div class="fq-sep"><i></i><span><small>البابُ التالي</small><b>'+AR(p+1)+' / '+AR(list.length)+'</b></span><i></i></div>'+fqCard(o.x, o.i);
    more.append(...t.children);
    waPdfBtns(more.querySelector('.fq-card[data-bab="'+o.i+'"]'), o.x.t, 'salaty-fiqh');
    watch();
  };
  const watch=()=>{ const c=box.querySelectorAll('.fq-card'), last=c[c.length-1];
    if(!('IntersectionObserver' in window)){ while(p+1<list.length){ p++; more.insertAdjacentHTML('beforeend', fqCard(list[p].x, list[p].i)); } end(); return; }
    if(__fqIO) __fqIO.disconnect();
    __fqIO=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)) add(); }, {rootMargin:'0px 0px 500px 0px'});
    __fqIO.observe(last.querySelector('.fq-share')||last); };
  watch();
  if(!box.__shBound){ box.__shBound=1; box.addEventListener('click', e=>{
    const b=e.target.closest('[data-fqsh]'); if(!b) return;
    const i=+b.dataset.fqsh, x=window.FIQH[i]; if(!x) return; vibrate(6);
    openShareSheet(()=> cardShotHTML('#fiqh-body .fq-card[data-bab="'+i+'"]'), x.t, x.sub||'', 'salaty-fiqh',
      {url:shareUrl({go:'fiqh', c:x.cat, b:i}), text:'«'+x.t+'»'+(x.sub?' — '+x.sub:'')});
  }); }
}
function fqGoCard(box){ const c=box.querySelector('.fq-card'); if(c){ const y=c.getBoundingClientRect().top+window.scrollY-70; window.scrollTo({top:Math.max(0,y), behavior:'smooth'}); } }
function renderFiqh(){
  const box=$('#fiqh-body'); if(!box) return;
  if(!window.FIQH){ box.innerHTML='<div class="search-hint">تعذّر تحميل صفحة الفقه — أعِد المحاولة.</div>'; return; }
  const F=window.FIQH, CATS=fqCatsList();
  if(!CATS.some(c=>c.id===__fqCat)) __fqCat=CATS[0].id;
  const catObj=CATS.find(c=>c.id===__fqCat);
  // الأبواب المعروضة حسب القسم المختار
  const list=F.map((x,i)=>({x,i})).filter(o=>o.x.cat===__fqCat);
  if(!list.some(o=>o.i===__fqCur)) __fqCur=list[0].i;   // الباب الحالي خارج القسم
  const cur=F[__fqCur];
  const sunna=(__fqCat==='sira'||__fqCat==='hadith');
  if(box.style.display!=='none'){ const h1=$('#tasbih-title'); if(h1) h1.textContent=__fqCat==='sira'?'السيرة النبوية':__fqCat==='hadith'?'الأحاديث الصحيحة':'الفقه العملي'; }
  if(box.style.display!=='none') qzSub(__fqCat==='sira' ? 'سيرة النبيّ ﷺ من مولده إلى وفاته' : __fqCat==='hadith' ? 'أحاديثُ النبيّ ﷺ الصحيحة' : 'كيف أتوضّأ · أصلّي · أغتسل · أصوم');   // لا يكتب فوق عنوان المسبحة أو الاختبار إن انتهى التحميلُ وهما ظاهران
  /* طرازُ المسبحة والاختبار (طلبُ فريد، 18 ديسمبر 2026): ترويسةٌ خضراءُ بأرقامٍ ذهبيّة، وشبكةُ الأقسام، وفهرسُ الأبواب، والسابقُ/التالي — والنصوصُ نفسُها لم تتغيّر */
  const pos=list.findIndex(o=>o.i===__fqCur);
  const prev=list[pos-1];
  const navBtn=(o,dir)=> o ? '<button type="button" class="fq-nb '+dir+'" data-fq="'+o.i+'"><small>'+(dir==='prev'?'البابُ السابق':'البابُ التالي')+'</small><b>'+escapeHtml(o.x.t)+'</b></button>' : '<span></span>';
  box.innerHTML =
    '<div class="fq-top">'+
      '<div class="qz-hero fq-hero">'+
        (sunna ? '<div class="qz-hero-t">'+escapeHtml(cur.t)+'</div>'   /* اسمُ القسم مكتوبٌ في الشريط الأخضر */
          : '<div class="qz-hero-t">'+escapeHtml(catObj.name)+'</div><div class="qz-hero-d">'+escapeHtml(cur.t)+'</div>')+
        '<div class="qz-kpis">'+
          '<div><b>'+AR(list.length)+'</b><span>أبواب القسم</span></div>'+
          '<div><b>'+AR(pos+1)+'/'+AR(list.length)+'</b><span>البابُ الحاليّ</span></div>'+
          '<div><b>'+AR(F.length)+'</b><span>كلُّ الأبواب</span></div>'+
          '<div><b>'+AR(CATS.length)+'</b><span>الأقسام</span></div>'+
        '</div>'+
      '</div>'+
    '</div>'+
    (sunna ? '' :
    '<div class="fq-disc">هذه الصفحة عرضٌ تعليميّ مبسّط: يُذكر فيها <b>المتّفق عليه</b> بين الأئمّة الأربعة، ويُنبَّه على <b>مواضع الخلاف</b> صراحةً. وهي لا تُغني عن سؤال أهل العلم.</div>')+
    '<div class="fq-top">'+
      '<div class="qz-sec">الأقسام</div>'+
      '<div class="qz-grid fq-cats">'+CATS.map(c=>{
        const fx=F.find(x=>x.cat===c.id), n=F.filter(x=>x.cat===c.id).length;
        return '<button type="button" data-cat="'+c.id+'" class="'+(c.id===__fqCat?'on':'')+'"'+(c.id===__fqCat?' aria-current="true"':'')+'>'+
          '<span class="qz-gi">'+(FQ_CIC[c.id]?'<svg viewBox="0 0 24 24">'+FQ_CIC[c.id]+'</svg>':fx?fx.ic:'')+'</span><span class="qz-gt"><span class="qz-gn">'+escapeHtml(c.name)+'</span>'+
          '<span class="qz-gc">'+(n===1?'بابٌ واحد':n===2?'بابان':AR(n)+' '+(n<=10?'أبواب':'بابًا'))+'</span></span></button>';
      }).join('')+'</div>'+
      '<div class="qz-sec">أبوابُ «'+escapeHtml(catObj.name)+'»</div>'+
      '<div class="wa-idx fq-idx">'+list.map((o,k)=>'<button type="button" data-fq="'+o.i+'" class="'+(o.i===__fqCur?'on':'')+'"'+(o.i===__fqCur?' aria-current="true"':'')+'>'+
        '<span class="wa-in">'+AR(k+1)+'</span><span class="wa-it">'+escapeHtml(o.x.t)+'</span></button>').join('')+'</div>'+
    '</div>'+
    fqCard(cur, __fqCur)+
    (prev ? '<div class="fq-nav fq-prev">'+navBtn(prev,'prev')+'</div>' : '')+
    '<div id="fq-more"></div>';
  waPdfBtns(box.querySelector('.fq-card'), cur.t, 'salaty-fiqh');
  fqFlow(box, list, pos, CATS, F);
  const goCard=()=>{ const c=box.querySelector('.fq-card'); if(c){ const y=c.getBoundingClientRect().top+window.scrollY-70; window.scrollTo({top:Math.max(0,y), behavior:'smooth'}); } };
  box.querySelectorAll('.fq-cats button').forEach(bt=> bt.addEventListener('click', ()=>{
    const id=bt.dataset.cat; if(id===__fqCat) return;
    vibrate(6); __fqCat=id; __fqCur=F.findIndex(x=>x.cat===id); renderFiqh();
  }));
  box.querySelectorAll('[data-fq]').forEach(bt=> bt.addEventListener('click', ()=>{
    const i=parseInt(bt.dataset.fq); vibrate(6);
    if(i!==__fqCur){ __fqCur=i; renderFiqh(); }
    goCard();
  }));
}
async function openFiqh(){
  const box=$('#fiqh-body'); if(!box) return;
  if(window.FIQH) return renderFiqh();
  box.innerHTML='<div class="search-hint">…جارٍ التحميل</div>';
  await qsalHold(async()=>{ await loadFiqh(); renderFiqh(); }, 900);
}

function applyTasbihMode(mode){
  const quiz = mode==='quiz', fiqh = mode==='fiqh', tas = !quiz && !fiqh;
  const w=$('#tasbih-wrap'), q=$('#quiz-body'), f=$('#fiqh-body');
  $('#s-tasbih').classList.toggle('m-tas', tas);
  if(w) w.style.display = tas  ? '' : 'none';
  if(q) q.style.display = quiz ? '' : 'none';
  if(f) f.style.display = fiqh ? '' : 'none';
  const t=$('#tasbih-title');
  if(t){
    t.textContent = quiz ? 'اختبار الثقافة الإسلامية' : fiqh ? 'الفقه العملي' : 'المسبحة';
    t.classList.toggle('long', quiz);
  }
  if(tas)  qzSub('اضغط في أي مكان للعدّ');
  if(fiqh) qzSub('كيف أتوضّأ · أصلّي · أغتسل · أصوم');
  $$('#tasbih-mode-seg button').forEach(b=> b.classList.toggle('on', b.dataset.t===mode));
  const mb=$$('#tasbih-mode-seg button').find(b=>b.dataset.t===mode);
  if(mb){
    $('#tasbih-mode-name').textContent=mb.textContent.trim();
    $('#tasbih-mode-ic').innerHTML=mb.querySelector('svg').outerHTML;
  }
  if(quiz) qzHome();
  if(fiqh) openFiqh();
}
$$('#tasbih-mode-seg button').forEach(b=> b.addEventListener('click', ()=>{ vibrate(6); applyTasbihMode(b.dataset.t); }));
$('#tasbih-mode-btn').addEventListener('click', ()=>{
  vibrate(6);
  openLabelOverlay($$('#tasbih-mode-seg button').map(b=>({id:b.dataset.t,label:b.textContent.trim(),ic:(b.querySelector('svg')||{}).outerHTML})),
    $$('#tasbih-mode-seg button').find(b=>b.classList.contains('on'))?.dataset.t,
    id=>{ closeSuraOverlay(); if(id!==navMode()) navPush(navHere()); applyTasbihMode(id); }, 'اختر القسم');
});
(function(){ const b=$('#tasbih-mode-seg button.on'); if(b){ $('#tasbih-mode-name').textContent=b.textContent.trim(); $('#tasbih-mode-ic').innerHTML=b.querySelector('svg').outerHTML; } })();

/* ==================== تفسير الآية (التفسير الميسّر — حفص) ==================== */
let __tafsirLoading=null;
function loadTafsir(){
  if(window.TAFSIR) return Promise.resolve(true);
  if(__tafsirLoading) return __tafsirLoading;
  __tafsirLoading=new Promise(res=>{
    const s=document.createElement('script');
    s.src='tafsir.js';
    s.onload=()=>res(!!window.TAFSIR);
    s.onerror=()=>{ __tafsirLoading=null; res(false); };
    document.head.appendChild(s);
  });
  return __tafsirLoading;
}
function closeTafsir(){
  $('#tafsir-overlay').classList.remove('show');
  const sel=document.querySelector('.aya-t.tsel'); if(sel) sel.classList.remove('tsel');
}
async function openTafsir(ai, col){
  if(!WIRD || isNaN(ai)) return;
  const ov=$('#tafsir-overlay'), body=$('#tafsir-body'); if(!ov||!body) return;
  const si=suraOf(ai), no=ai-WIRD.sur[si].i+1;
  $('#tafsir-title').textContent='سورة '+WIRD.sur[si].n+' — آية '+AR(no);
  ov.classList.add('show'); body.scrollTop=0;
  const aya='<div class="t-aya">'+qAya(ai,WIRD.a[ai].t)+'</div>';
  /* في المصحف الملوّن تظهر الآيةُ في النافذة ملوّنةً وبخطّ المصحف نفسِه (أمرٌ من فريد، 28 ديسمبر 2026)؛ والمشاركةُ بالآية المعتادة */
  const ayaV=()=>{ const r=tjOn() && tjData() && hzTjHtml(mAya(ai,WIRD.a[ai].t), ai, tjData()); return r ? '<div class="t-aya tjc'+(nstOn()?' nst':'')+'">'+r.html+'</div>' : aya; };
  body.innerHTML=ayaV()+'<div class="t-note">…جارٍ تحميل التفسير</div>';
  const ok=await loadTafsir();
  if(!ov.classList.contains('show')) return;           // أُغلقت أثناء التحميل
  // التفسير مرقّم بعدّ حفص (الكوفي)؛ في ورش (العدّ المدني) نمرّ عبر خريطة المطابقة
  let idx=[ai];
  if(settings.riwaya==='warsh'){
    const m = window.TAFSIR_W2H ? window.TAFSIR_W2H[ai] : null;
    if(m==null) idx=[];
    else if(Array.isArray(m)){ idx=[]; for(let k=m[0];k<=m[1];k++) idx.push(k); }
    else idx=[m];
  }
  const seen=new Set();
  const t = ok && window.TAFSIR
    ? idx.map(k=>window.TAFSIR[k]||'').filter(x=>{ if(!x||seen.has(x)) return false; seen.add(x); return true; }).join('\n\n')
    : '';
  let main='';
  if(t){
    // الآية الأولى من كل سورة تسبقها «تسمية السورة ومقاصدها» ثم علامة [التفسير]
    const k=t.indexOf('[التفسير]');
    if(k>-1){
      const intro=t.slice(0,k).trim(), rest=t.slice(k+9).trim();
      if(intro) main+='<div class="t-intro">'+escapeHtml(intro)+'</div>';
      main+='<div class="t-txt">'+escapeHtml(rest)+'</div>';
    } else main='<div class="t-txt">'+escapeHtml(t)+'</div>';
    main+='<div class="t-src"><span class="lbl">المصدر</span> التفسير الميسّر — مجمع الملك فهد لطباعة المصحف الشريف</div>';
  } else {
    main='<div class="t-note">'+(ok?'لا يوجد تفسير لهذه الآية.':'تعذّر تحميل التفسير — تحقّق من الإنترنت ثم أعِد المحاولة.')+'</div>';
  }
  let simHtml='';
  try{ if(settings.mutash===true && await loadMutash()) simHtml=similarHtml(ai); }catch(e){}
  if(!ov.classList.contains('show')) return;
  const tj = tjOn() ? await tjAyaHtml(ai, col) : '';
  if(!ov.classList.contains('show')) return;
  body.innerHTML = ayaV() + tj + main + simHtml +
    '<div class="fq-share"><button class="share-btn" id="tf-share-btn">'+SHARE_IC+'شارِك الآية وتفسيرها</button></div>'+
    '<div class="fq-share"><button class="share-btn" id="tf-hifz-btn">'+HZ_IC+'تحفيظ هذه الآية (تكرار)</button></div>';
  const jb=$('#tj-aya-btn');
  if(jb) jb.addEventListener('click', ()=>{ vibrate(6); const on=settings.tjAya!==true; settings.tjAya=on; saveSettings(); jb.setAttribute('aria-expanded', on); jb.parentNode.classList.toggle('open', on);
    if(on){ const y=jb.getBoundingClientRect().top-body.getBoundingClientRect().top; if(y>body.clientHeight*.4) body.scrollBy({top:y-10, behavior:'smooth'}); } });
  const ab=$('#tj-aya-all'); if(ab) ab.addEventListener('click', ()=>{ vibrate(6); tjLegend(); });
  const hb=$('#tf-hifz-btn');
  if(hb) hb.addEventListener('click', ()=>{ vibrate(6); closeTafsir(); openHifz(ai); });
  const sb=$('#tf-share-btn');
  if(sb) sb.addEventListener('click', ()=>{
    vibrate(6);
    openShareSheet(()=> aya + main, 'سورة '+WIRD.sur[si].n+' — آية '+AR(no), null, 'salaty-aya',
      {url:shareUrl({go:'aya', r:curRiw(), ai}), text:'آيةٌ من سورة '+WIRD.sur[si].n+' (الآية '+AR(no)+') مع تفسيرها الميسّر.'});
  });
}
function wirdFirstBusy(){
  if($('#wird-body').dataset.mode!=='first') return false;
  showToast(uiLang()==='fr'?'Un instant, le Coran finit de se charger…':uiLang()==='en'?'One moment, the Quran is finishing loading…':'لحظةً، يكتمل تحميلُ المصحف…', 1800);
  return true;
}
document.addEventListener('click', e=>{
  const t=e.target.closest('.aya-t'); if(!t) return;
  if(wirdFirstBusy()) return;
  /* قراءةٌ خالصة: اللمسةُ الأولى تُظهر الأدوات فقط، والتفسيرُ بلمسةٍ والأدواتُ ظاهرة */
  if(document.body.classList.contains('qr-auto') && !window.__qrHad) return;   // اللمسةُ الأولى تُظهر الأدوات فقط
  const ai=parseInt(t.dataset.tai); if(isNaN(ai)) return;
  const old=document.querySelector('.aya-t.tsel'); if(old) old.classList.remove('tsel');
  t.classList.add('tsel');
  const cl=e.target.closest('.tj'), cm=cl && /\btj-(\w+)/.exec(cl.className);
  vibrate(6); openTafsir(ai, cm ? cm[1] : null);
});
$('#tafsir-close') && $('#tafsir-close').addEventListener('click', closeTafsir);
$('#tafsir-overlay') && $('#tafsir-overlay').addEventListener('click', e=>{ if(e.target.id==='tafsir-overlay') closeTafsir(); });


/* ==================== التحفيظ (حفص) ====================
   نصٌّ صوتيٌّ لكل آيةٍ على حدة من everyayah.com، فيكون قصُّ الصوت عند حدّ الآية بالضبط — وهو ما لا يتيحه ملفُّ السورة
   الكاملة (أوقاتُ الآيات فيه تقديريّة). تُختار آيةٌ أو مقطعٌ من سورةٍ واحدة، ثم نمطُ التكرار والسرعة والفاصل. */
const HZ_IC='<svg class="gh-ic" viewBox="0 0 24 24"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>';
const HZ_PLAY_IC='<svg class="gh-ic" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M8 5v14l11-7z"/></svg>';
const HZ_PAUSE_IC='<svg class="gh-ic" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const HZ_RECS=[
  { id:'ghamdi',   name:'سعد الغامدي',          dir:'Ghamadi_40kbps' },
  { id:'minshawi', name:'محمد صدّيق المنشاوي',   dir:'Minshawy_Murattal_128kbps' },
  { id:'shur',     name:'سعود الشريم',          dir:'Saood_ash-Shuraym_128kbps' },
  { id:'maher',    name:'ماهر المعيقلي',         dir:'MaherAlMuaiqly128kbps' },
  { id:'husary',   name:'محمود خليل الحصري',    dir:'Husary_128kbps' },
  { id:'sudais',   name:'عبد الرحمن السديس',     dir:'Abdurrahmaan_As-Sudais_192kbps' },
  { id:'alafasy',  name:'مشاري العفاسي',        dir:'Alafasy_128kbps' }
];
const HZ_DEF={ rv:3, rr:1, mode:'verse', speed:1, gap:'len', rec:'ghamdi', echo:'off', riw:'hafs' };
/* التحفيظ بورش (أمرٌ من فريد، 16 أكتوبر 2026): تلاواتٌ كاملةٌ بورش من mp3quran (القزابري، الكوشي، ياسين الجزائري، الحصري)،
   تُقتطَع آيةً آية بتوقيت mp3quran المعلَن (hifz_warsh.js، يُولَّد بـ tools/build-hifz-warsh.py ولا يُكتب فيه قارئٌ إلا إذا طابق
   ترقيمُه مصحفَ ورش في التطبيق في السور كلّها). يُشغَّل الملفُّ بمقطعٍ زمنيّ (#t=بداية,نهاية) فيقف المتصفّحُ عند حدّ الآية.
   لا «ردِّد وقارِن» بورش حتى يُسمَع ويُتحقَّق منه. */
const HZ_WREC_IDS=['qazabri','koshi','yassin','husaryw'];
const __hzWTc={};
function hzWTime(rid, sNum, no){
  const k=rid+':'+sNum; let arr=__hzWTc[k];
  if(!arr){
    const W=window.HZ_WT && HZ_WT[rid]; if(!W) return null;
    arr=[]; let prev=0;
    W.t.split('|')[sNum-1].split(',').forEach(p=>{ const q=p.split(':'), a=prev+(+q[0]), b=a+(+q[1]); arr.push([a/100,b/100]); prev=b; });
    __hzWTc[k]=arr;
  }
  return arr[no-1]||null;
}
function hzWrecId(c){ const id=c&&c.wrec; return HZ_WREC_IDS.includes(id)?id:HZ_WREC_IDS[0]; }
/* ثلاثُ طرائقَ جاهزةٌ تكفي أكثرَ الناس؛ والتفصيلُ لمن أراده تحت «خيارات متقدّمة» */
const HZ_PRESETS=[
  { id:'learn',  n:'تلقين',  d:'كلُّ آيةٍ 3 مرّات مع وقفةٍ لتردّدها أنت، ثم التي بعدها', c:{ rv:3, rr:1, mode:'verse',      gap:'len', speed:1, echo:'off' } },
  { id:'echo',   n:'ردِّد وقارِن', d:'تسمع الآية ثم تردّدها، فيُسجَّل صوتُك ويُعاد عليك لتقارنه بالقارئ، ثم تقرّر الانتقال', c:{ rv:1, rr:1, mode:'verse', gap:'0', speed:1, echo:'gate' } },
  { id:'build',  n:'تثبيت الحفظ',  d:'تُعيد ما حفظتَه ثم تُضيف إليه آيةً جديدةً في كلّ مرّة', c:{ rv:1, rr:1, mode:'cumulative', gap:'0',   speed:1, echo:'off' } },
  { id:'review', n:'مراجعة', d:'المقطعُ كلُّه 3 دوراتٍ متتاليةٍ بلا وقفة',                  c:{ rv:1, rr:3, mode:'verse',      gap:'0',   speed:1, echo:'off' } },
];
let __hzAdvOpen=false;
let __hz=null, __hzSel=null;
function hzCfg(){ const c=Object.assign({}, HZ_DEF, settings.hifz||{}); if(!(settings.hifz&&settings.hifz.riw)) c.riw=(settings.riwaya==='hafs')?'hafs':'warsh'; return c; }   // الروايةُ الافتراضيّةُ للتحفيظ روايةُ مصحف المستخدم (ورش افتراضًا)
function hzRec(c){ if(c&&c.riw==='warsh'){ const id=hzWrecId(c), W=window.HZ_WT&&HZ_WT[id]; return { id, name:W?W.name:'', timed:true }; } return HZ_RECS.find(r=>r.id===c.rec) || HZ_RECS[0]; }
function hzNo(n){ return String(n).padStart(3,'0'); }
/* بياناتُ حفص (أرقامُ السور وعددُ الآيات) مستقلّةٌ عن الرواية المعروضة، فيعمل التحفيظ من صفحة الاستماع أيًّا كانت الرواية */
const HZD=()=>{ const c=(__hz&&__hz.c)||hzCfg(); return (c.riw==='warsh' && window.WIRD_WARSH) ? window.WIRD_WARSH : window.WIRD_HAFS; };
async function hzLoad(riw){
  if(!window.WIRD_HAFS){ try{ await loadScript('wird_hafs.js'); }catch(e){} }
  if((riw||hzCfg().riw)!=='warsh' && hzCfg().tj==='on' && !window.HZ_TJ){ try{ await loadScript('tajweed_hafs.js'); }catch(e){} }
  if((riw||hzCfg().riw)==='warsh'){
    if(!window.WIRD_WARSH){ try{ await loadScript('wird_warsh.js'); }catch(e){} }
    if(!window.HZ_WT){ try{ await loadScript('hifz_warsh.js'); }catch(e){} }
  }
  return HZD();
}
function hzUrl(c, si, no){
  if(c&&c.riw==='warsh'){ const id=hzWrecId(c), sNum=HZD().sur[si].s, t=hzWTime(id,sNum,no); return HZ_WT[id].folder+hzNo(sNum)+'.mp3'+(t?'#t='+t[0].toFixed(2)+','+t[1].toFixed(2):''); }
  return 'https://everyayah.com/data/'+hzRec(c).dir+'/'+hzNo(HZD().sur[si].s)+hzNo(no)+'.mp3'; }
function hzCount(si){ const D=HZD(), end=(si+1<D.sur.length)? D.sur[si+1].i : D.a.length; return end-D.sur[si].i; }

async function openHifz(ai){
  if(!WIRD || isNaN(ai)) return;
  settings.hifz=Object.assign(hzCfg(),{riw: settings.riwaya==='warsh'?'warsh':'hafs'}); saveSettings();   // التحفيظُ من المصحف بروايته
  if(!(await hzLoad())) return;
  const si=suraOf(ai), no=ai-WIRD.sur[si].i+1;
  __hzSel={ si, from:no, to:no };
  renderHifzForm($('#hifz-body'), false, ()=>closeHifz());
  $('#hifz-overlay').classList.add('show');
}
function closeHifz(){ $('#hifz-overlay').classList.remove('show'); }
function renderHifzForm(body, picker, afterStart){
  if(!body || !__hzSel || !HZD()) return;
  const c=hzCfg(), t=__hzSel, n=hzCount(t.si), again=()=>renderHifzForm(body, picker, afterStart);
  if(!picker) $('#hifz-title').textContent='تحفيظ — سورة '+HZD().sur[t.si].n;
  const isPre=pr=>Object.keys(pr.c).every(k=>String(c[k])===String(pr.c[k]));
  const chips=(key, list, cur)=>'<div class="hz-chips" data-k="'+key+'">'+list.map(([v,l])=>'<button data-v="'+v+'"'+(String(cur)===String(v)?' class="on"':'')+'>'+l+'</button>').join('')+'</div>';
  body.innerHTML=
    '<div class="hz-row"><div class="hz-lbl">الرواية</div>'+chips('riw',[['hafs','حفص'],['warsh','ورش']],c.riw==='warsh'?'warsh':'hafs')+
      (c.riw!=='warsh'?'<div class="hz-lbl" style="margin-top:10px">تلوين التجويد في نصّ الآية</div>'+chips('tj',[['off','بلا تلوين'],['on','ملوَّن']],c.tj==='on'?'on':'off')+'<div class="hz-hint">ألوانُ «المصحف الملوّن» نفسُها. الأحكامُ من مشروع Quran Tajweed (quran.ws، رخصة CC BY 4.0، حقوق Quranpedia)، ولا يغني عن معلّم.</div>':'<div class="hz-hint">تلوينُ التجويد لحفص فقط حاليًّا، حتى نجد مصدرًا موثوقًا لورش.</div>')+
      (c.riw==='warsh'?'<div class="hz-hint">تلاوةٌ كاملةٌ بورش تُقتطَع آيةً آية بتوقيت mp3quran، وترقيمُها ترقيمُ مصحف ورش في التطبيق.</div>':'')+'</div>'+
    (picker?'<div class="hz-row"><div class="hz-lbl">السورة</div><button class="hz-sura" id="hz-sura" type="button"><span>'+HZD().sur[t.si].n+'</span><span class="chv"></span></button></div>':'')+
    '<div class="hz-row"><div class="hz-lbl">المقطع</div><div class="hz-range">'+
      '<div class="hz-step"><button data-st="from-10" class="ten" aria-label="الآية الأولى: ناقص 10">−10</button><button data-st="from-" aria-label="الآية الأولى: ناقص 1">−</button><span>من <input class="hz-num" data-k="from" aria-label="من الآية" type="text" lang="en" dir="ltr" inputmode="numeric" pattern="[0-9]*" value="'+AR(t.from)+'"></span><button data-st="from+" aria-label="الآية الأولى: زائد 1">+</button><button data-st="from+10" class="ten" aria-label="الآية الأولى: زائد 10">+10</button></div>'+
      '<div class="hz-step"><button data-st="to-10" class="ten" aria-label="الآية الأخيرة: ناقص 10">−10</button><button data-st="to-" aria-label="الآية الأخيرة: ناقص 1">−</button><span>إلى <input class="hz-num" data-k="to" aria-label="إلى الآية" type="text" lang="en" dir="ltr" inputmode="numeric" pattern="[0-9]*" value="'+AR(t.to)+'"></span><button data-st="to+" aria-label="الآية الأخيرة: زائد 1">+</button><button data-st="to+10" class="ten" aria-label="الآية الأخيرة: زائد 10">+10</button></div>'+
    '</div></div>'+
    '<div class="hz-row"><div class="hz-lbl">طريقة التحفيظ</div><div class="hz-presets">'+
      HZ_PRESETS.map(pr=>'<button type="button" class="hz-pre'+(isPre(pr)?' on':'')+'" data-p="'+pr.id+'"><b>'+pr.n+'</b><small>'+pr.d+'</small></button>').join('')+
    '</div>'+(HZ_PRESETS.some(isPre)?'':'<div class="hz-hint">إعدادٌ مخصّص (من «خيارات متقدّمة»)</div>')+'</div>'+
    (c.riw==='warsh'?'<div class="hz-row"><div class="hz-lbl">القارئ</div><div class="selectwrap hz-sel"><select id="hz-wrec">'+HZ_WREC_IDS.map(id=>'<option value="'+id+'"'+(id===hzWrecId(c)?' selected':'')+'>'+((window.HZ_WT&&HZ_WT[id]&&HZ_WT[id].name)||id)+'</option>').join('')+'</select></div></div>':'<div class="hz-row"><div class="hz-lbl">القارئ</div><div class="selectwrap hz-sel"><select id="hz-rec">'+HZ_RECS.map(r=>'<option value="'+r.id+'"'+(r.id===c.rec?' selected':'')+'>'+r.name+'</option>').join('')+'</select></div></div>')+
    '<button class="hz-go" id="hz-go">'+(({learn:'ابدأ التلقين',echo:'ابدأ ردِّد وقارِن',build:'ابدأ تثبيت الحفظ',review:'ابدأ المراجعة'})[(HZ_PRESETS.find(isPre)||{}).id]||'ابدأ التحفيظ')+'</button>'+
    ('<button class="hz-go hz-soft" id="hz-rev">أضِف هذا المقطع إلى «مراجعة الحفظ»</button>')+
    '<details class="hz-adv" id="hz-adv"'+(__hzAdvOpen?' open':'')+'><summary>خيارات متقدّمة</summary>'+
      '<div class="hz-row"><div class="hz-lbl">تكرار كلّ آية</div>'+chips('rv',[[1,'1'],[2,'2'],[3,'3'],[5,'5'],[7,'7'],[10,'10']],c.rv)+'</div>'+
      '<div class="hz-row"><div class="hz-lbl">تكرار المقطع كلِّه</div>'+chips('rr',[[1,'مرّة'],[2,'مرّتان'],[3,'3'],[5,'5'],[10,'10'],[0,'بلا حدّ']],c.rr)+'</div>'+
      '<div class="hz-row"><div class="hz-lbl">طريقة التكرار</div>'+chips('mode',[['verse','كلُّ آية ثمّ التي بعدها'],['cumulative','تراكميّ: 1 ثم 1+2 ثم 1+2+3…']],c.mode)+
        '<div class="hz-hint">التراكميّ أنفعُ للحفظ: تُعيد ما حفظتَه ثم تُضيف آيةً جديدة.</div></div>'+
      '<div class="hz-row"><div class="hz-lbl">السرعة</div>'+chips('speed',[[0.75,'0.75×'],[1,'1×'],[1.25,'1.25×']],c.speed)+'</div>'+
      ('<div class="hz-row"><div class="hz-lbl">ردِّد وقارِن</div>'+chips('echo',[['off','بلا'],['rec','يُسمِعني قراءتي'],['gate','ويسألني قبل الانتقال']],c.echo)+
        '<div class="hz-hint">يستعمل هذا الوضعُ الميكروفونَ، وفقط حين يكون التطبيقُ مفتوحًا أمامك وهذا الوضعُ يعمل؛ فيتوقّف حين تُنهي التحفيظ أو تغادر التطبيق. يُسجَّل صوتُك على هاتفك فقط ثم يُحذف، ولا يُرسَل إلى أحد. ولا يحكم التطبيقُ على جودة التجويد: يتحقّق فقط أنك ردّدت، وأنت من تقارن وتقرّر. يساعدك هذا على التدريب بين دروسك، ولا يغني عن معلّمٍ يسمع قراءتك ويصحّحها.</div></div>')+
      '<div class="hz-row"><div class="hz-lbl">وقفةٌ صامتةٌ بعد كلّ آية</div>'+chips('gap',[['0','بلا وقفة'],['1','ثانية'],['2','ثانيتان'],['len','بمدّة الآية (لتردِّد أنت)']],c.gap)+'</div>'+
    '</details>'+
    '<div class="hz-hint">'+(c.riw==='warsh'?'يحتاج إنترنت: تُجلَب التلاوةُ من mp3quran.net. الصوتُ برواية ورش.':'يحتاج إنترنت: تُجلَب تلاوةُ كلّ آية من everyayah.com. الصوتُ برواية حفص.')+'</div>';
  /* ترويسةُ التحفيظ بطراز المسبحة والاختبار (طلبُ فريد، 18 ديسمبر 2026) — في صفحة «الاستماع» وحدَها */
  if(picker){ try{
    const rev=store.get('az_hifzrev',[])||[], tk=new Date(), td=tk.getFullYear()+'-'+String(tk.getMonth()+1).padStart(2,'0')+'-'+String(tk.getDate()).padStart(2,'0');
    const due=rev.filter(x=>x.due<=td).length;
    body.insertAdjacentHTML('afterbegin','<div class="qz-hero ls-hero hz-hero"><div class="qz-hero-t">التحفيظ</div>'+
      '<div class="qz-hero-d">سورة '+HZD().sur[t.si].n+' · من الآية '+AR(t.from)+' إلى '+AR(t.to)+' · رواية '+(c.riw==='warsh'?'ورش':'حفص')+'</div>'+
      '<div class="qz-kpis"><div><b>'+AR(Math.max(0,t.to-t.from+1))+'</b><span>آيات المقطع</span></div>'+
      '<div><b>'+AR(c.rv)+'</b><span>تكرار الآية</span></div>'+
      '<div><b>'+AR(rev.length)+'</b><span>في المراجعة</span></div>'+
      '<div><b>'+AR(due)+'</b><span>تُراجَع اليوم</span></div></div></div>');
  }catch(e){} }
  body.querySelectorAll('.hz-pre').forEach(b=> b.addEventListener('click', ()=>{
    const pr=HZ_PRESETS.find(x=>x.id===b.dataset.p); if(!pr) return;
    settings.hifz=Object.assign(hzCfg(), pr.c); saveSettings(); vibrate(5); again();
  }));
  const ws=$('#hz-wrec'); if(ws) ws.addEventListener('change', ()=>{ settings.hifz=Object.assign(hzCfg(),{wrec:ws.value}); saveSettings(); vibrate(5); });
  const rs=$('#hz-rec'); if(rs) rs.addEventListener('change', ()=>{ settings.hifz=Object.assign(hzCfg(),{rec:rs.value}); saveSettings(); vibrate(5); });
  const adv=$('#hz-adv'); if(adv) adv.addEventListener('toggle', ()=>{ __hzAdvOpen=adv.open; });
  body.querySelectorAll('.hz-chips').forEach(g=> g.addEventListener('click', e=>{
    const b=e.target.closest('button'); if(!b) return;
    const k=g.dataset.k; let v=b.dataset.v;
    if(k==='rv'||k==='rr') v=parseInt(v,10); else if(k==='speed') v=parseFloat(v);
    if(k==='riw'){
      hzStop(true);
      const patch={ riw:v };
      settings.hifz=Object.assign(hzCfg(),patch); saveSettings(); vibrate(5);
      (async()=>{
        await hzLoad();
        t.from=1; t.to=hzCount(t.si);   // عددُ الآيات يختلف بين الروايتين: نعود إلى السورة كلِّها
        again();
      })();
      return;
    }
    settings.hifz=Object.assign(hzCfg(),{[k]:v}); saveSettings(); vibrate(5);
    if(k==='tj'){ hzLoad().then(()=>{ again(); hzAyaPaint(); }); return; }
    again();
  }));
  body.querySelectorAll('[data-st]').forEach(b=> b.addEventListener('click', ()=>{
    const st=b.dataset.st; vibrate(5);
    const m=/^(from|to)([+-])(10)?$/.exec(st), d=(m[2]==='+'?1:-1)*(m[3]?10:1);
    t[m[1]]=Math.min(n,Math.max(1,t[m[1]]+d));
    if(t.to<t.from){ if(st.startsWith('from')) t.to=t.from; else t.from=t.to; }
    again();
  }));
  body.querySelectorAll('.hz-num').forEach(inp=>{
    inp.addEventListener('input', ()=>{ const v=inp.value.replace(/[\u0660-\u0669\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)%16)); if(v!==inp.value) inp.value=v; });
    inp.addEventListener('focus', ()=>{ try{ inp.select(); }catch(e){} });
    const apply=()=>{
      const k=inp.dataset.k, raw=inp.value.replace(/[\u0660-\u0669\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)%16)).replace(/\D/g,'');
      let v=parseInt(raw,10); if(isNaN(v)){ again(); return; }
      v=Math.min(n,Math.max(1,v)); t[k]=v;
      if(t.to<t.from){ if(k==='from') t.to=t.from; else t.from=t.to; }
      again();
    };
    inp.addEventListener('change', apply);
    inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); } });
  });
  const sb=$('#hz-sura');
  if(sb) sb.addEventListener('click', ()=>{ vibrate(6); openSuraOverlay(t.si, si=>{ closeSuraOverlay(); __hzSel={ si, from:1, to:hzCount(si) }; again(); }, 'اختر السورة'); });
  $('#hz-go').addEventListener('click', ()=>{ vibrate(8); afterStart && afterStart(); hzStart(t.si, t.from, t.to, hzCfg()); });
  if($('#hz-rev')) $('#hz-rev').addEventListener('click', async()=>{ vibrate(6); if(await loadTools()) SalTools.addReview(t.si, t.from, t.to, { riw:hzCfg().riw, wrec:hzCfg().wrec }); });
}

/* خطّةُ التشغيل: قائمةٌ بالآيات بحسب النمط (دورةٌ واحدة، وتُكرَّر دوراتٍ بحسب «تكرار المقطع») */
function hzPlan(c, from, to){
  const items=[];
  const push=(no,r,rt)=>items.push({ no, r, rt });
  if(c.mode==='cumulative'){
    for(let k=from;k<=to;k++) for(let r=1;r<=c.rv;r++) for(let j=from;j<=k;j++) push(j,r,c.rv);
  } else {
    for(let k=from;k<=to;k++) for(let r=1;r<=c.rv;r++) push(k,r,c.rv);
  }
  return items;
}
function hzStart(si, from, to, c){
  if(!HZD()) return;
  try{ const r=$('#reciter-audio'); if(__lsNow) stopReciter(); else if(r && !r.paused){ setWantPlay(false); r.pause(); } }catch(e){}
  try{ stopAutoRead(); }catch(e){}
  hzStop(true);
  __hz={ si, from, to, c, items:hzPlan(c,from,to), i:0, cycle:1, paused:false, timer:null, tries:0 };
  const a=$('#hifz-audio');
  a.onended=hzVerseDone; a.onerror=hzError;
  /* ورش: الملفُّ سورةٌ كاملة، فنهايةُ الآية وقفةٌ عند حدّها (لا ended) */
  a.onpause=()=>{ const h=__hz; if(!h||h.paused||h.c.riw!=='warsh') return; const it=hzCur(), t=it&&hzWTime(hzWrecId(h.c),HZD().sur[h.si].s,it.no); if(t && a.currentTime>=t[1]-0.3) hzVerseDone(); };
  a.ontimeupdate=()=>{ const h=__hz; if(!h||h.paused||h.c.riw!=='warsh'||a.paused) return; const it=hzCur(), t=it&&hzWTime(hzWrecId(h.c),HZD().sur[h.si].s,it.no); if(t && a.currentTime>=t[1]) a.pause(); };
  $('#hifz-pill').classList.add('show');
  hzMediaSession();
  hzPlayCurrent();
}
function hzCur(){ return __hz && __hz.items[__hz.i]; }
function hzVerseDur(h){ const a=$('#hifz-audio'); if(h&&h.c.riw==='warsh'){ const it=hzCur(), t=it&&hzWTime(hzWrecId(h.c),HZD().sur[h.si].s,it.no); if(t) return t[1]-t[0]; } return a.duration||0; }
function hzVerseDone(){ const h=__hz; if(!h||h._done) return; h._done=true; hzAfterVerse(); }
function hzPlayCurrent(){
  const h=__hz; if(!h) return; const it=hzCur(), a=$('#hifz-audio');
  clearTimeout(h.timer); h._done=false;
  a.src=hzUrl(h.c, h.si, it.no); a.playbackRate=h.c.speed;
  a.play().then(()=>{ h.tries=0; }).catch(()=>{ if(!h.paused) hzError(); });
  hzUi();
  // نُحضِّر الآيةَ التي بعدها كي لا تتأخّر
  const nx=h.items[h.i+1]; if(nx && h.c.riw!=='warsh'){ try{ const pre=new Audio(); pre.preload='auto'; pre.src=hzUrl(h.c,h.si,nx.no); }catch(e){} }
}
/* ألوانُ «المصحف الملوّن» (حفص) على اصطلاح مصحف التجويد المطبوع: [الاسمُ القصير، نهاريّ، ليليّ، المعنى] — tools/build-tajweed-colors.py */
const HZ_TJ_META={
  lazim:['مدٌّ لازم','#9A1040','#EE6E9B','مدٌّ لازم: 6 حركاتٍ لزومًا'],
  wajib:['مدٌّ 4 أو 5','#F01533','#FF6275','مدٌّ متّصلٌ أو منفصلٌ أو صلةٌ كبرى: 4 أو 5 حركات'],
  jaiz:['مدٌّ عارض','#EC6A08','#FF9B4F','مدٌّ عارضٌ للسكون عند الوقف: 2 أو 4 أو 6 حركات'],
  two:['مدٌّ حركتان','#C08A00','#E8B830','مدٌّ حركتان: الألفُ والواوُ والياءُ الصغيرة (يُلوَّن معها حرفُها)'],
  ghunnah:['غنّة','#2F9A55','#6FD092','غنّةٌ حركتان: الإخفاءُ والإقلابُ والإدغامُ بغنّة، والنونُ والميمُ المشدّدتان'],
  qalqalah:['قلقلة','#0E9CE0','#4CC3FF','قلقلة: ق ط ب ج د إذا سكنت'],
  raa:['راءٌ مفخّمة','#264F86','#86AEF0','راءٌ مفخّمة'],
  grey:['لا يُنطق','#9A9899','#8C8A8B','ما لا يُنطق، أو أُدغم فيما بعده']
};
/* يلفّ أجزاءَ الآية بألوانها من tajweed_hafs.js («البداية:اللون+الطول»)؛ والنصُّ نفسُه لا يتغيّر حرفًا */
function hzTjHtml(t, ai, T){
  T=T||window.HZ_TJ; if(!T || T.v[ai]==null) return null;
  let out='', p=0; const seen=new Set();
  if(T.v[ai]) T.v[ai].split(',').forEach(r=>{
    const m=/^(\d+):(\d+)(?:\+(\d+))?$/.exec(r); if(!m) return;
    const a=+m[1], c=T.c[+m[2]], b=a+(+(m[3]||1)); if(a<p) return;
    out+=escapeHtml(t.slice(p,a))+'<span class="tj tj-'+c+'">'+escapeHtml(t.slice(a,b))+'</span>'; p=b; seen.add(c);
  });
  out+=escapeHtml(t.slice(p));
  const leg=Object.keys(HZ_TJ_META).filter(k=>seen.has(k)).map(k=>'<span><i class="tj-bg tj-'+k+'"></i>'+HZ_TJ_META[k][0]+'</span>').join('');
  return { html:out, legend:leg };
}
/* ════ المصحفُ الملوّن — حفص (طلبُ فريد، 23 ديسمبر 2026) ════
   صفٌّ مستقلٌّ في القائمة (settings.tjQ)؛ والمصحفُ العاديّ بلا تلوينٍ كما كان. تُلوَّن الصفحاتُ حين تقترب من الشاشة فلا يثقل الهاتف،
   واللونُ لا يغيّر حرفًا ولا موضعًا. */
function tjOn(){ return settings.tjQ===true && settings.riwaya!=='warsh'; }
let __tjIO=null;
function tjPaint(){
  const body=$('#wird-body'), on=tjOn();
  document.body.classList.toggle('tj-on', on);
  if(__tjIO){ __tjIO.disconnect(); __tjIO=null; }
  if(!on || !body) return;
  const T=nstOn() ? WIRD_NST.tj : window.HZ_TJ;
  if(!T){ loadScript('tajweed_hafs.js').then(()=>{ if(window.HZ_TJ) tjPaint(); }).catch(()=>{}); return; }
  const paint=pg=>{ if(pg.dataset.tj) return; pg.dataset.tj='1';
    pg.querySelectorAll('.aya-t').forEach(e=>{ const t=e.textContent, r=hzTjHtml(t, +e.dataset.tai, T); if(r) e.innerHTML=r.html; }); };
  const pages=body.querySelectorAll('.mushaf-pg');
  if(!('IntersectionObserver' in window)){ pages.forEach(paint); return; }
  __tjIO=new IntersectionObserver(es=> es.forEach(x=>{ if(x.isIntersecting){ paint(x.target); __tjIO && __tjIO.unobserve(x.target); } }), {rootMargin:'1800px 0px'});
  pages.forEach(pg=> __tjIO.observe(pg));
}
/* شرحُ الألوان بكلمات الآية نفسِها (طلبُ فريد، 28 ديسمبر 2026): الكلماتُ من نصّ المصحف المعروض حرفيًّا، والملوَّنُ فيها هذا اللونُ وحدَه */
const tjData=()=> nstOn() ? WIRD_NST.tj : window.HZ_TJ;
/* {لون: [كلمةٌ بلونها…]}؛ وإن كان الحكمُ في آخر الكلمة بسبب ما بعدها أُضيفت الكلمةُ التالية */
function tjWords(ai){
  const T=tjData(), t=mAya(ai, WIRD.a[ai].t), o={}; if(!T || !T.v[ai]) return o;
  const W=[]; t.replace(/[^\s\u00a0]+/g, (w,k)=>{ W.push([k,k+w.length]); return w; });
  T.v[ai].split(',').forEach(r=>{
    const m=/^(\d+):(\d+)(?:\+(\d+))?$/.exec(r); if(!m) return;
    const a=+m[1], b=a+(+(m[3]||1)), c=T.c[+m[2]], i=W.findIndex(w=> a>=w[0] && a<w[1]); if(i<0) return;
    const L=o[c]||(o[c]=[]), last=L[L.length-1];
    if(last && last.i===i){ last.r.push([a,b]); last.b=b; } else L.push({i, r:[[a,b]], b});
  });
  Object.keys(o).forEach(c=>{ o[c]=o[c].map(x=>{
    const [s,e]=W[x.i], nx=W[x.i+1]; let h='', p=s;
    x.r.forEach(([a,b])=>{ b=Math.min(b,e); h+=escapeHtml(t.slice(p,a))+'<span class="tj-'+c+'">'+escapeHtml(t.slice(a,b))+'</span>'; p=b; });
    h+=escapeHtml(t.slice(p,e));
    if(nx && /^(ghunnah|grey|wajib)$/.test(c) && !(c==='ghunnah' && t.slice(s,e).includes('\u0651',x.r[x.r.length-1][0]-s)) && !/[\u0621-\u064a\u066e-\u06d3]/.test(t.slice(x.b,e))) h+=' '+escapeHtml(t.slice(nx[0],nx[1]));
    return h;
  }).filter((h,k,A)=> A.indexOf(h)===k); });
  return o;
}
async function tjAyaHtml(ai, col){
  if(!tjData()){ try{ await loadScript('tajweed_hafs.js'); }catch(e){} }
  const o=tjWords(ai), ks=Object.keys(HZ_TJ_META).filter(k=>o[k]); if(!ks.length) return '';
  if(o[col]){ ks.splice(ks.indexOf(col),1); ks.unshift(col); }
  const on=settings.tjAya===true, MAX=6;
  return '<div class="tj-aya'+(on?' open':'')+'"><button class="tj-aya-btn" id="tj-aya-btn" type="button" aria-expanded="'+on+'">'+
    '<span class="tj-dots" aria-hidden="true">'+ks.slice(0,4).map(k=>'<i class="tj-bg tj-'+k+'"></i>').join('')+'</span><b>شرحُ ألوان هذه الآية</b><svg class="gh-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>'+
    '<div class="tj-aya-in">'+ks.map(k=>'<div class="tj-row"><i class="tj-bg tj-'+k+'"></i><div><p>'+HZ_TJ_META[k][3]+'</p>'+(k===col?'<em>اللونُ الذي لمستَه</em>':'')+
      '<div class="tj-ws" lang="ar" data-noi18n>'+o[k].slice(0,MAX).map(h=>'<span>'+h+'</span>').join('')+(o[k].length>MAX?'<small dir="ltr">+'+AR(o[k].length-MAX)+'</small>':'')+'</div></div></div>').join('')+
    '<button class="tj-aya-all" id="tj-aya-all" type="button">كلّ ألوان المصحف ومعانيها</button></div></div>';
}
/* مثالٌ لكلّ لونٍ في نافذة المعاني: فهرسُ الآية التي تُؤخَذ منها أوّلُ كلمةٍ بهذا اللون */
const TJ_EX={lazim:6, wajib:12, jaiz:4, two:3, ghunnah:12, qalqalah:10, raa:1, grey:3};
function tjLegend(){
  const p=uiDialog({t:'ألوان التجويد', x:'اللونُ وحدَه يُضاف، ونصُّ المصحف لا يتغيّر فيه حرف. وهذه الألوانُ تعينك ولا تغني عن معلّم.', ok:'فهمتُ', no:'المصحف بلا ألوان'});
  const P=$('#ui-dlg'); if(!P) return; P.classList.add('tj-dlg');
  const l=document.createElement('div'); l.className='tj-legend';
  const ex=k=>{ try{ return (tjWords(TJ_EX[k])[k]||[])[0]||''; }catch(e){ return ''; } };
  l.innerHTML=Object.keys(HZ_TJ_META).map(k=>'<div><i class="tj-bg tj-'+k+'"></i><span>'+HZ_TJ_META[k][3]+'</span>'+(ex(k)?'<span class="tj-ws" lang="ar" data-noi18n><span>'+ex(k)+'</span></span>':'')+'</div>').join('');
  P.querySelector('.at-txt').before(l);
  const tip=document.createElement('p'); tip.className='tj-tip'; tip.textContent='المس أيَّ آيةٍ ثم «شرحُ ألوان هذه الآية» لترى أحكامَها بكلماتها.'; l.after(tip);
  const no=P.querySelector('.at-next'); let off=false; no.addEventListener('click', ()=>{ off=true; }, true);
  p.then(()=>{ if(off){ settings.tjQ=false; saveSettings(); setQFont(true); } });
}
['#tj-bar','#tj-fab'].forEach(x=>{ const b=$(x); if(b) b.addEventListener('click', ()=>{ vibrate(6); tjLegend(); }); });
function hzAyaPaint(){
  const h=__hz, box=$('#hz-aya'); if(!box) return;
  const on=!!h && hzCfg().txt!==false; $('#hz-txt') && $('#hz-txt').classList.toggle('off', hzCfg().txt===false);
  if(!on){ box.classList.remove('show'); return; }
  const it=hzCur(), D=HZD(); if(!it||!D){ box.classList.remove('show'); return; }
  if(h.c.riw==='warsh' && KF_OK && !kfData('warsh') && !hzAyaPaint.kf){ hzAyaPaint.kf=1; loadKf('warsh').then(ok=>{ hzAyaPaint.kf=0; if(ok){ applyQFont(); hzAyaPaint(); } }); }   // التحفيظُ بورش والمصحفُ بحفص
  const ai=D.sur[h.si].i+it.no-1, row=D.a[ai]; if(!row){ box.classList.remove('show'); return; }
  let x=qAya(ai,row.t,h.c.riw==='warsh'?'warsh':'hafs'); if(h.c.riw==='warsh' && !warshNaskh() && settings.riwaya!=='warsh'){ try{ for(const [re,rep] of QWFIX) x=x.replace(re,rep); }catch(e){} }
  box.classList.toggle('w', h.c.riw==='warsh'); box.classList.toggle('h', h.c.riw!=='warsh');
  const tj=(h.c.riw!=='warsh' && hzCfg().tj==='on') ? hzTjHtml(row.t, ai) : null;
  box.innerHTML='<span class="n">'+escapeHtml(D.sur[h.si].n)+'</span><div class="wird-text"><span class="aya-t">'+(tj?tj.html:x)+'</span><span class="wird-num circ">'+AR(it.no)+'</span></div>'+(tj&&tj.legend?'<div class="hz-tjl">'+tj.legend+'</div>':'');
  box.classList.add('show'); box.scrollTop=0;
}
function hzUi(){
  const h=__hz; if(!h) return; const it=hzCur(); hzAyaPaint();
  $('#hz-info').textContent='آية '+AR(it.no)+' · '+AR(it.r)+'/'+AR(it.rt)+(h.c.rr!==1?' · دورة '+AR(h.cycle)+(h.c.rr?'/'+AR(h.c.rr):''):'');
  $('#hz-play').innerHTML = h.paused ? HZ_PLAY_IC : HZ_PAUSE_IC;
  document.querySelectorAll('.aya-t.hifz-live').forEach(x=>x.classList.remove('hifz-live'));
  const ai=HZD().sur[h.si].i+it.no-1;
  const el=(settings.riwaya==='hafs' && h.c.riw!=='warsh') ? document.querySelector('#wird-body .aya-t[data-tai="'+ai+'"]') : null;
  if(el){
    el.classList.add('hifz-live');
    if($('#s-wird').classList.contains('active')){
      const r=el.getBoundingClientRect();
      if(r.top<110 || r.bottom>window.innerHeight-150) scrollToAya(ai, true);
    }
  }
}
function hzAfterVerse(){
  const h=__hz; if(!h || h.paused) return;
  const a=$('#hifz-audio');
  if(h.c.echo && h.c.echo!=='off' && !h.echoOff){ hzEcho(h); return; }
  const gap = h.c.gap==='len' ? Math.round((hzVerseDur(h)||2)*1000/(h.c.speed||1)) : (parseFloat(h.c.gap)||0)*1000;
  if(gap>0) h.timer=setTimeout(hzNext, gap); else hzNext();
}

/* ===== ردِّد وقارِن =====
   بعد أن يتلو القارئُ الآية: نسجّل ترديدَ المستخدم على جهازه (لا يُرسَل ولا يُحفظ)، ثم نُسمِعه تسجيلَه ليقارنه بالقارئ،
   وفي وضع «يسألني» لا ننتقل إلى الآية التالية حتى يضغط «أحسنتُ — التالية»؛ أو «أعد الآية» فنعيدها.
   التحقّقُ الآليُّ الوحيد: هل سُمِع صوتٌ يكفي؟ فإن لم يُسمَع شيءٌ أعدنا الآيةَ (حتى 3 مرّاتٍ ثم ننتقل كيلا يعلق). لا نحكم على التجويد. */
let __hzMic=null;
/* الميكروفون لا يبقى مفتوحًا والتطبيقُ في الخلفية: عند المغادرة نُنهي التسجيلَ ونحرّره ونوقف التحفيظ مؤقّتًا */
document.addEventListener('visibilitychange', ()=>{
  if(document.visibilityState!=='hidden' || !__hz || !(__hz.c.echo && __hz.c.echo!=='off')) return;
  hzEchoAbort(__hz); hzMicRelease(); if(!__hz.paused) hzToggle();
});
let __hzMicErr='';
async function hzMicGet(){
  if(__hzMic) return __hzMic;
  __hzMicErr='';
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder==='undefined'){ __hzMicErr='Unsupported'; return null; }
  /* أوّلُ طلبٍ قد يسبق منحَ إذن أندرويد (يظهر السؤالُ ثم يُمنَح): نُعيد المحاولةَ مرّةً بعد قليل */
  for(let k=0;k<2;k++){
    try{
      const stream=await navigator.mediaDevices.getUserMedia({ audio:{ echoCancellation:true, noiseSuppression:true } });
      const AC=window.AudioContext||window.webkitAudioContext; const ctx=new AC(); const src=ctx.createMediaStreamSource(stream);
      const an=ctx.createAnalyser(); an.fftSize=1024; src.connect(an);
      __hzMic={ stream, ctx, an };
      return __hzMic;
    }catch(e){ __hzMicErr=(e&&e.name)||'Error'; if(k===0) await new Promise(r=>setTimeout(r,700)); }
  }
  return null;
}
function hzMicRelease(){
  const m=__hzMic; __hzMic=null; if(!m) return;
  try{ m.stream.getTracks().forEach(t=>t.stop()); }catch(e){} try{ m.ctx.close(); }catch(e){}
}
function hzEchoShow(msg, opt){
  opt=opt||{}; $('#hz-e-msg').textContent=msg||'';
  $('#hz-e-bar').classList.toggle('on', !!opt.bar); if(!opt.bar) $('#hz-e-lvl').style.width='0';
  const bx=$('#hz-e-btns'); bx.textContent='';
  (opt.btns||[]).forEach(b=>{ const e=document.createElement('button'); e.type='button'; e.textContent=b.t; if(b.pri) e.className='pri'; e.addEventListener('click', ()=>{ vibrate(6); b.f(); }); bx.appendChild(e); });
  $('#hz-echo').classList.add('show');
}
function hzEchoHide(){ $('#hz-echo').classList.remove('show'); }
function hzEchoAbort(h){
  if(h) h.echoTok=(h.echoTok||0)+1;                    // يُبطل أيَّ مسارٍ ترديدٍ معلَّقٍ فلا يكمل بعد التخطّي أو التنقّل
  if(h && h.echoCancel){ const f=h.echoCancel; h.echoCancel=null; try{ f(); }catch(e){} }
  hzEchoHide();
}
/* يسجّل حتى يصمت المستخدمُ بعد أن تكلّم، أو ينقضي سقفٌ يناسب طولَ الآية */
function hzRecord(h, vd){
  return new Promise(resolve=>{
    const m=__hzMic; let rec; const chunks=[];
    try{ rec=new MediaRecorder(m.stream); }catch(e){ resolve({ blob:null, spoke:false, err:true }); return; }
    rec.ondataavailable=e=>{ if(e.data && e.data.size) chunks.push(e.data); };
    const buf=new Uint8Array(m.an.fftSize), t0=Date.now(); let speech=0, lastVoice=0, floor=0.012, stopped=false, skipped=false;
    const finish=()=>{
      if(stopped) return; stopped=true; clearInterval(iv); h.echoCancel=null;
      rec.onstop=()=>resolve({ blob:chunks.length?new Blob(chunks,{type:rec.mimeType||'audio/webm'}):null, spoke:!skipped && speech>=Math.min(1200, vd*250) });
      try{ rec.state!=='inactive' && rec.stop(); }catch(e){ resolve({ blob:null, spoke:false }); }
    };
    h.echoCancel=()=>{ skipped=true; finish(); };
    h.echoDone=()=>finish();                                                     // «انتهيتُ»
    rec.start(250);
    let last=Date.now();
    const iv=setInterval(()=>{
      const now=Date.now(), dt=now-last; last=now;
      m.an.getByteTimeDomainData(buf); let s=0; for(let i=0;i<buf.length;i++){ const v=(buf[i]-128)/128; s+=v*v; }
      const rms=Math.sqrt(s/buf.length);
      $('#hz-e-lvl').style.width=Math.min(100, Math.round(rms*400))+'%';
      const voiced=rms>Math.max(0.03, floor*3);
      if(voiced){ speech+=dt; lastVoice=now; } else floor=Math.min(0.02, floor*0.97+rms*0.03);
      const el=now-t0;
      /* لا نقطع على من يتنفّس وسط الآية: الصمتُ يُنهي التسجيلَ بعد ثانيتين إن قارب ما قاله طولَ الآية،
         وإلّا بعد 3.5 ثوانٍ؛ والسقفُ ضعفان ونصفُ مدّة الآية + 6 ثوانٍ؛ وزرُّ «انتهيتُ» يُنهيه متى شاء */
      const quiet=lastVoice ? now-lastVoice : 0;
      if(speech>=Math.max(900, vd*600) && quiet>2000) finish();
      else if(speech>=900 && quiet>3500) finish();
      else if(el>vd*2500+6000) finish();
    }, 100);
  });
}
function hzPlayBack(blob){
  return new Promise(resolve=>{
    let url; try{ url=URL.createObjectURL(blob); }catch(e){ resolve(); return; }
    const au=new Audio(url); const done=()=>{ try{ URL.revokeObjectURL(url); }catch(e){} resolve(); };
    au.onended=done; au.onerror=done;
    const h=__hz; if(h) h.echoCancel=()=>{ try{ au.pause(); }catch(e){} done(); };
    au.play().catch(done);
  });
}
async function hzEcho(h){
  const a=$('#hifz-audio'), vd=Math.max(2,(hzVerseDur(h)||3)/(h.c.speed||1));
  const tok=h.echoTok=(h.echoTok||0)+1, dead=()=>__hz!==h || h.paused || h.echoTok!==tok;
  const m=await hzMicGet();
  if(dead()) return;
  if(!m){ h.echoOff=true; hzEchoHide(); showToast(__hzMicErr==='NotAllowedError' ? 'الميكروفون غير مسموح — فعِّله للتطبيق من إعدادات الهاتف. يستمرّ التحفيظ بلا ردِّد وقارِن' : 'تعذّر استعمال الميكروفون — يستمرّ التحفيظ بلا ردِّد وقارِن', 4800); hzAfterVerse(); return; }
  try{ if(m.ctx.state==='suspended') await m.ctx.resume(); }catch(e){}
  hzEchoShow('ردِّد الآن…', { bar:true, btns:[{ t:'انتهيتُ', pri:true, f:()=>{ if(h.echoDone) h.echoDone(); } }, { t:'تخطَّ', f:()=>{ hzEchoAbort(h); hzNext(); } }] });
  const res=await hzRecord(h, vd);
  if(dead()) return;
  if(res.err){ h.echoOff=true; hzEchoHide(); showToast('تعذّر التسجيل — يستمرّ التحفيظ بلا ردِّد وقارِن', 4200); hzNext(); return; }
  if(!res.spoke){
    h.misses=(h.misses||0)+1;
    if(h.misses<3){ hzEchoShow('لم أسمع صوتك — ردِّد بصوتٍ مسموع', {}); h.timer=setTimeout(()=>{ if(__hz===h && !h.paused){ hzEchoHide(); hzPlayCurrent(); } }, 1400); return; }
    h.misses=0; hzEchoHide(); showToast('لم يُسمَع صوتٌ ثلاثَ مرّات — ننتقل إلى الآية التالية', 3600); hzNext(); return;
  }
  h.misses=0;
  hzEchoShow('استمع إلى قراءتك…', {});
  if(res.blob) await hzPlayBack(res.blob);
  if(dead()) return;
  if(h.c.echo==='gate'){
    hzEchoShow('كيف كانت قراءتك؟ قارنها بقراءة القارئ', { btns:[
      { t:'أحسنتُ — التالية', pri:true, f:()=>{ hzEchoHide(); hzNext(); } },
      { t:'أعد الآية', f:()=>{ hzEchoHide(); hzPlayCurrent(); } }
    ]});
  } else { hzEchoHide(); hzNext(); }
}
function hzNext(){
  const h=__hz; if(!h) return;
  h.i++;
  if(h.i>=h.items.length){
    h.cycle++;
    if(h.c.rr!==0 && h.cycle>h.c.rr){ hzStop(); showToast('اكتمل التحفيظ ✓ — بارك الله فيك', 3600); return; }
    h.i=0;
  }
  hzPlayCurrent();
}
function hzError(){
  const h=__hz; if(!h) return;
  if(h.tries<1){ h.tries++; setTimeout(()=>{ if(__hz===h && !h.paused) hzPlayCurrent(); }, 900); return; }
  showToast('تعذّر تحميل الآية — تحقّق من الإنترنت', 3800); hzStop();
}
function hzToggle(){
  const h=__hz; if(!h) return; const a=$('#hifz-audio');
  h.paused=!h.paused;
  if(h.paused){ clearTimeout(h.timer); hzEchoAbort(h); try{ a.pause(); }catch(e){} }
  else { if(a.src && !a.ended && a.currentTime>0 && a.currentTime<(a.duration||0)) a.play().catch(()=>{}); else hzNext(); }
  hzUi();
}
function hzStep(d){
  const h=__hz; if(!h) return;
  hzEchoAbort(h); clearTimeout(h.timer);
  h.paused=false; h.i=Math.max(0,Math.min(h.items.length-1,h.i+d)); hzPlayCurrent();
}
function hzStop(silent){
  const h=__hz; __hz=null;
  const a=$('#hifz-audio');
  if(h){ clearTimeout(h.timer); hzEchoAbort(h); }
  hzMicRelease();
  try{ a.onended=null; a.onerror=null; a.pause(); a.removeAttribute('src'); a.load(); }catch(e){}
  $('#hifz-pill').classList.remove('show'); $('#hz-aya').classList.remove('show');
  try{ if(!__wantPlay) listenKeepAlive(false); }catch(e){}
  document.querySelectorAll('.aya-t.hifz-live').forEach(x=>x.classList.remove('hifz-live'));
  if(h && !silent){ try{ setupMediaSession(); }catch(e){} }
}
function hzMediaSession(){
  if(!('mediaSession' in navigator) || !__hz) return;
  try{
    navigator.mediaSession.metadata=new MediaMetadata({ title:'تحفيظ — سورة '+HZD().sur[__hz.si].n, artist:hzRec(__hz.c).name, album:'صلاتي' });
    const set=(k,f)=>{ try{ navigator.mediaSession.setActionHandler(k,f); }catch(e){} };
    set('play', hzToggle); set('pause', hzToggle); set('stop', ()=>hzStop());
    set('nexttrack', ()=>hzStep(1)); set('previoustrack', ()=>hzStep(-1));
  }catch(e){}
}
$('#hz-play').addEventListener('click', ()=>{ vibrate(6); hzToggle(); });
$('#hz-next').addEventListener('click', ()=>{ vibrate(6); hzStep(1); });
$('#hz-prev').addEventListener('click', ()=>{ vibrate(6); hzStep(-1); });
$('#hz-stop').addEventListener('click', ()=>{ vibrate(8); hzStop(); });
$('#hz-txt').addEventListener('click', ()=>{ vibrate(6); settings.hifz=Object.assign(hzCfg(),{txt: hzCfg().txt===false}); saveSettings(); hzAyaPaint(); });
$('#hifz-close').addEventListener('click', closeHifz);
$('#hifz-overlay').addEventListener('click', e=>{ if(e.target.id==='hifz-overlay') closeHifz(); });
/* إن بدأت تلاوةٌ أخرى (سورةٌ، دعاة…) أُنهي التحفيظ كيلا يتداخل صوتان */
$('#reciter-audio').addEventListener('play', ()=>{ if(__hz) hzStop(true); });


/* صفحةُ الاستماع ← «التحفيظ»: نفسُ النموذج داخل الصفحة مع اختيار السورة، فلا حاجةَ إلى فتح المصحف */
async function openHifzListen(){
  const box=$('#hifz-listen'); if(!box) return;
  box.innerHTML='<div class="qz-intro">…جارٍ التحميل</div>';
  const ok=await hzLoad(); try{ await ensureWirdForPop(); }catch(e){}
  if(!ok || !window.WIRD_HAFS){ box.innerHTML='<div class="qz-intro">تعذّر تحميل بيانات المصحف.</div>'; return; }
  if(!__hzSel){ const si=Math.min(Math.max(settings.mushafSura||0,0),113); __hzSel={ si, from:1, to:hzCount(si) }; }   // المقطعُ افتراضًا: السورةُ كلُّها
  renderHifzForm(box, true, null);
}
/* ===== سجلّ القراءة (طلبُ فريد، 26 أكتوبر 2026): كلُّ نقلٍ للعلامة إلى آيةٍ أبعدَ قراءةٌ تُحسب وتُسجَّل على الجهاز فقط ===== */
const READ_LOG_KEY='az_readlog', READ_LOG_MAX=600, READ_MAX_SECS=3600, READ_REM_ID=7777;
function uiLang(){ return document.documentElement.lang==='fr' ? 'fr' : (document.documentElement.lang==='en' ? 'en' : 'ar'); }
function ayaWord(n){
  const L=uiLang();
  if(L==='en') return n===1 ? '1 verse' : n+' verses';
  if(L==='fr') return n===1 ? '1 verset' : n+' versets';
  if(n===1) return 'آية واحدة'; if(n===2) return 'آيتين'; if(n>=3 && n<=10) return n+' آيات'; return n+' آية';
}
function minWord(secs){
  const L=uiLang(), m=Math.round(secs/60);
  if(m<1) return L==='en' ? 'less than a minute' : (L==='fr' ? 'moins d’une minute' : 'أقلّ من دقيقة');
  if(L==='en') return m===1 ? '1 minute' : m+' minutes';
  if(L==='fr') return m===1 ? '1 minute' : m+' minutes';
  if(m===1) return 'دقيقة'; if(m===2) return 'دقيقتين'; if(m>=3 && m<=10) return m+' دقائق'; return m+' دقيقة';
}
function readStepMsg(n, secs){
  const L=uiLang(), a=ayaWord(n);
  if(secs==null) return L==='en' ? 'You read '+a : (L==='fr' ? 'Vous avez lu '+a : 'قرأتَ '+a);
  const m=minWord(secs);
  return L==='en' ? 'You read '+a+' in '+m : (L==='fr' ? 'Vous avez lu '+a+' en '+m : 'قرأتَ '+a+' في '+m);
}
function ayaRef(ai){
  const si=suraOf(ai); return { n:WIRD.sur[si].n, v:ai-WIRD.sur[si].i+1 };
}
function recordReadStep(mk, ai){
  if(!mk || ai<=mk.ai || !WIRD || !WIRD.sur) return;          // أوّلُ علامةٍ أو رجوعٌ للخلف: لا قراءةَ تُحسب
  const n=ai-mk.ai, now=Date.now();
  let secs = mk.t ? Math.round((now-mk.t)/1000) : null;
  if(secs!=null && (secs<=0 || secs>READ_MAX_SECS)) secs=null;   // فوق ساعةٍ لا تُعرض المدّة (نمتَ أو أغلقتَ التطبيق)
  const from=ayaRef(mk.ai+1), to=ayaRef(ai);
  try{ readStepPop(n, secs, from, to, mk.ai+1); }catch(e){ showToast(readStepMsg(n, secs), 4000, true); }
  const log=store.get(READ_LOG_KEY,[])||[];
  log.push({ t:now, fa:from.n, fv:from.v, ta:to.n, tv:to.v, n:n, d:secs });
  while(log.length>READ_LOG_MAX) log.shift();
  store.set(READ_LOG_KEY, log);
}
/* آخرُ قراءةٍ: أحدثُ ما بين آخر سجلّ ووقتِ العلامة الحاليّة */
function lastReadAt(){
  let t=0;
  try{ const log=store.get(READ_LOG_KEY,[])||[]; if(log.length) t=log[log.length-1].t||0; }catch(e){}
  const mk=settings.mushafMark; if(mk && mk.t && mk.t>t) t=mk.t;
  return t;
}
/* تذكيرٌ واحدٌ بعد 24 ساعةً من آخر قراءة، داخل نافذة التنبيهات (الفجر+50د ← 22:00)؛ لا يُعاد إن مضت المهلةُ ولم تقرأ (لا إلحاح) */
function readReminderAt(){
  if(settings.readRem===false) return 0;
  const last=lastReadAt(); if(!last) return 0;
  let at=last+24*3600*1000;
  if(at<=Date.now()+60000) return 0;
  const b=notifBounds(new Date(at));
  if(at<+b.from) at=+b.from;
  else if(at>+b.to){ const nb=notifBounds(new Date(at+24*3600*1000)); at=+nb.from; }
  return at;
}
function readReminderBody(){
  const mk=settings.mushafMark;
  try{ if(mk && mk.ai!=null && WIRD && WIRD.sur){ const r=ayaRef(mk.ai); return 'تابِع من سورة '+r.n+' · الآية '+r.v; } }catch(e){}
  return 'تابِع قراءتك من حيث وصلت';
}
async function planReadReminder(){
  if(!isNative()) return;
  const LN=Capacitor.Plugins && Capacitor.Plugins.LocalNotifications; if(!LN) return;
  try{
    await LN.cancel({ notifications:[{ id:READ_REM_ID }] });
    const at=readReminderAt(); if(!at) return;
    await LN.createChannel({ id:'reminders', name:'التذكيرات', description:'تذكير الأذكار والصلاة على النبي', importance:4, visibility:1 });
    await LN.schedule({ notifications:[{ id:READ_REM_ID, channelId:'reminders', title:'لم تقرأ القرآن منذ يوم 📖', body:readReminderBody(), largeBody:readReminderBody(),
      schedule:{ at:new Date(at), allowWhileIdle:true }, smallIcon:'ic_stat_icon', largeIcon:'ic_notif_large', extra:{ open:{ action:'resume' } } }] });
  }catch(e){}
}
/* الضغط على رقم الآية: يحفظ (أو يلغي) موضعَ التلاوة أو التحفيظ هنا بالضبط — قابل للتبديل.
   «علامة الموضع» في الإعدادات (طلبُ فريد، 29 نوفمبر 2026): للتلاوة (افتراضي) / للتحفيظ / الاثنتان — فتظهر نافذةٌ صغيرةٌ للاختيار */
document.addEventListener('click', e=>{
  const num=e.target.closest('.wird-num');
  if(!num || wirdMode()!=='mushaf') return;
  if(wirdFirstBusy()) return;
  const ai=parseInt(num.dataset.ai); if(isNaN(ai)) return;
  // أثناء تتبّع التلاوة تصير الضغطةُ ضبطًا للمزامنة؛ والعلامةُ تعود بإيقاف التتبّع
  if(__follow && audioPlaying() && qsAnchorToAya(ai)) return;
  const mode=settings.markMode||'read';
  if(mode==='hifz') return toggleHifzMark(num, ai);
  if(mode==='both') return openMarkPick(num, ai);
  toggleReadMark(num, ai);
});
function toggleHifzMark(num, ai){
  const wasOn=num.classList.contains('hm');
  const old=document.querySelector('#wird-body .wird-num.hm'); if(old) old.classList.remove('hm');
  clearTimeout(__scrollSaveT);
  __tapSaveUntil=Date.now()+800;
  if(wasOn){ settings.hifzMark=null; saveSettings(); updateResumeBtn(); vibrate(8); return; }
  num.classList.add('hm');
  settings.hifzMark={ ai:ai, t:Date.now(), riw:curRiw() };
  saveSettings(); updateResumeBtn(); vibrate([10,30,10]);
  try{ const r=ayaRef(ai); achvPop({ num:r.v, title:'حُفظ موضعُ حفظك', sub:'سورة '+r.n+' · الآية '+r.v, rng:'', dua:'', ms:3200 }); }catch(e){}
}
let __mpT=null;
function closeMarkPick(){ const m=$('#mark-pick'); if(m) m.classList.remove('show'); clearTimeout(__mpT); }
function openMarkPick(num, ai){
  let m=$('#mark-pick');
  if(!m){ m=document.createElement('div'); m.id='mark-pick'; m.className='mark-pick'; m.setAttribute('role','dialog'); document.body.appendChild(m);
    m.addEventListener('click', ev=>ev.stopPropagation()); }
  const rOn=num.classList.contains('bm'), hOn=num.classList.contains('hm');
  m.innerHTML='<button class="mp-r" type="button"><span class="dot"></span>'+(rOn?'إلغاء علامة التلاوة':'التلاوة')+'</button>'+
              '<button class="mp-h" type="button"><span class="dot"></span>'+(hOn?'إلغاء علامة التحفيظ':'التحفيظ')+'</button>';
  const [br,bh]=m.querySelectorAll('button');
  br.onclick=()=>{ closeMarkPick(); toggleReadMark(num, ai); };
  bh.onclick=()=>{ closeMarkPick(); toggleHifzMark(num, ai); };
  const r=num.getBoundingClientRect();
  m.style.visibility='hidden'; m.classList.add('show');
  const w=m.offsetWidth, half=w/2+10, x=Math.min(innerWidth-half, Math.max(half, r.left+r.width/2));
  m.style.left=x+'px'; m.style.top=Math.max(w?70:0, r.top-12)+'px';
  m.style.visibility='';
  vibrate(6);
  clearTimeout(__mpT); __mpT=setTimeout(closeMarkPick, 6000);
}
document.addEventListener('pointerdown', e=>{ const m=$('#mark-pick'); if(m && m.classList.contains('show') && !m.contains(e.target)) closeMarkPick(); }, true);
window.addEventListener('scroll', ()=>{ const m=$('#mark-pick'); if(m && m.classList.contains('show')) closeMarkPick(); }, {passive:true});
function toggleReadMark(num, ai){
  try{ syncMarksRiwaya(); }catch(e){}
  const wasOn=num.classList.contains('bm');
  const old_mk = settings.mushafMark && settings.mushafMark.ai!=null ? { ai:settings.mushafMark.ai, t:settings.mushafMark.t||0 } : null;
  const old=document.querySelector('#wird-body .wird-num.bm'); if(old) old.classList.remove('bm');
  clearTimeout(__scrollSaveT);
  __tapSaveUntil=Date.now()+800;
  if(wasOn){
    // إلغاء العلامة
    settings.mushafMark=null;
    saveSettings();
    updateResumeBtn();
    vibrate(8);
    return;
  }
  const si=suraOf(ai);
  num.classList.add('bm');
  settings.mushafSura=si;
  /* قبل نقل العلامة: إن كانت لك علامةٌ سابقةٌ وتقدّمتَ عنها فهذه قراءةٌ تُحسب وتُسجَّل */
  try{ recordReadStep(old_mk, ai); }catch(e){}
  /* العلامةُ اليدويّة تُحفظ برقم الآية ووقتِها في حقلٍ مستقلّ، فلا يمحوها
     الحفظُ التلقائيُّ للتمرير — وكان يمحوها قبلُ فيضيع اسمُ السورة والآية. */
  settings.mushafMark={ ai:ai, t:Date.now(), riw:curRiw() };
  saveSettings();
  try{ planReadReminder(); }catch(e){}
  updateResumeBtn();
  vibrate([10,30,10]);
}
/* زرّ «تابِع القراءة»: يُفضّل العلامةَ اليدويّة (سورة وآية) على موضع التمرير المحفوظ */
function resTxt(k){ const L=uiLang(); return ({hz2:{ar:'تابِع الحفظ',fr:'Mémorisation',en:'Memorising'}, rd2:{ar:'تابِع القراءة',fr:'Lecture',en:'Reading'}, hz:{ar:'تابِع الحفظ',fr:'Continuer la mémorisation',en:'Continue memorising'}, rd:{ar:'تابِع القراءة',fr:'Continuer la lecture',en:'Continue reading'}, last:{ar:'من حيث وصلتَ آخرَ مرّة',fr:'Là où vous vous êtes arrêté',en:'From where you last stopped'}}[k])[L==='fr'||L==='en'?L:'ar']; }
function ayaRefTxt(si,no){ const L=uiLang(), n=WIRD.sur[si].n; return L==='fr' ? 'سورة '+n+' · verset '+no : L==='en' ? 'سورة '+n+' · verse '+no : 'سورة '+n+' · الآية '+AR(no); }
function updateResumeBtn(){
  if(WIRD && WIRD.sur && !syncMarksRiwaya()) return;
  try{ renderMarkFloat(); }catch(e){}
  const hb=$('#hifz-resume'), hk=settings.hifzMark;
  /* الاثنتان معًا متجاورتان في سطرٍ واحد: نصٌّ أقصر في الفرنسيّة والإنجليزيّة */
  const two=!!(hk && hk.ai!=null && WIRD && WIRD.sur && WIRD.a && hk.ai<WIRD.a.length && ((settings.mushafMark && settings.mushafMark.ai!=null) || (settings.mushafPos && settings.mushafPos.y>240)));
  const ref=(si,no)=> two && uiLang()!=='ar' ? 'سورة '+WIRD.sur[si].n+' · '+no : ayaRefTxt(si,no), T2=k=>resTxt(two?k+'2':k);
  if(hb){
    if(hk && hk.ai!=null && WIRD && WIRD.sur && WIRD.a && hk.ai<WIRD.a.length){
      const si=suraOf(hk.ai), no=hk.ai-WIRD.sur[si].i+1;
      hb.innerHTML=ctaIn('brain',T2('hz'),ref(si,no),true);
      hb.style.display=''; hb.onclick=()=>{ jumpToMark(hk.ai); };
    } else { hb.style.display='none'; hb.onclick=null; }
  }
  const btn=$('#mushaf-resume'); if(!btn) return;
  setTimeout(()=>{ const w=document.querySelector('#s-wird .mc-res'); if(w) w.classList.toggle('two', btn.style.display!=='none' && !!hb && hb.style.display!=='none'); },0);
  const mk=settings.mushafMark, sp=settings.mushafPos;
  if(mk && mk.ai!=null){
    let sub='';
    if(WIRD && WIRD.sur){
      const si=suraOf(mk.ai), no=mk.ai-WIRD.sur[si].i+1;
      sub=ref(si,no);
    }
    btn.innerHTML=ctaIn('mark',T2('rd'),sub,true);
    btn.style.display='';
    btn.onclick=()=>{ jumpToMark(mk.ai); };
    return;
  }
  if(sp && sp.y>240){
    btn.innerHTML=ctaIn('mark',T2('rd'),resTxt('last'),true);
    btn.style.display=''; btn.onclick=()=>{ window.scrollTo({top:sp.y, behavior:'smooth'}); };
  } else { btn.style.display='none'; btn.onclick=null; }
}
/* القفزُ إلى الآية المُعلَّمة — وإن لم تكن صفحتُها مبنيّةً بعد، نمرّ بالسورة أوّلًا.
   والصفحاتُ البعيدة لا يُقاس ارتفاعُها إلا بعد كشفها، فيزيح التخطيطُ الآيةَ عن مكانها،
   ولذلك نُمرّر مرّةً ثمّ نُصحّح بعد استقرار التخطيط. */
function jumpToMark(ai){
  if(!WIRD || ai==null) return;
  const go=()=>{
    if(!document.querySelector('#wird-body .wird-num[data-ai="'+ai+'"]')) return false;
    scrollToAya(ai, false);
    requestAnimationFrame(()=> setTimeout(()=> scrollToAya(ai, true), 80));
    return true;
  };
  if(go()) return;
  scrollToSura(suraOf(ai), false);
  setTimeout(go, 320);
}
/* ---- pastille السورة الحالية: تظهر عند التمرير للأعلى فقط، وتُخفى أثناء القراءة للأسفل ---- */
let __suraMarkers=null;
function collectSuraMarkers(){
  __suraMarkers=Array.from(document.querySelectorAll('#wird-body [id^="msura-"]'));
}
function currentSuraFromScroll(){
  if(WIRD){ const ai=currentAyaFromScroll(); if(ai!=null) return suraOf(ai); }
  if(!__suraMarkers || !__suraMarkers.length) return settings.mushafSura||0;
  let cur=0;
  for(const el of __suraMarkers){
    if(el.getBoundingClientRect().top<=90) cur=parseInt(el.id.slice(6));
    else break;
  }
  return cur;
}
let __lastJumpSura=-1, __jumpTicking=false, __lastScrollY=0, __scrollDir='up', __lastJumpAt=0;
function updateMushafJump(){
  const jump=$('#mushaf-jump'); if(!jump) return;
  const inMushaf = wirdMode()==='mushaf' && $('#s-wird').classList.contains('active');
  const show = inMushaf && window.scrollY>260 && __scrollDir==='up';
  jump.classList.toggle('show', show);
  const zf=$('#q-zoom-float'); if(zf) zf.classList.toggle('show', show);
  const rf=$('#riwaya-float'); if(rf) rf.classList.toggle('show', show);
  const mf=$('#mark-float'); if(mf) mf.classList.toggle('show', show && mf.style.display!=='none');
  /* اسمُ السورة في الزرّ يُعرَف بالتنقيبِ عن العنصرِ تحت نقطةٍ من الشاشة،
     وذلك يُرغم المتصفّحَ على حسابِ التخطيط. فلا نسألُ عنه إلّا والزرُّ ظاهرٌ،
     ولا أكثرَ من مرّةٍ في ثلاثةِ أعشار الثانية، فيخفُّ التمريرُ في المصحف. */
  if(!inMushaf || !WIRD || !show) return;
  const now=Date.now();
  if(now-__lastJumpAt<300) return;
  __lastJumpAt=now;
  const si=currentSuraFromScroll();
  if(si===__lastJumpSura) return;
  __lastJumpSura=si;
  const nm=$('#mushaf-jump-name'); if(nm && WIRD.sur[si]) nm.textContent=WIRD.sur[si].n;
}
function onScrollForJump(){
  if(__jumpTicking) return; __jumpTicking=true;
  requestAnimationFrame(()=>{
    const y=window.scrollY;
    if(y>__lastScrollY+3) __scrollDir='down';
    else if(y<__lastScrollY-3) __scrollDir='up';
    __lastScrollY=y;
    updateMushafJump(); updateToTop(y); try{ renderAutoReadPill(); }catch(e){} __jumpTicking=false;
  });
}
/* زرّ العودة للأعلى: يظهر عند التمرير للأعلى بعد نزول كافٍ في الصفحة */
function updateToTop(y){
  const b=$('#totop-btn'); if(!b) return;
  const on=y>400 && __scrollDir==='up';
  b.classList.toggle('show', on);
  ['#qsearch-fab','#tj-fab'].forEach(x=>{ const q=$(x); if(q) q.classList.toggle('show', on); });
}
$('#totop-btn') && $('#totop-btn').addEventListener('click', ()=>{
  window.scrollTo({ top:0, behavior:'smooth' });
  $('#totop-btn').classList.remove('show'); vibrate(6);
});
$('#qsearch-fab') && $('#qsearch-fab').addEventListener('click', ()=>{
  const sb=$('#quran-search-btn'); if(sb) sb.click();
});
window.addEventListener('scroll', onScrollForJump, {passive:true});
/* ===== قراءةٌ خالصة: أثناء «تمرير للقراءة» وحدَه تختفي الأدوات، وتظهر عند أيّ لمسةٍ كيفما كانت (نقرًا أو سحبًا) ثمّ تختفي بعد ثوانٍ ===== */
(function qrClean(){
  let t=null;
  const B=document.body;
  const wirdOn=()=>{ const w=$('#s-wird'); B.classList.toggle('qr-wird', !!(w && w.classList.contains('active'))); };
  const hide=()=>{ B.classList.remove('qr-ui'); clearTimeout(t); };
  const show=()=>{ B.classList.add('qr-ui'); clearTimeout(t); t=setTimeout(hide, 5000); };
  new MutationObserver(wirdOn).observe($('#s-wird'), {attributes:true, attributeFilter:['class']}); wirdOn();
  window.__qrHad=false;
  document.addEventListener('pointerdown', ()=>{
    if(!B.classList.contains('qr-auto')) return;
    window.__qrHad = B.classList.contains('qr-ui');   // هل كانت الأدوات ظاهرةً قبل هذه اللمسة؟
    show();
  }, true);
})();


/* ---- قائمة اختيار السورة (ورقة سفلية موثوقة، تُستخدم للتنقّل وللاستماع) ---- */
/* مكّيّةٌ أو مدنيّة لكلّ سورة على ترتيب المصحف (حرفٌ لكلّ سورة: م مكّيّة، د مدنيّة) */
const SURA_KIND =
  'mddddmmddm'+'mmdmmmmmmm'+'mdmdmmmmmm'+'mmdmmmmmmm'+'mmmmmmdddm'+
  'mmmmdmdddd'+'ddddddmmmm'+'mmmmmdmmmm'+'mmmmmmmmmm'+'mmmmmmmddm'+
  'mmmmmmmmmd'+'mmmm';
function suraAyaCount(idx){
  const su=WIRD.sur;
  const end = (idx+1<su.length) ? su[idx+1].i : WIRD.a.length;
  return end - su[idx].i;
}
function ayaCountLabel(n){
  if(n===1) return 'آية واحدة';
  if(n===2) return 'آيتين';
  if(n<=10) return AR(n)+' آيات';
  return AR(n)+' آية';
}
/* حالةُ قائمة السور: نُعيد بناءها عند البحث دون أن نفقد ما اختاره القارئ */
let __srPick=null, __srCur=-1;
function suraListPlain(){
  const list=$('#sura-list'); if(list){ list.classList.remove('rows'); list.__srKey=null; }
  const box=$('#sura-search'); if(box) box.classList.remove('show');
  __srPick=null;
}
/* تُبنى المئةُ وأربعةَ عشرَ صفًّا بنصٍّ واحدٍ ومستمعٍ واحدٍ بالتفويض،
   فكان بناؤها عنصرًا عنصرًا ومستمعًا لكلٍّ يُثقل فتحَ القائمة. */
function renderSuraRows(q){
  const list=$('#sura-list'); if(!list||!WIRD) return;
  const nq = (q||'').trim() ? normalizeArabic(q.trim()) : '';
  const out=[]; 
  for(let idx=0; idx<WIRD.sur.length; idx++){
    const s=WIRD.sur[idx];
    if(nq && normalizeArabic(s.n).indexOf(nq)<0 && String(idx+1).indexOf(nq)!==0) continue;
    const kind = SURA_KIND.charAt(idx)==='d' ? 'مدنيّة' : 'مكّيّة';
    out.push(
      '<button type="button" class="sr'+(idx===__srCur?' cur':'')+'" data-si="'+idx+'">'+
        '<span class="sr-no">'+AR(idx+1)+'</span>'+
        '<span class="sr-mid"><span class="sr-name">'+escapeHtml(s.n)+'</span>'+
        '<span class="sr-sub">'+kind+' • '+ayaCountLabel(suraAyaCount(idx))+'</span></span>'+
        '<span class="sr-pg">ص '+AR(WIRD.a[s.i].p)+'</span>'+
        '<span class="sr-hz" role="button" aria-label="أحزاب السورة">'+
          '<svg class="gh-ic" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></span>'+
      '</button>');
  }
  list.innerHTML = out.length ? out.join('') : '<div class="sr-empty">لا سورةَ بهذا الاسم</div>';
  list.__srKey = nq ? null : srKey();       // المبنيُّ كاملًا يُعاد استعمالُه
}
/* مفتاحُ القائمة: تتغيّر أرقامُ الصفحات وعددُ الآيات بتغيُّر الرواية */
function srKey(){ return (settings.riwaya||'')+'|'+(WIRD? WIRD.sur.length:0); }
function buildSuraList(curIdx, onPick, withHizb){
  const list=$('#sura-list'); if(!list || !WIRD) return;
  __srPick=onPick; __srCur=curIdx;
  list.classList.toggle('hz-on', !!withHizb);
  if(!list.__srBound){
    list.__srBound=1;
    list.addEventListener('click', e=>{
      const b=e.target.closest && e.target.closest('button.sr');
      if(!b || !__srPick) return;
      const idx=parseInt(b.dataset.si);
      if(!isFinite(idx)) return;
      __srPick(idx, !!(e.target.closest('.sr-hz')));
    });
  }
  list.classList.add('rows');
  const box=$('#sura-search'); if(box) box.classList.add('show');
  const inp=$('#sura-q'); if(inp) inp.value='';
  /* إن كانت القائمةُ مبنيّةً من قبلُ لم نُعِد بناءَها، وإنّما نُحوّل
     علامةَ «الحاليّة» — وبناءُ مئةٍ وأربعةَ عشرَ صفًّا في كلّ فتحةٍ ثِقَل. */
  if(list.__srKey===srKey() && list.querySelector('button.sr')){
    const was=list.querySelector('button.sr.cur'); if(was) was.classList.remove('cur');
    const now=list.querySelector('button.sr[data-si="'+curIdx+'"]'); if(now) now.classList.add('cur');
  } else {
    renderSuraRows('');
  }
}
/* تُبنى قائمةُ السور مسبقًا في وقتٍ فارغ بعد بناء المصحف أو تبديل الرواية، فلا يتحمّل أوّلُ فتحٍ كلفةَ تخطيط
   مئةٍ وأربعةَ عشرَ صفًّا (وكانت تُحسَب عند اللمسة فتتأخّر القائمة). لا تمسّ المصحفَ ولا نصَّه. */
function prewarmSuraList(){
  try{
    const list=$('#sura-list'), ov=$('#sura-overlay'); if(!list || !ov || !WIRD) return;
    if(ov.classList.contains('show')) return;                       // ورقةٌ مفتوحةٌ تستعمل القائمة الآن
    if(list.__srKey===srKey() && list.querySelector('button.sr')) return;   // مبنيّةٌ سلفًا
    __srCur=-1; list.classList.add('rows'); renderSuraRows('');
  }catch(e){}
}
function idleDo(f){ try{ if(window.requestIdleCallback) requestIdleCallback(f,{timeout:4000}); else setTimeout(f,2500); }catch(e){ setTimeout(f,2500); } }
function openSuraOverlay(curIdx, onPick, title, withHizb){
  const bk=$('#sura-overlay-back'); if(bk) bk.style.display='none';
  $('#sura-overlay').querySelector('.sura-sheet-head span').textContent = title || 'اختر السورة';
  buildSuraList(curIdx, onPick, withHizb);
  /* التمركز قبل الإظهار: الورقةُ المخفيّة (opacity:0) مُخطَّطةٌ أصلًا، فلا يُجبَر المتصفّحُ على تخطيطٍ كاملٍ بعد تغيير الصنف */
  centerInList($('#sura-list button.cur'));
  $('#sura-overlay').classList.add('show');
}
/* تمريرٌ داخل القائمة وحدها. scrollIntoView كان يُمرِّر الصفحةَ خلفها أيضًا،
   فيرجع القارئُ إلى أوّل المصحف (البقرة) كلّما فتح ورقةَ المشاركة. */
function centerInList(cur){
  const list=$('#sura-list'); if(!list||!cur) return;
  list.scrollTop = Math.max(0, cur.offsetTop - (list.clientHeight/2) + (cur.offsetHeight/2));
}
const LO_SVG=d=>'<svg class="gh-ic" viewBox="0 0 24 24">'+d+'</svg>';
const LO_IC_DOT=LO_SVG('<path d="M12 3l2.6 5.6L20 9.5l-4 4 1 5.8-5-2.8-5 2.8 1-5.8-4-4 5.4-.9z"/>');
const LO_IC={
  link:LO_SVG('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>'),
  img:LO_SVG('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>'),
  pdf:LO_SVG('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  repeat:LO_SVG('<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>'),
  once:LO_SVG('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  inf:LO_SVG('<path d="M7 9a3 3 0 1 0 0 6c3 0 7-6 10-6a3 3 0 1 1 0 6c-3 0-7-6-10-6z"/>'),
  mic:LO_SVG('<path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  book:LO_SVG('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>')
};
/* ورقة سفلية عامّة بقائمة تسميات جاهزة (تُستعمل لاختيار عدد مرّات التكرار مثلًا) */
function openLabelOverlay(items, curId, onPick, title){
  const list=$('#sura-list'); if(!list) return;
  suraListPlain(); list.innerHTML='';
  items.forEach(it=>{
    const b=document.createElement('button');
    b.type='button';
    /* كلُّ خيارٍ بأيقونةٍ ملوّنة (طلبُ فريد، 18 ديسمبر 2026): أيقونةُ الخيار أو أيقونةُ القائمة العامّة */
    const ic=it.ic||items.__ic||LO_IC_DOT;
    b.className='lo'; b.innerHTML='<span class="lo-ic">'+ic+'</span><span class="lo-t"></span>'; b.querySelector('.lo-t').textContent=it.label;
    if(it.id===curId) b.classList.add('cur');
    b.addEventListener('click', ()=> onPick(it.id));
    list.appendChild(b);
  });
  $('#sura-overlay').querySelector('.sura-sheet-head span').textContent = title || 'اختر';
  $('#sura-overlay').classList.add('show');
  centerInList($('#sura-list button.cur'));
}
function closeSuraOverlay(){ $('#sura-overlay').classList.remove('show'); const bk=$('#sura-overlay-back'); if(bk) bk.style.display='none'; }

/* التمرير إلى آية محدّدة (تُستعمل للقفز إلى بداية الحزب) */
/* تبديل الرواية: احفظ الآية التي يقرؤها المستخدم واستعدها بعد إعادة البناء.
   ترقيم الآيات يختلف بين الروايتين في بعض السور، فنثبّت رقم الآية داخل السورة ونقصّه عند اللزوم. */
let __riwayaKeep=null;
/* يكشف صفحة العنصر ليُحسب موضعها بدقّة (لأنّ الصفحات البعيدة غير محسوبة) */
const __cvKeep=[];
function cvReveal(el){
  const pg = el && el.closest ? el.closest('.mushaf-pg') : null;
  if(pg && !pg.classList.contains('cv-on')){
    pg.classList.add('cv-on');
    __cvKeep.push(pg);
    /* كلُّ صفحةٍ تُكشف تبقى مرسومةً ما دام التطبيقُ مفتوحًا، فتتراكم
       فيثقُل كلُّ شيء. نُبقي الجوارَ القريبَ ونُعيد الباقيَ إلى التأجيل. */
    while(__cvKeep.length>8){
      const old=__cvKeep.shift();
      if(old && old!==pg) old.classList.remove('cv-on');
    }
  }
  return el;
}
/* الآية عند أعلى الشاشة — عبر نقطة واحدة بدل قياس آلاف العناصر */
function currentAyaFromScroll(){
  const x=Math.round(window.innerWidth/2);
  for(const y of [140,180,220,260,110]){
    let el=document.elementFromPoint(x,y);
    while(el && el!==document.body){
      if(el.dataset && el.dataset.tai!=null) return parseInt(el.dataset.tai);
      if(el.dataset && el.dataset.ai!=null)  return parseInt(el.dataset.ai);
      el=el.parentElement;
    }
  }
  return null;
}
function markRiwayaKeep(){
  try{
    if(wirdMode()!=='mushaf' || !$('#s-wird').classList.contains('active') || !WIRD) return;
    const ai=currentAyaFromScroll(); if(ai==null) return;
    const si=suraOf(ai);
    __riwayaKeep={ sura:si, no: ai-WIRD.sur[si].i+1 };
    settings.mushafSura=si;
  }catch(e){}
}
function restoreRiwayaKeep(k){
  if(!WIRD || !WIRD.sur[k.sura]) return scrollToSura(settings.mushafSura||0, false);
  const start=WIRD.sur[k.sura].i;
  const end=(k.sura+1<WIRD.sur.length)? WIRD.sur[k.sura+1].i : WIRD.a.length;
  const ai=start+Math.min(Math.max(k.no,1), end-start)-1;
  const sp=document.querySelector('#wird-body .wird-num[data-ai="'+ai+'"]');
  if(!sp) return scrollToSura(k.sura, false);
  mushafGoto(sp, -150, false);
}
function scrollToAya(ai, smooth){
  const sp=document.querySelector('#wird-body .wird-num[data-ai="'+ai+'"]');
  if(!sp) return;
  mushafGoto(sp, -Math.round(window.innerHeight*0.42), smooth);
}

/* المستوى الأول: قائمة السور ← الضغط على سورة يفتح اختيار الحزب داخلها */
function openMushafPicker(){
  /* النقرةُ على سورةٍ تمتدّ على أكثر من حزبٍ تفتح قائمةَ أحزابها ليصل القارئُ إلى الآية التي يريد؛
     والسورةُ التي تقع في حزبٍ واحدٍ تنتقل إليها من فورها. */
  openSuraOverlay(currentSuraFromScroll(), (idx, wantHizb)=>{
    if(wantHizb || suraHizbEntries(idx).length>1) showHizbPicker(idx);
    else commitMushafJump(idx, WIRD.sur[idx].i);
  }, 'اختر السورة', true);
}
/* الأحزابُ التي تمسّ السورة: [{k: رقمُ الحزب، ai: أولُ آيةٍ منه داخل السورة، first: هل يبدأ بالسورة نفسِها}] */
function suraHizbEntries(suraIdx){
  const s=WIRD.sur[suraIdx], hz=WIRD.hizb||[];
  const surStart=s.i, surEnd=(suraIdx+1<WIRD.sur.length)? WIRD.sur[suraIdx+1].i : WIRD.a.length;
  const out=[]; let startK=0;
  for(let k=0;k<hz.length;k++){ if(hz[k]<=surStart) startK=k; else break; }   // الحزبُ الذي تبدأ السورةُ داخلَه
  out.push({ k:startK+1, ai:surStart, first:true });
  for(let k=startK+1;k<hz.length;k++){
    if(hz[k]>=surEnd) break;
    if(hz[k]>surStart) out.push({ k:k+1, ai:hz[k], first:false });
  }
  return out;
}
/* المستوى الثاني: أحزابُ السورة كلُّها، مع رقم الآية التي يبدأ منها كلُّ حزبٍ داخلها */
function showHizbPicker(suraIdx){
  const list=$('#sura-list'); if(!list||!WIRD) return;
  const s=WIRD.sur[suraIdx];
  $('#sura-overlay').querySelector('.sura-sheet-head span').textContent = s.n;
  const bk=$('#sura-overlay-back'); if(bk) bk.style.display='';
  suraListPlain(); list.innerHTML='';
  const E=suraHizbEntries(suraIdx);
  E.forEach(e=>{
    const no=e.ai-s.i+1, b=document.createElement('button'); b.type='button'; b.className='hz'+(e.first?' hz-head':'');
    b.innerHTML='<span>الحزب '+e.k+' — '+(e.first?'من بداية السورة':'من الآية '+no)+'</span><span class="hz-pg">ص '+WIRD.a[e.ai].p+'</span>';
    b.addEventListener('click', ()=> commitMushafJump(suraIdx, e.ai));
    list.appendChild(b);
  });
  list.scrollTop=0;
}
function commitMushafJump(suraIdx, ai){
  qsalShow(false);   // أوّلَ شيء: قبل أيّ عملٍ في هذه اللمسة
  settings.mushafSura=suraIdx; saveSettings();
  const sel=$('#sura-select'); if(sel) sel.value=suraIdx;
  closeSuraOverlay(); vibrate(6);
  /* «صلِّ على الحبيب ﷺ» تظهر أثناء الانتقال (طلبُ فريد، 20 أكتوبر 2026): الانتقالُ إلى سورةٍ بعيدةٍ يبطُؤ قليلًا.
     تُرسَم الطبقةُ أوّلًا ثمّ نُمرِّر بعد إطارين، فلا يتزامن ثِقلُ التمرير مع حركةِ الورقة ولا مع ظهورها. */
  qsalHold(()=>{ if(ai===WIRD.sur[suraIdx].i) scrollToSura(suraIdx, false); else scrollToAya(ai, false); }, 1100);
}
/* ظهورُ قائمة السور بطيءٌ قليلًا (طلبُ فريد، 20 أكتوبر 2026): تُغطّيه «صلِّ على الحبيب ﷺ»؛ تُرسَم الطبقةُ أوّلًا ثم تُبنى القائمةُ بعد إطارين. */
/* المرّةُ الأولى تبني القائمةَ كاملةً فتُجمِّد الخيطَ الرئيسيّ وتنتهي مهلةُ الحركة قبل أن تُرى. فنُمهل الحركةَ 450ms لتظهر أوّلًا، ثم نبني القائمة، ثم نُبقي الحركةَ ظاهرةً 900ms بعد انتهاء البناء (يُحسَب الزمنُ بعد البناء لا قبله). */
/* تظهر «صلِّ على الحبيب ﷺ» لحظةَ اللمس (pointerdown) لا بعد رفع الإصبع، وتبقى حتى تُفتح القائمة (طلبُ فريد، 25 نوفمبر 2026) */
pressShow($('#mushaf-jump'), false);
$('#mushaf-jump').addEventListener('click', ()=>{
  vibrate(6);
  qsalHold(async()=>{ await new Promise(r=>setTimeout(r,120)); openMushafPicker(); }, 1000);
});
$('#sura-q') && $('#sura-q').addEventListener('input', e=>{ renderSuraRows(e.target.value); $('#sura-list').scrollTop=0; });
$('#sura-overlay-back').addEventListener('click', ()=>{ openMushafPicker(); });
$('#sura-overlay-close').addEventListener('click', closeSuraOverlay);
$('#sura-overlay').addEventListener('click', e=>{ if(e.target.id==='sura-overlay') closeSuraOverlay(); });

/* ==================== البحث في القرآن (اسم سورة أو كلمة) ==================== */
function normalizeArabic(s){
  return (s||'')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/g,'')
    .replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627')
    .replace(/[\u0649\u06CC]/g,'\u064A')
    .replace(/\u0629/g,'\u0647')
    .replace(/\s+/g,' ')
    .trim();
}
/* نمط مرن يتجاوز التشكيل بين حروف الكلمة، للبحث والتظليل داخل النصّ الأصلي المُشكَّل */
function buildQuranFuzzyRegex(q){
  const DIA='[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u08D3-\\u08FF\\u0640]*';
  const cls={ 'أ':'[أإآاٱ]','إ':'[أإآاٱ]','آ':'[أإآاٱ]','ا':'[أإآاٱ]','ٱ':'[أإآاٱ]','ى':'[ىي]','ي':'[ىي]','ة':'[ةه]','ه':'[ةه]' };
  let pat='';
  /* «مالي»: متّصلةٌ في رسمٍ ومنفصلةٌ «ما لي» في آخر (النمل 20، يس 22) فتُقبَل بالوجهين */
  for(const ch of q.trim().replace(/(^|\s)ما\s?لي(?=\s|$)/g,'$1ما\u0001لي')){
    if(ch==='\u0001'){ pat+='\\s*'; continue; }
    if(/\s/.test(ch)){ pat+='\\s+'; continue; }
    const esc=ch.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    pat += (cls[ch]||esc)+DIA;
  }
  return pat ? new RegExp(pat) : null;
}
function runQuranSearch(q){
  const wrap=$('#search-results'); if(!wrap) return;
  q=(q||'').trim();
  if(!q){ wrap.innerHTML='<div class="search-hint">اكتب اسم سورة (مثل: الكهف) أو كلمة من آية (مثل: الرحمن)</div>'; return; }
  if(!WIRD){ wrap.innerHTML='<div class="search-hint">جارٍ تحميل المصحف…</div>'; return; }
  const qNorm=normalizeArabic(q);
  let html='';
  const suraHits = WIRD.sur.map((s,idx)=>({idx,s})).filter(x=> normalizeArabic(x.s.n).includes(qNorm)).slice(0,8);
  if(suraHits.length){
    html += '<div class="search-hint" style="text-align:right; padding:10px 20px 4px;">سُوَر</div>';
    suraHits.forEach(x=>{
      html += '<button type="button" class="search-result" data-jump-sura="'+x.idx+'"><span class="sr-sura">سورة</span><span class="sr-txt">'+escapeHtml(x.s.n)+'</span></button>';
    });
  }
  if(qNorm.length>=2){
    const rx=buildQuranFuzzyRegex(q);
    if(rx){
      const hits=[];
      for(let i=0;i<WIRD.a.length;i++){
        const m=rx.exec(qFix(WIRD.a[i].t));
        if(m){ hits.push({i, m}); if(hits.length>=40) break; }
      }
      if(hits.length){
        html += '<div class="search-hint" style="text-align:right; padding:10px 20px 4px;">آيات ('+hits.length+(hits.length>=40?'+':'')+')</div>';
        hits.forEach(h=>{
          const si=suraOf(h.i), t=qFix(WIRD.a[h.i].t), mi=h.m.index, ml=h.m[0].length;
          let snippet=null;
          if(kfOn()){            // نصُّ المجمع: تُبرَز الكلماتُ نفسُها
            const kw=qAya(h.i).split(/\s+/), n=x=>x.split(/\s+/).filter(Boolean).length, p=t.slice(0,mi), a=n(p)-(p && !/\s$/.test(p) ? 1 : 0), b=n(t.slice(0,mi+ml));
            snippet = kw.length===n(t) ? escapeHtml(kw.slice(0,a).join(' '))+' <mark>'+escapeHtml(kw.slice(a,b).join(' '))+'</mark> '+escapeHtml(kw.slice(b).join(' ')) : escapeHtml(kw.join(' '));
          }
          if(snippet===null) snippet = escapeHtml(t.slice(0,mi))+'<mark>'+escapeHtml(t.slice(mi,mi+ml))+'</mark>'+escapeHtml(t.slice(mi+ml));
          html += '<button type="button" class="search-result" data-jump-aya="'+h.i+'"><span class="sr-sura">سورة '+escapeHtml(WIRD.sur[si].n)+' — آية '+AR(h.i-WIRD.sur[si].i+1)+'</span><span class="sr-txt">'+snippet+'</span></button>';
        });
      } else if(!suraHits.length){
        html='<div class="search-hint">لم يُعثر على نتائج لـ«'+escapeHtml(q)+'»</div>';
      }
    }
  } else if(!suraHits.length){
    html='<div class="search-hint">اكتب حرفين على الأقلّ للبحث في الآيات</div>';
  }
  wrap.innerHTML = html || '<div class="search-hint">لم يُعثر على نتائج</div>';
}
function closeSearchOverlay(){ $('#search-overlay').classList.remove('show'); }
function flashSearchHit(el){
  const t=el.parentElement && el.parentElement.querySelector('.aya-t[data-tai="'+el.dataset.ai+'"]');
  el.classList.add('search-hit'); if(t) t.classList.add('search-hit-t');
  setTimeout(()=>{ el.classList.remove('search-hit'); if(t) t.classList.remove('search-hit-t'); }, 4000);
}
function jumpToSuraFromSearch(idx){
  closeSearchOverlay(); vibrate(6);
  settings.mushafSura=idx; saveSettings();
  const sel=$('#sura-select'); if(sel) sel.value=idx;
  setTimeout(()=> scrollToSura(idx, true), 250);
}
function jumpToAyaFromSearch(ai){
  closeSearchOverlay(); vibrate(6);
  const si=suraOf(ai);
  settings.mushafSura=si; saveSettings();
  const sel=$('#sura-select'); if(sel) sel.value=si;
  /* الانتقالُ الدقيق إلى الآية (طلبُ فريد، 22 أكتوبر 2026): scrollIntoView وحدَه لا يصيب الموضعَ في مصحفٍ طولُه مليون بكسل
     لأنّ الكتلَ البعيدةَ لا تُرسَم قبل الوصول؛ فنستعمل mushafGoto (يصحّح الموضعَ حتى يستقرّ) ثم نُبرز نصَّ الآية ورقمَها بلونٍ ظاهرٍ. */
  const go=n=>{
    const num=document.querySelector('#wird-body .wird-num[data-ai="'+ai+'"]');
    if(!num){ if(n<10) setTimeout(()=>go(n+1),150); else scrollToSura(si, true); return; }
    scrollToAya(ai, false);
    setTimeout(()=>{ scrollToAya(ai, false); flashSearchHit(num); }, 450);
  };
  setTimeout(()=>go(0), 250);
}
$('#search-results') && $('#search-results').addEventListener('click', e=>{
  const btn=e.target.closest('.search-result'); if(!btn) return;
  if(btn.dataset.jumpSura!=null) jumpToSuraFromSearch(parseInt(btn.dataset.jumpSura));
  else if(btn.dataset.jumpAya!=null) jumpToAyaFromSearch(parseInt(btn.dataset.jumpAya));
});
let __quranSearchT=null;
$('#quran-search-input') && $('#quran-search-input').addEventListener('input', e=>{
  clearTimeout(__quranSearchT);
  const v=e.target.value;
  __quranSearchT=setTimeout(()=> runQuranSearch(v), 180);
});
$('#quran-search-btn') && $('#quran-search-btn').addEventListener('click', ()=>{
  vibrate(6);
  $('#search-overlay').classList.add('show');
  runQuranSearch($('#quran-search-input').value);
  setTimeout(()=> $('#quran-search-input').focus(), 250);
});
$('#search-overlay-close').addEventListener('click', closeSearchOverlay);
$('#search-overlay').addEventListener('click', e=>{ if(e.target.id==='search-overlay') closeSearchOverlay(); });

/* ==================== الاستماع بصوت القرّاء ==================== */
function saadiFiles(){
  const A='https://archive.org/download/a51208aaaaaaaaaaaaaa/', B='https://archive.org/download/jafar-al-saadi/';
  const N=['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف'];
  const f={};
  N.forEach((n,i)=>{ f[i+1]=A+encodeURIComponent(pad3(i+1)+' - '+n+'.mp3'); });
  f[34]=B+'034.mp3'; f[75]=B+'075.mp3';
  return f;
}
/* عبد المغيث معروف — ليس في mp3quran. المتاحُ منه على archive.org (رفعه مستخدمٌ من «منتدى الفردوس»، بلا ترخيصٍ مذكور)
   سورتان فقط برواية ورش: المؤمنون (23) والقمر (54). تُبَثّ من هناك ولا تدخل المستودع، وتبقى باقي السور
   «غير مسجّلة» بصوته حتى يتوفّر مصحفٌ كاملٌ بإذن (قائمةُ السور تُبنى من هذه الخريطة). */
function maaroufFiles(){
  const A='https://archive.org/download/023_2hhhhhhhhhhhhhhhh0210503/', f={};
  [23,54].forEach(n=>{ f[n]=A+encodeURIComponent('عبد المغيث معروف  برواية ورش سورة رقم '+pad3(n)+'.mp3'); });
  return f;
}
/* hq: التسجيلُ نفسُه بجودةٍ أعلى (أمرُ فريد «أعلى دقّةٍ في الصوت»، 24 ديسمبر 2026): mp3quran يبثّ عبد الباسط بـ32kbps والمعيقلي بـ64 والغامدي بـ96،
   وquranicaudio.com يبثّها بـ192 و256 و256. قوبلت مدّةُ السور الـ114 وغلافُ الصوت بين المصدرين: تطابقٌ تامّ، إلّا ما في hqNot (المائدةُ غائبةٌ
   وتسعُ سورٍ مبتورةٌ عند المعيقلي هناك) فتبقى من mp3quran. والحذيفي ومحمد أيوب تسجيلاهما هناك مختلفان، فلم يُبدَّلا. */
const RECITERS=[
  {id:'ghamdi',      name:'سعد الغامدي',      exact:'سعد الغامدي',   match:['الغامدي'],
    fallback:'https://server9.mp3quran.net/s_gmd/', hq:'https://download.quranicaudio.com/quran/sa3d_al-ghaamidi/complete/'},
  {id:'shur',       name:'سعود الشريم',      exact:'سعود الشريم',   match:['الشريم']},
  {id:'minshawi',    name:'محمد المنشاوي',     exact:'محمد صديق المنشاوي', match:['المنشاوي']},
  {id:'minshawi-mjwd', name:'المنشاوي (مجوّد)', exact:'محمد صديق المنشاوي', match:['المنشاوي'],
    prefer:/مجود/, fallback:'https://server10.mp3quran.net/minsh_mjwd/'},
  {id:'abdulbasit',  name:'عبد الباسط عبد الصمد', exact:'عبد الباسط عبد الصمد', match:['الباسط'],
    prefer:/حفص.*مرتل/, fallback:'https://server7.mp3quran.net/basit/', hq:'https://download.quranicaudio.com/quran/abdul_basit_murattal/'},
  {id:'qzabri',      name:'عمر القزابري',      exact:'عمر القزابري',  match:['القزابري'],
    fallback:'https://server11.mp3quran.net/qzabri/'},
  {id:'souilis',     name:'يونس اسويلص',       exact:'يونس اسويلص',   match:['اسويلص','سويلص','سويلس']},
  {id:'harraz',      name:'هشام الهراز',       exact:'هشام الهراز',   match:['الهراز','هراز']},
  /* جعفر السعدي — ليس في mp3quran، فمصدرُه archive.org: «مصحف جعفر السعدي
     رواية ورش، المصحف المرتل» (1–18 كاملة)، ومن مجموعةٍ ثانيةٍ سبأ والقيامة
     المنصوصُ في عنوانيهما «برواية ورش عن نافع». وقِيس كلُّ ملفٍّ بسرعة القارئ
     نفسِه (ثانيةٌ لكلّ حرف) فكانت كلُّها سورًا كاملة. واستُبعد ما سواها: الروم
     وفصّلت مقطعان لا سورتان، وفاطر والمزّمّل لم تُذكر روايتُهما. */
  {id:'saadi',       name:'جعفر السعدي',       files:saadiFiles(),    moshaf:'المصحف المرتّل — رواية ورش'},
  {id:'maarouf',     name:'عبد المغيث معروف',  files:maaroufFiles(),  moshaf:'برواية ورش — سورتان فقط حاليًّا'},
  {id:'turki',       name:'بدر التركي',        exact:'بدر التركي',    match:['التركي'],
    fallback:'https://server6.mp3quran.net/turki/'},
  {id:'mhmd-lfkyh',  name:'محمد الفقيه اليمني', match:['الفقيه']},
  {id:'koshi',       name:'العيون الكوشي',     exact:'العيون الكوشي', match:['الكوشي']},
  {id:'maher',       name:'ماهر المعيقلي',     exact:'ماهر المعيقلي', match:['المعيقلي'],
    hq:'https://download.quranicaudio.com/quran/maher_256/', hqNot:[2,5,14,19,76,77,92,94,95,100]},
  {id:'qtami',       name:'ناصر القطامي',      exact:'ناصر القطامي',  match:['القطامي']},
  {id:'jaleel',      name:'خالد الجليل',       exact:'خالد الجليل',   match:['الجليل']},
  {id:'hzza',        name:'هزاع البلوشي',      exact:'هزاع البلوشي',  match:['البلوشي','هزاع']},
  /* أضافها فريد (3 نوفمبر 2026) — من mp3quran: ياسين الجزائري (ورش، كامل)، عبد العزيز سحيم (ورش، 16 سورة فقط فتظهر البقيّةُ «غير مسجّلة»)، علي جابر (حفص، كامل) */
  {id:'yassin-j',    name:'ياسين الجزائري',    exact:'القارئ ياسين',  match:['القارئ ياسين']},
  {id:'sahim',       name:'عبد العزيز سحيم',   exact:'عبدالعزيز سحيم', match:['سحيم']},
  {id:'alijaber',    name:'علي جابر',          exact:'علي جابر',      match:['علي جابر']},
  /* أئمّةُ الحرمين وغيرُهم (طلبُ فريد، 3 نوفمبر 2026): حفص مرتّل كاملٌ في mp3quran لكلٍّ منهم */
  {id:'sudais',      name:'عبد الرحمن السديس', exact:'عبدالرحمن السديس', match:['السديس']},
  {id:'ydosari',     name:'ياسر الدوسري',      exact:'ياسر الدوسري',  match:['ياسرالدوسري']},
  {id:'bleila',      name:'بندر بليلة',        exact:'بندر بليله',    match:['بليله','بليلة']},
  {id:'ajmi',        name:'أحمد بن علي العجمي', exact:'أحمد بن علي العجمي', match:['العجمي']},
  {id:'juhani',      name:'عبد الله الجهني',   exact:'عبدالله عواد الجهني', match:['الجهني']},
  {id:'ayyub',       name:'محمد أيوب',         exact:'محمد أيوب',     match:['أيوب'], prefer:/حفص.*مرتل/},
  {id:'hudhaifi',    name:'علي الحذيفي',       exact:'علي بن عبدالرحمن الحذيفي', match:['علي بن عبدالرحمن الحذيفي'], prefer:/حفص/},
  /* قسمُ «قالون عن نافع» (طلبُ فريد، 3 نوفمبر 2026) — قرّاءُ تونس، الاستماعُ فقط. المصدر assabile.com (أذن به صاحبُ السبيل
     لفريد)، والروابطُ في qalun.js المولَّد بـ tools/build-qalun.py. لا CORS عندهم فلا تنزيلَ للجهاز. */
  {id:'qalun-barrak',   name:'علي البرّاق',        qalun:1},
  {id:'qalun-munir',    name:'منير التونسي',       qalun:1},
  {id:'qalun-gardelli', name:'جوهر القردلي',       qalun:1},
  {id:'qalun-snina',    name:'محمد أبو سنينة',     qalun:1},
  {id:'qalun-kthiri',   name:'العربي الكثيري',     qalun:1},
  {id:'qalun-saadaoui', name:'عبد المانع السعداوي', qalun:1},
];
const normName = s => (s||'').replace(/\s+/g,'');
/* هل يملك القارئ مصحفًا كاملًا (114 سورة)؟ لتفادي التسجيلات الجزئية (جزء عمّ...) */
function moshafFull(m){ return (parseInt(m && m.surah_total)||0) >= 114; }
function reciterHasFull(x){ return (x && x.moshaf || []).some(moshafFull); }
/* اختيار القارئ الفرد (أقصر اسم = تجنّب التسجيلات المشتركة مثل «الشريم والسديس»)
   المقارنة بلا مسافات لأنّ API يكتب بعض الأسماء «عبدالباسط» بلا فواصل */
function findReciter(list, r){
  if(r.exact){ const ex=list.find(x=> normName(x.name)===normName(r.exact)); if(ex) return ex; }
  const matches=list.filter(x=> r.match.some(m=> normName(x.name).includes(normName(m))));
  if(!matches.length) return null;
  // فضّل من يملك مصحفًا كاملًا، ثم الأقصر اسمًا
  matches.sort((a,b)=>{
    const fa=reciterHasFull(a)?0:1, fb=reciterHasFull(b)?0:1;
    if(fa!==fb) return fa-fb;
    return (a.name||'').length-(b.name||'').length;
  });
  return matches[0];
}
/* اختيار المصحف: prefer يحدّد مصحفًا بعينه (مثل المجوّد)، وإلا المرتّل الكامل
   (تجنّب المعلّم/المكرّر/المجوّد/الأجزاء — ونُلزم أن يكون كاملًا 114 سورة) */
function pickMoshaf(moshafs, prefer){
  if(!moshafs || !moshafs.length) return null;
  let cands;
  if(prefer){
    cands=moshafs.filter(m=> prefer.test(m.name||''));
    if(!cands.length) return null; // المطلوب غير موجود — يُستعمل الرابط الاحتياطي
  }else{
    const bad=/معلم|مكرر|تعليم|للأطفال|مجود|جزء|قصار/;
    cands=moshafs.filter(m=> !bad.test(m.name||''));
    // ألزِم المصحف الكامل إن وُجد، حتى لا تُختار الأجزاء التي لا تشغّل السور الكبيرة
    const full=cands.filter(moshafFull);
    if(full.length) cands=full;
  }
  if(!cands.length) cands=moshafs.slice();
  cands.sort((a,b)=> (parseInt(b.surah_total)||0)-(parseInt(a.surah_total)||0));
  return cands[0];
}
/* ليست المصاحفُ كلُّها كاملةً عند المصدر: من القرّاء من لم يُسجَّل له إلا
   بعضُ السور. وكانت السورةُ الناقصة تُطلب فيقع الطلبُ على 404، فلا يُقال
   للمستمع إنّها غير مسجّلة، بل يُقال «ضعفٌ في الاتّصال» ويُعاد الطلبُ بلا
   انتهاء. والواجهةُ تُعطي قائمةَ سورِ كلِّ مصحفٍ (surah_list)، فنبني عليها. */
function surahSet(s){
  const a=String(s||'').split(',').map(x=>parseInt(x,10)).filter(x=>x>=1&&x<=114);
  return a.length ? new Set(a) : null;
}
function suraNumOf(si){ return (WIRD && WIRD.sur && WIRD.sur[si]) ? WIRD.sur[si].s : (si+1); }
/* هل عند هذا القارئ هذه السورة؟ وبلا قائمةٍ نُحسِن الظنّ (رابطٌ احتياطيّ) */
function reciterHasSura(info, si){
  if(!info || !info.list) return true;
  return info.list.has(suraNumOf(si));
}
/* أقربُ سورةٍ يملكها — أمامًا ثمّ خلفًا. تُستعمل حين يُبدَّل القارئ لا حين
   تُختار سورةٌ بعينها: من اختار سورةً أراد تلك السورةَ لا بديلًا عنها. */
function nearestOwnedSura(info, si){
  const N=(WIRD && WIRD.sur) ? WIRD.sur.length : 114;
  if(reciterHasSura(info, si)) return si;
  for(let d=1; d<N; d++){
    if(si+d<N && reciterHasSura(info, si+d)) return si+d;
    if(si-d>=0 && reciterHasSura(info, si-d)) return si-d;
  }
  return null;
}
function suraNameOf(si){ return (WIRD && WIRD.sur && WIRD.sur[si]) ? WIRD.sur[si].n : ''; }
/* بيانٌ صريحٌ حين لا تكون السورةُ مسجّلةً — بدل الصمت أو دعوى ضعف الاتّصال */
function tellSuraMissing(info, si, quiet){
  const nm=suraNameOf(si), who=(info&&info.name)||'هذا القارئ';
  const st=$('#reciter-status'); if(st && !quiet) st.textContent='سورة '+nm+' غير مسجّلة بصوت '+who;
  try{ showToast('سورة '+nm+' لم تُسجَّل بصوت '+who+' — اختر قارئًا آخر', 4200); }catch(e){}
  if(!quiet) setPlayBtn(false);
}
let __reciterCatalog=null, __reciterFetching=null, __rcatStale=false;
async function fetchReciterCatalog(){
  if(__reciterCatalog && !__rcatStale) return __reciterCatalog;
  if(__reciterFetching) return __reciterFetching;
  __reciterFetching=(async()=>{
    try{
      const res=await fetch('https://www.mp3quran.net/api/v3/reciters?language=ar', {mode:'cors'});
      if(!res.ok) throw new Error('http '+res.status);
      const data=await res.json();
      const list=data.reciters||[];
      const map={};
      if(!window.QALUN){ try{ await loadScript('qalun.js'); }catch(e){} }
      RECITERS.forEach(r=>{
        if(r.external) return;
        if(r.qalun){ const q=window.QALUN && window.QALUN[r.id]; if(q){ map[r.id]={ server:'', files:q.files, name:r.name,
          moshaf:'قالون عن نافع — مرتّل', noDl:true, list:new Set(Object.keys(q.files).map(Number)) }; } return; }
        /* قارئٌ بخريطةِ ملفّاتٍ صريحة (من غير mp3quran): سورُه ما في الخريطة وحدَها */
        if(r.files){ map[r.id]={ server:'', files:r.files, name:r.name, moshaf:r.moshaf||'',
          list:new Set(Object.keys(r.files).map(Number)) }; return; }
        const found=findReciter(list, r);
        const m=found && pickMoshaf(found.moshaf, r.prefer);
        if(m && m.server){ map[r.id]={ rid:r.id, server:m.server, name:r.name, moshaf:m.name, list:surahSet(m.surah_list) }; }
        else if(r.fallback){ map[r.id]={ rid:r.id, server:r.fallback, name:r.name, moshaf:'', list:null }; }
      });
      __reciterCatalog=map; __rcatStale=false;
      rcatSave(map);
      return map;
    }catch(e){
      /* بلا اتّصال: آخرُ فهرسٍ محفوظٍ على الجهاز، فتُعرَف روابطُ السور المُنزَّلة وتُسمَع (طلبُ فريد، 30 نوفمبر 2026) */
      const saved=rcatLoad();
      if(__reciterCatalog && __rcatStale) return __reciterCatalog;
      if(saved){ __reciterCatalog=saved; __rcatStale=true; return saved; }
      /* ولا فهرسَ محفوظًا بعد (أوّلُ استعمالٍ بلا اتّصال): الروابطُ الاحتياطيّةُ الثابتة لمن له رابطٌ ثابت */
      const fb={}; RECITERS.forEach(r=>{ if(r.fallback && !r.external) fb[r.id]={ rid:r.id, server:r.fallback, name:r.name, moshaf:'', list:null }; });
      if(Object.keys(fb).length){ __reciterCatalog=fb; __rcatStale=true; return fb; }
      __reciterCatalog=null; throw e; }
    finally{ __reciterFetching=null; }
  })();
  return __reciterFetching;
}
function pad3(n){ return String(n).padStart(3,'0'); }
const RCAT_KEY='az_rcat';
function rcatSave(map){
  try{
    const o={};
    for(const id in map){ const m=map[id]; o[id]=Object.assign({}, m, { list: m.list ? [...m.list] : null }); }
    localStorage.setItem(RCAT_KEY, JSON.stringify({ t:Date.now(), m:o }));
  }catch(e){}
}
function rcatLoad(){
  try{
    const d=JSON.parse(localStorage.getItem(RCAT_KEY)||'null'); if(!d || !d.m) return null;
    const map={};
    for(const id in d.m){ const m=d.m[id]; map[id]=Object.assign({}, m, { list: Array.isArray(m.list) ? new Set(m.list) : null }); }
    return Object.keys(map).length ? map : null;
  }catch(e){ return null; }
}

/* ==================== تنزيلُ التلاوات على الجهاز ====================
   التلاوةُ تُبَثُّ من الشبكة في كلّ مرّة، فمن كان في سفرٍ أو بلا اتّصالٍ
   انقطع عنه القرآن، ومن كان على بياناتٍ محدودةٍ أنفقها في المكرّر. فمن
   نزّل سورةً صارت على جهازه: تُفتح دون إنترنت ولا تُحمَّل ثانيةً أبدًا.

   والمخزنُ ‎azkari-qdl‎ منفصلٌ عن مخزون التطبيق، والعاملُ الخدميُّ يُقدّم
   منه ويستثنيه من المحو عند الترقية. وخوادمُ mp3quran تُتيح ‎CORS‎ فيمكن
   قراءةُ الملفّ وحفظُه (لا يجوز حفظُ ردٍّ مُعتِم). */
const QDL_CACHE='azkari-qdl';
let __qdlSet=null;                 /* مجموعةُ الروابط المُنزَّلة — تُقرأ مرّةً */
const __qdlBusy=new Map();         /* الجاري تنزيلُه: رابط ⇐ {pct, abort} */

async function qdlCache(){ return caches.open(QDL_CACHE); }
async function qdlRefresh(){
  try{
    const c=await qdlCache();
    __qdlSet=new Set((await c.keys()).map(r=>r.url));
  }catch(e){ __qdlSet=new Set(); }
  return __qdlSet;
}
async function qdlReady(){ return __qdlSet || await qdlRefresh(); }
function qdlHas(url){ return !!(__qdlSet && __qdlSet.has(url)); }
/* رابطُ السورة عند القارئ الحاليّ — هو مفتاحُ المخزن، فلكلّ قارئٍ نسختُه */
/* رابطُ السورة عند القارئ: من خريطته إن كانت له، وإلّا على نمط mp3quran */
function reciterSuraUrl(info, num){
  if(info.files) return info.files[num] || null;
  const base=info.server + pad3(num) + '.mp3', r=info.rid && RECITERS.find(x=>x.id===info.rid);
  if(!r || !r.hq || (r.hqNot && r.hqNot.includes(num))) return base;
  const hq=r.hq + pad3(num) + '.mp3';
  if(qdlHas(hq)) return hq; if(qdlHas(base)) return base;        // ما نُزّل من قبلُ يُسمَع كما هو
  return recHQ() && !__hqOff ? hq : base;
}
/* جودةُ التلاوة: الأعلى افتراضًا، و«توفير البيانات» من الإعدادات (أو من توفير البيانات في الهاتف) */
let __hqOff=false;
function recHQ(){ if(settings.recQ) return settings.recQ!=='lo'; try{ return !(navigator.connection && navigator.connection.saveData); }catch(e){ return true; } }
/* تعذّر المصدرُ الأعلى: يُكمَل من mp3quran من الموضع نفسِه، دون أن يشعر المستمع */
function hqFallback(a){
  if(__hqOff || !a || !a.error || !/quranicaudio\.com/.test(a.currentSrc||a.src||'')) return false;
  if(!navigator.onLine) return false;
  __hqOff=true; const info=currentReciterInfo(); if(!info || __audioSura==null) return false;
  const pos=a.currentTime||0, src=reciterSuraUrl(info, suraNumOf(__audioSura));
  a.addEventListener('loadedmetadata', ()=>{ try{ if(pos>1) a.currentTime=pos; }catch(e){} }, {once:true});
  setAudioSrc(a, src); __recPos=pos; if(__wantPlay) a.play().then(()=>{ setPlayBtn(true); const st=$('#reciter-status'); if(st) st.textContent=''; }).catch(()=>{});
  return true;
}
function qdlUrl(info, si){
  if(!info || info.noDl || !(info.server || info.files)) return null;
  if(!reciterHasSura(info, si)) return null;
  return reciterSuraUrl(info, suraNumOf(si));
}
/* العددُ على وجهه في العربيّة: المثنّى لا يسبقه عدد، والقلّةُ جمعُها
   «تلاوات»، وما جاوز العشرَ يُفرَد تمييزُه. */
function qdlCountLabel(k){
  if(k===1) return 'تلاوةٌ واحدة';
  if(k===2) return 'تلاوتان';
  if(k<=10) return AR(k)+' تلاوات';
  return AR(k)+' تلاوة';
}
function qdlFmt(b){
  if(!b) return '—';
  if(b>=1073741824) return String(+(b/1073741824).toFixed(1))+' غ.ب';
  return b>=1048576 ? String(+(b/1048576).toFixed(1))+' م.ب' : Math.max(1,Math.round(b/1024))+' ك.ب';
}
/* التنزيلُ بالتدفّق ليُعرَض التقدّمُ رقمًا، ويُمكنَ إيقافُه في منتصفه */
async function qdlDownload(url, onPct){
  if(qdlHas(url) || __qdlBusy.has(url)) return false;
  const ctl=new AbortController();
  __qdlBusy.set(url, { pct:0, abort:()=>ctl.abort() });
  try{
    const res=await fetch(url, { mode:'cors', signal:ctl.signal });
    if(!res.ok) throw new Error('http '+res.status);
    const total=+(res.headers.get('content-length')||0);
    let got=0; const parts=[];
    const rd=res.body && res.body.getReader ? res.body.getReader() : null;
    if(rd){
      for(;;){
        const {done,value}=await rd.read();
        if(done) break;
        parts.push(value); got+=value.length;
        const pct= total ? Math.min(99, Math.round(got*100/total)) : 0;
        const st=__qdlBusy.get(url); if(st) st.pct=pct;
        if(onPct) onPct(pct, got, total);
      }
    } else { parts.push(new Uint8Array(await res.arrayBuffer())); }
    const blob=new Blob(parts, { type: res.headers.get('content-type')||'audio/mpeg' });
    const store=new Response(blob, { headers:{
      'Content-Type': blob.type, 'Content-Length': String(blob.size), 'Accept-Ranges':'bytes' } });
    const c=await qdlCache(); await c.put(url, store);
    (await qdlReady()).add(url);
    if(onPct) onPct(100, blob.size, blob.size);
    return true;
  }catch(e){
    if(e && e.name==='AbortError') return false;
    throw e;
  }finally{ __qdlBusy.delete(url); }
}
async function qdlRemove(url){
  const c=await qdlCache(); await c.delete(url);
  if(__qdlSet) __qdlSet.delete(url);
}
/* حجمُ ما نُزّل فعلًا — يُقرأ من المخزن لا يُقدَّر تقديرًا */
async function qdlStats(){
  try{
    const c=await qdlCache(); const ks=await c.keys();
    let bytes=0;
    for(const r of ks){
      const m=await c.match(r);
      const n=m ? +(m.headers.get('content-length')||0) : 0;
      if(n) bytes+=n; else if(m){ try{ bytes+=(await m.clone().blob()).size; }catch(e){} }
    }
    return { count:ks.length, bytes };
  }catch(e){ return { count:0, bytes:0 }; }
}
async function qdlFree(){
  try{ const e=await navigator.storage.estimate();
       return { quota:e.quota||0, usage:e.usage||0, free:Math.max(0,(e.quota||0)-(e.usage||0)) };
  }catch(e){ return null; }
}
/* أيقونات SVG بأسلوب GitHub تُدرَج ديناميكيًّا */
const ICON_PLAY  = '<svg class="gh-ic" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M7 4v16l13-8z"/></svg>';
const ICON_PAUSE = '<svg class="gh-ic" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
function setPlayBtn(playing){
  if(__lsNow) playing=false;
  const b=$('#reciter-play'); if(b) b.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
  try{ rpDecor(playing); }catch(e){}
  try{ markListenActive(); renderReciterChips(); }catch(e){}
}
/* ---- شريطُ موضعِ التلاوة ---- */
function fmtClock(t){
  if(!isFinite(t) || t<0) t=0;
  const h=Math.floor(t/3600), m=Math.floor(t%3600/60), sec=Math.floor(t%60);
  if(h) return h+':'+(m<10?'0':'')+m+':'+(sec<10?'0':'')+sec;
  return m+':'+(sec<10?'0':'')+sec;
}
let __rpDrag=false, __eqOn=false;
/* المُعدِّلُ النابض: لا نُعيد بناءَ البطاقات والصفوف إلّا إذا تغيّرت
   حالةُ التشغيل حقًّا، لا في كلّ نبضةِ وقت */
function eqSync(){
  const on=audioPlaying();
  if(on===__eqOn) return;
  __eqOn=on;
  try{ markListenActive(); renderReciterChips(); }catch(e){}
}
const RP_BARS=[['#rp-range','#rp-cur','#rp-dur'],['#lsp-range','#lsp-cur','#lsp-dur']];   // بطاقةُ القرآن، وشريطُ الدعاة والقصص
function rpPaint(){
  eqSync();
  const a=$('#reciter-audio'); if(!a) return;
  const b=RP_BARS[__lsNow?1:0], r=$(b[0]); if(!r) return;
  const dur=isFinite(a.duration)? a.duration : 0;
  const cur=a.currentTime||0;
  if(!__rpDrag){
    const v = dur ? Math.round(cur/dur*1000) : 0;
    r.value=v; r.style.setProperty('--pct', (v/10)+'%');
  }
  const c=$(b[1]), d=$(b[2]);
  if(c && !(__rpDrag && __lsNow)) c.textContent=fmtClock(cur);
  if(d) d.textContent=dur? fmtClock(dur) : '—:—';
}
(function(){
  const a=$('#reciter-audio');
  if(!a) return;
  ['timeupdate','loadedmetadata','durationchange','seeked','emptied'].forEach(ev=>
    a.addEventListener(ev, rpPaint));
  /* المُعدِّلُ النابض في بطاقة القارئ وفي صفّ السورة يتبع حالةَ التشغيل */
  ['playing','pause','ended'].forEach(ev=> a.addEventListener(ev, ()=>{
    __eqOn=!audioPlaying(); eqSync();
  }));
  RP_BARS.forEach(bar=>{
  const r=$(bar[0]); if(!r) return;
  const live=()=>{ __rpDrag=true; r.style.setProperty('--pct', (r.value/10)+'%');
    const dur=isFinite(a.duration)? a.duration : 0;
    const c=$(bar[1]); if(c && dur) c.textContent=fmtClock(r.value/1000*dur); };
  const commit=()=>{
    if(!__rpDrag) return;                       // change وtouchend وmouseup تأتي معًا: كان كلُّ سحبٍ ثلاثَ انتقالات، ولمسُ الشريط بلا سحبٍ يقفز بالصوت
    const dur=isFinite(a.duration)? a.duration : 0;
    if(dur) a.currentTime = r.value/1000*dur;
    __rpDrag=false; vibrate(4); rpPaint();
  };
  r.addEventListener('input', live);
  r.addEventListener('change', commit);
  r.addEventListener('touchend', commit);
  r.addEventListener('mouseup', commit);
  });
})();

/* ===== سماع الأذكار بمقاطع صوتية حقيقية (يظهر الزرّ فقط لمن له مقطع) =====
   المفتاح = tab_id (نفس data-pid). تُملأ عند توفّر المقاطع في مجلد audio/dhikr/ */
const AZKAR_AUDIO = {
  // مثال: 'morning_10':'audio/dhikr/tasbih.mp3',
};
let __dhikrPid=null;
function refreshDhikrBtns(){
  const a=$('#dhikr-audio'); const cur=(a && !a.paused)?__dhikrPid:null;
  document.querySelectorAll('.dhikr-play').forEach(b=>{ b.innerHTML = (b.dataset.pid===cur)?ICON_PAUSE:ICON_PLAY; });
}
function toggleDhikrAudio(pid){
  const a=$('#dhikr-audio'); const src=AZKAR_AUDIO[pid]; if(!a||!src) return;
  if(__dhikrPid===pid && !a.paused){ a.pause(); return; }
  try{ const r=$('#reciter-audio'); if(r){ setWantPlay(false); r.pause(); } }catch(e){}
  a.src=src; a.currentTime=0; __dhikrPid=pid;
  a.play().catch(()=>{}); vibrate(6);
}
['play','pause','ended'].forEach(ev=> $('#dhikr-audio') && $('#dhikr-audio').addEventListener(ev, refreshDhikrBtns));
/* حرفُ البطاقة: أوّلُ حرفٍ من اسم الشُّهرة (آخرِ كلمة)، فهو أميَزُ من أوّل الاسم */
function reciterMonogram(name){
  const w=String(name||'').trim().split(/\s+/);
  let t=w[w.length-1]||'';
  t=t.replace(/^\(|\)$/g,'').replace(/^ال/,'');
  return t.charAt(0) || '؟';
}
const EQZ='<span class="eqz"><i></i><i></i><i></i></span>';
/* صورٌ حرّةُ الترخيص (ويكيميديا كومنز) — النَّسبُ في credits.html؛ من لا صورةَ له يبقى بحرفه */
/* ملاحظة: `'src'` مفصولةً في قوالب <img> أدناه عمدًا — ماسحُ التحميل المسبق في كروم يلتقط أحيانًا «src=\"…'+x+'…\"» من داخل السكربت فيطلب رابطًا مكسورًا (404) */
const RC_PHOTO={ghamdi:'ghamdi',shur:'shur',minshawi:'minshawi','minshawi-mjwd':'minshawi',koshi:'koshi',maher:'maher',qtami:'qtami',turki:'turki',hzza:'hzza',sudais:'sudais',bleila:'bleila',ajmi:'ajmi',juhani:'juhani',hudhaifi:'hudhaifi','qalun-barrak':'barrak',saadi:'saadi',harraz:'harraz',souilis:'souilis',qzabri:'qzabri',abdulbasit:'abdulbasit',maarouf:'maarouf','mhmd-lfkyh':'mhmd-lfkyh',jaleel:'jaleel','yassin-j':'yassin-j',sahim:'sahim',alijaber:'alijaber',ydosari:'ydosari',ayyub:'ayyub','qalun-munir':'qalun-munir','qalun-gardelli':'qalun-gardelli','qalun-snina':'qalun-snina','qalun-kthiri':'qalun-kthiri','qalun-saadaoui':'qalun-saadaoui'};
/* بطاقةُ ما يُتلى الآن بطراز التطبيق الأخير: صورةُ القارئ بحلقةٍ ذهبيّة، وصنفُ is-playing لحركتها (طلبُ فريد، 19 ديسمبر 2026) */
function rpDecor(playing){
  const pl=$('#reciter-player'), av=$('#rp-av'); if(!pl||!av) return;
  const r=RECITERS.find(x=>x.id===settings.reciter)||RECITERS[0];
  if(av.dataset.id!==r.id){
    av.dataset.id=r.id;
    av.innerHTML='<span class="rp-mono">'+escapeHtml(reciterMonogram(r.name))+'</span>'+
      (RC_PHOTO[r.id]?'<img '+'src'+'="reciters/'+RC_PHOTO[r.id]+'.webp" alt="" width="58" height="58" decoding="async" onerror="this.remove()">':'');
  }
  pl.classList.toggle('is-playing', !!playing);
}
function renderReciterChips(){
  const wrap=$('#reciter-chips'); if(!wrap) return;
  const playing=audioPlaying() && !__lsNow;
  if(wrap.childElementCount){
    wrap.querySelectorAll('button[data-id]').forEach(b=>{
      const on=b.dataset.id===settings.reciter, k=on&&playing?1:0; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');
      if((b.__k||0)===k) return; b.__k=k; const av=b.firstElementChild;
      if(RC_PHOTO[b.dataset.id]){ const e=av.querySelector('.rc-eq'); if(e) e.remove(); if(k) av.insertAdjacentHTML('beforeend','<span class="rc-eq">'+EQZ+'</span>'); }
      else av.innerHTML=k?EQZ:escapeHtml(reciterMonogram((RECITERS.find(x=>x.id===b.dataset.id)||{}).name));
    });
    try{ rpDecor(playing); }catch(e){}
    return;
  }
  const kOn=playing;
  let qHead=false;
  wrap.innerHTML = RECITERS.map(r=>{
    const on = settings.reciter===r.id;
    const head = (r.qalun && !qHead) ? (qHead=true, '<div class="rc-sec">قالون عن نافع</div>') : '';
    return head+'<button type="button" data-id="'+r.id+'" class="'+(on?'on':'')+'" aria-pressed="'+(on?'true':'false')+'">'+
      '<span aria-hidden="true" class="rc-av'+(RC_PHOTO[r.id]?' ph':'')+'">'+ (on && playing && !RC_PHOTO[r.id] ? EQZ : escapeHtml(reciterMonogram(r.name))) +
        (RC_PHOTO[r.id]?'<img class="rc-ph" '+'src'+'="reciters/'+RC_PHOTO[r.id]+'.webp" alt="" width="46" height="46" decoding="async" onerror="this.remove()">'+(on&&playing?'<span class="rc-eq">'+EQZ+'</span>':''):'')+
        (r.external?'<span class="ext">↗</span>':'')+'</span>'+
      '<span class="rc-nm">'+escapeHtml(r.name)+'</span>'+
    '</button>';
  }).join('');
  if(kOn){ const b=wrap.querySelector('button.on'); if(b) b.__k=1; }
  try{ rpDecor(playing); }catch(e){}
  rcHintArm();
  if(!wrap.__rcBound){
    wrap.__rcBound=1;
    wrap.addEventListener('click', e=>{
      const b=e.target.closest && e.target.closest('button[data-id]'); if(!b) return;
      const r=RECITERS.find(x=>x.id===b.dataset.id); if(r) onReciterPick(r);
    });
  }
}
/* تلميحٌ: يتحرّك شريطُ القرّاء إلى آخره ثم يعود، ليفهم الناسُ أنّ فيه قرّاءَ كثيرين (طلبُ فريد، 16 نوفمبر 2026) */
let __rcHintAt=0, __rcHintRaf=0, __rcHintObs=null;
function rcHintStop(){ if(__rcHintRaf){ cancelAnimationFrame(__rcHintRaf); __rcHintRaf=0; } }
function rcHintRun(){
  const w=$('#reciter-chips'); if(!w || w.offsetParent===null) return;
  const max=w.scrollWidth-w.clientWidth; if(max<80) return;
  if(Date.now()-__rcHintAt<10*60000) return; __rcHintAt=Date.now();
  const rtl=getComputedStyle(w).direction==='rtl', s0=w.scrollLeft, end=rtl?-max:max;
  const T1=3200, T2=1500, ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  let t0=0; rcHintStop();
  const stop=()=>{ rcHintStop(); ['touchstart','pointerdown','wheel'].forEach(ev=>w.removeEventListener(ev,stop)); };
  ['touchstart','pointerdown','wheel'].forEach(ev=>w.addEventListener(ev,stop,{passive:true,once:true}));
  const step=ts=>{
    if(!t0) t0=ts; const d=ts-t0;
    if(d<T1) w.scrollLeft=s0+(end-s0)*ease(d/T1);
    else if(d<T1+500) w.scrollLeft=end;
    else if(d<T1+500+T2) w.scrollLeft=end+(s0-end)*ease((d-T1-500)/T2);
    else { w.scrollLeft=s0; stop(); return; }
    __rcHintRaf=requestAnimationFrame(step);
  };
  __rcHintRaf=requestAnimationFrame(step);
}
function rcHintArm(){
  const w=$('#reciter-chips'); if(!w || __rcHintObs || !('IntersectionObserver' in window)) return;
  __rcHintObs=new IntersectionObserver(es=>{
    es.forEach(e=>{ if(e.isIntersecting && e.intersectionRatio>.6) setTimeout(rcHintRun,700); else rcHintStop(); });
  },{threshold:[0,.6]});
  __rcHintObs.observe(w);
}
let __audioSura=null; // فهرس السورة المختارة للاستماع
let __lastSura=null;            // ما كان في المشغّل قبل درسٍ أو قصّة
let __srcRid=null, __playTok=0; // القارئُ الذي يُسمَع الآن، ورقمُ آخر طلبِ تشغيل (يُبطل ما قبله)
/* سورةٌ تُسمَع الآن من القارئ المختار نفسِه: لا يُقطَع صوتُها إن تعذّرت السورةُ الجديدة، ولا تُعاد من أوّلها بلمسها ثانيةً */
function suraLive(){ const a=$('#reciter-audio'); return !!(a && a.getAttribute('src') && !__lsNow && !a.ended && __audioSura!=null && __srcRid===settings.reciter); }
/* لا يمكن تشغيلُ ما اختير: إن كان غيرُه يُسمَع بقي كما هو، وإلّا سكت المشغّلُ وعُرضت السورةُ المختارة */
function suraHold(si){
  if(__lsNow || (suraLive() && __wantPlay)) return true;
  const a=$('#reciter-audio'); if(a && a.getAttribute('src')) stopReciter();
  __audioSura=si; const n=$('#reciter-sura'); if(n) n.textContent='سورة '+suraNameOf(si);
  setPlayBtn(false); return false;
}
async function onReciterPick(r){
  vibrate(6);
  if(r.external){ window.open(r.external, '_blank', 'noopener'); return; }
  if(r.id===settings.reciter && suraLive()){ if($('#reciter-audio').paused) $('#reciter-play').click(); return; }     // هو الذي يُسمَع: لا يُعاد من أوّله
  settings.reciter=r.id; saveSettings();
  $$('#reciter-chips button').forEach(b=> b.classList.toggle('on', b.dataset.id===r.id));
  const player=$('#reciter-player'), status=$('#reciter-status');
  player.style.display='flex';
  $('#reciter-name').textContent=r.name;
  status.textContent='…جارٍ التحميل';
  try{
    const catalog=await fetchReciterCatalog();
    const info=catalog && catalog[r.id];
    if(settings.reciter!==r.id) return;             // اختير قارئٌ آخرُ أثناء التحميل
    if(!info){ status.textContent='غير متوفّر حاليًّا'; return; }
    status.textContent='';
    if(__audioSura==null) __audioSura=__lastSura!=null ? __lastSura : currentSuraFromScroll();
    try{ renderListenList(); }catch(e){}            // علاماتُ ما ليس مسجّلًا تتبع القارئ
    /* بُدِّل القارئُ لا السورة: فإن لم تكن عنده هذه السورةُ بدأنا بأقربِ ما
       يملكه وأخبرناه، ولا يُترك صامتًا. */
    if(!reciterHasSura(info, __audioSura)){
      const alt=nearestOwnedSura(info, __audioSura);
      if(alt==null){ tellSuraMissing(info, __audioSura); return; }
      const was=suraNameOf(__audioSura);
      playReciterSurah(info, alt);
      try{ showToast('سورة '+was+' لم تُسجَّل بصوت '+r.name+' — بدأنا من سورة '+suraNameOf(alt), 4600); }catch(e){}
      return;
    }
    playReciterSurah(info, __audioSura);
  }catch(e){
    status.textContent='تعذّر الاتصال — تحقّق من الإنترنت';
  }
}
function currentReciterInfo(){
  return __reciterCatalog && __reciterCatalog[settings.reciter];
}
/* السورةُ المُنزَّلة تُشغَّل من مخزن الجهاز مباشرةً (رابط blob)، لا عبر العامل الخدميّ:
   في تطبيق أندرويد لا يُضمَن أن يمرّ طلبُ الصوت من WebView بالعامل الخدميّ، فكانت لا تُسمَع دون إنترنت. */
let __qdlBlobUrl=null;
async function qdlLocalSrc(url){
  if(!url) return null;
  try{
    await qdlReady(); if(!qdlHas(url)) return null;
    const c=await qdlCache();
    const r=await c.match(url, { ignoreVary:true, ignoreSearch:true });
    if(!r) return null;
    const b=await r.blob(); if(!b || !b.size) return null;
    if(__qdlBlobUrl){ try{ URL.revokeObjectURL(__qdlBlobUrl); }catch(e){} }
    __qdlBlobUrl=URL.createObjectURL(b.type ? b : new Blob([b], {type:'audio/mpeg'}));
    return __qdlBlobUrl;
  }catch(e){ return null; }
}
async function playReciterSurah(info, si){
  if(!WIRD || !WIRD.sur[si]) return;
  const tok=++__playTok, rid=settings.reciter;
  try{ await qdlReady(); }catch(e){}
  if(tok!==__playTok) return;
  /* لا يُطلب ما ليس عند القارئ: كان الطلبُ يقع على 404 فيُستأنف بلا انتهاء */
  if(!reciterHasSura(info, si)){ tellSuraMissing(info, si, suraHold(si)); return; }
  /* بلا اتّصالٍ لا يُسمَع إلّا ما نُزّل، فيُقال السببُ لا «تعذّر التشغيل» */
  if(!navigator.onLine && !qdlHas(qdlUrl(info, si))){
    const st=$('#reciter-status');
    if(!suraHold(si) && st) st.textContent='لا اتّصال — نزِّل السورة لتُسمَع دون إنترنت';
    try{ showToast('سورة '+suraNameOf(si)+' غيرُ مُنزَّلة، ولا اتّصالَ الآن — نزِّلها وأنت متّصلٌ لتُسمَع دائمًا', 4600); }catch(e){}
    return;
  }
  // تلاوةٌ جديدة: اطوِ ما تعلّمناه من السابقة وابنِ الجدولَ من جديد
  try{ qsFoldCal(); }catch(e){}
  QSY=null; try{ qsClearYCache(); qsSetLive(null); }catch(e){}
  __audioSura=si; if(__lsNow){ __lsNow=null; lsBar(); markStory(); markDuat(); }
  __repeatPlayed=1;
  const audio=$('#reciter-audio');
  const surahNum=WIRD.sur[si].s;
  const local=await qdlLocalSrc(qdlUrl(info, si));
  if(tok!==__playTok) return;           // اختير غيرُها أثناء القراءة من المخزن
  __srcRid=rid;
  setAudioSrc(audio, local || reciterSuraUrl(info, surahNum));
  $('#reciter-sura').textContent='سورة '+WIRD.sur[si].n;
  markListenActive();
  updateMediaSession(info.name, WIRD.sur[si].n);
  const actions=$('#reciter-actions'); if(actions) actions.style.display='flex'; const rw=$('#rr-wrap'); if(rw) rw.style.display=''; rcStick();
  setWantPlay(true);
  audio.play().then(()=>{ setPlayBtn(true);
    setTimeout(()=>{ try{ if($('#s-listen').classList.contains('active')) spotReadBtn(); }catch(e){} }, 1200);   // وميضُ «اقرأ مع القارئ» وسهمُها (طلبُ فريد)
  }).catch(e=>{
    if(e && e.name==='AbortError') return;                    // بُدِّل المصدرُ أثناء البدء: الحارسُ يتولّاه
    /* رفضُ التشغيل له سببان لا يستويان: منعُ المتصفّح حتى يلمسَ المستخدمُ
       الشاشة — فيُطلب منه الضغط، وهو ينفع؛ أو عطبٌ في المصدر نفسِه — فلا
       يُغني عنه ضغطٌ، وكان يُقال له «اضغط» فيضغط ولا شيء. ونُمهل لحظةً
       ليُسجَّل الخطأُ على العنصر قبل الحكم. */
    setTimeout(()=>{
      if(hqFallback(audio) || __hqOff && !audio.error && /mp3quran/.test(audio.src)) return;
      if(audio.error) reciterSrcDead();
      else $('#reciter-status').textContent='اضغط تشغيل يدويًّا';
    }, 80);
  });
}
/* عطبٌ دائمٌ في المصدر (لا ضعفُ اتّصال): يُوقَف الاستئنافُ ويُبيَّن للمستمع */
function reciterSrcDead(){
  setWantPlay(false);          // مصدرٌ لا يُقرأ: لا معنى لمطاردته
  const st=$('#reciter-status');
  if(st) st.textContent='تعذّر تشغيل هذه السورة — جرّب قارئًا آخر';
  setPlayBtn(false);
  try{ showToast('تعذّر تشغيل هذه السورة من المصدر — جرّب قارئًا آخر', 4000); }catch(e){}
}
/* ---- تكرار السورة نفسها عدد مرّات مختار ---- */
const REPEAT_OPTIONS=[
  {id:'1',   label:'بلا تكرار'},
  {id:'2',   label:'مرّتان'},
  {id:'3',   label:'3 مرّات'},
  {id:'5',   label:'5 مرّات'},
  {id:'10',  label:'10 مرّات'},
  {id:'inf', label:'تكرار مستمرّ ∞'},
];
let __repeatMode='1', __repeatPlayed=1;
function repeatLabel(){ const o=REPEAT_OPTIONS.find(x=>x.id===__repeatMode); return o?o.label:'بلا تكرار'; }
function updateRepeatBadge(){
  const b=$('#reciter-repeat'), lbl=$('#reciter-repeat-label'); if(!b) return;
  b.classList.toggle('on', __repeatMode!=='1');
  if(lbl) lbl.textContent=repeatLabel();
}
$('#reciter-repeat') && $('#reciter-repeat').addEventListener('click', ()=>{
  vibrate(6);
  openLabelOverlay(REPEAT_OPTIONS.map(o=>Object.assign({ic:o.id==='1'?LO_IC.once:o.id==='inf'?LO_IC.inf:LO_IC.repeat},o)), __repeatMode, id=>{
    __repeatMode=id; __repeatPlayed=1;
    updateRepeatBadge(); vibrate(6);
    closeSuraOverlay();
    showToast('التكرار: '+repeatLabel(), 1600);
  }, 'كم مرّة تريد الاستماع لهذه السورة؟');
});
/* ---- قراءة نفس السورة المُتلاة أثناء الاستماع ---- */
async function readAlongCurrentSurah(){
  if(__audioSura==null) return;
  vibrate(6); rrTip(false); { const g=store.get('az_rrtip',{})||{}; g.u=(g.u||0)+1; store.set('az_rrtip',g); }
  const idx=__audioSura;
  if(!WIRD || WIRD.__riwaya!==settings.riwaya){
    try{ if(!wirdGlobal()) await loadScript(wirdFile()); WIRD=wirdGlobal(); if(WIRD) WIRD.__riwaya=settings.riwaya; }catch(e){ return; }
  }
  settings.wirdMode='mushaf'; settings.mushafSura=idx; saveSettings();
  $$('#wird-mode-seg button').forEach(b=>b.classList.toggle('on', b.dataset.m==='mushaf'));
  const wirdTab=document.querySelector('.tab[data-s="s-wird"]'); if(wirdTab) wirdTab.click();
  setTimeout(()=>{
    const sel=$('#sura-select'); if(sel) sel.value=idx;
    scrollToSura(idx, true);
    setTimeout(()=> startFollow(), 900); // بدء التتبّع التلقائي بعد الوصول للسورة
  }, 700);
}
$('#reciter-read') && $('#reciter-read').addEventListener('click', readAlongCurrentSurah);


/* ===================== نوافذُ الشرح وبطاقةُ الإنجاز (طلبُ فريد، 1 ديسمبر 2026) =====================
   الشرحُ دائمًا بنافذةٍ بتصميم التطبيق (ترويسةٌ خضراء بالزليج وخطٌّ ذهبيّ) ورسمٍ متحرّكٍ يُبيّن المقصود.
   وتُعرض الشروحُ تلقائيًّا مرّتين فقط (az_guide)، ثم تبقى متاحةً بزرّ «؟» في مشغّل الاستماع. */
function audioPopBusy(){ return !!document.querySelector('.adh-tour.show, .rs-pop.show'); }
function maybeGuide(key, max, fn){
  const g=store.get('az_guide',{})||{}; if((g[key]||0)>=max) return false;
  if(audioPopBusy()) return false;
  g[key]=(g[key]||0)+1; store.set('az_guide', g); fn(); return true;
}
function guidePop(steps, opt){
  opt=opt||{};
  const old=$('#sg-pop'); if(old) old.remove();
  const P=document.createElement('div'); P.className='adh-tour sg-pop'; P.id='sg-pop'; P.setAttribute('role','dialog'); P.setAttribute('aria-modal','true');
  P.innerHTML='<div class="at-card"><div class="at-head"><div class="at-grip"></div><div class="at-ttl"></div></div>'+
    '<div class="at-body"><div class="sg-art"></div><p class="at-txt"></p><div class="at-dots">'+steps.map(()=>'<i></i>').join('')+'</div>'+
    (opt.foot ? '<p class="sg-foot" data-noi18n role="status"></p>' : '')+
    '<div class="at-act"><button class="at-yes" type="button"></button><button class="at-next" type="button"></button></div></div></div>';
  document.body.appendChild(P);
  if(steps.length<2) P.querySelector('.at-dots').style.display='none';
  let k=0;
  const close=(done)=>{ P.classList.remove('show'); setTimeout(()=>P.remove(), 320); if(done && opt.onDone) opt.onDone(); };
  const draw=()=>{
    const st=steps[k], last=k===steps.length-1;
    P.querySelector('.at-ttl').textContent=st.t;
    P.querySelector('.at-txt').textContent=st.x;
    P.querySelector('.sg-art').innerHTML=st.art||'';
    P.querySelectorAll('.at-dots i').forEach((d,j)=>d.classList.toggle('on', j===k));
    const yes=P.querySelector('.at-yes'), nx=P.querySelector('.at-next');
    yes.textContent = last ? (opt.doneLabel||'فهمتُ') : 'التالي';
    nx.textContent = (k>0) ? 'السابق' : 'إغلاق';
  };
  P.querySelector('.at-yes').onclick=()=>{ vibrate(6); if(k<steps.length-1){ k++; draw(); } else close(true); };
  P.querySelector('.at-next').onclick=()=>{ vibrate(6); if(k>0){ k--; draw(); } else close(false); };
  P.addEventListener('click', e=>{ if(e.target===P) close(false); });
  swipeNav(P.querySelector('.at-body'), ()=>{ if(k<steps.length-1){ k++; draw(); } }, ()=>{ if(k>0){ k--; draw(); } });
  draw();
  requestAnimationFrame(()=> requestAnimationFrame(()=> P.classList.add('show')));
  return P;
}
/* نافذةٌ مشتركةٌ بطراز العرض المتتالي للتأكيد والتنبيه (طلبُ فريد، 14 ديسمبر 2026): بدل confirm/alert */
/* أيقونةٌ في رأس كلّ نافذة تأكيدٍ أو تنبيهٍ أو اختيار (طلبُ فريد، 18 ديسمبر 2026) */
const UD_SVG=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const UD_IC={
  ask:UD_SVG('<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 1 1 4 2.8c-.8.3-1.1 1-1.1 1.7v.5M12 17.5h.01"/>'),
  info:UD_SVG('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>'),
  del:UD_SVG('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'),
  mic:UD_SVG('<path d="M12 3v2M7 21h10M8 21V11a4 4 0 0 1 8 0v10M5 21h14"/><circle cx="12" cy="8" r="1"/>')
};
function uiDialog(o){ return new Promise(res=>{
  const old=$('#ui-dlg'); if(old) old.remove();
  const P=document.createElement('div'); P.className='adh-tour sg-pop ui-dlg'+(o.danger?' danger':''); P.id='ui-dlg';
  P.setAttribute('role', o.no===false ? 'alertdialog' : 'dialog'); P.setAttribute('aria-modal','true');
  P.innerHTML='<div class="at-card"><div class="at-head"><div class="at-grip"></div><div class="at-ttl"></div></div>'+
    '<div class="at-body"><span class="ud-ic">'+(o.ic||(o.danger?UD_IC.del:o.no===false?UD_IC.info:UD_IC.ask))+'</span><p class="at-txt"></p><div class="at-act"><button class="at-yes" type="button"></button>'+
    (o.no===false ? '' : '<button class="at-next" type="button"></button>')+'</div></div></div>';
  P.querySelector('.at-ttl').textContent=o.t||'صلاتي';
  P.querySelector('.at-txt').textContent=o.x||'';
  P.querySelector('.at-yes').textContent=o.ok||'حسنًا';
  if(o.no!==false) P.querySelector('.at-next').textContent=o.no||'إلغاء';
  let done=false;
  const close=v=>{ if(done) return; done=true; P.classList.remove('show'); document.removeEventListener('keydown',key,true); setTimeout(()=>P.remove(), 320); res(v); };
  const key=e=>{ if(e.key==='Escape'){ e.preventDefault(); close(false); } };
  document.addEventListener('keydown',key,true);
  P.querySelector('.at-yes').onclick=()=>{ vibrate(6); close(true); };
  if(o.no!==false) P.querySelector('.at-next').onclick=()=>{ vibrate(6); close(false); };
  P.addEventListener('click', e=>{ if(e.target===P) close(o.no===false); });
  document.body.appendChild(P);
  requestAnimationFrame(()=> requestAnimationFrame(()=>{ P.classList.add('show'); try{ P.querySelector('.at-yes').focus({preventScroll:true}); }catch(e){} }));
}); }
/* اختيارٌ من قائمة بطراز النوافذ نفسِه: يُرجع قيمةَ الخيار أو null */
function uiPick(t, x, opts){ return new Promise(res=>{
  const old=$('#ui-pick'); if(old) old.remove();
  const P=document.createElement('div'); P.className='adh-tour sg-pop ui-dlg ui-pick'; P.id='ui-pick';
  P.setAttribute('role','dialog'); P.setAttribute('aria-modal','true');
  P.innerHTML='<div class="at-card"><div class="at-head"><div class="at-grip"></div><div class="at-ttl"></div></div>'+
    '<div class="at-body"><span class="ud-ic">'+UD_IC.mic+'</span><p class="at-txt"></p><div class="up-list"></div><div class="at-act"><button class="at-next" type="button"></button></div></div></div>';
  P.querySelector('.at-ttl').textContent=t; P.querySelector('.at-txt').textContent=x||'';
  P.querySelector('.at-next').textContent='إلغاء';
  const L=P.querySelector('.up-list');
  let done=false;
  const close=v=>{ if(done) return; done=true; P.classList.remove('show'); setTimeout(()=>P.remove(), 320); res(v); };
  opts.forEach(o=>{ const b=document.createElement('button'); b.type='button'; b.className='up-opt'+(o.on?' on':'');
    b.innerHTML='<b></b><small></small>'; b.querySelector('b').textContent=o.label; b.querySelector('small').textContent=o.sub||'';
    b.onclick=()=>{ vibrate(6); close(o.v); }; L.appendChild(b); });
  P.querySelector('.at-next').onclick=()=>{ vibrate(6); close(null); };
  P.addEventListener('click', e=>{ if(e.target===P) close(null); });
  document.body.appendChild(P);
  requestAnimationFrame(()=> requestAnimationFrame(()=> P.classList.add('show')));
}); }
window.__uiPickClose=()=>{ const P=$('#ui-pick'); if(!P) return false; const b=P.querySelector('.at-next'); if(b) b.click(); return true; };
function uiConfirm(x, ok, danger){ return uiDialog({t: danger ? 'تأكيد الحذف' : 'تأكيد', x, ok: ok||'نعم', no:'إلغاء', danger}); }
function uiAlert(x, t){ return uiDialog({t: t||'تنبيه', x, ok:'حسنًا', no:false}); }
window.uiConfirm=uiConfirm; window.uiAlert=uiAlert;
const MK_FOLLOW = '<div class="mk-page"><span class="mk-band"></span>'+
  '<div class="mk-ln"><i style="width:62%"></i><span class="mk-num">4</span><i style="width:18%"></i></div>'+
  '<div class="mk-ln"><i style="width:88%"></i></div>'+
  '<div class="mk-ln"><i style="width:40%"></i><span class="mk-num">5</span><i style="width:38%"></i></div>'+
  '<div class="mk-ln"><i style="width:76%"></i></div></div><span class="mk-wave"><i></i><i></i><i></i><i></i></span>';
const MK_TAP = '<div class="mk-page">'+
  '<div class="mk-ln"><i style="width:70%"></i><i style="width:16%"></i></div>'+
  '<div class="mk-ln"><i style="width:34%"></i><span class="mk-num" data-tap>6</span><i style="width:44%"></i></div>'+
  '<div class="mk-ln"><i style="width:82%"></i></div></div>'+
  '<span class="mk-tap mk-tap-n"></span><span class="mk-ok">✓ تزامنت</span><span class="mk-wave"><i></i><i></i><i></i><i></i></span>';
const MK_PILL = '<div class="mk-pill"><b class="a">−</b><span><svg viewBox="0 0 24 24" width="13" height="13" style="fill:currentColor;vertical-align:-1px"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg> التتبّع</span><b class="a2">+</b></div>';
function placeTap(){ const P=$('#sg-pop'); const n=P&&P.querySelector('[data-tap]'), t=P&&P.querySelector('.mk-tap-n'); if(!n||!t) return;
  const a=P.querySelector('.sg-art').getBoundingClientRect(), r=n.getBoundingClientRect();
  t.style.left=(r.left-a.left+r.width/2-13)+'px'; t.style.top=(r.top-a.top+r.height/2-13)+'px'; }
/* «وصلتَ إلى …» أعلى اليمين: علامةُ التلاوة؛ وإن لم تكن (ومن يستعمل علامةَ التحفيظ وحدَها) فعلامةُ التحفيظ */
function renderMarkFloat(){
  const b=$('#mark-float'); if(!b) return;
  const rd=settings.mushafMark, hz=settings.hifzMark;
  const useHz = (!rd || rd.ai==null) || settings.markMode==='hifz' ? (hz && hz.ai!=null) : false;
  const mk = useHz ? hz : rd;
  if(!mk || mk.ai==null || !WIRD || !WIRD.sur || !WIRD.a || mk.ai>=WIRD.a.length){ b.style.display='none'; b.classList.remove('show'); return; }
  const si=suraOf(mk.ai), no=mk.ai-WIRD.sur[si].i+1;
  b.style.display='';
  b.classList.toggle('hz', !!useHz);
  $('#mark-float-v').textContent = WIRD.sur[si].n;
  $('#mark-float-n').textContent = AR(no);
  b.onclick=()=>{ vibrate(6); jumpToMark(mk.ai); };
}
/* بطاقةُ «اقرأ مع القارئ» (كانت زرًّا صغيرًا «اقرأ نفس السورة» لم يفهمه أكثرُ الناس؛ طلبُ فريد، 23 ديسمبر 2026): وميضٌ عند كلّ تلاوة،
   ومعه سهمٌ ذهبيٌّ يشير إليها حتى يستعملَها المستخدمُ مرّتين (و8 ظهوراتٍ على الأكثر، az_rrtip) */
/* بطاقةُ الفعل الرئيسيّ (طرازُ «اقرأ مع القارئ» الذي أعجب فريدًا، 23 ديسمبر 2026): أيقونةٌ على ورقٍ عاجيّ، عنوانٌ وشرحٌ يقول ماذا يحدث، وسهمٌ ذهبيّ */
const CTA_IC={
  mark:'<path d="M6 3h12v18l-6-4-6 4z"/>', brain:'<path d="M12 5a3.5 3.5 0 0 0-6.6 1.4A3.6 3.6 0 0 0 4 13a3.6 3.6 0 0 0 4 5.4A3 3 0 0 0 12 19z"/><path d="M12 5a3.5 3.5 0 0 1 6.6 1.4A3.6 3.6 0 0 1 20 13a3.6 3.6 0 0 1-4 5.4A3 3 0 0 1 12 19z"/>'
};
function ctaIn(ic, t, sub, raw){ return '<span class="rr-ic" aria-hidden="true"><svg viewBox="0 0 24 24">'+(CTA_IC[ic]||ic)+'</svg></span>'+
  '<span class="rr-tx"><b'+(raw?' data-noi18n':'')+'>'+escapeHtml(t)+'</b>'+(sub?'<small'+(raw?' data-noi18n':'')+'>'+escapeHtml(sub)+'</small>':'')+'</span>'+
  '<span class="rr-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></span>'; }
/* المشغّلُ يثبت أعلى الصفحة عند النزول في القائمة؛ وصفُّ القرّاء ينزلق فوقه فلا تضيق القائمةُ في الهواتف القصيرة */
function rcStick(){ const b=$('#reciter-box'), c=$('#reciter-chips'); if(b && c && $('#rr-wrap').style.display!=='none' && c.offsetHeight) b.style.top=(-c.offsetHeight-6)+'px'; }
window.addEventListener('resize', ()=>{ try{ rcStick(); }catch(e){} });
function rrTip(on){ const t=$('#rr-tip'); if(!t) return; clearTimeout(t.__h); t.classList.toggle('show', !!on); if(on) t.__h=setTimeout(()=>t.classList.remove('show'), 14000); }
function spotReadBtn(){
  const b=$('#reciter-read'); if(!b || b.offsetParent===null) return;
  { const g=store.get('az_rrtip',{})||{}; if((g.u||0)<2 && (g.n||0)<8){ g.n=(g.n||0)+1; store.set('az_rrtip',g); rrTip(true); } }
  b.classList.remove('sg-spot'); requestAnimationFrame(()=>{ b.classList.add('sg-spot'); clearTimeout(b.__spT); b.__spT=setTimeout(()=>b.classList.remove('sg-spot'), 6000); });
}
function showFollowGuide(){
  guidePop([
    { t:'المصحفُ يتبع الصوت', x:'يُضاء موضعُ القراءة وينزل المصحفُ مع القارئ آيةً بعد آية. اقرأ بعينك واستمع بأذنك.', art:MK_FOLLOW },
    { t:'اضغط رقمَ الآية للضبط', x:'إن سبق المصحفُ الصوتَ أو تأخّر عنه، فاضغط رقمَ الآية لحظةَ يبدؤها القارئ؛ فيتزامنان. وأدقُّ الضبط أن تفعل ذلك مرّتين في موضعين متباعدين.', art:MK_TAP },
    { t:'زرُّ التتبّع في الأسفل', x:'«التتبّع» يوقف حركةَ المصحف أو يستأنفها، و«−» و«+» تؤخّران العرضَ أو تقدّمانه نصفَ ثانيةٍ إن لزم.', art:MK_PILL },
  ]);
  watchTapStep();
}
/* نافذةُ أوّل فتحٍ للقرآن (طلبُ فريد، 14 ديسمبر 2026): مرّةً واحدةً فقط، تظهر والحزبُ الأوّلُ معروضٌ وبقيّةُ المصحف تُحمَّل خلفها،
   وفي أسفلها سطرٌ يقول متى صار المصحفُ كاملًا جاهزًا. بعدها يعود تلميحُ quranHint القصير كما كان. */
const MK_AYA = '<div class="mk-page">'+
  '<div class="mk-ln"><i style="width:58%"></i><span class="mk-num">1</span><i style="width:26%"></i></div>'+
  '<div class="mk-ln"><i style="width:30%"></i><i class="mk-hl" data-tap style="width:46%"></i><i style="width:12%"></i></div>'+
  '<div class="mk-ln"><i style="width:80%"></i></div></div>'+
  '<span class="mk-tap mk-tap-n"></span><div class="mk-tsheet"><b>التفسير الميسّر</b><i style="width:88%"></i><i style="width:70%"></i><i style="width:52%"></i></div>';
const MK_MARK = '<div class="mk-page">'+
  '<div class="mk-ln"><i style="width:70%"></i><i style="width:16%"></i></div>'+
  '<div class="mk-ln"><i style="width:34%"></i><span class="mk-num" data-tap>6</span><i style="width:44%"></i></div>'+
  '<div class="mk-ln"><i style="width:82%"></i></div></div>'+
  '<span class="mk-tap mk-tap-n"></span><span class="mk-ok">✓ حُفظ موضعُك</span>';
async function quranIntro(){
  try{
    if(store.get('az_qintro',0)) return quranHint();
    await waitFor(()=>!document.querySelector('#qsal.go'), 6000);
    if(!$('#s-wird').classList.contains('active')) return;
    store.set('az_qintro',1); store.set('az_qhint', Math.max(1, store.get('az_qhint',0)||0));
    const L=uiLang();
    const T = L==='fr' ? {w:'Préparation du reste du Coran…', ok:'Le Coran complet est prêt ✓'}
            : L==='en' ? {w:'Preparing the rest of the Quran…', ok:'The full Quran is ready ✓'}
            : {w:'جارٍ تجهيز بقيّة المصحف…', ok:'المصحفُ كاملٌ جاهز ✓'};
    const P=guidePop([
      { t:'المسْ الآيةَ ترَ شرحَها', x:'اضغط على أيّ آيةٍ في المصحف فيظهر لك شرحُها من التفسير الميسّر، بكلماتٍ سهلةٍ قريبة.', art:MK_AYA },
      { t:'المسْ رقمَها يُحفَظْ موضعُك', x:'اضغط على رقم الآية التي وصلتَ إليها فيُحفَظ موضعُك، وتعود إليه متى شئت من الزرّ أعلى الصفحة أو من «تابِع القراءة».', art:MK_MARK },
    ], {doneLabel:'ابدأ القراءة', foot:true});
    watchTapStep();
    const ft=P && P.querySelector('.sg-foot');
    if(ft){
      const done=()=>{ ft.textContent=T.ok; ft.classList.add('ok'); };
      if(mushafReady()) done();
      else { ft.textContent=T.w; waitFor(mushafReady, 20000).then(ok=>{ if(ok) done(); }); }
    }
  }catch(e){}
}
/* الإصبعُ المتحرّك يوضع على رقم الآية في الرسم أيًّا كان عرضُ الشاشة */
function watchTapStep(){ const P=$('#sg-pop'); if(!P) return; P.querySelectorAll('.at-act button').forEach(b=> b.addEventListener('click', ()=> setTimeout(placeTap, 40))); setTimeout(placeTap, 80); }

/* بطاقةُ الإنجاز */
let __rsT=null;
function achvPop(o){
  const old=$('#rs-pop'); if(old) old.remove(); clearTimeout(__rsT);
  const ms=o.ms||(o.share?9000:5200);   // زرُّ الإرسال يحتاج وقتًا ليُرى ويُضغط
  const P=document.createElement('div'); P.className='rs-pop'; P.id='rs-pop'; P.style.setProperty('--rs-ms', ms+'ms');
  P.innerHTML='<div class="rs-card"><div class="rs-head"><i></i><i></i><i></i><i></i><i></i></div>'+
    '<div class="rs-ring"><svg viewBox="0 0 112 112"><circle class="bg" cx="56" cy="56" r="48"/><circle class="fg" cx="56" cy="56" r="48"/></svg><div class="rs-num">0</div></div>'+
    '<div class="rs-body"><div class="rs-ttl"></div><p class="rs-sub"></p><p class="rs-rng"></p><p class="rs-dua"></p><button class="rs-btn" type="button"></button>'+(o.share?'<button class="rs-share" type="button"></button>':'')+'</div><span class="rs-bar"></span></div>';
  P.querySelector('.rs-ttl').textContent=o.title||'';
  const sub=P.querySelector('.rs-sub'), rng=P.querySelector('.rs-rng'), dua=P.querySelector('.rs-dua');
  sub.textContent=o.sub||''; if(!o.sub) sub.remove();
  rng.textContent=o.rng||''; if(!o.rng) rng.remove();
  dua.textContent=o.dua||''; if(!o.dua) dua.remove();
  P.querySelector('.rs-btn').textContent=o.btn||'حسنًا';
  document.body.appendChild(P);
  const close=()=>{ clearTimeout(__rsT); P.classList.add('out'); P.classList.remove('show'); setTimeout(()=>P.remove(), 340); };
  P.addEventListener('click', close);
  if(o.share){ const sb=P.querySelector('.rs-share'); sb.textContent=o.shareLbl||'أرسِل لصديق';
    sb.addEventListener('click', e=>{ e.stopPropagation(); vibrate(6); close(); try{ o.share(); }catch(err){} }); }
  requestAnimationFrame(()=> requestAnimationFrame(()=>{ P.classList.add('show');
    /* العدّ من 0 إلى الرقم */
    const el=P.querySelector('.rs-num'), N=Math.max(0, o.num|0), t0=performance.now(), D=Math.min(1100, 300+N*25);
    const step=now=>{ const k=Math.min(1,(now-t0)/D), e=1-Math.pow(1-k,3); el.textContent=String(Math.round(N*e)); if(k<1 && P.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }));
  vibrate([12,40,12]);
  __rsT=setTimeout(close, ms);
}
function readShareText(n, secs, from, to){
  const same=from.n===to.n;
  const rng = same ? ('من سورة '+from.n+' (الآية '+from.v+(to.v!==from.v?' إلى '+to.v:'')+')') : ('من سورة '+from.n+' الآية '+from.v+' إلى سورة '+to.n+' الآية '+to.v);
  const ar=n===1?'آيةً واحدة':n===2?'آيتين':(n>=3&&n<=10)?n+' آيات':n+' آية';
  let t='قرأتُ '+ar+' '+rng;
  if(secs!=null){ const m=Math.round(secs/60); t+=' في '+(m<1?'أقلّ من دقيقة':m===1?'دقيقة':m===2?'دقيقتين':(m>=3&&m<=10)?m+' دقائق':m+' دقيقة'); }
  return t+'، في تطبيق «صلاتي». اقرأ معي من الموضع نفسِه:';
}
function readStepPop(n, secs, from, to, fromAi){
  const L=uiLang();
  const title = L==='en' ? 'You read '+ayaWord(n) : (L==='fr' ? 'Vous avez lu '+ayaWord(n) : 'قرأتَ '+ayaWord(n));
  const sub = secs==null ? '' : (L==='en' ? 'in '+minWord(secs) : (L==='fr' ? 'en '+minWord(secs) : 'في '+minWord(secs)));
  const same = from.n===to.n;
  const rng = L==='ar' ? ('من '+from.n+' '+from.v+' إلى '+(same?'':to.n+' ')+to.v) : (from.n+' '+from.v+' → '+(same?'':to.n+' ')+to.v);
  achvPop({ num:n, title, sub, rng, dua: L==='ar' ? 'بارك الله فيك' : (L==='fr' ? 'Qu’Allah vous bénisse' : 'May Allah bless you'), btn: L==='ar'?'الحمد لله':(L==='fr'?'Al-hamdu lillah':'Alhamdulillah'),
    /* «أرسِل لصديق» (طلبُ فريد، 16 ديسمبر 2026): اسمُ السورة وأرقامُ الآيات والمدّةُ فقط — لا نصَّ من القرآن — ورابطٌ يفتح الآيةَ الأولى */
    share: fromAi>=0 ? ()=>shareLinkNow({ text:readShareText(n, secs, from, to), url:shareUrl({go:'aya', r:curRiw(), ai:fromAi}) }) : null,
    shareLbl: L==='ar'?'أرسِل لصديق':(L==='fr'?'Envoyer à un ami':'Send to a friend') });
}
/* ==================== تتبّع التلاوة: تمرير المصحف تلقائيًّا مع الصوت (بلا لمس) ==================== */
const FOLLOW_ICON_ON  = '<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
const FOLLOW_ICON_OFF = '<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M12 5v14"/><path d="M5 12l7 7 7-7"/></svg>';
let __follow=false, __followRAF=null, __followPausedUntil=0, __autoScrolling=false;
function mushafFollowActive(){ return typeof wirdMode==='function' && wirdMode()==='mushaf' && $('#s-wird') && $('#s-wird').classList.contains('active'); }
function audioPlaying(){ const a=$('#reciter-audio'); return a && !a.paused && !a.ended && a.currentTime>0; }
/* ---- جدولٌ زمنيٌّ للآيات: تُعرف به الآيةُ التي يتلوها القارئ الآن ----
   يُستعمل عند بدء التتبّع ليبدأ العرضُ من موضع التلاوة لا من رأس السورة:
   فالملفُّ يفتتح بصمتٍ ثمّ بسملةٍ تأخذ سبعَ ثوانٍ فأكثر، ولو تحرّك العرضُ
   من الثانية الأولى لسبق القارئَ من أوّل السورة.
   وزمنُ الآية مقدَّرٌ بعددِ حركاتها، وهو مقياسُ الزمن في التجويد: الحركةُ
   وحدةٌ، والمدُّ الطبيعيُّ حركتان، والمشبَعُ ستّ، والتنوينُ حركتان، والشدّةُ
   تزيد حركة؛ ثمّ وقفةُ رأس الآية معدودةً بالحركات كذلك؛ ثمّ يُعايَر المجموعُ
   على المدّة الحقيقيّة للملفّ. */
const QS_WAQF=2.5;     // وقفةُ رأس الآية مقيسةً بالحركات لا بالثواني
const QS_LEAD=1.0;     // صمتُ أوّل الملفّ قبل الشروع
const QS_TAIL=1.2;     // صمتُ آخر الملفّ
const QS_BISM_W=26;    // وزنُ «بسم الله الرحمن الرحيم» بالحركات
/* وزنُ الآية بالحركات — يعمل مع رسم حفصٍ ورسم ورشٍ معًا */
function qsWeight(t){
  let w=0; const n=t.length;
  for(let k=0;k<n;k++){
    const c=t.charCodeAt(k);
    if(c===0x064E||c===0x064F||c===0x0650) w+=1;            // حركة قصيرة
    else if(c===0x0652||c===0x06E1) w+=0.5;                 // سكون
    else if(c===0x0651) w+=1;                               // شدّة
    else if(c===0x064B||c===0x064C||c===0x064D||
            c===0x0656||c===0x0657||c===0x065E) w+=2;       // تنوين
    else if(c===0x0670||c===0x06E5||c===0x06E6) w+=2;       // ألف/واو/ياء صغيرة = مدّ طبيعيّ
    else if(c===0x0653||c===0x06E4) w+=4;                   // مدّة: مدٌّ مشبع
    else if(c===0x0020) w+=0.15;                            // فصلُ الكلمات
    else if(c>=0x06D6&&c<=0x06DC) w+=0.4;                   // علاماتُ الوقف
    else if(c===0x0627||c===0x0648||c===0x064A||c===0x0649){
      const d=t.charCodeAt(k+1);
      /* ألفُ الوصل (0671) ليست هنا لأنّها لا تُنطق في الدرج، وحرفُ المدّ
         لا يُعدّ مدًّا إن تبعته حركةٌ أو سكونٌ أو دائرةُ الحذف. */
      if(d===0x06DF||d===0x06E0) ;                          // حرفٌ زائدٌ لا يُنطق
      else if((d>=0x064B&&d<=0x0652)||d===0x06E1||d===0x0653||d===0x0670||d===0x0651) ;
      else w+=2;                                            // حرفُ مدّ
    }
  }
  return w;
}
let QSY=null;          // الجدولُ الزمنيُّ للسورة المسموعة
/* ما يتعلّمه التطبيق عن كلّ قارئٍ ويحفظه باسمه، فينتقل معه من سورةٍ إلى سورة:
     lead — ثوانيُ ما قبل التلاوة: الصمتُ والاستعاذة.
     spu  — ثانيةٌ لكلّ حركة: إيقاعُ القارئ.
   ولم نجعل وقفةَ رأس الآية وسيطًا ثالثًا بالثواني، لأنّها حينئذٍ تلتبس
   بالإيقاع فلا يُفصل بينهما في الحساب، ولأنّ الوقفةَ في الحقيقة تابعةٌ
   لإيقاع القارئ: من رتّل تأنّى في وقفه. فجُعلت حركاتٍ معدودةً تُضرب في
   الإيقاع نفسِه، فبقي الوسيطان اثنين لا ثالثَ لهما، ينضبطان بنقطتين.
   وقبل أن يتعلّم شيئًا يُقدَّر الإيقاعُ بقسمة مدّة الملفّ على مجموع الحركات.
   وإنّما حُفظ الإيقاعُ لأنّ القسمةَ على المدّة وحدَها تخدع: في آخر بعض
   الملفّات صمتٌ أو خاتمة، فتُحسب من التلاوة، فيتخلّف العرضُ عن القارئ
   تخلّفًا يزداد كلّما تقدّمت السورة. */
function qsCal(){
  const c=(settings.syncCal||{})[settings.reciter] || {};
  return { off:(+c.off||0), rate:(c.rate>0?c.rate:1), pts:(c.pts||[]),
           spu:(c.spu>0?c.spu:0), lead:(typeof c.lead==='number'?c.lead:null) };
}
function qsSaveCal(c){
  const all=settings.syncCal||(settings.syncCal={}), prev=qsCal();
  const spu  = (c.spu>0) ? c.spu : prev.spu;
  const lead = (typeof c.lead==='number') ? c.lead : prev.lead;
  const o={ off: Math.max(-60, Math.min(60, c.off||0)),
            rate: Math.max(0.9, Math.min(1.1, c.rate||1)),
            pts: (c.pts||[]).slice(-6) };
  if(spu>0 && lead!=null){                       // الإيقاعُ المتعلَّم لا يُمحى بتصحيحٍ يدويّ
    o.spu=Math.max(0.02, Math.min(3, spu));
    o.lead=Math.max(0, Math.min(60, lead));
  }
  all[settings.reciter]=o;
  saveSettings();
}
function qsBuild(si, dur){
  if(!WIRD || !WIRD.sur[si] || !(dur>2) || !isFinite(dur)) return null;
  const s=WIRD.sur[si], ai0=s.i;
  const end=(si+1<WIRD.sur.length)? WIRD.sur[si+1].i : WIRD.a.length;
  const n=end-ai0; if(n<1) return null;
  // وزنُ الآية = حركاتُها + وقفةُ رأسها
  const w=new Float64Array(n); let sw=0;
  for(let k=0;k<n;k++){ w[k]=qsWeight(WIRD.a[ai0+k].t)+QS_WAQF; sw+=w[k]; }
  // البسملةُ تُتلى قبل كلّ سورةٍ إلا الفاتحة (هي آيةٌ فيها) وبراءة (لا بسملة فيها)
  const bw = (s.s===1 || s.s===9) ? 0 : QS_BISM_W+QS_WAQF;
  const c=qsCal();
  let spu, lead;
  if(c.spu>0 && c.lead!=null){
    spu=c.spu; lead=c.lead;
    const fin=lead+(bw+sw)*spu;
    // إن لم يسع التقديرُ المحفوظُ هذا الملفَّ فالقارئ أسرع فيه: نضغطه ليسعه
    if(fin > dur-0.5){ const k=(dur-0.5)/fin; spu*=k; lead*=k; }
  }else{
    lead=QS_LEAD;
    spu=Math.max(dur*0.25, dur-QS_LEAD-QS_TAIL)/Math.max(1, sw+bw);
  }
  const t=new Float64Array(n+1);
  let cur=lead+bw*spu;
  for(let k=0;k<n;k++){ t[k]=cur; cur+=w[k]*spu; }
  t[n]=Math.max(cur, dur);
  return { si, ai0, n, t, dur, spu, lead, rec:settings.reciter };
}
/* ملاءمةُ خطٍّ مستقيمٍ على نقاط الضبط: كلُّ نقطةٍ تقول «زمنُ النموذج x يقع
   فعلًا عند الثانية cur من الملفّ». ولا نأخذ الميلَ إلا إذا تباعدت النقاطُ
   تباعدًا كافيًا (دقيقةٌ ونصف فأكثر)، فالميلُ من نقطتين متجاورتين رجمٌ بالغيب. */
function qsFit(pts, curRate){
  let rate=curRate||1, off=null;
  if(pts && pts.length>=2){
    let mn=Infinity, mx=-Infinity, sx=0, sy=0, sxx=0, sxy=0; const m=pts.length;
    for(const q of pts){ if(q[0]<mn) mn=q[0]; if(q[0]>mx) mx=q[0];
      sx+=q[0]; sy+=q[1]; sxx+=q[0]*q[0]; sxy+=q[0]*q[1]; }
    const den=m*sxx-sx*sx;
    if(mx-mn>=90 && Math.abs(den)>1e-6){
      const sl=(m*sxy-sx*sy)/den;
      if(sl>0.85 && sl<1.15){ rate=Math.max(0.9, Math.min(1.1, sl)); off=(sy-rate*sx)/m; }
    }
  }
  return { rate, off };
}
/* عند الانتقال إلى سورةٍ أخرى نطوي ما تعلّمناه في السابقة داخلَ إيقاع القارئ
   نفسِه، فتبدأ السورةُ الجديدةُ مضبوطةً بلا حاجةٍ إلى إعادة الضبط. وطيُّه
   مضبوطٌ لا تقريبَ فيه: الجدولُ خطٌّ في الحركات، فتصحيحُه بخطٍّ آخرَ يردّ
   إلى إيقاعٍ وبدايةٍ جديدين لا غير. */
function qsFoldCal(){
  const c=qsCal();
  if(!QSY || !(QSY.spu>0)) return;
  // لا يُنسَب ما تعلّمناه من قارئٍ إلى غيره لو بُدّل القارئ قبل الطيّ
  if(QSY.rec && QSY.rec!==settings.reciter) return;
  const f=qsFit(c.pts, c.rate);
  const rate=f.rate, off=(f.off!=null? f.off : c.off);
  if(Math.abs(off)<0.05 && Math.abs(rate-1)<0.002) return;
  qsSaveCal({ off:0, rate:1, pts:[], spu:QSY.spu*rate, lead: off+rate*QSY.lead });
}
/* الزمنُ الحاليُّ ← رقمُ الآية والكسرُ داخلها */
function qsLocate(cur){
  if(!QSY) return null;
  const c=qsCal(), x=(cur-c.off)/c.rate, t=QSY.t, n=QSY.n;
  if(x<=t[0]) return { k:0, frac:0, before:true };
  let lo=0, hi=n;                       // آخرُ k حيث t[k] <= x
  while(lo<hi){ const mid=(lo+hi+1)>>1; if(t[mid]<=x) lo=mid; else hi=mid-1; }
  const k=Math.min(lo, n-1);
  const span=Math.max(0.001, t[k+1]-t[k]);
  return { k, frac: Math.min(1, Math.max(0, (x-t[k])/span)), before:false };
}
/* موضعُ الآية على الصفحة. قياسُ الموضع يُجبر المتصفّحَ على إعادة الحساب،
   وفي المصحف آلافُ العناصر، فلا نقيس إلا عند انتقال التلاوة إلى آيةٍ جديدة،
   ونحتفظ بموضعِ الآية الحاليّة وتاليتِها فقط لا بجدولٍ يكبر بلا حدّ. */
let __qsK=-1, __qsY0=null, __qsY1=null, __qsYAt=0;
function qsAyaY(ai){
  const el=document.querySelector('#wird-body .aya-t[data-tai="'+ai+'"]');
  if(!el) return null;
  cvReveal(el);
  const r=el.getClientRects()[0] || el.getBoundingClientRect();
  if(!r || (!r.top && !r.height)) return null;
  return r.top+window.scrollY;
}
function qsClearYCache(){ __qsK=-1; __qsY0=null; __qsY1=null; __qsYAt=0; }
window.addEventListener('resize', qsClearYCache);
/* إبرازُ الآية المتلوَّة الآن */
let __qsLive=null;
function qsSetLive(ai){
  if(__qsLive===ai) return;
  const old=document.querySelector('#wird-body .aya-t.live'); if(old) old.classList.remove('live');
  __qsLive=ai;
  if(ai==null) return;
  const el=document.querySelector('#wird-body .aya-t[data-tai="'+ai+'"]');
  if(el) el.classList.add('live');
}
function followTick(){
  __followRAF=null;
  if(!__follow){ return; }
  const audio=$('#reciter-audio');
  if(!audio || audio.paused || __audioSura==null || !mushafFollowActive()){ __followRAF=requestAnimationFrame(followTick); return; }
  if(Date.now() < __followPausedUntil){ __followRAF=requestAnimationFrame(followTick); return; }
  const dur=audio.duration;
  if(!QSY || QSY.si!==__audioSura || Math.abs(QSY.dur-dur)>0.5){
    if(QSY && QSY.si!==__audioSura) qsFoldCal();
    QSY=qsBuild(__audioSura, dur); qsClearYCache();
  }
  const loc=QSY && qsLocate(audio.currentTime);
  if(loc){
    const ai=QSY.ai0+loc.k;
    qsSetLive(loc.before?null:ai);
    /* يُعاد القياسُ عند انتقال التلاوة إلى آيةٍ أخرى، وكلَّ نصف ثانيةٍ أيضًا:
       فبعد نقلةٍ بعيدة تُكشف صفحاتٌ لم تُقَس من قبلُ فتتغيّر ارتفاعاتُها،
       ولو قِيس مرّةً واحدةً وقتَ النقلة لبقي القياسُ على تقديرٍ خاطئ. */
    const now=Date.now();
    if(loc.k!==__qsK || __qsY0==null || now-__qsYAt>500){
      __qsK=loc.k; __qsYAt=now;
      __qsY0=qsAyaY(ai);
      __qsY1=(loc.k+1<QSY.n)? qsAyaY(ai+1) : null;
    }
    const y0=__qsY0, y1=__qsY1;
    if(y0!=null){
      const readingLine=window.innerHeight*0.36;
      // داخلَ الآية نُوزّع الحركة بين موضعها وموضع تاليتها، فيبقى التمرير سلسًا
      const y=(y1!=null && y1>y0) ? y0+loc.frac*(y1-y0) : y0;
      const target=Math.max(0, y-readingLine);
      const currentY=window.scrollY, diff=target-currentY;
      __autoScrolling=true;
      if(Math.abs(diff)>window.innerHeight*1.6){
        /* نقلةٌ بعيدة — كأن ينتقل السامعُ إلى وسط السورة. نقفز إليها، ثمّ
           نُبطل الموضعَ المحفوظ ليُقاس من جديد بعد أن تُكشف صفحاتُها
           وتستقرّ ارتفاعاتُها، وإلّا بقي القياسُ على تقديرٍ سابقٍ خاطئ. */
        window.scrollTo(0, target); qsClearYCache();
      }
      else if(Math.abs(diff)>1.2) window.scrollTo(0, currentY + diff*0.06);
      __autoScrolling=false;
    }
  }
  __followRAF=requestAnimationFrame(followTick);
}
/* الإزاحةُ كما يراها القارئ: موجبةٌ = العرضُ مُقدَّمٌ على النموذج.
   داخلًا نخزّن العكسَ (off) لأنّ البحث يجري في زمن النموذج. */
function qsShift(){ return -qsCal().off; }
function fmtSec(v){ return fmtLevel(Math.round(Math.abs(v)*10)/10); }
/* أدقُّ ضبطٍ ممكن: يضغط القارئُ رقمَ الآية حين يشرع فيها المُتلي، فتُعلَم
   لحظةُ بدايتها في الملفّ يقينًا لا تقديرًا، ومنها يُصحَّح الإيقاعُ والبداية. */
function qsAnchorToAya(ai){
  const a=$('#reciter-audio'); if(!QSY || !a) return false;
  const k=ai-QSY.ai0; if(k<0 || k>=QSY.n) return false;
  const cur=a.currentTime; if(!isFinite(cur) || cur<=0) return false;
  if(__qsBurst){ clearTimeout(__qsBurst.timer); __qsBurst=null; }
  const c=qsCal(), xTrue=QSY.t[k];
  const pts=c.pts.concat([[xTrue, cur]]).slice(-6);
  const rate=qsFit(pts, c.rate).rate;
  qsSaveCal({ off: cur-rate*xTrue, rate, pts });
  qsClearYCache(); renderFollowPill();
  vibrate([10,30,10]);
  showToast('ضُبطت المزامنة على هذه الآية', 1500);
  return true;
}
function qsOffsetLabel(){
  const sh=qsShift();
  if(Math.abs(sh)<0.05) return '';
  return ' '+(sh>0?'+':'−')+fmtSec(sh)+'ث';
}
function renderFollowPill(){
  const pill=$('#follow-pill'); if(!pill) return;
  const visible = mushafFollowActive() && audioPlaying() && __audioSura!=null;
  pill.classList.toggle('show', visible);
  const main=$('#follow-toggle'); if(main) main.classList.toggle('on', __follow);
  const ic=$('#follow-pill-ic'), lbl=$('#follow-pill-label');
  if(ic) ic.innerHTML = __follow ? FOLLOW_ICON_ON : FOLLOW_ICON_OFF;
  if(lbl) lbl.textContent = __follow ? ('التتبّع'+qsOffsetLabel()) : 'تتبّع التلاوة';
  ['#follow-slower','#follow-faster'].forEach(sel=>{
    const b=$(sel); if(b) b.style.visibility = __follow ? 'visible' : 'hidden';
  });
}
function startFollow(){
  if(!mushafFollowActive() || !audioPlaying()) { renderFollowPill(); return; }
  try{ stopAutoRead(); }catch(e){}
  __follow=true; __followPausedUntil=0;
  QSY=null; qsClearYCache();
  renderFollowPill();
  setTimeout(()=>{ try{ maybeGuide('follow', 2, showFollowGuide); }catch(e){} }, 1400);
  if(!__followRAF) __followRAF=requestAnimationFrame(followTick);
}
function stopFollow(){
  __follow=false;
  if(__followRAF){ cancelAnimationFrame(__followRAF); __followRAF=null; }
  qsSetLive(null);
  // اطوِ ما تعلّمناه الآن، لئلّا يضيع بانتهاء الجلسة على سورةٍ واحدة
  try{ if(__qsBurst){ clearTimeout(__qsBurst.timer); qsCommitAnchor(); } qsFoldCal(); QSY=null; }catch(e){}
  renderFollowPill();
}
/* تصحيحٌ يدويٌّ بخطوةِ نصفِ ثانية إن سبق العرضُ القارئَ أو تأخّر عنه.
   يُحفظ باسم القارئ نفسِه، فيصلح لكلّ سورةٍ يقرؤها بعدُ بلا إعادة ضبط. */
let __qsBurst=null;
/* الخطوةُ تتسارع بتتابع الضغط: نصفُ ثانيةٍ للضغطتين الأوليين ثمّ ثانيةٌ ثمّ
   ثانيتان. فتصحيحُ فرقٍ يسيرٍ يبقى دقيقًا، وتصحيحُ فرقٍ كبيرٍ لا يُكلّف
   عشرين ضغطة. */
function qsStep(){
  const k=__qsBurst? __qsBurst.hits : 0;
  return k<2 ? 0.5 : (k<4 ? 1 : 2);
}
function nudgeSync(dir){
  const d=dir*qsStep();
  const c=qsCal(), a=$('#reciter-audio');
  const cur=(a && isFinite(a.currentTime) && a.currentTime>0) ? a.currentTime : null;
  /* التصحيحُ يظهر في الحال، ثمّ يُسجَّل بعد سكونِ اليد. فلو ضغط القارئ
     أربعَ ضغطاتٍ متتابعةً حُسبت واحدةً، ولم تدخل الحسابَ أربعُ قراءاتٍ
     متناقضةٍ في اللحظة نفسِها فتُفسِد تقديرَ الإيقاع. */
  qsSaveCal({ off:c.off-d, rate:c.rate, pts:c.pts });
  if(cur!=null){
    const same = __qsBurst && Math.abs(__qsBurst.at-cur)<20;
    if(__qsBurst) clearTimeout(__qsBurst.timer);
    const at=same ? __qsBurst.at : cur, hits=(same? __qsBurst.hits : 0)+1;
    __qsBurst={ at, hits, timer:setTimeout(qsCommitAnchor, 1400) };
  }
  __followPausedUntil=0; qsClearYCache();
  vibrate(4); renderFollowPill();
  const sh=qsShift();
  showToast(Math.abs(sh)<0.05 ? 'المزامنة على أصلها'
    : ('العرضُ '+(sh>0?'مُقدَّمٌ':'مُؤخَّرٌ')+' '+fmtSec(sh)+' ث'), 1400);
}
function qsCommitAnchor(){
  const burst=__qsBurst; __qsBurst=null; if(!burst) return;
  const c=qsCal();
  const xTrue=(burst.at-c.off)/c.rate;          // زمنُ النموذج الذي يقع فعلًا عند تلك اللحظة
  const pts=c.pts.concat([[xTrue, burst.at]]).slice(-6);
  const rate=qsFit(pts, c.rate).rate;
  /* نُثبّت الإزاحةَ على آخرِ نقطةٍ ليبقى التصحيحُ مضبوطًا في تلك اللحظة بعينها،
     ولو خالف ذلك تقاطعَ الخطّ المحسوب — فالقارئ يرى أثرَ ضغطته في الحال. */
  qsSaveCal({ off: burst.at-rate*xTrue, rate, pts });
  qsClearYCache(); renderFollowPill();
}
$('#follow-slower') && $('#follow-slower').addEventListener('click', e=>{ e.stopPropagation(); nudgeSync(-1); });
$('#follow-faster') && $('#follow-faster').addEventListener('click', e=>{ e.stopPropagation(); nudgeSync(+1); });
$('#follow-toggle') && $('#follow-toggle').addEventListener('click', ()=>{ vibrate(6); __follow ? stopFollow() : startFollow(); });
// إيقاف مؤقّت للتتبّع عند تمرير المستخدم يدويًّا (يستأنف بعد 5 ثوانٍ)
['touchstart','wheel'].forEach(ev=> window.addEventListener(ev, ()=>{
  if(__autoScrolling) return;
  if(__follow) __followPausedUntil=Date.now()+5000;
  if(__autoRead) __autoReadPausedUntil=Date.now()+3000;
}, {passive:true}));

/* ==================== تمرير تلقائي لتلاوة الورد (بلا صوت) بسرعة قابلة للتحكّم ==================== */
let __autoRead=false, __autoReadRAF=null, __autoReadLast=0, __autoReadPausedUntil=0, __autoReadY=0;
/* سلّمُ سرعة التمرير: خطوةٌ واحدةٌ = ‎0.1‎ ليتمكّن القارئ من ضبطِ السرعة
   على مقدار قراءته بالضبط. المدى من ‎0.5‎ إلى ‎5.0‎، والافتراضيُّ ‎1.6‎.
   يُبنى من أعدادٍ صحيحةٍ ثمّ يُقسم، تفاديًا لأخطاء الفاصلة العائمة
   (‎0.1+0.2‎ لا تساوي ‎0.3‎ في الحاسوب) حتى تبقى المقارنةُ بالمساواة صحيحة. */
const AR_MIN=5, AR_MAX=50, AR_DEF=1.6;
const AR_LEVELS=Array.from({length:AR_MAX-AR_MIN+1}, (_,k)=> (AR_MIN+k)/10);
/* أيُّ قيمةٍ محفوظةٍ من سلّمٍ قديم (‎1.75‎ مثلًا) تُقرَّب إلى أقرب درجةٍ
   في السلّم الجديد بدل أن تسقط إلى الافتراضيّ فتضيع اختيارُ القارئ. */
function autoReadLevel(){
  const l=parseFloat(settings.autoReadLevel);
  if(!isFinite(l)) return AR_DEF;
  return Math.min(AR_MAX, Math.max(AR_MIN, Math.round(l*10)))/10;
}
function fmtLevel(l){ return String(l).replace('.', '.'); } // فاصلة عربية للعرض
function autoReadSpeed(){ return autoReadLevel()*18; } // بكسل/ثانية
function wirdScreenActive(){ return $('#s-wird') && $('#s-wird').classList.contains('active'); }
function pageScrollable(){ return (document.documentElement.scrollHeight - window.innerHeight) > 120; }
function autoReadShouldShow(){ return wirdScreenActive() && pageScrollable() && !audioPlaying(); }
function renderAutoReadPill(){
  /* قراءةٌ خالصة: أثناء «تمرير للقراءة» وحدَه تختفي الأدوات (وتظهر بلمسة). وعند الفتح وبعد الإيقاف تظهر دائمًا */
  const wasAuto=document.body.classList.contains('qr-auto');
  document.body.classList.toggle('qr-auto', !!__autoRead);
  if(__autoRead && !wasAuto) document.body.classList.remove('qr-ui');
  if(!__autoRead) document.body.classList.remove('qr-ui');
  const pill=$('#autoread-pill'); if(!pill) return;
  pill.classList.toggle('show', autoReadShouldShow());
  const main=$('#autoread-toggle'); if(main) main.classList.toggle('on', __autoRead);
  /* تُستدعى في كلّ إطار تمرير: لا نكتب في DOM إلا إن تغيّر المكتوب (innerHTML يعيد بناءَ الرمز كلَّ مرّة) */
  const ic=$('#autoread-ic'); const icKey = __autoRead ? 'on' : 'off';
  if(ic && ic.dataset.k!==icKey){ ic.innerHTML = __autoRead ? FOLLOW_ICON_ON : FOLLOW_ICON_OFF; ic.dataset.k=icKey; }
  const lbl=$('#autoread-label'); const lblTxt = __autoRead ? ('سرعة '+fmtLevel(autoReadLevel())) : 'تمرير للقراءة';
  if(lbl && lbl.textContent!==lblTxt) lbl.textContent = lblTxt;
  /* مقياسُ السرعة تحت التسمية أثناء التمرير (طلبُ فريد، 19 ديسمبر 2026) */
  if(main){ let m=main.querySelector('.ar-meter'); if(!m){ m=document.createElement('span'); m.className='ar-meter'; m.setAttribute('aria-hidden','true'); m.innerHTML='<i></i>'; main.appendChild(m); }
    const f=Math.round((Math.round(autoReadLevel()*10)-AR_MIN)*100/(AR_MAX-AR_MIN)); const w=Math.max(6,f)+'%'; if(m.firstChild.style.width!==w) m.firstChild.style.width=w; }
}
function autoReadTick(ts){
  __autoReadRAF=null;
  if(!__autoRead) return;
  if(!wirdScreenActive()){ __autoReadRAF=requestAnimationFrame(autoReadTick); return; }
  /* ورقةُ التفسير/الترجمة مفتوحة: تقف الصفحةُ في موضعها تمامًا، وتُكمل من الموضع نفسه حين تُغلَق */
  const tfo=$('#tafsir-overlay');
  if(tfo && tfo.classList.contains('show')){ __autoReadLast=ts; __autoReadY=window.scrollY; __autoReadRAF=requestAnimationFrame(autoReadTick); return; }
  // أثناء تمرير المستخدم اليدوي: نتوقّف ونزامن الموضع معه
  if(Date.now() < __autoReadPausedUntil){ __autoReadLast=ts; __autoReadY=window.scrollY; __autoReadRAF=requestAnimationFrame(autoReadTick); return; }
  if(!__autoReadLast){ __autoReadLast=ts; __autoReadY=window.scrollY; }
  const dt=Math.min(0.1, (ts-__autoReadLast)/1000); __autoReadLast=ts;
  const maxY=document.documentElement.scrollHeight - window.innerHeight;
  __autoReadY += autoReadSpeed()*dt; // مُراكِم كسريّ لتفادي فقدان الأجزاء دون البكسل
  if(__autoReadY >= maxY-1){ __autoScrolling=true; window.scrollTo(0, maxY); __autoScrolling=false; stopAutoRead(); return; }
  __autoScrolling=true;
  window.scrollTo(0, __autoReadY);
  __autoScrolling=false;
  __autoReadRAF=requestAnimationFrame(autoReadTick);
}
function startAutoRead(){
  if(!wirdScreenActive()) return;
  try{ stopFollow(); }catch(e){}
  __autoRead=true; __autoReadLast=0; __autoReadY=window.scrollY; __autoReadPausedUntil=0;
  renderAutoReadPill();
  if(!__autoReadRAF) __autoReadRAF=requestAnimationFrame(autoReadTick);
}
function stopAutoRead(){
  __autoRead=false;
  if(__autoReadRAF){ cancelAnimationFrame(__autoReadRAF); __autoReadRAF=null; }
  renderAutoReadPill();
}
$('#autoread-toggle') && $('#autoread-toggle').addEventListener('click', ()=>{ vibrate(6); __autoRead ? stopAutoRead() : startAutoRead(); });
/* ===== تلميحُ «تمرير للقراءة» (طلبُ فريد، 1 نوفمبر 2026): من يتصفّح الصفحاتِ بيده ولم يضغط الزرَّ يومض الزرُّ 20 ثانيةً ثم يهدأ؛ ولا يتكرّر قبل نصف ساعة ===== */
let __arHintLastY=null, __arHintAcc=0, __arHintAt=0, __arHintT=null;
function arHintStop(){ clearTimeout(__arHintT); const b=$('#autoread-toggle'); if(b) b.classList.remove('ar-hint'); }
function arHintStart(){
  const b=$('#autoread-toggle'); if(!b) return;
  b.classList.add('ar-hint'); clearTimeout(__arHintT); __arHintT=setTimeout(arHintStop, 20000);
}
window.addEventListener('scroll', ()=>{
  try{
    const y=window.scrollY, last=__arHintLastY; __arHintLastY=y;
    if(last==null || __autoRead || __autoScrolling || __progScroll || !wirdScreenActive()) return;
    const d=Math.abs(y-last); if(d>700) return;                      // قفزةٌ برمجيّة لا قراءة
    __arHintAcc+=d;
    if(__arHintAcc>=500 && Date.now()-__arHintAt>30*60000){ __arHintAcc=0; __arHintAt=Date.now(); arHintStart(); }
  }catch(e){}
}, {passive:true});
(function(){ const b=$('#autoread-toggle'); if(b) b.addEventListener('click', arHintStop); })();

/* ===== بطاقةُ السورة: الضغطُ على اسمها يعرض ما نعرفه يقينًا (النوع وعدد الآيات والصفحة) ===== */
function openSuraInfo(si){
  if(!WIRD || !WIRD.sur || !WIRD.sur[si]) return;
  let ov=$('#sinfo-ov');
  if(!ov){
    ov=document.createElement('div'); ov.id='sinfo-ov'; ov.className='sinfo-ov';
    ov.innerHTML='<div class="sinfo" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', e=>{ if(e.target===ov) ov.classList.remove('show'); });
  }
  const s=WIRD.sur[si], kind=SURA_KIND.charAt(si)==='d' ? 'مدنيّة' : 'مكّيّة', cnt=suraAyaCount(si), pg=WIRD.a[s.i].p;
  const box=ov.querySelector('.sinfo');
  box.innerHTML='<h3>﴾ سورة '+escapeHtml(s.n)+' ﴿</h3><div class="sub">'+kind+' · '+ayaCountLabel(cnt)+'</div>'+
    '<div class="g"><div><b>'+AR(si+1)+'</b>ترتيبها في المصحف</div><div><b>'+kind+'</b>نوعُها</div><div><b>'+AR(cnt)+'</b>عددُ الآيات</div><div><b>'+AR(pg)+'</b>تبدأ في الصفحة</div></div>'+
    '<div class="nt">التصنيفُ المكّيّ والمدنيّ على المشهور، وقد يُختلَف في بعض السور. وعددُ الآيات حسبَ الروايةِ المختارة.</div>'+
    '<div class="acts"><button type="button" id="sinfo-listen">استمع إلى السورة</button><button type="button" class="pri" id="sinfo-close">إغلاق</button></div>';
  box.querySelector('#sinfo-close').onclick=()=>ov.classList.remove('show');
  box.querySelector('#sinfo-listen').onclick=()=>{ ov.classList.remove('show'); try{ const t=document.querySelector('.tab[data-s="s-listen"]'); if(t) t.click(); }catch(e){} };
  ov.classList.add('show'); vibrate(6);
}
document.addEventListener('click', e=>{
  const h=e.target.closest && e.target.closest('.wird-sura'); if(!h) return;
  if(wirdFirstBusy()) return;
  const si=parseInt(h.dataset.si); if(isNaN(si)) return;
  openSuraInfo(si);
});

function stepAutoRead(dir){
  const cur=Math.round(autoReadLevel()*10);
  const nx=Math.min(AR_MAX, Math.max(AR_MIN, cur+dir))/10;
  settings.autoReadLevel=nx; saveSettings(); vibrate(4);
  renderAutoReadPill();
  showToast('سرعة التمرير: '+fmtLevel(nx), 1200, true);
}
$('#autoread-slower') && $('#autoread-slower').addEventListener('click', ()=> stepAutoRead(-1));
$('#autoread-faster') && $('#autoread-faster').addEventListener('click', ()=> stepAutoRead(+1));
/* ---- Media Session: يبقي الصوت شغّالًا وقفل الشاشة مضاء بأزرار تحكّم في شريط الإشعارات ---- */
/* أوامرُ المشغّل من خارج التطبيق (الإشعار، شاشة القفل، السمّاعة) ومن شريط «يُتلى الآن» */
function medStep(d){
  if(__hz){ hzStep(d); return; }
  if(__lsNow){ lsStep(d); return; }
  const info=currentReciterInfo(), k=__audioSura==null ? -1 : __audioSura+d;
  if(info && k>=0 && WIRD && k<WIRD.sur.length) playReciterSurah(info, k);
}
function medCtl(act, pos){
  const a=$('#reciter-audio');
  if(act==='next' || act==='prev'){ medStep(act==='next'?1:-1); return; }
  if(__hz){ if((act==='play')===!!__hz.paused && (act==='play'||act==='pause')) hzToggle(); return; }
  if(!a || !a.getAttribute('src')) return;
  if(act==='play'){ if(__adhanHold) return; if(a.ended) a.currentTime=0; setWantPlay(true); a.play().catch(()=>{ try{ recoverReciter(true); }catch(e){} }); }   // أثناء الأذان أو المكالمة: تعود التلاوةُ وحدَها بعدهما
  else if(act==='pause'){ if(__adhanHold){ __adhanHold.rec=false; if(!__adhanHold.hz && !__adhanHold.dk) __adhanHold=null; } setWantPlay(false); a.pause(); listenKeepAlive(true); }
  else if(act==='seek' && isFinite(pos)){ a.currentTime=Math.max(0, pos/1000); }
}
function setupMediaSession(){
  if(!('mediaSession' in navigator)) return;
  const set=(action,fn)=>{ try{ navigator.mediaSession.setActionHandler(action, fn); }catch(e){} };
  set('play', ()=>medCtl('play')); set('pause', ()=>medCtl('pause')); set('stop', ()=> stopReciter());
  set('previoustrack', ()=>medStep(-1)); set('nexttrack', ()=>medStep(1));
}
function updateMediaSession(reciterName, surahName){
  if(!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: 'سورة '+surahName,
    artist: reciterName,
    album: 'القرآن الكريم — صلاتي',
    artwork: [
      {src:'icons/icon-192.png', sizes:'192x192', type:'image/png'},
      {src:'icons/icon-512.png', sizes:'512x512', type:'image/png'},
    ]
  });
}
/* ---- صفحة الاستماع المستقلّة ---- */
/* بياناتُ السور للقوائم خارج المصحف (الاستماع، مراجعة الحفظ) */
async function needWird(){
  if(WIRD && WIRD.__riwaya===settings.riwaya) return;
  try{ if(!wirdGlobal()) await loadScript(wirdFile()); WIRD=wirdGlobal(); if(WIRD) WIRD.__riwaya=settings.riwaya; }catch(e){}
}
async function openListen(){
  await needWird();
  presetListenPlayer();
  /* العودةُ إلى الصفحة بلا تغيير: لا يُعاد بناءُ صفّ القرّاء (34 صورة) ولا قائمة السور (114 صفًّا) —
     كانت تُمحى وتُرسم في كلّ زيارةٍ فتختفي الصورُ وتعود فتومض الشاشة (شكوى فريد، 6 ديسمبر 2026) */
  const sig=[settings.riwaya, settings.reciter, __audioSura].join('|');   // الفهرسُ حين يصل يُعيد رسمَ القائمة بنفسه
  const built=($('#reciter-chips')||{}).childElementCount && ($('#listen-list')||{}).childElementCount;
  if(built && window.__listenSig===sig) return;
  renderReciterChips();
  /* ما نُزّل على الجهاز يُقرأ أوّلًا، فتظهر علاماتُه مع الصفّ لا بعده */
  try{ await qdlReady(); }catch(e){}
  renderListenList();
  window.__listenSig=sig;
  /* فهرسُ القرّاء يُجلب في الخلفيّة: به تُعرف السورُ التي لم تُسجَّل، فتظهر
     علاماتُها من أوّل نظرةٍ لا بعد أن يضغطها المستمعُ فلا يجد شيئًا. */
  if(!__reciterCatalog){
    fetchReciterCatalog().then(()=>{ try{ renderListenList(); }catch(e){} }).catch(()=>{});
  }
}
/* أوّلُ ما يراه من فتح الاستماع في كلّ تشغيلٍ للتطبيق: سعد الغامدي على سورة
   الحجّ — أيًّا كان القارئُ في المرّة السابقة، بطلب صاحب التطبيق. ولا يبدأ
   الصوتُ حتى يضغط، فالتشغيلُ المفاجئ مزعجٌ ويمنعه المتصفّح أصلًا. ومن غيّر
   القارئَ أو السورةَ في أثناء الاستعمال بقي على اختياره حتى يُغلق التطبيق. */
const LISTEN_DEFAULT_SURA=22;        // الحجّ
const LISTEN_DEFAULT_RECITER='ghamdi';
function presetListenPlayer(){
  const a=$('#reciter-audio');
  if(!WIRD || !WIRD.sur || (a && a.src) || __audioSura!=null) return;
  if(__lastSura!=null){ __audioSura=__lastSura; $('#reciter-sura').textContent='سورة '+suraNameOf(__lastSura); try{ markListenActive(); }catch(e){} return; }
  const idx=WIRD.sur.findIndex(x=>x.s===LISTEN_DEFAULT_SURA);
  if(idx<0) return;
  __audioSura=idx;
  const r=RECITERS.find(x=>x.id===LISTEN_DEFAULT_RECITER)||RECITERS[0];
  if(settings.reciter!==r.id){ settings.reciter=r.id; saveSettings(); }
  $('#reciter-player').style.display='flex';
  $('#reciter-name').textContent=r.name;
  $('#reciter-sura').textContent='سورة '+WIRD.sur[idx].n;
  $('#reciter-status').textContent='';
  try{ markListenActive(); }catch(e){}
}
function renderListenList(){
  const wrap=$('#listen-list'); if(!wrap) return;
  if(!WIRD || !WIRD.sur){ wrap.innerHTML='<div class="khatma-done">تعذّر تحميل قائمة السور — تحقّق من الاتصال ثمّ أعِد المحاولة</div>'; wrap.onclick=()=>{ wrap.onclick=null; openListen(); }; return; }
  /* نصٌّ واحدٌ ومستمعٌ واحدٌ بالتفويض — كان بناءُ 114 عنصرًا ومستمعًا لكلٍّ */
  /* مصحفُ القارئ قد يكون ناقصًا، فتُبيَّن السورُ التي لم تُسجَّل بصوته
     قبل أن يضغطها المستمعُ فلا يجد شيئًا. */
  const inf=currentReciterInfo();
  wrap.innerHTML = WIRD.sur.map((s,idx)=>{
    const kind = (typeof SURA_KIND==='string' && SURA_KIND.charAt(idx)==='d') ? 'مدنيّة' : 'مكّيّة';
    const na = inf && !reciterHasSura(inf, idx);
    const sub = na ? ('لم تُسجَّل بصوت '+escapeHtml(inf.name)) : (kind+' • '+ayaCountLabel(suraAyaCount(idx)));
    const u = inf ? qdlUrl(inf, idx) : null;
    const dl = u && qdlHas(u);
    const dlb = (inf && inf.noDl) ? '' : '<span class="ls-dl'+(dl?' on':'')+'" role="button" data-dl="'+idx+'" aria-label="'+
        (dl?'احذف التلاوة من الجهاز':'نزّل التلاوة على الجهاز')+'">'+(dl?QDL_OK:QDL_DOWN)+'</span>';
    return '<button type="button" class="listen-sura'+(na?' na':'')+'" data-si="'+idx+'">'+
      '<span class="ls-num">'+AR(idx+1)+'</span>'+
      '<span class="ls-mid"><span class="ls-name">'+escapeHtml(s.n)+'</span>'+
      '<span class="ls-sub">'+sub+'</span></span>'+
      dlb+
      '<span class="ls-ic">'+ICON_PLAY+'</span>'+
    '</button>';
  }).join('');
  if(!wrap.__lsBound){
    wrap.__lsBound=1;
    wrap.addEventListener('click', e=>{
      const d=e.target.closest && e.target.closest('[data-dl]');
      if(d){ e.stopPropagation(); qdlToggle(parseInt(d.dataset.dl)); return; }
      const b=e.target.closest && e.target.closest('button[data-si]'); if(!b) return;
      playListenSura(parseInt(b.dataset.si));
    });
  }
  if(inf && __qdlBusy.size) WIRD.sur.forEach((s,i)=>{ const b=__qdlBusy.get(qdlUrl(inf,i)); if(b) qdlPaint(i,'busy',b.pct); });     // ما زال يُنزَّل
  markListenActive();
  renderQdlBar();
}
const QDL_DOWN='<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/></svg>';
const QDL_OK  ='<svg class="gh-ic" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
/* ضغطةٌ على الزرّ: تُنزّل، أو تُوقف الجاري، أو تحذف المُنزَّل */
async function qdlToggle(si){
  const inf=currentReciterInfo();
  if(!inf){ showToast('لم يُحمَّل القارئُ بعدُ — جرّب بعد لحظة', 3000); return; }
  const url=qdlUrl(inf, si); if(!url) return;
  const nm=suraNameOf(si);
  vibrate(8);
  const busy=__qdlBusy.get(url);
  if(busy){ busy.abort(); qdlPaint(si, 'idle', 0, url); showToast('أُوقف تنزيل سورة '+nm, 2200); return; }
  if(qdlHas(url)){
    await qdlRemove(url); qdlPaint(si, 'idle'); renderQdlBar();
    showToast('حُذفت سورة '+nm+' من الجهاز', 2400); return;
  }
  const free=await qdlFree();
  if(free && free.free && free.free < 12*1048576){
    showToast('مساحةُ الجهاز ضاقت — احذف بعضَ المُنزَّل أوّلًا', 4200); return;
  }
  qdlPaint(si, 'busy', 0);
  try{
    const ok=await qdlDownload(url, pct=> qdlPaint(si, 'busy', pct, url));
    if(ok){ qdlPaint(si, 'on', 0, url); renderQdlBar(); showToast('نُزّلت سورة '+nm+' — تُسمَع الآن دون إنترنت', 3200); }
    else qdlPaint(si, 'idle', 0, url);
  }catch(e){
    qdlPaint(si, 'idle', 0, url);
    showToast(navigator.onLine ? ('تعذّر تنزيل سورة '+nm+' — جرّب ثانيةً')
                               : 'لا اتّصال — التنزيل يحتاج إنترنت', 4000);
  }
}
/* حالةُ الزرّ وحدَه، فلا تُبنى القائمةُ كلُّها في كلّ نبضةِ تقدّم */
function qdlPaint(si, state, pct, url){
  if(url && url!==qdlUrl(currentReciterInfo(), si)) return;                       // بُدِّل القارئُ أثناء التنزيل: لا تُوسَم سورتُه بما نُزّل لغيره
  const el=document.querySelector('#listen-list [data-dl="'+si+'"]'); if(!el) return;
  el.classList.toggle('on',   state==='on');
  el.classList.toggle('busy', state==='busy');
  if(state==='busy'){ el.textContent = (pct||0)+'٪'; el.setAttribute('aria-label','جارٍ التنزيل — اضغط للإيقاف'); }
  else if(state==='on'){ el.innerHTML = QDL_OK; el.setAttribute('aria-label','احذف التلاوة من الجهاز'); }
  else { el.innerHTML = QDL_DOWN; el.setAttribute('aria-label','نزّل التلاوة على الجهاز'); }
}
/* المُنزَّلُ في الإعدادات (لا في صفحة الاستماع) */
async function renderQdlBar(){
  const c=$('#st-dl-count'); if(!c) return;
  const st=await qdlStats(), free=await qdlFree();
  c.textContent = st.count ? qdlCountLabel(st.count) : 'لا شيء';
  $('#st-dl-size').textContent = st.count ? qdlFmt(st.bytes) : '—';
  $('#st-dl-free').textContent = free&&free.free ? qdlFmt(free.free) : '—';
  $('#qdl-clear').style.display = st.count ? '' : 'none';
}
$('#qdl-clear') && $('#qdl-clear').addEventListener('click', async ()=>{
  vibrate(10);
  const st=await qdlStats();
  if(!st.count) return;
  if(!(await uiConfirm('حذفُ '+qdlCountLabel(st.count)+' ('+qdlFmt(st.bytes)+') من الجهاز؟','احذف',true))) return;
  await caches.delete(QDL_CACHE); __qdlSet=new Set();
  renderListenList(); renderQdlBar();
  showToast('حُذف المُنزَّلُ كلُّه', 2600);
});
function markListenActive(){
  const wrap=$('#listen-list'); if(!wrap) return;
  const playing=audioPlaying();
  [...wrap.children].forEach((b,i)=>{
    const on = i===__audioSura;
    b.classList.toggle('playing', on);
    const ic=b.querySelector('.ls-ic');
    const k=on && playing ? 1 : 0; if(ic && b.__k!==k){ b.__k=k; ic.innerHTML = k ? EQZ : ICON_PLAY; }
  });
}
async function playListenSura(idx){
  if(idx===__audioSura && suraLive()){ vibrate(6); $('#reciter-play').click(); return; }      // لمسُ السورة الجارية يوقفها أو يُكملها، ولا يعيدها من أوّلها
  vibrate(6);
  const r=RECITERS.find(x=>x.id===settings.reciter)||RECITERS[0];
  settings.reciter=r.id;
  $('#reciter-player').style.display='flex';
  $('#reciter-name').textContent=r.name;
  renderReciterChips();
  let info=currentReciterInfo();
  if(!info){
    $('#reciter-status').textContent='…جارٍ التحميل';
    try{ const cat=await fetchReciterCatalog(); info=cat && cat[r.id]; }catch(e){}
    if(!info){ $('#reciter-status').textContent='تعذّر الاتصال — تحقّق من الإنترنت'; return; }
  }
  $('#reciter-status').textContent='';
  playReciterSurah(info, idx);
}
/* زرّ اسم السورة داخل المشغّل: يفتح قائمة كل السور للاستماع */
$('#reciter-sura-btn').addEventListener('click', async ()=>{
  vibrate(6);
  let info=currentReciterInfo();
  if(!info){
    // القارئ لم يُحمّل بعد — نحمّله أولًا
    try{ const cat=await fetchReciterCatalog(); info=cat && cat[settings.reciter]; }catch(e){}
  }
  const cur = __audioSura!=null ? __audioSura : currentSuraFromScroll();
  openSuraOverlay(cur, si=>{
    closeSuraOverlay();
    const inf=currentReciterInfo();
    if(inf){ playReciterSurah(inf, si); }   // وهي تُبيّن بنفسها إن لم تكن مسجّلة
    else { __audioSura=si; $('#reciter-status').textContent='تعذّر الاتصال — تحقّق من الإنترنت'; }
  }, 'اختر سورة للاستماع');
});
$('#reciter-play').addEventListener('click', async ()=>{
  const audio=$('#reciter-audio');
  if(__lsNow) stopReciter();                    // في المشغّل درسٌ لا سورة
  if(!audio.getAttribute('src')){
    const r=RECITERS.find(x=>x.id===settings.reciter); if(r) onReciterPick(r);
    return;
  }
  if(audio.paused){
    setWantPlay(true);
    try{ await audio.play(); setPlayBtn(true); }
    catch(e){ if(!e || e.name!=='AbortError') $('#reciter-status').textContent = e && e.name==='NotAllowedError' ? 'اضغط تشغيل يدويًّا' : 'تعذّر التشغيل'; }
  } else { setWantPlay(false); audio.pause(); setPlayBtn(false); }
});
/* إيقافُ الاستماع كلِّه (طلبُ فريد، 23 ديسمبر 2026: كان فيه إيقافٌ مؤقّتٌ فقط): يسكت الصوتُ ويعود إلى أوّل السورة ويزول إشعارُ الهاتف،
   والمشغّلُ يعود كما يكون عند فتح التطبيق؛ والضغطُ على ▶ بعده يبدأ السورةَ من أوّلها. */
function stopReciter(){
  const a=$('#reciter-audio'); if(!a) return;
  setWantPlay(false); if(__recTimer){ clearTimeout(__recTimer); __recTimer=null; } __recTry=0; __recBusy=false; __recPos=0; __repeatPlayed=1;
  try{ __adhanHold=null; __yReasons.clear(); }catch(e){}
  try{ stopFollow(); }catch(e){}
  a.pause(); a.removeAttribute('src'); try{ a.load(); }catch(e){}
  if(__qdlBlobUrl){ try{ URL.revokeObjectURL(__qdlBlobUrl); }catch(e){} __qdlBlobUrl=null; }
  $('#reciter-status').textContent=''; $('#reciter-actions').style.display='none'; $('#rr-wrap').style.display='none'; try{ rcStick(); }catch(e){}
  if(__lsNow && __lastSura!=null) __audioSura=__lastSura;
  __playTok++; __srcRid=null; __lsNow=null; try{ lsBar(); markStory(); markDuat(); }catch(e){}
  setPlayBtn(false); try{ rpPaint(); markListenActive(); renderFollowPill(); renderAutoReadPill(); }catch(e){}
  if('mediaSession' in navigator){ try{ navigator.mediaSession.playbackState='none'; navigator.mediaSession.metadata=null; }catch(e){} }
  try{ const P=adhanPlugin(); clearTimeout(__kaT); if(__kaOn && P && P.listenKeepAlive){ __kaOn=false; P.listenKeepAlive({ on:false }).catch(()=>{}); } }catch(e){}
  try{ if(window.SalTools && SalTools.sleepOff) SalTools.sleepOff(); }catch(e){}
  stopBtnSync();
}
function stopBtnSync(){ const a=$('#reciter-audio'), b=$('#reciter-stop'); if(a && b) b.hidden=!a.getAttribute('src') || !!__lsNow; }
$('#lsp-play') && $('#lsp-play').addEventListener('click', lsToggle);
['#reciter-stop','#follow-stop','#lsp-stop'].forEach(s=>{ const b=$(s); if(b) b.addEventListener('click', ()=>{ vibrate(10); stopReciter(); try{ showToast('توقّف الاستماع', 1500); }catch(e){} }); });
['loadstart','playing','pause','emptied'].forEach(ev=>$('#reciter-audio').addEventListener(ev, stopBtnSync));
/* عند انتهاء السورة: الانتقال تلقائيًّا للسورة التالية */
$('#reciter-audio').addEventListener('ended', ()=>{
  setPlayBtn(false);
  if(window.__sleepAtEnd && window.SalTools && SalTools.sleepEnded()) return;   // مؤقّت النوم: «عند نهاية السورة»
  if(__lsNow){ if(!lsStep(1, 1)) setWantPlay(false); return; }                   // درسٌ أو حديثٌ أو قصّة: لا تكرارَ السورة هنا، بل المقطعُ التالي
  const total = __repeatMode==='inf' ? Infinity : (parseInt(__repeatMode,10)||1);
  if(__repeatPlayed < total){
    __repeatPlayed++;
    const audio=$('#reciter-audio'); audio.currentTime=0; audio.play().catch(()=>{});
    return;
  }
  __repeatPlayed=1;
  const info=currentReciterInfo();
  if(info && __audioSura!=null){
    let nx=__audioSura+1;
    while(nx < WIRD.sur.length && !reciterHasSura(info, nx)) nx++;   // تخطّي ما ليس مسجّلًا
    if(nx < WIRD.sur.length){ playReciterSurah(info, nx); return; }
  }
  setWantPlay(false);                                             // آخرُ سورة
});
/* استئناف تلقائي عند تعثّر الشبكة أثناء البثّ — يُكمل من نفس الموضع ولا يُعيد من البداية */
let __recTimer=null, __recTry=0;
/* ============ لماذا تنقطع التلاوةُ وحدَها ============
   كانت الاستعادةُ لا تعمل إلّا على خطأٍ معلنٍ من الصوت (error/stalled). وعلى
   شبكةٍ ضعيفة أكثرُ الانقطاعات ليست كذلك: المتصفّحُ يُفرغ المَخزَن فيُطلق
   «waiting» ويقف، أو يُوقف العنصرَ بنفسه عند تبدُّل الشبكة أو عند ضغطِ الذاكرة
   في الخلفيّة — وفي الحالتين ‎paused = true‎ بلا ‎error‎، وكان الشرطُ القديم
   يرجع فلا يستأنف أبدًا. فتسكُت التلاوةُ «وحدَها» ولا تعود.
   والفاصلُ بين وقفةٍ أرادها المستمعُ وأخرى وقعت عليه هو نيّتُه، فنُسجّلها. */
/* ‎var‎ لا ‎let‎: الدالّةُ مرفوعةٌ إلى أعلى المجال، فلو نُوديت قبل تنفيذ هذا
   السطر لأعطى ‎let‎ خطأَ منطقةِ التحريم. و‎undefined‎ يعطي false وهو الصواب. */
var __wantPlay=false;
function setWantPlay(v){ __wantPlay=!!v; }
/* إعادةُ الكتابة (24 ديسمبر 2026): كان الحارسُ يعيد التحميلَ كلَّ 8 ثوانٍ وإن كان الخادمُ في الطريق إلى الردّ (أرشيفُ الإنترنت
   قد يتأخّر 10–20 ثانية)، فيقطع محاولتَه بنفسه ويسكت الصوتُ طويلًا — وقد يعود إلى أوّل التسجيل لأنّ الموضعَ يُقرأ صفرًا أثناء التحميل.
   الآن: يُحفظ آخرُ موضعٍ سُمع (__recPos)، ولا تُقطَع محاولةٌ جاريةٌ قبل مهلتها، وكلُّ محاولةٍ تطلب خادمًا آخر (أو النسخةَ الأخفّ). */
var __recPos=0, __recProg=0, __recLoadAt=0, __recBusy=false, __recTok=0;     // var: يُنادى setAudioSrc قبل هذا السطر
function recMsg(){ const t=navigator.onLine===false ? 'لا اتصال بالإنترنت — يُكمل حين يعود' : 'ضعف في الاتصال — إعادة المحاولة…';
  const st=$('#reciter-status'); if(st && !__lsNow) st.textContent=t; lsWait(__lsNow ? t : ''); }
function recNextSrc(a){
  const cur=a.currentSrc||a.src;
  if(__lsNow && __lsNow.urls){                                // محاولةٌ أولى: المصدرُ نفسُه من خادمٍ آخر، ثم المصادرُ بالتناوب
    if(__lsNow.light) return srcAgain(__lsNow.it.og);
    const u=__lsNow.urls, base=x=>x.replace(/[?&]sr=\d+$/,''), k=Math.max(0, u.indexOf(base(cur)));
    return srcAgain(u[(k + (__recTry>1 ? 1 : 0)) % u.length]);
  }
  return srcAgain(cur);
}
/* رابطُ الأرشيف العامّ يُحوَّل كلَّ مرّةٍ إلى خادمٍ من اثنين أو ثلاثة؛ وعلامةٌ في آخره تمنع المتصفّحَ من الرجوع إلى المتعثّر نفسِه */
function srcAgain(u){ return /^https:\/\/archive\.org\/download\//.test(u) ? u.replace(/\?sr=\d+$/,'')+'?sr='+(Date.now()%100000) : u; }
function recoverReciter(force){
  const a=$('#reciter-audio');
  if(!a || !a.src || a.ended || __recTimer) return;
  if(__lsNow && a.onerror && !force) return;                  // أوّلُ تشغيلٍ: lsPlay تجرّب المصادرَ بنفسها
  if(hqFallback(a)) return;
  // وقفةٌ بلا خطأ: لا نستأنف إلّا إذا كان المستمعُ طالبًا للتشغيل
  if(a.paused && !a.error && !__wantPlay) return;
  const pos=a.currentTime||__recPos||0;
  /* MEDIA_ERR_SRC_NOT_SUPPORTED: المصدرُ نفسُه لا يُقرأ (سورةٌ غيرُ مسجّلة،
     أو صيغةٌ لا تُدعم). هذا لا تُصلحه إعادةُ المحاولة، وكان يدور بلا انتهاء
     على «ضعف في الاتصال» وهو غيرُ صحيح. أمّا ما سُمع بعضُه فمصدرُه صالحٌ والعطبُ في الشبكة. */
  if(a.error && a.error.code===4 && pos<1 && navigator.onLine!==false){ if(__lsNow) lsDead(); else reciterSrcDead(); return; }
  if(a.error && a.error.code===4 && __recTry>=8){ if(__lsNow) lsDead(); else reciterSrcDead(); return; }
  recMsg();
  if(navigator.onLine===false) return;                         // حدثُ online (أو الحارسُ) يُكمل من الموضع نفسِه
  if(!a.error && force!==true){ if(a.paused) a.play().catch(()=>{}); return; }     // فرغ المخزنُ والتحميلُ جارٍ: الحارسُ يحكم بعد لحظات
  __recTry=Math.min(__recTry+1, 9);
  __recTimer=setTimeout(()=>{
    __recTimer=null;
    const b=$('#reciter-audio'); if(!b || !b.src || b.ended || !__wantPlay) return;
    recLoad(b, pos);
  }, __recTry<2 ? 60 : Math.min(1200*(__recTry-1), 6000));
}
function recLoad(b, pos){
  const tok=++__recTok;
  __recBusy=true; __recLoadAt=__recProg=Date.now(); __recPos=pos;
  b.addEventListener('loadedmetadata', ()=>{ if(tok===__recTok && pos>0) try{ b.currentTime=pos; }catch(e){} }, {once:true});
  setAudioSrc(b, recNextSrc(b), true); b.play().catch(()=>{});
}
/* تسجيلٌ سُمع أو بدأ ثم تعذّر نهائيًّا */
function lsDead(){ const n=__lsNow; if(!n) return; n.it.bad=true; stopReciter(); showToast(n.fail||'تعذّر التشغيل', 4200); try{ n.redraw(); }catch(e){} }
/* سطرُ الحال في شريط التسجيلات مكانَ اسم المتحدّث */
function lsWait(t){ const w=$('#lsp-who'); if(!w || !__lsNow) return; w.classList.toggle('wait', !!t); w.textContent=t||__lsNow.who; }
/* الانتقالُ في شريط الصوت — من الإشعار أو من داخل التطبيق — يُبطل الموضعَ
   المحفوظ، فيلحق العرضُ بالقارئ حيث صار لا حيث كان. */
$('#reciter-audio').addEventListener('seeked', ()=>{ try{ qsClearYCache(); }catch(e){} });
$('#reciter-audio').addEventListener('error', ()=>{ __recBusy=false; recoverReciter(); });
$('#reciter-audio').addEventListener('stalled', ()=>{ const a=$('#reciter-audio'); if(!a.paused && a.readyState<3 && __recPos>0) recMsg(); });
$('#reciter-audio').addEventListener('waiting', ()=>{ const a=$('#reciter-audio'), n=__lsNow; if(a.paused || __recBusy || !(__recPos>0) || a.seeking || Date.now()-__seekAt<4000) return;
  recMsg();
  if(n && lsLight(n.it) && a.currentSrc.replace(/[?&]sr=\d+$/,'')!==n.it.og && (n.under=(n.under||0)+1)>=2){ n.light=true; recoverReciter(true); } });   // نفد المخزنُ مرّتين: الشبكةُ أبطأُ من هذا الملفّ، فالنسخةُ الأخفّ من الموضع نفسِه
let __seekAt=0;
$('#reciter-audio').addEventListener('progress', ()=>{ __recProg=Date.now(); });
$('#reciter-audio').addEventListener('loadstart', ()=>{ __recProg=__recLoadAt=Date.now(); if(!__recBusy) __recPos=0; });
$('#reciter-audio').addEventListener('seeking', ()=>{ const a=$('#reciter-audio'); __seekAt=Date.now(); if(!__recBusy) __recPos=a.currentTime||0; __recProg=Date.now(); });
$('#reciter-audio').addEventListener('timeupdate', ()=>{ const a=$('#reciter-audio'); if(!__recBusy && a.currentTime>0) __recPos=a.currentTime; });
/* حارسٌ كلَّ ثانية: لا ينتظر حَدَثًا من المتصفّح، بل يقيس التقدّمَ بنفسه.
   فإن كان المستمعُ طالبًا للتشغيل والعدّادُ لم يتحرّك — أو وقف العنصرُ بلا أمرٍ منه — استأنفنا.
   المُهَل: خادمٌ لم يردّ بعدُ 12ث (ثم 25ث للمحاولات التالية)؛ وتحميلٌ سكت وفرغ المخزنُ 4ث؛ وتحميلٌ جارٍ لكنّه أبطأُ من الصوت 25ث؛ وعدّادٌ واقفٌ والصوتُ محمَّل 8ث. */
let __wdLast=-1, __wdAt=0;
setInterval(()=>{
  const a=$('#reciter-audio'), now=Date.now();
  if(!a || !a.src || a.ended || !__wantPlay || __recTimer){ __wdLast=-1; __wdAt=now; return; }
  const t=a.currentTime||0;
  if(Math.abs(t-__wdLast)>=0.05 && !a.paused){ __wdLast=t; __wdAt=now; return; }
  const stuck=now-__wdAt;
  if(a.paused){ if(stuck>=4000){ __wdAt=now; a.play().catch(()=>{ if(a.error) recoverReciter(); }); } return; }     // وقفةٌ لم يطلبها المستمع
  if(navigator.onLine===false){ if(stuck>2000) recMsg(); return; }                                                // حدثُ online يُكمل
  let lim;
  if(a.readyState>=3) lim=8000;
  else if(__recBusy || a.readyState<1) lim=(now-__recLoadAt < (__recTry ? 25000 : 12000)) ? Infinity : 0;
  else lim=(now-__recProg>4000) ? 3000 : 25000;
  if(stuck>=lim){ __wdAt=now; recoverReciter(true); }
}, 1000);
$('#reciter-audio').addEventListener('playing', ()=>{ const a=$('#reciter-audio'); __recBusy=false; __wdAt=Date.now(); if(__lsNow) a.onerror=null; if(__recTimer){ clearTimeout(__recTimer); __recTimer=null; }
  lsWait(''); const st=$('#reciter-status'); if(st && st.textContent) st.textContent=''; clearTimeout(__ldT); });   // عاد الصوت: يُمحى سطرُ الحال
/* بين الضغط وبدء الصوت: الزرُّ ❚❚ وسطرُ «جارٍ التحميل»؛ كان لا يظهر شيءٌ، والأرشيفُ قد يتأخّر ثوانيَ */
let __ldT=0;
const ldText=()=>{ const a=$('#reciter-audio'); if(!a.getAttribute('src') || a.paused || a.readyState>=3 || __recBusy) return;
  if(__lsNow){ if(!$('#lsp-who').classList.contains('wait')) lsWait('…جارٍ التحميل'); } else { const st=$('#reciter-status'); if(st && !st.textContent) st.textContent='…جارٍ التحميل'; } };
const ldArm=()=>{ clearTimeout(__ldT); __ldT=setTimeout(ldText, 700); };
['play','seeking'].forEach(ev=>$('#reciter-audio').addEventListener(ev, ldArm));
$('#reciter-audio').addEventListener('play', ()=>{ if(!__lsNow){ const b=$('#reciter-play'); if(b) b.innerHTML=ICON_PAUSE; } });
$('#reciter-audio').addEventListener('pause', ()=>{ clearTimeout(__ldT); if(!__wantPlay){ lsWait(''); if(!__lsNow && $('#reciter-status').textContent) $('#reciter-status').textContent=''; } });
/* عدّادُ المحاولات يُصفَّر بعد عشرين ثانيةً من الصوت المتّصل، لا بمجرّد عودته */
setInterval(()=>{ if(__recTry && __wantPlay && !__recBusy && !__recTimer && Date.now()-__recLoadAt>20000 && Date.now()-__wdAt<1500) __recTry=0; }, 5000);
$('#reciter-audio').addEventListener('pause', ()=>{ setPlayBtn(false); if('mediaSession' in navigator) navigator.mediaSession.playbackState='paused'; try{ renderFollowPill(); renderAutoReadPill(); }catch(e){} });
$('#reciter-audio').addEventListener('playing', ()=>{ setPlayBtn(true); if('mediaSession' in navigator) navigator.mediaSession.playbackState='playing'; try{ renderFollowPill(); renderAutoReadPill(); }catch(e){} });
$('#reciter-audio').addEventListener('ended', ()=>{ try{ qsFoldCal(); QSY=null; renderFollowPill(); renderAutoReadPill(); }catch(e){} });

/* ===== إبقاءُ الاستماع حيًّا والشاشةُ مطفأة (تطبيق أندرويد) =====
   الصوتُ في الـWebView، وأندرويد يُجمّد التطبيقَ الذي في الخلفيّة بلا خدمةٍ أماميّة فتنقطع التلاوة،
   ويُطفئ الـWi-Fi فيتعثّر البثّ. فنُشغّل «خدمةَ الاستماع» ما دامت التلاوةُ تعمل، ونُطلقها بعد توقّفٍ مقصود.
   الإيقافُ مؤجَّلٌ ثوانيَ: الانتقالُ إلى السورة التالية يمرّ بلحظة «ended» فلا نُسقط الخدمةَ بينهما. */
let __kaT=null, __kaOn=false;
/* ما في المشغّل الآن (تحفيظٌ أو درسٌ أو سورة): مصدرٌ واحدٌ لمشغّل الهاتف خارج التطبيق ولشريط «يُتلى الآن» داخله */
function npInfo(){
  if(__hz){ const a=$('#hifz-audio'); return { kind:'hifz', title:'تحفيظ — سورة '+HZD().sur[__hz.si].n, text:hzRec(__hz.c).name, art:'', nav:true, playing:!__hz.paused, pos:0, dur:0 }; }
  const a=$('#reciter-audio'); if(!a || !a.getAttribute('src')) return null;
  const base={ playing:!a.paused && !a.ended, pos:Math.round((a.currentTime||0)*1000), dur:isFinite(a.duration)&&a.duration>0 ? Math.round(a.duration*1000) : 0 };
  if(__lsNow) return Object.assign(base, { kind:'ls', title:__lsNow.it.name||'الاستماع', text:__lsNow.who||'صلاتي', art:'', nav:!!__lsNow.list });
  const t=($('#reciter-sura')&&$('#reciter-sura').textContent||'').trim();
  const r=RECITERS.find(x=>x.id===(__srcRid||settings.reciter));
  return Object.assign(base, { kind:'quran', title:t||'الاستماع', text:(r&&r.name)||'صلاتي', art:r&&RC_PHOTO[r.id] ? 'reciters/'+RC_PHOTO[r.id]+'.webp' : '', nav:true });
}
/* on=false: انتهى ولا شيءَ بعده. وعند الإيقاف المؤقّت يبقى المشغّلُ خارج التطبيق ليُكمل المستمعُ منه (طلبُ فريد، 28 ديسمبر 2026) */
function listenKeepAlive(on, buf){
  const P=adhanPlugin(); if(!P || !P.listenKeepAlive) return;
  if(!on){ if(__kaOn){ clearTimeout(__kaT); __kaT=setTimeout(()=>{ __kaOn=false; P.listenKeepAlive({ on:false }).catch(()=>{}); }, 6000); } return; }
  const n=npInfo(); if(!n) return;
  if(!__kaOn && !n.playing) return;                  // لا يظهر قبل أن يُشغَّل شيء
  clearTimeout(__kaT); __kaOn=true;
  const o={ on:true, title:n.title, text:n.text, art:n.art, nav:n.nav, playing:n.playing, buf:!!buf, hold:!n.playing && !!(__adhanHold || (__wantPlay && !__hz)), pos:n.pos, dur:n.dur,
    c1:thc('#0E6B52'), c2:thc('#063D30'), gold:thc('#D9B15C') };
  P.listenKeepAlive(o).catch(()=>{});
}
/* ===== وقتي في التطبيق (محلّيٌّ بالكامل: لا يُرسَل إلى أيّ خادم) =====
   يُحسب الوقتُ حين تكون الواجهةُ ظاهرةً أو يعمل صوتٌ (تلاوة/تحفيظ/ذكر)، ويُحفظ بالثواني لكلّ يومٍ: [الكلّ، منه ما كان استماعًا].
   لا يُحفظ إلا آخرُ 400 يوم. تقرؤه صفحةُ «وقتي» في أدوات المسلم. */
const USAGE_KEY='az_usage';
let __uData=null, __uLast=Date.now(), __uDirty=false;
function usageKey(d){ d=d||new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function usageData(){ if(!__uData){ const v=store.get(USAGE_KEY,{}); __uData=(v&&typeof v==='object'&&!Array.isArray(v))?v:{}; Object.keys(__uData).forEach(k=>{ if(!/^\d{4}-\d{2}-\d{2}$/.test(k)) delete __uData[k]; }); } return __uData; }   // يُسقِط حقولَ العدّاد القديم (t,f,d,dm) التي كانت تُكتب في المفتاح نفسِه
function usageFlush(){
  if(!__uDirty) return; __uDirty=false;
  const D=usageData(), ks=Object.keys(D).sort(); while(ks.length>400) delete D[ks.shift()];
  store.set(USAGE_KEY, D);
}
function usageTick(){
  const now=Date.now(), dt=Math.max(0,(now-__uLast)/1000); __uLast=now;
  const playing=['reciter-audio','hifz-audio','dhikr-audio'].some(id=>{ const e=document.getElementById(id); return e && e.src && !e.paused && !e.ended; });
  const vis=document.visibilityState==='visible';
  if(!vis && !playing) return;
  const sec=Math.min(dt, playing?90:10);          // المؤقّتاتُ تُخنَق في الخلفيّة: نسقف ما يُضاف في الدورة الواحدة
  if(sec<=0) return;
  const D=usageData(), k=usageKey(), r=D[k]||(D[k]=[0,0]);
  r[0]=Math.round((r[0]+sec)*10)/10; if(playing) r[1]=Math.round((r[1]+sec)*10)/10;
  __uDirty=true;
}
setInterval(usageTick, 5000);
setInterval(usageFlush, 30000);
document.addEventListener('visibilitychange', ()=>{ usageTick(); if(document.visibilityState==='hidden') usageFlush(); __uLast=Date.now(); });
window.addEventListener('pagehide', ()=>{ usageTick(); usageFlush(); });
/* فتحُ صفحةٍ مستقلّة (أبواب الخير…) يُنهي الصوت، فيُنهى مشغّلُ الإشعار معه فورًا لئلّا يبقى يقول «يعمل» */
window.addEventListener('pagehide', ()=>{ const P=adhanPlugin(); if(__kaOn && P && P.listenKeepAlive){ clearTimeout(__kaT); __kaOn=false; P.listenKeepAlive({ on:false }).catch(()=>{}); } });
window.usageSnapshot=()=>{ usageTick(); usageFlush(); return usageData(); };

/* الأذانُ والمكالماتُ أولى من التلاوة: حين يبدأ أحدُهما (إشارةٌ من الخدمة الأصليّة) نوقف ما يُسمَع من تلاوةٍ أو تحفيظٍ أو ذكر،
   ونستأنفه بعد انتهائه بقليل. ولا نستأنف إلا ما كان يعمل فعلًا، ولا ما أوقفه المستمعُ بنفسه أثناء ذلك.
   قد يتداخل السببان (مكالمةٌ وقتَ الأذان) فلا نستأنف إلا حين يزول كلاهما. */
let __adhanHold=null, __adhanT=null, __adhanFail=null;
const __yReasons=new Set();
function audioYield(reason,on){
  clearTimeout(__adhanT); clearTimeout(__adhanFail);
  const r=$('#reciter-audio'), d=$('#dhikr-audio'), h=$('#hifz-audio');
  const live=el=>!!(el && el.src && !el.paused && !el.ended);
  const arm=()=>{ __adhanFail=setTimeout(()=>{ __adhanHold=null; __yReasons.clear(); if(!__wantPlay) listenKeepAlive(false); }, [...__yReasons].every(x=>x==='adhan') ? 8*60*1000 : 3*3600*1000); };   // أمانٌ إن لم يصلنا خبرُ الانتهاء (المكالمةُ قد تطول)
  if(on){
    __yReasons.add(reason);
    if(!__adhanHold){
      const hold={ rec:live(r) || (__wantPlay && !!(r&&r.src&&!r.ended)), hz:!!(__hz && !__hz.paused), dk:live(d) };
      if(!(hold.rec||hold.hz||hold.dk)) return;
      __adhanHold=hold;
      try{ setWantPlay(false); if(r && !r.paused) r.pause(); }catch(e){}
      try{ if(hold.hz) hzToggle(); }catch(e){}
      try{ if(d && !d.paused) d.pause(); }catch(e){}
    }
    arm();
  } else {
    __yReasons.delete(reason);
    const hold=__adhanHold; if(!hold) return;
    if(__yReasons.size){ arm(); return; }
    __adhanT=setTimeout(()=>{
      __adhanHold=null;
      try{ if(hold.rec && r && r.src && r.paused){ setWantPlay(true); r.play().catch(()=>{ try{ recoverReciter(true); }catch(e){} }); } }catch(e){}
      try{ if(hold.hz && __hz && __hz.paused) hzToggle(); }catch(e){}
      try{ if(hold.dk && d && d.src && d.paused && !d.ended) d.play().catch(()=>{}); }catch(e){}
    }, 1500);
  }
}
function adhanYield(on){ audioYield('adhan', on); }
(function(){
  const a=$('#reciter-audio'), h=$('#hifz-audio');
  if(a){
    ['playing','seeked','durationchange'].forEach(ev=>a.addEventListener(ev, ()=>listenKeepAlive(true)));
    a.addEventListener('waiting', ()=>{ if(!a.paused) listenKeepAlive(true, true); });
    a.addEventListener('pause', ()=>{ if(!a.ended && a.getAttribute('src') && !__hz) listenKeepAlive(true); });   // وقفةُ المستمع: يبقى المشغّلُ بزرّ ▶؛ ووقفةُ الأذان أو النظام (hold): تبقى الخدمةُ حيّةً لنستأنف بعدها
    a.addEventListener('ended', ()=>{ if(!__wantPlay) listenKeepAlive(false); });   // السورةُ أو المقطعُ التالي قد يتأخّر تحميلُه: لا تُطلَق الخدمةُ بينهما (ولا يُسمح بإعادتها من الخلفيّة)
  }
  if(h){
    ['playing','pause'].forEach(ev=>h.addEventListener(ev, ()=>{ if(__hz && (ev==='playing' || __hz.paused)) listenKeepAlive(true); }));   // الوقفةُ بين آيةٍ وآيةٍ ليست إيقافًا
  }
  const P=adhanPlugin();
  if(P && P.addListener){
    try{ P.addListener('listenStop', ()=>{
      __kaOn=false;
      try{ if(__hz) hzStop(); }catch(e){}
      try{ const r=$('#reciter-audio'); if(r && r.getAttribute('src')) stopReciter(); }catch(e){}
      __adhanHold=null; __yReasons.clear();
    }); }catch(e){}
    try{ P.addListener('listenCtl', ev=>{ medCtl(ev&&ev.act, ev&&ev.pos); }); }catch(e){}
    try{ P.addListener('adhanState', ev=>{ adhanYield(!!(ev&&ev.on)); try{ adhLive(!!(ev&&ev.on)); }catch(e){} }); }catch(e){}
    try{ P.addListener('callState', ev=>{ const k=(ev&&ev.kind)||'cell'; if(k==='voip' && __hzMic) return; audioYield('call-'+k, !!(ev&&ev.on)); }); }catch(e){}   // مكالمةٌ هاتفيّة (cell) أو من تطبيق (voip؛ يُتجاهَل أثناء تسجيل «ردِّد وقارِن» لأنّ الميكروفون نفسَه يرفع وضعَ الصوت)
  }
  /* عاد الاتّصال: نستأنف فورًا بدل انتظار مهلة إعادة المحاولة */
  window.addEventListener('online', ()=>{
    const r=$('#reciter-audio');
    if(r && r.src && __wantPlay && (r.paused || r.readyState<3 || r.error)){ __recTry=0; if(__recTimer){ clearTimeout(__recTimer); __recTimer=null; } recoverReciter(true); }
  });
})();
setupMediaSession();
/* ===== شريطُ «يُتلى الآن» في صفحات التطبيق (طلبُ فريد، 28 ديسمبر 2026) =====
   ما دام في المشغّل سورةٌ أو درسٌ والمستمعُ في صفحةٍ أخرى: بطاقةٌ خضراءُ بطراز التطبيق فوق الشريط السفليّ (صورةُ القارئ، الاسم، مؤشّرُ الصوت،
   مؤقّت/تشغيل، إيقاف، وخيطُ الموضع)؛ لمسُها يفتح «الاستماع». وعلى أيقونة «الاستماع» مؤشّرٌ صغير. صفحةُ القرآن لا يُضاف إليها شيء (لها شريطُ التتبّع). */
function npBar(){
  const b=$('#np-bar'), a=$('#reciter-audio'); if(!b || !a) return;
  const n=__hz ? null : npInfo(), scr=document.querySelector('.screen.active'), id=scr ? scr.id : '';
  const show=!!n && id!=='s-listen' && id!=='s-wird';
  const tab=document.querySelector('.tab[data-s="s-listen"]'); if(tab) tab.classList.toggle('np-live', !!n && n.playing);
  document.body.classList.toggle('np-on', show);
  if(b.hidden===show) b.hidden=!show;
  if(!show) return;
  b.classList.toggle('is-playing', n.playing);
  const k=n.kind+n.title+n.text+n.art;
  if(b.dataset.k!==k){ b.dataset.k=k; $('#np-t').textContent=n.title; $('#np-s').textContent=n.text;
    $('#np-av').innerHTML=(n.art ? '<img '+'src'+'="'+n.art+'" alt="" width="44" height="44" decoding="async" onerror="this.remove()">' : IC_MIC); }
  const p=$('#np-play'), ic=n.playing?'1':'0'; if(p.dataset.p!==ic){ p.dataset.p=ic; p.innerHTML=n.playing?ICON_PAUSE:ICON_PLAY; p.setAttribute('aria-label', n.playing?'إيقافٌ مؤقّت':'تشغيل'); }
  npPos();
}
function npPos(){ const b=$('#np-bar'), a=$('#reciter-audio'); if(b.hidden) return; $('#np-fill').style.transform='scaleX('+(a.duration>0 && isFinite(a.duration) ? Math.min(1,a.currentTime/a.duration).toFixed(4) : 0)+')'; }
(function(){
  const a=$('#reciter-audio'), b=$('#np-bar'); if(!a || !b) return;
  ['play','playing','pause','ended','emptied','loadedmetadata'].forEach(ev=>a.addEventListener(ev, ()=>setTimeout(npBar,0)));
  $('#hifz-audio') && ['playing','emptied'].forEach(ev=>$('#hifz-audio').addEventListener(ev, ()=>setTimeout(npBar,0)));
  a.addEventListener('timeupdate', npPos);
  b.addEventListener('click', e=>{
    e.stopPropagation();
    if(e.target.closest('#np-play')){ vibrate(6); medCtl(a.paused?'play':'pause'); return; }
    if(e.target.closest('#np-stop')){ vibrate(10); stopReciter(); npBar(); showToast('توقّف الاستماع', 1500); return; }
    vibrate(6); const m=__lsNow ? __lsNow.cat : 'quran', t=document.querySelector('.tab[data-s="s-listen"]'); t.click(); if(m && __listenCat!==m) applyListenMode(m);
  });
})();
let __scrollSaveT=null, __tapSaveUntil=0;
function saveMushafScroll(){
  if(__progScroll) return;
  if(Date.now()<__tapSaveUntil) return; // إشارة يدوية حديثة: لا يُكتب فوقها من التمرير التلقائي
  if(wirdMode()!=='mushaf' || !$('#s-wird').classList.contains('active')) return;
  if($('#wird-body').dataset.mode==='first') return;
  clearTimeout(__scrollSaveT);
  __scrollSaveT=setTimeout(()=>{
    /* يُحفظ الموضعُ مُرسًى على الآية نفسِها لا على البكسل وحدَه: صفحاتُ
       المصحف لا يُقاس ارتفاعُها إلا بعد كشفها، فالبكسلُ يزيح عن موضعه
       متى تغيّر ما قبلَه. والآيةُ ثابتةٌ لا تزيح. */
    const ai=currentAyaFromScroll();
    const el=(ai!=null)? document.querySelector('#wird-body .aya-t[data-tai="'+ai+'"]') : null;
    const top=el ? ((el.getClientRects()[0]||el.getBoundingClientRect()).top+window.scrollY) : null;
    settings.mushafPos={ sura: settings.mushafSura||0, y: Math.round(window.scrollY), riw: curRiw(),
                         ai: (top!=null? ai : null), d: (top!=null? Math.round(window.scrollY-top) : 0) };
    saveSettings();
  }, 350);
}
/* وِرد اليوم: بناؤه ثابتُ الارتفاع، فيكفيه حفظُ التمرير نفسِه */
let __wirdSaveT=null;
function saveWirdScroll(){
  if(__progScroll || wirdMode()!=='wird') return;
  if(!$('#s-wird') || !$('#s-wird').classList.contains('active')) return;
  clearTimeout(__wirdSaveT);
  __wirdSaveT=setTimeout(()=>{ settings.wirdY=Math.round(window.scrollY); saveSettings(); }, 350);
}
window.addEventListener('scroll', saveMushafScroll, {passive:true});
window.addEventListener('scroll', saveWirdScroll, {passive:true});
function applyWirdMode(){
  if(!WIRD) return;
  const daily = wirdMode()==='wird';
  $$('#wird-mode-seg button').forEach(b=>b.classList.toggle('on', (b.dataset.m==='wird')===daily));
  $('#wird-daily').style.display = daily?'':'none';
  $('#mushaf-controls').style.display = daily?'none':'';
  $('#wird-done-btn').style.display = daily?'':'none';
  $('#s-wird').classList.toggle('mz-full', !daily);
  $('#wird-h1').textContent = daily?'وِرد اليوم':'المصحف الكريم';
  if(daily){
    renderWird(); if($('#mushaf-jump')) $('#mushaf-jump').classList.remove('show');
    const y=parseInt(settings.wirdY)||0;
    requestAnimationFrame(()=> setTimeout(()=>{
      __progScroll=true; window.scrollTo(0, y>60 ? y : 0);
      setTimeout(()=>{ __progScroll=false; }, 120);
    }, 40));
  }
  else { buildSuraSelect(); renderMushaf(); }
  setTimeout(()=>{ try{ renderAutoReadPill(); }catch(e){} }, 400);
}

function renderAmountChips(){
  const wrap=$('#wird-amount'); wrap.innerHTML='';
  WIRD_AMOUNTS.forEach(am=>{
    if(am.riwaya && am.riwaya!==settings.riwaya) return;
    const b=document.createElement('button');
    b.className='wird-amount-btn'+(settings.wirdAmount===am.id?' on':''); b.textContent=am.label;
    b.onclick=()=>{ settings.wirdAmount=am.id; saveSettings(); renderAmountChips(); renderWird(); vibrate(6); };
    wrap.appendChild(b);
  });
  // fallback if current amount hidden (e.g., thumun in hafs)
  if(!WIRD_AMOUNTS.find(a=>a.id===settings.wirdAmount && (!a.riwaya||a.riwaya===settings.riwaya))){
    settings.wirdAmount='lines4'; saveSettings(); renderAmountChips();
  }
}

function globalLine(i){ const a=WIRD.a[i]; return (parseInt(a.p)-1)*15 + a.s; }
function wirdRange(start){
  const am=WIRD_AMOUNTS.find(a=>a.id===settings.wirdAmount)||WIRD_AMOUNTS[0];
  const N=WIRD.a.length;
  if(start>=N) return [start,start];
  if(am.kind==='lines'){
    const startLine=globalLine(start); let end=start;
    while(end<N){ const a=WIRD.a[end]; const endLine=(parseInt(a.p)-1)*15 + a.e; if(endLine - startLine + 1 >= am.n){ end++; break; } end++; }
    return [start, Math.min(end,N)];
  }
  // boundary-based: find next boundary strictly greater than start
  let list = am.kind==='thumun'?WIRD.thumun : am.kind==='hizb'?WIRD.hizb : WIRD.rub;
  let step = am.kind==='nisf'?2:1;
  // find index in list of first boundary > start
  let bi=list.findIndex(v=> v>start);
  if(bi<0) return [start,N];
  let target = list[Math.min(bi-1+step, list.length-1)];
  if(target<=start) target=list[list.length-1];
  return [start, Math.min(target,N)];
}

function renderWird(){
  if(!WIRD) return;
  $('#wird-body').dataset.mode='wird';
  const st=wirdState(); let pos=st[settings.riwaya]||0;
  const N=WIRD.a.length;
  // khatma progress by page
  const curPage = pos>=N ? 604 : parseInt(WIRD.a[pos].p);
  $('#khatma-fill').style.width=(pos/N*100)+'%';
  $('#khatma-page').textContent='صفحة '+curPage+' من 604';
  $('#khatma-pct').textContent=Math.round(pos/N*100)+'%';

  if(pos>=N){
    $('#wird-body').innerHTML='<div class="wird-card"><div class="khatma-done">ختمتَ القرآن كاملاً <svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-9.4A4 4 0 0 1 12 8a4 4 0 0 1 7 2.6C19 15.4 12 20 12 20z"/></svg><br>تقبّل الله. اضغط للبدء من جديد.</div></div>';
    $('#wird-done-btn').textContent='ابدأ ختمة جديدة';
    return;
  }
  const [s,e]=wirdRange(pos);
  // group consecutive ayat by surah
  let html='<div class="wird-card">'; let i=s;
  while(i<e){
    const sura=suraOf(i);
    const atSuraStart = (i===WIRD.sur[sura].i);
    html+='<div class="wird-sura" data-si="'+sura+'">'+suraOrn(sura)+'</div>'+(atSuraStart?basmalaHtml(sura):'')+'<div class="wird-text">';
    while(i<e && suraOf(i)===sura){
      html+='<span class="aya-t" data-tai="'+i+'">'+qAya(i,WIRD.a[i].t)+'</span>\u00A0<span class="wird-num circ">'+ayaNoOf(i)+'</span> ';
      i++;
    }
    html+='</div>';
  }
  html+='</div>';
  $('#wird-body').innerHTML=html;
  $('#wird-done-btn').textContent='تمّ — الوِرد التالي';
  $('#wird-sub').textContent='اقرأ ثم اضغط «تمّ» للانتقال';
}

// surah/aya lookup from sur array
function suraOf(i){ let lo=0,hi=WIRD.sur.length-1,ans=0; while(lo<=hi){const m=(lo+hi)>>1; if(WIRD.sur[m].i<=i){ans=m;lo=m+1;}else hi=m-1;} return ans; }
function suraName(si){ return WIRD.sur[si].n; }
function ayaNoOf(i){ const si=suraOf(i); return i - WIRD.sur[si].i + 1; }

$('#wird-done-btn').addEventListener('click', ()=>{
  if(!WIRD) return;
  const st=wirdState(); let pos=st[settings.riwaya]||0; const N=WIRD.a.length;
  if(pos>=N){ st[settings.riwaya]=0; saveWirdState(st); renderWird(); vibrate(20); return; }
  const [s,e]=wirdRange(pos);
  st[settings.riwaya]=e; saveWirdState(st);
  markWirdDoneToday();
  markQuranReadToday();
  vibrate([15,40,15]);
  renderWird(); window.scrollTo({top:0,behavior:'smooth'});
});

$$('#wird-mode-seg button').forEach(b=> b.addEventListener('click', ()=>{
  const m=b.dataset.m; if(wirdMode()===m) return;
  settings.wirdMode=m; saveSettings();
  if(WIRD) applyWirdMode();
  if(m!=='mushaf') stopFollow(); else { try{ renderFollowPill(); }catch(e){} }
  try{ renderAutoReadPill(); }catch(e){}
  vibrate(6);
}));

/* ================= تذكير سريع عند فتح التطبيق ================= */
const QP_TASBIH = [
  { t:'سُبْحَانَ اللهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ', s:'رواه مسلم' },
  { t:'سُبْحَانَ اللهِ وَبِحَمْدِهِ، سُبْحَانَ اللهِ الْعَظِيمِ', s:'متّفق عليه' },
  { t:'لَا إِلَٰهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', s:'متّفق عليه' },
  { t:'سُبْحَانَ اللهِ، وَالْحَمْدُ لِلهِ، وَلَا إِلَٰهَ إِلَّا اللهُ، وَاللهُ أَكْبَرُ', s:'رواه مسلم' },
  { t:'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ', s:'متّفق عليه' },
  { t:'أَسْتَغْفِرُ اللهَ الْعَظِيمَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ', s:'رواه أبو داود والترمذي' },
  { t:'سُبْحَانَ اللهِ وَبِحَمْدِهِ', s:'متّفق عليه' },
  { t:'الْحَمْدُ لِلهِ رَبِّ الْعَالَمِينَ', s:'من فاتحة الكتاب' },
  { t:'حَسْبِيَ اللهُ لَا إِلَٰهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', s:'رواه أبو داود' },
  { t:'اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', s:'رواه أبو داود والنسائي' }
];
const QP_SALAT = [
  { t:'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ', s:'الصلاة الإبراهيمية — متّفق عليه' },
  { t:'صَلِّ عَلَى الْحَبِيبِ مُحَمَّدٍ ﷺ', s:'الصلاة على النبي ﷺ' },
  { t:'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ', s:'الصلاة على النبي ﷺ' },
  { t:'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ عَبْدِكَ وَرَسُولِكَ، وَصَلِّ عَلَى الْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ، وَالْمُسْلِمِينَ وَالْمُسْلِمَاتِ', s:'رواه البخاري' },
  { t:'صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ تَسْلِيمًا كَثِيرًا', s:'الصلاة على النبي ﷺ' },
  { t:'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَأَزْوَاجِهِ وَذُرِّيَّتِهِ، كَمَا صَلَّيْتَ عَلَىٰ آلِ إِبْرَاهِيمَ', s:'متّفق عليه' }
];
const QP_KEY='az_qpop';
function qpState(){ return store.get(QP_KEY, { tas:-1, sal:-1, pg:-1, last:0 }); }
function qpSave(s){ store.set(QP_KEY, s); }
/* اختيار مختلف عن السابق دائمًا */
function qpPick(n, prev){ if(n<2) return 0; let i; do{ i=Math.floor(Math.random()*n); }while(i===prev); return i; }

/* ---- فهرس صفحات المصحف (يُبنى مرّة واحدة) ---- */
let __pgIdx=null;
function pageIndex(){
  if(__pgIdx && __pgIdx.__riwaya===settings.riwaya) return __pgIdx;
  if(!WIRD || !WIRD.a) return null;
  const starts={}; const N=WIRD.a.length;
  for(let i=0;i<N;i++){ const p=parseInt(WIRD.a[i].p); if(starts[p]==null) starts[p]=i; }
  __pgIdx={ starts, __riwaya:settings.riwaya };
  return __pgIdx;
}
/* ربع صفحة من القرآن، من سورة واحدة، يتغيّر في كلّ مرّة */
function quarterPage(){
  const idx=pageIndex(); if(!idx) return null;
  const pages=Object.keys(idx.starts).map(Number).sort((a,b)=>a-b);
  const st=qpState();
  let pg, tries=0;
  do{ pg=pages[Math.floor(Math.random()*pages.length)]; tries++; }while(pg===st.pg && tries<8);
  const from=idx.starts[pg];
  const nextPg=pages[pages.indexOf(pg)+1];
  const to=(nextPg!=null? idx.starts[nextPg] : WIRD.a.length);
  const count=Math.max(1, to-from);
  // ربع الصفحة: نختار ربعًا من أرباعها الأربعة
  const q=Math.floor(Math.random()*4);
  let s=from+Math.floor(count*q/4);
  let e=from+Math.max(Math.floor(count*(q+1)/4), Math.floor(count*q/4)+1);
  if(e>to) e=to;
  if(s>=e){ s=from; e=Math.min(from+1, to); }
  // لا نتجاوز حدود السورة الواحدة
  const si=suraOf(s);
  const suraEnd=(si+1<WIRD.sur.length)? WIRD.sur[si+1].i : WIRD.a.length;
  if(e>suraEnd) e=suraEnd;
  if(s>=e) e=s+1;
  const ayat=[]; for(let i=s;i<e;i++) ayat.push({ i, t:qAya(i,WIRD.a[i].t), no:i-WIRD.sur[si].i+1 });
  st.pg=pg; qpSave(st);
  return { pg, si, name:WIRD.sur[si].n, ayat, from:s };
}

/* ---- بناء النافذة ---- */
let __qpQuran=null;
/* التذكيرُ شيءٌ واحدٌ في كلّ مرّة: صلاةٌ على الحبيب ﷺ، أو ربعُ صفحةٍ من القرآن، أو حديثٌ صحيح — ويتبدّل نوعُه في كلّ فتحة. */
let __qpKind='salat', __qpHadith=null, __qpHadithPool=null;
async function qpHadithPool(){
  if(__qpHadithPool) return __qpHadithPool;
  try{ if(!window.FIQH_EXTRA) await loadScriptOnce('sunna.js'); }catch(e){}
  const out=[];
  (window.FIQH_EXTRA||[]).filter(c=>c.cat==='hadith').forEach(c=> (c.blocks||[]).forEach(b=>{
    if(b.k==='wasiyya' && b.v && b.s && b.v.length<=330) out.push({ t:b.t||'', v:b.v, s:b.s });
  }));
  __qpHadithPool=out; return out;
}
const QP_SUBS={ salat:'صلِّ على الحبيب ﷺ — بلا حدٍّ ولا عدد، فأكثِر منها.', quran:'', hadith:'حديثٌ صحيحٌ من البخاري أو مسلم.' };
async function buildQuickPop(){
  const st=qpState();
  const kinds=['salat','quran','hadith'].filter(k=>k!==st.kind);
  let kind=kinds[Math.floor(Math.random()*kinds.length)];
  const rows=$('#qp-rows'), box=$('#qp-quran');
  __qpQuran=null; __qpHadith=null; __qpFile=null;
  if(kind==='hadith'){
    const pool=await qpHadithPool();
    if(pool.length){ let i; do{ i=Math.floor(Math.random()*pool.length); }while(pool.length>1 && i===st.hd); st.hd=i; __qpHadith=pool[i]; }
    else kind=Math.random()<.5?'salat':'quran';       // تعذّر تحميل الأحاديث: نوعٌ آخر
  }
  __qpKind=kind; st.kind=kind; st.last=Date.now();
  $('.qp-sub') && ($('.qp-sub').textContent=QP_SUBS[kind], $('.qp-sub').style.display='');
  const riw=$('#qp-riw'); if(riw) riw.style.display = kind==='quran' ? '' : 'none';
  rows.innerHTML=''; box.innerHTML=''; rows.style.display=box.style.display='none';
  rows.classList.toggle('qp-salat', kind==='salat');
  const addRow=(txt,src,n)=>{
    rows.style.display='';
    rows.innerHTML='<div class="qp-row" data-left="'+n+'"><div class="qp-txt">'+escapeHtml(txt)+'</div>'+
      '<div class="qp-bot"><span class="qp-src">'+escapeHtml(src)+'</span><button class="qp-cnt" type="button">'+AR(n)+'</button></div></div>';
    const row=rows.firstChild;
    if(n<=1){ const c1=row.querySelector('.qp-cnt'); if(c1) c1.style.display='none'; }      // حديثٌ أو صلاةٌ على النبي ﷺ: لا عدّادَ   // حديثٌ: لا عدّادَ له
    row.addEventListener('click', ()=>{
      let left=parseInt(row.dataset.left); if(left<=0) return;
      left--; row.dataset.left=left;
      const bt=row.querySelector('.qp-cnt');
      if(left<=0){ row.classList.add('done'); bt.innerHTML=CHK_IC; vibrate([12,35,12]); }
      else { bt.textContent=AR(left); vibrate(8); }
    });
  };
  if(kind==='salat'){
    const si=qpPick(QP_SALAT.length, st.sal); st.sal=si; qpSave(st);
    addRow(QP_SALAT[si].t, QP_SALAT[si].s, 0); qpPrepareImage();
  } else if(kind==='hadith'){
    qpSave(st); addRow(__qpHadith.v, __qpHadith.s, 1); qpPrepareImage();
  } else {
    qpSave(st);
    box.style.display='';
    box.innerHTML='<div class="qp-load">…جارٍ إحضار ربع صفحة</div>';
    ensureWirdForPop().then(()=>{
      const q=quarterPage();
      if(!q){ box.innerHTML='<div class="qp-load">تعذّر إحضار الآيات</div>'; return; }
      __qpQuran=q;
      qpPrepareImage();
      box.innerHTML=
        '<div class="qp-qhead">سورة '+escapeHtml(q.name)+' · '+
          (q.ayat.length>1 ? ('الآيات '+AR(q.ayat[0].no)+'–'+AR(q.ayat[q.ayat.length-1].no)) : ('الآية '+AR(q.ayat[0].no)))+
          ' · صفحة '+AR(q.pg)+'</div>'+
        '<div class="wird-text qp-qtext">'+q.ayat.map(a=>
          '<span class="aya-t">'+a.t+'</span>\u00A0<span class="wird-num circ">'+AR(a.no)+'</span> ').join('')+'</div>';
    });
  }
  $$('#qp-riw button').forEach(x=> x.classList.toggle('on', x.dataset.r===settings.riwaya));
}
/* تحميل بيانات المصحف في الخلفية دون إبطاء الإقلاع */
function ensureWirdForPop(){
  if(WIRD && WIRD.__riwaya===settings.riwaya) return Promise.resolve();
  return (async()=>{
    try{
      if(!wirdGlobal()) await loadScript(wirdFile());
      WIRD=wirdGlobal();
      if(WIRD){ WIRD.__riwaya=settings.riwaya; window.__wirdReady=true; }
    }catch(e){}
  })();
}

function openQuickPop(){
  const el=$('#quick-pop'); if(!el) return;
  buildQuickPop();            // غير متزامنة: يُرسَم المحتوى فور اختيار النوع
  el.classList.add('show');
}
function closeQuickPop(){
  const el=$('#quick-pop'); if(el) el.classList.remove('show');
  try{ maybeShowInstallSheet(); }catch(e){}
}
/* نصّ المشاركة: الأذكار + ربع الصفحة + الرابط */
function qpShareText(){
  const L=[];
  L.push('🤍 *تذكير* — تطبيق «صلاتي»'); L.push('');
  if(__qpKind==='hadith' && __qpHadith){ L.push('حديثٌ صحيح:'); L.push(__qpHadith.v); L.push(''); L.push(__qpHadith.s); }
  else if(__qpKind==='quran' && __qpQuran){
    L.push('ربع صفحة من سورة '+__qpQuran.name+':');
    L.push(__qpQuran.ayat.map(a=> qFix(WIRD.a[a.i].t)+' ۝'+a.no).join(' '));
  } else {
    const st=qpState();
    L.push('صلِّ على الحبيب ﷺ:'); L.push('﴿ '+QP_SALAT[Math.max(st.sal,0)].t+' ﴾');
  }
  L.push('');
  L.push('يتغيّر التذكير في كل مرّة. افتح الرابط وخُذ نصيبك اليوم —');
  L.push('بلا تحميل ولا تسجيل، والأذكارُ والمصحفُ دون إنترنت:');
  L.push(APP_LINK);
  return L.join('\n');
}
/* ===== توليد صورة التذكير (لتُرسَل عبر واتساب كصورة لا كنصّ) ===== */
function cssVar(n, fb){
  const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  return v || fb;
}
function quranFontFamily(){
  const b=document.body;
  if(settings.riwaya!=='warsh') return "'KFGQPCHafs','AmiriQuran',serif";
  if(settings.riwaya==='warsh') return warshFF();
  return "'AmiriQuran',serif";
}
function wrapAr(ctx, text, maxW){
  const words=String(text).split(/\s+/).filter(Boolean);
  const lines=[]; let cur='';
  for(const w of words){
    const t = cur ? cur+' '+w : w;
    if(!cur || ctx.measureText(t).width<=maxW) cur=t;
    else { lines.push(cur); cur=w; }
  }
  if(cur) lines.push(cur);
  return lines;
}
function rrect(ctx,x,y,w,h,r){
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(x,y,w,h,r);
  else{ ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
        ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
}
/* نصُّ الآيات في بطاقة «تذكيرك اليوم» مع رقم كلّ آيةٍ داخل دائرةٍ ذهبيّةٍ كما في المصحف
   (كان «۝»+الرقم، والخطُّ لا يضع الأرقامَ اللاتينيّة داخل الزخرفة فتظهر بجانبها). */
function qpLayout(ctx, ayat, maxW, D){
  const sp=ctx.measureText(' ').width, items=[];
  ayat.forEach(a=>{ String(a.t).split(/\s+/).filter(Boolean).forEach(w=> items.push({ t:w, w:ctx.measureText(w).width }));
                    items.push({ n:AR(a.no), w:D }); });
  const lines=[]; let cur=[], cw=0;
  for(let k=0;k<items.length;k++){
    const it=items[k], nx=items[k+1];
    if(it.n){ cur.push(it); cw+=(cur.length>1?sp:0)+it.w; continue; }   // الرقمُ لا يبدأ سطرًا: يلحق آخرَ كلمةٍ من آيته
    const need=it.w + (nx && nx.n ? sp+nx.w : 0);                      // الكلمةُ الأخيرةُ تُحسب مع رقمها
    if(cur.length && cw+sp+need>maxW){ lines.push({ items:cur, w:cw }); cur=[it]; cw=it.w; }
    else { cw+=(cur.length?sp:0)+it.w; cur.push(it); }
  }
  if(cur.length) lines.push({ items:cur, w:cw });
  return { lines, sp };
}
function qpDrawLine(c, ln, sp, cx, y, D, qsz, cRep, numInk){
  let x=cx+ln.w/2;
  const al=c.textAlign, fnt=c.font, fill=c.fillStyle;
  c.textAlign='right';
  ln.items.forEach((it,i)=>{
    if(i) x-=sp;
    if(it.n){
      const ccx=x-D/2, ccy=y-qsz*0.30;
      c.beginPath(); c.arc(ccx, ccy, D/2, 0, Math.PI*2); c.fillStyle=cRep; c.fill();
      c.font="700 "+Math.round(D*(it.n.length>2?0.42:0.5))+"px 'ReemKufiNum','PlexAr',sans-serif";
      c.fillStyle=numInk; c.textAlign='center'; c.textBaseline='middle';
      c.fillText(it.n, ccx, ccy+1);
      c.textBaseline='alphabetic'; c.textAlign='right'; c.font=fnt; c.fillStyle=fill;
    } else c.fillText(it.t, x, y);
    x-=it.w;
  });
  c.textAlign=al;
}
async function qpEnsureFonts(){
  const list=['700 30px PlexAr','600 17px PlexAr','400 16px PlexAr','40px AmiriQuran','700 14px ReemKufiNum'];
  list.push('40px '+(settings.riwaya!=='warsh'?'KFGQPCHafs':kfOn()?'KFGQPCWarsh':'KFGQPCWarsh21'));
  try{ await Promise.all(list.map(f=> document.fonts.load(f).catch(()=>{}))); await document.fonts.ready; }catch(e){}
}

const __qpZel={};
function qpZellige(){ const u=window.TH?TH.zl():'icons/drawer-zellige.webp'; return __qpZel[u] || (__qpZel[u]=new Promise(r=>{ const im=new Image(); im.onload=()=>r(im); im.onerror=()=>r(null); im.src=u; })); }
async function buildQuickPopImage(){
  await qpEnsureFonts();
  const zel=await qpZellige(); await logoReady();
  const st=qpState();
  const kind=__qpKind, sal=QP_SALAT[Math.max(st.sal,0)], hd=__qpHadith;
  const q = kind==='quran' ? __qpQuran : null;

  const S=3;                      // دقّة ثلاثيّة
  const W=560, PAD=30, BOX=22, IN=20;
  const cCard=cssVar('--card','#F6F0E2'), cText=cssVar('--text','#2B2721'),
        cText2=cssVar('--text-2','#6B6357'), cText3=cssVar('--text-3','#9A9084'),
        cFill=cssVar('--fill-2','rgba(120,105,80,.12)'), cAcc=cssVar('--accent','#2F9E44'),
        cRep=cssVar('--c-repeat','#9E6410'), cRepBg=cssVar('--c-repeat-bg','rgba(169,113,26,.17)');
  const qFont=quranFontFamily();
  const QSZ = 24;
  /* كلُّ تذكيرٍ بالزمرّديّ: قرآنٌ وحديثٌ وصلاة (طلبُ فريد، 3 ديسمبر 2026) */
  const EMER0 = document.documentElement.dataset.bg==='dark' ? '#35B087' : '#0A5441', EMER = thc(EMER0), QTH = !!(window.TH&&TH.q&&TH.q());   // القرآنُ بالزمرّديّ دائمًا، والحديثُ والصلاةُ بلون التطبيق

  // ---- تمرير أوّل: القياس ----
  const m=document.createElement('canvas').getContext('2d');
  const innerW=W-2*PAD-2*IN;
  m.font="23px "+"'AmiriQuran',serif";
  /* الصلاةُ على النبيّ ﷺ: بـAmiriQuran وبالزمرّديّ، كبيرةً في الوسط بلا صندوق، بين زخرفتين ذهبيّتين رقيقتين (طلبُ فريد، 3 ديسمبر 2026) */
  const SALF="'AmiriQuran',serif";
  const SSZ = (kind==='salat' && sal.t.length<46) ? 42 : 31, SLH=Math.round(SSZ*1.9);
  let l2;
  if(kind==='salat'){ m.font=SSZ+"px "+SALF; l2=wrapAr(m, sal.t, W-2*PAD-24); }
  else l2 = hd ? wrapAr(m,hd.v,innerW) : [];
  m.font="500 13px 'PlexAr',sans-serif";
  const srcLines = kind==='hadith' && hd ? wrapAr(m,hd.s,innerW) : [];
  let qLines=[], qHead='', qLay=null;
  const QD = Math.round(QSZ*1.02);             // قطرُ دائرة رقم الآية
  if(q){
    m.font=QSZ+"px "+qFont;
    qLay=qpLayout(m, q.ayat, innerW, QD); qLines=qLay.lines;
    qHead='سورة '+q.name+' · '+(q.ayat.length>1
      ? ('الآيات '+AR(q.ayat[0].no)+'–'+AR(q.ayat[q.ayat.length-1].no))
      : ('الآية '+AR(q.ayat[0].no)))+' · صفحة '+AR(q.pg);
  }
  const LH1=44, LHQ = 50;
  const hBox = ls => IN + ls.length*LH1 + 14 + 30 + IN;      // نصّ + سطر المصدر/العدّاد
  const h2 = kind==='hadith' ? (IN + l2.length*LH1 + 10 + srcLines.length*21 + IN) : (kind==='salat' ? (26 + 22 + l2.length*SLH + 6 + 26 + 8) : 0);
  const QGAP = 10;             // فراغ يمنع تداخل علامات الوقف مع العنوان
  const h3 = q ? (IN + 28 + QGAP + qLines.length*LHQ + IN) : 0;
  const H = PAD + 44 + 8 + 16 + (h2 ? h2+14 : 0) + (q? h3+14 : 0) + 26 + 112;

  // ---- تمرير ثانٍ: الرسم ----
  const cv=document.createElement('canvas');
  cv.width=W*S; cv.height=H*S;
  const c=cv.getContext('2d');
  c.scale(S,S);
  c.direction='rtl'; c.textAlign='center'; c.textBaseline='alphabetic';

  c.fillStyle=cCard; c.fillRect(0,0,W,H);
  let y=PAD+34;

  // العنوان + جرس
  c.font="600 13px 'PlexAr',sans-serif"; c.fillStyle=cText3;
  c.fillText('تذكيرك اليوم', W/2+10, y);
  const bx=W/2 - m.measureText?0:0;
  (function bell(cx,cy){
    c.save(); c.strokeStyle=cAcc; c.lineWidth=2; c.lineCap='round'; c.lineJoin='round';
    const s=.62; c.translate(cx,cy); c.scale(s,s);
    c.beginPath(); c.moveTo(6,-4); c.bezierCurveTo(6,-12,-6,-12,-6,-4); c.lineTo(-6,1); c.lineTo(-8,4); c.lineTo(8,4); c.lineTo(6,1); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(-2.4,7); c.bezierCurveTo(-1,9,1,9,2.4,7); c.stroke();
    c.restore();
  })(W/2 - (c.measureText('تذكيرك اليوم').width/2) - 4, y-5);

  y+=26;   // بلا سطرٍ تحت العنوان: «تذكيرك اليوم» وحدَه (طلبُ فريد، 3 ديسمبر 2026)

  function drawBox(lines, src, n, top, h){
    c.fillStyle=cFill; rrect(c,PAD,top,W-2*PAD,h,BOX); c.fill();
    c.font="23px 'AmiriQuran',serif"; c.fillStyle=cText;
    let ty=top+IN+30;
    for(const ln of lines){ c.fillText(ln, W/2, ty); ty+=LH1; }
    // العدّاد (لا عدّادَ للصلاة على النبي ﷺ: لا تقييدَ لعددها)
    const cy=top+h-IN-12;
    if(n>0){
      const lbl=AR(n)+' مرّات';
      c.font="700 15px 'PlexAr',sans-serif";
      const pw=Math.round(c.measureText(lbl).width)+26;
      c.fillStyle=cRepBg; rrect(c,PAD+IN,cy-17,pw,32,16); c.fill();
      c.fillStyle=cRep; c.fillText(lbl, PAD+IN+pw/2, cy+5);
    }
    // المصدر
    c.font="500 12.5px 'PlexAr',sans-serif"; c.fillStyle=cText3;
    c.textAlign='right'; c.fillText(src, W-PAD-IN, cy+4); c.textAlign='center';
  }
  if(kind==='hadith' && hd){
    c.fillStyle=cFill; rrect(c,PAD,y,W-2*PAD,h2,BOX); c.fill();
    c.font="23px 'AmiriQuran',serif"; c.fillStyle=EMER;
    let ty=y+IN+30; for(const ln of l2){ c.fillText(ln, W/2, ty); ty+=LH1; }
    c.font="500 13px 'PlexAr',sans-serif"; c.fillStyle=cText3; ty+=-14;
    for(const ln of srcLines){ c.fillText(ln, W/2, ty+10); ty+=21; }
    y+=h2+14;
  } else if(kind==='salat'){
    const dark=document.documentElement.dataset.bg==='dark';
    const emer = thc(dark ? '#35B087' : '#0A5441'), gold = thc(dark ? '#D9B15C' : '#B8863B');
    const orn=(cy)=>{ c.save(); c.strokeStyle=gold; c.fillStyle=gold; c.lineWidth=1.2; c.globalAlpha=.85;
      c.beginPath(); c.moveTo(W/2-92,cy); c.lineTo(W/2-14,cy); c.moveTo(W/2+14,cy); c.lineTo(W/2+92,cy); c.stroke();
      c.beginPath(); c.moveTo(W/2,cy-6); c.lineTo(W/2+6,cy); c.lineTo(W/2,cy+6); c.lineTo(W/2-6,cy); c.closePath(); c.fill();
      c.beginPath(); c.arc(W/2-20,cy,1.8,0,Math.PI*2); c.arc(W/2+20,cy,1.8,0,Math.PI*2); c.fill(); c.restore(); };
    let ty=y+14; orn(ty);
    ty+=22+Math.round(SSZ*1.15);
    c.font=SSZ+"px "+SALF; c.fillStyle=emer;
    for(const ln of l2){ c.fillText(ln, W/2, ty); ty+=SLH; }
    ty+=-SLH+Math.round(SSZ*0.75)+10; orn(ty);
    c.font="500 12.5px 'PlexAr',sans-serif"; c.fillStyle=cText3;
    c.fillText(sal.s, W/2, ty+30);
    y+=h2+14;
  }

  if(q){
    c.fillStyle=cFill; rrect(c,PAD,y,W-2*PAD,h3,BOX); c.fill();
    c.font="700 14px 'PlexAr',sans-serif"; c.fillStyle=cAcc;
    c.fillText(qHead, W/2, y+IN+16);
    c.font=QSZ+"px "+qFont; c.fillStyle=QTH ? cssVar('--qc-g5',EMER) : EMER0;
    let ty=y+IN+28+QGAP+32;
    const numInk = document.documentElement.dataset.bg==='dark' ? '#1a1308' : '#fff';
    for(const ln of qLines){ qpDrawLine(c, ln, qLay.sp, W/2, ty, QD, QSZ, document.documentElement.dataset.bg==='dark' ? (QTH?thc('#E3B25A'):'#E3B25A') : (QTH?'#A8606B':'#A8741A'), numInk); ty+=LHQ; }
    y+=h3;
  }

  // التذييل: شريطٌ أخضرُ كترويسة التطبيق (تدرّج، خطٌّ ذهبيّ، زليج) و«صلاتي» مع QR في أسفل اليسار (طلبُ فريد، 3 ديسمبر 2026)
  { const by=y+26, BH=Math.max(112, H-by);
    const gr=c.createLinearGradient(0,by,W*0.55,by+BH);
    gr.addColorStop(0,thc('#0E6B52')); gr.addColorStop(.48,thc('#0A5441')); gr.addColorStop(1,thc('#063D30'));
    c.fillStyle=gr; c.fillRect(0,by,W,BH);
    if(zel){ c.save(); c.beginPath(); c.rect(0,by,W,BH); c.clip(); c.globalAlpha=.9; c.drawImage(zel, W-230, by-46, 230, 230); c.restore(); }
    c.fillStyle=thc('#D9B15C'); c.fillRect(0,by,W,2);
    const QS=74, qx=26, qy=by+(BH-QS)/2+1;
    c.save(); c.fillStyle='#fff'; rrect(c,qx-4,qy-4,QS+8,QS+8,8); c.fill(); c.restore();
    qrDraw(c, qx, qy, QS);
    let tx0=qx+QS+16;
    if(__ssU.im){ logoDraw(c, tx0, by+(BH-58)/2+1, 58, 1.5); tx0+=58+12; }   // الشعارُ بجانب الاسم (طلبُ فريد، 26 ديسمبر 2026)
    c.save(); c.textAlign='left';
    c.font="700 17px 'PlexAr',sans-serif"; c.fillStyle='#F6F0E2';
    c.fillText('صلاتي salatee', tx0, by+BH/2-4);
    const ls=13; playLogoDraw(c, tx0, by+BH/2+12, ls);
    c.font="500 11.5px 'PlexAr',sans-serif"; c.fillStyle='rgba(246,240,226,.8)';
    c.fillText('حمِّل التطبيق من Google Play', tx0+ls+6, by+BH/2+23);
    c.restore();
  }
  return cv;
}

/* تُجهَّز الصورة مسبقًا: عند الضغط تُشارَك فورًا بلا انتظار
   (الانتظار قبل navigator.share يُبطِل «تفاعل المستخدم» فيرفضه المتصفّح) */
let __qpFile=null, __qpFileWork=null;
function qpPrepareImage(){
  __qpFile=null;
  __qpFileWork=(async()=>{
    try{
      const cv=await buildQuickPopImage();
      const blob=await new Promise(r=> cv.toBlob(r,'image/png'));
      if(!blob) return null;
      __qpFile=new File([blob],'salaty-tazkir.png',{type:'image/png'});
      return __qpFile;
    }catch(e){ return null; }
  })();
  return __qpFileWork;
}
function qpShareTextFallback(){
  const url='https://wa.me/?text='+encodeURIComponent(qpShareText());
  try{ const w=window.open(url,'_blank','noopener'); if(!w) location.href=url; }
  catch(e){ location.href=url; }
}
function qpSaveImage(file){
  if(isNative()){ nativeShareBlob(file, 'salaty-tazkir.png'); return true; }
  try{
    const url=URL.createObjectURL(file);
    const a=document.createElement('a'); a.href=url; a.download='salaty-tazkir.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=> URL.revokeObjectURL(url), 5000);
    return true;
  }catch(e){ return false; }
}
function qpShare(){
  const f=__qpFile;
  // الصورة جاهزة ← نُشاركها فورًا داخل نفس نقرة المستخدم
  if(f && navigator.canShare && navigator.share){
    let ok=false;
    try{ ok=navigator.canShare({files:[f]}); }catch(e){ ok=false; }
    if(ok){
      navigator.share({ files:[f] })          // الصورة وحدها — الرابط مكتوب داخلها
        .catch(err=>{
          if(err && err.name==='AbortError') return;      // ألغى المستخدم
          if(qpSaveImage(f)) showToast('حُفظت الصورة — أرفِقها في واتساب', 4200);
          qpShareTextFallback();
        });
      return;
    }
    if(qpSaveImage(f)){ showToast('حُفظت صورة التذكير — أرفِقها في واتساب', 4600); return; }
  }
  // الصورة لم تجهز بعد: ننتظرها قليلاً ثم نحفظها، وإلا نُرسل النصّ
  if(__qpFileWork){
    showToast('…جارٍ تحضير الصورة', 1800);
    __qpFileWork.then(file=>{
      if(file && qpSaveImage(file)){ showToast('حُفظت صورة التذكير — أرفِقها في واتساب', 4600); return; }
      qpShareTextFallback();
    });
    return;
  }
  qpShareTextFallback();
}

$$('#qp-riw button').forEach(x=> x.addEventListener('click', ()=>{
  const r=x.dataset.r; if(settings.riwaya===r) return;
  settings.riwaya=r; saveSettings(); applyRiwaya(); syncRiwayaPills(); applyHafsFont(); vibrate(6);
  $$('#qp-riw button').forEach(y=> y.classList.toggle('on', y.dataset.r===r));
  // أعِد جلب ربع الصفحة بالرواية الجديدة
  __pgIdx=null; __qpQuran=null; __qpFile=null;
  const box=$('#qp-quran');
  if(box) box.innerHTML='<div class="qp-load">…جارٍ إحضار ربع صفحة</div>';
  ensureWirdForPop().then(()=>{
    const q=quarterPage(); if(!q || !box){ if(box) box.innerHTML='<div class="qp-load">تعذّر إحضار الآيات</div>'; return; }
    __qpQuran=q; qpPrepareImage();
    box.innerHTML=
      '<div class="qp-qhead">سورة '+escapeHtml(q.name)+' · '+
        (q.ayat.length>1 ? ('الآيات '+AR(q.ayat[0].no)+'–'+AR(q.ayat[q.ayat.length-1].no)) : ('الآية '+AR(q.ayat[0].no)))+
        ' · صفحة '+AR(q.pg)+'</div>'+
      '<div class="wird-text qp-qtext">'+q.ayat.map(a=>
        '<span class="aya-t">'+a.t+'</span>\u00A0<span class="wird-num circ">'+AR(a.no)+'</span> ').join('')+'</div>';
  });
}));
$('#qp-open')   && $('#qp-open').addEventListener('click', ()=>{ vibrate(6); openQuickPop(); });
$('#qp-enter')  && $('#qp-enter').addEventListener('click', ()=>{ vibrate(6); closeQuickPop(); });
$('#qp-share')  && $('#qp-share').addEventListener('click', ()=>{ vibrate(8); qpShare(); });
$('#quick-pop') && $('#quick-pop').addEventListener('click', e=>{ if(e.target.id==='quick-pop') closeQuickPop(); });

/* ================= التحدّي اليومي ================= */
const APP_LINK = PLAY_URL;
const WA_SVG   = '<svg viewBox="0 0 24 24"><path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.1-.7.2s-.7 1-.9 1.2c-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5 0-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.2 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4z"/><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>';
const CHK_IC   = '<svg class="gh-ic" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg>';
const BOOK_IC  = '<svg class="gh-ic" viewBox="0 0 24 24"><path d="M2 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4h-6a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/></svg>';
const FLAME_IC = '<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 21c3.3 0 6-2.5 6-5.7 0-4.3-4.5-6.3-4-11.3-2.6 1.3-4.6 4-4.6 6.4 0 .9.3 1.7.8 2.4-1 0-2-.8-2.6-1.9-.9 1.3-1.6 2.9-1.6 4.4C6 18.5 8.7 21 12 21z"/></svg>';
/* ================= STREAK & weekly ================= */
function streakData(){ return store.get('az_streak', { last:null, count:0, days:{} }); }
function dayDiff(a,b){ return Math.round((new Date(b)-new Date(a))/86400000); }
function markDoneToday(cat){
  /* صفحةُ «يومي» (13 ديسمبر 2026): أيُّ ذكرٍ أُتِمّ اليوم، على الجهاز وحدَه (az_daily، آخرُ 400 يوم) */
  if(cat==='morning'||cat==='evening'){ try{ const D=store.get('az_daily',{}), tk=todayKey(); D[tk]=Object.assign({},D[tk]||{}); D[tk][cat==='morning'?'m':'e']=1;
    const ks=Object.keys(D).sort(); while(ks.length>400) delete D[ks.shift()]; store.set('az_daily',D); }catch(e){} }
  const s=streakData(); const t=todayKey();
  if(s.last===t){ s.days[t]=1; store.set('az_streak',s); return; }
  if(s.last && dayDiff(s.last,t)===1) s.count++; else s.count=1;
  s.last=t; s.days[t]=1;
  // prune to last 14 days
  const keep={}; for(let k in s.days){ if(dayDiff(k,t)<14) keep[k]=1; } s.days=keep;
  store.set('az_streak',s);
}
function markWirdDoneToday(){ markDoneToday(); }

/* ================= PRAYER TIMES (offline via adhan) ================= */
const PRAYERS=[['fajr','الفجر'],['sunrise','الشروق'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
let prayerToday=null;
function geoStore(){ return store.get('az_geo', null); }
/* المسافة بالكيلومترات بين نقطتين */
function geoKm(a,b){
  const R=6371, d=x=>x*Math.PI/180;
  const dLat=d(b.lat-a.lat), dLng=d(b.lng-a.lng);
  const h=Math.sin(dLat/2)**2 + Math.cos(d(a.lat))*Math.cos(d(b.lat))*Math.sin(dLng/2)**2;
  return 2*R*Math.asin(Math.min(1,Math.sqrt(h)));
}
/* يُحدَّث الموقع تلقائيًّا عند تقادمه — حتى تصحّ المواقيت إذا سافر المستخدم */
let __geoBusy=false;
function refreshGeo(force, cb){
  if(__geoBusy || !navigator.geolocation) { cb && cb(false); return; }
  const g=geoStore();
  if(!g && !force){ cb && cb(false); return; }
  if(!force && g && g.manual){ cb && cb(false); return; }   // مدينةٌ اختارها المستخدمُ بنفسه: لا تُستبدَل تلقائيًّا
  if(!force && g && g.t && (Date.now()-g.t) < 3*3600*1000){ cb && cb(false); return; }  // أحدث من 3 ساعات
  __geoBusy=true;
  navigator.geolocation.getCurrentPosition(pos=>{
    __geoBusy=false;
    const nw={lat:pos.coords.latitude, lng:pos.coords.longitude, t:Date.now()};
    const moved = !g || geoKm(g,nw) > 4;      // انتقال يزيد على 4 كم
    store.set('az_geo', nw);
    if(moved || force){ renderPrayers(); try{ scheduleNativeNotifs(); }catch(e){} try{ pushSyncSoon(); }catch(e){} }
    cb && cb(moved);
  }, ()=>{ __geoBusy=false; cb && cb(false); },
     {enableHighAccuracy:false, timeout:12000, maximumAge:0});
}
function fmtTime(d){
  d=lclShift(d);
  // 'u-nu-latn' يفرض الأرقام اللاتينية مهما كانت إعدادات الجهاز
  try{ return d.toLocaleTimeString('ar-MA-u-nu-latn',{hour:'2-digit',minute:'2-digit',hour12:true}); }
  catch(e){ const h=d.getHours(), m=d.getMinutes(); return String(h%12||12).padStart(2,'0')+':'+String(m).padStart(2,'0')+' '+(h<12?'ص':'م'); }   // احتياطٌ بأرقامٍ لاتينيّة دائمًا
}

/* داخل المغرب؟ بحدوده الحقيقيّة (ma-border.js: حدودُ المغرب والصحراء، وقربَ مدن جدول الأوقاف، والساحلُ وسبتة ومليلية)،
   لا بالمستطيل القديم الذي كان يُدخل غربَ الجزائر وتندوف ونواذيبو وجزرَ الكناري. إن غاب الملفُّ رجع إلى المستطيل.
   (نفس المنطق في netlify/functions/_lib/ma-border.mts) */
function inMoroccoGeo(lat,lng){
  if(typeof window.MA_IN==='function') return window.MA_IN(lat,lng);
  return lat>=20.7 && lat<=35.95 && lng>=-17.3 && lng<=-0.9;
}
/* فروق المواقيت الرسميّة لأقرب مدينةٍ مغربيّة (≤ 40 كم)، وإلّا الوسيطُ العامّ لكلّ المدن */
function maHabousAdj(lat,lng){
  const H=window.MA_HABOUS; if(!H) return { dhuhr:5, maghrib:5 };
  let best=H.fallback, bd=40*40; const k=Math.cos(lat*Math.PI/180);
  for(const c of H.cities){
    const dy=(c[0]-lat)*111.2, dx=(c[1]-lng)*111.2*k, d=dy*dy+dx*dx;
    if(d<bd){ bd=d; best=c.slice(2); }
  }
  return { fajr:best[0], sunrise:best[1], dhuhr:best[2], asr:best[3], maghrib:best[4], isha:best[5] };
}
/* سطرٌ صادقٌ تحت المواقيت خارج المغرب: بأيّ طريقةٍ حُسبت، وأنها قد تختلف بدقائق عن المسجد المحلّيّ. داخل المغرب: لا شيء. */
function ptMethodNote(lat,lng){
  if(inMoroccoGeo(lat,lng)) return '';
  if(!window.PT_NOTE) return '';
  return window.PT_NOTE(window.PT_KEY(lat,lng,settings.ptMethod), settings.ptAsr);
}
/* تحميلُ pt-regions.js عند الحاجة (خارج المغرب أو في الإعدادات)، ثم إعادةُ الحساب والجدولة مرّةً واحدة */
function ptEnsure(){
  if(window.PT_PARAMS || window.__ptReq) return; window.__ptReq=1;
  setTimeout(()=>{ loadScript('pt-regions.js').then(()=>{
    try{ fillPtSelect(); }catch(e){}
    try{ renderPrayers(); }catch(e){}
    try{ scheduleNativeNotifs(); }catch(e){}
  }, ()=>{ window.__ptReq=0; }); }, 0);
}
setTimeout(()=>{ try{ ptEnsure(); }catch(e){} }, 9000);   // لقائمة الإعدادات: بعد الإقلاع بهدوء
function computePrayers(lat,lng,date){
  try{
    const A=window.adhan; if(!A) return null;
    const coords=new A.Coordinates(lat,lng);
    const inMorocco = inMoroccoGeo(lat,lng);
    let params;
    if(inMorocco){
      /* المغرب (وزارة الأوقاف): الفجر 19° والعشاء 17° والعصر شافعي، ثمّ فروقٌ بالدقائق عن حسابنا مأخوذةٌ من جدول
         الأوقاف لأقرب مدينةٍ (ma-habous.js، مواقيت 167 مدينة). لا يدخله اختيارُ المستخدم ولا مناطقُ pt-regions أبدًا.
         (نفس المنطق في netlify/functions/_lib/push-core.mts) */
      params=new A.CalculationParameters('Other',19,17);
      params.madhab=A.Madhab.Shafi;
      params.adjustments=maHabousAdj(lat,lng);
    } else if(!window.PT_PARAMS){
      ptEnsure();   // خارج المغرب: تُحمَّل طرقُ البلدان ثم يُعاد الحساب
      params=new A.CalculationParameters('Other',19,17);
      params.madhab=A.Madhab.Shafi;
    } else if(window.PT_PARAMS){
      /* خارج المغرب: طريقةُ البلد تلقائيًّا (pt-regions.js)، أو ما اختاره المستخدمُ في الإعدادات */
      params=window.PT_PARAMS(A, window.PT_KEY(lat,lng,settings.ptMethod), coords, settings.ptAsr);
    } else {
      params=new A.CalculationParameters('Other',19,17);
      params.madhab=A.Madhab.Shafi;
    }
    return new A.PrayerTimes(coords, date||new Date(), params);
  }catch(e){ return null; }
}
/* الصلاة القادمة (طلبُ فريد، 24 نوفمبر 2026): الشروقُ ليس صلاةً، فبين الفجر والشروق القادمةُ الظهر؛ وبعد العشاء فجرُ الغد. */
const NEXT_NAMES={fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
function nextPrayerInfo(now){
  try{
    const g=geoStore(); if(!g) return null;
    now=now||new Date();
    const pt=computePrayers(g.lat,g.lng,now); if(!pt) return null;
    for(const k of ['fajr','dhuhr','asr','maghrib','isha']){ const t=pt[k]; if(t && t>now) return {key:k, name:NEXT_NAMES[k], at:t}; }
    const tm=new Date(now); tm.setDate(tm.getDate()+1);
    const p2=computePrayers(g.lat,g.lng,tm);
    return (p2 && p2.fajr) ? {key:'fajr', name:NEXT_NAMES.fajr, at:p2.fajr} : null;
  }catch(e){ return null; }
}
/* «بعد 1 س و20 د» — بالساعة والدقيقة، وبلغة الواجهة */
function fmtLeft(ms){
  const m=Math.max(1,Math.ceil(ms/60000)), h=Math.floor(m/60), mm=m%60, L=uiLang();
  if(L==='fr'||L==='en') return (L==='fr'?'dans ':'in ')+(h?h+' h'+(mm?' '+mm+' min':''):mm+' min');
  return 'بعد '+(h? h+' س'+(mm?' و'+mm+' د':'') : mm+' د');
}
/* ===== جدولة الأذان على مستوى النظام (تطبيق Capacitor الأصلي) =====
   تعمل حتى والتطبيق مغلق تمامًا وبلا إنترنت، عبر إشعارات مجدوَلة محليًّا */
function isNative(){ return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); }
/* في التطبيق الأصليّ: <a download> لا يعمل داخل الـWebView، ولا Notification API. فنكتب الملفَّ
   في مخزن التطبيق المؤقّت ونفتح له ورقةَ المشاركة (حفظ في الملفات/درايف، أو إرسال). */
async function nativeShareBlob(blob, name){
  try{
    const P=Capacitor.Plugins||{}; const FS=P.Filesystem, SH=P.Share; if(!FS||!SH) return false;
    const b64=await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(String(r.result).split(',')[1]); r.onerror=rej; r.readAsDataURL(blob); });
    const w=await FS.writeFile({ path:name, data:b64, directory:'CACHE' });
    await SH.share({ title:name, files:[w.uri], dialogTitle:'حفظ أو مشاركة' });
    return true;
  }catch(e){ return false; }
}
/* إذنُ الإشعارات: في الأصليّ عبر LocalNotifications، وفي المتصفّح عبر Notification */
async function askNotifPerm(){
  if(isNative()){
    try{ const r=await Capacitor.Plugins.LocalNotifications.requestPermissions(); return r && r.display==='granted' ? 'granted' : 'denied'; }
    catch(e){ return 'denied'; }
  }
  if(!('Notification' in window)) return 'denied';
  try{ return await Notification.requestPermission(); }catch(e){ return 'denied'; }
}
/* إشعارٌ فوريّ للتجربة في التطبيق الأصليّ */
async function nativeTestNotif(title, lines){
  try{
    await Capacitor.Plugins.LocalNotifications.schedule({ notifications:[{ id:900001, title, body:lines.join('\n'), channelId:'reminders',
      schedule:{ at:new Date(Date.now()+700) }, smallIcon:'ic_stat_icon', largeIcon:'ic_notif_large' }] });
    return true;
  }catch(e){ return false; }
}
/* الضغطُ على إشعارٍ أصليّ يفتح الصفحةَ المقصودة (أذكار الصباح، الكهف…) لا الشاشةَ الرئيسيّة فقط */
(function nativeNotifTap(){
  try{
    if(!isNative()) return;
    const LN = Capacitor.Plugins && Capacitor.Plugins.LocalNotifications;
    if(!LN || !LN.addListener) return;
    LN.addListener('localNotificationActionPerformed', ev=>{
      try{
        const o = ev && ev.notification && ev.notification.extra && ev.notification.extra.open;
        if(o) setTimeout(()=> applyNotifNavigation(o), 700);
      }catch(e){}
    });
  }catch(e){}
})();
async function scheduleNativeNotifs(){
  if(!isNative()) return;
  const LN = Capacitor.Plugins && Capacitor.Plugins.LocalNotifications;
  if(!LN) return;
  try{
    await LN.requestPermissions();
    // قناة التذكيرات
    await LN.createChannel({ id:'reminders', name:'التذكيرات', description:'تذكير الأذكار والصلاة على النبي', importance:4, visibility:1 });
    /* قناةُ الأذان مستقلّةٌ بصوتها وأهمّيّتها: صوتُ المؤذّن لا نغمةُ الإشعار،
       وأهمّيّةٌ قصوى ليُسمَع والهاتفُ صامتُ الإشعارات. ولأنّ أندرويد يُثبّت
       صوتَ القناة عند إنشائها ولا يُبدّله بعدُ، فلو غُيِّر المؤذّنُ يومًا
       لزم اسمُ قناةٍ جديد. */
    await LN.createChannel({ id:'adhan_wadee', name:'الأذان', description:'أذان الصلوات الخمس بصوت المؤذّن',
      importance:5, visibility:1, sound:'adhan_wadee', vibration:true });
    // إلغاء المجدوَل سابقًا لتفادي التكرار
    const pending = await LN.getPending();
    if(pending && pending.notifications && pending.notifications.length){
      await LN.cancel({ notifications: pending.notifications.map(n=>({ id:n.id })) });
    }
    try{ await planReadReminder(); }catch(e){}   // إلغاءُ الكلّ أعلاه يشمل تذكيرَ القراءة فنُعيده
    const g = geoStore(); if(!g) return;
    const prayers=[['fajr','الفجر'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
    const notifs=[]; let id=1000; const nowMs=Date.now();
    /* إن وُجد ملحقُ الأذان الأصليّ (خدمةٌ أماميّةٌ ترفع الأذانَ كاملًا) فهو
       أولى من نغمةِ القناة: النغمةُ يَقصُرها أندرويد إلى نحوِ ثلاثين ثانية.
       ولا نَجمع بينهما البتّةَ وإلّا ارتفع أذانان معًا. */
    const ADHAN_SVC = adhanPlugin();
    const adhanTimes = [];
    const preList = [];   // تذكيراتُ «قبل الصلاة بعشر دقائق» للمنبّه الدقيق الأصليّ (تصل في وقتها لا وقتَ الأذان)
    /* أفُقان مختلفان عن قصد:
       - الإشعاراتُ ثمانيةُ أيّام: كلُّ واحدٍ منها منبّهٌ في النظام، وأندرويد
         يَخنق كثرتَها، وثمانيةٌ تَضمن تغطيةَ جمعةٍ قادمةٍ كاملةً دائمًا.
       - والأذانُ ستّون يومًا: هذه أرقامٌ في مخزنِ التطبيق لا منبّهاتٌ في
         النظام، والمُسلَّحُ منها واحدٌ فقط في كلّ حين. ولو بَقيَت ثمانيةً
         لصمَت الأذانُ عمّن لم يَفتح التطبيقَ أسبوعًا — وهو أحوجُ الناسِ
         إليه. */
    const DAYS_NOTIF = 8;
    const DAYS = ADHAN_SVC ? 60 : DAYS_NOTIF;
    for(let day=0; day<DAYS; day++){
      const d=new Date(); d.setDate(d.getDate()+day);
      const pt=computePrayers(g.lat,g.lng,d); if(!pt) continue;
      prayers.forEach(([k,nm])=>{
        const t=pt[k]; if(!t) return; const at=new Date(t);
        if(at.getTime() < nowMs+60000) return; // تخطّي ما مضى
        /* الأذانُ عند دخول الوقت نفسِه — وهو المقصودُ الأوّل من التطبيق
           الأصليّ: يُرفع والتطبيقُ مغلقٌ والهاتفُ نائمٌ وبلا إنترنت. */
        /* الجدولُ يُسلَّم دائمًا إلى النظام (ويدجتُ الشاشة الرئيسيّة يقرؤه)؛ وعلَمُ enabled وحدَه يقرّر أيُسلَّح الأذانُ أم لا */
        if(ADHAN_SVC) adhanTimes.push({ at:at.getTime(), name:nm, fajr:k==='fajr', label:fmtTime(at), voice:adhanVoiceFor(k) });
        if(settings.adhan!==false){
          if(!ADHAN_SVC){
            notifs.push({ id:id++, channelId:'adhan_wadee', sound:'adhan_wadee',
              title:'حان وقتُ صلاة '+nm,
              body:(k==='fajr' ? 'الصلاةُ خيرٌ من النوم' : 'حيَّ على الصلاة · حيَّ على الفلاح'),
              schedule:{ at, allowWhileIdle:true }, smallIcon:'ic_stat_icon', largeIcon:'ic_notif_large' });
          }
        }
        // تذكير قبل الأذان بالمدّة المختارة (داخل نافذة التنبيهات فقط، بعبارةٍ لطيفة)
        if(settings.notif && day < DAYS_NOTIF && preMin()){
          const rem=new Date(at.getTime()-preMin()*60000);
          if(rem.getTime() > nowMs+60000 && inNotifWindow(rem, pt)){
            const mg=preMsg(nm,d,prayers.findIndex(x=>x[0]===k));
            /* الأصليّ: بالمنبّه الدقيق نفسِه الذي يرفع الأذان — إشعاراتُ Capacitor كانت تتأخّر في الخمول العميق فيصل التذكيرُ وقتَ الأذان */
            if(ADHAN_SVC) preList.push({ at:rem.getTime(), title:mg.title, body:mg.body });
            else notifs.push({ id:id++, channelId:'reminders', title:mg.title, body:mg.body, largeBody:mg.body,
              schedule:{ at:rem, allowWhileIdle:true }, smallIcon:'ic_stat_icon', largeIcon:'ic_notif_large' });
          }
        }
      });
      if(day >= DAYS_NOTIF) continue;   // ما بعدَ أفُقِ الإشعارات: الأذانُ وحدَه
      /* أذكار الصباح بعد الفجر، والمساء بعد العصر، والنوم، وذكرُ الصباح، والصلاةُ على النبيّ ﷺ كلَّ ساعتين، وسورةُ الكهف يومَ الجمعة:
         من خطّة اليوم المشتركة، وكلُّها داخل 08:00–22:00 */
      dayReminders(d, pt).forEach(it=>{
        if(it.flag==='salat' ? !settings.salat : !settings.notif) return;
        if(it.at.getTime() <= nowMs+60000) return;
        notifs.push({ id:id++, channelId:'reminders', title:it.title, body:it.body, largeBody:it.body,
          schedule:{ at:it.at, allowWhileIdle:true }, smallIcon:'ic_stat_icon', largeIcon:'ic_notif_large', extra: it.data ? { open: it.data } : undefined });
      });
    }
    /* تذكيراتُ الصيام ومراجعة الحفظ (اختياريّة، من «أدوات المسلم ← تذكيراتي») */
    try{
      const R=store.get('az_tl_rem',{});
      if(R && (R.fast||R.rev)){ if(await loadTools()) notifs.push(...SalTools.notifs(nowMs, DAYS_NOTIF, 3000)); }
    }catch(e){}
    if(notifs.length) await LN.schedule({ notifications: notifs });
    if(ADHAN_SVC){
      /* المواقيتُ تُحسَب هنا بـ adhan.min.js — مصدرٌ واحدٌ لا يَختلف عمّا يَراه
         المستخدمُ في شريط المواقيت — وتُسلَّم إلى النظام أرقامًا مطلقة. */
      try{
        __adhanState = await ADHAN_SVC.setSchedule({ times: adhanTimes, pre: preList, enabled: settings.adhan!==false, volStop: settings.adhanVolStop===true, powerStop: settings.adhanPowerStop!==false, voice: adhanPref() });
        paintAdhanNote(); paintVoiceRow();
      }catch(e){}
    }
  }catch(e){}
}
/* الصوتُ الثاني الاختياريّ للأذان: يُسمّى هنا حين يُضاف ملفُّه (انظر native/apply-android.js)؛ فارغٌ = لا خيار */
const ADHAN_ALT_NAME = 'سعيد بلقاضي — المغربي';
/* أذانُ وديع اليمني هو الافتراضيّ؛ «alt» (المغربيّ) لا يُستعمل إلا إن اختاره المستخدمُ صراحةً (وإن غاب الملفّ رجع النظامُ إلى وادي) */
/* أذانُ وديع في الحزمة مرّةً واحدة (res/raw، ترفعه خدمةُ الأذان) لا مرّتين (3.2MB): معاينتُه تطلب ملفَّه من الأصليّ، وإلّا فمن الموقع */
async function muezSrc(src){
  if(!isNative() || src!=='audio/adhan-wadee.mp3') return src;
  try{ const r=await Capacitor.Plugins.Adhan.wadeeFile(); if(r && r.path) return Capacitor.convertFileSrc(r.path); }catch(e){}
  return SHARE_BASE+src;
}
const ADHAN_DL=[
  {id:'makkah',  name:'مكة المكرمة', mb:'2.4'},
  {id:'zahrani', name:'منصور الزهراني', mb:'2.3'},
  {id:'abdulbasit', name:'عبد الباسط عبد الصمد — القاهرة', mb:'2.5'},
  {id:'refaat',  name:'محمد رفعت — القاهرة', mb:'2.5'},
  {id:'suhaib',  name:'صهيب هاني — فلسطين', mb:'2.2'},
  {id:'naina',   name:'أحمد نعينع — القاهرة', mb:'2.6'},
  {id:'alafasi', name:'مشاري العفاسي', mb:'2.9'},
  {id:'almalki', name:'حمدان المالكي', mb:'3.3'},
  {id:'qatami',  name:'ناصر القطامي', mb:'1.7'},
  {id:'arkani',  name:'إبراهيم الأركاني', mb:'2.9'},
  {id:'hamathani', name:'ماجد الهمذاني', mb:'2.8'},
  {id:'deghreri', name:'حمد الدغريري', mb:'2.0'},
  {id:'menshawy', name:'محمد المنشاوي', mb:'3.0'}
];
/* مؤذّنُ كلّ صلاةٍ على حدة (طلبُ فريد، 6 ديسمبر 2026): settings.adhanVoiceBy = {fajr:'dl_makkah', …}؛ فارغٌ = الصوتُ العامّ */
/* المؤذّنون المضمَّنون في التطبيق (بلا تحميل) */
const BUILTIN_VOICES=['saqqaf','amrani','wadee'];
const PRAYER_KEYS=[['fajr','الفجر'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];
/* ما يظهر مختارًا في قائمة «مؤذّنٌ لكلّ صلاة» (بلا تحويل الفجر إلى ملفّه الخاصّ) */
function adhanVoiceBase(k){
  const v=(settings.adhanVoiceBy||{})[k]; if(!v) return '';
  const st=__adhanState||{};
  if(BUILTIN_VOICES.includes(v)) return v;
  if(v==='alt') return (ADHAN_ALT_NAME && st.altAvailable) ? 'alt' : '';
  if(/^dl_[a-z0-9]{3,24}$/.test(v)) return (st.voices||[]).includes(v.slice(3)) ? v : '';
  return '';
}
/* المؤذّنُ المرسَل مع وقتِ الصلاة: هاشم السقاف مضمَّنٌ في التطبيق بأذانَين — العاديّ، وأذانِ الفجر (فيه «الصلاةُ خيرٌ من النوم»)
   فيُرسَل «saqqafajr» للفجر وحدَه سواءٌ اختير صوتًا عامًّا أو للفجر خاصّةً */
function adhanVoiceFor(k){
  const v=adhanVoiceBase(k);
  if(k==='fajr'){
    const g=v || ((settings.adhanVoiceBy||{})[k] ? '' : adhanVoice());
    if(g==='saqqaf') return 'saqqafajr';
  }
  return v;
}
function paintPerPrayer(){
  const box=$('#mz-per'), list=$('#mz-per-list'); if(!box||!list) return;
  const st=__adhanState||{}, have=st.voices||[];
  box.style.display='';
  /* في الموقع: تظهر القائمةُ للتعريف بالميزة، واختيارُها في تطبيق أندرويد (هو وحدَه يرفع الأذان في وقته) */
  if(!adhanPlugin()){
    const ALL=[['','الصوت العامّ'],['saqqaf','هاشم السقاف'],['amrani','محمد العمراني'],['wadee','وديع اليمني']].concat(ADHAN_DL.map(d=>['dl_'+d.id, d.name.split(' — ')[0]]));
    list.innerHTML=PRAYER_KEYS.map(([k,nm])=>'<div class="mz-pr"><span>'+nm+'</span><div class="selectwrap"><select disabled>'+
      ALL.map(([v,t])=>'<option>'+escapeHtml(t)+'</option>').join('')+'</select></div></div>').join('')+
      '<div class="mz-per-empty">اختيارُ مؤذّنٍ لكلّ صلاةٍ في تطبيق «صلاتي» على أندرويد، بعد تحميل المؤذّنين على هاتفك.</div>';
    return;
  }
  const opts=[['','الصوت العامّ'],['saqqaf','هاشم السقاف'],['amrani','محمد العمراني'],['wadee','وديع اليمني']];
  if(ADHAN_ALT_NAME && st.altAvailable) opts.push(['alt',ADHAN_ALT_NAME]);
  ADHAN_DL.forEach(d=>{ if(have.includes(d.id)) opts.push(['dl_'+d.id, d.name.split(' — ')[0]]); });
  const by=settings.adhanVoiceBy||{};
  list.innerHTML=PRAYER_KEYS.map(([k,nm])=>'<div class="mz-pr"><span>'+nm+'</span><div class="selectwrap"><select data-k="'+k+'">'+
    opts.map(([v,t])=>'<option value="'+v+'"'+((adhanVoiceBase(k)||'')===v?' selected':'')+'>'+escapeHtml(t)+'</option>').join('')+'</select></div></div>').join('')+
    (have.length? '' : '<div class="mz-per-empty">حمِّل مؤذّنًا أو أكثر من القائمة أعلاه ليظهر هنا.</div>');
}
/* الافتراضيّ هاشم السقاف (أمرٌ من فريد، 15 ديسمبر 2026: مضمَّنٌ في التطبيق لمن لا يعرف التحميل)؛ ومن اختار وديع اليمني صراحةً يبقى عليه */
function adhanPref(){ const v=settings.adhanVoice; return v==='alt' ? 'alt' : (BUILTIN_VOICES.includes(v) ? v : (/^dl_[a-z0-9]{3,24}$/.test(v||'') ? v : 'saqqaf')); }
function adhanVoice(){
  const v=adhanPref(), st=__adhanState||{};
  if(v==='alt') return (ADHAN_ALT_NAME && st.altAvailable) ? 'alt' : 'saqqaf';
  if(v.startsWith('dl_')) return (st.voices||[]).includes(v.slice(3)) ? v : 'saqqaf';
  return BUILTIN_VOICES.includes(v) ? v : 'saqqaf';
}
/* لكلّ مؤذّنٍ رسمةٌ ولونٌ خاصّان (طلبُ فريد، 22 ديسمبر 2026) بدل حرف اسمه الذي كان يتكرّر: مئذنةٌ عاجيّةٌ بهلالٍ ذهبيّ.
   الشكلُ زخرفةٌ لتمييز الصفوف لا صورةُ مسجدٍ بعينه: [الشكل، اللون الفاتح، الغامق، السماء]. ومن أُضيف بعدُ بلا سطرٍ هنا يأخذ الشكلَ الافتراضيّ. */
const MZ_LOOK={ saqqaf:['twin','#12805F','#063D30','moon'], amrani:['square','#C4633A','#7A2F17','sun'], wadee:['ring','#A9812F','#5E430F','star'], alt:['square','#3E8E7E','#134A41','star'],
  makkah:['cube','#3B4A63','#141C2C','star'], zahrani:['pencil','#2F7DB5','#123F66','moon'], abdulbasit:['tier','#8C6A3A','#46310F','moon'], refaat:['tier','#7E5AA6','#3B2258','star'],
  suhaib:['dome','#2E8C9A','#0E4650','sun'], naina:['tier','#4F8A3D','#21461A','sun'], alafasi:['ring','#3F6FC0','#1A3570','moon'], almalki:['pencil','#B5474F','#651E27','star'],
  qatami:['ring','#1F8F8A','#0B4B4A','sun'], arkani:['dome','#5B66B8','#262C63','moon'], hamathani:['pencil','#7C8A2E','#3D4611','sun'], deghreri:['ring','#A24C86','#561F46','star'], menshawy:['dome','#B07A24','#5F3D09','moon'] };
/* مع «كريميّ وورديّ» تأخذ الرسومُ ألوانَه (الرسمةُ نفسُها) */
const MZ_CREAM=[['#A05560','#5E2A33'],['#66876F','#30483A'],['#B98036','#654010'],['#7A5C6E','#3E2B38'],['#8A5A44','#3D2E24'],['#B57062','#66332A']];
function mzTint(a,id){ if(!(window.TH&&TH.q&&TH.q())) return a; const c=MZ_CREAM[Math.max(0,Object.keys(MZ_LOOK).indexOf(id))%MZ_CREAM.length]; return [a[0],c[0],c[1],a[3]]; }
function mzArt(v){
  const id=String(v||'').replace(/^dl_/,''), [k,c1,c2,sky]=mzTint(MZ_LOOK[id]||['pencil','#12805F','#063D30','moon'],id), I='#FBF3DF', G='#E8C77A', g='mzg-'+(id||'x').replace(/[^a-z0-9]/g,'')+'-'+(mzArt.n=(mzArt.n||0)+1);
  const cres=(x,y)=>'<path d="M'+(x+1.5)+' '+(y-2.1)+'a2.300 2.300 0 1 0 0 4.200 1.800 1.800 0 1 1 0-4.200z" fill="'+G+'"/>';
  const win=(x,y)=>'<path d="M'+(x-1)+' '+(y+3)+'v-1.700a1 1 0 0 1 2 0v1.700z" fill="'+c2+'"/>';
  const T={
    pencil:'<path d="M13 34V17h5v17zM12.200 17h6.600v-1.600h-6.600zM15.500 8l2.100 7.400h-4.200z" fill="'+I+'"/><path d="M20 34v-6a7 7 0 0 1 14 0v6z" fill="'+I+'" opacity=".92"/>'+cres(15.5,6)+win(15.5,20)+win(27,28.5),
    square:'<path d="M14.500 34V15h9v19zM13.700 15h10.600v-1.700H13.700zM17 13.300V9.500h4v3.800z" fill="'+I+'"/><circle cx="19" cy="8.300" r="1.100" fill="'+G+'"/><circle cx="19" cy="6" r=".8" fill="'+G+'"/><path d="M16.500 18h5v5h-5z" fill="none" stroke="'+c2+'" stroke-width=".9"/><path d="M19 18v5M16.500 20.500h5" stroke="'+c2+'" stroke-width=".7"/>'+win(19,26)+'<path d="M25.500 34v-5h8v5z" fill="'+I+'" opacity=".85"/><path d="M25.500 29v-1.300h1.300V29zM28.900 29v-1.300h1.300V29zM32.200 29v-1.300h1.300V29z" fill="'+I+'"/>',
    tier:'<path d="M14 34v-9h9v9zM13 25h11v-1.600H13zM15.200 23.400v-6.200h6.600v6.200zM14.300 17.200h8.400v-1.500h-8.400zM16.600 15.700v-3.200h3.800v3.200z" fill="'+I+'"/><path d="M18.500 7.600c2 1.500 2.300 3.500 1.900 4.900h-3.800c-.4-1.400-.1-3.400 1.900-4.900z" fill="'+G+'"/>'+win(18.5,18.8)+win(18.5,28)+'<path d="M25 34v-4a4 4 0 0 1 8 0v4z" fill="'+I+'" opacity=".85"/>',
    ring:'<path d="M15.500 34l.8-17h5.400l.8 17z" fill="'+I+'"/><path d="M14.300 17h9.400v-1.700h-9.400zM16.700 15.300v-2.800h4.600v2.800z" fill="'+I+'"/><path d="M16 12.500a3 3 0 0 1 6 0z" fill="'+G+'"/><path d="M16.200 21h5.600M16 25h6M15.800 29h6.400" stroke="'+c1+'" stroke-width="1.300"/>'+cres(19,7.7),
    dome:'<path d="M10 34v-7h24v7z" fill="'+I+'"/><path d="M14 27v-3h16v3z" fill="'+I+'" opacity=".9"/><path d="M14.500 24c0-6 4-8.600 7.500-10.500 3.500 1.900 7.500 4.500 7.500 10.500z" fill="'+G+'"/>'+cres(22,11)+win(15,29)+win(22,29)+win(29,29),
    twin:'<path d="M10.500 34V16h3.600v18zM29.900 34V16h3.600v18zM9.700 16h5.200v-1.300H9.700zM29.100 16h5.200v-1.300h-5.200zM12.300 8.500l1.500 6.200h-3zM31.700 8.500l1.500 6.200h-3z" fill="'+I+'"/><path d="M16 34v-6h12v6z" fill="'+I+'" opacity=".9"/><path d="M16.500 28a5.500 5.500 0 0 1 11 0z" fill="'+G+'"/>'+cres(22,20)+win(22,29.5),
    cube:'<path d="M8.500 34V14h3.200v20zM32.300 34V14h3.200v20zM10.100 7.500l1.500 6.500h-3zM33.900 7.500l1.500 6.500h-3z" fill="'+I+'" opacity=".9"/><path d="M14.500 20h15v14h-15z" fill="#0B0D12"/><path d="M14.500 23h15v2.300h-15z" fill="'+G+'"/><path d="M23.800 28.500h3V34h-3z" fill="'+G+'" opacity=".85"/>'
  };
  const SK={ moon:'<path d="M35.500 8.500a4 4 0 1 0 1.200 6 3.300 3.300 0 0 1-1.200-6z" fill="'+G+'" opacity=".95"/>', star:'<path d="M33 8l.9 2.100 2.100.9-2.100.9L33 14l-.9-2.100L30 11l2.100-.9zM27.500 6l.5 1.200 1.200.5-1.200.5-.5 1.200-.5-1.200-1.200-.5 1.200-.5z" fill="'+G+'"/>', sun:'<circle cx="33" cy="11.500" r="3" fill="'+G+'"/><path d="M33 6.300v1.300M33 15.400v1.300M27.800 11.500h1.300M36.900 11.500h1.300" stroke="'+G+'" stroke-width="1" stroke-linecap="round"/>' };
  const flat=k==='dome'||k==='twin'||k==='cube';
  return '<span class="mz-av mz-pic" aria-hidden="true"><svg viewBox="0 0 44 44"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs><circle cx="22" cy="22" r="22" fill="url(#'+g+')"/>'+
    (flat?SK[sky].replace(/^<(\w+)/,'<$1 transform="translate(0 -2.500) scale(.92)" '):SK[sky])+T[k]+'<path d="M2.700 32.500a22 22 0 0 0 38.600 0C35 30.900 9 30.900 2.700 32.500z" fill="'+c2+'"/></svg></span>';
}
function paintVoiceRow(){
  const row=$('#adhan-voice-row'), sel=$('#adhan-voice'), box=$('#adhan-dl'), list=$('#adhan-dl-list'); if(!row||!sel) return;
  const st=__adhanState||{}, ok=!!(ADHAN_ALT_NAME && st.altAvailable), have=st.voices||[];
  const opts=[['saqqaf','هاشم السقاف'],['amrani','محمد العمراني'],['wadee','وديع اليمني']]; if(ok) opts.push(['alt',ADHAN_ALT_NAME]);
  ADHAN_DL.forEach(d=>{ if(have.includes(d.id)) opts.push(['dl_'+d.id,d.name]); });
  sel.innerHTML=''; opts.forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; sel.appendChild(o); });
  sel.value=adhanVoice();
  row.style.display = (opts.length>1) ? '' : 'none';
  if(list){
    const nat=!!adhanPlugin(), cur=adhanVoice();
    const nt=$('#mz-note-tx'); if(nt) nt.textContent = nat
      ? 'استمع إلى المؤذّن، فإن أعجبك فحمِّله مرّةً واحدة على هاتفك: يُرفَع به الأذانُ في وقته ويعمل بعدها بلا إنترنت.'
      : 'استمع إلى المؤذّنين هنا. واختيارُ المؤذّن وتحميلُه في تطبيق «صلاتي» على أندرويد، فيُرفَع به الأذانُ في وقته بلا إنترنت.';
    try{ paintPerPrayer(); }catch(_){}
    list.innerHTML='';
    const rows=[{id:'saqqaf', name:'هاشم السقاف', sub:'الحرم المكي — وللفجر أذانُه الخاصّ', src:'audio/adhan-saqqaf.m4a', base:true},
      {id:'amrani', name:'محمد العمراني', sub:'أذانٌ مغربيّ', src:'audio/adhan-amrani.m4a', base:true},
      {id:'wadee', name:'وديع اليمني', sub:'في التطبيق دائمًا', src:'audio/adhan-wadee.mp3', base:true}]
      .concat(ADHAN_DL.map(d=>{ const [n,c]=d.name.split(' — '); return {id:d.id, name:n, city:c, mb:d.mb, src:(nat?'https://salatee.org/':'')+'adhan/'+d.id+'.m4a'}; }));
    /* أيُّ الصلوات يُرفع بها كلُّ مؤذّن (الصوتُ الخاصّ بالصلاة، وإلّا الصوتُ العامّ) */
    const usedBy=id=>PRAYER_KEYS.filter(([k])=>{ const v=adhanVoiceBase(k)||cur; return v===id || v==='dl_'+id; }).map(([,nm])=>nm);
    rows.forEach(d=>{
      const r=document.createElement('div'); r.className='mz-r';
      const used=usedBy(d.id);
      const got = d.base || have.includes(d.id), on = used.length>0;
      if(on && nat) r.classList.add('on');
      const sub = (nat && used.length) ? (used.length===5 ? 'كلُّ الصلوات' : used.join('، ')) : (d.base ? d.sub : (got ? 'مُحمَّلٌ على هاتفك' : (d.city? d.city+' · ':'')+d.mb+' ميغابايت'));
      let act='';
      if(nat){
        if(used.length===5) act='<span class="mz-cur">صوتُ الأذان</span>';
        else if(got) act='<button class="mz-pick" data-pick="'+d.id+'">اختره</button>';
        else act='<button class="mz-dl" data-id="'+d.id+'">تحميل</button>';
        if(got && !d.base) act+='<button class="mz-del del" data-id="'+d.id+'" aria-label="حذف">'+'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>';
      }
      r.innerHTML=mzArt(d.id)+
        '<span class="mz-nm"><b>'+escapeHtml(d.name)+'</b><small>'+escapeHtml(sub)+'</small></span>'+
        '<button class="mz-play" data-src="'+d.src+'" aria-label="استمع"><svg class="pl" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg><svg class="ps" viewBox="0 0 24 24"><rect x="7" y="6" width="3.5" height="12" rx="1"/><rect x="13.5" y="6" width="3.5" height="12" rx="1"/></svg></button>'+act;
      list.appendChild(r);
    });
  }
}
(function(){
  const sel=$('#adhan-voice'); if(!sel) return;
  sel.addEventListener('change', ()=>{
    const v=sel.value; settings.adhanVoice = (v==='alt'||BUILTIN_VOICES.includes(v)||v.startsWith('dl_')) ? v : 'saqqaf';
    settings.adhanVoiceBy={};   /* اختيارُ صوتٍ عامّ يجعله لكلّ الصلوات؛ ومن شاء خصّص صلاةً بعدها من «مؤذّنٌ لكلّ صلاة» */
    saveSettings(); vibrate(6); try{ paintVoiceRow(); }catch(_){}
    try{ scheduleNativeNotifs(); }catch(e){}      // يُحفَظ الصوتُ في الجدول الأصليّ
    const P=adhanPlugin(); if(P) P.preview({ name:'', voice:adhanVoice() }).then(()=>showToast('يُرفع الأذان الآن — اضغط «إيقاف» في الإشعار لإسكاته', 4200)).catch(()=>{});
  });
  const per=$('#mz-per-list');
  if(per) per.addEventListener('change', e=>{
    const sel=e.target.closest('select[data-k]'); if(!sel) return;
    const by=Object.assign({}, settings.adhanVoiceBy||{}); if(sel.value) by[sel.dataset.k]=sel.value; else delete by[sel.dataset.k];
    settings.adhanVoiceBy=by; saveSettings(); vibrate(6);
    try{ scheduleNativeNotifs(); }catch(_){}
    showToast('حُفظ: '+(PRAYER_KEYS.find(x=>x[0]===sel.dataset.k)||['',''])[1]+' — '+sel.options[sel.selectedIndex].text, 2600);
  });
  const list=$('#adhan-dl-list'); if(!list) return;
  let mzAud=null, mzBtn=null;
  const mzStop=()=>{ if(mzAud){ try{ mzAud.pause(); }catch(_){} } if(mzBtn) mzBtn.classList.remove('playing'); mzBtn=null; };
  window.__mzStop=mzStop;                                  // مغادرةُ الصفحة تُسكت المعاينة
  list.addEventListener('click', async e=>{
    const pl=e.target.closest('.mz-play');
    if(pl){ vibrate(6);
      if(mzBtn===pl){ mzStop(); return; }
      mzStop(); if(!mzAud){ mzAud=new Audio(); mzAud.addEventListener('ended', mzStop); mzAud.addEventListener('error', ()=>{ mzStop(); showToast('تعذّر التشغيل — تأكّد من اتّصالك بالإنترنت',3200); }); }
      mzBtn=pl; pl.classList.add('playing'); const u=await muezSrc(pl.dataset.src); if(mzBtn!==pl) return;
      mzAud.src=u;
      try{ await mzAud.play(); }catch(_){ if(mzBtn===pl) mzStop(); }
      return; }
    const pk=e.target.closest('button[data-pick]');
    if(pk){ vibrate(6); const id=pk.dataset.pick; settings.adhanVoice = BUILTIN_VOICES.includes(id) ? id : 'dl_'+id; settings.adhanVoiceBy={}; saveSettings();
      try{ scheduleNativeNotifs(); }catch(_){} paintVoiceRow(); showToast('صار هذا المؤذّنُ لكلّ الصلوات — ولك أن تخصّص صلاةً من «مؤذّنٌ لكلّ صلاة»',3600); return; }
    const b=e.target.closest('button[data-id]'); if(!b) return;
    mzStop();
    const P=adhanPlugin(); if(!P) return; const id=b.dataset.id; vibrate(6);
    try{
      if(b.classList.contains('del')){
        __adhanState=await P.deleteVoice({id});
        if(settings.adhanVoice==='dl_'+id){ settings.adhanVoice='saqqaf'; saveSettings(); }
        { const by=settings.adhanVoiceBy||{}; Object.keys(by).forEach(k=>{ if(by[k]==='dl_'+id) delete by[k]; }); settings.adhanVoiceBy=by; saveSettings(); }
        try{ scheduleNativeNotifs(); }catch(_){}
        paintVoiceRow(); showToast('حُذف المؤذّن من هاتفك',2500); return;
      }
      b.disabled=true; b.textContent='…جارٍ التحميل';
      __adhanState=await P.downloadVoice({id, url:'https://salatee.org/adhan/'+id+'.m4a'});
      settings.adhanVoice='dl_'+id; settings.adhanVoiceBy={}; saveSettings(); try{ scheduleNativeNotifs(); }catch(_){}
      paintVoiceRow(); showToast('تمّ التحميل — صار هذا المؤذّنُ لكلّ الصلوات',4200);
    }catch(err){ paintVoiceRow(); const why=String((err&&(err.message||err))||'').slice(0,60); showToast('تعذّر التحميل — تأكّد من اتّصالك بالإنترنت'+(why?' ('+why+')':''),5200); }
  });
})();
/* صفحةُ «المؤذّنون» في القائمة الجانبيّة (أمرٌ من فريد، 18 ديسمبر 2026): واجهةٌ يقرؤها tools.js (PAGES.muez)
   القيمُ المحفوظة كما في صفحة الأذان: saqqaf / amrani / wadee / alt / dl_<id> */
window.SalMuez = {
  art: v=>mzArt(v),
  prayers: PRAYER_KEYS,
  native: ()=>!!adhanPlugin(),
  catalog(){
    const nat=!!adhanPlugin(), st=__adhanState||{}, have=st.voices||[];
    const L=[{v:'saqqaf', name:'هاشم السقاف', sub:'الحرم المكي — وللفجر أذانُه الخاصّ', src:'audio/adhan-saqqaf.m4a', base:true, got:true},
      {v:'amrani', name:'محمد العمراني', sub:'أذانٌ مغربيّ', src:'audio/adhan-amrani.m4a', base:true, got:true},
      {v:'wadee', name:'وديع اليمني', sub:'في التطبيق دائمًا', src:'audio/adhan-wadee.mp3', base:true, got:true}];
    if(ADHAN_ALT_NAME && st.altAvailable) L.push({v:'alt', name:ADHAN_ALT_NAME.split(' — ')[0], sub:'في التطبيق', src:'', base:true, got:true});
    ADHAN_DL.forEach(d=>{ const [n,c]=d.name.split(' — '); L.push({v:'dl_'+d.id, id:d.id, name:n, sub:(c?c+' · ':'')+d.mb+' ميغابايت', mb:d.mb, src:(nat?'https://salatee.org/':'')+'adhan/'+d.id+'.m4a', base:false, got:have.includes(d.id)}); });
    return L;
  },
  current(k){ return adhanVoiceBase(k) || adhanVoice(); },
  setFor(k,v){
    const by=Object.assign({}, settings.adhanVoiceBy||{}); by[k]=v; settings.adhanVoiceBy=by; saveSettings();
    try{ scheduleNativeNotifs(); }catch(_){} try{ paintVoiceRow(); }catch(_){}
  },
  setAll(v){ settings.adhanVoice=v; settings.adhanVoiceBy={}; saveSettings(); try{ scheduleNativeNotifs(); }catch(_){} try{ paintVoiceRow(); }catch(_){} },
  async download(id){
    const P=adhanPlugin(); if(!P) throw new Error('web');
    __adhanState=await P.downloadVoice({id, url:'https://salatee.org/adhan/'+id+'.m4a'});
    try{ paintVoiceRow(); }catch(_){}
  },
  async remove(id){
    const P=adhanPlugin(); if(!P) return;
    __adhanState=await P.deleteVoice({id});
    if(settings.adhanVoice==='dl_'+id) settings.adhanVoice='saqqaf';
    const by=settings.adhanVoiceBy||{}; Object.keys(by).forEach(k=>{ if(by[k]==='dl_'+id) delete by[k]; }); settings.adhanVoiceBy=by; saveSettings();
    try{ scheduleNativeNotifs(); }catch(_){} try{ paintVoiceRow(); }catch(_){}
  },
  preview(v){ const P=adhanPlugin(); if(!P) return Promise.resolve(); return P.preview({name:'', voice:v}); },
  toast:(m,ms)=>showToast(m,ms)
};
/* ملحقُ الأذان الأصليّ، أو null في الويب وفي نسخةٍ أصليّةٍ لم تُزرَع فيها الطبقة */
function adhanPlugin(){
  try{ return (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Adhan) || null; }catch(e){ return null; }
}
let __adhanState = null;
/* أندرويد 12 فما فوق يَشترط إذنًا خاصًّا للمنبّهات الدقيقة. فإن لم يُمنَح، عَمِل
   الأذانُ لكن قد يتأخّر دقائق — فنقول ذلك صراحةً ونَفتح له الشاشة، ولا نَعِدُه
   بدقّةٍ لا نَملكها. */
function paintAdhanNote(){
  const el = $('#adhan-exact'); if(!el) return;
  const bad = __adhanState && __adhanState.exact === false && settings.adhan!==false;
  el.style.display = bad ? '' : 'none';
  const b = $('#adhan-batt');
  if(b) b.style.display = (__adhanState && __adhanState.battery === false && settings.adhan!==false) ? '' : 'none';
}
/* حالةُ الأذان الأصليّة تُقرأ عند الإقلاع، لا بعد أوّل جدولة فقط: فمن لم يُفعِّل الموقعَ بعدُ لا تُجدوَل مواقيتُه
   فكان خيارُ صوتِ المؤذّن وملاحظاتُ البطّاريّة والمنبّه لا تظهر له أصلًا */
try{ paintVoiceRow(); }catch(e){}
{ const qb=$('#adh-qibla'); if(qb) qb.addEventListener('click', ()=>{ window.__drNav=false; openTools('qibla'); }); }
(function adhanStatusInit(){
  try{
    const P=adhanPlugin(); if(!P || !P.getStatus) return;
    P.getStatus().then(st=>{ if(!__adhanState && st) __adhanState=st; paintAdhanNote(); paintVoiceRow(); }).catch(()=>{});
  }catch(e){}
})();
$('#adhan-batt-btn') && $('#adhan-batt-btn').addEventListener('click', async ()=>{
  const P = adhanPlugin(); if(!P) return;
  vibrate(6);
  try{ await P.openBatterySettings(); }catch(e){}
});
$('#adhan-exact-btn') && $('#adhan-exact-btn').addEventListener('click', async ()=>{
  const P = adhanPlugin(); if(!P) return;
  vibrate(6);
  try{ await P.openExactAlarmSettings(); }catch(e){}
});
$('#adhan-try') && $('#adhan-try').addEventListener('click', async ()=>{
  const P = adhanPlugin(); if(!P) return;
  vibrate(6);
  try{ const r=await P.preview({ name:'', voice: adhanVoice() }); if(r && r.blocked) showToast('لم يُرفع الأذان لوجود مكالمةٍ أو تسجيلٍ صوتيّ ('+r.why+')', 6000); else showToast('يُرفع الأذان الآن — اضغط «إيقاف» في الإشعار لإسكاته', 4200); }catch(e){}
});
$('#adhan-test2') && $('#adhan-test2').addEventListener('click', async ()=>{
  const P = adhanPlugin(); if(!P) return;
  vibrate(6);
  if(!P.testIn){ showToast('هذه التجربة تحتاج آخرَ إصدارٍ من التطبيق', 4000); return; }
  try{
    const L=(window.SalMuez?SalMuez.catalog():[]).filter(o=>o.got);
    const cur=adhanVoice();
    const v=L.length>1 ? await uiPick('اختر المؤذّن للتجربة', 'سيُرفع الأذانُ بعد دقيقتين بصوت المؤذّن الذي تختاره.', L.map(o=>({v:o.v, label:o.name, sub:o.sub, on:o.v===cur}))) : cur;
    if(!v) return;
    const r=await P.testIn({ minutes:2, voice: v });
    if(r && r.enabled===false){ uiAlert('الأذانُ مُطفأٌ في هذه الصفحة. فعِّله أوّلًا ثم أعِد التجربة.', 'تجربة الأذان'); return; }
    const hm=new Date(r && r.at || Date.now()+120000); const t=String(hm.getHours()).padStart(2,'0')+':'+String(hm.getMinutes()).padStart(2,'0');
    uiAlert('سيُرفع الأذانُ عند '+t+' (بعد دقيقتين) بالطريقة نفسِها التي تُرفع بها الصلوات.\n\nأقفِل الهاتفَ الآن وضعه جانبًا ولا تفتح التطبيق.\n\nإن رُفع الأذانُ والشاشةُ مطفأة فالأذانُ الحقيقيّ يعمل. وإن لم يُرفع فافتح «سجلّ الأذان الأخير» وأرسل صورتَه.'+(r && r.exact===false?'\n\nتنبيه: المنبّهاتُ الدقيقة غيرُ مسموحة، فقد يتأخّر.':''), 'تجربة حقيقيّة');
  }catch(e){ showToast('تعذّرت جدولةُ التجربة', 3500); }
});
$('#adhan-log') && $('#adhan-log').addEventListener('click', async ()=>{
  const P = adhanPlugin(); if(!P || !P.getLog) return;
  let t=''; try{ t=(await P.getLog()).log||''; }catch(e){}
  const d=document.createElement('div');
  d.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
  const bx=document.createElement('div'); bx.style.cssText='background:var(--card);color:var(--ink);border-radius:18px;padding:16px;max-width:520px;width:100%;max-height:80vh;display:flex;flex-direction:column;gap:10px';
  const pre=document.createElement('pre'); pre.style.cssText='margin:0;overflow:auto;font:12px/1.6 monospace;direction:ltr;text-align:left;white-space:pre-wrap;flex:1';
  pre.textContent=t||'لا سجلَّ بعد — يُسجَّل عند أوّل أذانٍ يُرفع.';
  const x=document.createElement('div'); x.className='btn-row b-blue'; x.textContent='إغلاق'; x.onclick=()=>d.remove();
  bx.append(pre,x);
  d.append(bx); d.onclick=e=>{ if(e.target===d) d.remove(); }; document.body.append(d);
});
$('#err-log') && $('#err-log').addEventListener('click', ()=>{
  let a=[]; try{ a=JSON.parse(localStorage.getItem('az_errlog')||'[]'); }catch(e){}
  const pad=n=>String(n).padStart(2,'0');
  const t=a.slice().reverse().map(x=>{ const d=new Date(x.t); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+'  '+x.m; }).join('\n');
  const d=document.createElement('div');
  d.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
  const bx=document.createElement('div'); bx.style.cssText='background:var(--card);color:var(--ink);border-radius:18px;padding:16px;max-width:520px;width:100%;max-height:80vh;display:flex;flex-direction:column;gap:10px';
  const pre=document.createElement('pre'); pre.style.cssText='margin:0;overflow:auto;font:12px/1.6 monospace;direction:ltr;text-align:left;white-space:pre-wrap;flex:1';
  pre.textContent=t||'لا أخطاءَ مسجَّلة.';
  const row=document.createElement('div'); row.style.cssText='display:flex;gap:8px';
  const cp=document.createElement('div'); cp.className='btn-row b-blue'; cp.style.flex='1'; cp.textContent='نسخ';
  cp.onclick=()=>{ try{ navigator.clipboard.writeText('salatee '+(($('#app-ver')||{}).textContent||'')+'\n'+t); showToast('نُسخ'); }catch(e){} };
  const clr=document.createElement('div'); clr.className='btn-row'; clr.style.flex='1'; clr.textContent='مسح';
  clr.onclick=()=>{ try{ localStorage.removeItem('az_errlog'); }catch(e){} d.remove(); };
  const x=document.createElement('div'); x.className='btn-row'; x.style.flex='1'; x.textContent='إغلاق'; x.onclick=()=>d.remove();
  if(t) row.append(cp,clr); row.append(x); bx.append(pre,row); d.append(bx); d.onclick=e=>{ if(e.target===d) d.remove(); }; document.body.append(d);
});
/* ===== بوصلةُ القبلة الكبيرة في صفحة الأذان (طلبُ فريد، 22 ديسمبر 2026) — المحرّكُ في qibla.js =====
   تعمل وحدَها ما دامت ظاهرةً على الشاشة، وتتوقّف إن غابت (توفيرًا للبطاريّة)؛ وفي الآيفون بلمسةٍ لأنّ نظامَه يطلب الإذن. */
let __qbCard=null;
function qiblaBrg(lat,lng){ return window.QB ? QB.bearing(lat,lng) : 0; }
function paintQiblaCard(g){
  const box=$('#adh-qb'), old=$('#adh-qibla'); if(!box) return;
  const okk=!!(g && window.QB); box.style.display=okk?'':'none'; if(old) old.style.display=okk?'none':'';
  if(!okk){ if(__qbCard){ __qbCard.off(); __qbCard=null; } return; }
  const key=g.lat.toFixed(2)+','+g.lng.toFixed(2)+','+uiLang();
  if(__qbCard && __qbCard.key===key) return;
  if(__qbCard) __qbCard.off();
  const deg=Math.round(QB.bearing(g.lat,g.lng));
  box.innerHTML='<div class="aq-h"><b>اتجاه القبلة</b><span class="aq-d" data-noi18n>'+deg+'°</span></div><div class="aq-live" role="button" tabindex="0"></div>'+
    '<button type="button" class="aq-full"><svg class="gh-ic" viewBox="0 0 24 24"><path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6"/></svg><span>افتح البوصلة كاملةً</span></button>';
  const lv=box.querySelector('.aq-live'), L=QB.live(lv,g,{hint:false, mute:()=>!!document.querySelector('.tl-ov.show')});
  const full=()=>{ window.__drNav=false; openTools('qibla'); };
  lv.addEventListener('click', async()=>{ vibrate(6); if(await L.tap()) full(); });
  box.querySelector('.aq-full').addEventListener('click', full);
  let io=null;
  if('IntersectionObserver' in window){ io=new IntersectionObserver(es=>{ es[es.length-1].isIntersecting?L.run():L.halt(); },{threshold:.35}); io.observe(lv); } else L.run();
  __qbCard={ key, off(){ if(io) io.disconnect(); L.halt(); } };
}
function renderPrayers(){
  const g=geoStore(); const bar=$('#prayer-bar'); const btn=$('#loc-btn');
  const cbtn=$('#city-btn'); if(cbtn) cbtn.style.display = g ? 'none' : 'block';
  try{ paintQiblaCard(g); }catch(e){}
  if(!g){ bar.style.display='none'; btn.style.display='block'; return; }
  const pt=computePrayers(g.lat,g.lng); if(!pt){ bar.style.display='none'; return; }
  btn.style.display='none'; bar.style.display='flex'; prayerToday=pt;
  try{ const n=$('#pt-note'); if(n){ const t=ptMethodNote(g.lat,g.lng); n.textContent=t; n.style.display=t?'':'none'; } }catch(e){}
  const A=window.adhan;
  let nextName='—', nextTime='', nextKey=null, nextLeft='';
  const npi=nextPrayerInfo(); window.__np=npi; window.__npDay=new Date().toDateString();
  if(npi){ nextName=npi.name; nextKey=npi.key; nextTime=fmtTime(npi.at); nextLeft=fmtLeft(npi.at-new Date()); }
  const cur = (()=>{ try{ return pt.currentPrayer(); }catch(e){ return null; } })();
  /* بعد العشاء: القادمةُ فجرُ الغد، فيُعرض وقتُه هو في الصفّ المُبرَز (لا وقتُ فجرِ اليوم الذي مضى) */
  const tmrw=!!(npi && npi.at.toDateString()!==new Date().toDateString());
  let times='';
  PRAYERS.forEach(([k,nm])=>{ const isCur=cur===k; const isNext=(k===nextKey); const tv=(isNext&&tmrw)?npi.at:pt[k]; if(!tv) return; if(isNext&&tmrw) nm+='</span><span class="tmw">غدًا'; times+='<div class="t'+(isCur?' cur':'')+(isNext?' next-p':'')+'" data-k="'+k+'"><span class="nm">'+nm+'</span><span class="vl">'+fmtTime(tv)+'</span></div>'; });
  bar.innerHTML='<div class="next"><b>'+nextName+'</b><span><span class="next-lbl">الصلاة القادمة</span> '+(tmrw?'<span class="next-lbl next-tm">غدًا</span> ':'')+'<span class="next-time">'+nextTime+'</span></span>'+
    (nextLeft?'<span class="next-left" data-noi18n>'+nextLeft+'</span>':'')+
    '<span class="next-clock" data-noi18n></span>'+
    '<div class="np-row"><button class="geo-refresh" id="geo-refresh" title="تحديث موقعي" aria-label="تحديث موقعي">'+
    '<svg class="gh-ic" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg></button>'+
    '<button type="button" class="np-qb" id="np-qb"><svg class="gh-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z"/></svg><span>القبلة</span><b data-noi18n>'+AR(Math.round(qiblaBrg(g.lat,g.lng)))+'°</b></button></div></div><div class="times">'+times+'</div>';
  { const q=$('#np-qb'); if(q) q.addEventListener('click',()=>{ vibrate(6); window.__drNav=false; openTools('qibla'); }); }
  const gr=$('#geo-refresh');
  if(gr) gr.addEventListener('click', e=>{
    e.stopPropagation(); vibrate(8);
    gr.classList.add('spin'); showToast('…جارٍ تحديث موقعك', 2500);
    refreshGeo(true, moved=>{
      const el=$('#geo-refresh'); if(el) el.classList.remove('spin');
      showToast(moved ? 'حُدِّثت المواقيت حسب موقعك الجديد ✓' : 'موقعك لم يتغيّر — المواقيت محدَّثة', 3200);
    });
  });
  // auto morning/evening by Asr
  autoTimeByPrayer(pt);
}
/* العدّادُ يتحدّث وحدَه: كلَّ 30 ثانية وعند العودة إلى التطبيق؛ وإن مضى وقتُ الصلاة أو تغيّر اليوم أُعيد رسمُ الشريط كلّه */
function tickPrayerBar(){
  try{
    if(!geoStore()) return;
    const np=window.__np, now=new Date();
    if(!np || now>=np.at || window.__npDay!==now.toDateString()){ renderPrayers(); return; }
    const el=document.querySelector('#prayer-bar .next-left'); if(el) el.textContent=fmtLeft(np.at-now);
  }catch(e){}
}
setInterval(tickPrayerBar, 30000);
/* صفحةُ الأذان: عدٌّ تنازليٌّ بالثواني للصلاة القادمة (ما دامت الصفحةُ ظاهرة) */
function adhClock(){
  try{
    const sc=$('#s-adhan'); if(!sc || !sc.classList.contains('active') || document.hidden) return;
    const np=window.__np, el=document.querySelector('#prayer-bar .next-clock'); if(!np||!el) return;
    let s=Math.max(0, Math.floor((np.at-new Date())/1000)); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60;
    el.textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0');
    if(s===0) setTimeout(renderPrayers, 1500);
  }catch(e){}
}
setInterval(adhClock, 1000);
/* «دخل وقتُ الصلاة»: عدٌّ تنازليٌّ لنصف الساعة الأولى بعد الأذان، ثم يختفي (طلبُ فريد، 7 ديسمبر 2026).
   «إنّ الصلاة كانت على المؤمنين كتابًا موقوتًا» — النساء 103، مقتطعةٌ حرفيًّا من نصّ المصحف في التطبيق. */
const ADH_SINCE_MIN=45;
const AYA_MAWQUT={"hafs": "إِنَّ ٱلصَّلَوٰةَ كَانَتۡ عَلَى ٱلۡمُؤۡمِنِينَ كِتَٰبࣰا مَّوۡقُوتࣰا", "warsh": "إِنَّ اَ۬لصَّلَوٰةَ كَانَتْ عَلَى اَ۬لْمُومِنِينَ كِتَٰباٗ مَّوْقُوتاٗ"};
const SINCE_NAMES={fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'};
function adhSince(){
  const box=$('#adh-since'); if(!box) return;
  let hit=null;
  try{
    const g=geoStore(); const now=new Date();
    if(g){
      const pt=prayerToday || computePrayers(g.lat,g.lng,now);
      for(const k of ['fajr','dhuhr','asr','maghrib','isha']){ const t=pt&&pt[k]; if(t && now>=t && now-t < ADH_SINCE_MIN*60000) hit={k, t}; }
    }
  }catch(e){ hit=null; }
  if(!hit){ if(box.style.display!=='none'){ box.style.display='none'; box.innerHTML=''; delete box.dataset.k; } return; }
  const now=new Date(), el=now-hit.t, left=Math.max(0, ADH_SINCE_MIN*60000-el);
  if(box.dataset.k!==hit.k+'|'+hit.t.getTime()){
    box.dataset.k=hit.k+'|'+hit.t.getTime();
    const ar=qAz(AYA_MAWQUT), L=uiLang();
    const FR_N={fajr:'Fajr',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'}, EN_N=FR_N;
    box.innerHTML='<div class="as-top"><div class="as-ring"><svg viewBox="0 0 86 86"><circle class="bg" cx="43" cy="43" r="37"/><circle class="fg" cx="43" cy="43" r="37"/></svg><span class="as-clock" data-noi18n></span></div>'+
      '<div class="as-t"><b data-noi18n>'+(L==='fr'?'C’est l’heure de '+FR_N[hit.k]:L==='en'?'It is time for '+EN_N[hit.k]:'دخل وقتُ صلاة '+SINCE_NAMES[hit.k])+'</b><small class="as-ago" data-noi18n></small><span class="as-pill" data-noi18n>'+(L==='fr'?'La prière à son heure':L==='en'?'Prayer on time':'الصلاةُ في أوّل وقتها')+'</span></div></div>'+
      '<div class="as-aya" data-noi18n>﴿'+escapeHtml(ar)+'﴾<small>النساء 103</small></div>';
    box.style.display='';
  }
  const C=2*Math.PI*37, fg=box.querySelector('.fg');
  if(fg){ fg.style.strokeDasharray=C; fg.style.strokeDashoffset=C*(1-left/(ADH_SINCE_MIN*60000)); }
  const s=Math.ceil(left/1000), mm=Math.floor(s/60), ss=s%60;
  const ck=box.querySelector('.as-clock'); if(ck) ck.textContent=String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');
  const m=Math.floor(el/60000), L=uiLang(), ag=box.querySelector('.as-ago');   // اللغةُ تُقرأ هنا وفي الرسم
  if(ag) ag.textContent = L==='fr' ? (m<1?'L’adhan vient d’être appelé':'Adhan il y a '+m+' min') : L==='en' ? (m<1?'The adhan was just called':'Adhan '+m+' min ago') : (m<1?'رُفع الأذانُ الآن':'مضت '+(m===1?'دقيقةٌ واحدة':m===2?'دقيقتان':(m+' '+(m<=10?'دقائق':'دقيقة')))+' على الأذان');
}
setInterval(()=>{ try{ if($('#s-adhan').classList.contains('active') && !document.hidden) adhSince(); }catch(e){} }, 1000);
function adhPaintDate(){
  const el=$('#adh-date'); if(!el) return;
  const d=new Date(), L=uiLang(), loc=(L==='fr'?'fr-FR':L==='en'?'en-GB':'ar-MA')+'-u-nu-latn';
  let g='', h='';
  try{ g=new Intl.DateTimeFormat(loc,{weekday:'long',day:'numeric',month:'long'}).format(d); }catch(e){}
  try{ h=new Intl.DateTimeFormat((L==='fr'?'fr':L==='en'?'en':'ar')+'-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric'}).format(d); }catch(e){}
  el.innerHTML='<span class="ad-g">'+escapeHtml(g)+'</span>'+(h?'<span class="ad-sep"> · </span><span class="ad-h">'+escapeHtml(h)+'</span>':'')+adhNextOccasion(L);
}
/* المناسبةُ القادمة تحت التاريخ (طلبُ فريد، 7 ديسمبر 2026): بتقويم أمّ القرى مع «تعديل اليوم الهجريّ» (az_hj_adj) */
function adhNextOccasion(L){
  let adj=0; try{ const v=store.get('az_hj_adj',0); adj=(v===-1||v===1)?v:0; }catch(e){}
  let fmt; try{ fmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric'}); }catch(e){ return ''; }
  const hmd=dt=>{ const p={}; fmt.formatToParts(new Date(dt.getTime()+adj*864e5)).forEach(x=>{ if(x.type==='day'||x.type==='month') p[x.type]=parseInt(x.value,10); }); return p; };
  const EV=[[9,1,'رمضان','Ramadan','Ramadan'],[10,1,'عيد الفطر','l’Aïd al-Fitr','Eid al-Fitr'],[12,9,'يوم عرفة','le jour de ‘Arafa','the Day of Arafah'],
            [12,10,'عيد الأضحى','l’Aïd al-Adha','Eid al-Adha'],[1,1,'رأس السنة الهجريّة','le Nouvel An de l’Hégire','the Islamic New Year'],[1,10,'عاشوراء','‘Achoura','Ashura']];
  const nm=e=>L==='fr'?e[3]:L==='en'?e[4]:e[2];
  const base=new Date(); base.setHours(12,0,0,0);
  const t=hmd(base); let pre='';
  if(t.month===9){ pre=L==='fr'?('Jour '+t.day+' de Ramadan'):L==='en'?('Day '+t.day+' of Ramadan'):('اليوم '+t.day+' من رمضان'); }
  for(let i=0;i<400;i++){
    const d=new Date(base.getTime()+i*864e5), h=hmd(d), e=EV.find(x=>x[0]===h.month&&x[1]===h.day);
    if(!e) continue;
    if(i===0 && e[0]===9) continue;
    let txt;
    if(i===0) txt=L==='fr'?('Aujourd’hui : '+nm(e)):L==='en'?('Today: '+nm(e)):('اليوم '+nm(e));
    else if(i===1) txt=L==='fr'?('Demain : '+nm(e)):L==='en'?('Tomorrow: '+nm(e)):('غدًا '+nm(e));
    else txt=L==='fr'?(i+' jours avant '+nm(e)):L==='en'?(i+' days until '+nm(e)):('بقي '+i+' '+(i<=10?'أيّام':'يومًا')+' على '+nm(e));
    return '<span class="ad-ev">'+CRESCENT_SVG+'<span dir="auto">'+escapeHtml(pre?pre+' · '+txt:txt)+'</span></span>';
  }
  return '';
}
/* ===== وضعُ رمضان (المراجعة الشاملة، 13 ديسمبر 2026) =====
   في رمضان وحدَه (أمّ القرى مع «تعديل اليوم الهجريّ») تظهر في صفحة الأذان بطاقةٌ فيها آخرُ وقت السحور (أذانُ الفجر) والإفطار (أذانُ المغرب)
   من مواقيت التطبيق نفسِها، وعدٌّ تنازليٌّ لأقربهما. لا تذكيرَ إضافيّ (نافذةُ التنبيهات كما هي)، و«إخفاء» يُسكتها بقيّةَ رمضانِ تلك السنة.
   للتجربة خارج رمضان: localStorage.az_ram_test='1'. */
function hijriParts(dt){
  let adj=0; try{ const v=store.get('az_hj_adj',0); adj=(v===-1||v===1)?v:0; }catch(e){}
  try{ const p={}; new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(new Date(dt.getTime()+adj*864e5)).forEach(x=>{ if(x.type==='day'||x.type==='month'||x.type==='year') p[x.type]=parseInt(x.value,10); }); return p; }catch(e){ return {}; }
}
function ramadanInfo(now){
  const noon=new Date(now); noon.setHours(12,0,0,0);
  const h=hijriParts(noon);
  let test=false; try{ test=localStorage.getItem('az_ram_test')==='1'; }catch(e){}
  if(h.month===9) return { day:h.day, year:h.year };
  return test ? { day:1, year:h.year||0, test:true } : null;
}
const RAM_TX={
  ar:{t:d=>'رمضان · اليوم '+d, sh:'السحور', shs:'آخرُ وقته أذانُ الفجر', ift:'الإفطار', ifts:'عند أذان المغرب', toI:'بقي على الإفطار', toS:'بقي على انتهاء السحور', fast:'سجلّ صيامك', hide:'إخفاء'},
  fr:{t:d=>'Ramadan · jour '+d, sh:'Suhour', shs:'jusqu’à l’adhan du Fajr', ift:'Iftar', ifts:'à l’adhan du Maghrib', toI:'Avant l’iftar', toS:'Fin du suhour dans', fast:'Mon jeûne', hide:'Masquer'},
  en:{t:d=>'Ramadan · day '+d, sh:'Suhoor', shs:'ends at the Fajr adhan', ift:'Iftar', ifts:'at the Maghrib adhan', toI:'Until iftar', toS:'Suhoor ends in', fast:'My fasting', hide:'Hide'}
};
function adhRamadan(){
  const box=$('#adh-ramadan'); if(!box) return;
  const now=new Date(), R=ramadanInfo(now), g=geoStore();
  let hidden=false; try{ hidden=R && store.get('az_ram_hide',0)===R.year && !R.test; }catch(e){}
  if(!R || !g || hidden){ if(box.style.display!=='none'){ box.style.display='none'; box.innerHTML=''; delete box.dataset.k; } return; }
  const pt=computePrayers(g.lat,g.lng,now); if(!pt || !pt.fajr || !pt.maghrib) return;
  let target, kind;
  if(now<pt.fajr){ target=pt.fajr; kind='S'; }
  else if(now<pt.maghrib){ target=pt.maghrib; kind='I'; }
  else { const tm=new Date(now); tm.setDate(tm.getDate()+1); const p2=computePrayers(g.lat,g.lng,tm); target=p2&&p2.fajr; kind='S'; }
  if(!target) return;
  const L=uiLang(), X=RAM_TX[L]||RAM_TX.ar;
  const sk=L+'|'+kind+'|'+target.getTime()+'|'+R.day;
  if(box.dataset.k!==sk){
    box.dataset.k=sk;
    const fajrT = (kind==='S') ? target : pt.fajr;
    box.innerHTML='<div class="ar-h">'+CRESCENT_SVG+'<b data-noi18n>'+escapeHtml(X.t(R.day))+'</b><button type="button" class="ar-x" data-noi18n>'+X.hide+'</button></div>'+
      '<div class="ar-cells">'+
        '<div class="ar-c'+(kind==='S'?' on':'')+'"><span data-noi18n>'+X.sh+'</span><b>'+escapeHtml(fmtTime(fajrT))+'</b><small data-noi18n>'+X.shs+'</small></div>'+
        '<div class="ar-c'+(kind==='I'?' on':'')+'"><span data-noi18n>'+X.ift+'</span><b>'+escapeHtml(fmtTime(pt.maghrib))+'</b><small data-noi18n>'+X.ifts+'</small></div>'+
      '</div>'+
      '<div class="ar-cd"><span data-noi18n>'+(kind==='I'?X.toI:X.toS)+'</span><b class="ar-clock"></b></div>'+
      '<button type="button" class="ar-fast" data-noi18n>'+X.fast+'</button>';
    box.querySelector('.ar-x').onclick=()=>{ try{ store.set('az_ram_hide', R.year); }catch(e){} vibrate(6); box.style.display='none'; };
    box.querySelector('.ar-fast').onclick=()=>{ try{ openTools('fast'); }catch(e){} };
    box.style.display='';
  }
  let s=Math.max(0, Math.floor((target-now)/1000)); const hh=Math.floor(s/3600), mm=Math.floor(s%3600/60), ss=s%60;
  const ck=box.querySelector('.ar-clock'); if(ck) ck.textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');
}
setInterval(()=>{ try{ if($('#s-adhan').classList.contains('active') && !document.hidden) adhRamadan(); }catch(e){} }, 1000);
const CRESCENT_SVG='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M14.5 2.5a9.5 9.5 0 1 0 7 15.9A8 8 0 1 1 14.5 2.5z"/></svg>';
/* الأذانُ يُرفَع: شريطٌ في صفحة الأذان بزرّ إيقاف (يعمل وإن لم يظهر زرُّ الإشعار) */
function adhLive(on){
  const b=$('#adh-live'); if(b) b.style.display=on?'':'none';
}
(function(){ const b=document.getElementById('adh-stop'); if(b) b.addEventListener('click', async()=>{
  vibrate(10); try{ const P=adhanPlugin(); if(P && P.stop) await P.stop(); }catch(e){} adhLive(false); showToast('أُوقف الأذان', 2000); }); })();
setTimeout(()=>{ try{ adhPaintDate(); }catch(e){} }, 0);
try{ new MutationObserver(()=>{ try{ adhPaintDate(); }catch(e){} try{ paintQiblaCard(geoStore()); }catch(e){} }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']}); }catch(e){}
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden){ tickPrayerBar(); try{ if($('#s-azkar').classList.contains('active') && !catMeta(currentTab).hidden) azAutoCat(); }catch(e){} } });
function autoTimeByPrayer(pt){
  // المواقيتُ حُسبت: صحِّح قسمَ الأذكار إلى أذكار الوقت ما لم يختر المستخدمُ قسمًا بنفسه (azAutoCat)
  if(window.__userPickedTime) return;
  try{ azAutoCat(); }catch(e){}
}
const LOC_PIN_SVG='<svg class="gh-ic" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>';
$('#loc-btn').addEventListener('click', ()=>{ locateNow($('#loc-btn')); });

/* ===== اختيارُ المدينة يدويًّا (المراجعة الشاملة، المشكلة 1؛ 12 ديسمبر 2026) =====
   من رفض مشاركةَ موقعه أو تعذّر تحديدُه كان لا يرى مواقيتَ ولا يسمع أذانًا. الآن يختار مدينتَه من قائمةٍ (cities.js، تُحمَّل عند الطلب)
   فتُحفظ في az_geo كالموقع تمامًا مع {manual:true, city:[ar,fr,en], cc}؛ ولا يُحدِّثها التحديثُ التلقائيّ للموقع (refreshGeo)،
   ويستبدلها المستخدمُ متى شاء بزرّ «تحديث موقعي» أو باختيار مدينةٍ أخرى. */
const CITY_TX={
  ar:{title:'اختر مدينتك', q:'ابحث عن مدينة…', gps:'استعمل موقعي الحاليّ', none:'لا توجد مدينةٌ بهذا الاسم في القائمة. جرّب اسمًا آخر، أو استعمل موقعك.',
      rowSet:'المدينة', change:'تغيير', rowGps:'المواقيتُ حسب موقعك', rowPick:'اختر مدينةً من القائمة', fail:'تعذّر تحديد الموقع، فاختر مدينتك من القائمة', load:'تعذّر تحميل قائمة المدن — تحقّق من الاتصال', saved:'المواقيتُ الآن لمدينة '},
  fr:{title:'Choisissez votre ville', q:'Rechercher une ville…', gps:'Utiliser ma position actuelle', none:'Aucune ville de ce nom dans la liste. Essayez un autre nom ou utilisez votre position.',
      rowSet:'Ville', change:'Changer', rowGps:'Horaires selon votre position', rowPick:'Choisir une ville dans la liste', fail:'Position introuvable : choisissez votre ville dans la liste', load:'Impossible de charger la liste des villes — vérifiez la connexion', saved:'Horaires de '},
  en:{title:'Choose your city', q:'Search for a city…', gps:'Use my current location', none:'No city by that name in the list. Try another name, or use your location.',
      rowSet:'City', change:'Change', rowGps:'Times based on your location', rowPick:'Choose a city from the list', fail:'Could not get your location, so choose your city from the list', load:'Could not load the city list — check your connection', saved:'Prayer times now for '}
};
const cityTx=k=>(CITY_TX[uiLang()]||CITY_TX.ar)[k];
const cityIx=()=>{ const L=uiLang(); return L==='fr'?1:(L==='en'?2:0); };
function cityLabel(g){ return (g && g.city) ? (g.city[cityIx()]||g.city[0]) : ''; }
function cityNorm(t){
  return String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')
    .replace(/[ً-ٰٟ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[’'`\-.\s]+/g,' ').trim();
}
function geoApply(g){
  store.set('az_geo', g);
  try{ renderPrayers(); }catch(e){}
  try{ scheduleNativeNotifs(); }catch(e){}
  try{ pushSyncSoon(); }catch(e){}
  try{ renderCityRow(); }catch(e){}
  vibrate(15);
}
function renderCityRow(){
  const r=$('#city-row'); if(!r) return;
  const g=geoStore();
  let main, sub='';
  if(g && g.manual && g.city){ main=cityTx('rowSet')+': '+cityLabel(g); sub=cityTx('change'); }
  else if(g){ main=cityTx('rowGps'); sub=cityTx('change'); }
  else { main=cityTx('rowPick'); }
  r.innerHTML='<span></span>'+(sub?'<small></small>':'');
  r.firstChild.textContent=main; if(sub) r.lastChild.textContent=sub;
  const cb=$('#city-btn'); if(cb) cb.style.display = g ? 'none' : 'block';
}
function cityListRender(){
  const C=window.SAL_CITIES; const box=$('#city-list'); if(!C||!box) return;
  const ix=cityIx(), q=cityNorm(($('#city-q')||{}).value);
  const cur=geoStore();
  const frag=document.createDocumentFragment();
  if(!q){
    const b=document.createElement('button'); b.type='button'; b.className='city-gps'; b.dataset.gps='1';
    b.innerHTML='<span></span>'; b.firstChild.textContent='📍 '+cityTx('gps'); frag.appendChild(b);
  }
  let lastCc=null, n=0;
  C.list.forEach((c,i)=>{
    const cn=C.countries[c[3]]||[c[3],c[3],c[3]];
    if(q){ const hay=cityNorm([c[0],c[1],c[2],cn[0],cn[1],cn[2]].join(' ')); if(hay.indexOf(q)<0) return; }
    if(!q && c[3]!==lastCc){ const h=document.createElement('div'); h.className='city-h'; h.textContent=cn[ix]||cn[0]; frag.appendChild(h); lastCc=c[3]; }
    const b=document.createElement('button'); b.type='button'; b.dataset.i=String(i);
    if(cur && cur.manual && cur.city && cur.city[0]===c[0]) b.className='cur';
    b.innerHTML='<span></span><small></small>';
    b.firstChild.textContent=c[ix]||c[0]; b.lastChild.textContent=q ? (cn[ix]||cn[0]) : '';
    frag.appendChild(b); n++;
  });
  if(q && !n){ const e=document.createElement('div'); e.className='city-empty'; e.textContent=cityTx('none'); frag.appendChild(e); }
  box.innerHTML=''; box.appendChild(frag);
}
function closeCityPicker(){ const o=$('#city-overlay'); if(o) o.classList.remove('show'); }
function openCityPicker(){
  const o=$('#city-overlay'); if(!o) return;
  $('#city-title').textContent=cityTx('title');
  const q=$('#city-q'); q.value=''; q.placeholder=cityTx('q'); q.setAttribute('aria-label', cityTx('q'));
  loadScript('cities.js').then(()=>{
    cityListRender(); o.classList.add('show'); $('#city-list').scrollTop=0;
  }, ()=> showToast(cityTx('load'), 3500));
}
function locateNow(btn){
  if(!navigator.geolocation){ openCityPicker(); return; }
  if(btn) btn.textContent='…جارٍ تحديد الموقع';
  navigator.geolocation.getCurrentPosition(p=>{
    if(btn) btn.innerHTML=LOC_PIN_SVG+'تفعيل مواقيت الصلاة حسب موقعك';
    geoApply({lat:p.coords.latitude, lng:p.coords.longitude, t:Date.now()});
  }, ()=>{
    if(btn) btn.innerHTML=LOC_PIN_SVG+'تفعيل مواقيت الصلاة حسب موقعك';
    showToast(cityTx('fail'), 3500); openCityPicker();
  }, {enableHighAccuracy:false, timeout:10000});
}
(function cityPicker(){
  const o=$('#city-overlay'); if(!o) return;
  $('#city-close').addEventListener('click', closeCityPicker);
  o.addEventListener('click', e=>{ if(e.target===o) closeCityPicker(); });
  let tq=0; $('#city-q').addEventListener('input', ()=>{ clearTimeout(tq); tq=setTimeout(cityListRender, 90); });
  $('#city-list').addEventListener('click', e=>{
    const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.gps){ closeCityPicker(); locateNow(null); return; }
    const C=window.SAL_CITIES, c=C && C.list[+b.dataset.i]; if(!c) return;
    closeCityPicker();
    geoApply({lat:c[4], lng:c[5], t:Date.now(), manual:true, cc:c[3], city:[c[0],c[1],c[2]]});
    showToast(cityTx('saved')+(c[cityIx()]||c[0]), 2600);
    try{ const at=$('#adh-tour'); if(at) at.classList.remove('show'); }catch(e){}
  });
  $('#city-btn').addEventListener('click', ()=>{ vibrate(6); openCityPicker(); });
  $('#city-row').addEventListener('click', ()=>{ vibrate(6); openCityPicker(); });
  renderCityRow();
  // اللغة قد تتغيّر بعد الإقلاع: أعِد كتابةَ السطر
  try{ new MutationObserver(()=>renderCityRow()).observe(document.documentElement,{attributes:true, attributeFilter:['lang']}); }catch(e){}
})();


/* ===== جولة تفعيل الأذان (أمرٌ من فريد، 17 أكتوبر 2026) =====
   الأذانُ لا يُجدوَل إلا بعد أن يعرف التطبيقُ موقعَ المستخدم (az_geo). فمن لم يفعل ذلك لا يسمع أذانًا أصلًا.
   فتخرج له جولةٌ قصيرةٌ في التطبيق الأصليّ فقط، وفيها زرٌّ يُفعِّل الأذانَ مباشرةً. إن قال «لاحقًا» عادت بعد 12 ساعة؛ وتزول نهائيًّا بالتفعيل. */
(function adhanTour(){
  const T=$('#adh-tour'); if(!T) return;
  let step=1, busy=false;
  const KEY='az_adhtour';
  const setStep=n=>{ step=n; T.dataset.s=String(n); const nx=$('#at-next');
    if(n!=='err' && !busy){ const y=$('#at-yes'); if(y) y.textContent='فعّل الأذان الآن'; }
    if(nx) nx.textContent = (n===3 ? 'لاحقًا' : (n==='err' ? 'لاحقًا' : 'التالي')); };
  const close=snooze=>{ T.classList.remove('show'); if(snooze) try{ store.set(KEY, Date.now()); }catch(e){} };
  const open=()=>{ setStep(1); T.classList.add('show'); };
  function eligible(){
    try{
      if(!isNative() || geoStore() || settings.adhan===false) return false;
      if(!store.get('az_onb', false) && !__hadSettings) return false;           // التعريفُ الأوّل لم يُنجَز بعد
      const t=store.get(KEY, 0); if(t && Date.now()-t < 12*3600*1000) return false;
      return true;
    }catch(e){ return false; }
  }
  async function activate(){
    if(step==='err'){ openCityPicker(); return; }   // تعذّر الموقع: اختيارُ المدينة من القائمة (تُغلَق الجولةُ عند الاختيار)
    if(busy) return; busy=true; vibrate(8);
    const yes=$('#at-yes'); const old=yes.textContent; yes.textContent='…جارٍ التفعيل';
    const done=ok=>{ busy=false; yes.textContent=old; if(ok){ setStep('ok'); setTimeout(()=>close(false), 2600); } else { setStep('err'); yes.textContent='اختر مدينتك من القائمة'; } };
    if(!navigator.geolocation){ done(false); return; }
    navigator.geolocation.getCurrentPosition(pos=>{
      try{ store.set('az_geo',{lat:pos.coords.latitude,lng:pos.coords.longitude,t:Date.now()}); }catch(e){}
      try{ renderPrayers(); }catch(e){}
      try{ scheduleNativeNotifs(); }catch(e){}
      try{ pushSyncSoon(); }catch(e){}
      done(true);
    }, ()=> done(false), {enableHighAccuracy:false, timeout:12000, maximumAge:0});
  }
  $('#at-yes').addEventListener('click', activate);
  $('#at-next').addEventListener('click', ()=>{
    vibrate(5);
    if(step===1) setStep(2); else if(step===2) setStep(3); else close(true);
  });
  T.addEventListener('click', e=>{ if(e.target===T && !busy) close(true); });
  if(eligible()) setTimeout(()=>{ if(eligible()) open(); }, 5500);
  window.__openAdhanTour = open;     // للاختبار
})();

/* ===== إشعارُ الإصدار الجديد (طلبُ فريد، 20 أكتوبر 2026) =====
   تحديثاتُ Google Play داخل التطبيق (النوع المرن): يسأل Play عن إصدارٍ أحدث؛ فإن وُجد تظهر بطاقةٌ تدعو إلى التحديث،
   ويُنزَّل في الخلفيّة والمستخدمُ يتابع قراءتَه، ثم يُعاد التشغيلُ بضغطة. في التطبيق الأصليّ فقط وبعد نشره على Play (لا يعمل في المتصفّح). */
(function appUpdate(){
  const T=$('#upd-tour'); if(!T) return;
  const KEY='az_upd';
  const plug=()=>{ try{ return window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.AppUpdate; }catch(e){ return null; } };
  let info=null, busy=false;
  const lab=(btn,ar,fr)=>{ const a=btn.querySelector('.ar'), f=btn.querySelector('.fr-sub'); if(a) a.textContent=ar; if(f) f.textContent=fr; };
  const setS=n=>{ T.dataset.s=n; const yes=$('#up-yes'), nx=$('#up-next');
    if(n==='done'){ lab(yes,'أعِد التشغيل الآن','Redémarrer maintenant'); lab(nx,'لاحقًا','Plus tard'); }
    else if(n==='dl'){ lab(nx,'إخفاء','Masquer'); }
    else { lab(yes,'حدّث الآن','Mettre à jour'); lab(nx,'لاحقًا','Plus tard'); } };
  const open=n=>{ if($('#adh-tour') && $('#adh-tour').classList.contains('show')) return; setS(n); T.classList.add('show'); };
  const close=()=>T.classList.remove('show');
  const snoozed=v=>{ try{ const o=store.get(KEY,null); return !!(o && String(o.v)===String(v) && Date.now()-o.t < 24*3600*1000); }catch(e){ return false; } };
  async function check(){
    const P=plug(); if(!isNative() || !P || !P.getAppUpdateInfo || busy) return;
    try{
      info=await P.getAppUpdateInfo();
      if(info.installStatus===11){ open('done'); return; }                       // نُزِّل سابقًا وينتظر إعادةَ التشغيل
      if(info.updateAvailability===2 && info.flexibleUpdateAllowed!==false){
        if(snoozed(info.availableVersionCode)) return;
        $('#up-ver').textContent = info.availableVersionName ? ('v'+info.availableVersionName) : '';
        open('1');
      }
    }catch(e){}
  }
  async function start(){
    const P=plug(); if(!P) return; busy=true; vibrate(8);
    try{
      const r=await P.startFlexibleUpdate();
      if(r && r.code===0){ setS('dl'); }                                       // وافق المستخدمُ في نافذة Play
      else { close(); try{ store.set(KEY,{v:info&&info.availableVersionCode,t:Date.now()}); }catch(e){} }
    }catch(e){ close(); }
    busy=false;
  }
  $('#up-yes').addEventListener('click', async ()=>{
    if(T.dataset.s==='done'){ vibrate(8); try{ await plug().completeFlexibleUpdate(); }catch(e){} return; }
    start();
  });
  $('#up-next').addEventListener('click', ()=>{
    vibrate(5);
    if(T.dataset.s==='1'){ try{ store.set(KEY,{v:info&&info.availableVersionCode,t:Date.now()}); }catch(e){} }
    close();
  });
  T.addEventListener('click', e=>{ if(e.target===T){ if(T.dataset.s==='1'){ try{ store.set(KEY,{v:info&&info.availableVersionCode,t:Date.now()}); }catch(e2){} } close(); } });
  try{
    const P=plug();
    if(P && P.addListener) P.addListener('onFlexibleUpdateStateChange', s=>{
      if(!s) return;
      if(s.installStatus===11){ T.classList.remove('show'); open('done'); }      // اكتمل التنزيل
    });
  }catch(e){}
  if(isNative()){
    setTimeout(check, 9000);
    let last=Date.now();
    document.addEventListener('visibilitychange', ()=>{ if(!document.hidden && Date.now()-last > 3600*1000){ last=Date.now(); check(); } });
  }
  window.__updCheck = check;      // للاختبار
})();
/* «قيّم التطبيق» (طلبُ فريد، 18 ديسمبر 2026): نافذةٌ نادرةٌ تدعو إلى تقييم «صلاتي» على Google Play، في تطبيق أندرويد وحدَه.
   تظهر بعد لحظةٍ طيّبة فقط (إتمامُ أذكارٍ في العرض المتتالي، أو نتيجةٌ جيّدةٌ في الاختبار)، وبعد 3 أيّامٍ على الأقلّ من أوّل استعمال
   و3 أيّامِ استعمالٍ مختلفة و5 فتحات؛ ولا تظهر في صفحة القرآن ولا أثناء الأذان أو مكالمة، ولا فوق نافذةٍ أخرى، ومرّةً في الجلسة على الأكثر.
   «قيّم التطبيق» ← ورقةُ Google Play داخل التطبيق (`AppReview.requestReview`)، وإلّا صفحةُ التطبيق في المتجر؛ ولا تعود بعدها أبدًا.
   «لاحقًا» ← 10 أيّام. «لا، شكرًا» ← 30 يومًا، والمرّةُ الثانية تُنهيها إلى الأبد. البياناتُ على الجهاز وحدَه (`az_rate`). */
const RATE_KEY='az_rate', RATE_PLAY='https://play.google.com/store/apps/details?id=app.salaty.twa';
let __rateShown=false;
function rateState(){ const o=store.get(RATE_KEY,null); return (o && typeof o==='object' && !Array.isArray(o)) ? o : {}; }
(function rateCount(){ try{
  const o=rateState(), now=Date.now(), dk=todayKey();
  if(!o.f) o.f=now;
  o.o=(o.o||0)+1;
  if(o.dk!==dk){ o.dk=dk; o.days=(o.days||0)+1; }
  store.set(RATE_KEY,o);
}catch(e){} })();
function rateEligible(){
  if(!isNative() || __rateShown) return false;
  const o=rateState(), now=Date.now();
  if(o.st==='rated' || o.st==='never' || (o.no||0)>=2) return false;
  if(o.snz && now<o.snz) return false;
  if(!o.f || now-o.f < 3*864e5 || (o.days||0)<3 || (o.o||0)<5) return false;
  if(document.body.classList.contains('qr-wird')) return false;                        // صفحةُ القرآن
  if(__yReasons.size) return false;                                                    // أذانٌ أو مكالمة
  const live=$('#adh-live'); if(live && live.style.display!=='none') return false;      // الأذانُ يُرفَع الآن
  if(document.querySelector('.adh-tour.show, .quick-pop.show, .install-sheet.show, .azs.show, #hifz-overlay.show')) return false;
  return true;
}
function rateMaybe(why){
  setTimeout(()=>{ if(why==='quiz' && !$('#qz-share')) return; if(rateEligible()) rateOpen(why); }, why==='quiz' ? 3400 : 900);
}
function rateOpen(){
  __rateShown=true;
  const old=$('#rate-pop'); if(old) old.remove();
  const P=document.createElement('div'); P.className='adh-tour sg-pop rate-pop'; P.id='rate-pop';
  P.setAttribute('role','dialog'); P.setAttribute('aria-modal','true');
  P.innerHTML='<div class="at-card"><div class="at-head"><div class="at-grip"></div><div class="at-ttl">هل أعجبك «صلاتي»؟</div></div>'+
    '<div class="at-body"><div class="rate-stars" aria-hidden="true">'+
      '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>'.repeat(5)+'</div>'+
    '<p class="at-txt">تقييمُك على Google Play يُعين غيرَك على أن يجدَ التطبيق، ويُعيننا على تحسينه. لن يأخذ منك إلّا لحظة.</p>'+
    '<div class="at-act"><button class="at-yes" type="button">قيّم التطبيق</button><button class="at-next" type="button">لاحقًا</button></div>'+
    '<button class="rate-no" type="button">لا، شكرًا</button></div></div>';
  document.body.appendChild(P);
  const set=f=>{ const o=rateState(); f(o); store.set(RATE_KEY,o); };
  const close=()=>{ P.classList.remove('show'); setTimeout(()=>P.remove(), 320); };
  P.querySelector('.at-yes').onclick=async()=>{ vibrate(6); set(o=>{ o.st='rated'; o.t=Date.now(); }); close();
    const R=(window.Capacitor && Capacitor.Plugins || {}).AppReview;
    try{ if(R && R.requestReview){ await R.requestReview(); return; } }catch(e){}
    try{ if(R && R.openAppStore){ await R.openAppStore(); return; } }catch(e){}
    try{ window.open(RATE_PLAY,'_blank'); }catch(e){} };
  P.querySelector('.at-next').onclick=()=>{ vibrate(6); set(o=>{ o.snz=Date.now()+10*864e5; }); close(); };
  P.querySelector('.rate-no').onclick=()=>{ vibrate(6); set(o=>{ o.no=(o.no||0)+1; o.snz=Date.now()+30*864e5; if(o.no>=2) o.st='never'; }); close(); };
  P.addEventListener('click', e=>{ if(e.target===P){ set(o=>{ o.snz=Date.now()+10*864e5; }); close(); } });
  requestAnimationFrame(()=> requestAnimationFrame(()=>{ P.classList.add('show'); try{ P.querySelector('.at-yes').focus({preventScroll:true}); }catch(e){} }));
}
window.rateMaybe=rateMaybe;

applyTheme(); applyFont(); applyRiwaya(); applyDuaFont(); setQFont();
syncRiwayaPills(); syncSeg('#qcolor-seg','quranColor'); renderSwatches();
applyHafsFont(); applyQuranColor();
(function(){
  const mt=$('#mut-toggle');
  if(mt){ mt.checked=settings.mutash===true; mt.addEventListener('change', ()=>{ settings.mutash=mt.checked; saveSettings(); vibrate(6); if(mt.checked) loadMutash(); }); }
})();
/* لغة الواجهة: العربيّة (الأصل) أو الفرنسيّة أو الإنجليزيّة (i18n_core.js + قاموسُ اللغة يترجمان القوائمَ والرسائلَ ويُبقيان النصوصَ الدينيّةَ بالعربيّة) */
(function(){
  const sg=$('#lang-seg'); if(!sg) return;
  const lang=(settings.lang==='fr'||settings.lang==='en')?settings.lang:'ar';
  sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.r===lang));
  sg.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return;
    const v=b.dataset.r; if(v===lang) return;
    settings.lang=v; saveSettings(); vibrate(6); location.reload(); });
  if(lang!=='ar') loadScriptOnce('i18n_core.js').then(ok=> ok && loadScriptOnce('i18n_'+lang+'.js')).then(ok=>{ if(ok && window.I18N) I18N.start(); });
})();
/* رقم الإصدار الفعليّ من عامل الخدمة — ليُعرف أيّ نسخة تعمل على الجهاز */
(function(){
  const el=$('#app-ver'); if(!el) return;
  /* في تطبيق أندرويد يُعرض رقمُ إصدار Play نفسُه (مثل 2.0.152) قبل رقم المخزن، ليعرف المستخدمُ أيَّ إصدارٍ مثبَّت (17 ديسمبر 2026) */
  let sw='', nat='';
  const paint=()=>{ el.textContent = nat ? (nat + (sw?' · '+sw:'')) : sw; };
  fetch('sw.js',{cache:'no-store'}).then(r=>r.text()).then(t=>{
    const m=t.match(/azkari-v(\d+)/); if(m){ sw='v'+m[1]; paint(); }
  }).catch(()=>{});
  try{
    const A=window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App;
    if(A && A.getInfo) A.getInfo().then(i=>{ if(i && i.version){ nat=String(i.version); paint(); } }).catch(()=>{});
  }catch(e){}
})();
try{ renderAzkar(); }catch(e){} renderChips(); paintTasbih();
/* نافذة التذكير: لا تُفتح تلقائيًّا — تُفتح بالضغط على شريط «تذكيرك» في صفحة الأذكار */
try{
  const sb=$('#qp-share'); if(sb) sb.innerHTML = WA_SVG + 'شارِكها';
}catch(e){}
try{ renderPrayers(); }catch(e){} refreshInstallUI(); initRiwayaPills();
try{ setTimeout(()=>refreshGeo(false), 4000); }catch(e){}
try{ renderWirdKpi(); $$('#wird-mode-seg button').forEach(b=>b.classList.toggle('on', b.dataset.m===wirdMode())); }catch(e){}

/* ================= وقتُك في الإعدادات (21 أكتوبر 2026) =================
   حُذف العدّادُ القديم (اليوم/المجموع منذ بدأتَ): كان يكتب في المفتاح نفسِه `az_usage` الذي تكتب فيه «وقتي» فيُفسد بياناتِها، ولا يعطي فكرةً صحيحة.
   الآن تُعرَض في الإعدادات بطاقاتُ «وقتي» نفسُها (اليوم، آخر 7 أيّام، هذا الشهر، المعدّل) ومنها زرُّ التفاصيل. */
(function(){
  async function paint(){
    const el=$('#use-kpi'); if(!el) return;
    if(!(await loadTools()) || !window.SalTools || !SalTools.usageKpi) return;
    SalTools.usageKpi(el);
  }
  const more=$('#use-more'); if(more) more.addEventListener('click', ()=>openTools('use'));
  const tab=document.querySelector('.tab[data-s="s-settings"]'); if(tab) tab.addEventListener('click', ()=>setTimeout(paint,60));
  setInterval(()=>{ if(!document.hidden){ const st=$('#s-settings'); if(st && st.classList.contains('active')) paint(); } }, 30*1000);
  window.paintUsage=paint;
})();

/* ================= BACKUP / RESTORE ================= */
function backupStatusHtml(){
  const w=store.get('az_wird',{hafs:0,warsh:0});
  const s=streakData(); const q=qreadData(); const t=todayKey();
  let qdays=0; for(const k in q){ if(dayDiff(k,t)<7) qdays++; }
  const pos = settings.riwaya==='warsh' ? (w.warsh||0) : (w.hafs||0);
  let posTxt;
  if(window.__wirdReady && WIRD && WIRD.__riwaya===settings.riwaya){
    const N=WIRD.a.length; const pg = pos>=N?604:parseInt(WIRD.a[pos].p);
    posTxt = pos>=N ? 'أتممت الختمة' : ('صفحة '+pg+' من 604 ('+Math.round(pos/N*100)+'%)');
  } else { posTxt = pos>0 ? ('عند الآية رقم '+pos+' — افتح القرآن لرؤية الصفحة') : 'من البداية'; }
  return FLAME_IC+' السلسلة: <b>'+(s.count||0)+'</b> يوم متتابع<br>'+
         BOOK_IC+' موضع القراءة في القرآن ('+(settings.riwaya==='warsh'?'ورش':'حفص')+'): <b>'+posTxt+'</b><br>'+
         CHK_IC+' أيام القراءة (آخر أسبوع): <b>'+qdays+' / 7</b>';
}
function renderBackupStatus(){ const el=$('#backup-status'); if(el) el.innerHTML=backupStatusHtml(); }
function exportBackup(){
  const data={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); data[k]=localStorage.getItem(k); }
  const payload={ _app:'azkari', _v:1, _date:new Date().toISOString(), data };
  const blob=new Blob([JSON.stringify(payload)],{type:'application/json'});
  const fname='azkari-backup-'+todayKey()+'.json';
  if(isNative()){ nativeShareBlob(blob, fname).then(ok=>{ if(!ok) showToast('تعذّر حفظ الملف', 3500); }); vibrate(10); return; }
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a'); a.href=url; a.download=fname;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500);
  vibrate(10);
}
function importBackup(file){
  const r=new FileReader();
  r.onload=async()=>{ try{
    const obj=JSON.parse(r.result); const d=(obj && obj.data) ? obj.data : obj;
    if(!d || typeof d!=='object') throw new Error('bad');
    if(!('az_settings' in d) && !('az_wird' in d)) { if(!(await uiConfirm('هذا الملف لا يبدو نسخةً من تطبيق صلاتي. هل تريد المتابعة؟','تابِع'))) return; }
    Object.keys(d).forEach(k=>{ if(typeof d[k]==='string') localStorage.setItem(k, d[k]); });
    await uiAlert('تمت استعادة تقدّمك بنجاح ✓ سيُعاد تحميل التطبيق.','تمّت الاستعادة');
    location.reload();
  }catch(e){ uiAlert('تعذّرت قراءة الملف. تأكد أنه ملف نسخة احتياطية صحيح لتطبيق صلاتي.'); } };
  r.readAsText(file);
}
$('#backup-save') && $('#backup-save').addEventListener('click', exportBackup);
$('#backup-restore') && $('#backup-restore').addEventListener('click', ()=> $('#backup-file').click());
$('#backup-file') && $('#backup-file').addEventListener('change', e=>{ if(e.target.files[0]) importBackup(e.target.files[0]); });
try{ renderBackupStatus(); }catch(e){}
applyQuranScale();
$('#q-plus')  && $('#q-plus').addEventListener('click', ()=> bumpQuranScale(0.1));
$('#q-minus') && $('#q-minus').addEventListener('click', ()=> bumpQuranScale(-0.1));

try{ if(settings.notif || settings.salat) scheduleChecks(); }catch(e){}
/* التطبيق الأصلي (Capacitor): جدولة أذان الصلوات على مستوى النظام عند الإقلاع وعند كل فتح */
/* ما يَظهر في التطبيق الأصليّ وحدَه، وما لا يَظهر إلّا مع طبقةِ الأذان.
   ونَصُّ الشرح يُكتب هنا لا في HTML: الوعدُ يختلف بين الحالتين، ولا نَعِدُ
   بأذانٍ كاملٍ حيث لا نَملك إلّا نغمةً تُقصَّر إلى نحوِ ثلاثين ثانية. */
try{
  if(isNative()){
    document.querySelectorAll('.native-only').forEach(el=>{ el.style.display=''; });
    document.querySelectorAll('.web-only').forEach(el=>{ el.style.display='none'; });
    if(adhanPlugin()) document.querySelectorAll('.svc-only').forEach(el=>{ el.style.display=''; });
    const nt=$('#adhan-note');
    if(nt) nt.textContent = adhanPlugin()
      ? 'يُرفع الأذانُ بصوت المؤذّن كاملًا عند دخول وقت كلّ صلاة، والتطبيقُ مغلقٌ والهاتفُ نائمٌ وبلا إنترنت. ويحتاج تفعيلَ «مواقيت الصلاة حسب موقعك».'
      : 'يُنبَّه بصوت المؤذّن عند دخول وقت كلّ صلاة، والتطبيقُ مغلقٌ وبلا إنترنت. والصوتُ هنا نغمةُ إشعارٍ يَقصُرها أندرويد إلى نحوِ ثلاثين ثانية. ويحتاج تفعيلَ «مواقيت الصلاة حسب موقعك».';
  }
}catch(e){}
try{ scheduleNativeNotifs(); }catch(e){}
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden){ try{ scheduleNativeNotifs(); }catch(e){} } });
/* التذكيرات مفعّلة افتراضيًّا: نطلب إذن الإشعارات عند أوّل لمسة (المتصفّح يمنع الطلب بلا تفاعل) */
(function requestNotifOnFirstGesture(){
  try{
    if(!('Notification' in window)) return;
    if(Notification.permission!=='default') return;
    if(!(settings.notif || settings.salat)) return;
    const ask=()=>{
      document.removeEventListener('pointerdown', ask);
      try{ Notification.requestPermission().catch(()=>{}); }catch(e){}
    };
    document.addEventListener('pointerdown', ask, { once:true });
  }catch(e){}
})();
/* refresh on day change / resume */
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden){
  try{ renderAzkar(); }catch(e){}
    try{ const now=new Date(); if(settings.notif && !pushActive()) checkPrayerReminder(now); }catch(e){}
  try{ refreshGeo(false); }catch(e){}
} });

/* ================= INSTALL (Add to Home Screen) ================= */
let deferredInstall=null;
/* «مثبَّتٌ أصلًا»: نافذةُ التطبيق المستقلّة، أو أيقونةُ iOS، أو التطبيقُ
   الأصليّ من المتجر. ووِب فيو أندرويد في Capacitor يُبلّغ display-mode
   بـ browser لا standalone، فلولا isNative() لدعا التطبيقُ من ثبّته من
   المتجر إلى تثبيته من جديد. */
function isStandalone(){ return matchMedia('(display-mode: standalone)').matches || navigator.standalone===true || isNative(); }
/* متصفّحاتُ التطبيقات (واتساب وفيسبوك وإنستغرام وتيليغرام…): تفتح الرابطَ
   في نافذةٍ داخلَها لا في متصفّح الجهاز، والتثبيتُ فيها ممتنعٌ أصلًا. وأكثرُ
   من يصله الرابطُ يفتحه من هناك، فلا بدّ من إرشاده إلى فتحه في المتصفّح. */
function isInApp(){
  const u=navigator.userAgent||'';
  if(/FBAN|FBAV|FB_IAB|Instagram|Line\/|Messenger|MicroMessenger|TikTok|Snapchat|Twitter|Pinterest|LinkedInApp/i.test(u)) return true;
  if(/WhatsApp/i.test(u)) return true;
  if(/Android/i.test(u) && /;\s*wv\)/i.test(u)) return true;   // WebView داخل تطبيق
  return false;
}
/* أيُّ طريقٍ للتثبيت يُعرض لهذا الزائر؟ */
function installEnv(){
  if(deferredInstall) return 'prompt';                 // كروم أندرويد/سطح المكتب: تثبيتٌ بضغطة
  if(isInApp()) return isIOS() ? 'inapp-ios' : 'inapp-android';
  if(isIOS()) return 'ios';
  if(/Android/i.test(navigator.userAgent)) return 'android';
  return 'desktop';
}
const SHARE_ICO='<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 3v13"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
const DOTS_ICO='<svg class="gh-ic" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>';
/* نصُّ البطاقة وزرُّها الأوّل بحسب البيئة */
function installGuide(env){
  switch(env){
    case 'prompt': return { txt:'يُثبَّت كتطبيق مستقلّ بأيقونته الخاصّة، يُفتح <b>بلا متصفّح</b>، والأذكارُ والمصحفُ يعملان <b>دون إنترنت</b> (والاستماعُ يحتاج اتصالًا). لا يأخذ إلا مساحةً صغيرة.',
                            yes:'ثبِّت الآن', act:'prompt' };
    case 'ios':    return { txt:'اضغط زرّ <b>المشاركة</b> '+SHARE_ICO+' في أسفل سفاري، ثمّ انزل واختر <b>«إضافة إلى الشاشة الرئيسية»</b> — يُفتح بعدها كتطبيقٍ مستقلّ، والأذكارُ والمصحفُ دون إنترنت.',
                            yes:'فهمت', act:'ok' };
    case 'android':return { txt:'افتح قائمة المتصفّح '+DOTS_ICO+' في الأعلى، ثمّ اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.',
                            yes:'فهمت', act:'ok' };
    case 'inapp-android': return { txt:'أنت تفتح الصفحة داخل تطبيقٍ آخر، والتثبيتُ لا يعمل هنا. اضغط '+DOTS_ICO+' في الأعلى ثمّ <b>«فتح في المتصفّح»</b> (Chrome)، وستظهر لك هناك ضغطةُ التثبيت. أو انسخ الرابط والصقه في المتصفّح.',
                            yes:'انسخ الرابط', act:'copy' };
    case 'inapp-ios':     return { txt:'أنت تفتح الصفحة داخل تطبيقٍ آخر، والتثبيتُ لا يعمل هنا. اضغط '+SHARE_ICO+' ثمّ <b>«فتح في سفاري»</b>، ثمّ من سفاري: المشاركة ← <b>«إضافة إلى الشاشة الرئيسية»</b>. أو انسخ الرابط والصقه في سفاري.',
                            yes:'انسخ الرابط', act:'copy' };
    default:       return { txt:'افتح قائمة المتصفّح ثمّ اختر <b>«تثبيت»</b>، أو اضغط أيقونة التثبيت في شريط العنوان.',
                            yes:'فهمت', act:'ok' };
  }
}
function refreshInstallUI(){
  const grpHidden = isStandalone();
  const btn=$('#install-btn'); const note=$('#install-note');
  if(btn) btn.parentElement.style.display = grpHidden ? 'none':'';
  if(note) note.style.display = grpHidden ? 'none':'';
  /* التذكيرُ في صفحة الأذكار يظهر لكلّ من لم يُثبّت التطبيق، أيًّا كان
     متصفّحُه — وكان لا يظهر إلا لمن يدعم متصفّحُه التثبيتَ بضغطة، فيُحرم
     منه أكثرُ الناس: من يفتح الرابط داخل واتساب، ومن متصفّحُه فايرفوكس
     أو سامسونج. ولكلٍّ منهم إرشادُه في البطاقة. */
  /* بطاقةُ التثبيت في صفحة الأذكار أُوقفت (المراجعة الشاملة، المشكلة 8؛ 12 ديسمبر 2026): كانت تطلب التثبيتَ ثانيةً بعد البطاقة المنبثقة.
     بقي طلبٌ واحد: البطاقةُ المنبثقة (من اليوم الثاني للاستعمال) وزرُّ «أضِف إلى الشاشة الرئيسية» في الإعدادات لمن أراده. */
  const row=$('#inst-row');
  if(row) row.classList.remove('show');
}
/* أيّامُ الاستعمال (يومٌ يُعدّ مرّةً واحدة): لا يُطلَب التثبيتُ في أوّل يوم، فالزائرُ الجديد يتعرّف على التطبيق أوّلًا */
function useDays(){
  try{ const k=todayKey(); const u=store.get('az_udays', null)||{d:'',n:0};
    if(u.d!==k){ u.d=k; u.n=(u.n||0)+1; store.set('az_udays', u); }
    return u.n; }catch(e){ return 1; }
}
try{ useDays(); }catch(e){}   // يُعدّ يومُ اليوم عند كلّ إقلاع
const ISH_KEY='installSheetSnooze';
function ishSnoozed(){ try{ const v=+(localStorage.getItem(ISH_KEY)||0); return v>Date.now(); }catch(e){ return false; } }
function ishSnooze(days){ try{ localStorage.setItem(ISH_KEY, String(Date.now()+days*864e5)); }catch(e){} }
function closeInstallSheet(){ const el=$('#install-sheet'); if(el) el.classList.remove('show'); }
/* هل يجوز عرض بطاقة التثبيت الآن؟ يُعاد الفحص لحظة العرض لا لحظة الجدولة */
let __ishForce=false;   // ضغطةٌ صريحة من المستخدم تتجاوز شرطَ الأيّام والجولة
function ishCanShow(){
  if(isStandalone() || ishSnoozed()) return false;
  if(!__ishForce){
    if(useDays()<2) return false;                                   // من اليوم الثاني للاستعمال فقط
    if(!store.get('az_onb', false)) return false;                   // بعد الجولة التعريفيّة لا معها
    if(document.getElementById('onb')) return false;
    const at=$('#adh-tour'); if(at && at.classList.contains('show')) return false;
  }
  const qp=$('#quick-pop'); if(qp && qp.classList.contains('show')) return false;  // نافذة الوِرد أوّلاً
  if(__ishShownThisSession) return false;                     // مرّة واحدة في كلّ تشغيل
  return true;
}
let __ishShownThisSession=false, __ishTimer=null;
function maybeShowInstallSheet(delay){
  const el=$('#install-sheet'); if(!el || !ishCanShow()) return;
  if(__ishTimer) clearTimeout(__ishTimer);
  __ishTimer=setTimeout(()=>{
    __ishTimer=null;
    if(!ishCanShow()) return;                                 // ← الفحص الحاسم: الحالة قد تغيّرت
    fillInstallSheet();
    __ishShownThisSession=true; __ishForce=false;
    el.classList.add('show');
  }, delay==null ? 1200 : delay);
}
$('#install-sheet') && $('#install-sheet').addEventListener('click', e=>{ if(e.target.id==='install-sheet'){ ishSnooze(3); closeInstallSheet(); } });
$('#ish-no') && $('#ish-no').addEventListener('click', ()=>{ ishSnooze(7); closeInstallSheet(); });   // «لاحقًا»: أسبوعٌ بلا طلب
function fillInstallSheet(){
  const g=installGuide(installEnv());
  const t=$('#ish-txt'), y=$('#ish-yes');
  if(t) t.innerHTML=g.txt;
  if(y){ y.dataset.act=g.act; y.innerHTML=(g.act==='prompt'
    ? '<svg class="gh-ic" viewBox="0 0 24 24"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/></svg>'
    : (g.act==='copy'
      ? '<svg class="gh-ic" viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>'
      : ''))+escapeHtml(g.yes); }
}
$('#ish-yes') && $('#ish-yes').addEventListener('click', async ()=>{
  const act=$('#ish-yes').dataset.act||'ok';
  if(act==='prompt' && deferredInstall){
    closeInstallSheet();
    deferredInstall.prompt();
    let out=null; try{ out=await deferredInstall.userChoice; }catch(e){}
    deferredInstall=null; refreshInstallUI();
    if(out && out.outcome!=='accepted') ishSnooze(2);
    return;
  }
  if(act==='copy'){
    const url='https://www.salatee.org';
    let ok=false;
    try{ await navigator.clipboard.writeText(url); ok=true; }catch(e){
      try{ const ta=document.createElement('textarea'); ta.value=url; ta.style.position='fixed'; ta.style.opacity='0';
           document.body.appendChild(ta); ta.select(); ok=document.execCommand('copy'); ta.remove(); }catch(e2){}
    }
    showToast(ok ? 'نُسخ الرابط — الصِقْه في المتصفّح' : 'تعذّر نسخ الرابط', 4200);
    ishSnooze(1); closeInstallSheet(); return;
  }
  ishSnooze(2); closeInstallSheet();   // قُرئت التعليمات
});
window.addEventListener('beforeinstallprompt', e=>{
  e.preventDefault(); deferredInstall=e; refreshInstallUI();
  /* قد يصل الحدثُ متأخّرًا والبطاقةُ معروضةٌ بإرشاد القائمة، فتُبدَّل إلى
     ضغطة التثبيت المباشرة — فهي أيسرُ على من لا يعرف الطريق. */
  const sh=$('#install-sheet');
  if(sh && sh.classList.contains('show')) fillInstallSheet();
  // إن لم تكن نافذة الوِرد ستظهر، اعرض بطاقة التثبيت بعد شاشة البداية
  const qp=$('#quick-pop');
  if(!(qp && qp.classList.contains('show'))) maybeShowInstallSheet(3200);
});
/* في المتصفّحات التي لا تُطلق ‎beforeinstallprompt‎ — واتساب وفايرفوكس
   وسامسونج وسفاري — لا يأتي شيءٌ يُشغّل البطاقة، فتُعرض بعد ثوانٍ من الإقلاع. */
window.addEventListener('load', ()=>{ setTimeout(()=>{ try{ maybeShowInstallSheet(0); }catch(e){} }, 4200); });
/* عند العودة إلى التطبيق: تذكير إن لم يُثبَّت بعد */
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) setTimeout(()=>{ try{ refreshInstallUI(); maybeShowInstallSheet(900); }catch(e){} }, 400); });
window.addEventListener('appinstalled', ()=>{ deferredInstall=null; closeInstallSheet(); ishSnooze(3650); refreshInstallUI(); });
$('#inst-row') && $('#inst-row').addEventListener('click', ()=>{
  vibrate(8);
  // ضغطة صريحة من المستخدم: تتجاوز أيّ تأجيل سابق
  try{ localStorage.removeItem(ISH_KEY); }catch(e){}
  __ishShownThisSession=false; __ishForce=true;
  maybeShowInstallSheet(0);
});
$('#install-btn') && $('#install-btn').addEventListener('click', async ()=>{
  if(deferredInstall){
    deferredInstall.prompt();
    try{ await deferredInstall.userChoice; }catch(e){}
    deferredInstall=null; refreshInstallUI(); return;
  }
  // manual fallback
  if(isIOS()){
    uiAlert('على آيفون: اضغط زرّ المشاركة (المربّع بالسهم) بالأسفل، ثم اختر «إضافة إلى الشاشة الرئيسية».');
  } else {
    uiAlert('على أندرويد: افتح قائمة المتصفّح (⋮) أعلى اليمين، ثم اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».');
  }
});


/* service worker: تحديث تلقائي كامل — لا حاجة لأيّ تحديث يدوي من المستخدم */
let __swWaiting=null, __updWanted=false;
function showUpdBar(w){
  __swWaiting=w;
  /* في تطبيق أندرويد ملفّاتُ الواجهة داخل الحزمة نفسِها، والتحديثُ يأتي من Google Play (انظر #upd-tour)؛
     فلا معنى لشريط «تحديثٌ جديد جاهز» هناك (طلبُ فريد، 22 أكتوبر 2026). نُفعّل النسخةَ الجديدةَ بصمتٍ بلا إعادة تحميل. */
  if(isNative()){ try{ w.postMessage({type:'skipWaiting'}); }catch(e){} return; }
  const b=$('#upd-bar'); if(b) b.classList.add('show');
}
if('serviceWorker' in navigator){
  // لا نُعيد التحميل تلقائيًّا — كان ذلك يقطع الاستماع ويُرجع التطبيق إلى البداية.
  // بدلًا منه: شريطٌ صغير يظهر للمستخدم فيحدّث متى شاء.
  navigator.serviceWorker.addEventListener('controllerchange', ()=>{
    if(__updWanted){ __updWanted=false; location.reload(); }
  });
  const ub=$('#upd-bar');
  if(ub) ub.addEventListener('click', ()=>{
    ub.classList.remove('show');
    if(!__swWaiting){ location.reload(); return; }
    __updWanted=true;
    try{ __swWaiting.postMessage({type:'skipWaiting'}); }catch(e){}
    setTimeout(()=>{ if(__updWanted){ __updWanted=false; location.reload(); } }, 2000);
  });
  window.addEventListener('load', ()=>{
    setTimeout(prefetchQuran, 12000);
    setTimeout(prefetchPages, 60000);
    navigator.serviceWorker.register('sw.js').then(reg=>{
      // نسخةٌ جاهزةٌ تنتظر من جلسةٍ سابقة
      if(reg.waiting && navigator.serviceWorker.controller) showUpdBar(reg.waiting);
      reg.addEventListener('updatefound', ()=>{
        const w=reg.installing; if(!w) return;
        w.addEventListener('statechange', ()=>{
          if(w.state==='installed' && navigator.serviceWorker.controller) showUpdBar(w);
        });
      });
      /* فحصُ التحديث في الخلفية مرّةً في اليوم (إن سمح المتصفّحُ، وللمثبَّت وحدَه) */
      try{
        if(reg.periodicSync && navigator.permissions){
          navigator.permissions.query({name:'periodic-background-sync'}).then(st=>{
            if(st.state==='granted') reg.periodicSync.register('salatee-update', { minInterval: 24*60*60*1000 }).catch(()=>{});
          }).catch(()=>{});
        }
      }catch(e){}
      // تحقّق فوري من وجود نسخة أحدث، ثمّ كل 30 دقيقة، وكلّما عاد المستخدم للتطبيق
      reg.update().catch(()=>{});
      setInterval(()=> reg.update().catch(()=>{}), 30*60*1000);
      document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) reg.update().catch(()=>{}); });
    }).catch(()=>{});
  });
}
document.addEventListener('input', e=>{ const el=e.target; if(!el||el.type==='password'||!/^(INPUT|TEXTAREA)$/.test(el.tagName)) return; const v=el.value; if(!/[\u0660-\u0669\u06F0-\u06F9]/.test(v)) return; const pos=el.selectionStart; el.value=v.replace(/[\u0660-\u0669\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)%16)); try{ el.setSelectionRange(pos,pos); }catch(_){} }, true);

/* ===== إمكانيّةُ الوصول لقارئات الشاشة (المراجعة الشاملة، المشكلة 11؛ 13 ديسمبر 2026) =====
   طبقةٌ عامّةٌ لا تغيّر شكلَ شيء: النوافذُ المنبثقة تُعلَن «نافذةً» باسمِ عنوانها ويُنقَل إليها التركيز ثم يعود عند إغلاقها؛
   التبويبُ والقائمةُ يُعلنان الصفحةَ الحاليّة (aria-current)؛ أزرارُ الاختيار المتجاورة (ورش/حفص، 33/99، عددُ التكرار…)
   تُعلن أيّها المختار (aria-pressed)؛ ونصُّ الأذكار والفقه يُعلَن عربيًّا (lang="ar") حين تكون الواجهةُ فرنسيّةً أو إنجليزيّة.
   صفحةُ القرآن (#wird-body) لا تُمَسّ. */
(function a11yLayer(){
  try{
    let n=0;
    const DLG='.sura-overlay,.vid-overlay,#install-sheet,.adh-tour';
    const prevFocus=new WeakMap();
    function asDialog(el){
      if(!el || el.__a11y) return; el.__a11y=1;
      if(!el.getAttribute('role')) el.setAttribute('role','dialog');
      if(!el.getAttribute('aria-modal')) el.setAttribute('aria-modal','true');
      if(!el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')){
        const h=el.querySelector('.sura-sheet-head > span, .vid-head > span, .ish-ttl');
        if(h){ if(!h.id) h.id='dlg-t-'+(++n); el.setAttribute('aria-labelledby', h.id); }
      }
    }
    function focusIn(el){
      prevFocus.set(el, document.activeElement);
      const t=el.querySelector('.sura-sheet, .vid-sheet, .ish-card, .at-card') || el;
      if(!t.hasAttribute('tabindex')) t.setAttribute('tabindex','-1');
      setTimeout(()=>{ try{ if(el.classList.contains('show') && !el.contains(document.activeElement)) t.focus({preventScroll:true}); }catch(e){} }, 60);
    }
    function focusBack(el){
      const p=prevFocus.get(el); prevFocus.delete(el);
      try{ if(p && p.isConnected && el.contains(document.activeElement)) p.focus({preventScroll:true}); }catch(e){}
    }
    const groups=new Set();
    function sync(){
      __t=0;
      document.querySelectorAll(DLG).forEach(asDialog);
      document.querySelectorAll('.tabbar .tab, .drawer .dr-i').forEach(b=>{
        if(b.classList.contains('on')) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
      });
      document.querySelectorAll('button.on').forEach(b=>{
        const p=b.parentElement; if(!p || groups.has(p)) return;
        if(p.closest('.tabbar,.drawer,#wird-body')) return;
        const kids=p.children; if(kids.length<2) return;
        for(const k of kids) if(k.tagName!=='BUTTON') return;
        groups.add(p);
      });
      groups.forEach(p=>{
        if(!p.isConnected){ groups.delete(p); return; }
        if(!p.getAttribute('role')){ p.setAttribute('role','group');
          const l=p.previousElementSibling; if(l && /(^|\s)(hz-lbl|k|lbl)(\s|$)/.test(l.className||'') && !p.getAttribute('aria-label')){ if(!l.id) l.id='grp-l-'+(++n); p.setAttribute('aria-labelledby', l.id); } }
        for(const k of p.children) if(k.tagName==='BUTTON' && !k.getAttribute('role')){
          const v=k.classList.contains('on')?'true':'false'; if(k.getAttribute('aria-pressed')!==v) k.setAttribute('aria-pressed', v);
        }
      });
      if(document.documentElement.lang!=='ar'){
        document.querySelectorAll('#az-list .txt:not([lang]), #fiqh-body:not([lang])').forEach(e=>e.setAttribute('lang','ar'));
      }
    }
    let __t=0;
    const later=()=>{ if(!__t) __t=setTimeout(sync, 150); };
    /* لا يُعاد الفحصُ إلّا لتغييرٍ يعنيه (طلبُ فريد «جدّ سريع»، 13 ديسمبر 2026): كان كلُّ تغييرٍ في الصفحة —
       عدّادُ الأذان كلَّ ثانية، وبناءُ المصحف، وتتبّعُ الآية أثناء الاستماع — يُطلق فحصَ الوثيقة كلِّها.
       الآن: نصٌّ يتغيّر وحدَه لا يعنيه، ولا ما في صفحة القرآن، ولا صنفٌ يتغيّر في غير زرٍّ أو نافذةٍ أو تبويب. */
    const WATCH='button,.tab,.dr-i,'+DLG;
    new MutationObserver(recs=>{
      let need=false;
      for(const r of recs){
        const el=r.target;
        if(!el || el.nodeType!==1) continue;
        if(r.type==='attributes'){
          if(!el.matches || !el.matches(WATCH)) continue;
          if(el.matches(DLG)){
            asDialog(el);
            const on=el.classList.contains('show'), was=/(^|\s)show(\s|$)/.test(r.oldValue||'');
            if(on && !was) focusIn(el); else if(!on && was) focusBack(el);
          }
          if(!need && !(el.closest && el.closest('#wird-body'))) need=true;
        } else if(!need){
          if(el.closest && el.closest('#wird-body')) continue;
          for(const a of r.addedNodes){ if(a.nodeType===1){ need=true; break; } }
        }
      }
      if(need) later();
    }).observe(document.body, { subtree:true, childList:true, attributes:true, attributeFilter:['class'], attributeOldValue:true });
    sync();
  }catch(e){}
})();

/* ===== ترويسةُ الإعدادات بطراز المسبحة والاختبار (طلبُ فريد، 18 ديسمبر 2026): ملخّصُ ما اختاره المستخدم ===== */
/* الإعداداتُ أقسامٌ تُفتح باللمس (طلبُ فريد، 22 ديسمبر 2026): قسمٌ واحدٌ مفتوحٌ في الوقت نفسِه، وتحت كلّ عنوانٍ اختيارُه الحاليّ */
function setHero(){
  try{
    const put=(id,parts)=>{ const e=document.getElementById('ss-'+id); if(!e) return;
      const h=parts.map(p=>'<span'+(p[1]?' data-noi18n':'')+'>'+escapeHtml(p[0])+'</span>').join(' · '); if(e.__h!==h+uiLang()){ e.__h=h+uiLang(); e.innerHTML=h; } };
    const bg=(BG_LIST.find(b=>b.id===settings.bg)||{}).name||'—';
    const pc=v=>AR(Math.round((parseFloat(v)||1)*100))+'٪';
    const ft=$('#font-select'), fn=ft&&ft.selectedIndex>=0 ? ft.options[ft.selectedIndex].text.replace(/ \(.*$/,'') : '';
    put('quran',[[riwDef()==='hafs'?'حفص':'ورش'],['الخطّ '+pc(settings.quranScale),1]].map((x,k)=>k?[pc(settings.quranScale),1]:x));
    put('look',[[((window.TH&&TH.list().find(t=>t.id===TH.get()))||{}).name||''],[bg],...(bgAuto()?[['تلقائي']]:[]),[pc(settings.font),1]]);
    put('lang',[[{ar:'العربية',fr:'Français',en:'English'}[settings.lang]||'العربية',1]]);
    put('notif',[[(settings.notif||settings.salat)?'مفعَّلة':'متوقّفة']]);
    const v=$('#app-ver'); put('about',[['الشروط والخصوصيّة والجولة'],[v&&/\d/.test(v.textContent)?v.textContent:'',1]].filter(x=>x[0]));
  }catch(e){}
}
function setOpen(id, scroll){
  $$('#set-list .set-sec').forEach(s=>{ const on=s.dataset.sec===id; s.classList.toggle('open',on); s.querySelector('.set-h').setAttribute('aria-expanded',on?'true':'false'); });
  if(id && scroll){ const s=document.querySelector('#set-list .set-sec[data-sec="'+id+'"]'); if(s){ const y=s.getBoundingClientRect().top; if(y<8 || y>window.innerHeight*.45) window.scrollTo({top:Math.max(0,y+window.scrollY-12), behavior:'smooth'}); } }
}
$('#set-list') && $('#set-list').addEventListener('click', e=>{ const h=e.target.closest('.set-h'); if(!h) return; vibrate(5); const s=h.parentNode; setOpen(s.classList.contains('open')?null:s.dataset.sec, true); });
{ const t=document.querySelector('.tab[data-s="s-settings"]'); if(t) t.addEventListener('click', ()=>setOpen(null)); }
setHero();
['click','change'].forEach(ev=> document.addEventListener(ev, e=>{ if(e.target && e.target.closest && e.target.closest('#s-settings, .tab[data-s="s-settings"], #drawer')) setTimeout(setHero, 60); }, true));
