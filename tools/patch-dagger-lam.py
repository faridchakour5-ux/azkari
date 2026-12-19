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

LAM_BASES = ['lamwast', 'lambiday', 'lamwasthahnihay']
# «ل+ئ» المدموجة ترسم بنفسها الشَرطةَ المائلة (الألف) والمدّةَ فوقها كالمطبوع («مَلَٰٓئِكَة»)، فالألفُ الخنجريّة
# بعدها تُرسَم فارغةً — وإلّا ظهرت ألفان (ملاحظةُ فريد، 19 ديسمبر 2026).
LAMYA = ['lamwayehhamzawast', 'lamwayehhamzabiday']
DAG = {'alefmhdouf': 'alefmhdouf.lam', 'alefmhdofwamed': 'alefmhdofwamed.lam'}
LAM_SCALE = 0.80      # طولُ الألف من طول الأصليّة (في المطبوع طويلةٌ: من فوق الحرف إلى نحو رأس اللام)
SLANT = 0.16          # ميلٌ خفيف كالمطبوع (أعلاها إلى اليمين)
GAP = 70              # الفُسحةُ بين الألف وساق اللام (تُرى ولا تمسّ)
LAM_HUG = -GAP        # لا تلاصق اللام (طلبُ فريد: لا تمسّ أيَّ حرف): تبقى على الموضع الخالي بفُسحة GAP
FATHA_GAP = 70        # بين الألف والفتحة أفقيًّا (غيرُ اللام)
ALEF_TOP = 1330       # رأسُ الألف بجانب الفتحة عند نحو رأس اللام (1324) كالمطبوع («ذَٰلِكَ»، «ٱلْكِتَٰبُ»)
TOP_BELOW = {'alefmhdouf.lam': 40, 'alefmhdofwamed.lam': 210, 'alefmhdouf.f': 40, 'alefmhdofwamed.f': 210, 'alefmhdouf.s': 40, 'alefmhdofwamed.s': 210}   # رأسُ الألف دون رأس اللام (ذاتُ المدّة أخفض لتبقى المدّةُ تحت فتحة اللام)

src = sys.argv[1]
import json
_pj = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}
if isinstance(_pj, list): _pj = {}
TALLEX_PAIRS = []
MOVES = _pj.get('moves', [])
XY = _pj.get('xy', [])                                         # موضعٌ خاصّ (إزاحةٌ أفقيّة ورأسيّة) حيث لا يسع غيرُه
NARROW = _pj.get('excl', [])                                   # لا حلَّ بالإزاحة: ألفٌ أقصر (.s)                                  # (القاعدة، التالي، إزاحةُ الألف، إزاحةُ الفتحة) — من tools/dagger-pairs.py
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

newtop = {}; newbot = {}
def make(old, new, SCALE):
    cs = contours(old)
    alef = max(cs, key=lambda c: max(p[1] for p in c[0]) - min(p[1] for p in c[0]) if min(p[1] for p in c[0]) < 600 else -1)
    y0 = min(p[1] for p in alef[0]); y1 = max(p[1] for p in alef[0]); h = y1 - y0
    shift = h * (1 - SCALE)
    pts, flags, ends = [], [], []
    for c in cs:
        if c is alef:
            q = [(x + SLANT * (y - y0) * SCALE, y0 + (y - y0) * SCALE) for x, y in c[0]]
        else:                                    # المدّة: تنزل مع رأس الألف وتميل معه
            q = [(x + SLANT * h * SCALE, y - shift) for x, y in c[0]]
        if c is alef:
            ax1 = max(x for x, _ in q)
        pts += [(round(x), round(y)) for x, y in q]; flags += c[1]; ends.append(len(pts) - 1)
    g = Glyph(); g.numberOfContours = len(ends); g.coordinates = GlyphCoordinates(pts)
    g.flags = bytearray(flags); g.endPtsOfContours = ends; g.program = glyf[old].program
    glyf[new] = g; g.recalcBounds(glyf)
    hmtx[new] = (0, g.xMin)
    if new not in order: order.append(new)
    newbot[new] = round(y0)
    newtop[new] = (round(max(x for x, _ in pts)), round(y0 + h * SCALE))   # الحافّةُ اليمنى للمحرف كلّه (مع المدّة)
