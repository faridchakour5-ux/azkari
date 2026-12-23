/* ألوانُ التطبيق (طلبُ فريد، 23 ديسمبر 2026): ستّةُ أزواج، والزمرّديّ والذهبيّ هو الافتراضيّ.
   ─ كيف يعمل: كلُّ لونٍ زمرّديٍّ أو ذهبيٍّ في الأنماط مكتوبٌ ‎var(--c-0A5441,#0A5441)‎ (يكتبه tools/theme-vars.mjs).
     مع الزمرّديّ لا يُعرَّف أيُّ متغيّرٍ فتبقى الألوانُ الأصليّةُ نفسُها؛ ومع غيره يُحسَب هنا مقابلُ كلّ لونٍ
     بتدويره إلى لون الزوج مع حفظ وضوحه (الإضاءةُ النسبيّة)، فلا يضعف تباينُ كتابةٍ في أيّ لون.
   ─ يُحمَّل في <head> قبل الأنماط فلا ومضة. ولا يمسّ المصحف: PIN يُعيد فيه الألوانَ الأصليّة. */
(function(){
  var L=/*L*/'021A13,021E16,041611,041C16,04281E,042A21,05261C,05382B,06281E,063D30,08463A,0A4A39,0A5441,0A7A5C,0B5742,0E6B52,0F6B52,0F7357,123D31,14281E,147A60,1E7A3B,1E8566,1F7A33,25D366,28893B,2BAA68,2D5B4C,2E9A72,2E9E4F,2F9E44,34C77B,35B087,3F8A6C,4CC79B,4F7466,52CFA2,6FDDB4,7A5518,7FD3B3,8A6116,8A6A1E,8A6A2F,8AE8C6,94641A,966E1E,9E6410,A8741A,A8792A,A8823A,A9711A,A9741A,B0670A,B07A1C,B8863B,B8892E,C97F0A,C9962F,C9973F,C9A04F,C9A14E,C9A24D,C9A464,C9AA72,CDEFE0,D2B37A,D5BC8A,D5E8DE,D9B15C,E0912B,E3B25A,E6BC63,E6C377,E8C77A,E9C77A,E9F3EE,EBDDB6,F0B254,F0D48C,F0D48E,F1D58F,F2A71B,F3E2B5,F3E6C4'/*L*/;
  /* h,s,l: اللونُ العميق؛ a,as: اللونُ الدافئ؛ bg/card: خلفيّةُ «أبيض لطيف» وبطاقاتُها */
  var T={
    night: {name:'أزرق ليليّ وذهبيّ',    h:214,s:.82,l:1.06,a:40,as:.95,bg:'#F3F3F1',card:'#FBFBF9',n:['#0C1626','#142238','#1B2D48']},
    petrol:{name:'بحريّ غامق ونحاسيّ',  h:190,s:.95,l:.98, a:22,as:.92,bg:'#F1F3F1',card:'#FAFBF8',n:['#08191E','#10272E','#17343C']},
    clay:  {name:'طينيّ وعسليّ',         h:16, hl:26,s:.68,l:.98, a:42,as:1,  bg:'#F7F0E6',card:'#FCF8F1',n:['#1D120C','#2B1C14','#38261B']},
    /* كريميٌّ ورديّ (طلبُ فريد، 23 ديسمبر 2026): الترويساتُ فاتحةٌ بكتابةٍ بنّيّة وخيطٍ من ثلاثة ألوان (band)، وفي الليل بنّيّة كالكاكاو */
    cream: {name:'كريميّ وورديّ',         h:17, hl:352,s:.34,l:1,   a:354,as:.62,bg:'#F5EDE4',card:'#FFF9F5',n:['#1C1412','#2A1F1B','#382A25'],z:'cream',band:1,q:1,c1:'#F3DFD8',c2:'#C4838B'},
    cocoa: {name:'كاكاو وورديّ',          h:17, hl:352,s:.34,l:1,   a:354,as:.62,bg:'#F5EDE4',card:'#FFF9F5',n:['#1C1412','#2A1F1B','#382A25'],z:'cream',q:1}
  };
  /* n: «ليلٌ هادئ» — ليلٌ عميقٌ بمسحةٍ من لون التطبيق: الخلفيّة والبطاقة والبطاقة الثانية (وللزمرّديّ في الأنماط نفسِها) */
  var N0='#0B1D18';
  var ORDER=['emerald','night','petrol','clay','cream','cocoa'];
  function hsl(r,g,b){ r/=255;g/=255;b/=255; var M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m; if(!d) return [0,0,l];
    var s=d/(1-Math.abs(2*l-1)), h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4; return [(h*60+360)%360,s,l]; }
  function rgb(h,s,l){ var a=s*Math.min(l,1-l), f=function(n){ var k=(n+h/30)%12; return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))); }; return [f(0),f(8),f(4)]; }
  function lum(c){ var f=function(v){ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }; return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]); }
  /* fam: ‎g‎ زمرّديّ، ‎y‎ ذهبيّ، ‎''‎ ليس من ألوان الهويّة */
  function fam(c){ var x=hsl(c[0],c[1],c[2]); if(x[0]>=120&&x[0]<=178&&x[1]>.12) return 'g'; if(x[0]>=30&&x[0]<=50&&x[1]>.3&&x[2]<.88&&x[2]>.1) return 'y'; return ''; }
  function map(t,c){ var k=fam(c); if(!k) return c; var x=hsl(c[0],c[1],c[2]), Y=lum(c), h, s, l=x[2], lo, hi, i, o;
    if(k==='g'){ h=((l>=.42&&t.hl||t.h)+(Math.max(145,x[0])-161)*.3+360)%360; s=Math.min(1,x[1]*t.s); if(l<.42) l*=t.l; } else { h=(t.a+(x[0]-40)*.5+360)%360; s=Math.min(1,x[1]*t.as); }
    o=rgb(h,s,l);
    /* الداكنُ (كتابةٌ على فاتح أو أرضيّةٌ لكتابةٍ بيضاء): لا يفتح عن أصله؛ والفاتحُ (كتابةٌ على داكن): لا يغمق عنه إلا يسيرًا */
    if(x[2]<.42 ? lum(o)>Y : lum(o)<Y*(k==='y'?.85:1)){ var y=x[2]<.42?Y:Y*(k==='y'?.85:1); lo=0; hi=1; for(i=0;i<18;i++){ l=(lo+hi)/2; if(lum(rgb(h,s,l))>y) hi=l; else lo=l; } o=rgb(h,s,x[2]<.42?lo:hi); }
    return o; }
  function px(h){ h=h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
  function hex(c){ return '#'+c.map(function(v){ return ('0'+v.toString(16)).slice(-2); }).join('').toUpperCase(); }
  var cur='emerald', st=null, root=document.documentElement;
  var PIN='#wird-body,.wird-text,.as-aya';
  function css(id){ var t=T[id]; if(!t) return ''; var v='',p='';
    L.split(',').forEach(function(x){ if(!x) return; var o=map(t,px(x)); v+='--c-'+x+':'+hex(o)+';--n-'+x+':'+o.join(',')+';'; p+='--c-'+x+':initial;--n-'+x+':initial;'; });
    return ':root{'+v+'--zl:url(icons/zellige-'+(t.z||id)+'.webp);}\n'
      +'html:root[data-bg="white"][data-bgs="soft"][data-theme]{--bg:'+t.bg+';--group:'+t.bg+';--card:'+t.card+';--card-2:'+t.card+';--blur:rgba('+px(t.bg).join(',')+',.84);}\n'
      +'html:root[data-bg="dark"][data-bgs="deep"][data-theme]{--bg:'+t.n[0]+';--group:'+t.n[0]+';--card:'+t.n[1]+';--card-2:'+t.n[2]+';--blur:rgba('+px(t.n[0]).join(',')+',.84);}\n'
      +(t.q?whole():':is('+PIN+'){'+p+'--accent:#0B5742;--accent-2:#08463A;--accent-bg:rgba(11,87,66,.10);--accent-txt:#08463A;--c-repeat:#A8741A;--c-repeat-bg:rgba(168,116,26,.12);--qnum:#A8741A;--tab-on-bg:rgba(47,158,68,.14);}\n'
      +'html[data-bg="dark"] :is('+PIN+'){--accent:#34C77B;--accent-bg:rgba(52,199,123,.16);--accent-txt:#34C77B;--c-repeat:#E3B25A;--c-repeat-bg:rgba(227,178,90,.14);--qnum:#E3B25A;--tab-on-bg:rgba(52,199,123,.18);}')+(t.z==='cream'?'\nhtml:root .quick-pop #qp-share{background:#A05560;box-shadow:none;}':'')+(t.band?band():''); }
  /* q: «التطبيقُ كلُّه» (طلبُ فريد، 23 ديسمبر 2026): مع «كريميّ وورديّ» و«كاكاو وورديّ» وحدَهما يتبع الثيمَ لونُ كتابة القرآن وأرقامُ الآيات والعلامتان وأيقوناتُ الأقسام.
     ألوانٌ فقط: لا حرفَ ولا تشكيلَ ولا خطَّ ولا حجمَ ولا شكلَ يتغيّر. ومن اختار للقرآن الأزرقَ أو البنّيَّ أو الأسودَ يبقى على اختياره */
  function whole(){
    var K=function(l){ return l.map(function(h,i){ return '--k'+(i+1)+':'+h+';--k'+(i+1)+'b:rgba('+px(h).join(',')+',.15);'; }).join(''); };
    return 'html:root{--qok:#6F9E7A;--qokt:#4B7257;--qc-g3:#4B7257;--qc-g4:#7A3B46;--qc-g5:#4A2F26;--hm-gold:#9A6212;--text:#33261F;--text-2:rgba(51,38,31,.78);--text-3:rgba(51,38,31,.66);'
      +K(['#4F7A5C','#A06A18','#7A5C6E','#B0563F','#8E4450','#47786A','#A85868','#86644A'])+'}\n'
      +'html:root[data-bg="dark"]{--qokt:#A8BFA0;--tu1:#74645E;--tu2:#3A2E29;--tu3:#17110F;--qf1:#30241F;--qf2:#231A17;--qf3:#17110F;--qc-g3:#A8BFA0;--qc-g4:#E0A7AF;--qc-g5:#D2AC9E;--hm-gold:#DCA954;--text:#EDE2D8;--text-2:rgba(237,226,216,.75);--text-3:rgba(237,226,216,.6);'
      +'--nq-fill:rgba(196,131,139,.18);--nq-edge:rgba(219,168,176,.5);--nq-ink:#E3BFC4;--nq-line:rgba(196,131,139,.4);--nq-text:#D9A6AD;--nq-mark:#C98A93;'
      +K(['#A8BFA0','#DCA954','#C9A9BC','#E8B4A8','#DBA8B0','#9CC4B4','#E39AA4','#D4A574'])+'}\n'
      +'html:root:not([data-bg="dark"]) :is('+PIN+'){--c-repeat:#A8606B;--qnum:#A8606B;--c-repeat-bg:rgba(168,96,107,.14);}\n'
      +'html:root{--qtext:#4A2F26;}\nhtml:root[data-bg="dark"]{--qtext:#D2AC9E;}'; }
  /* الترويسةُ الفاتحة: تُعاد فيها ألوانُ التدرّج نفسُها، والكتابةُ بنّيّةٌ وثانويّتُها ورديّةٌ غامقة. لا تعمل في الوضع الليليّ */
  function band(){ var P='html:root:not([data-bg="dark"]) ', a=function(l,x){ return l.map(function(q){ return P+q+(x||''); }).join(','); },
      H=[':is(#s-adhan,#s-azkar,#s-listen,#s-settings,#s-tasbih) .head','.tl-top','.dr-head','.hero','.onb .onb-hd'],
      W=['.adh-tour .at-head','.azs .azs-head','.rs-head','.quick-pop .qp-head','.install-sheet .ish-top','.sura-sheet-head','.vid-head','.mzp-sh .hd'], A=H.concat(W),
      G='linear-gradient(90deg,#C4838B 0 33.3%,#A8BFA0 33.3% 66.6%,#DCA954 66.6%)';
    return '\n'+a(A)+'{--c-0E6B52:#FCF5F0;--c-0A5441:#F7EAE4;--c-063D30:#F1E4D9;color:#3D2E24!important;}\n'
      +a(A,' :not(.azs-pm,.azs-pm *)')+'{color:#3D2E24!important;text-shadow:none!important;}\n'
      +a(A,' :is(p,small,.sub,.date,.gh-ic,.onb-ht span,#adh-date,#adh-date *,.dr-sub,.ish-sub,.qp-sub)')+'{color:#8E4450!important;}\n'
      +a(A,' :is(button:not(.langs button,.qp-riw button),.back,.hback,.hd-back,.langs,.qp-riw)')+'{background:rgba(196,131,139,.20)!important;border-color:rgba(142,68,80,.30)!important;}\n'
      +a(['.azs .azs-bar'])+'{background:rgba(61,46,36,.14);}\n'
      +a(H,'::after')+'{height:4px;background:'+G+';}\n'+P+'#s-adhan .head::after{display:none;}\n'
      +a(['.hero','.dr-head'],'::before')+'{opacity:.55;}\n'+a([H[0],'.onb .onb-hd'],'::before')+'{opacity:.8;}\n'
      +a(W)+'{border-bottom:4px solid transparent;border-image:'+G+' 1;}'; }
  function set(id){ id=T[id]?id:'emerald'; cur=id;
    if(id==='emerald'){ root.removeAttribute('data-theme'); if(st){ st.remove(); st=null; } return; }
    root.setAttribute('data-theme',id);
    if(!st){ st=document.createElement('style'); st.id='theme-css'; (document.head||root).appendChild(st); }
    st.textContent=css(id); }
  window.TH={ set:set, get:function(){ return cur; },
    /* لونٌ يُستعمل في رسمٍ (canvas) لا في الأنماط */
    c:function(h){ return cur==='emerald'?h:hex(map(T[cur],px(h))); },
    zl:function(){ return cur==='emerald'?'icons/drawer-zellige.webp':'icons/zellige-'+(T[cur].z||cur)+'.webp'; },
    /* هل يتبع القرآنُ وبقيّةُ الرسوم هذا اللونَ؟ */
    q:function(){ return cur!=='emerald'&&!!T[cur].q; },
    bg:function(){ return cur==='emerald'?'':T[cur].bg; },
    deep:function(){ return cur==='emerald'?N0:T[cur].n[0]; },
    list:function(){ return ORDER.map(function(id){ var t=T[id]; return {id:id,name:t?t.name:'زمرّديّ وذهبيّ',c1:t?t.c1||hex(map(t,px('0A5441'))):'#0A5441',c2:t?t.c2||hex(map(t,px('D9B15C'))):'#D9B15C'}; }); },
    _map:function(id,h){ return T[id]?hex(map(T[id],px(h))):h; }, _fam:function(h){ return fam(px(h)); } };
  try{ set((JSON.parse(localStorage.getItem('az_settings')||'{}')||{}).theme); }catch(e){}
  /* شريطُ المتصفّح في الصفحات المستقلّة بلون الترويسة */
  if(cur!=='emerald'){ var m=document.querySelector('meta[name=theme-color]'); if(m&&/^#0A5441$/i.test(m.content)) m.content=T[cur].band&&!/^(dark|deep)$/.test((JSON.parse(localStorage.getItem('az_settings')||'{}')||{}).bg)?'#FCF5F0':window.TH.c('#0A5441'); }
})();
