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
import copy, io, sys
import uharfbuzz as hb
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
     ([G(0x633), D, KASH, HZ, D], None, [G(0x633), D, KASH, G(0x65c), MAD, KASH, HZ, D]),            # «ليسـۥٓـُٔوا»
     ] + R
# ─── الفحصُ الأدقّ (صورةُ كلّ كلمة، لا أسماءُ المحارف): قواعدُ بكتابة التطبيق ثم كتابة الموقع ───────────────
OFF = {k: False for k in ('ccmp', 'init', 'medi', 'fina', 'isol', 'liga', 'rlig', 'dlig', 'calt', 'clig', 'mset', 'stch')}
def hbf(t):
    fl = t.flavor; t.flavor = None; b = io.BytesIO(); t.save(b); t.flavor = fl; return hb.Font(hb.Face(b.getvalue()))
HS = hbf(TTFont(sys.argv[1])); tt.setGlyphOrder(list(glyf.glyphOrder)); HO = hbf(tt); ON = list(glyf.glyphOrder)
def nom(f, t):                                    # المحارفُ بعد ترتيب HarfBuzz للحركات وقبل أيّ قاعدة
    q = hb.Buffer(); q.add_str(t); q.direction = 'rtl'; q.script = 'Arab'; q.cluster_level = hb.BufferClusterLevel.CHARACTERS
    hb.shape(f, q, OFF); return [ON[i.codepoint] for i in q.glyph_infos][::-1]
FIN = {}
for lk in [tt['GSUB'].table.LookupList.Lookup[i] for fr in tt['GSUB'].table.FeatureList.FeatureRecord if fr.FeatureTag == 'fina' for i in fr.Feature.LookupListIndex]:
    for st in lk.SubTable: FIN.update(getattr(st, 'ExtSubTable', st).mapping)
HAMZA = nom(HO, 'ء')[0]; HZS = {HAMZA, G(0x621), 'hamzamefsol'}; new('lam.hz', LAM, 1)           # لامٌ تليها همزةُ «لُءَ»: شكلُها المفرد أو الأخير
def lamalef(a, b):
    o = nom(HS, b); i = o.index(LAM)
    if HZS & set(o[i:]): o[i] = 'lam.hz'
    return (nom(HO, a), None, ['hamzamefsol' if (g in HZS) else FIN[g] if (j > i and g in (A, AM, AH, G(0x625))) else g for j, g in enumerate(o)])
# لامُ ألف: علاماتُ الألف على الذراع اليمنى وعلاماتُ اللام على اليسرى (4300 موضع، مطّردةٌ في الموقع كلِّه)
LA = """
لَا لاَ|لَّا لاَّ|لَآ لآَ|لاٗ لًا|لَّآ لٓاَّ|لاٗۖ لًؐا|لُا لاُ|لَأٓ ءَلاَ|لِأَ لَأِ|لاًۖ لٗؐا|لاً لٗا|لَأُ لُءَ|لّاٗ لًاّ|لَإِ لِإَ|لِأُ لُءِ|لِّأَ لَأِّ|لِأٓ ءَلِا|لاَۢ لٚا
لَّآۖ لٓؐاَّ|لِّأُ لُءِّ|لَّاۖ لؐاَّ|لّاً لٗاّ|لَّأَ لَأَّ|لَاۖ لؐاَ|لاَۢۖ لٚؐا|لِّإِ لِإِّ|لۖاً لٗؐا|لَّأٓ ءَلاَّ|لَّأُ لُءَّ|لّاَۢ لٚاّ|لَأٞ لٌءَ|لۖاٗ لًؐا|لّ۪ا لۭاّ|لَأْ لْأَ|لُّا لاُّ|لَآۖ لٓؐاَ|لّاٗۖ لًؐاّ
"""
Q = []
for x in LA.replace('\n', '|').split('|'):
    if x.strip(): Q.append(lamalef(*x.split()))
Q.sort(key=lambda r: -len(r[0]))
# «وَمَلَإِيْهِۦ»: ألفٌ زائدةٌ ثم ياءٌ بهمزتها
Q.insert(0, (nom(HO, 'لَإِيْ'), None, [LAM, SUK, FIN[A], F, 'yehhamzabiday', K]))
def S(a, b, ahead=None, back=()): Q.append((nom(HO, a), ahead, nom(HS, b), back))
# «النبيـِٕۧن»، «ربَّٰنِيّۧن»: ياءٌ أخيرة ثم ياءٌ صغيرةٌ في السطر ثم نون
def SF(a, b, d):                                  # مثل S، ومع أشكالٍ صريحةٍ لبعض الحروف
    o = nom(HS, b); Q.append((nom(HO, a), None, [d.get(g, g) for g in o]))
