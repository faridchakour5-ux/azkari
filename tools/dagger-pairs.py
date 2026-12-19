#!/usr/bin/env python3
"""مساعدٌ لـ patch-dagger-lam.py (طلبُ فريد: الألفُ لا تمسّ حرفًا آخر).
يشكّل كلَّ كلمات ورش بخطٍّ مُرقَّع، ويجد كلَّ موضعٍ تمسّ فيه الألفُ الخنجريّة الموضوعةُ يسارَ الفتحة
(alefmhdouf.f) حرفًا تاليًا طويلًا (ساقٌ لا تُتجنَّب بالرفع). لكلّ زوج (القاعدة، التالي) يحسب أقلَّ إزاحةٍ
أفقيّةٍ يمينًا للألف تُبعدها عن التالي بفُسحة، وإزاحةَ الفتحة يمينًا لتبقى بينهما فُسحة (كالمطبوع:
«ذَٰلِكَ» الألفُ بين الذال واللام). ما لا يُحلّ بإزاحةٍ معقولة يُستثنى (تبقى الألفُ فوق حرفها).
الاستعمال: python3 tools/dagger-pairs.py <خطٌّ مُرقَّع> <ملفّ.json>"""
import sys, json, collections, os
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'islah-tadakhul-warsh.py'), encoding='utf-8').read().replace('\nmain()', '')
g = {'__name__': 'm', '__file__': os.path.join(here, 'islah-tadakhul-warsh.py')}
font, out = sys.argv[1], sys.argv[2]
sys.argv = [sys.argv[0], font, '--check']
exec(compile(src, 'islah', 'exec'), g)
tt, data = g['load'](font); g['S'] = 123.0 / tt['head'].unitsPerEm; g['GAP'] = round(50 * tt['head'].unitsPerEm / 2048)
geo = g['Geo'](tt, data); ov = g['overlap']
from fontTools.pens.boundsPen import BoundsPen
def ymax(n):
    bp = BoundsPen(geo.gs); geo.gs[n].draw(bp); return bp.bounds[3] if bp.bounds else 0
words = collections.Counter()
for t in g['texts']():
    ws = t.split(); words.update(ws); words.update(a + ' ' + b for a, b in zip(ws, ws[1:]))
MAXDX = 420
LAMS = {'lamwast', 'lambiday', 'lamwasthahnihay'}
DAGS = {'alefmhdouf.f', 'alefmhdouf.lam', 'alefmhdofwamed.f', 'alefmhdofwamed.lam'}
need = {}        # (back, dagger, next) -> [dx, fback, fdx]
for w in words:
    if '\u0670' not in w: continue
    seq = geo.shape(w)
    for i, A in enumerate(seq):
        if A['n'] not in DAGS: continue
        b = i
        while b > 0 and seq[b]['mark']: b -= 1
        j = i + 1
        while j < len(seq) and seq[j]['mark']: j += 1
        if j >= len(seq): continue
        nxt = [seq[j]] + [seq[k] for k in range(j + 1, len(seq)) if seq[k]['mark'] and all(seq[m]['mark'] for m in range(j + 1, k + 1))]
        if all(ov(geo, A, B) <= 0 for B in nxt): continue
        lam = seq[b]['n'] in LAMS
        F = None if lam else next((k for k in range(b + 1, i) if seq[k]['n'] == 'fatha'), None)
        res = None
        for dx in range(10, MAXDX + 1, 10):
            A2 = dict(A, x=A['x'] + dx)
            if any(ov(geo, A2, B) > 0 for B in nxt): continue
            if lam and dx > 160: break                      # على اللام: تدخل الساقَ قليلًا فقط
            if not lam and ov(geo, A2, seq[b]) > 0: continue  # لا تمسّ حرفَها (غيرَ اللام)
            fdx = 0
            if F is not None:
                while fdx <= MAXDX and ov(geo, dict(seq[F], x=seq[F]['x'] + fdx), A2) > 0: fdx += 10
                if fdx > MAXDX: continue
            res = [dx, fdx]; break
        back = tuple(s['n'] for s in reversed(seq[b:i]))           # الأقربُ أوّلًا
        key = (back, A['n'], seq[j]['n'])
        fback = tuple(s['n'] for s in reversed(seq[b:F])) if F is not None else ()
        finp = tuple(s['n'] for s in seq[F:i + 1]) if F is not None else ()
        if res is None: need[key] = None; continue
        old = need.get(key, [0, fback, finp, 0])
        if old is None: continue
        need[key] = [max(old[0], res[0]), fback, finp, max(old[3], res[1])]
moves = [{'back': list(k[0]), 'inp': [k[1]], 'ahead': [k[2]], 'dx': v[0], 'fback': list(v[1]), 'finp': list(v[2]), 'fdx': v[3]}
         for k, v in sorted(need.items()) if v]
excl = [[list(k[0]), k[1], k[2]] for k, v in sorted(need.items()) if v is None]
json.dump({'moves': moves, 'excl': excl}, open(out, 'w'))
print('مواضعُ تُزاح:', len(moves), '· بلا حلّ:', len(excl))
for e in excl[:20]: print('   بلا حلّ:', e)