for old, new in DAG.items(): make(old, new, LAM_SCALE)
SHORT = 0.52   # في المواضع الضيّقة وحدَها (بين ساقين، tools/dagger-pairs.py): أقصرُ لتسعَها بلا تلامس
DAGS = {o: o + '.s' for o in DAG}
for old, new in DAGS.items(): make(old, new, SHORT)
DAGF = {o: n.replace('.lam', '.f') for o, n in DAG.items()}   # المسبوقةُ بفتحة: يسارَ الفتحة
for o, n in DAG.items():
    f = DAGF[o]; g = Glyph(); src_g = glyf[n]
    g.numberOfContours = src_g.numberOfContours; g.coordinates = GlyphCoordinates(list(src_g.coordinates))
    g.flags = bytearray(src_g.flags); g.endPtsOfContours = list(src_g.endPtsOfContours); g.program = src_g.program
    glyf[f] = g; g.recalcBounds(glyf); hmtx[f] = hmtx[n]; newtop[f] = newtop[n]; newbot[f] = newbot[n]
    if f not in order: order.append(f)
tt.setGlyphOrder(list(glyf.glyphOrder))
NUL = 'alefmhdouf.null'
g = Glyph(); g.numberOfContours = 0; glyf[NUL] = g; hmtx[NUL] = (0, 0)
if NUL not in order: order.append(NUL)
tt.setGlyphOrder(list(glyf.glyphOrder))
ALLNEW = list(DAG.values()) + list(DAGF.values()) + list(DAGS.values()) + [NUL]
gdef = tt['GDEF'].table
gdef.GlyphClassDef.classDefs.update({n: 3 for n in ALLNEW})
if gdef.MarkAttachClassDef:
    for o in DAG:
        for n in (DAG[o], DAGF[o]):
            if o in gdef.MarkAttachClassDef.classDefs: gdef.MarkAttachClassDef.classDefs[n] = gdef.MarkAttachClassDef.classDefs[o]

# ── 2. GSUB: كلُّ ألفٍ خنجريّةٍ ← القصيرة (بعد ccmp الذي يُكوّن ذاتَ المدّة) ──
gsub = tt['GSUB'].table; L = gsub.LookupList.Lookup
single = ot.Lookup(); single.LookupType = 1; single.LookupFlag = 0
ss = ot.SingleSubst(); ss.mapping = dict(DAG); single.SubTable = [ss]; single.SubTableCount = 1
L.append(single); i_single = len(L) - 1
sf = ot.Lookup(); sf.LookupType = 1; sf.LookupFlag = 0
FONLY = ['alefmhdouf']   # ذاتُ المدّة تتلوها همزةٌ غالبًا على ألفٍ طويلة فلا تُزاح يسارًا
s2 = ot.SingleSubst(); s2.mapping = {**{o: DAGF[o] for o in FONLY}, **{DAG[o]: DAGF[o] for o in FONLY}}; sf.SubTable = [s2]; sf.SubTableCount = 1
L.append(sf); i_sf = len(L) - 1
def C(names):
    c = ot.Coverage(); c.glyphs = sorted(names, key=tt.getGlyphID); return c