YN = {NOON: 'noonmefsol'}
SF('يٓـِٕۧن', 'يٓـٕـﯧن', YN); SF('يِّۧن', 'يِّـﯧن', YN); Q.append((nom(HO, 'يِّـۧن'), None, nom(HS, 'يِّ') + [C(0xfbe7), 'noonnihay']))
Q.append((nom(HO, 'ـِۧ'), None, [C(0xfbe7), K]))                                              # «يُحْـِۧيَ»
Q.append(([YEH], [K, YEH, F], [C(0xfbe7)], (F, G(0x62d)))); [Q.append(([YEH], [x, y, YEH, F], [C(0xfbe7)], (K, LAM, F, WAW))) for x, y in ((K, SHD), (SHD, K))]   # «حَيِيَ»، «وَلِيِّيَ»
S('رٍۖ', 'رٖؐ'); S('رِّۖ', 'رّۣؐ'); S('مِّٓۖ', 'م؋ّٓؐ'); S('مِّٓ', 'مِؓ')
for h in sorted(HZS): Q.append(([h, F, DAG], [[G(0x646), G(0x62a)]], [h, F, C(0x61b)]))      # «سَوْءَٰتِهما»، «قُرْءَٰنا»
S('ءَٰٓ', '؏')                                      # «بُرَءَٰٓؤُا»
# كلماتٌ مفردة
YHN = {YH: 'yehhamzanihay'}
SF('طِےِٕ', 'طِئِ', YHN); SF('يِّےِٕ', 'يِّئِ', YHN); S('نِۦَ', 'نۣﹺ'); S('لِاَ', '¡', [HEH]); S('لِّـ', 'لِّ')
Q.insert(0, ([YEH, K], None, None, (SUK, G(0x62d), F, G(0x648))))                         # «بِالْوَحْيِ» كما هي
SF('لِيِّۦ', 'لِىِّ”', {G(0x6d2): 'alefmaksuranihay'})
Q.insert(0, ([A, F, ISH], [LAM, F, MEEM, SUK], None))                                     # «اَ۬لَمْ تَرَ» (14:30): تسهيلٌ لا وصل
Q.append(([YEH, LAM, F, DAG], [G(0x641), K, HEH], [C(0xfbe6), 'alamachokbiday', F], (K, A)))   # «اِيلَٰفِهِمْ»
DT = nom(HS, 'اٌ')[1]; Q.append((nom(HO, 'أٞ'), None, [FIN[A], 'hamzamefsol', DT], (F, MEEM, F, G(0x638))))     # «ظَمَأٞ»
for bk in ((K, SHD, G(0x62f)), (SHD, K, G(0x62f))): Q.append(([G(0x6d2)], None, [C(0x681)], bk))     # «بِرَآدِّے»، «يَهَدِّے»
YB2 = nom(HO, 'ۓ')[0]
for h in ('ْ', 'ُ'):                                # «وَهَيِّۓْ»، «السَّيِّۓُ»
    a = nom(HO, 'يِّۓ' + h); Q.append((a, None, a[:-len(nom(HO, 'ۓ' + h))] + ['alefmaksuranihay'] + nom(HO, h)))
