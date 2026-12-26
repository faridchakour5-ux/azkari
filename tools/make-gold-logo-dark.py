#!/usr/bin/env python3
"""الشعارُ الذهبيّ على خلفيّاتٍ داكنة (طلبُ فريد، 26 ديسمبر 2026): store/logo/dark/salatee-gold-{noir,emeraude,nuit,noir-emeraude}.jpg (2400×2400) و-transparent.png؛ وPNG=1 يكتبها PNG أيضًا.
   الحروفُ والكتابةُ من store/logo/salatee-gold-3.png كما هي؛ يُقصّ الشعارُ بحافّةٍ نظيفة، ويُستبدَل ظلُّه البيج بظلٍّ داكن، وتُفتَّح قطعُ الزليج
   المتناثرةُ الخضراءُ وحدَها لتظهر، وتُكمَّل حافّةُ الصاد الذهبيّة. ومن النسخة السوداء (أمرُ فريد في اليوم نفسه: «ضع شعار الأسود في التطبيق
   وأيقونة الهاتف») يكتب icons/logo-noir.webp (الشعارُ كاملًا، شاشةُ البداية) وtools/logo-noir-word.png (الكلمةُ ونقطُها والزليجُ الملاصق، لأيقونات
   tools/make-launcher-icons.py)، وكلاهما بخلفيّةٍ شفّافة. يحتاج numpy scipy pillow."""
import os, sys, numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import ConvexHull
from scipy.ndimage import label, gaussian_filter as G, distance_transform_edt as edt, binary_fill_holes
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT=(sys.argv[1] if len(sys.argv)>1 else ROOT+'/store/logo/dark').rstrip('/')+'/'; os.makedirs(OUT,exist_ok=True)
N=2400; k=N/1254
im=Image.open(ROOT+'/store/logo/salatee-gold-3.png').convert('RGB').resize((N,N),Image.LANCZOS)
p=np.asarray(im).astype(np.float32)/255; Y,X=np.mgrid[0:N,0:N]; x,y=X/k,Y/k
mx,mn=p.max(2),p.min(2); sat=(mx-mn)/np.maximum(mx,.02)
grow=lambda m,r:edt(~m)<=r
smooth=lambda m,s=2.2:np.clip((G(m.astype(np.float32),s)-.5)*2.6+.42,0,1)            # حافّةٌ ملساءُ متدرّجة
area=lambda m:(lambda lb:np.bincount(lb.ravel())[lb]*(lb>0))(label(m)[0])
text=(y>932)&(x>428)|(y>958)&(x>360)
tiles=(x>752)&(y<690)&~text
gold=(G(sat,.8)>.27)&~text
# الحروفُ: القطعُ الكبيرةُ مع لمعاتها الداخليّة (ثقوبٌ رفيعةٌ محاطةٌ بالذهب)
hole=binary_fill_holes(gold)&~gold; gold|=hole&(area(hole)<2600)
big=area(gold)>16000; letters=gold&big
# الصاد: أرضُ الزليج البيضاءُ حتى قوسها الخارجيّ، دون جوفها
sad=(x>822)&(y>572)&(y<862)&(x<1147)&~((x>1112)&(y<604))
lb=label(~gold&sad)[0]; inner=lb==lb[int(690*k),int(1035*k)]
for _ in range(3): inner|=grow(inner,11)&(G(sat,.8)<.36)&(mx>.62)&(y<700)&(x<1096)      # ظلُّ أعلى الجوف: ليس من الحرف
gold&=~inner
pts=np.argwhere(gold&sad&(area(gold)>300)&((x>985)|(y>772)))[:,::-1]            # القوسُ الخارجيُّ محدَّبٌ كلُّه: غلافُ نقاطه
h=pts[ConvexHull(pts[::7]).vertices*7]; hull=Image.new('L',(N,N)); ImageDraw.Draw(hull).polygon([tuple(map(int,v)) for v in h],fill=1); hull=G((np.asarray(hull)>0).astype(np.float32),9)>.44
star=((x-988)**2+(y-716)**2<17**2)|((x-940)**2+(y-744)**2<14**2)|((x-963)**2+(y-703)**2<9**2)
band=hull&((x>972)|(y>772))&~inner&~star
letters=(letters&~star)|band; hole=binary_fill_holes(letters)&~letters&~inner; letters|=hole&(area(hole)<9000)&~star
dia=np.zeros_like(gold)
for cx,cy,r in ((544.5,449.5,33.5),(542.5,527.5,39),(339.5,930,27.5),(396.5,930,27.5)): dia|=(abs(x-cx)+abs(y-cy)<r)
letters&=~(((x-770)**2+(y-790)**2<9**2)&(sat<.34)&(y>784))
L=smooth((letters&~grow(dia,4*k))|dia,2.4)
# المعيّناتُ كلُّها شكلٌ هندسيّ فحافّتُها مستقيمة؛ والمتناثرُ من لونه
pale=(x<850)&(y>425)&(y<565)|(x>1140)&(y<340)|(x>940)&(x<968)&(y<272)          # القطعُ الباهتة
sc=((G(sat,.8)>np.where(pale,.15,.27))&tiles&~grow(inner,24)|(star&(sat>.27)))&~grow(letters|dia,3); sc&=area(sc)>40; T=smooth(sc,1.8)
B=np.median(p[:250,:600].reshape(-1,3),0); ca=np.clip(((B-p)/B).max(2)*1.35-.06,0,1); W=np.where(text,ca*np.clip((G(sat,.6)-.13)/.16,0,1),0)
def clean(m,r):                                                          # لونُ الحافّة من داخل الشكل: لا أثرَ للخلفيّة العاجيّة
    core=edt(m)>r; i=edt(~core,return_distances=False,return_indices=True); return p[i[0],i[1]]
