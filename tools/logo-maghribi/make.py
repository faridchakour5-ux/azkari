#!/usr/bin/env python3
"""شعارُ «صلاتي» بحروفٍ مغربيّةٍ مبسوطة (طلبُ فريد، 28 ديسمبر 2026): /usr/local/bin/python3 tools/logo-maghribi/make.py <مجلّد> يكتب i13.png … i21.png.
   الحروفُ مرسومةٌ لنا نقطةً نقطة (مسارُ القلم وعرضُه: SAD، ALEF، KNOT، YA، YB)، لا من أيّ خطٍّ جاهز. والمعيّناتُ والزليجُ المتناثر من شعارنا (d*.png، t_*.png)."""
import os,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as G
from scipy.interpolate import CubicSpline
def stroke(pts,n=900):
    P=np.array(pts,float); d=np.r_[0,np.cumsum(np.maximum(np.hypot(*np.diff(P[:,:2],axis=0).T),1e-3)**.5*10)]
    t=np.linspace(0,d[-1],n); from scipy.interpolate import PchipInterpolator as PC
    c=CubicSpline(d,P[:,:2],bc_type='natural')(t); return np.c_[c,PC(d,P[:,2])(t)]
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; OUT=(sys.argv[1] if len(sys.argv)>1 else '.').rstrip('/')+'/'
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
K=2.0
SAD=[(604,438,9),(626,384,20),(674,322,31),(742,284,38),(816,288,42),(886,326,44),(942,382,44),(954,430,44),(906,460,42),(820,464,36),(720,464,32),(640,466,31),(596,452,32),
     (566,404,37),(534,336,42),(498,256,42),(456,190,38),(408,160,32),(368,176,30),(362,210,36)]
ALEF=[(518,78,36),(552,110,46),(567,184,46),(561,274,40),(534,358,34),(490,428,36),(444,460,36),(402,440,28),(388,392,18),(398,338,8)]
KNOT=[(594,446,28),(576,482,29),(544,490,28),(514,462,22),(500,418,14)]
YA=[(336,330,30),(318,358,26),(334,400,31),(318,446,33),(274,458,31),(246,438,29),(228,402,29),(198,400,27),(180,430,25),(196,452,28),(232,476,38),(241,526,48),(206,582,50),(148,604,47),(86,574,41),(50,512,32),(50,440,24),(78,376,16),(128,340,7)]
YB=[(336,330,30),(318,358,26),(334,400,31),(318,446,33),(268,458,30),(206,470,31),(166,506,37),(176,552,45),(240,574,50),(380,577,50),(560,570,43),(730,550,29),(872,512,7)]
SB,SE=0.215,0.62   # مجالُ الزليج على الصاد (نسبةٌ من طول الشريط)
def mask(polys,W,H):
    im=Image.new('L',(W,H)); d=ImageDraw.Draw(im)
    for q in polys:
        for x,y,w in q: r=max(w,1)/2; d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    return np.asarray(im)>127