SF('رِےٕٖ', 'رۣئٍ', {YH: 'yehhamzamafsol'}); SF('رِےِٕۢ', 'رۣئٙ', {YH: 'yehhamzamafsol'}); S('رٰ۪', 'رۭ؛')
S('هِـ', 'هِ'); S('لَٰـ', 'چَ')
for a, b in (('ئَ', 'يؕ'), ('ئْ', 'يؔ'), ('ئُ', 'يؖ')): S(a, b)    # الهمزةُ فوق الياء إلّا المكسورة
S('ئ', 'يؗ', [A])
Q.insert(0, (nom(HO, 'ئْ'), [A], nom(HS, 'يْـٔ'), (F, SHEEN)))      # «شَيْـٔا»: الهمزةُ على كشيدتها
YB = G(0x6d2)
for m in (AH, A): Q.append(([YH, K], None, [YH], (F, m)))      # «أَئِنَّا»: التسهيلُ بالنقطة بلا كسرة
for t in ([YEH, IML], [IML, YEH]): Q.append((t, [MEEM], [YH], (F, AH)))
S('ل۪ےْ', 'ﹾ')
LET = [g for c, g in cm.items() if 0x621 <= c <= 0x64a and c != 0x640]
Q.append(([YEH, K], [LET], None, (SUK, G(0x62d)))); Q.append(([YEH, K], None, [YB, K], (SUK, G(0x62d))))        # «يُحْيِ» بياءٍ راجعة
DUAL = [G(ord(c)) for c in 'بتثجحخسشصضطظعغفقكلمنهيئ']; HAR = [F, K, D, SUK, SHD]
for bk in ((F, SHEEN, DUAL), (F, SHEEN, HAR, DUAL)): Q.append(([YB, SUK], [sorted(HZS)], None, bk))      # «بِشَےْء» كما هي
Q.append(([YB, SUK], [sorted(HZS)], nom(HS, 'يْ'), (F, SHEEN)))      # «شَےْء»
for w, c in (([W5, MAD], 0xfe7d), ([W5], 0xfe7c)): [Q.append((w, None, [C(c)], (D, x))) for x in [WAW] + sorted(HZS)]                       # «داوُۥد»
# الألفُ الصغيرة على كشيدةٍ تحملها، بجانب الفتحة لا فوقها (5000 موضع، بلا استثناءٍ في الموقع): «الْكِتَـٰب»، «مُوسۭـٰ…»
DK = [G(ord(c)) for c in 'بتثجحخسشصضطظعغفقكمنهيئ'] + [KASH]; DM = [F, SHD, IML, G(0x6ea), HZ]
for n in (1, 2, 3): Q.append(([DAG], None, [KASH, DAG], [DM] * n + [DK]))
for x in {G(0x6ea), IML}:
    for bk in ((DK,), (DM, DK)): Q.append(([DAG, x], None, [x, KASH, DAG], bk))                                  # «الْكٰ۪فِرِين»
TY = C(0xfbb2)                                       # «ذِے»: شكلٌ واحدٌ كسرتُه فيه
Q.append(([THAL, K, G(0x6d2)], [MAD], [KASH, FIN[THAL], K, 'alefmaksuramefsol'], (LAM,))); Q.append(([THAL, K, G(0x6d2)], [MAD], None)); Q.append(([THAL, K, G(0x6d2)], None, None, (HAR, [g for g in [G(ord(c)) for c in 'بتثجحخسشصضطظعغفقكمنهيئ']])))
for bk, o in (((LAM, HAR, LAM), [KASH, FIN[THAL], K, 'alefmaksuramefsol']), ((K, LAM), None), ((K, SHD, LAM), None), ((SHD, K, LAM), None)): Q.append(([THAL, K, G(0x6d2)], None, o, bk))                    # «لِلذِے»، «وَلِذِے»: موصولة
Q.append(([THAL, K, G(0x6d2)], None, [TY])); S('يَدَےْ', '¢')
Q.append(([ISH], None, [KASH, ISH], (G(0x633),)))                                             # «سـ۬ىٓءَ»
S('يَٓٔ', 'يٓـَٔ')                                      # «خَطِيٓـَٔتِے»، «الْبَرِيٓـَٔة»، «سِيٓـَٔتْ»
R = Q + [r for r in R if not (r[0][:2] == [AH, F] and len(r[0]) == 4 and (r[1] or [0])[0] == MEEM)]
# شكلا «لامٌ بعدها همزة»
for fr in tt['GSUB'].table.FeatureList.FeatureRecord:
    if fr.FeatureTag in ('init', 'medi'):
        for i in set(fr.Feature.LookupListIndex):
            for st in tt['GSUB'].table.LookupList.Lookup[i].SubTable: getattr(st, 'ExtSubTable', st).mapping['lam.hz'] = 'lammefsol' if fr.FeatureTag == 'init' else 'lamnihay'
S1 = {N7: C(0xfbe7), N8: 'noonwast'}            # «النبيـۧن» ياءٌ في السطر، و«فنـۨجي» نونٌ فيه

L = []                                        # (lookup, هل يُستدعى من الميزة)
def lig(m):
    lk = B.buildLookup([B.buildLigatureSubstSubtable(m)]); return lk
def add(lk, top): L.append((lk, top)); return len(L) - 1
def cov(gs):
    c = ot.Coverage(); c.glyphs = sorted(set(gs), key=tt.getGlyphID); return c
