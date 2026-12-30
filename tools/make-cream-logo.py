#!/usr/bin/env python3
"""شعارُ «صلاتي» بألوان «كريميّ وورديّ» لفيديوهات إنستغرام الكريميّة (طلبُ فريد، 30 ديسمبر 2026): tools/logo-cream-word.png
   من tools/logo-emerald-word.png: الشكلُ والشفافيّةُ كما هما حرفيًّا، والألوانُ وحدَها من لون cream في theme.js:
   الحروفُ ورديٌّ غامق وحافّتُها ورديّةٌ ذهبيّة، والزليجُ ورديٌّ وأخضرُ مريميّة وكهرمانيّ، والنقطُ كهرمانيّة. لا يُستعمل في التطبيق ولا أيقونته.
   /usr/local/bin/python3 tools/make-cream-logo.py [مخرج]"""
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import label, binary_fill_holes as fill, gaussian_filter as G
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a=np.asarray(Image.open(R+'/tools/logo-emerald-word.png').convert('RGBA')).astype(np.float32)/255
p,al=a[...,:3],a[...,3]; h,w=al.shape; Y,X=np.mgrid[0:h,0:w]
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)/255
ramp=lambda l,xs,cs:np.stack([np.interp(l,xs,[hx(c)[i] for c in cs]) for i in range(3)],-1).astype(np.float32)
l=p@np.array([.3,.59,.11],np.float32); r,g,b=p[...,0],p[...,1],p[...,2]
lb,_=label(al>.35); sz=np.bincount(lb.ravel()); sz[0]=0; big=(sz[lb]>12000)&(al>.02)                 # الحروف (ومعها شريطُ الصاد)
big|=(al>.02)&(G((big).astype(np.float32),1.5)>.05)&~((X>900)&(X<1200)&(Y<545))
dia=((X>225)&(X<410)&(Y>885))|((X>522)&(X<650)&(Y>145)&(Y<382)&(sz[lb]<=12000))                   # النقطُ الأربع
tile=~big&~dia
ring=big&(((X>1255)&(Y>395)&(Y<800))|((X>1000)&(Y>700)))                                             # شريطُ الزليج في الصاد
white=ring&(l>.72); lbw,_=label(G(white.astype(np.float32),2)>.25); s2=np.bincount(lbw.ravel()); s2[0]=0
o=ramp(l,[.05,.12,.18,.32,.55,.75,.95],['#6A2C38','#7E3843','#8E4450','#A65E69','#DDA597','#F0CDBD','#FBEADF'])   # الحروف
# لكلّ قطعةٍ لونُها: الأخضرُ ورديٌّ أو مريميّ بالتناوب، والطينيُّ كهرمانيّ
def pieces(m,mn=30):
    L,n=label(m); out=np.zeros((h,w,3),np.float32); k=0
    cx=np.bincount(L.ravel(),(X).ravel())/np.maximum(np.bincount(L.ravel()),1); s=np.bincount(L.ravel()); order=np.argsort(cx)
    pal=np.zeros((n+1,3),np.float32)
    for i in order:
        if i==0: continue
        c=p[L==i].mean(0); warm=c[0]>c[1]*1.12
        pal[i]=hx('#DCA954') if warm else hx(['#B56B76','#8FA987'][k%2]); k+=(not warm)&(s[i]>=mn)
    return pal[L],L
t,_=pieces(tile&(al>.02)); shade=lambda m:np.clip(l/np.maximum(G(l*m,6)/np.maximum(G(m.astype(np.float32),6),.02),.05),.8,1.15)[...,None]
o=np.where(tile[...,None],np.clip(t*(1-(1-shade(tile))*.6),0,1),o)
sat=p.max(2)-p.min(2); dark=l<.17
gem=ring&(sat>.12)&((g>b+.10)|(r>g+.08))&(l<.62)&(l>.13)
hl=fill(gem)&~gem&~white; L,_=label(hl); gem|=hl&(np.bincount(L.ravel())[L]<1500); t2,_=pieces(gem,60)
wm=np.clip((l-.55)/.25,0,1)[...,None]; near=(G(white.astype(np.float32),9)>.22)&ring
mos=np.where(gem[...,None],t2,o); mos=mos*(1-wm)+hx('#FFF9F5')*wm; o=np.where(near[...,None],mos,o)
D=ramp(l,[.12,.35,.55,.75,.95],['#7A3A2A','#B9803A','#DCA954','#F0CF93','#FFF6E8']); grn=(g>r*1.05)
D=np.where(grn[...,None],ramp(l,[.1,.3,.6],['#6E2F3B','#8E4450','#C4838B']),D); o=np.where(dia[...,None],D,o)
out=sys.argv[1] if len(sys.argv)>1 else R+'/tools/logo-cream-word.png'
Image.fromarray((np.clip(np.dstack([o,al]),0,1)*255).round().astype(np.uint8)).save(out,optimize=True); print('✓',out)