st = ot.ChainContextSubst(); st.Format = 3
st.BacktrackCoverage = [C(['fatha'])]; st.BacktrackGlyphCount = 1
st.InputCoverage = [C(FONLY + [DAG[o] for o in FONLY])]; st.InputGlyphCount = 1   # البحثُ البسيط أقلُّ رقمًا فيسبق
st.LookAheadCoverage = []; st.LookAheadGlyphCount = 0
r = ot.SubstLookupRecord(); r.SequenceIndex = 0; r.LookupListIndex = i_sf
st.SubstCount = 1; st.SubstLookupRecord = [r]
# استثناءان: الحرفُ التالي فوقه ضمّةٌ تمسّها الألفُ لو أُزيحت يسارًا («وَأَنْهَٰرٞ»، «اِ۬لْمُنشَأَٰتُ») — تبقى فوق الفتحة
ex = []
for nxt, mk in (('rehnihay', 'bidammatan'), ('tehmmefsol', 'damma')):
    e = ot.ChainContextSubst(); e.Format = 3
    e.BacktrackCoverage = [C(['fatha'])]; e.BacktrackGlyphCount = 1
    e.InputCoverage = [C(FONLY + [DAG[o] for o in FONLY])]; e.InputGlyphCount = 1
    e.LookAheadCoverage = [C([nxt]), C([mk])]; e.LookAheadGlyphCount = 2
    e.SubstCount = 0; e.SubstLookupRecord = []
    ex.append(e)
TALLEX = []   # يُملأ في الجولة الثانية: (القاعدة، الحروفُ التالية التي تمسّها الألفُ يسارَ الفتحة)
for base_g, nxts in TALLEX_PAIRS:
    e = ot.ChainContextSubst(); e.Format = 3
    e.BacktrackCoverage = [C(['fatha']), C([base_g])]; e.BacktrackGlyphCount = 2
    e.InputCoverage = [C(FONLY + [DAG[o] for o in FONLY])]; e.InputGlyphCount = 1
    e.LookAheadCoverage = [C(nxts)]; e.LookAheadGlyphCount = 1
    e.SubstCount = 0; e.SubstLookupRecord = []
    ex.append(e)
chain = ot.Lookup(); chain.LookupType = 6; chain.LookupFlag = 0; chain.SubTable = ex + [st]; chain.SubTableCount = len(chain.SubTable)
L.append(chain); i_chain = len(L) - 1
# بعد «ل+ئ» المدموجة: لا شيء (مرشِّحُ العلامات يتخطّى الفتحةَ وغيرَها)
sn = ot.Lookup(); sn.LookupType = 1; sn.LookupFlag = 0
s3 = ot.SingleSubst(); s3.mapping = {n: NUL for n in list(DAG) + list(DAG.values()) + list(DAGF.values())}; sn.SubTable = [s3]; sn.SubTableCount = 1
L.append(sn); i_sn = len(L) - 1
if gdef.Version < 0x00010002:
    gdef.Version = 0x00010002; gdef.MarkGlyphSetsDef = None
if not gdef.MarkGlyphSetsDef:
    m = ot.MarkGlyphSetsDef(); m.MarkSetTableFormat = 1; m.Coverage = []; m.MarkSetCount = 0; gdef.MarkGlyphSetsDef = m
gdef.MarkGlyphSetsDef.Coverage.append(C(list(s3.mapping)))
gdef.MarkGlyphSetsDef.MarkSetCount = len(gdef.MarkGlyphSetsDef.Coverage)
st = ot.ChainContextSubst(); st.Format = 3
st.BacktrackCoverage = [C(LAMYA)]; st.BacktrackGlyphCount = 1
st.InputCoverage = [C(list(s3.mapping))]; st.InputGlyphCount = 1
st.LookAheadCoverage = []; st.LookAheadGlyphCount = 0
r = ot.SubstLookupRecord(); r.SequenceIndex = 0; r.LookupListIndex = i_sn
st.SubstCount = 1; st.SubstLookupRecord = [r]
cn = ot.Lookup(); cn.LookupType = 6; cn.LookupFlag = 0x0010; cn.MarkFilteringSet = gdef.MarkGlyphSetsDef.MarkSetCount - 1
cn.SubTable = [st]; cn.SubTableCount = 1
L.append(cn); i_cn = len(L) - 1
gsub.LookupList.LookupCount = len(L)
for fr in gsub.FeatureList.FeatureRecord:
    if fr.FeatureTag == 'liga':
        fr.Feature.LookupListIndex += [i_chain, i_single, i_cn]; fr.Feature.LookupCount = len(fr.Feature.LookupListIndex)
