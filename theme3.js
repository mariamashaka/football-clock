"use strict";
/* Тема 3. Минуты. Тексты на трёх языках: ru, en, sw.
   Суахили написан мной и ещё не проверен носителем языка (минуты и часы там записаны цифрами). */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});
const C=(o={})=>({nums:ALL,hands:{h:true,m:true},mins:true,...o});
const P=o=>({clock:C(o)});
const ST=(text,pic)=>({text,pic});
const lang=()=>Clock.setup().main||"ru";
const pick=o=>o[lang()]||o.ru;
const wrap=n=>((n-1+12)%12)+1;
const mm=n=>String(n).padStart(2,"0");
const tstr=(h,m)=>`${h}:${mm(m)}`;

/* ---- слова для времени ---- */
const ONES_RU=["ноль","один","два","три","четыре","пять","шесть","семь","восемь","девять"];
const TEENS_RU=["десять","одиннадцать","двенадцать","тринадцать","четырнадцать","пятнадцать","шестнадцать","семнадцать","восемнадцать","девятнадцать"];
const TENS_RU={20:"двадцать",30:"тридцать",40:"сорок",50:"пятьдесят"};
const ruMin=n=>n<10?"ноль "+ONES_RU[n]:n<20?TEENS_RU[n-10]:TENS_RU[n-n%10]+(n%10?" "+ONES_RU[n%10]:"");
const HR_RU=["","час","два","три","четыре","пять","шесть","семь","восемь","девять","десять","одиннадцать","двенадцать"];
const HR_RU_FULL=["","один час","два часа","три часа","четыре часа","пять часов","шесть часов","семь часов","восемь часов","девять часов","десять часов","одиннадцать часов","двенадцать часов"];
const ONES_EN=["zero","one","two","three","four","five","six","seven","eight","nine"];
const TEENS_EN=["ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const TENS_EN={20:"twenty",30:"thirty",40:"forty",50:"fifty"};
const enMin=n=>n<10?"oh "+ONES_EN[n]:n<20?TEENS_EN[n-10]:TENS_EN[n-n%10]+(n%10?" "+ONES_EN[n%10]:"");
const HR_EN=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"];
const words=(h,m)=>m===0?T3(HR_RU_FULL[h],`${HR_EN[h]} o’clock`,`saa ${h}`)
  :T3(`${HR_RU[h]} ${ruMin(m)}`,`${HR_EN[h]} ${enMin(m)}`,`saa ${h} na dakika ${m}`);
const say=(h,m)=>pick(words(h,m));
const minWord=m=>pick(T3(`${m} ${m%10===1&&m!==11?"минута":(m%10>=2&&m%10<=4&&(m<10||m>20))?"минуты":"минут"}`,`${m} ${m===1?"minute":"minutes"}`,`dakika ${m}`));

/* ---- формы заданий ---- */
const tap=(q,clock,target)=>({kind:"tap",q,clock:C(clock),target});
const set=(q,clock,move,target)=>({kind:"set",q,clock:C(clock),move,target});
const ch=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t:String(t)})),a});
const chT=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t})),a});

const Q={
 time:T3("Который час?","What time is it?","Ni saa ngapi?"),
 words:T3("Как сказать это время?","How do we say this time?","Tunasemaje muda huu?"),
 minHour:T3("Сколько минут в одном часе?","How many minutes are in one hour?","Kuna dakika ngapi katika saa moja?"),
 ticks:T3("Сколько чёрточек на циферблате?","How many little marks are on the clock face?","Kuna mistari midogo mingapi kwenye uso wa saa?"),
 zero:T3("Минутная стрелка на 12. Сколько минут?","The minute hand is on 12. How many minutes?","Akrabu ya dakika iko kwenye 12. Ni dakika ngapi?"),
 lap:T3("Что делает минутная стрелка за один час?","What does the minute hand do in one hour?","Akrabu ya dakika hufanya nini kwa saa moja?"),
 cnt:d=>T3(`Сколько минут, когда минутная стрелка на цифре ${d}?`,`How many minutes when the minute hand is on ${d}?`,`Ni dakika ngapi akrabu ya dakika ikiwa kwenye namba ${d}?`),
 where:m=>T3(`Нажми на цифру, где ${m} минут.`,`Tap the number where it is ${m} minutes.`,`Gusa namba ambapo ni dakika ${m}.`),
 setMin:m=>T3(`Поставь минутную стрелку на ${m} минут.`,`Move the minute hand to ${m} minutes.`,`Weka akrabu ya dakika kwenye dakika ${m}.`),
 setT:(h,m)=>T3(`Поставь ${tstr(h,m)}. Сначала часовая, потом минутная.`,`Set ${tstr(h,m)}. First the hour hand, then the minute hand.`,`Weka ${tstr(h,m)}. Kwanza akrabu ya saa, kisha ya dakika.`)
};

