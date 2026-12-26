/* ===== PDF للصفحات المستقلّة (الوقف والابتداء، أبواب الخير، الأحاديث القدسية، التجويد) — أمرُ فريد، 6 ديسمبر 2026 =====
   يُضيف زرَّ «PDF» في الترويسة الخضراء، ويصنع ملفًّا من محتوى الصفحة الظاهر الآن (main + ذيل QR):
   صورةٌ دقيقةٌ للمحتوى بخطوطه المضمَّنة، تُقطَع صفحاتٍ A4 بين البطاقات (لا في وسطها)، ولكلّ صفحةٍ شريطٌ أخضرُ بخطٍّ ذهبيّ.
   ويجعل «العودة» رجوعًا في السجلّ إن جاء المستخدم من التطبيق (فيبقى حيث كان). لا يمسّ نصَّ القرآن. */
(function(){
  'use strict';
  const $=s=>document.querySelector(s);
  const lang=()=>(document.documentElement.lang||'ar').slice(0,2);
  const L={ ar:{btn:'PDF', wait:'…جارٍ تجهيز ملفّ PDF', fail:'تعذّر إنشاء PDF', saved:'حُفظ ملفّ PDF', page:(a,b)=>'صفحة '+a+' من '+b},
            fr:{btn:'PDF', wait:'Préparation du PDF…', fail:'Impossible de créer le PDF', saved:'PDF enregistré', page:(a,b)=>'Page '+a+' / '+b},
            en:{btn:'PDF', wait:'Preparing the PDF…', fail:'Could not create the PDF', saved:'PDF saved', page:(a,b)=>'Page '+a+' of '+b} };
  const T=()=>L[lang()]||L.ar;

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
  function toast(m, ms){
    let t=$('#pp-toast'); if(!t){ t=document.createElement('div'); t.id='pp-toast';
      t.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:99;background:rgba(20,20,20,.88);color:#fff;padding:10px 16px;border-radius:14px;font:600 14px PlexAr,sans-serif;max-width:86vw;text-align:center;transition:opacity .25s;opacity:0;pointer-events:none';
      document.body.appendChild(t); }
    t.textContent=m; t.style.opacity='1'; clearTimeout(t._h); t._h=setTimeout(()=>{ t.style.opacity='0'; }, ms||2600);
  }

  /* الخطوطُ داخل صورة SVG لا تُحمَّل من روابط؛ فتُضمَّن data:URL */
  async function dataUrl(u){ const r=await fetch(u); if(!r.ok) throw new Error(u); const b=await r.blob();
    return await new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(fr.result); fr.onerror=rej; fr.readAsDataURL(b); }); }
  let cssCache=null; addEventListener('resize',()=>{ cssCache=null; });
  async function pageCss(){
    if(cssCache) return cssCache;
    let css='', faces=[];
    for(const sh of Array.from(document.styleSheets)){
      let rules=null; try{ rules=sh.cssRules; }catch(e){ continue; } if(!rules) continue;
      for(const r of Array.from(rules)){
        if(r.type===5){ if(!/AmiriT/.test(r.cssText)) faces.push(r); continue; }   // خطُّ عنوان الصفحة ليس في الملفّ
        try{ css+=r.cssText+'\n'; }catch(e){}
      }
    }
    const seen={}; let fcss='';
    for(const f of faces){
      const m=/url\(["']?([^"')]+)["']?\)/.exec(f.style.getPropertyValue('src')||f.cssText); if(!m) continue;
      try{ if(!seen[m[1]]) seen[m[1]]=await dataUrl(m[1]); fcss+=f.cssText.replace(m[0],'url('+seen[m[1]]+')')+'\n'; }catch(e){}
    }
    /* vw داخل الصورة من عرض الصورة لا من عرض الشاشة: يُحوَّل إلى بكسل الشاشة، وإلّا كبر الخطُّ فيها وقُطع آخرُ الملفّ (رمزُ QR) */
    css=css.replace(/(\d*\.?\d+)vw\b/g,(m,n)=>(n*innerWidth/100).toFixed(3)+'px');
    return (cssCache=fcss+css);   // ترتيبُ @font-face كما في الصفحة: الأخيرُ يغلب (الأرقام واللاتينيّة)
  }

  /* مواضعُ القطع: «نظيفٌ» بين الصناديق، و«ليّنٌ» أسفلَ أيّ كتلة؛ ولا قطعَ بعد عنوان */
  function breaks(el, H){
    const top=el.getBoundingClientRect().top, boxes=[], cand=[];
    el.querySelectorAll('*').forEach(n=>{
      let cs; try{ cs=getComputedStyle(n); }catch(e){ return; }
      if(cs.display==='inline'||cs.display==='none'||cs.display==='contents'||cs.position==='absolute') return;
      const r=n.getBoundingClientRect(); if(r.height<6) return;
      const t=r.top-top, b=r.bottom-top;
      const bg=cs.backgroundColor, hasBg=bg && bg!=='transparent' && !/rgba\(\d+, \d+, \d+, 0\)/.test(bg);
      const hasBd=['Top','Bottom','Left','Right'].some(k=>parseFloat(cs['border'+k+'Width'])>0 && cs['border'+k+'Style']!=='none');
      if((hasBg||hasBd) && (b-t)<H*0.92) boxes.push([t,b]);
      const head=/^H[1-6]$/.test(n.tagName) || ((parseInt(cs.fontWeight,10)||400)>=700 && (b-t)<48 && !hasBd && n.children.length<=2);
      cand.push({y:Math.round(b+Math.max(0,Math.min(14,parseFloat(cs.marginBottom)||0))/2), head});
    });
    const heads=new Set(cand.filter(c=>c.head).map(c=>c.y));
    const uniq=[...new Set(cand.map(c=>c.y))].filter(y=>!heads.has(y)).sort((a,b)=>a-b);
    const inBox=y=>boxes.some(([t,b])=>t<y-1 && b>y+1);
    return { clean:uniq.filter(y=>!inBox(y)), soft:uniq };
  }

  async function snapshot(root){
    const css=await pageCss(); await logoReady();
    const W=620;
    const wrap=document.createElement('div');
    wrap.setAttribute('dir', document.documentElement.dir||'rtl');
    wrap.className='pp-shot';
    const bg=getComputedStyle(document.body).backgroundColor||'#EFE6D4';
    wrap.style.cssText='position:fixed;top:0;left:-30000px;width:'+W+'px;padding:18px 14px 10px;box-sizing:border-box;background:'+bg+';color:'+getComputedStyle(document.body).color+';font-family:'+getComputedStyle(document.body).fontFamily.replace(/"/g,"'")+';line-height:1.85;-webkit-font-smoothing:antialiased;';   // داخل SVG لا body: يُنسخ خطُّه وارتفاعُ سطره
    /* متغيّراتُ الألوان معرَّفةٌ على <html> (وتتغيّر بالثيم)؛ تُنسخ إلى الجذر فتبقى داخل الصورة */
    { const rs=getComputedStyle(document.documentElement); let v=''; for(let i=0;i<rs.length;i++){ const k=rs[i]; if(k.startsWith('--')) v+=k+':'+rs.getPropertyValue(k)+';'; } wrap.style.cssText+=v; }
    const main=root||$('main'); if(!main) throw new Error('no main');
    const c=main.cloneNode(true);
    if(root) c.classList.add('open');
    c.querySelectorAll('input,.srch,.act,.pills,[role="tablist"],.pp-btn,.pp-one,.pp-row,audio,video,script,.prog').forEach(x=>x.remove());
    /* أزرارُ الأفعال القصيرة (نسخ، استمع، ردِّد وقارِن…) تُحذف؛ وما بقي من أزرار (رؤوسُ الأبواب) يصير كتلةً عاديّة */
    c.querySelectorAll('button, a').forEach(x=>{ if((x.textContent||'').trim().length<=14) x.remove(); });
    { const orig=[...main.querySelectorAll('button')].filter(x=>!x.classList.contains('pp-one') && (x.textContent||'').trim().length>14);
      c.querySelectorAll('button').forEach((x,i)=>{ const d=document.createElement('div'); d.className=x.className; d.innerHTML=x.innerHTML;
        const o=orig[i]; if(o){ const cs=getComputedStyle(o); ['display','align-items','justify-content','flex-direction','gap','padding','width','box-sizing','text-align','color','font-size','font-weight'].forEach(k=>d.style.setProperty(k, cs.getPropertyValue(k))); }
        x.replaceWith(d); }); }
    c.querySelectorAll('.door').forEach(x=>x.classList.add('open'));   // أبوابُ الخير كلُّها مفتوحة
    c.querySelectorAll('.chev').forEach(x=>x.remove());
    c.querySelectorAll('[hidden]').forEach(x=>{ if(x.closest('.pane')===x) x.remove(); });
    wrap.appendChild(c);
    const q=$('.qrf'); if(q) wrap.appendChild(q.cloneNode(true));
    document.body.appendChild(wrap);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const H=wrap.offsetHeight;
    const br=breaks(wrap, H);
    wrap.style.left='0'; wrap.style.position='static'; wrap.style.top='';
    const xml=new XMLSerializer().serializeToString(wrap);
    wrap.remove();
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><defs><style type="text/css"><![CDATA['+css+']]></style></defs>'+
      '<foreignObject x="0" y="0" width="'+W+'" height="'+H+'">'+xml+'</foreignObject></svg>';
    const img=new Image(); img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg); await img.decode(); await svgSettled(img,W,H);
    let S=2.6; while(S>1 && W*S*H*S>15e6) S-=0.3;
    const cv=document.createElement('canvas'); cv.width=Math.round(W*S); cv.height=Math.round(H*S);
    const g=cv.getContext('2d'); g.scale(S,S); g.fillStyle=bg; g.fillRect(0,0,W,H); g.drawImage(img,0,0,W,H);
    return { cv, S, bg, clean:br.clean.map(y=>Math.round(y*S)), soft:br.soft.map(y=>Math.round(y*S)) };
  }

  /* شعارُ صلاتي في شريط كلّ صفحة (طلبُ فريد، 26 ديسمبر 2026) */
  let LOGO=null;
  async function logoReady(){ if(LOGO) return; try{ const im=new Image(); im.src='icons/icon-192.png'; await im.decode(); LOGO=im; }catch(e){} }

  function pages(sh, title){
    const cv=sh.cv, W=cv.width, H=cv.height, S=W/620;
    const pageH=Math.floor(W*297/210)-2, HEAD=Math.round(44*S), FOOT=Math.round(30*S), GAP=Math.round(10*S), bodyH=pageH-HEAD-FOOT-GAP;
    const pick=(a,lo,hi)=>{ let v=-1; for(const q of a){ if(q>lo && q<=hi) v=q; } return v; };
    const cuts=[]; let y=0;
    while(y<H && cuts.length<60){
      let end=Math.min(y+bodyH,H);
      if(end<H){ let c=pick(sh.clean,y+bodyH*0.5,end); if(c<0) c=pick(sh.soft,y+bodyH*0.6,end); if(c>0) end=c; }
      cuts.push([y,end]); y=end;
    }
    const out=[], PAD=Math.round(22*S);
    cuts.forEach(([a,z],i)=>{
      const c2=document.createElement('canvas'); c2.width=W; c2.height=pageH; const g=c2.getContext('2d');
      g.fillStyle=sh.bg; g.fillRect(0,0,W,pageH);
      g.drawImage(cv,0,a,W,z-a,0,HEAD+GAP,W,z-a);
      const th=h=>window.TH?TH.c(h):h, gr=g.createLinearGradient(0,0,W*0.6,HEAD); gr.addColorStop(0,th('#0E6B52')); gr.addColorStop(.48,th('#0A5441')); gr.addColorStop(1,th('#063D30'));
      g.fillStyle=gr; g.fillRect(0,0,W,HEAD); g.fillStyle=th('#D9B15C'); g.fillRect(0,HEAD-Math.round(2*S),W,Math.round(2*S));
      g.direction='rtl'; g.textBaseline='alphabetic';
      g.font='700 '+Math.round(14*S)+"px 'PlexAr',sans-serif"; g.textAlign='right'; g.fillStyle='#FBF3DF';
      let lx=W-PAD;
      if(LOGO){ const q=Math.round(32*S), x=W-PAD-q, y=Math.round((HEAD-2*S-q)/2), r=q*.26; lx=x-Math.round(9*S);
        g.save(); g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+q,y,x+q,y+q,r); g.arcTo(x+q,y+q,x,y+q,r); g.arcTo(x,y+q,x,y,r); g.arcTo(x,y,x+q,y,r); g.closePath();
        g.save(); g.clip(); g.drawImage(LOGO,x,y,q,q); g.restore(); g.strokeStyle=th('#D9B15C'); g.lineWidth=Math.max(1,S); g.stroke(); g.restore(); }
      g.fillText('صلاتي salatee', lx, HEAD-Math.round(15*S));
      if(title){ g.font='500 '+Math.round(12*S)+"px 'PlexAr',sans-serif"; g.textAlign='left'; g.fillStyle='rgba(251,243,223,.82)';
        let tt=title; while(tt.length>4 && g.measureText(tt).width>W*0.55) tt=tt.slice(0,-2); g.fillText(tt+(tt!==title?'…':''), PAD, HEAD-Math.round(15*S)); }
      if(cuts.length>1){ g.font='600 '+Math.round(11*S)+"px 'PlexAr',sans-serif"; g.textAlign='center'; g.fillStyle='rgba(0,0,0,.45)';
        g.fillText(T().page(i+1,cuts.length), W/2, pageH-Math.round(11*S)); }
      out.push(c2.toDataURL('image/jpeg',0.92));
    });
    return out;
  }

  function pdfBlob(jpegs){
    const enc=new TextEncoder(), chunks=[], offs=[]; let len=0;
    const put=u=>{ chunks.push(u); len+=u.length; }, str=t=>put(enc.encode(t));
    const n=jpegs.length, PW=595.28, PH=841.89;
    str('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const obj=(id,b)=>{ offs[id]=len; str(id+' 0 obj\n'+b+'\nendobj\n'); };
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Count '+n+' /Kids ['+jpegs.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
    jpegs.forEach((u,i)=>{
      const bin=atob(u.split(',')[1]), img=new Uint8Array(bin.length); for(let k=0;k<bin.length;k++) img[k]=bin.charCodeAt(k);
      let w=0,h=0; for(let k=2;k<img.length-9;){ if(img[k]!==0xFF){k++;continue;} const m=img[k+1]; if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC){ h=(img[k+5]<<8)|img[k+6]; w=(img[k+7]<<8)|img[k+8]; break; } k+=2+((img[k+2]<<8)|img[k+3]); }
      const pid=3+i*3, cid=pid+1, iid=pid+2, ct='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q';
      obj(pid,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 '+iid+' 0 R >> >> /Contents '+cid+' 0 R >>');
      obj(cid,'<< /Length '+ct.length+' >>\nstream\n'+ct+'\nendstream');
      offs[iid]=len; str(iid+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>\nstream\n');
      put(img); str('\nendstream\nendobj\n');
    });
    const total=3+n*3, xref=len; let x='xref\n0 '+total+'\n0000000000 65535 f \n';
    for(let id=1;id<total;id++) x+=String(offs[id]).padStart(10,'0')+' 00000 n \n';
    str(x+'trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }

  async function share(file){
    const P=(window.Capacitor && Capacitor.Plugins)||{};
    if(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && P.Filesystem && P.Share){
      const b64=await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(String(r.result).split(',')[1]); r.onerror=rej; r.readAsDataURL(file); });
      const w=await P.Filesystem.writeFile({ path:file.name, data:b64, directory:'CACHE' });
      await P.Share.share({ title:file.name, files:[w.uri], dialogTitle:'PDF' }); return;
    }
    try{ if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file]}); return; } }catch(e){ if(e && e.name==='AbortError') return; }
    const u=URL.createObjectURL(file), a=document.createElement('a'); a.href=u; a.download=file.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),5000); toast(T().saved);
  }

  let busy=false;
  async function make(){
    if(busy) return; busy=true; toast(T().wait, 3000);
    try{
      try{ await document.fonts.ready; }catch(e){}
      const title=(($('#h1')||$('h1')||{}).textContent||document.title||'').trim();
      const sh=await snapshot();
      const pg=pages(sh, title);
      const name=(location.pathname.split('/').pop()||'salatee').replace(/\.html?$/,'')+'.pdf';
      await share(new File([pdfBlob(pg)], 'salatee-'+name, {type:'application/pdf'}));
    }catch(e){ toast(T().fail, 3500); }
    busy=false;
  }
  /* PDF لموضوعٍ واحد (بابٌ من أبواب الخير، حديثٌ قدسيّ، بطاقةُ درس) ليُرسَل وحدَه — طلبُ فريد، 6 ديسمبر 2026 */
  async function makeOne(el, itemTitle, n){
    if(busy) return; busy=true; toast(T().wait, 3000);
    try{
      try{ await document.fonts.ready; }catch(e){}
      const page=(($('#h1')||$('h1')||{}).textContent||document.title||'').trim();
      const sh=await snapshot(el);
      const pg=pages(sh, itemTitle ? itemTitle+' — '+page : page);
      const base=(location.pathname.split('/').pop()||'salatee').replace(/\.html?$/,'');
      await share(new File([pdfBlob(pg)], 'salatee-'+base+'-'+(n||1)+'.pdf', {type:'application/pdf'}));
    }catch(e){ toast(T().fail, 3500); }
    busy=false;
  }
  const ITEM_IC='<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 12v6M9.5 15.5 12 18l2.5-2.5"/></svg>';
  function itemTitle(el){
    const h=el.querySelector('.hd b, h2, h3'); return h ? (h.textContent||'').trim() : '';
  }
  function addItemBtns(){
    document.querySelectorAll('main .door, main .card').forEach(el=>{
      if(el.querySelector('.pp-one')) return;
      if(el.parentElement && el.parentElement.closest('.card, .door')) return;      // بطاقةٌ داخل بطاقة
      const t=itemTitle(el); if(!t) return;
      const b=document.createElement('button'); b.type='button'; b.className='pp-one';
      b.innerHTML=ITEM_IC+'<span>'+(lang()==='ar'?'PDF هذا الموضوع':lang()==='fr'?'PDF de ce sujet':'PDF of this topic')+'</span>';
      const n=[...document.querySelectorAll('main .door, main .card')].indexOf(el)+1;
      b.addEventListener('click', e=>{ e.stopPropagation(); makeOne(el, itemTitle(el), n); });
      const ac=el.querySelector('.ac');
      if(ac){ ac.appendChild(b); return; }
      const host=el.classList.contains('door') ? el.querySelector('.body') : el;
      if(!host) return;
      const row=document.createElement('div'); row.className='pp-row'; row.appendChild(b); host.appendChild(row);
    });
  }
  window.SalPagePdf={ make, render: async()=>{ const title=(($('#h1')||$('h1')||{}).textContent||'').trim(); return pages(await snapshot(), title); } };

  function init(){
    const top=$('.hero .hero-top'); if(!top || $('.pp-btn')) return;
    const st=document.createElement('style');
    st.textContent='.pp-btn{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;border:0;color:#fff;font:600 13.5px PlexAr,sans-serif;padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.12);margin-inline-start:auto;margin-inline-end:8px;cursor:pointer}'+
      '.pp-btn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.pp-btn:active{background:rgba(255,255,255,.24)}';
    document.head.appendChild(st);
    const b=document.createElement('button'); b.type='button'; b.className='pp-btn'; b.setAttribute('aria-label','PDF');
    b.innerHTML='<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 12v6M9.5 15.5 12 18l2.5-2.5"/></svg><span>'+T().btn+'</span>';
    b.addEventListener('click', make);
    st.textContent+='.pp-row{display:flex;justify-content:flex-start;margin-top:12px}'+
      '.pp-one{display:inline-flex;align-items:center;gap:6px;border:0;font:700 13.5px PlexAr,sans-serif;padding:8px 15px;border-radius:999px;min-height:38px;cursor:pointer;background:var(--accent-bg,rgba(var(--n-0B5742,11,87,66),.1));color:var(--accent,var(--c-0B5742,#0B5742))}'+
      '.pp-one svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.pp-one:active{transform:scale(.96)}';
    addItemBtns();
    const mn=$('main'); if(mn) new MutationObserver(()=>{ clearTimeout(init._t); init._t=setTimeout(addItemBtns,60); }).observe(mn,{childList:true,subtree:true});
    const langs=top.querySelector('.langs'); top.insertBefore(b, langs||null);
    /* «العودة»: رجوعٌ في السجلّ إن جئنا من التطبيق، فتعود القائمةُ أو الصفحةُ كما كانت */
    const bk=$('#back');
    if(bk) bk.addEventListener('click', e=>{ try{ if(history.length>1 && document.referrer && new URL(document.referrer).origin===location.origin){ e.preventDefault(); history.back(); } }catch(x){} });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
