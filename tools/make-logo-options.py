#!/usr/bin/env python3
"""ألوانُ الشعار للمقارنة (طلبُ فريد، 28 ديسمبر 2026): /usr/local/bin/python3 tools/make-logo-options.py <مجلّد> يكتب i1.png … i12.png (1200×1200).
   يعيد استعمالَ استخراج الحروف من make-gold-logo-dark.py. «المبسّط» (s): بلا قطع الزليج المتناثرة، والحروفُ أثخنُ 7 بكسل من 2400."""
import sys,os,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S=sys.argv[1].rstrip('/')+'/'; os.makedirs(S,exist_ok=True)
src=open(ROOT+'/tools/make-gold-logo-dark.py').read()
a=src.split("def put(n,a):")[0].replace("os.path.dirname(os.path.dirname(os.path.abspath(__file__)))","'%s'"%ROOT)
sys.argv=['x',S]; exec(a)
Yw=np.array([.3,.59,.11],np.float32); r,g,b=cL[...,0],cL[...,1],cL[...,2]; hue=(g-b)/np.maximum(r-b,.02)
isg=np.clip((hue-.40)/.12,0,1)*np.clip((1.02-hue)/.1,0,1)*np.clip(((r-b)/np.maximum(r,.05)-.16)/.14,0,1)
mosa=(x>812)&((x>985)&(y>572)|(y>772)); D=G(dia.astype(np.float32),1.2); m=(np.where(mosa,G(isg,.7),1)*(1-D))[...,None]
lm=(L>.5)*(1-(D>.3)).astype(np.float32); l0=cL@Yw; base=G(l0*lm,46)/(G(lm,46)+1e-4); l=np.clip(.6+(l0-base)+(base-.6)*.18,0,1)
cG=cL.copy(); W0=W; T0=T; Tw=T*((x>750)&(x<950)&(y>355)&(y<690)|star); Ts=T*star
def ramp(cs):
    c=[hx(h) for h in cs]; return cG*(1-m)+np.stack([np.interp(l,[.18,.45,.62,.74,.86,.97],[q[i] for q in c]) for i in range(3)],-1).astype(np.float32)*m
st=smooth(grow((letters|dia)&(L>.5),7),2.4)
def word(cs,tint,mode='w',fat=None):
    global cL,W,T
    cL=ramp(cs) if cs else cG; W=W0*0; T=Tw if mode=='w' else Ts
    o,al=comp(tint)
    if fat:
        f=(st*(1-D))[...,None]; o=o+hx(fat)*f*(1-al); al=al+f*(1-al)
    im=np.dstack([np.where(al>.004,o/np.maximum(al,.004),0),al]); q=al[...,0]>.05
    R=np.where(q.any(1))[0]; C=np.where(q.any(0))[0]
    return Image.fromarray((np.clip(im,0,1)*255).round().astype(np.uint8)[R[0]:R[-1],C[0]:C[-1]])
EM=('#02231A','#053528','#07402F','#0A4A39','#E2B65C','#F8E3AC')
IV=('#D9C79C','#F3E7CB','#FBF3E0','#FFFBF0','#E7BE67','#D9A441')
NV=('#071429','#0D2142','#122B54','#183766','#E2B65C','#F8E3AC')
CC=('#2B1712','#46291F','#553327','#643E30','#E2B65C','#F8E3AC')
def lumi(a): a=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); return a@np.array([.2126,.7152,.0722])
def meas(n,im,wd,w):
    t=np.asarray(im.resize((48,48),Image.LANCZOS)).astype(float)/255; Y_=lumi(t); b_=np.median(np.r_[Y_[0],Y_[-1]]); 
    c=(np.maximum(Y_,b_)+.05)/(np.minimum(Y_,b_)+.05); v=np.sort(c[c>1.25]); print(n,'ink48 median contrast %.1f  px>3: %d'%(np.median(v),(c>3).sum()))
V={
 1:(EM,'#0F6B52','#FFF8EE','#FFF8EE','w',None),
 2:(EM,'#0F6B52','#FFF8EE','#FFF8EE','s','#07402F'),
 3:(EM,'#0F6B52','#FFFFFF','#FFFFFF','w',None),
 4:(None,'#9AD8BC','#0F6B52','#053528','w',None),
 5:(None,'#9AD8BC','#0F6B52','#053528','s','#E0B45C'),
 6:(IV,'#9AD8BC','#0F6B52','#053528','w',None),
 7:(IV,'#9AD8BC','#0F6B52','#053528','s','#FBF3E0'),
 8:(None,'#2E9E74','#17181A','#050506','w',None),
 9:(None,'#3FAE86','#16294A','#070F20','w',None),
 10:(NV,'#0F6B52','#FFF8EE','#FFF8EE','w',None),
 11:(CC,'#6F8F7A','#FBEDE6','#F6E0D8','w',None),
 12:(None,'#0F6B52','#FFF8EE','#FFF8EE','w',None),
}
for n,(cs,t,b0,b1,mo,fat) in V.items():
    wd=word(cs,t,mo,fat); bgim=Image.fromarray((bg(b0,b1)[::2,::2][:1200,:1200]*255).round().astype(np.uint8)) if b0!=b1 else Image.new('RGB',(1200,1200),b0)
    w=int(1200*(.84 if mo=='w' else .86)); q=wd.resize((w,round(wd.height*w/wd.width)),Image.LANCZOS); bgim.paste(q,((1200-w)//2,(1200-q.height)//2),q); bgim.save(S+f'i{n}.png'); meas(n,bgim,wd,w)
print('ok')