if NARROW:
    ms = ot.Lookup(); ms.LookupType = 1; ms.LookupFlag = 0
    s4 = ot.SingleSubst(); s4.mapping = {**{DAG[o]: DAGS[o] for o in DAG}, **{DAGF[o]: DAGS[o] for o in DAG}}; ms.SubTable = [s4]; ms.SubTableCount = 1
    L.append(ms); i_ms = len(L) - 1
    subs = []
    for back, dg, nx in NARROW:
        e = ot.ChainContextSubst(); e.Format = 3
        e.BacktrackCoverage = [C([g]) for g in back]; e.BacktrackGlyphCount = len(back)
        e.InputCoverage = [C([dg])]; e.InputGlyphCount = 1
        e.LookAheadCoverage = [C([nx])]; e.LookAheadGlyphCount = 1
        r = ot.SubstLookupRecord(); r.SequenceIndex = 0; r.LookupListIndex = i_ms
        e.SubstCount = 1; e.SubstLookupRecord = [r]; subs.append(e)
    mn = ot.Lookup(); mn.LookupType = 6; mn.LookupFlag = 0; mn.SubTable = subs; mn.SubTableCount = len(subs)
    L.append(mn); i_mn = len(L) - 1; gsub.LookupList.LookupCount = len(L)
    for fr in gsub.FeatureList.FeatureRecord:
        if fr.FeatureTag == 'liga':
            fr.Feature.LookupListIndex.append(i_mn); fr.Feature.LookupCount = len(fr.Feature.LookupListIndex)
    print('مواضعُ ضيّقة (ألفٌ أقصر):', len(subs))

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
            if x < bx1 - 30 and hit_before: return x + GAP + LAM_HUG, y   # تلاصقُ ساقَ اللام (أذن فريد: الألفُ تمسّ اللامَ وحدها)
        else:
            hit_before = True
        if x == int(bx1): hit_before = False
    raise SystemExit('لم يوجد موضعٌ خالٍ: ' + base)
hit_before = False

FG = glyf['fatha']; FG.recalcBounds(glyf)
def shifted(base_a, old_ma, new, fat_a=None, fat_ma=None):
    """غيرُ اللام: يسارَ الفتحة كالمطبوع (طلبُ فريد: الألفُ لا تمسّ الفتحة)، وأسفلُها قربَ أسفل الفتحة.
    إن لم تُعرَف مرساةُ الفتحة على هذه القاعدة فالموضعُ القديم نفسُه وهي أقصر."""
    if base_a is None: return None
    a = ot.Anchor(); a.Format = 1
    if fat_a is not None:
        fx = fat_a.XCoordinate - fat_ma.XCoordinate + FG.xMin        # يسارُ الفتحة
        fy = fat_a.YCoordinate - fat_ma.YCoordinate + FG.yMin        # أسفلُها
        ox = fx - FATHA_GAP - newtop[new][0]                          # أصلُ المحرف: حافّتُه اليمنى قبل الفتحة بفُسحة
        oy = ALEF_TOP - newtop[new][1]
        a.XCoordinate = int(ox + newtop[new][0]); a.YCoordinate = int(oy + newtop[new][1])
        return a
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
        vars_ = [(o, DAG[o]) for o in have] + [(o, DAGF[o]) for o in have] + [(o, DAGS[o]) for o in have]
        cls0 = s.ClassCount; s.ClassCount += len(vars_)
        marks = list(s.MarkCoverage.glyphs); recs = list(s.MarkArray.MarkRecord)
        oldrec = {o: recs[marks.index(o)] for o in have}
        frec = recs[marks.index('fatha')] if 'fatha' in marks else None
        for k, (old, new) in enumerate(vars_):
            mr = ot.MarkRecord(); mr.Class = cls0 + k
            a = ot.Anchor(); a.Format = 1; a.XCoordinate, a.YCoordinate = newtop[new]; mr.MarkAnchor = a
            marks.append(new); recs.append(mr)
        pairs = sorted(zip(marks, recs), key=lambda p: tt.getGlyphID(p[0]))
        s.MarkCoverage.glyphs = [p[0] for p in pairs]; s.MarkArray.MarkRecord = [p[1] for p in pairs]
        s.MarkArray.MarkCount = len(pairs)
        for bn, br in zip(s.BaseCoverage.glyphs, s.BaseArray.BaseRecord):
            for old, new in vars_:
                if bn in LAM_BASES:
                    x, y = place(bn, new, newtop[new])
                    a = ot.Anchor(); a.Format = 1; a.XCoordinate = int(x); a.YCoordinate = int(y)
                    br.BaseAnchor.append(a); done += 1
                else:
                    fz = (new.endswith('.f') or new.endswith('.s')) and frec
                    br.BaseAnchor.append(shifted(br.BaseAnchor[oldrec[old].Class], oldrec[old].MarkAnchor, new,
                        br.BaseAnchor[frec.Class] if fz else None, frec.MarkAnchor if fz else None))
        # (المرساةُ تُضاف أيضًا لمكوّن اللام في المحارف المدموجة أدناه)
