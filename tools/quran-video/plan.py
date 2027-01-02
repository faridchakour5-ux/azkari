# خطّةُ اليوم: 4 سورٍ كاملة كلَّ يوم (طويلةٌ ومتوسّطةٌ وقصيرتان) تدور على كلّ القرّاء، ما عدا الهراز (أمرٌ من فريد، 2 يناير 2027).
# plan.py <عدد الأيام> يكمل store/youtube/daily.json ولا يمسّ ما فيه؛ لا تتكرّر سورةٌ لقارئٍ، ولا سورةٌ في 6 أيّام.
import json,sys,os,subprocess,datetime
R=os.path.dirname(os.path.abspath(__file__))+'/../../store/youtube/'; M='https://cdn.mp3quran.net/audio/'; H='https://download.quranicaudio.com/quran/'
# المعرّف: رقمُ التوقيت في mp3quran، الرواية، الاسم، الرابط (أجودُ نسخةٍ للتسجيل نفسِه)
Q={'sudais':(54,'hafs','عبد الرحمن السديس',M+'abdulrahman-sudais/r1/'),'koshi':(16,'warsh','العيون الكوشي',M+'laayoun-kouchi/r1/'),'qtami':(86,'hafs','ناصر القطامي',M+'nasser-qatami/r1/'),'ydosari':(92,'hafs','ياسر الدوسري',M+'yasser-dosari/r1/'),
'jaleel':(20,'hafs','خالد الجليل',M+'khalid-jalil/r1/'),'yassin':(14,'warsh','ياسين الجزائري',M+'yassen-jazairi/r1/'),'abdulbasit':(53,'hafs','عبد الباسط عبد الصمد',H+'abdul_basit_murattal/'),'ajmi':(5,'hafs','أحمد بن علي العجمي',M+'ahmad-ajmi/r1/'),
'faqih':(10906,'hafs','محمد الفقيه',M+'muhammad-faqih/r1/'),'souilis':(264,'warsh','يونس اسويلص',M+'younes-souilass/r1/'),'bleila':(217,'hafs','بندر بليلة',M+'bandar-baleela/r1/'),'juhani':(62,'hafs','عبد الله الجهني',M+'abdullah-juhani/r1/'),
'maher':(102,'hafs','ماهر المعيقلي',H+'maher_256/'),'qazabri':(80,'warsh','عمر القزابري',M+'omar-kazabri/r1/'),'jaber':(76,'hafs','علي جابر',M+'ali-jaber/r1/'),'hazza':(231,'hafs','هزاع البلوشي',M+'hazza-balushi/r1/'),
'shur':(31,'hafs','سعود الشريم',M+'saud-shuraim/r1/'),'sahim':(319,'warsh','عبد العزيز سحيم',M+'abdelaziz-sheim/r1/'),'ayyub':(109,'hafs','محمد أيوب',M+'muhammad-ayyub/r1/'),'murattal':(112,'hafs','محمد صديق المنشاوي',M+'muhammad-minshawi/r1/'),
'turki':(254,'hafs','بدر التركي',M+'badr-turki/r1/'),'ghamdi':(30,'hafs','سعد الغامدي',H+'sa3d_al-ghaamidi/complete/'),'hudhaifi':(74,'hafs','علي الحذيفي',M+'ali-hudhaifi/r1/'),'minshawi':(113,'hafs','محمد صديق المنشاوي',M+'muhammad-minshawi/r2/')}
NO={'maher':{2,5,14,19,76,77,92,94,95,100}}   # سورٌ مبتورةٌ في نسخة المعيقلي 256
L=[3,4,5,6,7,9,10,11,12,16,17,18,20,21,26,28,33]; D=[8,13,14,15,19,22,23,24,25,27,29,30,31,32,34,35,36,37,38,39,40,41,42,43,44,46,48]
S=[50,51,52,53,54,55,56,57,58,59,61,62,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,83,85,87,89]
P=json.load(open(R+'daily.json')) if os.path.exists(R+'daily.json') else {'done':[],'days':[]}
used={tuple(x) for x in P['done']}|{tuple(x) for d in P['days'] for x in d}; ok={}
def has(q,s):
    if (q,s) not in ok:
        try: n=[x['ayah'] for x in json.loads(subprocess.run(['curl','-sL','-m','40',f'https://www.mp3quran.net/api/v3/ayat_timing?surah={s}&read={Q[q][0]}'],capture_output=True).stdout) if x['ayah']>0]; ok[q,s]=len(n)>2 and n==list(range(1,len(n)+1))
        except Exception: ok[q,s]=False
    return ok[q,s]
K=list(Q); n=len(P['days'])
for _ in range(int(sys.argv[1]) if len(sys.argv)>1 else 0):
    n0=n*4; who=[K[(n0+i)%24] for i in range(4)]; r=(n+n//6)%4; who=who[r:]+who[:r]   # من يأخذ الطويلةَ يتبدّل كلَّ دورة
    recent={x[1] for d in P['days'][-6:] for x in d}; day=[]
    for q,pool in zip(who,(L,D,S,S)):
        for p in (pool,D,S,L):
            k=(n*7+len(day)*11)%len(p); c=[s for s in p[k:]+p[:k] if (q,s) not in used and s not in recent and s not in NO.get(q,()) and has(q,s)]
            if c: break
        else: print('لا سورةَ جديدة لـ',q); continue
        day.append([q,c[0]]); used.add((q,c[0])); recent.add(c[0])
    P['days'].append(day); n+=1
if len(sys.argv)>1: json.dump(P,open(R+'daily.json','w'),ensure_ascii=False,indent=None); print(n,P['days'][-int(sys.argv[1]):])