cL=clean(letters|dia,3.2); cT=clean(sc,2.6)
rimIn=edt((letters|dia)); rim=np.clip((6-rimIn)/2,0,1)*(x>985)*(y>575)*(y<856); rim=(rim*~grow(inner,30))[...,None]
gd=np.array([.80,.60,.27],np.float32); cL=cL*(1-rim)+gd*rim
cW=np.clip((p-(1-W[...,None])*B)/np.maximum(W[...,None],.12),0,1)
cW=np.clip(cW*1.32+.02,0,1); gT=G(np.clip((cT[...,1]-cT[...,0])*9-.1,0,1),.8)[...,None]; gW=np.clip((cW[...,1]-cW[...,0])*9-.15,0,1)[...,None]
lum=lambda c:np.clip((c@np.array([.3,.59,.11],np.float32))[...,None]/.33,.82,1.16)
A=1-(1-L)*(1-T)*(1-W); sh=np.clip(G(np.roll(A,18,0),20)*.5+G(np.roll(A,5,0),5)*.28,0,1)[...,None]
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
u,v=X.astype(np.float32)/N,Y.astype(np.float32)/N; ns=np.random.default_rng(7).normal(0,.003,(N,N,1)).astype(np.float32)
def bg(c0,c1,c2=None):
    r=np.clip(np.hypot(u-.5,v-.47)/.72,0,1)[...,None]; r=r*r*(3-2*r); b=hx(c0)*(1-r)+hx(c1)*r
    if c2: t=np.clip((u+v)/2*1.25-.12,0,1)[...,None]; t=t*t*(3-2*t); b=(hx(c0)*(1-t)+hx(c2)*t)*(1-r*.28)
    return np.clip(b+ns,0,1)
def comp(tint):                                                          # (لونٌ مضروبٌ في شفافيّته، شفافيّة)
    t=hx(tint); o=np.zeros_like(p); al=np.zeros((N,N,1),np.float32)
    for c,m in ((cT*(1-gT)+np.clip(t*lum(cT),0,1)*gT,T),(cW*(1-gW)+t*gW,W),(cL,L)): m=m[...,None]; o=c*m+o*(1-m); al=m+al*(1-m)
    return o,al
def put(n,a):
    im=(np.clip(a,0,1)*255).round().astype(np.uint8)
    if a.shape[2]==3: Image.fromarray(im).save(OUT+'salatee-gold-'+n+'.jpg',quality=95,subsampling=0)
    if a.shape[2]==4 or os.environ.get('PNG'): Image.fromarray(im).save(OUT+'salatee-gold-'+n+'.png',compress_level=6)
