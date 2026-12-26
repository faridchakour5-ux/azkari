#!/usr/bin/env python3
"""الشعارُ الذهبيّ (اعتمده فريد، 24 ديسمبر 2026) من store/logo/salatee-gold-3.png إلى صورٍ بخلفيّةٍ شفّافة:
     store/logo/logo-gold.webp  الشعارُ كاملًا على شفّاف (شاشةُ البداية وأيقونةُ الهاتف صارتا من tools/make-gold-logo-dark.py)
     tools/logo-gold-word.png   كلمةُ «صلاتي» ونقطُها وقطعُ الزليج الملاصقةُ لها، بلا SALATEE ولا القطع المتناثرة (أيقونةُ الإشعار البيضاء، وصورةُ المتجر والإعلان)
   يحتاج: numpy scipy pillow"""
import os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, binary_closing, binary_dilation, label, find_objects
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p=np.asarray(Image.open(ROOT+'/store/logo/salatee-gold-3.png').convert('RGB')).astype(np.float32)/255; H,W,_=p.shape
B=np.median(p[:140,:300].reshape(-1,3),0)
chroma=p.max(2)-p.min(2); solid=(chroma>.17)|(p.mean(2)<.62)
solid=binary_closing(solid,iterations=2,structure=np.ones((3,3)))        # لمعاتُ الحافّة داخل الحرف
yy,xx=np.mgrid[0:H,0:W]
band=binary_closing(np.where((yy>572)&(yy<852)&(xx>790)&(xx<1145),solid,False),iterations=7)&(yy>574)&((xx>985)|(yy>768)|solid)   # أرضُ الزليج البيضاء داخل الصاد
ya=binary_closing(np.where((yy>895)&(yy<962)&(xx>310)&(xx<428),solid,False),iterations=6); ta=binary_closing(np.where((yy>410)&(yy<490)&(xx>500)&(xx<585),solid,False),iterations=6)
solid|=band|ya|ta
s=np.clip(gaussian_filter(solid.astype(np.float32),.7)*1.6-.3,0,1)
SH=np.array([.24,.16,.08],np.float32)                                     # الظلُّ الخفيفُ بنّيٌّ داكنٌ شفّاف: لا يتوهّج فوق الأسود
lb,n=label(solid); cnt=np.bincount(lb.ravel()); cnt[0]=0; big=cnt[lb]>9000
sh=np.clip(((B-p)/(B-SH)).mean(2)-.008,0,.8)
ca=np.clip(((B-p)/B).max(2),0,1); edge=(chroma>.09)&~binary_dilation(big,iterations=26)                       # القطعُ الخافتةُ الملوّنة: شفافيّةٌ من لونها
f0=np.clip((p-(1-ca[...,None])*B)/np.maximum(ca[...,None],.02),0,1)
a=np.where(s>.02,np.maximum(s,np.where(edge,ca,sh)),np.where(edge,ca,sh))
f=np.where(s[...,None]>.02,np.clip((p-(1-a[...,None])*B)/np.maximum(a[...,None],.05),0,1),np.where(edge[...,None],f0,SH))
rgba=(np.dstack([f,a])*255).round().astype(np.uint8)
def crop(im,pad=8):
    q=im[...,3]>14; y=np.where(q.any(1))[0]; x=np.where(q.any(0))[0]; return im[max(0,y[0]-pad):y[-1]+pad,max(0,x[0]-pad):x[-1]+pad]
Image.fromarray(crop(rgba)).save(ROOT+'/store/logo/logo-gold.webp',quality=88,alpha_quality=95,method=6)
# الكلمةُ وحدَها: القطعُ الكبيرةُ (الحروف والنقط) وما لاصقها من الزليج يمينَ اللام
lb,n=label(solid); keep=np.zeros((H,W),bool)
for i,o in enumerate(find_objects(lb),1):
    y0,y1,x0,x1=o[0].start,o[0].stop,o[1].start,o[1].stop; A=(lb[o]==i).sum(); cx,cy=(x0+x1)/2,(y0+y1)/2
    word=A>9000 or (x0>300 and x1<440 and 895<y0<940) or (495<x0<590 and 400<cy<580)
    inlay=x0>800 and y0>560 and y1<856 and cx>990 and x1<1150 or (x0>800 and 770<cy<850 and x1<1150)            # زليجُ الصاد نفسِها
    near=os.environ.get('NEAR','1')=='1' and 750<x0 and x1<950 and 355<y0 and y1<680 and A>330
    if word or inlay or near: keep|=lb==i
keep[930:,428:]=False; keep[955:,365:]=False
keep&=xx<1146
k=np.clip(gaussian_filter(keep.astype(np.float32),2.2)*3,0,1); r=rgba.copy(); r[...,3]=(np.where(solid&~keep,0,s)*k*255).astype(np.uint8)
Image.fromarray(crop(r,2)).save(ROOT+'/tools/logo-gold-word.png',optimize=True)
print('✓',Image.open(ROOT+'/store/logo/logo-gold.webp').size,os.path.getsize(ROOT+'/store/logo/logo-gold.webp')//1024,'KB',Image.open(ROOT+'/tools/logo-gold-word.png').size)
