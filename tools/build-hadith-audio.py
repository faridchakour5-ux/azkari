#!/usr/bin/env python3
"""قائمةُ قراءات «الأحاديث الصحيحة» (hadith_audio.js) — تسجيلاتٌ عاليةُ الجودة وحدَها (أمرُ فريد، 24 ديسمبر 2026).

  HADITH_DB=/tmp/hadithdb python3 tools/build-hadith-audio.py
المصادرُ موادُّ في أرشيف الإنترنت انتُقيت باليد بعد قياس نحو 2000 مادّة (المعدّلُ وأعلى تردّدٍ فعليٍّ في الصوت): القراءةُ التي كانت في التطبيق
11 كيلوهرتز في أصلها، فكلُّ نسخها («128» و«230») منفوخةٌ منها ولا تنفع.
أسماءُ الكتب من ترقيم الأحاديث في عنوان كلّ ملفّ (فتح الباري للبخاري، ومحمد فؤاد عبد الباقي لمسلم)؛ ويفشل البناءُ إن وُجدت فجوةٌ
في الترقيم، أو خالفت مدّةُ مقطعٍ طولَ نصّه في قاعدة الأحاديث."""
import json,re,os,urllib.request,urllib.parse
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DB=os.environ.get('HADITH_DB','/tmp/hadithdb')
# أوّلُ حديثٍ في كلّ كتابٍ بالترقيم المتداول
BUK=[1,8,59,135,248,294,334,349,521,603,876,942,948,990,1005,1040,1067,1080,1120,1188,1198,1224,1237,1395,1513,1773,1806,1821,1867,1891,2008,2014,2025,2047,2239,2257,2260,2287,2290,2299,2320,2351,2385,2410,2426,2440,2483,2508,2517,2560,2566,2637,2690,2711,2738,2782,3091,3156,3190,3326,3489,3649,3776,3949,4474,4978,5063,5251,5351,5373,5467,5475,5545,5575,5640,5678,5783,5970,6227,6304,6412,6594,6621,6708,6723,6772,6861,6918,6940,6953,6982,7048,7137,7226,7246,7268,7371,7564]
MUS=[(8,'الإيمان'),(223,'الطهارة'),(293,'الحيض'),(377,'الصلاة'),(520,'المساجد ومواضع الصلاة'),(685,'صلاة المسافرين وقصرها'),(844,'الجمعة'),(884,'صلاة العيدين'),(894,'صلاة الاستسقاء'),(901,'الكسوف'),(916,'الجنائز'),(979,'الزكاة'),(1079,'الصيام'),(1171,'الاعتكاف'),(1177,'الحج'),(1400,'النكاح'),(1444,'الرضاع'),(1471,'الطلاق'),(1492,'اللعان'),(1501,'العتق'),(1511,'البيوع'),(1551,'المساقاة'),(1614,'الفرائض'),(1620,'الهبات'),(1627,'الوصية'),(1638,'النذر'),(1646,'الأيمان'),(1669,'القسامة والديات'),(1684,'الحدود'),(1711,'الأقضية'),(1722,'اللقطة'),(1730,'الجهاد والسير'),(1818,'الإمارة'),(1929,'الصيد والذبائح'),(1960,'الأضاحي'),(1979,'الأشربة'),(2065,'اللباس والزينة'),(2131,'الآداب'),(2160,'السلام'),(2246,'الألفاظ من الأدب'),(2255,'الشعر'),(2261,'الرؤيا'),(2276,'الفضائل'),(2381,'فضائل الصحابة'),(2548,'البر والصلة والآداب'),(2643,'القدر'),(2665,'العلم'),(2675,'الذكر والدعاء والتوبة'),(2744,'التوبة'),(2772,'صفات المنافقين'),(2785,'صفة القيامة والجنة والنار'),(2822,'الجنة وصفة نعيمها'),(2880,'الفتن وأشراط الساعة'),(2956,'الزهد والرقائق'),(3015,'التفسير'),(3034,'')]
DIG=str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')
def meta(i): return json.loads(urllib.request.urlopen(urllib.request.Request('https://archive.org/metadata/'+urllib.parse.quote(i),headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read())['files']
def sec(f): return sum(float(x)*60**i for i,x in enumerate(reversed(str(f.get('length') or 0).split(':'))))
def fix(s): return re.sub('[\u064b-\u0652\u0640\u200e\u200f]','',s).replace('فى','في').replace('الوحى','الوحي').replace('النبى','النبي').replace('المغازى','المغازي').replace('التمنى','التمني').replace('صلى الله عليه وسلم','ﷺ').strip()
def label(books,a,b):
    """«كتاب كذا» أو «من كتاب كذا إلى كتاب كذا»؛ وما بدأ من وسط كتابٍ قيل فيه «تتمّة»"""
    I=[(s,n) for k,(s,n) in enumerate(books[:-1]) if s<=b and books[k+1][0]>a]
    x=('تتمّة ' if a>I[0][0] else '')+'كتاب '+I[0][1]
    return x if len(I)==1 else x+'، ثم كتاب '+I[1][1] if len(I)==2 else 'من '+x+' إلى كتاب '+I[-1][1]
def build():
    B=json.load(open(DB+'/bukhari.json')); M=json.load(open(DB+'/muslim.json')); out={}
    bk=[(BUK[c['id']-1],re.sub('^كتاب ','',fix(c['arabic']))) for c in B['chapters']]+[(7564,'')]; by={}
    for h in B['hadiths']: by.setdefault(h['chapterId'],[]).append(len(h['arabic']))
    def size(a,b):
        t=0
        for k in range(97):
            s,e=BUK[k],BUK[k+1]; lo,hi=max(a,s),min(b+1,e); L=by[k+1]
            if lo<hi: t+=sum(L[int((lo-s)/(e-s)*len(L)):round((hi-s)/(e-s)*len(L))])
        return t
    # 1) صحيح البخاري كاملًا — د. يوسف بن نوح أحمد
    R=[]
    for f in meta('26_20261024'):
        if not f['name'].endswith('.m4a'): continue
        m=re.search(r'(\d{1,4})\s*(?:-|الى)\s*(\d{1,4})',f['title']); a,b=sorted(map(int,m.groups())); R.append((a,b,f))
    R.sort(key=lambda x:x[0]); p=0
    for a,b,f in R:
        assert a in (p,p+1),('فجوة',p,a); p=b; r=size(a,b)/sec(f); assert 11<r<23,('المدّةُ لا تناسب النصّ',a,b,r)
    assert p==7563 and len(R)==49
    out['h-bukhari']=['26_20261024',[[label(bk,a,b)+f' · {a} إلى {b}',round(sec(f)/60),f['name']] for a,b,f in R]]
    # 2) صحيح البخاري — قناة المجد (مقاطعُ قصيرة، وفي ترقيمها حلقاتٌ ناقصة)
    R=[]
    for f in meta('206.-bokare-283'):
        if not f['name'].endswith('.mp3'): continue
        t=re.sub(r'^\d{3}\.\s*','',f['name'][:-4]); n=int(re.search(r'\d+',t)[0]); m=re.search(r'((?:نهاية )?كتاب [^\d]*?)\s*(?:صحيح|\d|$)',t)
        R.append((n,(fix(re.sub(r'\s+',' ',m[1]))+' · ' if m else '')+f'الحلقة {n}',f))
    R.sort(key=lambda x:x[0]); assert len({r[0] for r in R})==len(R)==265
    out['h-bukhari-m']=['206.-bokare-283',[[t,round(sec(f)/60),f['name']] for n,t,f in R]]
    # 3) صحيح مسلم كاملًا — د. يوسف بن نوح أحمد (نسخةُ mp3 ‏128 من أصلٍ غير مضغوط)
    R=[]
    for f in meta('YNA-AudioBook-Muslim'):
        m=re.fullmatch(r'YNA-AudioBook-Muslim-(\d{4})-(\d{4})\.mp3',f['name'])
        if m: R.append((int(m[1]),int(m[2]),f))
    R.sort(key=lambda x:x[0]); p=0
    for a,b,f in R: assert a-p in (0,1,2),('فجوة',p,a); p=b
    assert p==3033 and len(R)==28
    r=sum(len(h['arabic']) for h in M['hadiths'])/sum(sec(f) for *_,f in R); assert 15<r<25,r
    out['h-muslim']=['YNA-AudioBook-Muslim',[[('المقدّمة · ' if a==1 else label(MUS,max(a,8),b)+' · ')+f'{a} إلى {b}',round(sec(f)/60),f['name']] for a,b,f in R]]
    # 4) اللؤلؤ والمرجان — قناة المجد
    R=sorted(((int(re.search(r'(\d{3})\.mp4$',f['name'])[1]),f) for f in meta('019_20230528') if f['name'].endswith('.mp4')),key=lambda x:x[0])
    assert len(R)==212
    out['h-lulu']=['019_20230528',[[f'الحلقة {n}',round(sec(f)/60),f['name']] for n,f in R]]
    # 5) تلخيص صحيح مسلم للقرطبي — «عليكم بسنّتي» (آخرُ ملفٍّ تقريرٌ عن المجلس لا قراءة)
    R=sorted((f for f in meta('Mukhtasar_Kitab_Muslim') if re.fullmatch(r'\d\d\.mp3',f['name']) and f['name']!='59.mp3'),key=lambda f:f['name']); assert len(R)==58
    out['h-mukhtasar']=['Mukhtasar_Kitab_Muslim',[[fix(f['title'].translate(DIG)),round(sec(f)/60),f['name']] for f in R]]
    return out
if __name__=='__main__':
    o=build(); s='/* مولَّدٌ بـ tools/build-hadith-audio.py — لا يُعدَّل باليد. {القسم:[مادّةُ الأرشيف،[[الاسم،الدقائق،الملفّ]…]]} */\nwindow.HADITH_LIB='+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';\n'
    s=re.sub('[٠-٩]',lambda m:'\\u%04x'%ord(m[0]),s); open(ROOT+'/hadith_audio.js','w').write(s)
    for k,(i,L) in o.items(): print(k,len(L),round(sum(x[1] for x in L)/60),'ساعة',len(s)); print('   ',[x[0] for x in L[:14:2]+L[-3:]])