def chain(inp, ahead, idx, back=()):
    st = ot.ChainContextSubst(); st.Format = 3
    st.BacktrackCoverage = [cov([g] if isinstance(g, str) else g) for g in back]; st.BacktrackGlyphCount = len(back)
    st.InputCoverage = [cov([g]) for g in inp]; st.InputGlyphCount = len(inp)
    st.LookAheadCoverage = [cov([g] if isinstance(g, str) else g) for g in (ahead or [])]; st.LookAheadGlyphCount = len(ahead or [])
    st.SubstLookupRecord = []
    if idx is not None:
        r = ot.SubstLookupRecord(); r.SequenceIndex = 0; r.LookupListIndex = idx; st.SubstLookupRecord = [r]
    st.SubstCount = len(st.SubstLookupRecord); return st
def lookup(sts, typ):
    lk = ot.Lookup(); lk.LookupType = typ; lk.LookupFlag = 0; lk.SubTable = sts; lk.SubTableCount = len(sts); return lk
# كشيدةٌ يضعها الموقعُ دائمًا بين حرفين بعينهما: «حَبِطَـت»، «يَخْـلٰق»، «ثَـلٰث»، «بَاطِـن»، «السَّآئِـل»
ms = ot.MultipleSubst(); ms.mapping = {G(ord(c)): [KASH, G(ord(c))] for c in 'تلن'}; ki = add(lookup([ms], 2), False)
AM2 = [A, AM]; J = [G(ord(c)) for c in 'بتثجحخسشصضطظعغفقكلمنهيئ']; KP = []
for h in ([HAR], [HAR, HAR]):
    KP += [chain([G(0x62a)], None, ki, h + [G(0x637), HAR, J]), chain([G(0x62a)], None, ki, h + [G(0x637), J])]
    KP += [chain([LAM], [x, DAG], ki, h + [G(0x62e), HAR, J]) for x in (F,)] + [chain([LAM], x + [DAG], ki, h + [G(0x62e), HAR, J]) for x in ([SHD, F], [F, SHD])]
    KP += [chain([LAM], [F, DAG], ki, h + [G(0x62b)])]
    KP += [chain([NOON], None, ki, h + [G(0x637), AM2]), chain([LAM], None, ki, h + [YH, AM2]), chain([LAM], None, ki, h + [YH, MAD, A])]
add(lookup(KP, 6), True)
# «نُۨجِے» أوّلَ الكلمة: نونٌ كاملةٌ في السطر (بديلان مفردان ليبقى موضعُ الكسرة)
a1 = ot.SingleSubst(); a1.mapping = {N8: D}; a2 = ot.SingleSubst(); a2.mapping = {D: 'noonwast'}
i1 = add(lookup([a1], 1), False); i2 = add(lookup([a2], 1), False); st = chain([N8, D], [G(0x62c)], i1, (NOON,))
r = ot.SubstLookupRecord(); r.SequenceIndex = 1; r.LookupListIndex = i2; st.SubstLookupRecord.append(r); st.SubstCount = 2
add(lookup([st], 6), True)
mult = {}; sts = []; cache = {}
for n, (inp, ahead, out, *back) in enumerate(R):
    back = back[0] if back else ()
    if out is None: sts.append(chain(inp, ahead, None, back)); continue
    if len(out) == 1: to = out[0]
    else: to = 'mhm.%d' % n; new(to, None, 1); mult[to] = out
    key = (tuple(inp), to if len(out) == 1 else tuple(out))
    if key not in cache: cache[key] = add(lig({tuple(inp): to}), False)
    sts.append(chain(inp, ahead, cache[key], back))
add(lookup(sts, 6), True)
ms = ot.MultipleSubst(); ms.mapping = mult; add(lookup([ms], 2), True)
s = ot.SingleSubst(); s.mapping = S1; add(lookup([s], 1), True)
# اللامُ القصيرة قبل الجيم وأختيها («الْبَحْر»، «صَٰلِحاً»، «إِصْلَٰحاً»): يستعملها الموقعُ حيث يعلو ما بعدها
VI = """بح تج تح تخ تسح تعج سئح سبح سح سخ شح صح صخ صفح صلح صيح ضح فتح فج فح فخ لج لح لخ لسح لمج لمح لمخ مج مح مخ مسبح مستخ مسج مسح مشح مصلح مفلح منج منخ مهج نتخ نج نح نخ نصح نطيح ننج يتخ يج يح يخ يستخ يسج يصبح يصفح يفج يمح""".split()
VM = 'تح ج ح خ سح فح مج مح مخ نح يح يضح'.split()
VON = [('لسجو', 0), ('لسجل', 0), ('لمسخنهم', 0)]
VOFF = [('مصلحو', 2), ('لتجد', 0), ('صلح', 1), ('تفلحو', 2), ('لمصلح', 3), ('لنجعلك', 0), ('ليجعل', 0), ('ليخش', 0), ('سلحتهم', 1), ('سلحتكم', 1), ('للخا', 0), ('للخا', 1),
        ('يصلحا', 2), ('لصلح', 2), ('يفلح', 2), ('يلج', 1), ('يصلح', 2), ('نسلخ', 2), ('ليجة', 0), ('ملجأ', 1), ('فلح', 1), ('لمجو', 0), ('ملح', 1), ('طلح', 1)]
