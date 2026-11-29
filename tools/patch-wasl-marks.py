#!/usr/bin/env python3
"""علامةُ الوصل في الخطّ المغربيّ (ورش) على هيئة المصحف المحمّديّ المطبوع — طلبُ فريد (29 نوفمبر 2026).

قوبل بالمطبوع (سورة النور 59–62):
  • الوصلُ بعد فتحة  (ا + فتحة + U+06EC): شَرطةُ فتحةٍ فوق الألف، وفوقها نقطةٌ صغيرةٌ منفصلة.
    كان المحرف `ishmamwafatha` يرسم الشَرطةَ فوق ونقطةً كبيرةً تحتها ملاصقةً للألف → أُعيد ترتيبُه.
  • الوصلُ بعد ضمّة (ا + ضمّة + U+06EC): نقطةٌ صغيرةٌ فوق الألف وشَرطةٌ أفقيّةٌ قصيرةٌ تقطع الألفَ من وسطه.
    كان الخطّ يرسم نقطةً كبيرةً تُغطّي الضمّة → محرفٌ جديد `ishmamwadamma` بقاعدة دمجٍ (ضمّة + U+06EC).
  • الوصلُ بعد كسرة (`alimalawakasra`) سليمٌ بتأكيد فريد: لا يُمَسّ.
لا يتغيّر حرفٌ من النصّ ولا ترميز؛ الرسمُ وحدَه. المحرفُ العامّ `ishmam` (يُستعمل لغير الوصل) لا يُمَسّ.

  python3 tools/patch-wasl-marks.py IN.woff2 OUT.woff2
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import RecordingPen, DecomposingRecordingPen
from fontTools.ttLib.tables import otTables as ot

src, dst = sys.argv[1], sys.argv[2]
tt = TTFont(src)
glyf = tt['glyf']; hmtx = tt['hmtx']; gs = tt.getGlyphSet()

def contours(name):
    g = glyf[name]; coords, ends, flags = g.getCoordinates(glyf)
    out = []; s = 0
    for e in ends:
        out.append((list(coords[s:e+1]), list(flags[s:e+1]))); s = e + 1
    return out

def bbox(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)

def xform(pts, sx=1, sy=1, cx=0, cy=0, dx=0, dy=0):
    return [((x - cx) * sx + cx + dx, (y - cy) * sy + cy + dy) for x, y in pts]

def build(parts):
    coords = []; ends = []; flags = []
    for pts, fl in parts:
        coords += [(round(x), round(y)) for x, y in pts]; flags += fl; ends.append(len(coords) - 1)
    g = Glyph(); g.numberOfContours = len(ends); g.coordinates = GlyphCoordinates(coords)
    g.endPtsOfContours = ends; g.flags = bytearray(flags); g.program = None
    from fontTools.ttLib.tables import ttProgram
    g.program = ttProgram.Program(); g.program.fromBytecode(b'')
    g.recalcBounds(glyf)
    return g

# ── المكوّنات من الخطّ نفسِه ──
iw = contours('ishmamwafatha')
dash_iw = max(iw, key=lambda c: bbox(c[0])[1])     # الشَرطةُ العليا (y أعلى)
dot_iw  = min(iw, key=lambda c: bbox(c[0])[1])     # النقطةُ الكبيرة السفلى
fa = contours('fatha')[0]                            # شَرطةُ الفتحة العاديّة

# إطارُ ishmamwafatha: مرساه (184,973)؛ والفتحةُ العاديّة مرساها (222,966) → نضع الشَرطةَ حيث تقع الفتحةُ العاديّة
FA_DX, FA_DY = 184 - 222, 973 - 966
dash = (xform(fa[0], dx=FA_DX, dy=FA_DY), fa[1])
dx0, dy0, dx1, dy1 = bbox(dash[0])
dash_cx = (dx0 + dx1) / 2

# النقطةُ الصغيرة: نصفُ النقطة الأصليّة تقريبًا (المطبوعُ: قطرُها نحو 40% من طول الشَرطة)
bx0, by0, bx1, by1 = bbox(dot_iw[0]); bcx, bcy = (bx0 + bx1) / 2, (by0 + by1) / 2
S = 0.60
small = xform(dot_iw[0], S, S, bcx, bcy)
sx0, sy0, sx1, sy1 = bbox(small); sh = sy1 - sy0
GAP = 70

# (1) الفتحة: شَرطةٌ ثم نقطةٌ صغيرةٌ فوقها بفراغ
dot_f = (xform(small, dx=dash_cx - (sx0 + sx1) / 2, dy=(dy1 + GAP) - sy0), dot_iw[1])
g_fatha = build([dash, dot_f])

# (2) الضمّة — في الإطار نفسِه (المرساة نفسُها): الألفُ تمتدّ y −416…912 وأوسطُه ≈ 248، ومركزُه x ≈ 215
ALEF_TOP, ALEF_MID, ALEF_CX = 912, 248, 215
dot_d = (xform(small, dx=ALEF_CX - (sx0 + sx1) / 2, dy=(ALEF_TOP + 95) - sy0), dot_iw[1])
# شَرطةٌ أفقيّةٌ تقطع الألف: شكلُ الفتحة نفسِه (طرفاها مستديران) مُسطَّحٌ أفقيًّا ومقصَّرٌ قليلًا
fx0, fy0, fx1, fy1 = bbox(fa[0]); fcx, fcy = (fx0 + fx1) / 2, (fy0 + fy1) / 2
bar = xform(fa[0], 0.92, 0.85, fcx, fcy, dx=ALEF_CX - fcx, dy=ALEF_MID - fcy)
g_damma = build([dot_d, (bar, fa[1])])

# ── تثبيتُ المحارف في الخطّ ──
glyf['ishmamwafatha'] = g_fatha
NEW = 'ishmamwadamma'
order = tt.getGlyphOrder()
if NEW not in order:
    tt.setGlyphOrder(order + [NEW])
glyf[NEW] = g_damma
glyf.glyphOrder = tt.getGlyphOrder()
hmtx[NEW] = (0, g_damma.xMin)
hmtx['ishmamwafatha'] = (hmtx['ishmamwafatha'][0], g_fatha.xMin)
tt['GDEF'].table.GlyphClassDef.classDefs[NEW] = 3          # علامة

# GSUB: (ضمّة + إشمام) و(إشمام + ضمّة) → ishmamwadamma — في جدول الدمج نفسِه الذي فيه ishmamwafatha
gsub = tt['GSUB'].table; done = 0
for lk in gsub.LookupList.Lookup:
    for st in lk.SubTable:
        t = st.ExtSubTable if lk.LookupType == 7 else st
        if not hasattr(t, 'ligatures'): continue
        if not any(L.LigGlyph == 'ishmamwafatha' for ligs in t.ligatures.values() for L in ligs): continue
        for first, comp in (('damma', 'ishmam'), ('ishmam', 'damma')):
            L = ot.Ligature(); L.LigGlyph = NEW; L.Component = [comp]; L.CompCount = 2
            t.ligatures.setdefault(first, []).append(L); done += 1
assert done == 2, 'لم أجد جدولَ الدمج'

# GPOS: المحرفُ الجديد علامةٌ بمرساة ishmamwafatha وصنفِها في كلّ جداول التعليق على الأساس
gpos = tt['GPOS'].table; added = 0
for lk in gpos.LookupList.Lookup:
    for st in lk.SubTable:
        t = st.ExtSubTable if lk.LookupType == 9 else st
        cov = getattr(t, 'MarkCoverage', None)
        if not cov or 'ishmamwafatha' not in cov.glyphs or NEW in cov.glyphs: continue
        src_rec = t.MarkArray.MarkRecord[cov.glyphs.index('ishmamwafatha')]
        rec = ot.MarkRecord(); rec.Class = src_rec.Class
        a = ot.Anchor(); a.Format = 1; a.XCoordinate = src_rec.MarkAnchor.XCoordinate; a.YCoordinate = src_rec.MarkAnchor.YCoordinate
        rec.MarkAnchor = a
        pairs = list(zip(cov.glyphs, t.MarkArray.MarkRecord)) + [(NEW, rec)]
        pairs.sort(key=lambda p: tt.getGlyphID(p[0]))
        cov.glyphs = [p[0] for p in pairs]; t.MarkArray.MarkRecord = [p[1] for p in pairs]
        t.MarkArray.MarkCount = len(pairs); added += 1
assert added >= 1, 'لم أجد جدولَ التعليق'
tt.flavor = 'woff2'
tt.save(dst)
print('✓', dst, '— GSUB +%d، GPOS +%d' % (done, added))