/* ---- задания: прочитать время (4 варианта подсказок-ловушек), слова, поставить ---- */
const readEx=(h,m,k,trap)=>{
  const c=[];
  if(trap){c.push(tstr(wrap(h+1),m),tstr(wrap(h-1),m))}
  else{if(m%5===0&&m>0)c.push(tstr(m/5,(h*5)%60));c.push(tstr(wrap(h+1),m),tstr(h,(m+5)%60),tstr(wrap(h-1),m),tstr(h,(m+55)%60))}
  const right=tstr(h,m),o=[];c.forEach(x=>{if(x!==right&&!o.includes(x))o.push(x)});
  const opts=o.slice(0,2);opts.splice(k,0,right);
  return ch(Q.time,P(AT(h,m)),opts,k);
};
const wordEx=(h,m,k)=>{
  const right=words(h,m),c=[words(h,(m+5)%60),words(wrap(h+1),m),words(wrap(h-1),m)],o=[];
  c.forEach(x=>{if(x.ru!==right.ru&&!o.some(y=>y.ru===x.ru))o.push(x)});
  const opts=o.slice(0,2);opts.splice(k,0,right);
  return chT(Q.words,P(AT(h,m)),opts,k);
};
/* поставить время: обе стрелки; sh:sm — где стоят в начале */
const setBoth=(h,m,sh,sm)=>({kind:"set2",q:Q.setT(h,m),clock:C(AT(sh,sm)),move:["hour","minute"],target:{h,m}});
/* поставить только минутную: часовая уже стоит на своём месте */
const setMinOnly=(h,m,s)=>({kind:"set2",q:Q.setMin(m),clock:C({ha:(h%12)*30+m*.5,ma:s*6}),move:["minute"],target:{h,m}});

/* ---- «покрути сам» ---- */
const hush=()=>Lessons.hush();
function freeClock(label,speakEnd){
  return host=>{
    const c=makeClock(C({...AT(3,0)})),lab=el("div",{className:"partlabel",textContent:"\u00a0"});
    host.append(c.el,lab);
    const read=cc=>{const m=Math.round(cc.ma/6)%60,h=wrap(Math.round((cc.ha-m*.5)/30)%12||12);return [h,m]};
    const up=cc=>{const [h,m]=read(cc);lab.textContent=label(h,m)};
    c.drag({hands:["minute"],snap:{minute:6},coupled:true,onChange:up,onEnd:cc=>{const [h,m]=read(cc);Lessons.speak(speakEnd(h,m))}});
    up(c);return c;
  };
}
const F={
 count:freeClock((h,m)=>minWord(m),(h,m)=>String(m)),
 five:freeClock((h,m)=>minWord(m),(h,m)=>String(m)),
 time:freeClock((h,m)=>`${tstr(h,m)} · ${say(h,m)}`,say)
};

