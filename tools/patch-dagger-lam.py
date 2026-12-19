#!/usr/bin/env python3
"""الألفُ الخنجريّة على اللام في الخطّ المغربيّ (ورش) — بجانب ساق اللام لا فوقها.

طلبُ فريد (19 ديسمبر 2026) بصورةٍ من المصحف المحمّديّ المطبوع («وَمَلَٰٓئِكَتَهُۥ»، الأحزاب 56):
في المطبوع تُكتب الألفُ الصغيرة بعد اللام شَرطةً قصيرةً مائلةً على يسار ساق اللام في نصفها الأعلى،
والمدّةُ فوقها عند رأس اللام. وكان الخطُّ يضع محرفَ الألف الخنجريّة (طوله نحو 1000 وحدة) فوق رأس
اللام مباشرةً، فيمتدّ الساقُ كأنّه ألفٌ زائدة فوق الكلمة.

ما تفعله الأداة (النصُّ لا يتغيّر حرفًا؛ محرفان جديدان وقواعدُ موضع فقط):
  1. محرفان جديدان `alefmhdouf.lam` و`alefmhdofwamed.lam`: الألفُ نفسُها مقصورةً (LAM_SCALE) مائلةً
     قليلًا، والمدّةُ كما هي فوقها.
  2. GSUB (ميزة liga، آخرَ بحث): كلُّ ألفٍ خنجريّةٍ في ورش تُستبدل بالقصيرة — في المطبوع قصيرةٌ في
     كلّ موضع (كانت بطول الألف تقريبًا فتعلو السطرَ كأنّها ألفٌ زائدة).
  3. GPOS (جدول ربط العلامات بالقاعدة): صنفٌ جديد للمحرفين؛ على قاعدةِ اللام (LAM_BASES) يسارَ ساقها
     بفُسحة ورأسُها دون رأس اللام، وعلى غيرها موضعُها الأصليّ نفسُه (أسفلُها حيث كان) وهي أقصر.
الاستعمال:  python3 tools/patch-dagger-lam.py fonts/maghribi-XXXXXXXX.woff2
ثم:          python3 tools/islah-tadakhul-warsh.py fonts/maghribi-<الجديد>.woff2 --check
"""
import hashlib, io, os, re, sys
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.freetypePen import FreeTypePen

LAM_BASES = ['lamwast', 'lambiday', 'lamwayehhamzawast', 'lamwayehhamzabiday', 'lamwasthahnihay']
DAG = {'alefmhdouf': 'alefmhdouf.lam', 'alefmhdofwamed': 'alefmhdofwamed.lam'}
LAM_SCALE = 0.52      # طولُ الألف القصيرة من طول الأصليّة
SLANT = 0.16          # ميلٌ خفيف كالمطبوع (أعلاها إلى اليمين)
GAP = 60              # الفُسحةُ بين الألف (ومدّتها) وساق اللام
TOP_BELOW = {'alefmhdouf.lam': 40, 'alefmhdofwamed.lam': 210}   # رأسُ الألف دون رأس اللام (ذاتُ المدّة أخفض لتبقى المدّةُ تحت فتحة اللام)

src = sys.argv[1]
tt = TTFont(src); tt.flavor = None
b = io.BytesIO(); tt.save(b); tt = TTFont(io.BytesIO(b.getvalue()))
glyf = tt['glyf']; hmtx = tt['hmtx']; gs = tt.getGlyphSet()
order = tt.getGlyphOrder()
if any(n in order for n in DAG.values()):
    sys.exit('المحرفان موجودان أصلًا — الخطُّ مُرقَّعٌ من قبل')

# ── 1. المحرفان الجديدان ──
def contours(g):
    c, ends, fl = glyf[g].getCoordinates(glyf); out = []; s = 0
    for e in ends:
        out.append(([tuple(p) for p in c[s:e + 1]], list(fl[s:e + 1]))); s = e + 1
    return out