for lk in gpos.LookupList.Lookup:
    for s in lk.SubTable:
        s = s.ExtSubTable if lk.LookupType == 9 else s
        if not hasattr(s, 'LigatureCoverage'): continue
        have = [o for o in DAG if o in s.MarkCoverage.glyphs]
        if not have or not any(b in s.LigatureCoverage.glyphs for b in LAM_BASES): continue
        vars_ = [(o, DAG[o]) for o in have] + [(o, DAGF[o]) for o in have] + [(o, DAGS[o]) for o in have]
        cls0 = s.ClassCount; s.ClassCount += len(vars_)
        marks = list(s.MarkCoverage.glyphs); recs = list(s.MarkArray.MarkRecord)
        oldrec = {o: recs[marks.index(o)] for o in have}
        frec = recs[marks.index('fatha')] if 'fatha' in marks else None
        for k, (old, new) in enumerate(vars_):
            mr = ot.MarkRecord(); mr.Class = cls0 + k
            a = ot.Anchor(); a.Format = 1; a.XCoordinate, a.YCoordinate = newtop[new]; mr.MarkAnchor = a
            marks.append(new); recs.append(mr)
        pairs = sorted(zip(marks, recs), key=lambda p: tt.getGlyphID(p[0]))
        s.MarkCoverage.glyphs = [p[0] for p in pairs]; s.MarkArray.MarkRecord = [p[1] for p in pairs]
        s.MarkArray.MarkCount = len(pairs)
        for bn, la in zip(s.LigatureCoverage.glyphs, s.LigatureArray.LigatureAttach):
            for k, comp in enumerate(la.ComponentRecord):
                for old, new in vars_:
                    if bn in LAM_BASES and k == 0:      # المكوّنُ الأوّل منطقيًّا = اللام
                        x, y = place(bn, new, newtop[new])
                        a = ot.Anchor(); a.Format = 1; a.XCoordinate = int(x); a.YCoordinate = int(y)
                        comp.LigatureAnchor.append(a); done += 1
                    else:
                        fz = (new.endswith('.f') or new.endswith('.s')) and frec
                        comp.LigatureAnchor.append(shifted(comp.LigatureAnchor[oldrec[old].Class], oldrec[old].MarkAnchor, new,
                            comp.LigatureAnchor[frec.Class] if fz else None, frec.MarkAnchor if fz else None))
print('قواعدُ لامٍ رُبطت:', done)

