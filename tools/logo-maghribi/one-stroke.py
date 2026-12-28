#!/usr/bin/env python3
"""شعارُ «نَفَسٌ واحد» (طلبُ فريد، 28 ديسمبر 2026): «صلاتے» بحروفٍ مغربيّةٍ مرسومةٍ لنا، وياؤها الراجعةُ تصعد قوسًا حول الكلمة وعليه خمسُ معيّنات (الصلواتُ الخمس).
   /usr/local/bin/python3 tools/logo-maghribi/one-stroke.py <مجلّد> يكتب i22.png (زمرّديّ) وi23.png (عاجيّ على زمرّديّ) وi24.png (ذهبيّ على أسود)."""
import os,sys,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as G
from scipy.interpolate import CubicSpline, PchipInterpolator as PC
OUT=(sys.argv[1] if len(sys.argv)>1 else '.').rstrip('/')+'/'
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
def stroke(pts,n=2600,mod=.13):
    P=np.array(pts,float); d=np.r_[0,np.cumsum(np.maximum(np.hypot(*np.diff(P[:,:2],axis=0).T),1e-3)**.6)]
    t=np.linspace(0,d[-1],n); cs=CubicSpline(d,P[:,:2],bc_type='natural'); c=cs(t); v=cs(t,1); a=np.arctan2(v[:,1],v[:,0]); w=PC(d,P[:,2])(t)*(1-mod+2*mod*np.abs(np.sin(a+np.pi/5))**1.3)
    return np.c_[c,w]
SAD=[(604,438,9),(622,386,22),(660,326,34),(714,288,40),(772,288,43),(828,322,44),(870,374,44),(880,424,43),(838,456,41),(768,462,38),(694,462,35),(636,464,33),(596,450,33),
     (564,400,38),(524,310,43),(480,206,45),(432,118,41),(378,76,34),(334,92,31),(326,130,37)]
ALEF=[(514,-92,37),(552,-46,48),(572,60,50),(566,216,44),(536,350,37),(490,428,37),(444,460,37),(402,440,29),(386,392,18),(396,336,8)]
KNOT=[(594,446,29),(576,484,31),(544,492,30),(514,464,24),(500,418,15)]
TA=[(330,318,31),(312,348,27),(328,394,33),(312,442,35),(262,456,31)]
mv=lambda s,dx=-16,dy=-34:[(x+dx,y+dy,w) for x,y,w in s]
SAD,ALEF,KNOT,TA=mv(SAD),mv(ALEF),mv(KNOT),mv(TA)
def ring(cx,cy,rx,ry,a0,a1,w0,w1,pt=13):
    o=[]
    for f in np.linspace(0,1,15):
        a=np.radians(a0+(a1-a0)*f); k=1+pt/ry*np.exp(-((np.degrees(a)-90)/30)**2); o.append((cx+rx*k*np.cos(a),cy-ry*k*np.sin(a),w0+(w1-w0)*f))
    return o
CX,CY,R=524,172,466
YA=TA+[(188,444,32),(140,496,39),(168,560,45),(296,604,48),(500,628,46)]
RING=ring(CX,CY,R,R,-52,203,40,13)
def rast(qs,W,H):
    im=Image.new('L',(W,H)); d=ImageDraw.Draw(im)
    for q in qs:
        for x,y,w in q: r=max(w,.8)/2; d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    return np.asarray(im)>127
