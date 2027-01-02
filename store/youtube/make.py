# صورة قناة يوتيوب وغلافها (بـQR صفحة التطبيق في Google Play) ومنشور إنستغرام app-post.png ونصوص الفيديوهات. التشغيل:
# /usr/local/bin/python3 store/youtube/make.py <مجلّد عمل الفيديوهات> [text]   (text: النصوصُ وحدَها)
import sys,os,re,json,subprocess,base64,glob
from PIL import Image
R=os.path.abspath(os.path.dirname(__file__)+'/../..')+'/'; O=R+'store/youtube/'; W=sys.argv[1]+'/'
im=Image.open(R+'tools/logo-emerald-word.png').convert('RGBA'); im=im.crop(im.getbbox())
# صورةُ القناة دائرةٌ في يوتيوب: يبقى قطرُ الشعار داخلها
n=1024; k=n*.90/(im.width**2+im.height**2)**.5; q=im.resize((round(im.width*k),round(im.height*k)),1)
o=Image.new('RGBA',(n,n),'#FFF8EE'); o.alpha_composite(q,((n-q.width)//2,(n-q.height)//2)); o.convert('RGB').save(O+'channel-picture.png')
im.thumbnail((900,900),1); im.save(W+'logo.png')
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
F=lambda n,f,x='':f"@font-face{{font-family:{n};src:url(data:font/x;base64,{b(R+'fonts/'+f)});{x}}}"
# QR من مصفوفة التطبيق نفسها، بهامشٍ أبيض
rows=re.findall('"([01]+)"',re.search(r'const QR_ROWS=\[(.*?)\];',open(R+'app.js').read()).group(1)); N=len(rows)
QR=f'<svg class=qr viewBox="-3 -3 {N+6} {N+6}" shape-rendering=crispEdges><path d="'+''.join(f'M{x} {y}h1v1h-1z' for y,r in enumerate(rows) for x,c in enumerate(r) if c=='1')+'"/></svg>'
PL='<svg class=pl viewBox="3 1 19 22"><path fill="#00C3FF" d="M4 2v20l8.5-10z"/><path fill="#00F076" d="M4 2l13 7.65L12.5 12z"/><path fill="#FF3A44" d="M4 22l13-7.65L12.5 12z"/><path fill="#FFD400" d="M12.5 12L17 9.65 21 12l-4 2.35z"/></svg>'
H=f'''<!doctype html><meta charset=utf-8><style>{F('T','amiri-title-f33e2838.woff2')}{F('P','ui-400.woff2')}{F('P','ui-700.woff2','font-weight:700')}{F('L','ui-latin-700.woff2')}
*{{box-sizing:border-box;margin:0}}body{{width:2560px;height:1440px;overflow:hidden;direction:rtl;background:#FFF8EE;position:relative;font-family:P,L;color:#0A5441}}
.z{{position:absolute;inset:0;background:#B8892E;opacity:.13;-webkit-mask:url(data:image/webp;base64,{b(R+'icons/adhan-zellige-mask.webp')}) right center/1150px auto no-repeat}}.l{{transform:scaleX(-1) scaleY(-1)}}
.s{{position:absolute;left:507px;top:508px;width:1546px;height:424px;display:flex;align-items:center;justify-content:center;gap:64px}}img{{height:300px}}
.g{{text-align:center}}.qr{{display:block;width:318px;height:318px;background:#fff;border-radius:22px;box-shadow:0 0 0 3px #D9B15C}}.g b{{display:flex;align-items:center;justify-content:center;gap:12px;font-size:32px;margin-top:20px;white-space:nowrap}}.pl{{height:34px}}
h1{{font:400 104px/1.42 T;white-space:nowrap}}p{{font-size:42px;color:#063D30;margin-top:14px}}i{{display:block;height:3px;margin-top:22px;background:linear-gradient(90deg,transparent,#D9B15C 25%,#D9B15C 75%,transparent)}}p.q{{font-size:35px;color:#8F6420}}</style>
<div class=z></div><div class="z l"></div><div class=s><img src="data:image/png;base64,{b(W+'logo.png')}"><div><h1>القرآن الكريم</h1><i></i><p>تلاواتٌ مع الآيات مكتوبةً</p><p class=q>قناةُ تطبيق «صلاتي»</p></div><div class=g>{QR}<b>حمِّل التطبيق {PL}</b></div></div>'''
# منشور إنستغرام (1080×1350)
I=f'''<!doctype html><meta charset=utf-8><style>{F('T','amiri-title-f33e2838.woff2')}{F('P','ui-400.woff2')}{F('P','ui-700.woff2','font-weight:700')}{F('L','ui-latin-700.woff2')}
*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1350px;overflow:hidden;direction:rtl;background:#FFF8EE;position:relative;font-family:P,L;color:#063D30}}
.z{{position:absolute;inset:0;background:#B8892E;opacity:.12;-webkit-mask:url(data:image/webp;base64,{b(R+'icons/adhan-zellige-mask.webp')}) right top/900px auto no-repeat}}
.t{{position:relative;text-align:center;padding-top:46px}}.t img{{height:196px}}h1{{font:400 68px/1.5 T;color:#0A5441;margin-top:14px}}i{{display:block;width:620px;height:3px;margin:6px auto 0;background:linear-gradient(90deg,transparent,#D9B15C 25%,#D9B15C 75%,transparent)}}
.m{{position:relative;display:flex;gap:56px;justify-content:center;align-items:center;margin-top:44px}}.ph{{width:402px;border-radius:44px;border:9px solid #0A2A21;box-shadow:0 26px 60px rgba(6,61,48,.28);display:block}}
.c{{width:436px}}li{{list-style:none;font-size:34px;line-height:1.35;padding:9px 0;display:flex;gap:16px;align-items:center}}li:before{{content:'';width:13px;height:13px;background:#D9B15C;transform:rotate(45deg);flex:none}}ul{{padding:0;margin-bottom:26px}}
.qr{{display:block;width:372px;height:372px;background:#fff;border-radius:26px;box-shadow:0 0 0 4px #D9B15C;margin:0 auto}}.g{{display:flex;align-items:center;justify-content:center;gap:14px;font-weight:700;font-size:33px;margin-top:24px;white-space:nowrap}}.pl{{height:38px}}
.f{{position:absolute;inset:auto 0 0;height:92px;background:linear-gradient(160deg,#0E6B52,#0A5441 48%,#063D30);border-top:4px solid #D9B15C;color:#fff;display:flex;align-items:center;justify-content:center;font-size:33px;font-weight:700}}</style>
<div class=z></div><div class=t><img src="data:image/png;base64,{b(W+'logo.png')}"><h1>القرآن والأذان والأذكار في هاتفك</h1><i></i></div>
<div class=m><div class=c><ul><li>القرآن بروايتَي ورش وحفص</li><li>الأذان ومواقيت الصلاة</li><li>التفسير والتحفيظ والأذكار</li><li>مجّانيّ وبلا إعلانات</li></ul>{QR}<div class=g>حمِّله من Google Play {PL}</div></div><img class=ph src="data:image/png;base64,{b(R+'store/screenshots-ar/01-adhan.png')}"></div>
<div class=f>الرابطُ في النبذة أعلى الصفحة</div>'''
if 'text' not in sys.argv:
 for n,h,w,t in(('channel-banner',H,2560,1440),('app-post',I,1080,1350)):
     open(W+n+'.html','w').write(h)
     subprocess.run(['node','-e',f"const {{chromium}}=require('/opt/node-tools/node_modules/playwright');(async()=>{{const b=await chromium.launch(),p=await b.newPage({{viewport:{{width:{w},height:{t}}}}});await p.goto('file://{W}{n}.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({{path:'{O}{n}.png'}});await b.close()}})()"],check=True)
# النصوص
P='https://play.google.com/store/apps/details?id=app.salaty.twa'; out=['# نصوص فيديوهات قناة «صلاتي»\n']; J={}
t=lambda x:(f'{int(x)//3600}:' if x>=3600 else '')+f'{int(x)%3600//60:02d}:{int(x)%60:02d}'
# مجلّد t/: ما صُنع ببطاقة «التفسير الميسّر» (tf في cfg.json)، ويغلب النسخةَ القديمة من السورة نفسِها
fs={f.split('/')[-2]:f for f in glob.glob(W+'*-*/cfg.json')+glob.glob(W+'y[234]/*-*/cfg.json')+glob.glob(W+'t/*-*/cfg.json')+glob.glob(W+'d/*-*/cfg.json')}   # d/: السورُ الأربع في اليوم (plan.py)
for f in sorted(fs.values(),key=lambda f:(f.split('/')[-2].split('-')[1],f)):
    d=json.load(open(f)); n=len(d['A']); r='ورش عن نافع' if d['riw']=='warsh' else 'حفص عن عاصم'; k=int(f.split('/')[-2].split('-')[1])
    st=5 if n<60 else 10; ch=['00:00 سورة '+d['sura']]; last=0
    N=re.sub('[\u064B-\u0652]','',d.get('note',''))   # المصحف المجوَّد
    for i in range(st,n,st):
        x=4+d['T'][i][0]
        if x-last>=12 and n-i>=3: ch.append(f"{t(x)} الآية {i+1}"); last=x
    ti=f"سورة {d['sura']} كاملة | {d['reciter']} | {N+' | رواية '+r.split()[0] if N else 'رواية '+r} | {'مع التفسير الميسر' if d.get('tf') else 'مع الآيات مكتوبة'}"
    de=f"سورة {d['sura']} كاملةً بصوت القارئ {d['reciter']}{' ('+N+')' if N else ''}، برواية {r}، {'مع الآيات مكتوبةً وتحت كلّ آيةٍ تفسيرُها من «التفسير الميسّر»' if d.get('tf') else 'مع الآيات مكتوبةً تتبع التلاوة'}.\nعدد آياتها: {n}\n\n"+'\n'.join(ch)+f"\n\nنصّ القرآن من مصحف المدينة النبويّة (مجمع الملك فهد لطباعة المصحف الشريف).{chr(10)+'والتفسير من «التفسير الميسّر» (مجمع الملك فهد).' if d.get('tf') else ''}\n\nتطبيق «صلاتي»: القرآن والأذان والأذكار، مجّانًا وبلا إعلانات:\n{P}\n\nإن وجدتَ خطأً في الكتابة أو التوقيت فاكتب لنا في التعليقات، وجزاك الله خيرًا."
    tg=['القرآن الكريم','سورة '+d['sura'],d['reciter'],d['reciter']+' سورة '+d['sura'],'رواية '+r.split()[0],r,'تلاوة','قرآن مكتوب','صلاتي','quran']+([N] if N else [])+(['التفسير الميسر','تفسير سورة '+d['sura']] if d.get('tf') else [])
    assert len(ti)<=100 and len(de)<5000 and len(', '.join(tg))<500; J[f.split('/')[-2]]=dict(title=ti,description=de,tags=tg)
    out.append(f'## {k}. {d["sura"]} ({d["reciter"]})\n\n**{ti}**\n\n```\n{de}\n```\n\nالوسوم: '+'، '.join(tg)+'\n')
open(O+'videos.md','w').write('\n'.join(out)); json.dump(J,open(O+'videos.json','w'),ensure_ascii=False,indent=1); print(len(J))