def build(ya,col,simple,ox,oy,W,H,fat=0,seed=3):
    """يُعيد RGBA. col: dict(ramp=[غامق،أساس،فاتح],gold=[..],tiles)"""
    tr=lambda s:[(x*K+ox,y*K+oy,(w+fat)*K) for x,y,w in s]
    qs=[stroke(tr(s),2600) for s in (SAD,ALEF,KNOT,ya)]; M=mask(qs,W,H)
    m=np.clip((G(M.astype(np.float32),2.0)-.5)*2.2+.5,0,1); d=edt(M); gy,gx=np.gradient(G(np.minimum(d,30),5)); nl=np.hypot(gx,gy)+1e-4; li=(-gx*.55-gy*.83)/nl*np.clip(1-d/30,0,1)*np.clip(nl*2,0,1)
    c0,c1,c2=map(hx,col['ramp']); g0,g1=map(hx,col['gold'])
    v=np.clip(.5-li*.5,0,1)[...,None]; C=np.where(v<.5,c0+(c1-c0)*v*2,c1+(c2-c1)*(v*2-1))
    if col is GD: yy=np.linspace(1.13,.86,H,dtype=np.float32)[:,None,None]; C=np.clip(C*yy,0,1)
    rim=(np.clip((d-3)/3,0,1)*np.clip((11-d)/3,0,1))[...,None]*col.get('rim',1); gl=np.clip(.55+li*.45,0,1)[...,None]; C=C*(1-rim)+(g0+(g1-g0)*gl)*rim
    # شريطُ الزليج داخل الصاد
    s=qs[0]; n=len(s); a,b=int(n*.16),int(n*.47); seg=s[a:b]
    tl=Image.new('RGB',(W,H),'#FBF5E8'); dr=ImageDraw.Draw(tl); L=np.r_[0,np.cumsum(np.hypot(*np.diff(seg[:,:2],axis=0).T))]; T=L[-1]; step=36*K/2; pal=col['tiles']; rng=np.random.default_rng(seed)
    for row in (-1,1,0):
        for j,u in enumerate(np.arange(0 if row else step/2,T,step)):
            i=min(np.searchsorted(L,u),len(seg)-2); x,y,w=seg[i]; t=seg[i+1,:2]-seg[i,:2]; t=t/np.hypot(*t); nr=np.array([-t[1],t[0]]); c=np.array([x,y])+nr*row*w*.27; ang=np.arctan2(t[1],t[0])
            R=step*(.47 if row else .5); kd=8 if not row and j%2==0 else 6
            if not row and j%2==0: pt=[(c[0]+(R if q%2==0 else R*.62)*np.cos(ang+q*np.pi/8),c[1]+(R if q%2==0 else R*.62)*np.sin(ang+q*np.pi/8)) for q in range(16)]
            else: pt=[(c[0]+R*.86*np.cos(ang+q*np.pi/3),c[1]+R*.86*np.sin(ang+q*np.pi/3)) for q in range(6)]
            dr.polygon([tuple(p) for p in pt],fill=pal[(j+(row>0)*2)%len(pal)] if row else pal[0 if j%2==0 else 1])
    env=np.clip(np.minimum(np.linspace(0,1,len(seg))/.10,(1-np.linspace(0,1,len(seg)))/.12),0,1); q=seg.copy(); q[:,2]=np.maximum(q[:,2]-9*K,1)*env**.6; B=G(mask([q],W,H).astype(np.float32),1.2)
    q[:,2]=np.where(q[:,2]>2,q[:,2]+3.4*K,0); Bo=G(mask([q],W,H).astype(np.float32),1.2)
    gg=(g0+(g1-g0)*.45)
    C=C*(1-Bo[...,None])+gg*Bo[...,None]; C=C*(1-B[...,None])+np.asarray(tl,np.float32)/255*B[...,None]
    im=Image.fromarray((np.dstack([C,m]).clip(0,1)*255).round().astype(np.uint8))
    def put(f,cx,cy,sz):
        z=Image.open(HERE+f); z=z.resize((round(sz*K*z.width/z.height),round(sz*K)),1); im.alpha_composite(z,(round(cx*K+ox-z.width/2),round(cy*K+oy-z.height/2)))
    e=8 if simple else 0
    put('d0.png',290,258,56+e); put('d1.png',356-e*.3,258,56+e)
    if ya is YA: put('d2.png',116,672,50+e); put('d3.png',180,672,50+e)
    if not simple: put(f"t_{col['t']}.png",700,150,228)
    return im
EM=dict(ramp=('#02281C','#07402F','#0E5A44'),gold=('#B9862F','#F3D588'),tiles=('#0F6B52','#B0633F','#7A8B3A','#1C8A68'),t='g')
GD=dict(ramp=('#A8762A','#DBA94F','#F9E2A2'),gold=('#8A5C1C','#FFF0C0'),tiles=('#0F6B52','#B0633F','#7A8B3A','#1C8A68'),t='m',rim=.35)
IV=dict(ramp=('#E3D4AE','#FBF3E0','#FFFDF6'),gold=('#C99A45','#EBC677'),tiles=('#0F6B52','#B0633F','#7A8B3A','#1C8A68'),t='m',rim=.8)
def icon(im,b0,b1,frac,n=1200):
    a=np.asarray(im)[...,3]>20; r=np.where(a.any(1))[0]; c=np.where(a.any(0))[0]; q=im.crop((c[0],r[0],c[-1]+1,r[-1]+1)); w=round(n*frac); q=q.resize((w,round(q.height*w/q.width)),1)
    yy,xx=np.mgrid[0:n,0:n]/n; t=np.clip(np.hypot(xx-.5,yy-.47)/.72,0,1)[...,None]; t=t*t*(3-2*t); o=Image.fromarray(((hx(b0)*(1-t)+hx(b1)*t)*255).round().astype(np.uint8)).convert('RGBA'); o.alpha_composite(q,((n-w)//2,(n-q.height)//2)); return o.convert('RGB')
V={1:(YA,EM,'#FFF8EE','#FFF8EE',False),2:(YA,EM,'#FFF8EE','#FFF8EE',True),3:(YB,EM,'#FFF8EE','#FFF8EE',True),
   4:(YA,IV,'#0F6B52','#053528',True),5:(YB,IV,'#0F6B52','#053528',True),6:(YA,GD,'#0F6B52','#053528',True),
   7:(YB,GD,'#0F6B52','#053528',True),8:(YA,GD,'#17181A','#050506',True),9:(YB,GD,'#17181A','#050506',True)}
def one(n):
    y,c,b0,b1,si=V[n]; icon(build(y,c,si,110,70,2300,1520,fat=7 if si else 0),b0,b1,.80).save(OUT+f'i{n+12}.png')
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(3) as p: p.map(one,V)