window.THEME_DATA[3]={lessons:[
/* 3.1 */
{id:"3.1",title:T3("Сколько минут в часе","How many minutes in an hour","Dakika ngapi katika saa"),
 freeHint:T3("Двигай минутную стрелку. Внизу считаются минуты.","Move the minute hand. The minutes are counted below.","Sogeza akrabu ya dakika. Chini dakika zinahesabiwa."),free:F.count,
 intro:[
  ST(T3("Посмотри на край циферблата. Там 60 маленьких чёрточек. Каждая чёрточка — это одна минута.","Look at the edge of the clock face. There are 60 little marks. Each mark is one minute.","Angalia ukingo wa uso wa saa. Kuna mistari midogo 60. Kila mstari ni dakika moja."),{clock:C({nums:[],hands:{m:true},ma:0,hl:["t1","t2","t3","t4","t5"]}),cap:T3("1 чёрточка = 1 минута","1 mark = 1 minute","Mstari 1 = dakika 1")}),
  ST(T3("Минутная стрелка проходит весь круг за один час. Это 60 минут.","The minute hand goes all the way around in one hour. That is 60 minutes.","Akrabu ya dakika inazunguka mzunguko mzima kwa saa moja. Hizo ni dakika 60."),{clock:C({hands:{m:true},ma:0,hl:["minute"],spin:{hand:"minute",period:9000}}),cap:T3("1 час = 60 минут","1 hour = 60 minutes","Saa 1 = dakika 60")}),
  ST(T3("Когда минутная стрелка на 12, прошло ноль минут. Она закончила круг, и всё началось заново.","When the minute hand is on 12, zero minutes have passed. It finished a circle and started again.","Akrabu ya dakika ikiwa kwenye 12, dakika sifuri zimepita. Imemaliza mzunguko na kuanza tena."),{clock:C({...AT(3,0),hl:["minute","n12"]}),cap:T3("12 = 0 минут","12 = 0 minutes","12 = dakika 0")}),
  ST(T3("Пока минутная стрелка делает круг, часовая сдвигается всего на одну цифру.","While the minute hand goes around once, the hour hand moves only one number.","Akrabu ya dakika inapozunguka mara moja, akrabu ya saa inasogea namba moja tu."),{clock:C({...AT(3,0),spin:{hand:"minute",coupled:true,period:9000}})})],
 ex:[ch(Q.minHour,null,[30,60,100],1),ch(Q.minHour,null,[60,10,24],0),ch(Q.minHour,null,[12,50,60],2),
     chT(Q.lap,P({hands:{m:true},ma:0}),[T3("Проходит весь круг","Goes all the way around","Inazunguka mzunguko mzima"),T3("Стоит на месте","Stays still","Inabaki mahali pamoja"),T3("Проходит полкруга","Goes half way around","Inazunguka nusu mzunguko")],0),
     chT(Q.lap,P({hands:{m:true},ma:90}),[T3("Стоит на месте","Stays still","Inabaki mahali pamoja"),T3("Проходит весь круг","Goes all the way around","Inazunguka mzunguko mzima"),T3("Проходит полкруга","Goes half way around","Inazunguka nusu mzunguko")],1),
     chT(Q.lap,P({hands:{m:true},ma:200}),[T3("Проходит полкруга","Goes half way around","Inazunguka nusu mzunguko"),T3("Стоит на месте","Stays still","Inabaki mahali pamoja"),T3("Проходит весь круг","Goes all the way around","Inazunguka mzunguko mzima")],2),
     ch(Q.ticks,P({hands:{m:true},ma:30}),[12,60,24],1),ch(Q.ticks,P({hands:{m:true},ma:240}),[60,100,12],0),
     ch(Q.zero,P({hands:{m:true},ma:0}),[12,0,60],1),ch(Q.zero,P({...AT(5,0)}),[0,12,60],0)]},
/* 3.2 */
{id:"3.2",title:T3("Считаем пятёрками","Counting in fives","Tuhesabu kwa tano"),
 freeHint:T3("Двигай минутную стрелку. Внизу пишется, сколько минут.","Move the minute hand. The minutes are shown below.","Sogeza akrabu ya dakika. Chini inaonyeshwa dakika ngapi."),free:F.five,
 intro:[
  ST(T3("Считать по одной чёрточке долго. Давай считать пятёрками.","Counting one mark at a time takes long. Let us count in fives.","Kuhesabu mstari mmoja mmoja ni kuchukua muda. Tuhesabu kwa tano."),{clock:C({hands:{m:true},ma:0})}),
  ST(T3("Возле каждой цифры стоит маленькое красное число. У 1 — пять, у 2 — десять, у 3 — пятнадцать.","Next to each number there is a small red number. By 1 it is five, by 2 it is ten, by 3 it is fifteen.","Karibu na kila namba kuna namba ndogo nyekundu. Karibu na 1 ni tano, na 2 ni kumi, na 3 ni kumi na tano."),{clock:C({hands:{m:true},ma:90,hl:["mn5","mn10","mn15"]})}),
  ST(T3("Считаем дальше: двадцать, двадцать пять, тридцать, тридцать пять.","Let us keep counting: twenty, twenty-five, thirty, thirty-five.","Tuendelee: 20, 25, 30, 35."),{clock:C({hands:{m:true},ma:180,hl:["mn20","mn25","mn30","mn35"]})}),
  ST(T3("Сорок, сорок пять, пятьдесят, пятьдесят пять. И снова круг: шестьдесят, это ноль.","Forty, forty-five, fifty, fifty-five. And the circle starts again: sixty is zero.","40, 45, 50, 55. Kisha mzunguko unaanza tena: 60 ni sifuri."),{clock:C({hands:{m:true},ma:270,hl:["mn40","mn45","mn50","mn55"]})}),
  ST(T3("От одной цифры до другой всегда пять минут.","From one number to the next it is always five minutes.","Kutoka namba moja hadi nyingine ni dakika tano kila mara."),{clock:C({hands:{m:true},ma:60,hl:["minute"],spin:{hand:"minute",period:12000}})}),
  ST(T3("Запомни четыре главные цифры. 12 — это ноль, 3 — это пятнадцать, 6 — это тридцать, 9 — это сорок пять.","Remember the four main numbers. 12 is zero, 3 is fifteen, 6 is thirty, 9 is forty-five.","Kumbuka namba nne kuu. 12 ni sifuri, 3 ni 15, 6 ni 30, 9 ni 45."),{clock:C({hands:{},hl:["n12","n3","n6","n9","mn15","mn30","mn45"]})})],
 ex:[ch(Q.cnt(2),P({hands:{m:true},ma:60}),[5,10,20],1),ch(Q.cnt(4),P({hands:{m:true},ma:120}),[20,10,40],0),ch(Q.cnt(7),P({hands:{m:true},ma:210}),[30,35,40],1),ch(Q.cnt(10),P({hands:{m:true},ma:300}),[40,60,50],2),
     tap(Q.where(35),{hands:{m:true},ma:0},"n7"),tap(Q.where(50),{hands:{m:true},ma:0},"n10"),tap(Q.where(20),{hands:{m:true},ma:0},"n4"),
     set(Q.setMin(25),{hands:{m:true},ma:0},"minute",5),set(Q.setMin(40),{hands:{m:true},ma:90},"minute",8),set(Q.setMin(10),{hands:{m:true},ma:180},"minute",2)]},
/* 3.3 */
{id:"3.3",title:T3("Читаем минуты на цифрах","Reading minutes on the numbers","Kusoma dakika kwenye namba"),
 freeHint:T3("Двигай минутную стрелку. Внизу время цифрами и словами.","Move the minute hand. The time is shown below in numbers and words.","Sogeza akrabu ya dakika. Chini muda unaonyeshwa kwa namba na maneno."),free:F.time,
 intro:[
  ST(T3("Теперь читаем всё время. Сначала час, потом минуты.","Now we read the whole time. First the hour, then the minutes.","Sasa tunasoma muda wote. Kwanza saa, kisha dakika."),{clock:C({...AT(3,10)})}),
  ST(T3("Смотрим на часовую стрелку: какой час она уже прошла. Здесь три.","We look at the hour hand: which hour has it already passed? Here it is three.","Tunaangalia akrabu ya saa: imeshapita saa ngapi? Hapa ni tatu."),{clock:C({...AT(3,10),hl:["hour"]})}),
  ST(T3("Потом на минутную стрелку: она на цифре 2. Это десять минут.","Then at the minute hand: it is on the number 2. That is ten minutes.","Kisha akrabu ya dakika: iko kwenye namba 2. Hizo ni dakika kumi."),{clock:C({...AT(3,10),hl:["minute","n2","mn10"]})}),
  ST(T3("Три десять. Пишем так: 3:10.","Three ten. We write it like this: 3:10.","Saa 3 na dakika 10. Tunaandika hivi: 3:10."),{clock:C({...AT(3,10),hl:["hour","minute"]}),cap:T3("3:10 · три десять","3:10 · three ten","3:10 · saa 3 na dakika 10")}),
  ST(T3("Ещё пример. Час: семь. Минуты: цифра 3, это пятнадцать. Семь пятнадцать, 7:15.","One more. The hour is seven. The minutes: number 3, that is fifteen. Seven fifteen, 7:15.","Mfano mwingine. Saa ni saba. Dakika: namba 3, hizo ni 15. Saa 7 na dakika 15, 7:15."),{clock:C({...AT(7,15),hl:["hour","minute"]}),cap:T3("7:15 · семь пятнадцать","7:15 · seven fifteen","7:15 · saa 7 na dakika 15")})],
 ex:[readEx(2,5,0),readEx(4,10,1),readEx(6,25,2),readEx(8,35,0),readEx(10,50,1),
     setBoth(7,15,3,0),setBoth(11,40,2,30),setBoth(2,25,8,10),
     wordEx(7,15,1),wordEx(9,20,2)]},
/* 3.4 */
{id:"3.4",title:T3("Минуты между цифрами","Minutes between the numbers","Dakika kati ya namba"),
 freeHint:T3("Двигай минутную стрелку по чёрточкам. Внизу время.","Move the minute hand along the marks. The time is shown below.","Sogeza akrabu ya dakika kwenye mistari. Chini kuna muda."),free:F.time,
 intro:[
  ST(T3("Не всегда минутная стрелка стоит на цифре. Иногда она между цифрами.","The minute hand is not always on a number. Sometimes it is between the numbers.","Akrabu ya dakika haiko kwenye namba kila mara. Wakati mwingine iko kati ya namba."),{clock:C({...AT(3,12)})}),
  ST(T3("Находим ближайшую цифру, которую она уже прошла. Это цифра 2, то есть десять минут.","We find the nearest number it has already passed. That is the number 2, which means ten minutes.","Tunatafuta namba ya karibu ambayo imeshapita. Ni namba 2, yaani dakika kumi."),{clock:C({...AT(3,12),hl:["mn10","n2"]})}),
  ST(T3("Дальше считаем чёрточки по одной: одиннадцать, двенадцать.","Then we count the marks one by one: eleven, twelve.","Kisha tunahesabu mistari moja moja: 11, 12."),{clock:C({...AT(3,12),hl:["t11","t12"]})}),
  ST(T3("Три двенадцать. Это 3:12. Минутная стрелка прошла десять минут и ещё две чёрточки.","Three twelve. That is 3:12. The minute hand passed ten minutes and two more marks.","Saa 3 na dakika 12. Ni 3:12. Akrabu ya dakika imepita dakika kumi na mistari miwili zaidi."),{clock:C({...AT(3,12),hl:["hour","minute"]}),cap:T3("3:12 · три двенадцать","3:12 · three twelve","3:12 · saa 3 na dakika 12")}),
  ST(T3("Если стрелка почти дошла до следующей цифры, считай назад. Двадцать восемь: это почти тридцать.","If the hand is almost at the next number, you can count back. Twenty-eight is almost thirty.","Akrabu ikikaribia namba inayofuata, unaweza kuhesabu kurudi nyuma. 28 ni karibu 30."),{clock:C({...AT(7,28),hl:["t28","t29","mn30"]}),cap:T3("7:28 · семь двадцать восемь","7:28 · seven twenty-eight","7:28 · saa 7 na dakika 28")})],
 ex:[readEx(4,6,0),readEx(5,12,2),readEx(7,28,1),readEx(9,41,0),
     setBoth(5,7,2,0),setBoth(2,18,9,30),setBoth(8,34,4,5),
     setMinOnly(4,13,0),setMinOnly(6,22,5),setMinOnly(10,47,10)]},
/* 3.5 */
{id:"3.5",title:T3("Любое время","Any time","Wakati wowote"),
 freeHint:T3("Свободные часы. Двигай минутную стрелку и читай время.","Free clock. Move the minute hand and read the time.","Saa huru. Sogeza akrabu ya dakika na usome muda."),free:F.time,
 intro:[
  ST(T3("Это объяснение, отвечать пока не нужно. Новых правил нет: время читаем по трём шагам. Сейчас покажу их на примере 6:44.","This is an explanation, you do not need to answer yet. There are no new rules: we read the time in three steps. Here they are, using 6:44.","Haya ni maelezo, huhitaji kujibu bado. Hakuna kanuni mpya: tunasoma muda kwa hatua tatu. Hizi ni hatua hizo kwa mfano wa 6:44."),{clock:C({...AT(6,44)})}),
  ST(T3("Первый шаг: смотрим на часовую стрелку. Она уже прошла цифру 6, значит час — шесть.","Step one: look at the hour hand. It has already passed the 6, so the hour is six.","Hatua ya kwanza: tunaangalia akrabu ya saa. Imeshapita namba 6, kwa hiyo saa ni sita."),{clock:C({...AT(6,44),hl:["hour"]})}),
  ST(T3("Второй шаг: смотрим на минутную стрелку. Считаем сначала пятёрки до цифры 8, это 40 минут, потом чёрточки: ещё 4. Получилось 44 минуты.","Step two: look at the minute hand. First we count the fives up to the 8, that is 40 minutes, then the marks: 4 more. That makes 44 minutes.","Hatua ya pili: tunaangalia akrabu ya dakika. Kwanza tunahesabu tano tano hadi namba 8, hizo ni dakika 40, kisha mistari: 4 zaidi. Ni dakika 44."),{clock:C({...AT(6,44),hl:["minute","mn40","t41","t42","t43","t44"]})}),
  ST(T3("Третий шаг: говорим и записываем. Шесть сорок четыре, 6:44. Теперь попробуй сама в заданиях!","Step three: we say it and write it. Six forty-four, 6:44. Now try it yourself in the tasks!","Hatua ya tatu: tunasema na kuandika. Saa 6 na dakika 44, 6:44. Sasa jaribu mwenyewe kwenye maswali!"),{clock:C({...AT(6,44),hl:["hour","minute"]}),cap:T3("6:44 · шесть сорок четыре","6:44 · six forty-four","6:44 · saa 6 na dakika 44")})],
 ex:[readEx(1,19,1),readEx(6,44,0),readEx(10,37,2),readEx(12,2,1),readEx(2,58,0),
     setBoth(2,21,6,0),setBoth(8,49,3,15),setBoth(11,33,7,50),
     wordEx(4,45,2),wordEx(9,20,0)]},
/* 3.6 */
{id:"3.6",title:T3("Часовая стрелка между цифрами","The hour hand between the numbers","Akrabu ya saa kati ya namba"),
 freeHint:T3("Двигай минутную стрелку. Часовая ползёт сама. Смотри, какой час.","Move the minute hand. The hour hand crawls by itself. Watch the hour.","Sogeza akrabu ya dakika. Akrabu ya saa inatambaa yenyewe. Angalia saa."),free:F.time,
 intro:[
  ST(T3("Часовая стрелка медленная. Пока минутная идёт по кругу, она тихонько ползёт к следующей цифре.","The hour hand is slow. While the minute hand goes around, it quietly crawls to the next number.","Akrabu ya saa ni polepole. Akrabu ya dakika inapozunguka, inatambaa taratibu kwenda namba inayofuata."),{clock:C({...AT(3,0),hl:["hour"],spin:{hand:"minute",coupled:true,period:9000}})}),
  ST(T3("Вот 3:45. Часовая почти у четвёрки.","Here is 3:45. The hour hand is almost at the four.","Hii ni 3:45. Akrabu ya saa iko karibu na nne."),{clock:C({...AT(3,45),hl:["hour"]}),cap:T3("3:45","3:45","3:45")}),
  ST(T3("Но сейчас ещё три часа! Четыре часа наступят, только когда минутная дойдёт до 12.","But it is still three o’clock! Four o’clock comes only when the minute hand reaches 12.","Lakini bado ni saa 3! Saa 4 inafika tu akrabu ya dakika ikifika 12."),{clock:C({...AT(3,45),hl:["hour"]})}),
  ST(T3("А вот 4:00. Теперь часовая точно на четвёрке.","And here is 4:00. Now the hour hand is exactly on the four.","Na hii ni 4:00. Sasa akrabu ya saa iko kamili kwenye nne."),{clock:C({...AT(4,0),hl:["hour"]}),cap:T3("4:00","4:00","4:00")}),
  ST(T3("Запомни: смотри, какую цифру часовая уже прошла. Это и есть час.","Remember: look at which number the hour hand has already passed. That is the hour.","Kumbuka: angalia namba ambayo akrabu ya saa imeshapita. Hiyo ndiyo saa."),{clock:C({...AT(3,45),hl:["hour","n3"]})})],
 ex:[readEx(2,50,0,true),readEx(4,55,1,true),readEx(6,48,2,true),readEx(8,52,0,true),readEx(10,47,1,true),readEx(12,55,2,true),
     setBoth(5,50,2,0),setBoth(9,55,4,20),setBoth(1,45,7,5),setBoth(7,48,11,30)]},
/* 3.7 */
{id:"3.7",title:T3("Поставь любое время","Set any time","Weka wakati wowote"),
 freeHint:T3("Свободные часы. Двигай минутную стрелку и читай время.","Free clock. Move the minute hand and read the time.","Saa huru. Sogeza akrabu ya dakika na usome muda."),free:F.time,
 intro:[ST(T3("Теперь ты ставишь стрелки сам. Сначала часовую, потом минутную.","Now you set the hands yourself. First the hour hand, then the minute hand.","Sasa unaweka akrabu mwenyewe. Kwanza akrabu ya saa, kisha ya dakika."),{clock:C({...AT(3,25),hl:["hour","minute"]})})],
 ex:[setBoth(3,25,9,0),setBoth(7,8,1,40),setBoth(9,50,5,15),setBoth(11,14,6,0),setBoth(1,37,10,5),setBoth(4,3,8,20),setBoth(6,59,12,30),setBoth(8,21,2,50),setBoth(10,46,3,0),setBoth(12,30,6,10)]},
/* 3.8 */
{id:"3.8",title:T3("Проверка темы","Topic check","Mtihani wa mada"),
 freeHint:T3("Свободные часы. Двигай минутную стрелку и читай время.","Free clock. Move the minute hand and read the time.","Saa huru. Sogeza akrabu ya dakika na usome muda."),free:F.time,
 intro:[ST(T3("Покажи, что ты умеешь читать и ставить время с минутами. Нужно 8 верных ответов из 10.","Show that you can read and set the time with minutes. You need 8 correct answers out of 10.","Onyesha unaweza kusoma na kuweka muda wenye dakika. Unahitaji majibu 8 sahihi kati ya 10."),{clock:C({...AT(4,20)})})],
 ex:[readEx(3,5,1),readEx(8,23,0),readEx(11,52,2,true),readEx(5,31,1),
     setBoth(6,15,2,40),setBoth(9,38,5,5),setBoth(2,57,7,20),setBoth(12,9,3,50),
     wordEx(7,40,0),wordEx(10,15,2)]}
]};
})();
