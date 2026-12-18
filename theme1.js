"use strict";
/* Тема 1. Часы и стрелки. Тексты на трёх языках: ru, en, sw.
   Суахили написан мной и ещё не проверен носителем языка. */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12],MAIN=[12,3,6,9];
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});          /* время h:m */
const ANG=(hn,mn)=>({ha:(hn%12)*30,ma:(mn%12)*30});     /* стрелки на цифры hn и mn */
const C=(o={})=>({nums:ALL,hands:{h:true,m:true},...o});
const P=o=>({clock:C(o)});
const SEC=a=>P({...ANG(4,8),sa:a,hands:{h:true,m:true,s:true},hl:["second"]});
const SECQ=T3("Секундная стрелка прошла с начала минуты вот столько. Сколько секунд прошло?","The second hand has gone this far since the minute began. How many seconds have passed?","Akrabu ya sekunde imefika hapa tangu dakika ianze. Sekunde ngapi zimepita?");
const ST=(text,pic)=>({text,pic});
const lang=()=>Clock.setup().main||"ru";
const pick=o=>o[lang()]||o.ru;
const numOf=a=>Math.round(a/30)%12||12;
const near=(a,n)=>Math.abs(dAng(a,n*30))<13;

/* ---- формы заданий ---- */
const tap=(q,clock,target)=>({kind:"tap",q,clock:C(clock),target});
const set=(q,clock,move,target)=>({kind:"set",q,clock:C(clock),move,target});
const drop=(q,clock,dropN)=>({kind:"drop",q,clock:C({...clock,nums:(clock.nums||ALL).filter(n=>!dropN.includes(n))}),drop:dropN});
const ch=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t:String(t)})),a});
const chT=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t})),a});

/* ---- тексты, которые повторяются ---- */
const Q={
 face:T3("Нажми на циферблат.","Tap the clock face.","Gusa uso wa saa."),
 centre:T3("Нажми на центр часов.","Tap the centre of the clock.","Gusa katikati ya saa."),
 num:n=>T3(`Нажми на цифру ${n}.`,`Tap the number ${n}.`,`Gusa namba ${n}.`),
 hourH:T3("Нажми на часовую стрелку.","Tap the hour hand.","Gusa akrabu ya saa."),
 minH:T3("Нажми на минутную стрелку.","Tap the minute hand.","Gusa akrabu ya dakika."),
 secH:T3("Нажми на секундную стрелку.","Tap the second hand.","Gusa akrabu ya sekunde."),
 showsH:T3("Нажми на ту стрелку, которая показывает часы.","Tap the hand that shows the hours.","Gusa akrabu inayoonyesha saa."),
 showsM:T3("Нажми на ту стрелку, которая показывает минуты.","Tap the hand that shows the minutes.","Gusa akrabu inayoonyesha dakika."),
 skip:T3("Нажми на стрелку, по которой мы не узнаём время.","Tap the hand we do not use to tell the time.","Gusa akrabu ambayo hatuitumii kusoma saa."),
 setAny:n=>T3(`Поставь стрелку на цифру ${n}.`,`Move the hand to the number ${n}.`,`Weka akrabu kwenye namba ${n}.`),
 setH:n=>T3(`Поставь маленькую стрелку на цифру ${n}.`,`Move the small hand to ${n}.`,`Weka akrabu fupi kwenye namba ${n}.`),
 setM:n=>T3(`Поставь большую стрелку на цифру ${n}.`,`Move the big hand to ${n}.`,`Weka akrabu ndefu kwenye namba ${n}.`),
 drop:T3("Перетащи цифры на их места.","Drag the numbers to their places.","Buruta namba hadi mahali pake."),
 pointH:T3("На какую цифру показывает часовая стрелка?","Which number is the hour hand pointing at?","Akrabu ya saa inaelekeza namba gani?"),
 pointM:T3("На какую цифру показывает минутная стрелка?","Which number is the minute hand pointing at?","Akrabu ya dakika inaelekeza namba gani?"),
 dir:T3("Куда идёт стрелка?","Which way is the hand going?","Akrabu inaelekea upande gani?"),
 faster:T3("Какая стрелка быстрее?","Which hand is faster?","Akrabu ipi ni ya haraka zaidi?"),
 whoH:T3("Какая стрелка показывает часы?","Which hand shows the hours?","Akrabu ipi inaonyesha saa?"),
 whoM:T3("Какая стрелка показывает минуты?","Which hand shows the minutes?","Akrabu ipi inaonyesha dakika?"),
 at:n=>T3(`Какая стрелка показывает на цифру ${n}?`,`Which hand points at ${n}?`,`Akrabu ipi inaelekeza namba ${n}?`)};