aa=lambda M:np.clip((G(M.astype(np.float32),1.6)-.5)*2.1+.5,0,1)
def build(col,K=2.0,pad=70,beads=True,fat=0,mosaic=True):
    W,H=int((1000+2*pad)*K),int((1000+2*pad)*K); ox,oy=(pad-20)*K,(pad+320)*K
    tr=lambda s:[(x*K+ox,y*K+oy,(w+fat)*K) for x,y,w in s]
    word=[stroke(tr(s)) for s in (SAD,ALEF,KNOT)]; yr=stroke(tr(YA+RING),7000); cut=int(np.argmin(np.hypot(yr[:,0]-(560*K+ox),yr[:,1]-(590*K+oy))))
    a,b,g=map(hx,(col['ink'],col['ink2'],col['gold']))
    yy=np.linspace(0,1,H,dtype=np.float32)[:,None,None]; C=np.broadcast_to(a*(1-yy)+b*yy,(H,W,3)).copy(); A=aa(rast(word+[yr],W,H))
    # الشريطُ الواحد: من لون الحرف إلى الذهب
    idx=np.zeros((H,W),np.float32); seg=Image.new('F',(W,H)); ds=ImageDraw.Draw(seg)
    for i in range(cut,len(yr),4):
        x,y,w=yr[i]; r=w/2+4*K; ds.ellipse((x-r,y-r,x+r,y+r),fill=float((i-cut)/(len(yr)-cut)))
    f=np.clip((G(np.asarray(seg),3)-.02)/.30,0,1); f=(f*f*(3-2*f))[...,None]; near=np.asarray(seg)>0
    gg=g*(1.06-.16*yy); C=np.where(near[...,None],C*(1-f)+gg*f,C)
    wm=aa(rast(word+[yr[:cut]],W,H))[...,None]; ya=np.broadcast_to(a*(1-yy)+b*yy,(H,W,3)); 
    keep=aa(rast(word,W,H))[...,None]; C=C*(1-keep)+ya*keep
    if mosaic:
        s=word[0]; n=len(s); q=s[int(n*.145):int(n*.46)].copy(); L=np.r_[0,np.cumsum(np.hypot(*np.diff(q[:,:2],axis=0).T))]; T=L[-1]; st=15.5*K; S=3
        tl=Image.new('RGB',(W,H),col['grout']); dr=ImageDraw.Draw(tl); pal=col['tiles']; N=round(T/st); st=T/N
        def at(u,row):
            i=min(np.searchsorted(L,u),len(q)-6); x,y,w=q[i]; t=q[i+5,:2]-q[i,:2]; t=t/np.hypot(*t); return np.array([x,y])+np.array([-t[1],t[0]])*row*w*.26,np.arctan2(t[1],t[0]),w
        for j in range(N):
            c,an,w=at((j+.5)*st,0); R=st*.56
            if j%2==0: p=[(c[0]+(R if z%2==0 else R*.66)*np.cos(an+z*np.pi/8),c[1]+(R if z%2==0 else R*.66)*np.sin(an+z*np.pi/8)) for z in range(16)]; fl=pal[0]
            else: R=st*.36; p=[(c[0]+R*np.cos(an+z*np.pi/2),c[1]+R*np.sin(an+z*np.pi/2)) for z in range(4)]; fl=pal[2]
            dr.polygon(list(map(tuple,p)),fill=fl)
            if j%2:
                for row in (-1,1):
                    c,an,w=at((j+.5)*st,row); R=st*.44; dr.polygon([(c[0]+R*np.cos(an+z*np.pi/3),c[1]+R*np.sin(an+z*np.pi/3)) for z in range(6)],fill=pal[1])
        u=np.linspace(0,1,len(q)); env=np.clip(np.minimum(u/.09,(1-u)/.09),0,1)**.55; i1=q.copy(); i1[:,2]=np.maximum(q[:,2]-11*K,1)*env; i2=i1.copy(); i2[:,2]=np.where(i1[:,2]>2,i1[:,2]+4*K,0)
        B2=aa(rast([i2],W,H))[...,None]; B1=aa(rast([i1],W,H))[...,None]; C=C*(1-B2)+g*B2; C=C*(1-B1)+np.asarray(tl.filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(.7)),np.float32)/255*B1
    # المعيّنات: نقطتا التاء، والخمسُ على القوس
    def loz(cx,cy,r,c0,ang=0,ringc=None):
        nonlocal C,A
        S=1; x=(np.arange(W)-(cx*K+ox))/K; y=(np.arange(H)-(cy*K+oy))[:,None]/K; ca,sa=np.cos(ang),np.sin(ang); d=np.abs(x*ca+y*sa)+np.abs(-x*sa+y*ca)
        def put(rr,cc):
            nonlocal C,A
            m=np.clip((rr-d)*K/1.41+.5,0,1).astype(np.float32); C=C*(1-m[...,None])+cc*m[...,None]; return m
        if ringc is not None:
            m=np.clip((r+8-d)*K/1.41+.5,0,1); A=A*(1-m)
        m=put(r,c0); A=np.maximum(A,m)
        if r>20: put(r*.52,hx(col['core'])); put(r*.30,c0)
    loz(246,206,33,g); loz(316,206,33,g)
    pos=[]
    for a_ in (10,50,90,130,170):
        t=np.radians(a_); k=1+13/R0*np.exp(-((a_-90)/30)**2); X,Y=CX+R0*k*np.cos(t),CY-R0*k*np.sin(t); pos.append((X,Y))
        if beads: loz(X,Y,25,g,ang=-t+np.pi/2,ringc=1)
    return Image.fromarray((np.dstack([C,A]).clip(0,1)*255).round().astype(np.uint8)),(ox,oy,K,pos)
R0=R
EM=dict(ink='#0B5140',ink2='#04301F',gold='#C48E38',grout='#FFF8EA',tiles=('#0F6B52','#B5613C','#C48E38'),core='#FFF8EE')
IV=dict(ink='#FFFBF1',ink2='#F1E4C6',gold='#E2B661',grout='#FFF9EC',tiles=('#0F6B52','#B5613C','#C48E38'),core='#0A4A39')
GD=dict(ink='#F6DC9C',ink2='#CE9A48',gold='#E2B661',grout='#FFF9EC',tiles=('#0F6B52','#B5613C','#C48E38'),core='#101113')
def icon(im,b0,b1,frac,n=1200):
    a=np.asarray(im)[...,3]>20; r=np.where(a.any(1))[0]; c=np.where(a.any(0))[0]; q=im.crop((c[0],r[0],c[-1]+1,r[-1]+1)); w=round(n*frac); s=w/max(q.size); q=q.resize((round(q.width*s),round(q.height*s)),1)
    yy,xx=np.mgrid[0:n,0:n]/n; t=np.clip(np.hypot(xx-.5,yy-.45)/.75,0,1)[...,None]; t=t*t*(3-2*t); o=Image.fromarray(((hx(b0)*(1-t)+hx(b1)*t)*255).round().astype(np.uint8)).convert('RGBA'); o.alpha_composite(q,((n-q.width)//2,(n-q.height)//2)); return o.convert('RGB')
V={22:(EM,'#FFF9F0','#FBF0DF'),23:(IV,'#0F6B52','#053528'),24:(GD,'#17181A','#050506')}
def one(n):
    c,b0,b1=V[n]; icon(build(c,fat=4)[0],b0,b1,.875).save(OUT+f'i{n}.png')
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(3) as p: p.map(one,V)