newtop = {}
for old, new in DAG.items():
    cs = contours(old)
    alef = max(cs, key=lambda c: max(p[1] for p in c[0]) - min(p[1] for p in c[0]) if min(p[1] for p in c[0]) < 600 else -1)
    y0 = min(p[1] for p in alef[0]); y1 = max(p[1] for p in alef[0]); h = y1 - y0
    shift = h * (1 - LAM_SCALE)
    pts, flags, ends = [], [], []
    for c in cs:
        if c is alef:
            q = [(x + SLANT * (y - y0) * LAM_SCALE, y0 + (y - y0) * LAM_SCALE) for x, y in c[0]]
        else:                                    # المدّة: تنزل مع رأس الألف وتميل معه
            q = [(x + SLANT * h * LAM_SCALE, y - shift) for x, y in c[0]]
        if c is alef:
            ax1 = max(x for x, _ in q)
        pts += [(round(x), round(y)) for x, y in q]; flags += c[1]; ends.append(len(pts) - 1)
    g = Glyph(); g.numberOfContours = len(ends); g.coordinates = GlyphCoordinates(pts)
    g.flags = bytearray(flags); g.endPtsOfContours = ends; g.program = glyf[old].program
    glyf[new] = g; g.recalcBounds(glyf)
    hmtx[new] = (0, g.xMin)
    if new not in order: order.append(new)
    newtop[new] = (round(max(x for x, _ in pts)), round(y0 + h * LAM_SCALE))   # الحافّةُ اليمنى للمحرف كلّه (مع المدّة)
tt.setGlyphOrder(list(glyf.glyphOrder))
gdef = tt['GDEF'].table
gdef.GlyphClassDef.classDefs.update({n: 3 for n in DAG.values()})
if gdef.MarkAttachClassDef:
    for o, n in DAG.items():
        if o in gdef.MarkAttachClassDef.classDefs: gdef.MarkAttachClassDef.classDefs[n] = gdef.MarkAttachClassDef.classDefs[o]

# ── 2. GSUB: كلُّ ألفٍ خنجريّةٍ ← القصيرة (بعد ccmp الذي يُكوّن ذاتَ المدّة) ──
gsub = tt['GSUB'].table; L = gsub.LookupList.Lookup
single = ot.Lookup(); single.LookupType = 1; single.LookupFlag = 0
ss = ot.SingleSubst(); ss.mapping = dict(DAG); single.SubTable = [ss]; single.SubTableCount = 1
L.append(single); i_single = len(L) - 1
gsub.LookupList.LookupCount = len(L)
for fr in gsub.FeatureList.FeatureRecord:
    if fr.FeatureTag == 'liga':
        fr.Feature.LookupListIndex.append(i_single); fr.Feature.LookupCount = len(fr.Feature.LookupListIndex)

# ── 3. GPOS: المرساةُ يسارَ ساق اللام ──
SC = 0.25   # دقّةُ البحث (بكسل لكلّ وحدة)
def ink(g, x0, y0, w, h, dx=0, dy=0):
    pen = FreeTypePen(gs); gs[g].draw(pen)
    return np.asarray(pen.array(width=w, height=h, transform=(SC, 0, 0, SC, (dx - x0) * SC, (dy - y0) * SC), contain=False)) > 0.5
def place(base, new, anc):
    """أقربُ موضعٍ يسارَ ساق اللام لا يمسّ فيه المحرفُ الجديدُ اللامَ بفُسحة GAP، ورأسُه دون رأسها."""
    bp = BoundsPen(gs); gs[base].draw(bp); bx0, by0, bx1, top = bp.bounds
    y = top - TOP_BELOW[new]                       # موضعُ مرساة المحرف (رأسُ الألف)
    X0, Y0 = bx0 - 1600, -400; W, H = int((bx1 - X0 + 200) * SC), int((top + 900 - Y0) * SC)
    B = ink(base, X0, Y0, W, H)
    k = int(GAP * SC); Bd = B.copy()
    for _ in range(k):
        o = Bd.copy(); o[1:] |= Bd[:-1]; o[:-1] |= Bd[1:]; o[:, 1:] |= Bd[:, :-1]; o[:, :-1] |= Bd[:, 1:]; Bd = o
    for x in range(int(bx1), int(bx0) - 1500, -10):  # من يمين اللام إلى يسارها: أوّلُ موضعٍ خالٍ بعد الساق
        M = ink(new, X0, Y0, W, H, x - anc[0], y - anc[1])
        if not (M & Bd).any():
            if x < bx1 - 30 and hit_before: return x, y
        else:
            hit_before = True
        if x == int(bx1): hit_before = False
    raise SystemExit('لم يوجد موضعٌ خالٍ: ' + base)
hit_before = False

def shifted(base_a, old_ma, new):
    """غيرُ اللام: الموضعُ القديم نفسُه (أسفلُ الألف حيث كان)؛ المحرفُ أقصرُ فقط."""
    if base_a is None: return None
    a = ot.Anchor(); a.Format = 1
    a.XCoordinate = base_a.XCoordinate - old_ma.XCoordinate + newtop[new][0]
    a.YCoordinate = base_a.YCoordinate - old_ma.YCoordinate + newtop[new][1]
    return a