FORMS = {}
for fr in tt['GSUB'].table.FeatureList.FeatureRecord:
    if fr.FeatureTag in ('init', 'medi', 'fina', 'isol'):
        for i in set(fr.Feature.LookupListIndex):
            for st in tt['GSUB'].table.LookupList.Lookup[i].SubTable:
                for a, b in getattr(st, 'ExtSubTable', st).mapping.items(): FORMS.setdefault(fr.FeatureTag, {})[a] = b
def fm(ch, *tags):                                # أشكالُ الحرف في موضعه (ومعه ما ينوب عنه)
    al = {'ل': [LAM, LD], 'ئ': [YH, YEH], 'ي': [YEH, YH]}.get(ch, [G(ord(ch))])
    return [FORMS[t][a] for a in al for t in tags if a in FORMS.get(t, {})]
VMAP = {FORMS['init'][LAM]: FORMS['init'][G(0x6a4)], FORMS['medi'][LAM]: FORMS['medi'][G(0x6a4)], FORMS['medi'][LD]: 'sifwast'}
LI, LMD, LM1 = [FORMS['init'][LAM]], [FORMS['medi'][LAM], FORMS['medi'][LD]], [FORMS['medi'][LAM]]
NJ = 'اأإآدذرزوىة'
def segrule(seg, j, on):                          # كلمةٌ بعينها: ما قبل اللام في الوصل وما بعدها
    n = len(seg)
    bk = [fm(seg[k], 'init' if k == 0 else 'medi') for k in range(j - 1, -1, -1)]
    ah = [fm(seg[k], 'fina') if k == n - 1 else fm(seg[k], 'medi') for k in range(j + 1, n)]
    return (LI if j == 0 else LM1, ah, on, bk)
import json, os
XF = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'muhammadi-lam.json')      # كلماتٌ بعينها (أغلبيّةُ الموقع لكلّ كلمة)
XW = sorted(json.load(open(XF)), key=lambda x: -len(x[0])) if os.path.exists(XF) else []
VR = [([g[j]], [[x] for x in g[j + 1:]], on, [[x] for x in g[:j][::-1]]) for g, j, on in XW] + [segrule(a, b, False) for a, b in VOFF] + [segrule(a, b, True) for a, b in VON]
for runs, ls in ((VI, LI), (VM, LMD)):
    for r in runs:
        ah = [fm(c, 'medi', 'fina') for c in r]; VR.append((ls, ah, True, []))
        for k in range(1, len(r)): VR.append((ls, ah[:k] + [[KASH]] + ah[k:], True, []))       # ومعها كشيدةُ الألف الصغيرة
s = ot.SingleSubst(); s.mapping = VMAP; vi = add(lookup([s], 1), False)
def vchain(ls, ah, on, bk):
    st = chain([], ah, None, bk); st.InputCoverage = [cov(ls)]; st.InputGlyphCount = 1
    if on:
        r = ot.SubstLookupRecord(); r.SequenceIndex = 0; r.LookupListIndex = vi; st.SubstLookupRecord = [r]; st.SubstCount = 1
    return st
vk = lookup([vchain(*r) for r in VR], 6); vk.LookupFlag = 8; add(vk, 'liga')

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
tops = [k for k, (_, t) in enumerate(L) if t is True]; early = [k for k, (_, t) in enumerate(L) if t == 'liga']
for fr in gs.FeatureList.FeatureRecord:
    fr.Feature.LookupListIndex = [x + n for x in fr.Feature.LookupListIndex]
    if fr.FeatureTag == 'ccmp': fr.Feature.LookupListIndex = tops + fr.Feature.LookupListIndex
    if fr.FeatureTag == 'liga': fr.Feature.LookupListIndex = early + fr.Feature.LookupListIndex
    fr.Feature.LookupCount = len(fr.Feature.LookupListIndex)
tt.setGlyphOrder(list(glyf.glyphOrder)); tt.flavor = 'woff2'; tt.save(sys.argv[2]); print('✓', sys.argv[2], len(R), 'قاعدة')