# ── 4. إزاحاتٌ أفقيّة سياقيّة: الألفُ يسارَ الفتحة وبعدها حرفٌ طويلٌ قريب (tools/dagger-pairs.py) ──
if MOVES or XY:
    GL = gpos.LookupList.Lookup
    singles = {}
    def xsingle(dx):
        if dx in singles: return singles[dx]
        lk = ot.Lookup(); lk.LookupType = 1; lk.LookupFlag = 0
        sp = ot.SinglePos(); sp.Format = 1; sp.ValueFormat = 0x0001
        sp.Coverage = C(['fatha'] + list(DAG.values()) + list(DAGF.values()) + list(DAGS.values())); v = ot.ValueRecord(); v.XPlacement = dx; sp.Value = v
        lk.SubTable = [sp]; lk.SubTableCount = 1; GL.append(lk); singles[dx] = len(GL) - 1
        return singles[dx]
    idx = []
    def rule(back, inp, ahead, si, dx):
        st = ot.ChainContextPos(); st.Format = 3
        st.BacktrackCoverage = [C([g]) for g in back]; st.BacktrackGlyphCount = len(back)
        st.InputCoverage = [C([g]) for g in inp]; st.InputGlyphCount = len(inp)
        st.LookAheadCoverage = [C([g]) for g in ahead]; st.LookAheadGlyphCount = len(ahead)
        r = ot.PosLookupRecord(); r.SequenceIndex = si; r.LookupListIndex = xsingle(dx)
        st.PosCount = 1; st.PosLookupRecord = [r]
        lk = ot.Lookup(); lk.LookupType = 8; lk.LookupFlag = 0; lk.SubTable = [st]; lk.SubTableCount = 1
        GL.append(lk); idx.append(len(GL) - 1)
    def xysingle(dx, dy):
        lk = ot.Lookup(); lk.LookupType = 1; lk.LookupFlag = 0
        sp = ot.SinglePos(); sp.Format = 1; sp.ValueFormat = 0x0003
        sp.Coverage = C(['fatha'] + list(DAG.values()) + list(DAGF.values()) + list(DAGS.values()))
        v = ot.ValueRecord(); v.XPlacement = dx; v.YPlacement = dy; sp.Value = v
        lk.SubTable = [sp]; lk.SubTableCount = 1; GL.append(lk); return len(GL) - 1
    for m in XY:
        st = ot.ChainContextPos(); st.Format = 3
        st.BacktrackCoverage = [C([g]) for g in m['back']]; st.BacktrackGlyphCount = len(m['back'])
        st.InputCoverage = [C([g]) for g in m['inp']]; st.InputGlyphCount = 1
        st.LookAheadCoverage = [C([g]) for g in m['ahead']]; st.LookAheadGlyphCount = len(m['ahead'])
        r = ot.PosLookupRecord(); r.SequenceIndex = 0; r.LookupListIndex = xysingle(m['dx'], m['dy'])
        st.PosCount = 1; st.PosLookupRecord = [r]
        lk = ot.Lookup(); lk.LookupType = 8; lk.LookupFlag = 0; lk.SubTable = [st]; lk.SubTableCount = 1
        GL.append(lk); idx.append(len(GL) - 1)
    for m in MOVES:
        rule(m['back'], m['inp'], m['ahead'], 0, m['dx'])                  # الألفُ يمينًا
        if m['fdx']: rule(m['fback'], m['finp'], m['ahead'], 0, m['fdx'])  # والفتحةُ يمينًا لتبقى الفُسحة
    gpos.LookupList.LookupCount = len(GL)
    for fr in gpos.FeatureList.FeatureRecord:
        if fr.FeatureTag == 'mkmk':
            fr.Feature.LookupListIndex.extend(idx); fr.Feature.LookupCount = len(fr.Feature.LookupListIndex)
    print('إزاحاتٌ سياقيّة:', len(idx))

tt.flavor = 'woff2'; out = io.BytesIO(); tt.save(out); raw = out.getvalue()
base = re.sub(r'-[0-9a-f]{8}$', '', os.path.basename(src).rsplit('.', 1)[0])
dst = f'fonts/{base}-{hashlib.sha1(raw).hexdigest()[:8]}.woff2'
open(dst, 'wb').write(raw); print('كُتب', dst)
if len(sys.argv) > 3: open(sys.argv[3], 'w').write(dst)