gpos = tt['GPOS'].table
done = 0
for lk in gpos.LookupList.Lookup:
    for s in lk.SubTable:
        s = s.ExtSubTable if lk.LookupType == 9 else s
        if getattr(s, 'Format', 0) != 1 or not hasattr(s, 'BaseCoverage'): continue
        have = [o for o in DAG if o in s.MarkCoverage.glyphs]
        if not have or not any(b in s.BaseCoverage.glyphs for b in LAM_BASES): continue
        cls0 = s.ClassCount; s.ClassCount += len(have)
        marks = list(s.MarkCoverage.glyphs); recs = list(s.MarkArray.MarkRecord)
        oldrec = {o: recs[marks.index(o)] for o in have}
        for k, old in enumerate(have):
            new = DAG[old]
            mr = ot.MarkRecord(); mr.Class = cls0 + k
            a = ot.Anchor(); a.Format = 1; a.XCoordinate, a.YCoordinate = newtop[new]; mr.MarkAnchor = a
            marks.append(new); recs.append(mr)
        pairs = sorted(zip(marks, recs), key=lambda p: tt.getGlyphID(p[0]))
        s.MarkCoverage.glyphs = [p[0] for p in pairs]; s.MarkArray.MarkRecord = [p[1] for p in pairs]
        s.MarkArray.MarkCount = len(pairs)
        for bn, br in zip(s.BaseCoverage.glyphs, s.BaseArray.BaseRecord):
            for old in have:
                if bn in LAM_BASES:
                    x, y = place(bn, DAG[old], newtop[DAG[old]])
                    a = ot.Anchor(); a.Format = 1; a.XCoordinate = int(x); a.YCoordinate = int(y)
                    br.BaseAnchor.append(a); done += 1; print('  ', bn, DAG[old], int(x), int(y))
                else:
                    br.BaseAnchor.append(shifted(br.BaseAnchor[oldrec[old].Class], oldrec[old].MarkAnchor, DAG[old]))
        # (المرساةُ تُضاف أيضًا لمكوّن اللام في المحارف المدموجة أدناه)
for lk in gpos.LookupList.Lookup:
    for s in lk.SubTable:
        s = s.ExtSubTable if lk.LookupType == 9 else s
        if not hasattr(s, 'LigatureCoverage'): continue
        have = [o for o in DAG if o in s.MarkCoverage.glyphs]
        if not have or not any(b in s.LigatureCoverage.glyphs for b in LAM_BASES): continue
        cls0 = s.ClassCount; s.ClassCount += len(have)
        marks = list(s.MarkCoverage.glyphs); recs = list(s.MarkArray.MarkRecord)
        oldrec = {o: recs[marks.index(o)] for o in have}
        for k, old in enumerate(have):
            new = DAG[old]
            mr = ot.MarkRecord(); mr.Class = cls0 + k
            a = ot.Anchor(); a.Format = 1; a.XCoordinate, a.YCoordinate = newtop[new]; mr.MarkAnchor = a
            marks.append(new); recs.append(mr)
        pairs = sorted(zip(marks, recs), key=lambda p: tt.getGlyphID(p[0]))
        s.MarkCoverage.glyphs = [p[0] for p in pairs]; s.MarkArray.MarkRecord = [p[1] for p in pairs]
        s.MarkArray.MarkCount = len(pairs)
        for bn, la in zip(s.LigatureCoverage.glyphs, s.LigatureArray.LigatureAttach):
            for k, comp in enumerate(la.ComponentRecord):
                for old in have:
                    if bn in LAM_BASES and k == 0:      # المكوّنُ الأوّل منطقيًّا = اللام
                        x, y = place(bn, DAG[old], newtop[DAG[old]])
                        a = ot.Anchor(); a.Format = 1; a.XCoordinate = int(x); a.YCoordinate = int(y)
                        comp.LigatureAnchor.append(a); done += 1; print('  ', bn, DAG[old], int(x), int(y))
                    else:
                        comp.LigatureAnchor.append(shifted(comp.LigatureAnchor[oldrec[old].Class], oldrec[old].MarkAnchor, DAG[old]))
print('قواعدُ لامٍ رُبطت:', done)

tt.flavor = 'woff2'; out = io.BytesIO(); tt.save(out); raw = out.getvalue()
base = re.sub(r'-[0-9a-f]{8}$', '', os.path.basename(src).rsplit('.', 1)[0])
dst = f'fonts/{base}-{hashlib.sha1(raw).hexdigest()[:8]}.woff2'
open(dst, 'wb').write(raw); print('كُتب', dst)