const SMALLBIG=[T3("Часовая","The hour hand","Ya saa"),T3("Минутная","The minute hand","Ya dakika")];
const CW=T3("По часовой стрелке","Clockwise","Kwa mwelekeo wa saa"),CCW=T3("Против часовой стрелки","Counterclockwise","Kinyume cha mwelekeo wa saa");
const dirEx=(dir,ans,t)=>chT(Q.dir,{clock:C({hands:{m:true},ma:t,spin:{hand:"minute",dir,period:7000}})},[CW,CCW],ans);

/* ---- «покрути сам» ---- */
function freeClock(host,o){
  const c=makeClock({nums:ALL,hands:{h:true,m:true},ticks:false,...o.clock}),lab=el("div",{className:"partlabel",textContent:"\u00a0"});
  host.append(c.el,lab);
  const up=cc=>{o.change&&o.change(cc,lab)};
  c.drag({hands:o.move,snap:o.snap||{},coupled:o.coupled,onChange:up,onEnd:cc=>{o.end&&o.end(cc,lab)}});
  up(c);return c;
}
const sayN=n=>Lessons.speak(String(n));
const F={
 spin:host=>freeClock(host,{clock:{hands:{m:true},ma:180},move:["minute"],change:(c,lab)=>{
   let hit=null;ALL.forEach(n=>{if(near(c.ma,n))hit=n});c.hl(hit?["n"+hit]:[]);lab.textContent=hit?String(hit):"\u00a0"}}),
 main:host=>freeClock(host,{clock:{nums:MAIN,hands:{m:true}},move:["minute"],snap:{minute:90},change:(c,lab)=>{lab.textContent=String(numOf(c.ma))},end:c=>sayN(numOf(c.ma))}),
 all:host=>freeClock(host,{clock:{hands:{m:true}},move:["minute"],snap:{minute:30},change:(c,lab)=>{lab.textContent=String(numOf(c.ma))},end:c=>sayN(numOf(c.ma))}),
 hour:host=>freeClock(host,{clock:{ha:90,ma:0},move:["hour"],snap:{hour:30},change:(c,lab)=>{lab.textContent=String(numOf(c.ha))},end:c=>sayN(numOf(c.ha))}),
 minute:host=>freeClock(host,{clock:{ha:90,ma:0},move:["minute"],coupled:true}),
 both:host=>freeClock(host,{clock:{ha:90,ma:0},move:["minute"],coupled:true,change:(c,lab)=>{
   lab.textContent=pick(T3("часовая ","hour ","saa "))+numOf(c.ha)+pick(T3(" · минутная "," · minute "," · dakika "))+numOf(c.ma)}}),
 secs:host=>freeClock(host,{clock:{hands:{h:true,m:true,s:true},ha:90,ma:0,spin:{hand:"second",period:60000}},move:["minute"],coupled:true})
};

