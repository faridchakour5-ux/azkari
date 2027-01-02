# القائمةُ الثابتة أدناه؛ وإن كان في مجلّد العمل jobs.json (الشكلُ نفسُه) حلّ محلَّها
import json,os
Q='https://cdn.mp3quran.net/audio/'; G='https://download.quranicaudio.com/quran/sa3d_al-ghaamidi/complete/'
J=[('qazabri',80,'warsh','عمر القزابري',Q+'omar-kazabri/r1/',[2,18,36]),('hazza',231,'hafs','هزاع البلوشي',Q+'hazza-balushi/r1/',[15,20,76]),
('turki',254,'hafs','بدر التركي',Q+'badr-turki/r1/',[19,36,55,56]),('jaber',76,'hafs','علي جابر',Q+'ali-jaber/r1/',[76]),('sahim',319,'warsh','عبد العزيز سحيم',Q+'abdelaziz-sheim/r1/',[19,50,55,56]),('maher',102,'hafs','ماهر المعيقلي','https://download.quranicaudio.com/quran/maher_256/',[2,39]),('shur',31,'hafs','سعود الشريم',Q+'saud-shuraim/r1/',[2,59]),('koshi',16,'warsh','العيون الكوشي',Q+'laayoun-kouchi/r1/',[18]),
('ajmi',5,'hafs','أحمد بن علي العجمي',Q+'ahmad-ajmi/r1/',[17]),('juhani',62,'hafs','عبد الله الجهني',Q+'abdullah-juhani/r1/',[3]),('souilis',264,'warsh','يونس اسويلص',Q+'younes-souilass/r1/',[67]),
('minshawi',113,'hafs','محمد صديق المنشاوي',Q+'muhammad-minshawi/r2/',[54,69,87,91,93]),('ghamdi',30,'hafs','سعد الغامدي',G,[12,22,23])]
if os.path.exists('jobs.json'): J=json.load(open('jobs.json'))
