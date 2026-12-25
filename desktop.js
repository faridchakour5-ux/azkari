/* «صلاتي» على الحاسوب (طلبُ فريد، 25 ديسمبر 2026): يُحمَّل من app.js مع desktop.css على شاشةٍ عريضةٍ وبفأرةٍ فقط.
   لا يُعيد كتابةَ أيّ صفحة: يضع العناصرَ نفسَها في أعمدة، ويُثبّت القائمةَ الجانبيّة، ويردّ كلَّ شيءٍ إلى مكانه إن ضاقت النافذة. */
(function(){
  const D=window.__dr, $1=(s,r)=>(r||document).querySelector(s); if(!D) return;
  const dr=$1('#drawer'), back=[];
  const box=cls=>{ const e=document.createElement('div'); e.className=cls; return e; };
  /* ينقل العناصرَ ويترك مكانَ كلٍّ منها علامةً ليعود إليه */
  const move=(to,els)=>els.filter(Boolean).forEach(e=>{ const m=document.createComment('pc'); e.before(m); back.push([m,e]); to.appendChild(e); });
  const cols=(at,cls,a,b)=>{ const g=box('pc-cols '+cls), A=box(cls==='pc-azkar'?'pc-side':'pc-main'), B=box(cls==='pc-listen'?'pc-side':cls==='pc-azkar'?'pc-main':'pc-col2'); at.before(g); g.append(A,B); move(A,a); move(B,b); made.push(g); return g; };
  let made=[];
  const kids=(id,sels)=>sels.map(s=>$1('#'+id+' > '+s));

  function layout(){
    /* الأذان */
    const A=$1('#s-adhan'), pb=$1('#prayer-bar');
    const g1=cols(kids('s-adhan',['#loc-btn'])[0]||pb,'pc-adhan',kids('s-adhan',['#loc-btn','#city-btn','#adh-since','#prayer-bar','#adh-ramadan','#adh-live','#pt-note']),kids('s-adhan',['#adh-qibla','#adh-qb']));
    const ph=box('pc-phone'); ph.innerHTML='<span class="q" aria-hidden="true">'+qrSvg(104)+'</span><span><b>الأذانُ بصوته على هاتفك</b><small>امسح الرمزَ بهاتفك، وحمِّل التطبيقَ من Google Play. مجّانيٌّ وبلا إعلانات.</small><a href="'+PLAY_URL+'" target="_blank" rel="noopener">'+playLogoSvg(18)+'<span>افتح صفحةَ التطبيق</span></a></span>';
    g1.firstChild.appendChild(ph);
    const gt=[...A.querySelectorAll(':scope > .gtitle')], gr=[...A.querySelectorAll(':scope > .group')];
    if(gt.length===3 && gr.length===2) cols(gt[1],'pc-adhan2',[gt[1],gr[0]],[gt[2],gr[1],$1('#pt-set-note')]);
    /* الاستماع */
    const L=cols($1('#listen-list'),'pc-listen',[$1('#listen-list')],[$1('#reciter-player'),$1('#reciter-actions'),$1('#rr-wrap')]);
    const rb=$1('#reciter-box'), ls=()=>L.classList.toggle('one', rb.style.display==='none'); ls();
    const mo=new MutationObserver(ls); mo.observe(rb,{attributes:true,attributeFilter:['style']}); undo.push(()=>mo.disconnect());
    const ch=$1('#reciter-chips'), w=box('pc-chips'); ch.before(w); move(w,[ch]); made.push(w);
    [['r','M9 5l7 7-7 7',1],['l','M15 5l-7 7 7 7',-1]].forEach(a=>{ const b=document.createElement('button'); b.type='button'; b.className='pc-arr '+a[0]; b.setAttribute('aria-label',a[2]>0?'القرّاءُ السابقون':'قرّاءٌ آخرون'); b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+a[1]+'"/></svg>'; b.onclick=()=>ch.scrollBy({left:a[2]*ch.clientWidth*.8,behavior:'smooth'}); w.appendChild(b); });
    /* الأذكار */
    cols($1('#s-azkar > .az-quick'),'pc-azkar',kids('s-azkar',['.az-quick','#time-seg']),kids('s-azkar',['#inst-row','#azs-row','#az-scope','.progressbar','.pg-line','#pg-time','#az-list','#azs-auto']));
    /* المسبحة */
    const T=$1('#tasbih-wrap'), a=box('pc-main'), b=box('pc-col2'), t=[...T.children]; T.append(a,b); made.push(a,b);
    move(a,t.filter(e=>e.matches('.counter,.tsb-tools,.tsb-stats,.tap-hint'))); move(b,t.filter(e=>e.matches('.tsb-card,.tsb-recent')));
  }

  /* فهرسُ السور بجانب المصحف: يفتح السورةَ بالدالّة نفسِها التي في قائمة السور */
  let idx=null;
  function suras(){
    if(!idx){ idx=document.createElement('aside'); idx.className='pc-suras'; idx.setAttribute('aria-label','فهرس السور'); idx.innerHTML='<h2>فهرس السور</h2><input type="search" placeholder="اسم السورة أو رقمها" aria-label="اسم السورة أو رقمها"><div lang="ar" data-noi18n></div>'; document.body.appendChild(idx);
      idx.querySelector('input').addEventListener('input',e=>{ const q=normName(e.target.value); idx.querySelectorAll('button').forEach(b=>{ b.hidden=!!q && !b.dataset.k.includes(q); b.style.display=b.hidden?'none':''; }); });
      idx.addEventListener('click',e=>{ const b=e.target.closest('button'); if(b && WIRD.sur[+b.dataset.i]) commitMushafJump(+b.dataset.i, WIRD.sur[+b.dataset.i].i); }); }
    const l=idx.querySelector('div');
    if(!l.firstChild && typeof WIRD!=='undefined' && WIRD && WIRD.sur && WIRD.sur.length>=114) l.innerHTML=WIRD.sur.map((s,i)=>'<button type="button" data-i="'+i+'" data-k="'+(i+1)+' '+normName(s.n)+'"><i>'+(i+1)+'</i><span>'+s.n+'</span></button>').join('');
    if(!l.firstChild) return;
    const si=currentSuraFromScroll(), b=l.children[si]; if(!b || b.classList.contains('on')) return;
    l.querySelectorAll('.on').forEach(x=>x.classList.remove('on')); b.classList.add('on');
    const r=b.offsetTop-l.offsetTop; if(r<l.scrollTop || r>l.scrollTop+l.clientHeight-50) l.scrollTop=r-l.clientHeight/2;
  }
  const normName=s=>String(s).replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim();

  /* أيُّ صفٍّ في القائمة هو الجاري الآن (الأداةُ المفتوحةُ أوّلًا، ثم قسمُ الاستماع والأذكار) */
  function key(){
    try{ if(window.SalTools && SalTools.isOpen()){ const p=SalTools.snap().p; return ({rem:'bell'})[p]||p; } }catch(e){}
    const k=D.cur();
    if(k==='listen' && __listenCat && __listenCat!=='quran') return __listenCat;
    if(k==='azkar' && currentTab==='wasaya') return 'wasaya';
    if(k==='wird') return settings.riwaya==='warsh'?'wirdw':nstWant()?'wirdn':tjOn()?'wirdt':'wirdh';
    return k;
  }
  function sync(){
    if(!PC.on) return;
    const n=$1('#dr-np'), t=D.np(); if(n && n.__t!==t){ n.__t=t; n.innerHTML=t; }
    const k=key(), on=[...dr.querySelectorAll('.dr-i.on')];
    if(on.length!==1 || on[0].dataset.a!==k) dr.querySelectorAll('.dr-i').forEach(b=>{ const y=b.dataset.a===k; b.classList.toggle('on',y); if(y) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
    if(document.body.classList.contains('qr-wird')) suras();
    if($1('#s-settings').classList.contains('active') && !$1('#set-list .set-sec.open')) setOpen('quran');
  }
  let undo=[], tm=0;
  const later=()=>{ setTimeout(sync,40); setTimeout(sync,400); };
  let st=0; const onScroll=()=>{ if(!st) st=setTimeout(()=>{ st=0; if(document.body.classList.contains('qr-wird')) suras(); },250); };
  /* لوحةُ المفاتيح: Esc يُغلق النافذةَ المفتوحة، والأسهمُ والمسافةُ في العرض المتتالي، والمسافةُ تعدّ في المسبحة */
  const onKey=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||''))) return;
    if(e.key==='Escape'){ if(closeTopLayer()) return; if(__azs){ azsClose(); return; } if(window.SalTools && SalTools.isOpen()) SalTools.back(); later(); return; }
    if(__azs){ const n=$1('#az-slide .azs-next'), p=$1('#az-slide .azs-prev'); if(e.key==='ArrowLeft'&&n) n.click(); else if(e.key==='ArrowRight'&&p) p.click(); else if(e.key===' '){ e.preventDefault(); azsTap(); } return; }
    if(e.key===' ' && e.target===document.body && $1('#s-tasbih').classList.contains('active') && navMode()==='tasbih' && !(window.SalTools&&SalTools.isOpen())){ e.preventDefault(); $1('#tapzone').click(); }
  };
  function on(){
    if(PC.on) return; PC.on=true; if(document.body.classList.contains('dr-open')) D.close();
    layout(); D.render(); dr.setAttribute('role','navigation'); dr.removeAttribute('aria-modal'); dr.setAttribute('aria-hidden','false');
    document.addEventListener('click',later,true); window.addEventListener('scroll',onScroll,{passive:true}); document.addEventListener('keydown',onKey); window.addEventListener('popstate',later);
    const tb=new MutationObserver(later); tb.observe($1('.tabbar'),{attributes:true,attributeFilter:['class'],subtree:true}); undo.push(()=>tb.disconnect());   // أيُّ انتقالٍ برمجيّ
    tm=setInterval(sync,20000); later();
    try{ azGridSync(false); rcStick(); }catch(e){}
  }
  function off(){
    if(!PC.on) return; PC.on=false; clearInterval(tm); undo.forEach(f=>f()); undo=[];
    back.reverse().forEach(([m,e])=>m.replaceWith(e)); back.length=0; made.forEach(g=>g.remove()); made=[];
    document.removeEventListener('click',later,true); window.removeEventListener('scroll',onScroll); document.removeEventListener('keydown',onKey); window.removeEventListener('popstate',later);
    dr.setAttribute('role','dialog'); dr.setAttribute('aria-modal','true'); dr.setAttribute('aria-hidden','true'); if(idx){ idx.remove(); idx=null; }
    try{ hdBackSync(); rcStick(); }catch(e){}
  }
  PC.set=v=>v?on():off(); PC.set(PC.mq.matches);
})();
