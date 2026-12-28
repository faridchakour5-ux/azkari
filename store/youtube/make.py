# صورة قناة يوتيوب وغلافها (شعار التطبيق نفسه) ونصوص الفيديوهات. التشغيل:
# /usr/local/bin/python3 store/youtube/make.py <مجلّد عمل الفيديوهات>
import sys,os,json,subprocess,base64,glob
from PIL import Image
R=os.path.abspath(os.path.dirname(__file__)+'/../..')+'/'; O=R+'store/youtube/'; W=sys.argv[1]+'/'
im=Image.open(R+'tools/logo-emerald-word.png').convert('RGBA'); im=im.crop(im.getbbox())
# صورةُ القناة دائرةٌ في يوتيوب: يبقى قطرُ الشعار داخلها
n=1024; k=n*.90/(im.width**2+im.height**2)**.5; q=im.resize((round(im.width*k),round(im.height*k)),1)
o=Image.new('RGBA',(n,n),'#FFF8EE'); o.alpha_composite(q,((n-q.width)//2,(n-q.height)//2)); o.convert('RGB').save(O+'channel-picture.png')
im.thumbnail((900,900),1); im.save(W+'logo.png')
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
F=lambda n,f,x='':f"@font-face{{font-family:{n};src:url(data:font/x;base64,{b(R+'fonts/'+f)});{x}}}"
H=f'''<!doctype html><meta charset=utf-8><style>{F('T','amiri-title-f33e2838.woff2')}{F('P','ui-400.woff2')}{F('P','ui-700.woff2','font-weight:700')}{F('L','ui-latin-700.woff2')}
*{{box-sizing:border-box;margin:0}}body{{width:2560px;height:1440px;overflow:hidden;direction:rtl;background:#FFF8EE;position:relative;font-family:P,L;color:#0A5441}}
.z{{position:absolute;inset:0;background:#B8892E;opacity:.13;-webkit-mask:url(data:image/webp;base64,{b(R+'icons/adhan-zellige-mask.webp')}) right center/1150px auto no-repeat}}.l{{transform:scaleX(-1) scaleY(-1)}}
.s{{position:absolute;left:507px;top:508px;width:1546px;height:424px;display:flex;align-items:center;justify-content:center;gap:84px}}img{{height:330px}}
h1{{font:400 116px/1.42 T}}p{{font-size:46px;color:#063D30;margin-top:14px}}i{{display:block;height:3px;margin-top:22px;background:linear-gradient(90deg,transparent,#D9B15C 25%,#D9B15C 75%,transparent)}}p.q{{font-size:35px;color:#8F6420}}</style>
<div class=z></div><div class="z l"></div><div class=s><img src="data:image/png;base64,{b(W+'logo.png')}"><div><h1>القرآن الكريم</h1><i></i><p>تلاواتٌ مع الآيات مكتوبةً</p><p class=q>قناةُ تطبيق «صلاتي»</p></div></div>'''
open(W+'banner.html','w').write(H)
subprocess.run(['node','-e',f"const {{chromium}}=require('/opt/node-tools/node_modules/playwright');(async()=>{{const b=await chromium.launch(),p=await b.newPage({{viewport:{{width:2560,height:1440}}}});await p.goto('file://{W}banner.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({{path:'{O}channel-banner.png'}});await b.close()}})()"],check=True)
# النصوص
P='https://play.google.com/store/apps/details?id=app.salaty.twa'; out=['# نصوص فيديوهات قناة «صلاتي»\n']; J={}
t=lambda x:(f'{int(x)//3600}:' if x>=3600 else '')+f'{int(x)%3600//60:02d}:{int(x)%60:02d}'
for f in sorted(glob.glob(W+'*/cfg.json'),key=lambda f:f.split('-')[-1]):
    d=json.load(open(f)); n=len(d['A']); r='ورش عن نافع' if d['riw']=='warsh' else 'حفص عن عاصم'; k=int(f.split('/')[-2].split('-')[1])
    st=5 if n<60 else 10; ch=['00:00 سورة '+d['sura']]; last=0
    for i in range(st,n,st):
        x=4+d['T'][i][0]
        if x-last>=12 and n-i>=3: ch.append(f"{t(x)} الآية {i+1}"); last=x
    ti=f"سورة {d['sura']} كاملة | {d['reciter']} | رواية {r} | مع الآيات مكتوبة"
    de=f"سورة {d['sura']} كاملةً بصوت القارئ {d['reciter']}، برواية {r}، مع الآيات مكتوبةً تتبع التلاوة.\nعدد آياتها: {n}\n\n"+'\n'.join(ch)+f"\n\nنصّ القرآن من مصحف المدينة النبويّة (مجمع الملك فهد لطباعة المصحف الشريف).\n\nتطبيق «صلاتي»: القرآن والأذان والأذكار، مجّانًا وبلا إعلانات:\n{P}\n\nإن وجدتَ خطأً في الكتابة أو التوقيت فاكتب لنا في التعليقات، وجزاك الله خيرًا."
    tg=['القرآن الكريم','سورة '+d['sura'],d['reciter'],d['reciter']+' سورة '+d['sura'],'رواية '+r.split()[0],r,'تلاوة','قرآن مكتوب','صلاتي','quran']
    assert len(ti)<=100 and len(de)<5000 and len(', '.join(tg))<500; J[k]=dict(title=ti,description=de,tags=tg)
    out.append(f'## {k}. {d["sura"]}\n\n**{ti}**\n\n```\n{de}\n```\n\nالوسوم: '+'، '.join(tg)+'\n')
open(O+'videos.md','w').write('\n'.join(out)); json.dump(J,open(O+'videos.json','w'),ensure_ascii=False,indent=1); print(len(J))
