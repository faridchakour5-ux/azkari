#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
إصلاحُ تداخل الحركات في خطّ القرآن: المغربيّ (ورش) وNotoNaskhTashkeel (حفص، بـ‎RIW=hafs‎) — طلبُ فريد، 6 ديسمبر 2026.

    python3 tools/islah-tadakhul-warsh.py fonts/maghribi-XXXX.woff2 [--check]

يُشكِّل كلَّ كلمةٍ في نصّ ورش (المصحف + الأذكار) بـHarfBuzz ويرسم محارفَها نقطيًّا،
ثم يبحث عن كلّ علامةٍ (حركة، نقطة إمالة، همزة، مدّ…) يتداخل حبرُها مع حرفٍ أو علامةٍ أخرى.
لكلّ موضعٍ يحسب أقلَّ إزاحةٍ رأسيّةٍ تُخلّصه (العلامةُ السفلى تنزل، والعليا تصعد) مع فُسحةٍ صغيرة،
ويُضيف إلى جدول GPOS قاعدةً سياقيّةً بالمحارف نفسِها (ChainContextPos) تُطبَّق بعد ربط العلامات.

لا يتغيّر من نصّ القرآن حرفٌ ولا علامة، ولا يُمَسّ رسمُ أيّ محرف — تتغيّر إزاحةُ العلامة في مواضع التداخل وحدَها.
وما هو من تصميم الخطّ عمدًا لا يُعدّ تداخلًا: الألفُ الخنجريّة مع الفتحة/الشدّة (رسمُ الخطّ في آلاف المواضع)،
وعلامةُ الوصل بعد الضمّة (`ishmamwadamma`، أقرّها فريد في 2.0.128).

‎--check‎: يعدّ التداخلات الباقية فقط (لا يكتب)، ويخرج بـ1 إن بقي شيء.
"""
import collections, hashlib, io, json, os, subprocess, sys
import numpy as np, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot
from fontTools.pens.freetypePen import FreeTypePen
from fontTools.pens.boundsPen import BoundsPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
SRC = sys.argv[1]; CHECK = '--check' in sys.argv
S = 0.06            # بكسل لكلّ وحدة (2048 وحدة ≈ 123 بكسلًا للحرف) — يُضبط بحسب الخطّ
GAP = 50            # فُسحةٌ بين العلامة وما حولها (وحدات الخطّ)
MINOV = 2           # أقلُّ تداخلٍ يُعدّ (بكسل)

# تصميمٌ مقصود — لا يُعدّ تداخلًا
DESIGN = {frozenset(p) for p in [
    ('alefmesfol', 'ishmamwadamma'),
]}

# --official: مواضعُ العلامات كما في almoshaf-almohammadi.ma (أمرُ فريد، 22 ديسمبر 2026: «مطابق تمامًا للموقع»):
# الألفُ الصغيرة تلي الفتحةَ كما يرسمها الموقع، ولا يُزاح إلّا تداخلٌ يتجنّبه الموقعُ بمدّ الحرف (الكشيدة).
OFFICIAL = '--official' in sys.argv
if OFFICIAL:
    DESIGN |= {frozenset(p) for d in ('alefmhdouf', 'alefmhdofwamed') for p in ((d, 'fatha'), (d, 'shaddawafatha'), (d, 'shadda'))} | {
        frozenset(p) for p in (('sukun', 'fatha'), ('fatha', 'shaddawafatha'), ('fatha', 'memnoonnoonalef'), ('fatha', 'alamachohwast'))}

# التلامسُ وحدَه يُعدّ تداخلًا في هذه الأزواج (طلبُ فريد، 7 ديسمبر 2026: «ءَا۬منتم» و«خلٰف» كما في المطبوع):
# الألفُ الخنجريّة مع أيّ علامة، وأيُّ علامةٍ مع ساقِ ألفٍ — يلزم بينهما فراغٌ ولو يسير.
DAGGER = {'alefmhdouf', 'alefmhdofwamed', 'alefmhdouf.lam', 'alefmhdofwamed.lam', 'alefmhdouf.f', 'alefmhdofwamed.f', 'alefmhdouf.s', 'alefmhdofwamed.s', 'uni0670', 'uni0670_uni0653'}   # ورش ثم حفص
ALEF = lambda n: ('alef' in n and 'maksur' not in n) or n.startswith('afii57415')
TOUCH = 3           # بكسل (عند 123 بكسلًا للحرف)
TOUCH_D = 4         # حول الألف الخنجريّة: فُسحةٌ أوسع تُرى على الهاتف (طلبُ فريد، 19 ديسمبر 2026: «لا تمسّ أيَّ حرف»)
def touchy(a, b):
    if OFFICIAL: return False
    for x, y in ((a, b), (b, a)):
        if x in DAGGER: return True
        if ALEF(x) and not ALEF(y): return True
    return False

def texts():
    out = subprocess.check_output(['node', '-e', r"""
