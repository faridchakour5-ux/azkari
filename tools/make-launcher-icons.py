#!/usr/bin/env python3
"""يولّد كلَّ أيقونات التطبيق من الشعار الذهبيّ (أمرُ فريد، 24 ديسمبر 2026: «اجعله في logo الهاتف»).
   المصدر: tools/logo-gold-word.png (يولّده tools/make-gold-logo.py من store/logo/salatee-gold-3.png): كلمةُ «صلاتي» الذهبيّة ونقطُها والزليجُ
   الملاصق، بلا SALATEE ولا القطع المتناثرة لأنّها لا تُقرأ صغيرة. والخلفيّةُ عاجيّةٌ كخلفيّة الشعار نفسِه.
   الشعارُ السابق (Vibes الزمرّديّ) في سجلّ git؛ وtools/logo-glyph.svg باقٍ لصورة المتجر الخضراء (store/logo-light.svg) وحدَها.
   الناتج: icons/{icon-180,icon-192,icon-512,icon-1024,maskable-512}.png (الموقع/PWA/متجر Play)
           native/android-res/mipmap-*/ic_launcher{,_round,_foreground}.png + drawable-* + values/ic_launcher_background.xml.
   يحتاج: pip install pillow """
import os
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BG='#FFF8EE'
WORD=Image.open(os.path.join(ROOT,'tools','logo-gold-word.png')).convert('RGBA')
def png(size, frac, bg=True, mono=None, fat=0):
    """مربّعٌ وفيه الكلمةُ بعرض frac منه، في الوسط"""
    S=1536; w=round(S*frac); q=WORD.resize((w,round(WORD.height*w/WORD.width)),Image.LANCZOS)
    a=q.getchannel('A')
    if mono:
        ImageDraw.Draw(a).rectangle((round(w*.6),0,round(w*.82),round(q.height*.53)),fill=0)      # بلا قطع الزليج المنفصلة: تصير نقطًا مبهمة
        if fat: a=a.filter(ImageFilter.MaxFilter(fat))
        q=Image.new('RGBA',q.size,mono); q.putalpha(a)
    else:
        rgb=ImageEnhance.Contrast(ImageEnhance.Brightness(ImageEnhance.Color(q.convert('RGB')).enhance(1.12)).enhance(.93)).enhance(1.1); rgb.putalpha(a); q=rgb   # ذهبٌ أعمقُ قليلًا ليبين صغيرًا
    im=Image.new('RGBA',(S,S),BG if bg else (255,255,255,0)); im.alpha_composite(q,((S-q.width)//2,(S-q.height)//2))
    im=im.resize((size,size),Image.LANCZOS)
    if size<=200 and not mono: im=im.filter(ImageFilter.UnsharpMask(.6,60,0))
    return im
def masked(im, radius):
    s=im.width; m=Image.new('L',(s*4,s*4),0); ImageDraw.Draw(m).rounded_rectangle((0,0,s*4-1,s*4-1),radius=round(radius*s*4),fill=255)
    out=im.copy(); out.putalpha(m.resize((s,s),Image.LANCZOS)); return out   # لونُ الحافة يبقى عاجيًّا (لا خطَّ رماديًّا)
# ---------- أيقونات الموقع ----------
for name,size,frac in (('icon-1024.png',1024,.84),('icon-512.png',512,.84),('icon-192.png',192,.88),('icon-180.png',180,.86),('maskable-512.png',512,.70)):
    png(size,frac).convert('RGB').save(os.path.join(ROOT,'icons',name),optimize=True)
# ---------- أندرويد ----------
OUT=os.path.join(ROOT,'native','android-res')
DENS={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
for d,k in DENS.items():
    p=os.path.join(OUT,'mipmap-'+d); os.makedirs(p,exist_ok=True)
    png(round(108*k),59/108).save(os.path.join(p,'ic_launcher_foreground.png'),optimize=True)   # المتكيّفة: العاجيُّ كاملًا والكلمةُ داخل المنطقة الآمنة
    b=png(round(48*k),.88)                                                                       # القديمة (أندرويد < 8)
    masked(b,.2).save(os.path.join(p,'ic_launcher.png')); masked(png(round(48*k),.80),.5).save(os.path.join(p,'ic_launcher_round.png'))
    # أيقونةُ الإشعار الصغيرة: ظلٌّ أبيض على شفّاف (شرطُ أندرويد، يلوّنها النظام)
    p=os.path.join(OUT,'drawable-'+d); os.makedirs(p,exist_ok=True)
    png(round(24*k),1,bg=False,mono='#FFFFFF',fat=15).save(os.path.join(p,'ic_stat_icon.png'))
p=os.path.join(OUT,'drawable-nodpi'); os.makedirs(p,exist_ok=True)
masked(png(192,.88),.2).save(os.path.join(p,'ic_notif_large.png'))
v=os.path.join(OUT,'values'); os.makedirs(v,exist_ok=True)
open(os.path.join(v,'ic_launcher_background.xml'),'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">%s</color>\n</resources>\n'%BG)
print('✓ الأيقونات: الشعارُ الذهبيّ على عاجيّ')
