#!/usr/bin/env python3
"""يولّد كلَّ أيقونات التطبيق من الشعار المتّجهيّ tools/logo-glyph.svg.
   الشعار (اختيارُ فريد، 23 ديسمبر 2026): «صلاتي» بحروف خطّ أميري (OFL) عاجيّةً بنقطٍ ذهبيّة على تدرّج التطبيق الأخضر.
   في الملفّ: الحروفُ بلون #000 والنقطُ بلون #001 (علامةٌ للتلوين لا لونٌ يظهر).
   الناتج: icons/{icon-180,icon-192,icon-512,icon-1024,maskable-512}.png و icons/logo.svg (الموقع/PWA/متجر Play)
           native/android-res/mipmap-*/ic_launcher{,_round,_foreground}.png + drawable-* + values/ic_launcher_background.xml.
   يحتاج: pip install cairosvg pillow """
import io, os, re
import cairosvg
from PIL import Image, ImageDraw
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INK='#FBF6EA'; GOLD_A,GOLD_B='#EBCB85','#C9973F'          # عاجيّ، وذهبيٌّ من فاتحٍ إلى غامق
BG=[('0','#0E6B52'),('.5','#0A5441'),('1','#063D30')]      # تدرّجُ ترويسات التطبيق
SRC=open(os.path.join(ROOT,'tools','logo-glyph.svg'),encoding='utf8').read()
X,Y,W,H=[float(v) for v in re.search(r'viewBox="([^"]+)"',SRC)[1].split()]
BODY,DOTS=[re.search(r'fill="%s" d="([^"]+)"'%c,SRC)[1] for c in ('#000','#001')]
def svg(frac, bg=True, mono=None):
    """مربّعٌ 512 وفيه الكلمةُ بعرض frac منه، في الوسط تمامًا"""
    s=512*frac/W
    d=('<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1">'+''.join('<stop offset="%s" stop-color="%s"/>'%x for x in BG)+'</linearGradient>'
       '<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="%g" x2="0" y2="%g"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient></defs>'%(Y,Y+H,GOLD_A,GOLD_B))
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'+d+('<rect width="512" height="512" fill="url(#b)"/>' if bg else '')+
      '<g transform="translate(%g %g) scale(%g)"><path fill="%s" d="%s"/><path fill="%s" d="%s"/></g></svg>'%(256-(X+W/2)*s,256-(Y+H/2)*s,s,mono or INK,BODY,mono or 'url(#g)',DOTS))
def png(size, *a, **k):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg(*a,**k).encode(),output_width=size,output_height=size))).convert('RGBA')
def masked(im, radius):
    s=im.width; m=Image.new('L',(s*4,s*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,s*4-1,s*4-1),radius=round(radius*s*4),fill=255)
    out=Image.new('RGBA',(s,s),(0,0,0,0)); out.paste(im,(0,0),m.resize((s,s),Image.LANCZOS)); return out
# ---------- أيقونات الموقع ----------
for name,size,frac in (('icon-1024.png',1024,.645),('icon-512.png',512,.645),('icon-192.png',192,.68),('icon-180.png',180,.68),('maskable-512.png',512,.58)):
    png(size,frac).convert('RGB').save(os.path.join(ROOT,'icons',name),optimize=True)
open(os.path.join(ROOT,'icons','logo.svg'),'w',encoding='utf8').write(svg(.645))
# ---------- أندرويد ----------
OUT=os.path.join(ROOT,'native','android-res')
DENS={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
for d,k in DENS.items():
    p=os.path.join(OUT,'mipmap-'+d); os.makedirs(p,exist_ok=True)
    png(round(108*k),48/108).save(os.path.join(p,'ic_launcher_foreground.png'),optimize=True)   # المتكيّفة: التدرّجُ كاملًا والكلمةُ داخل المنطقة الآمنة
    b=png(round(48*k),.72)                                                                       # القديمة (أندرويد < 8)
    masked(b,.2).save(os.path.join(p,'ic_launcher.png')); masked(b,.5).save(os.path.join(p,'ic_launcher_round.png'))
    # أيقونةُ الإشعار الصغيرة: ظلٌّ أبيض على شفّاف (شرطُ أندرويد، يلوّنها النظام)
    p=os.path.join(OUT,'drawable-'+d); os.makedirs(p,exist_ok=True)
    png(round(24*k),23/24,bg=False,mono='#FFFFFF').save(os.path.join(p,'ic_stat_icon.png'))
p=os.path.join(OUT,'drawable-nodpi'); os.makedirs(p,exist_ok=True)
masked(png(192,.7),.2).save(os.path.join(p,'ic_notif_large.png'))
v=os.path.join(OUT,'values'); os.makedirs(v,exist_ok=True)
open(os.path.join(v,'ic_launcher_background.xml'),'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">%s</color>\n</resources>\n'%BG[1][1])
print('✓ الأيقونات: عاجيّ ونقطٌ ذهبيّة على التدرّج الأخضر')