const w={}; global.window=w; const H=process.env.RIW==='hafs';
require(H?'./wird_hafs.js':'./wird_warsh.js'); require('./data.js');
const t=(H?w.WIRD_HAFS:w.WIRD_WARSH).a.map(x=>x.t);
for(const v of Object.values(w.AZKAR)) for(const z of v) if(H?z.hafs:z.warsh) t.push(H?z.hafs:z.warsh);
process.stdout.write(JSON.stringify(t));"""])
    return json.loads(out)

def load(path):
    tt = TTFont(path); tt.flavor = None
    b = io.BytesIO(); tt.save(b); data = b.getvalue()
    return TTFont(io.BytesIO(data)), data

class Geo:
    def __init__(self, tt, data):
        self.tt = tt; self.gs = tt.getGlyphSet(); self.order = tt.getGlyphOrder()
        self.cls = tt['GDEF'].table.GlyphClassDef.classDefs
        self.font = hb.Font(hb.Face(data)); self.cache = {}; self.upem = tt['head'].unitsPerEm
    def bmp(self, n):
        if n in self.cache: return self.cache[n]
        g = self.gs[n]; bp = BoundsPen(self.gs); g.draw(bp)
        if not bp.bounds: self.cache[n] = None; return None
        x0, y0, x1, y1 = bp.bounds
        w = int((x1 - x0) * S) + 3; h = int((y1 - y0) * S) + 3
        pen = FreeTypePen(self.gs); g.draw(pen)
        a = np.asarray(pen.array(width=w, height=h, transform=(S, 0, 0, S, -x0 * S + 1, -y0 * S + 1), contain=False)) > 0.5
        self.cache[n] = (a[::-1], x0, y0, y1)        # الصفّ 0 = الأسفل
        return self.cache[n]
    def shape(self, word):
        b = hb.Buffer(); b.add_str(word); b.guess_segment_properties(); hb.shape(self.font, b, {})
        x = 0; vis = []
        for inf, p in zip(b.glyph_infos, b.glyph_positions):
            vis.append(dict(n=self.order[inf.codepoint], gid=inf.codepoint, cl=inf.cluster,
                            x=x + p.x_offset, y=p.y_offset, mark=self.cls.get(self.order[inf.codepoint], 0) == 3))
            x += p.x_advance
        return vis[::-1]          # الترتيبُ المنطقيّ (كما تراه جداول GPOS)

def dil(a, k):
    out = a.copy()
    for _ in range(k):
        o = out.copy()
        o[1:] |= out[:-1]; o[:-1] |= out[1:]; o[:, 1:] |= out[:, :-1]; o[:, :-1] |= out[:, 1:]
        out = o
    return out

def overlap(geo, A, B, dyA=0):
    ba = geo.bmp(A['n']); bb = geo.bmp(B['n'])
    if ba and bb and touchy(A['n'], B['n']):
        k = TOUCH_D if (A['n'] in DAGGER or B['n'] in DAGGER) else TOUCH; key = (B['n'], 'd', k)
        if key not in geo.cache:
            a0 = np.pad(bb[0], k); geo.cache[key] = (dil(a0, k), bb[1] - k / S, bb[2] - k / S, bb[3])
        bb = geo.cache[key]
    if not ba or not bb: return 0
    ax = int(round((A['x'] + ba[1]) * S)); ay = int(round((A['y'] + dyA + ba[2]) * S))
    bx = int(round((B['x'] + bb[1]) * S)); by = int(round((B['y'] + bb[2]) * S))
    a, b = ba[0], bb[0]
    x0 = max(ax, bx); x1 = min(ax + a.shape[1], bx + b.shape[1])
    y0 = max(ay, by); y1 = min(ay + a.shape[0], by + b.shape[0])
    if x0 >= x1 or y0 >= y1: return 0
    return int((a[y0 - ay:y1 - ay, x0 - ax:x1 - ax] & b[y0 - by:y1 - by, x0 - bx:x1 - bx]).sum())

def collisions(geo, seq):
    """[(i_mark, j_other)]: العلامةُ i (تُزاح) تتداخل مع j."""
    out = []
    for i, A in enumerate(seq):
        for j, B in enumerate(seq):
            if i == j or not (A['mark'] or B['mark']): continue
            if frozenset((A['n'], B['n'])) in DESIGN: continue
            if j < i and A['mark'] and B['mark']:
                pass
            if not A['mark']: continue
            if B['mark'] and j > i: continue        # زوجُ علامتين يُعدّ مرّةً (تُزاح المتأخّرة)
            if overlap(geo, A, B) > MINOV: out.append((i, j))
    return out

def direction(geo, seq, i):
    """العلامةُ فوق خطّ الكتابة تصعد، وتحته تنزل."""
    A = seq[i]; b = geo.bmp(A['n'])
    mid = A['y'] + (b[2] + b[3]) / 2 if b else 0
    return 1 if mid > 0.17 * geo.upem else -1

def mid(geo, s):
    b = geo.bmp(s['n']); return s['y'] + ((b[2] + b[3]) / 2 if b else 0)

def mover(geo, seq, i, j, b):
    """بين علامتين في عنقودٍ واحد تُزاح الخارجيّة: العليا تصعد، والسفلى تنزل."""
    if j < b or not seq[j]['mark']: return i
    d = direction(geo, seq, i)
    if d > 0 and mid(geo, seq[j]) > mid(geo, seq[i]): return j
    if d < 0 and mid(geo, seq[j]) < mid(geo, seq[i]): return j
    return i

def needed(geo, seq, i):
    d = direction(geo, seq, i)
    for k in range(1, 40):
        dy = d * k * 20
        if all(overlap(geo, seq[i], B, dy) <= 0 for j, B in enumerate(seq)
               if j != i and frozenset((seq[i]['n'], B['n'])) not in DESIGN):
            return dy + d * GAP
    return None

def survey(geo, words):
    rules = {}; left = collections.Counter(); hits = 0
    for w, n in words.items():
        seq = geo.shape(w)
        for i, j in collisions(geo, seq):
            hits += n
            b = i
            while b > 0 and seq[b]['mark']: b -= 1          # قاعدةُ العلامة
            m = mover(geo, seq, i, j, b)
            dy = needed(geo, seq, m)
            if dy is None: left[w] += n; continue
            back = tuple(s['n'] for s in reversed(seq[min(j, b):b]))   # ما قبلها (الأقربُ أوّلًا)
            inp = tuple(s['n'] for s in seq[b:i + 1])                  # من القاعدة إلى العلامة
            ahead = tuple(s['n'] for s in seq[i + 1:j + 1]) if j > i else ()
            key = (back, inp, ahead, m - b)
            if key not in rules or abs(dy) > abs(rules[key][0]): rules[key] = (dy, w)
    return rules, left, hits

def build(tt, rules):
    gpos = tt['GPOS'].table; L = gpos.LookupList.Lookup
    order = tt.getGlyphOrder()
    singles = {}
    def single_for(dy):
        if dy in singles: return singles[dy]
        lk = ot.Lookup(); lk.LookupType = 1; lk.LookupFlag = 0
        st = ot.SinglePos(); st.Format = 1; st.ValueFormat = 0x0002
        cls = tt['GDEF'].table.GlyphClassDef.classDefs
        st.Coverage = ot.Coverage(); st.Coverage.glyphs = [n for n in order if cls.get(n, 0) == 3]
        v = ot.ValueRecord(); v.YPlacement = dy; st.Value = v
        lk.SubTable = [st]; lk.SubTableCount = 1
        L.append(lk); gpos.LookupList.LookupCount = len(L); singles[dy] = len(L) - 1
        return singles[dy]
    # كلُّ قاعدةٍ في بحثٍ (Lookup) مستقلّ: فلا تمنع قاعدةٌ أقصرُ قاعدةً أطولَ تبدأ من الموضع نفسِه
    idxs = []
    def covs(names):
        out = []
        for g in names:
            c = ot.Coverage(); c.glyphs = [g]; out.append(c)
        return out
    for (back, inp, ahead, sidx), (dy, _) in sorted(rules.items()):
        st = ot.ChainContextPos(); st.Format = 3
        st.BacktrackCoverage = covs(back); st.BacktrackGlyphCount = len(back)
        st.InputCoverage = covs(inp); st.InputGlyphCount = len(inp)
        st.LookAheadCoverage = covs(ahead); st.LookAheadGlyphCount = len(ahead)
        r = ot.PosLookupRecord(); r.SequenceIndex = sidx; r.LookupListIndex = single_for(dy)
        st.PosCount = 1; st.PosLookupRecord = [r]
        lk = ot.Lookup(); lk.LookupType = 8; lk.LookupFlag = 0; lk.SubTable = [st]; lk.SubTableCount = 1
        L.append(lk); idxs.append(len(L) - 1)
    gpos.LookupList.LookupCount = len(L)
    for fr in gpos.FeatureList.FeatureRecord:
        if fr.FeatureTag == 'mkmk':
            fr.Feature.LookupListIndex.extend(idxs); fr.Feature.LookupCount = len(fr.Feature.LookupListIndex)
    return idxs

def main():
    global S, GAP
    tt, data = load(SRC); S = 123.0 / tt['head'].unitsPerEm; GAP = round(50 * tt['head'].unitsPerEm / 2048)
    geo = Geo(tt, data)
    words = collections.Counter()
    for t in texts():
        ws = t.split()
        words.update(ws)
        words.update(a + ' ' + b for a, b in zip(ws, ws[1:]))   # أزواجُ الكلمات: ذيلُ الراء والواو يمتدّ تحت الكلمة التالية
    rules, left, hits = survey(geo, words)
    print(f'كلمات: {len(words)} · مواضعُ التداخل: {hits} · قواعدُ لازمة: {len(rules)} · بلا حلّ: {sum(left.values())}')
    if CHECK:
        for k, (dy, w) in list(rules.items())[:60]: print('  ', w, '→', k[1][-1], dy)
        sys.exit(1 if hits else 0)
    if not rules: print('لا تداخل ✓'); return
    for it in range(6):
        build(tt, rules)
        tmp = io.BytesIO(); tt.save(tmp)
        tt = TTFont(io.BytesIO(tmp.getvalue())); geo = Geo(tt, tmp.getvalue())
        rules, left, hits = survey(geo, words)
        print(f'الجولة {it+1}: مواضعُ التداخل الباقية {hits} · بلا حلّ {sum(left.values())}')
        if not rules: break
    for k, (dy, w) in list(rules.items())[:20]: print('   باقٍ:', w, k[1][-1])
    for w in left: print('   بلا حلّ:', w)
    tt.flavor = 'woff2'; out = io.BytesIO(); tt.save(out); raw = out.getvalue()
    import re as _re
    base = _re.sub(r'-[0-9a-f]{8}$', '', os.path.basename(SRC).rsplit('.', 1)[0])
    h = hashlib.sha1(raw).hexdigest()[:8]; dst = f'fonts/{base}-{h}.woff2'
    open(dst, 'wb').write(raw); print('كُتب', dst)

main()