window.THEME_DATA[1]={lessons:[
/* 1.1 */
{id:"1.1",title:T3("Что такое циферблат","The clock face","Uso wa saa"),
 freeHint:T3("Крути стрелку. Цифры подсвечиваются, когда стрелка их проходит.","Turn the hand. The numbers light up as it passes them.","Zungusha akrabu. Namba zinawaka akrabu inapopita."),free:F.spin,
 intro:[
  ST(T3("Это часы. Круглое лицо часов называется циферблат.","This is a clock. The round face of a clock is called the clock face.","Hii ni saa. Uso wa mviringo wa saa unaitwa uso wa saa."),P({hands:{m:true},ma:0,hl:["face"]})),
  ST(T3("Вверху всегда цифра 12.","At the top there is always the number 12.","Juu kila mara kuna namba 12."),P({hands:{m:true},hl:["n12"]})),
  ST(T3("Стрелки ходят по кругу так же, как идут цифры: от 12 вправо к 1, 2, 3.","The hands go around the same way the numbers go: from 12 to the right, to 1, 2, 3.","Akrabu zinazunguka kama namba zinavyofuatana: kutoka 12 kwenda kulia, kwa 1, 2, 3."),P({hands:{m:true},spin:{hand:"minute",dir:1,period:9000}})),
  ST(T3("Такое движение называется «по часовой стрелке».","This direction is called “clockwise”.","Mwelekeo huu unaitwa «kwa mwelekeo wa saa»."),P({hands:{m:true},spin:{hand:"minute",dir:1,period:9000}}))],
 ex:[chT(T3("Как называется круглое лицо часов?","What is the round face of a clock called?","Uso wa mviringo wa saa unaitwa nini?"),{clock:C({hands:{m:true},ma:120,hl:["face"]})},[T3("Циферблат","Clock face","Uso wa saa"),T3("Стрелка","Hand","Akrabu"),T3("Цифра","Number","Namba")],0),tap(Q.num(12),{hands:{m:true},ma:120},"n12"),tap(Q.centre,{hands:{m:true},ma:120},"center"),
     dirEx(1,0,0),dirEx(-1,1,90),dirEx(-1,1,200),dirEx(1,0,300),
     set(Q.setAny(12),{hands:{m:true},ma:180},"minute",12),set(Q.setAny(3),{hands:{m:true},ma:0},"minute",3),set(Q.setAny(6),{hands:{m:true},ma:270},"minute",6)]},
/* 1.2 */
{id:"1.2",title:T3("Четыре главные цифры","The four main numbers","Namba nne kuu"),
 freeHint:T3("Крути стрелку. Она останавливается на главных цифрах и называет их.","Turn the hand. It stops on the main numbers and says them.","Zungusha akrabu. Inasimama kwenye namba kuu na kuzitaja."),free:F.main,
 intro:[
  ST(T3("Сверху 12, как шапка.","At the top is 12, like a hat.","Juu kuna 12, kama kofia."),P({nums:[12],hands:{},hl:["n12"]})),
  ST(T3("Справа 3.","On the right is 3.","Kulia kuna 3."),P({nums:[12,3],hands:{},hl:["n3"]})),
  ST(T3("Снизу 6.","At the bottom is 6.","Chini kuna 6."),P({nums:[12,3,6],hands:{},hl:["n6"]})),
  ST(T3("Слева 9.","On the left is 9.","Kushoto kuna 9."),P({nums:MAIN,hands:{},hl:["n9"]})),
  ST(T3("12, 3, 6, 9. Каждая следующая больше на три.","12, 3, 6, 9. Each next number is three more.","12, 3, 6, 9. Kila namba inayofuata ni tatu zaidi."),P({nums:MAIN,hands:{},hl:["n12","n3","n6","n9"]}))],
 ex:[tap(Q.num(3),{nums:MAIN,hands:{}},"n3"),tap(Q.num(9),{nums:MAIN,hands:{}},"n9"),tap(Q.num(6),{nums:MAIN,hands:{}},"n6"),tap(Q.num(12),{nums:MAIN,hands:{}},"n12"),
     drop(Q.drop,{nums:MAIN,hands:{}},[12,6]),drop(Q.drop,{nums:MAIN,hands:{}},[3,9]),drop(Q.drop,{nums:MAIN,hands:{}},[12,3]),
     ch(T3("Что стоит внизу?","What is at the bottom?","Chini kuna nini?"),P({nums:[],hands:{}}),[3,6,9],1),
     ch(T3("Что стоит слева?","What is on the left?","Kushoto kuna nini?"),P({nums:[],hands:{}}),[9,12,6],0),
     ch(T3("Что стоит справа?","What is on the right?","Kulia kuna nini?"),P({nums:[],hands:{}}),[6,12,3],2)]},
/* 1.3 */
{id:"1.3",title:T3("Все цифры от 1 до 12","All the numbers from 1 to 12","Namba zote kutoka 1 hadi 12"),
 freeHint:T3("Крути стрелку по кругу. Она называет каждую цифру.","Turn the hand around. It says every number.","Zungusha akrabu. Inataja kila namba."),free:F.all,
 intro:[
  ST(T3("Между главными цифрами появляются остальные.","Between the main numbers the others appear.","Kati ya namba kuu, nyingine zinaonekana."),P({nums:MAIN,hands:{}})),
  ST(T3("Сначала 1 и 2.","First 1 and 2.","Kwanza 1 na 2."),P({nums:[12,1,2,3,6,9],hands:{},hl:["n1","n2"]})),
  ST(T3("Потом 4 и 5.","Then 4 and 5.","Kisha 4 na 5."),P({nums:[12,1,2,3,4,5,6,9],hands:{},hl:["n4","n5"]})),
  ST(T3("Потом 7 и 8.","Then 7 and 8.","Kisha 7 na 8."),P({nums:[12,1,2,3,4,5,6,7,8,9],hands:{},hl:["n7","n8"]})),
  ST(T3("И 10 и 11.","And 10 and 11.","Na 10 na 11."),P({hands:{},hl:["n10","n11"]})),
  ST(T3("Всего двенадцать цифр. Посчитаем по кругу вместе.","There are twelve numbers in all. Let us count around the circle together.","Kwa jumla kuna namba kumi na mbili. Tuhesabu pamoja kuzunguka."),P({hands:{m:true},spin:{hand:"minute",dir:1,period:12000}}))],
 ex:[drop(Q.drop,{hands:{}},[1,2]),drop(Q.drop,{hands:{}},[4,5]),drop(Q.drop,{hands:{}},[7,8]),drop(Q.drop,{hands:{}},[10,11]),
     tap(Q.num(7),{hands:{}},"n7"),tap(Q.num(10),{hands:{}},"n10"),tap(Q.num(5),{hands:{}},"n5"),
     ch(T3("Какая цифра идёт после 9?","Which number comes after 9?","Namba gani inakuja baada ya 9?"),P({hands:{}}),[8,10,11],1),
     ch(T3("Какая цифра идёт перед 12?","Which number comes before 12?","Namba gani inakuja kabla ya 12?"),P({hands:{}}),[11,1,10],0),
     ch(T3("Какая цифра стоит между 4 и 6?","Which number is between 4 and 6?","Namba gani iko kati ya 4 na 6?"),P({hands:{}}),[3,5,7],1)]},
/* 1.4 */
{id:"1.4",title:T3("Часовая стрелка: часы","The hour hand: hours","Akrabu ya saa: saa"),
 freeHint:T3("Двигай маленькую стрелку. Она показывает час.","Move the small hand. It shows the hour.","Sogeza akrabu fupi. Inaonyesha saa."),free:F.hour,
 intro:[
  ST(T3("У часов две главные стрелки: маленькая и большая.","A clock has two main hands: a small one and a big one.","Saa ina akrabu mbili kuu: fupi na ndefu."),P({...AT(4,0)})),
  ST(T3("Маленькая стрелка короткая и толстая. Она показывает часы. Поэтому её называют часовой.","The small hand is short and thick. It shows the hours, so it is called the hour hand.","Akrabu fupi ni fupi na nene. Inaonyesha saa, kwa hiyo inaitwa akrabu ya saa."),P({...AT(4,0),hl:["hour"]})),
  ST(T3("Она ходит медленно, как улитка. Чтобы пройти один круг, ей нужно 12 часов.","It moves slowly, like a snail. One full circle takes it 12 hours.","Inatembea polepole, kama konokono. Mzunguko mmoja unachukua saa 12."),P({...AT(4,0),hl:["hour"],spin:{hand:"hour",period:12000}})),
  ST(T3("Маленькая стрелка показывает на цифру. Это и есть час.","The small hand points at a number. That number is the hour.","Akrabu fupi inaelekeza kwenye namba. Namba hiyo ndiyo saa."),P({...AT(4,0),hl:["hour","n4"]}))],
 ex:[tap(Q.hourH,AT(3,0),"hour"),tap(Q.hourH,AT(7,0),"hour"),tap(Q.hourH,AT(10,0),"hour"),
     ch(Q.pointH,P(AT(1,0)),[1,5,12],0),ch(Q.pointH,P(AT(4,0)),[2,4,8],1),ch(Q.pointH,P(AT(9,0)),[3,9,6],1),ch(Q.pointH,P(AT(11,0)),[12,10,11],2),
     set(Q.setH(5),AT(2,0),"hour",5),set(Q.setH(8),AT(11,0),"hour",8),set(Q.setH(2),AT(6,0),"hour",2)]},
/* 1.5 */
{id:"1.5",title:T3("Минутная стрелка: минуты","The minute hand: minutes","Akrabu ya dakika: dakika"),
 freeHint:T3("Двигай большую стрелку. Маленькая сама ползёт следом.","Move the big hand. The small hand crawls along by itself.","Sogeza akrabu ndefu. Akrabu fupi inafuata yenyewe."),free:F.minute,
 intro:[
  ST(T3("Большая стрелка длинная и тонкая. Она показывает минуты, и её называют минутной.","The big hand is long and thin. It shows the minutes, so it is called the minute hand.","Akrabu ndefu ni ndefu na nyembamba. Inaonyesha dakika, kwa hiyo inaitwa akrabu ya dakika."),P({...AT(3,0),hl:["minute"]})),
  ST(T3("Она бегает намного быстрее. Пока она делает круг, маленькая сдвигается всего на одну цифру.","It runs much faster. While it goes around once, the small hand moves only one number.","Inakimbia kwa kasi zaidi. Inapozunguka mara moja, akrabu fupi inasogea namba moja tu."),P({...AT(3,0),hl:["minute"],spin:{hand:"minute",coupled:true,period:5000}})),
  ST(T3("Большая стрелка показывает минуты. Сколько их, мы узнаем позже. Пока запомним, где она.","The big hand shows the minutes. We will learn how many later. For now, just notice where it is.","Akrabu ndefu inaonyesha dakika. Tutajua ni ngapi baadaye. Sasa kumbuka tu mahali ilipo."),P({...AT(3,0),hl:["minute"]}))],
 ex:[tap(Q.minH,ANG(2,6),"minute"),tap(Q.minH,ANG(9,3),"minute"),tap(Q.minH,ANG(5,9),"minute"),
     ch(Q.pointM,P(ANG(4,12)),[12,3,6],0),ch(Q.pointM,P(ANG(8,3)),[9,3,12],1),ch(Q.pointM,P(ANG(2,9)),[6,9,3],1),ch(Q.pointM,P(ANG(11,6)),[6,12,9],0),
     set(Q.setM(9),ANG(2,12),"minute",9),set(Q.setM(6),ANG(10,12),"minute",6),set(Q.setM(3),ANG(5,6),"minute",3)]},
/* 1.6 */
{id:"1.6",title:T3("Кто есть кто","Who is who","Nani ni nani"),
 freeHint:T3("Двигай большую стрелку и смотри, куда показывает каждая.","Move the big hand and see where each hand points.","Sogeza akrabu ndefu uone kila akrabu inaelekea wapi."),free:F.both,
 intro:[
  ST(T3("Маленькая стрелка медленная. Она показывает часы. Это часовая стрелка.","The small hand is slow. It shows the hours. It is the hour hand.","Akrabu fupi ni ya polepole. Inaonyesha saa. Ni akrabu ya saa."),P({...AT(5,0),hl:["hour"]})),
  ST(T3("Большая стрелка быстрая. Она показывает минуты. Это минутная стрелка.","The big hand is fast. It shows the minutes. It is the minute hand.","Akrabu ndefu ni ya haraka. Inaonyesha dakika. Ni akrabu ya dakika."),P({...AT(5,0),hl:["minute"]})),
  ST(T3("Часовая ходит не спеша, часы показывает. Минутная бегает, минутки считает.","The hour hand walks slowly and shows the hours. The minute hand runs and counts the minutes.","Akrabu ya saa inatembea polepole na kuonyesha saa. Akrabu ya dakika inakimbia na kuhesabu dakika."),P({...AT(5,0),hl:["hour","minute"]}))],
 ex:[tap(Q.showsH,ANG(3,9),"hour"),tap(Q.showsM,ANG(7,12),"minute"),tap(Q.showsH,ANG(10,6),"hour"),tap(Q.showsM,ANG(2,3),"minute"),
     chT(Q.faster,null,SMALLBIG,1),chT(Q.whoM,P(ANG(8,12)),SMALLBIG,1),chT(Q.whoH,P(ANG(1,6)),SMALLBIG,0),
     chT(Q.at(3),P(ANG(3,9)),SMALLBIG,0),chT(Q.at(6),P(ANG(11,6)),SMALLBIG,1),chT(Q.at(9),P(ANG(9,12)),SMALLBIG,0)]},
/* 1.7 */
{id:"1.7",title:T3("Секундная стрелка","The second hand","Akrabu ya sekunde"),
 freeHint:T3("Секундная бежит сама. Ты двигаешь большую.","The second hand runs by itself. You move the big one.","Akrabu ya sekunde inakimbia yenyewe. Wewe unasogeza ndefu."),free:F.secs,
 intro:[
  ST(T3("Есть ещё третья стрелка, тонкая и быстрая. Она считает секунды.","There is a third hand, thin and fast. It counts the seconds.","Kuna akrabu ya tatu, nyembamba na ya haraka. Inahesabu sekunde."),P({...AT(10,10),hands:{h:true,m:true,s:true},hl:["second"],spin:{hand:"second",period:6000}})),
  ST(T3("Один её круг — одна минута. Она нужна, чтобы считать секунды. Время по ней не узнают.","One circle of it is one minute. It is for counting seconds. We do not use it to tell the time.","Mzunguko wake mmoja ni dakika moja. Inatumika kuhesabu sekunde. Hatuitumii kusoma saa."),P({...AT(10,10),hands:{h:true,m:true,s:true},spin:{hand:"second",period:60000}})),
  ST(T3("Секундная стрелка идёт по кругу за 60 секунд. Дошла до 3 — прошло 15 секунд. До 6 — полкруга, 30 секунд. До 9 — 45 секунд. До 12 — целая минута.","The second hand goes around in 60 seconds. At the 3: 15 seconds have passed. At the 6: half a circle, 30 seconds. At the 9: 45 seconds. At the 12: a whole minute.","Akrabu ya sekunde huzunguka kwa sekunde 60. Ikifika 3: sekunde 15. Ikifika 6: nusu duara, sekunde 30. Ikifika 9: sekunde 45. Ikifika 12: dakika nzima."),P({...AT(10,10),hands:{h:true,m:true,s:true},sa:180,hl:["second"]})),
  ST(T3("Чтобы узнать время, нам нужны только две стрелки: часовая и минутная.","To tell the time we need only two hands: the hour hand and the minute hand.","Ili kujua saa tunahitaji akrabu mbili tu: ya saa na ya dakika."),P({...AT(10,10),hands:{h:true,m:true,s:true},hl:["hour","minute"],spin:{hand:"second",period:60000}}))],
 ex:[tap(Q.secH,{...ANG(3,6),sa:100,hands:{h:true,m:true,s:true}},"second"),
     ch(T3("Сколько секунд в одной минуте?","How many seconds are in one minute?","Kuna sekunde ngapi katika dakika moja?"),null,[30,60,100],1),
     ch(T3("Сколько минут в одном часе?","How many minutes are in one hour?","Kuna dakika ngapi katika saa moja?"),null,[24,60,100],1),
     chT(SECQ,SEC(180),[30,60,15].map(n=>T3(String(n),String(n),String(n))),0),
     ch(T3("Сколько часов в сутках?","How many hours are in a day?","Kuna saa ngapi katika siku moja?"),null,[12,60,24],2),
     tap(Q.skip,{...ANG(2,6),sa:300,hands:{h:true,m:true,s:true}},"second"),
     chT(SECQ,SEC(90),[30,15,45].map(n=>T3(String(n),String(n),String(n))),1),
     chT(T3("Какая стрелка самая быстрая?","Which hand is the fastest?","Akrabu ipi ni ya haraka zaidi?"),null,[T3("Часовая","The hour hand","Ya saa"),T3("Минутная","The minute hand","Ya dakika"),T3("Секундная","The second hand","Ya sekunde")],2),
     chT(SECQ,SEC(270),[15,45,30].map(n=>T3(String(n),String(n),String(n))),1),
     tap(Q.secH,{...ANG(8,12),sa:250,hands:{h:true,m:true,s:true}},"second")]},
/* 1.8 */
{id:"1.8",title:T3("Проверка темы","Topic check","Mtihani wa mada"),
 freeHint:T3("Свободные часы. Двигай большую стрелку и смотри.","Free clock. Move the big hand and watch.","Saa huru. Sogeza akrabu ndefu na uangalie."),free:F.both,
 intro:[ST(T3("Покажи, что ты запомнил цифры и стрелки. Нужно 8 верных ответов из 10.","Show what you remember about the numbers and the hands. You need 8 correct answers out of 10.","Onyesha ulichokumbuka kuhusu namba na akrabu. Unahitaji majibu 8 sahihi kati ya 10."),P({...AT(4,0)}))],
 ex:[tap(Q.hourH,ANG(7,12),"hour"),tap(Q.minH,ANG(2,9),"minute"),tap(Q.num(8),{hands:{}},"n8"),tap(Q.num(11),{hands:{}},"n11"),
     drop(Q.drop,{hands:{}},[3,9]),drop(Q.drop,{hands:{}},[2,10]),
     chT(Q.whoH,P(ANG(5,12)),SMALLBIG,0),ch(T3("Сколько секунд в одной минуте?","How many seconds are in one minute?","Kuna sekunde ngapi katika dakika moja?"),null,[30,60,100],1),
     set(Q.setH(6),AT(1,0),"hour",6),set(Q.setM(3),ANG(8,12),"minute",3)]}
]};
})();
