#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
الخطُّ المغربيّ يرسم نصَّ ورش كما في المصحف المحمّديّ الرقميّ الرسميّ — طلبُ فريد، 22 ديسمبر 2026.

    python3 tools/patch-muhammadi-marks.py <الخطّ الحاليّ> <الخطّ الجديد>

السبب: نصُّ التطبيق بترميز مجمع الملك فهد، والخطُّ (AALMAGHRIBI) له ترميزٌ خاصٌّ به، فكانت علاماتٌ تخرج بغير شكلها
(التنوين معكوسٌ، والألفُ المقصورة ياءٌ راجعة، والوقف «صلے»، وعلاماتُ النقل دائرةٌ…). ورسومُها الصحيحة كلُّها موجودةٌ في الخطّ نفسِه.
تصل هذه الأداةُ بينهما (cmap وGSUB في ccmp) ولا ترسم محرفًا جديدًا، ولا يتغيّر من النصّ حرف.
استُخرجت القواعدُ بمقابلة 6214 آيةً كلمةً كلمةً بما ينشره almoshaf-almohammadi.ma. ثم يُشغَّل islah-tadakhul-warsh.py.
"""
import copy, sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot
from fontTools.otlLib import builder as B

tt = TTFont(sys.argv[1]); cm = tt.getBestCmap(); glyf = tt['glyf']; GD = tt['GDEF'].table.GlyphClassDef.classDefs
G = lambda c: cm[c]
order = tt.getGlyphOrder()
from fontTools.ttLib.tables._g_l_y_f import Glyph
def G0():
    g = Glyph(); g.numberOfContours = 0; return g
def new(name, src=None, cls=3):
    glyf.glyphs[name] = copy.deepcopy(glyf[src]) if src else copy.deepcopy(G0())
    tt['hmtx'].metrics[name] = tt['hmtx'][src] if src else (0, 0)
    if name not in glyf.glyphOrder: glyf.glyphOrder.append(name)
    GD[name] = cls
def cmap(d):
    for t in tt['cmap'].tables:
        if t.isUnicode():
            for c, g in d.items(): t.cmap[c] = g
A, AH, F, K, D = G(0x627), G(0x623), G(0x64e), G(0x650), G(0x64f); AM = G(0x622)
ISH, MAD, DAG, SUK, MIM = G(0x6ec), G(0x653), G(0x670), G(0x652), G(0x6e2)
IML = G(0x6ed); WAQ = G(0x610); LAM, NOON, THAL, YEH = G(0x644), G(0x646), G(0x630), G(0x64a)
SHD, MEEM, HEH, QAF, ZAIN, SHEEN = G(0x651), G(0x645), G(0x647), G(0x642), G(0x632), G(0x634)
new('naql', SUK)                                                                       # U+06DF: كان يُرسَم سكونًا
W5, W6, W5M, W6M = G(0x201e), G(0x201d), G(0x3b), G(0x201c)
cmap({0x657: G(0x64b), 0x64b: G(0x657), 0x656: G(0x64d), 0x64d: G(0x656), 0x65e: G(0x64c), 0x64c: G(0x658),
      0x649: YEH, 0x6d6: WAQ, 0x6ea: IML, 0x6df: 'naql', 0x6e5: W5, 0x6e6: W6})
N7 = G(0x6e7); N8 = G(0x6e8)

# (المدخل، ما بعده، البديل) — الأخصُّ أوّلًا؛ None = أيُّ شيء
C = lambda c: G(c)
R = [
 # التسهيل: نقطةٌ بعد الألف
 ([A, F, 'naql'], [LAM, F], [A, F, C(0x2e)]), ([A, F, 'naql'], [THAL, F], [A, F, C(0x2e)]), ([A, F, 'naql'], [NOON, ZAIN], [A, F, C(0x2e)]),
 ([A, F, 'naql'], [SHEEN, SUK, HEH], [A, F, C(0x2e)]), ([A, F, 'naql'], [LAM, SUK, QAF], [A, F, C(0x2e)]),
 ([AH, F, 'naql'], None, [AH, F, C(0x2e)]),
 ([A, 'naql'], [LAM, F], [C(0x2e), A]),
 # الإبدال: «هؤلاء اَ۟لهة»، «السماء اَ۟ية»، «جاء اُ۟مة»
 ([A, F, 'naql'], [LAM, K], [C(0x2d), A]), ([A, F, 'naql'], [YEH, F], [C(0x2d), A]), ([A, D, 'naql'], [MEEM, SHD], [A, C(0x2a)]),
 ([SUK, 'naql'], None, [SUK, C(0xb0)]),
 # النقل وهمزةُ الوصل
 ([A, F, 'naql'], None, [C(0x6f8)]), ([A, D, 'naql'], None, [C(0x6f6)]), ([A, K, 'naql'], None, [C(0x6f9)]), ([A, 'naql'], None, [C(0x6f7)]),
 ([A, F, ISH], [LAM, F, AM], None), ([A, F, ISH], [LAM], [C(0x6f0)]), ([A, K, ISH], None, [C(0x6f1)]), ([A, D, ISH], None, [C(0x6f4)]),
 ([A, K, IML], [NOON, SHD], [C(0xfe79)]), ([A, K, IML], [NOON, F], [C(0xfe79)]), ([A, K, IML], [LAM, F], [C(0xfe79)]),
 ([A, K, IML], [LAM, SHD], [C(0xfe79)]), ([A, K, IML], [THAL, F], [C(0xfe79)]),
 ([A, F, IML], None, [C(0x22)]), ([A, K, IML], None, [C(0x27)]), ([A, D, IML], None, [C(0xe8)]),
 # «ءَاٰ۬منتم» ثم «اٰل» و«آٰلله»
 ([A, DAG, ISH], None, [A, ISH, C(0x61b)]), ([A, DAG], None, [C(0x2014), A]), ([AM, DAG], None, [C(0x2014), AM]), ([A, DAG, MAD], None, [C(0x2014), AM]),
 # ميمُ الإقلاب مع الحركة
 ([D, MIM], None, [C(0x65b)]), ([K, MIM], None, [C(0x659)]), ([F, MIM], None, [C(0x65a)]),
 # الواو والياء الصغيرتان: المدُّ معهما، والوقفُ على الحرف قبلهما
 ([W5, MAD, WAQ], None, [WAQ, W5M]), ([W6, MAD, WAQ], None, [WAQ, W6M]), ([W5, WAQ, MAD], None, [WAQ, W5M]),
 ([W5, MAD], None, [W5M]), ([W6, MAD], None, [W6M]), ([W5, WAQ], None, [WAQ, W5]), ([W6, WAQ], None, [WAQ, W6]),
 # «فادّٰرَٰٔتم»
 *[([G(0x631)] + m, [G(0x62a)], [G(0x631), F, C(0xfe7b)]) for m in ([F, DAG, G(0x654)], [G(0x654), F, DAG], [F, G(0x654), DAG])],
 # «تَامَ۬نَّا»
 *[([MEEM, F, ISH, NOON] + m, None, [C(0xfbeb)]) for m in ([SHD, F, A], [F, SHD, A])],
]
WAW, REH, DAL, ZAY = G(0x648), G(0x631), G(0x62f), ZAIN
INL, INLM, LD = G(0x61b), G(0xd7), G(0x686)       # الألفُ الصغيرة في السطر، ومعها المدّ، واللامُ بألفها
YH, WH = G(0x626), G(0x624)
def sf(*t):                                       # الشدّةُ والفتحةُ بأيّ ترتيب
    return [[SHD, F] + list(t), [F, SHD] + list(t), [F] + list(t)]
R += [([b] + [x for x in m], None, [b] + [x for x in m if x not in (DAG, MAD)] + [INLM])
      for b in (WAW, THAL, REH, DAL, ZAY, G(0x621)) for m in sf(DAG, MAD) + sf(MAD, DAG)]
R += [([b] + m, None, [b] + m[:-1] + [INL]) for b in (WAW, THAL, REH, DAL, ZAY, G(0x621), AH) for m in sf(DAG)]
# «ملَٰٓئكة»: المحرفُ المدموج (لـئ) يرسم الألفَ والمدَّ بنفسه؛ و«البلَٰٓؤا» محرفٌ واحد
R += [([LAM] + m, [YH], [LAM] + m[:-2]) for m in sf(DAG, MAD) + sf(MAD, DAG)]
R += [([LAM] + m, [YEH, G(0x654)], [LAM] + m[:-2]) for m in sf(DAG, MAD) + sf(MAD, DAG)]
R += [([LAM] + m, [WH], [C(0xa3)]) for m in ([F, DAG, MAD], [F, MAD, DAG])]
R += [([LAM] + m, None, [LD] + m[:-1]) for m in sf(DAG)]
# الكسرةُ تحت ر ز و: الشكلُ المنخفض
K2 = G(0x6e3)
R += [([b, SHD, K], None, [b, SHD, K2]) for b in (REH, ZAY, WAW)] + [([b, K, SHD], None, [b, SHD, K2]) for b in (REH, ZAY, WAW)] + [([b, K], None, [b, K2]) for b in (REH, ZAY, WAW)]
# الشدّةُ مع الكسرة أو التنوين والوقف: البدائلُ التي يستعملها الموقع
KN, KN2, DN2 = G(0x656), G(0x64d), G(0x64c); HZ = G(0x654); KASH = G(0x640); WAWH = [F]
R = [x for t, out in ((K, G(0xfc62)), (KN, G(0x60a)), (KN2, G(0x609))) for x in (([SHD, t, WAQ], None, [out, SHD, WAQ]), ([t, SHD, WAQ], None, [out, SHD, WAQ]))] + R
R += [([SHD, DN2], None, [SHD, G(0xfe72)]), ([DN2, SHD], None, [SHD, G(0xfe72)])] + [([b, KN2], None, [b, G(0x6eb)]) for b in (REH, ZAY)]
R = [([N8, D], None, [D, 'noonwast']), ([N7, K], None, [K, C(0xfbe7)]),                 # يقدّم HarfBuzz الحرفَ الصغير على الحركة
     ([AH, F, YEH, IML], [MEEM], [AH, F, YH]), ([AH, F, IML, YEH], [MEEM], [AH, F, YH]), ([AH, F, YH, K], [MEEM, SHD], [AH, F, YH]),   # «أئمّة»
     ([G(0x633), D, KASH, HZ, D], None, [G(0x633), D, G(0x65c), MAD, HZ, D]),            # «ليسـۥٓـُٔوا»
     ] + R
S1 = {N7: C(0xfbe7), N8: 'noonwast'}            # «النبيـۧن» ياءٌ في السطر، و«فنـۨجي» نونٌ فيه

L = []                                        # (lookup, هل يُستدعى من الميزة)
def lig(m):
    lk = B.buildLookup([B.buildLigatureSubstSubtable(m)]); return lk
def add(lk, top): L.append((lk, top)); return len(L) - 1
def cov(gs):
    c = ot.Coverage(); c.glyphs = list(gs); return c
def chain(inp, ahead, idx, back=()):
    st = ot.ChainContextSubst(); st.Format = 3
    st.BacktrackCoverage = [cov([g] if isinstance(g, str) else g) for g in back]; st.BacktrackGlyphCount = len(back)
    st.InputCoverage = [cov([g]) for g in inp]; st.InputGlyphCount = len(inp)
    st.LookAheadCoverage = [cov([g]) for g in (ahead or [])]; st.LookAheadGlyphCount = len(ahead or [])
    st.SubstLookupRecord = []
    if idx is not None:
        r = ot.SubstLookupRecord(); r.SequenceIndex = 0; r.LookupListIndex = idx; st.SubstLookupRecord = [r]
    st.SubstCount = len(st.SubstLookupRecord); return st
def lookup(sts, typ):
    lk = ot.Lookup(); lk.LookupType = typ; lk.LookupFlag = 0; lk.SubTable = sts; lk.SubTableCount = len(sts); return lk
mult = {}; sts = []; cache = {}
for n, (inp, ahead, out) in enumerate(R):
    if out is None: sts.append(chain(inp, ahead, None)); continue
    if len(out) == 1: to = out[0]
    else: to = 'mhm.%d' % n; new(to, None, 1); mult[to] = out
    key = (tuple(inp), to if len(out) == 1 else tuple(out))
    if key not in cache: cache[key] = add(lig({tuple(inp): to}), False)
    sts.append(chain(inp, ahead, cache[key]))
add(lookup(sts, 6), True)
ms = ot.MultipleSubst(); ms.mapping = mult; add(lookup([ms], 2), True)
s = ot.SingleSubst(); s.mapping = S1; add(lookup([s], 1), True)
# أُ: الهمزةُ على وسط الألف كما في المطبوع، إلّا بعد اللام (لام ألف)
s = ot.SingleSubst(); s.mapping = {AH: C(0x671)}; i = add(lookup([s], 1), False)
marks = [F, K, D, SUK, SHD, 'shaddawafatha'] if 'shaddawafatha' in order else [F, K, D, SUK, SHD]
add(lookup([chain([AH], [D], None, [LAM]), chain([AH], [D], None, [marks, LAM]), chain([AH], [D], None, [marks, marks, LAM]), chain([AH], [D], i)], 6), True)

# تُوضع قبل كلّ ما في الخطّ من قواعد
gs = tt['GSUB'].table; LL = gs.LookupList.Lookup; n = len(L)
def shift(o, by):
    if hasattr(o, 'SubstLookupRecord') and o.SubstLookupRecord:
        for r in o.SubstLookupRecord: r.LookupListIndex += by
    for v in list(getattr(o, '__dict__', {}).values()):
        for x in (v if isinstance(v, list) else [v]):
            if hasattr(x, '__dict__') and not isinstance(x, ot.SubstLookupRecord): shift(x, by)
for lk in LL: shift(lk, n)
gs.LookupList.Lookup = [l for l, _ in L] + LL; gs.LookupList.LookupCount = len(gs.LookupList.Lookup)
tops = [k for k, (_, t) in enumerate(L) if t]
for fr in gs.FeatureList.FeatureRecord:
    fr.Feature.LookupListIndex = [x + n for x in fr.Feature.LookupListIndex]
    if fr.FeatureTag == 'ccmp': fr.Feature.LookupListIndex = tops + fr.Feature.LookupListIndex
    fr.Feature.LookupCount = len(fr.Feature.LookupListIndex)
tt.setGlyphOrder(list(glyf.glyphOrder)); tt.flavor = 'woff2'; tt.save(sys.argv[2]); print('✓', sys.argv[2], len(R), 'قاعدة')