for n,t,b in (('noir','#2E9E74',bg('#17181A','#050506')),('emeraude','#9AD8BC',bg('#0F6B52','#053528')),('nuit','#3FAE86',bg('#16294A','#070F20')),('noir-emeraude','#6CC6A1',bg('#060807','#060807','#0D6A50'))):
    o,al=comp(t); put(n,o+b*(1-sh*(1-al))*(1-al))
o,al=comp('#2E9E74'); full=np.dstack([np.where(al>.004,o/np.maximum(al,.004),0),al]); put('transparent',full)
def crop(a,w,f,pad=.004,**kw):
    q=a[...,3]>.05; r=np.where(q.any(1))[0]; c=np.where(q.any(0))[0]; d=int(N*pad)
    im=Image.fromarray((np.clip(a,0,1)*255).round().astype(np.uint8)[max(0,r[0]-d):r[-1]+d,max(0,c[0]-d):c[-1]+d]); im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(ROOT+f,**kw)
if len(sys.argv)<2:
    crop(full,1060,'/icons/logo-noir.webp',quality=90,alpha_quality=96,method=6)
    W1,T1=W,T; W=W*0; T=T*((x>750)&(x<950)&(y>355)&(y<690)|star)                    # بلا SALATEE ولا القطع المتناثرة: لا تُقرأ صغيرة
    o,al=comp('#2E9E74'); crop(np.dstack([np.where(al>.004,o/np.maximum(al,.004),0),al]),1500,'/tools/logo-noir-word.png',optimize=True)
    # ════ الشعارُ الزمرّديّ الغامق بحافّةٍ ذهبيّة على العاجيّ (اختيارُ فريد من 6 نماذج، 26 ديسمبر 2026): الحروفُ وحدَها تُلوَّن بلمعتها، والنقطُ والزليجُ كما هي
    Yw=np.array([.3,.59,.11],np.float32); r,g,b=cL[...,0],cL[...,1],cL[...,2]; hue=(g-b)/np.maximum(r-b,.02)
    isg=np.clip((hue-.40)/.12,0,1)*np.clip((1.02-hue)/.1,0,1)*np.clip(((r-b)/np.maximum(r,.05)-.16)/.14,0,1)      # ذهبٌ لا طينيٌّ ولا أخضر
    mosa=(x>812)&((x>985)&(y>572)|(y>772)); D=G(dia.astype(np.float32),1.2); m=(np.where(mosa,G(isg,.7),1)*(1-D))[...,None]
    lm=(L>.5)*(1-(D>.3)).astype(np.float32); l0=cL@Yw; base=G(l0*lm,46)/(G(lm,46)+1e-4); l=np.clip(.6+(l0-base)+(base-.6)*.18,0,1)   # الإضاءةُ العامّةُ تُطرح فتبقى الحوافُّ واللمعة
    cols=[hx(h) for h in ('#02231A','#053528','#07402F','#0A4A39','#E2B65C','#F8E3AC')]
    cL=cL*(1-m)+np.stack([np.interp(l,[.18,.45,.62,.74,.86,.97],[c[i] for c in cols]) for i in range(3)],-1).astype(np.float32)*m
    dk=np.clip((cW@Yw)[...,None]*1.25,.35,1.25); cW=np.where(((y<1003)&(x>428)&(x<850))[...,None],np.clip(hx('#07402F')*(.75+.35*dk),0,1),cW)
    save=lambda o,al:np.dstack([np.where(al>.004,o/np.maximum(al,.004),0),al])
    o,al=comp('#0F6B52'); crop(save(o,al),1500,'/tools/logo-emerald-word.png',optimize=True)
    W,T=W1,T1; o,al=comp('#0F6B52'); crop(save(o,al),1060,'/icons/logo-emerald.webp',quality=90,alpha_quality=96,method=6)
    iv=np.zeros((N,N,3),np.float32)+hx('#FFF8EE'); Image.fromarray((np.clip(o+iv*(1-sh*.25*(1-al))*(1-al),0,1)*255).round().astype(np.uint8)).save(ROOT+'/store/logo/salatee-emerald.png',optimize=True)
print('✓',sorted(os.listdir(OUT)))
