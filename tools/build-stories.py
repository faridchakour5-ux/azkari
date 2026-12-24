#!/usr/bin/env python3
"""قائمةُ «قصص الأنبياء» و«السيرة النبوية» (stories_audio.js) — طلبُ فريد، 24 ديسمبر 2026: فحصُ صفحة الاستماع كلِّها.

  python3 tools/build-stories.py <مجلّدُ عمل>
كانت القوائمُ تُجلَب من أرشيف الإنترنت عند كلّ فتح (بطيئة، وتفشل إن تعثّر)، ومُدَدُ بعضها خاطئة («0 د») وأسماؤها غيرُ نظيفة وترتيبُها أبجديّ.
المصادرُ منتقاةٌ باليد بعد قياس أعلى تردّدٍ فعليٍّ في الصوت (لا الرقمِ المكتوب):
  عثمان الخميس      128 ك.ب/ث، نحو 14 كيلوهرتز  (كانت 32 ك.ب/ث و8)
  سيرةُ العوضي      320 ك.ب/ث، 10–15 كيلوهرتز (الحلقات 1–22 و30)، والباقي من تسجيلٍ آخر نحو 10 (كانت 64 ك.ب/ث و5–8)
  السرجاني          46 درسًا (كانت 32: العهدُ المدنيّ وحدَه)، 7–11 كيلوهرتز (كانت 5–7)
وبقي أعلى ما وُجد: سيد حاج نحو 8 كيلوهرتز، و«باقة الشيوخ» 7–10 بعد حذف 9 منها.
وحُذفت سيرةُ أبي إسحاق الحويني بأمر فريد (24 ديسمبر 2026): 4 كيلوهرتز، ولا نسخةَ أعلى.
الصيغة: {السلسلة:{i:[موادُّ الأرشيف], f:[[الاسم, الدقائق, رقمُ المادّة, الملفّ, الأخفّ؟],…]}} — الأخفّ: 1 = نسخةُ Ogg تُقدَّم، 2 = نسخةُ Ogg عند ضعف الشبكة، [مادّة, ملفّ] = تسجيلٌ أخفّ."""
import json,re,os,sys,urllib.request,urllib.parse,concurrent.futures as cf
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W=sys.argv[1]; os.makedirs(W,exist_ok=True)
def meta(i):
    p=W+'/'+re.sub(r'\W','_',i)+'.json'
    if not os.path.exists(p):
        d=urllib.request.urlopen(urllib.request.Request('https://archive.org/metadata/'+urllib.parse.quote(i),headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read(); json.loads(d)['files']; open(p,'wb').write(d)
    return {f['name']:f for f in json.load(open(p))['files'] if f.get('private')!='true'}
def sec(f): return sum(float(x)*60**k for k,x in enumerate(reversed(str(f.get('length') or 0).split(':'))))
def num(s,p=r'(\d+)'): return int(re.search(p,s)[1])
# تصويبُ أخطاء الكتابة في عناوين الأرشيف (كلمةً كلمة)
FIX=dict(x.split(':') for x in ('فى:في شعبب:شعيب الذيح:الذبيح موسي:موسى عاام:عام وقصتة:وقصّته قصه:قصة إبي:أبي دعاءه:دعاؤه امراءة:امرأة المستفاده:المستفادة ادم:آدم أدم:آدم '
 'اسماعيل:إسماعيل واسماعيل:وإسماعيل اسحاق:إسحاق ابراهيم:إبراهيم اخوة:إخوة اخوته:إخوته الانبياء:الأنبياء داوود:داود العدوى:العدوي زواجة:زواجه الى:إلى ابليس:إبليس اسرائيل:إسرائيل '
 'الارض:الأرض لايديهن:لأيديهن وتاويل:وتأويل اسلوبه:أسلوبه واكرام:وإكرام واخوه:وأخوه ارسال:إرسال احكام:أحكام اخر:آخر قتلة:قتله قبيله:قبيلة ايذاء:إيذاء الاسد:الأسد ماقبل:ما_قبل وأبناءه:وأبنائه '
 'اخراجه:إخراجه اخبار:أخبار اتاك:أتاك اهل:أهل عبدالباري:عبد_الباري عبدالرحمن:عبد_الرحمن عبدالله:عبد_الله لبنى:لبني سراً:سرًّا جهراً:جهرًا سالماً:سالمًا').split())
def fix(s):
    s=re.sub('[\u200e\u200f]','',s); s=s.replace('عبر ة','عبرة').replace('والنا له','وألنّا له').replace('علي النبي','على النبي').replace('العبر الدروس','العبر والدروس').replace('صلى الله عليه وسلم','ﷺ')
    s=re.sub(r'\s*[ـ–_]+\s*',' – ',s); s=re.sub(r'\s+-\s*',' – ',s); s=re.sub(r'(?<!\S)لطريق','الطريق',s)
    s=re.sub(r'[\u0621-\u0652]+',lambda m:FIX.get(m[0],m[0]),s).replace('_',' ')
    s=re.sub(r'(?<=\s)و (?=[\u0621-\u064a])','و',s); s=re.sub(r'\s+([؟!)،])',r'\1',s); s=re.sub(r'\(\s+','(',s)
    return re.sub(r'\s+',' ',s).strip(' –-.')
WEAK=[3, 7, 8, 9, 10, 23, 30, 45, 47]      # من «باقة الشيوخ»: صوتُها المقيسُ (أفضلُ 4 عيّنات) دون 6800 هرتز، حُذفت بأمر فريد (24 ديسمبر 2026)
OUT={}
def put(k,items,rows):
    F=[meta(i) for i in items]; o=[]
    for name,it,file,lt in rows:
        f=F[it][file]; m=round(sec(f)/60); assert m>=1,(k,file,m)
        if lt=='ogg':
            g=F[it].get(os.path.splitext(file)[0]+'.ogg'); lt=None
            if g and g.get('original')==file and int(g['size'])<.75*int(f['size']): lt=1 if int(f['size'])*8/1000/sec(f)>=180 else 2
        elif lt: assert lt[1] in F[lt[0]],lt
        assert name and not re.search('[A-Za-z٠-٩]',name),name
        o.append([name,m,it,file]+([lt] if lt else []))
    OUT[k]={'i':items,'f':o}; print('✓',k,len(o),round(sum(x[1] for x in o)/60),'ساعة',sum(1 for x in o if len(x)>4),'لها أخفّ')
def orig(i,ext='.mp3'): return sorted(n for n,f in meta(i).items() if n.lower().endswith(ext) and f.get('source')=='original')
def main():
    I=['2024_20250102','kamis-kisas','qasasalanbia','yt-1s.com-01','rabi23462363265eaaa2020_yahoo_65','Prophets_stories_up_by_muslem','beststories','nordarby_20151018_2025','way2sona_20160209_2252','seera_nabawiya_al3awadi','Sira__Nabawiya','al-seerah-nabawiyyah-tareq-suwaidan','40.seerah','040_20201024']
    with cf.ThreadPoolExecutor(8) as ex: list(ex.map(meta,I))
    # ---- قصص الأنبياء
    i=I[0]; put('awadi',[i],[(fix(re.sub(r' ج(\d+)$',r' – الجزء \1',n[4:-4].replace(' .. ','… '))),0,n,'ogg') for n in orig(i) if 'نشيد' not in n])
    R=[]; A=meta('kamis-kisas'); B={num(n):n for n in orig('qasasalanbia')}
    for n in range(1,66):
        a='Qsusu_alnbeya%02d.mp3'%n
        if a in A: R.append((n,fix(A[a]['title'][3:]),0,a))
        else: R.append((n,{61:'مقدّماتٌ بين يدي قصة عيسى – نبذةٌ عن انحراف بني إسرائيل',62:'فضل مريم واصطفاء الله لها على نساء العالمين',63:'كلام عيسى في المهد – بيان جملةٍ من معجزاته عليه السلام'}[n],1,B[n]))
    put('khamis',['kamis-kisas','qasasalanbia'],[('%d · %s'%(n,t),k,f,'ogg') for n,t,k,f in R])
    i='yt-1s.com-01'; put('suwaidan',[i],[('الحلقة %d'%n,0,f,'ogg') for n,f in sorted((num(f,r'أجمعين\s*(\d+)'),f) for f in orig(i))])
    i='rabi23462363265eaaa2020_yahoo_65'; put('abdelmalik',[i],[('الحلقة %d'%num(f),0,f,'ogg') for f in orig(i)])
    i='Prophets_stories_up_by_muslem'; R=[]
    for f in orig(i):
        if num(f) in WEAK: continue
        t=meta(i)[f]['title'].replace('.mp3',''); a,b=re.match(r'(.*)-\s*(.*)$',t).groups(); a=re.sub(r'-(\d+)$',lambda m:' – %d'%int(m[1]),a.strip()); b=b.strip()
        a=fix(a); R.append((a+' · '+fix(b if b.startswith(('الشيخ','ثلة')) else 'الشيخ '+b),0,f,'ogg'))
    put('baqa',[i],R)
    # أحسن القصص: كانت أبجديّةً ومعها تلاوةٌ ليست منها؛ تُرتَّب بترتيب السرد: كلُّ حلقةٍ بعنوان «بداية قصة…» آخرُ ما قبلها
    i='beststories'; O=['آدم','إدريس','نوح','هود','عاد الثانية','صالح','إبراهيم','إسماعيل','إسحاق','يعقوب','يوسف','شعيب','موسى']; R=[]
    for f in orig(i):
        if 'أحسن القصص' not in f: continue
        if sec(meta(i)[f])<180: continue                                   # ملفٌّ مبتورٌ (دقيقةٌ واحدة)
        t=re.sub(r'^أحسن القصص׃\s*','',f[:-4]); a,_,e=t.partition('˖˖'); a=a.strip(); e=num(e) if e else 0
        first=re.sub(r'^(بداية|نهاية) ','',a).split(' – ')[0]; k=next(j for j,x in enumerate(O) if x in first)
        phase=0 if 'الخلق' in a else 1
        R.append(((k,e if k or not phase else 100+e),re.sub('״([^״]*)״',r'(\1)',a).replace('سيدنا ','سيّدنا ')+(' · %d'%e if e else ''),f))
    put('ahsan',[i],[(re.sub(r'\s+',' ',t),0,f,'ogg') for _,t,f in sorted(R)])
    # ---- السيرة النبوية
    N={num(f,r'الحلقة (\d+)'):f for f in orig('nordarby_20151018_2025')}; V={num(f,r'الحلقة (\d+)'):f for f in orig('way2sona_20160209_2252','.mp4')}; R=[]
    for n in range(1,31):
        if n in N: R.append(('الحلقة %d · %s'%(n,fix(re.search(r'\((.*)\)',N[n])[1]).replace('الحلقة الأخيرة','الأخيرة')),0,N[n],'ogg'))
        else: R.append(('الحلقة %d'%n,1,V[n],[2,'seera%02d.mp3'%n]))
    put('s-awadi',['nordarby_20151018_2025','way2sona_20160209_2252','seera_nabawiya_al3awadi'],R)
    i='Sira__Nabawiya'; M=meta(i); put('s-hajj',[i],[('%d · %s'%(num(M[f]['title']),fix(re.sub(r'-?عرب اليمن','',M[f]['title'].split(')',1)[1]).replace('-',' – '))),0,f,'ogg') for f in orig(i)])
    i='al-seerah-nabawiyyah-tareq-suwaidan'; put('s-suwaidan',[i],[('الدرس %d'%num(f),0,f,'ogg') for f in orig(i)])
    S={num(f):f for f in orig('040_20201024')}; V={num(f):f for f in orig('40.seerah','.mp4')}; assert sorted(S)==sorted(V)==list(range(1,47))
    a,b=meta('040_20201024'),meta('40.seerah')
    for n in S: assert abs(sec(a[S[n]])-sec(b[V[n]]))<420,(n,sec(a[S[n]]),sec(b[V[n]]))
    put('s-sarjani',['40.seerah','040_20201024'],[('%d · %s'%(n,fix(S[n][4:-4].lstrip('- '))),0,V[n],[1,S[n]]) for n in sorted(S)])
    s='/* مولَّدٌ بـtools/build-stories.py — لا يُعدَّل باليد. قصصُ الأنبياء والسيرة من أرشيف الإنترنت */\nwindow.STORIES_LIB='+json.dumps(OUT,ensure_ascii=False,separators=(',',':'))+';\n'
    s=re.sub('[٠-٩۰-۹]',lambda m:'\\u%04x'%ord(m[0]),s); open(ROOT+'/stories_audio.js','w',encoding='utf-8').write(s); print('✓ stories_audio.js',len(s.encode()),'بايت')
main()
