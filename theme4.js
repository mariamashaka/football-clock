"use strict";
/* Тема 4. Половина и четверти. Тексты на трёх языках: ru, en, sw.
   Суахили написан мной и ещё не проверен носителем языка (часы записаны цифрами). */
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

/* ---- слова ---- */
const ORD=["","первого","второго","третьего","четвёртого","пятого","шестого","седьмого","восьмого","девятого","десятого","одиннадцатого","двенадцатого"];
const CARD=["","час","два","три","четыре","пять","шесть","семь","восемь","девять","десять","одиннадцать","двенадцать"];
const NUM_EN=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"];
const KNOWN=[5,10,15,30,45,50,55];
/* фраза для времени h:m; null, если для такого времени фразы нет */
const ph=(h,m)=>{
  if(!KNOWN.includes(m))return null;
  const n=wrap(h+1);
  const ru={5:`пять минут ${ORD[n]}`,10:`десять минут ${ORD[n]}`,15:`четверть ${ORD[n]}`,30:`половина ${ORD[n]}`,45:`без четверти ${CARD[n]}`,50:`без десяти ${CARD[n]}`,55:`без пяти ${CARD[n]}`}[m];
  const en={5:`five past ${NUM_EN[h]}`,10:`ten past ${NUM_EN[h]}`,15:`quarter past ${NUM_EN[h]}`,30:`half past ${NUM_EN[h]}`,45:`quarter to ${NUM_EN[n]}`,50:`ten to ${NUM_EN[n]}`,55:`five to ${NUM_EN[n]}`}[m];
  const sw={5:`saa ${h} na dakika 5`,10:`saa ${h} na dakika 10`,15:`saa ${h} na robo`,30:`saa ${h} na nusu`,45:`saa ${n} kasoro robo`,50:`saa ${n} kasoro dakika 10`,55:`saa ${n} kasoro dakika 5`}[m];
  return T3(ru,en,sw);
};
const phz=(h,m)=>m===0?T3(`${CARD[h]}${h===1?"":" "+(h<5?"часа":"часов")}`.replace(/^час$/,"час"),`${NUM_EN[h]} o’clock`,`saa ${h}`):ph(h,m);

/* ---- формы заданий ---- */
const tap=(q,clock,target)=>({kind:"tap",q,clock:C(clock),target});
const ch=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t:String(t)})),a});
const chT=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t})),a});
const Q={
 time:T3("Который час?","What time is it?","Ni saa ngapi?"),
 words:T3("Как сказать это время?","How do we say this time?","Tunasemaje muda huu?"),
 which:T3("Какое это время? Выбери часы.","Which time is this?","Huu ni muda gani?"),
 tapHalf:T3("Нажми на цифру, куда показывает минутная стрелка, когда половина часа.","Tap the number where the minute hand points at half past.","Gusa namba ambapo akrabu ya dakika inaonyesha nusu saa."),
 qWhere:T3("Куда показывает минутная стрелка, когда четверть часа?","Where does the minute hand point at a quarter past?","Akrabu ya dakika inaonyesha wapi ikiwa ni robo saa?"),
 setT:(h,m)=>T3(`Поставь ${tstr(h,m)}. Сначала часовая, потом минутная.`,`Set ${tstr(h,m)}. First the hour hand, then the minute hand.`,`Weka ${tstr(h,m)}. Kwanza akrabu ya saa, kisha ya dakika.`),
 setP:(h,m)=>{const p=ph(h,m);return T3(`Поставь: ${p.ru}.`,`Set: ${p.en}.`,`Weka: ${p.sw}.`)}
};
/* прочитать время цифрами (ловушки: соседние часы) */
const readEx=(h,m,k)=>{
  const right=tstr(h,m),o=[tstr(wrap(h+1),m),tstr(wrap(h-1),m),tstr(h,(m+15)%60)].filter(x=>x!==right);
  const opts=o.slice(0,2);opts.splice(k,0,right);
  return ch(Q.time,P(AT(h,m)),opts,k);
};
/* выбрать фразу к часам */
const phraseEx=(h,m,k)=>{
  const right=ph(h,m),others=[ph(wrap(h+1),m),ph(wrap(h-1),m),ph(h,m===15?45:m===45?15:m===30?15:30)],o=[];
  others.forEach(x=>{if(x&&x.ru!==right.ru&&x.en!==right.en&&!o.some(y=>y.ru===x.ru))o.push(x)});
  const opts=o.slice(0,2);opts.splice(k,0,right);
  return chT(Q.words,P(AT(h,m)),opts,k);
};
/* обратное: фраза дана, выбрать время цифрами */
const reverseEx=(h,m,k)=>{
  const right=tstr(h,m),o=[tstr(wrap(h+1),m),tstr(wrap(h-1),m),tstr(h,(m+15)%60)].filter(x=>x!==right);
  const opts=o.slice(0,2);opts.splice(k,0,right);
  return ch(ph(h,m),null,opts,k);
};
const setBoth=(h,m,sh,sm,withPhrase)=>({kind:"set2",q:withPhrase?Q.setP(h,m):Q.setT(h,m),clock:C(AT(sh,sm)),move:["hour","minute"],target:{h,m}});

/* ---- «покрути сам» ---- */
function freeClock(snapDeg,label,speakEnd){
  return host=>{
    const c=makeClock(C({...AT(3,0)})),lab=el("div",{className:"partlabel",textContent:"\u00a0"});
    host.append(c.el,lab);
    const read=cc=>{const m=Math.round(cc.ma/6)%60,h=wrap(Math.round((cc.ha-m*.5)/30)%12||12);return [h,m]};
    const up=cc=>{const [h,m]=read(cc);lab.textContent=label(h,m)};
    c.drag({hands:["minute"],snap:{minute:snapDeg},coupled:true,onChange:up,onEnd:cc=>{const [h,m]=read(cc);Lessons.speak(speakEnd(h,m))}});
    up(c);return c;
  };
}
const lab=(h,m)=>{const p=phz(h,m);return p?`${tstr(h,m)} · ${pick(p)}`:tstr(h,m)};
const spk=(h,m)=>{const p=phz(h,m);return p?pick(p):tstr(h,m)};
const F={
 half:freeClock(180,(h,m)=>m?`${h}:30 · ${pick(T3("половина часа","half an hour","nusu saa"))}`:`${h}:00 · ${pick(T3("ровно","on the hour","kamili"))}`,spk),
 p180:freeClock(180,lab,spk),
 p90:freeClock(90,lab,spk),
 p30:freeClock(30,lab,spk),
 p6:freeClock(6,lab,spk)
};
const HINT=T3("Двигай минутную стрелку. Внизу время.","Move the minute hand. The time is shown below.","Sogeza akrabu ya dakika. Chini kuna muda.");

window.THEME_DATA[4]={lessons:[
/* 4.1 */
{id:"4.1",title:T3("Половина часа","Half an hour","Nusu saa"),freeHint:HINT,free:F.half,
 intro:[
  ST(T3("Круг — это один час. Разрежем его на две равные половинки.","The circle is one hour. Let us cut it into two equal halves.","Mduara ni saa moja. Tuukate sehemu mbili sawa."),{clock:C({hands:{m:true},ma:0,hl:["n12","n6"]})}),
  ST(T3("Минутная стрелка прошла половину круга. Она на цифре 6. Это 30 минут. Это половина часа.","The minute hand went half way around. It is on the number 6. That is 30 minutes. That is half an hour.","Akrabu ya dakika imezunguka nusu mduara. Iko kwenye namba 6. Hizo ni dakika 30. Hiyo ni nusu saa."),{clock:C({...AT(3,30),hl:["minute","n6","mn30"]}),cap:T3("30 минут = половина часа","30 minutes = half an hour","Dakika 30 = nusu saa")}),
  ST(T3("Часовая стрелка стоит ровно посередине между 3 и 4. Но час ещё три. Пишем 3:30.","The hour hand is exactly between 3 and 4. But the hour is still three. We write 3:30.","Akrabu ya saa iko katikati ya 3 na 4. Lakini bado ni saa 3. Tunaandika 3:30."),{clock:C({...AT(3,30),hl:["hour","minute"]}),cap:T3("3:30","3:30","3:30")})],
 ex:[readEx(2,30,0),readEx(5,30,1),readEx(9,30,2),readEx(11,30,0),
     tap(Q.tapHalf,{...AT(4,0),hands:{h:true}},"n6"),tap(Q.tapHalf,{...AT(8,0),hands:{h:true}},"n6"),tap(Q.tapHalf,{hands:{}},"n6"),
     setBoth(7,30,3,0),setBoth(10,30,5,15),setBoth(1,30,9,0)]},
/* 4.2 */
{id:"4.2",title:T3("Как говорят «половина»","How we say “half”","Tunasemaje “nusu”"),freeHint:HINT,free:F.p180,
 intro:[
  ST(T3("По-русски половину часа говорят хитро: считают от следующего часа.","In Russian people say half past in a tricky way: they count from the next hour.","Kwa Kirusi nusu saa inasemwa kwa ujanja: wanahesabu kutoka saa inayofuata."),{clock:C({...AT(3,30),hl:["n3","n4"]})}),
  ST(T3("3:30 — это «половина четвёртого». Мы прошли половину пути к четырём часам.","3:30 is “half past three”. We count from the hour that has passed.","3:30 ni “nusu baada ya tatu”. Tunahesabu kutoka saa iliyopita."),{clock:C({...AT(3,30),hl:["hour","minute"]}),cap:ph(3,30)}),
  ST(T3("Запомни: если сказали «половина четвёртого», на часах 3:30. Не 4:30!","Remember: half past three means 3:30.","Kumbuka: saa 3 na nusu ni 3:30."),{clock:C({...AT(3,30),hl:["hour","minute"]}),cap:T3("половина четвёртого = 3:30","half past three = 3:30","saa 3 na nusu = 3:30")})],
 ex:[phraseEx(2,30,0),phraseEx(4,30,1),phraseEx(6,30,2),phraseEx(8,30,0),phraseEx(10,30,1),phraseEx(12,30,2),
     setBoth(7,30,2,0,true),setBoth(11,30,6,10,true),setBoth(4,30,9,0,true),setBoth(1,30,3,20,true)]},
/* 4.3 */
{id:"4.3",title:T3("Четверть часа","A quarter of an hour","Robo saa"),freeHint:HINT,free:F.p90,
 intro:[
  ST(T3("Разрежь круг на четыре равные части, как пиццу. Каждая часть — четверть.","Cut the circle into four equal parts, like a pizza. Each part is a quarter.","Kata mduara sehemu nne sawa, kama pizza. Kila sehemu ni robo."),{clock:C({hands:{},hl:["n12","n3","n6","n9"]})}),
  ST(T3("Четверть часа — это 15 минут. Минутная стрелка на цифре 3.","A quarter of an hour is 15 minutes. The minute hand is on the number 3.","Robo saa ni dakika 15. Akrabu ya dakika iko kwenye namba 3."),{clock:C({...AT(3,15),hl:["minute","n3","mn15"]}),cap:T3("15 минут = четверть часа","15 minutes = a quarter of an hour","Dakika 15 = robo saa")}),
  ST(T3("3:15 — «четверть четвёртого». Считаем от следующего часа, как с половиной.","3:15 is “quarter past three”.","3:15 ni “saa 3 na robo”."),{clock:C({...AT(3,15),hl:["hour","minute"]}),cap:ph(3,15)})],
 ex:[readEx(2,15,0),readEx(6,15,1),readEx(10,15,2),
     phraseEx(2,15,1),phraseEx(7,15,2),phraseEx(11,15,0),
     setBoth(5,15,1,0,true),setBoth(9,15,4,30,true),
     chT(Q.qWhere,P({...AT(4,0),hands:{h:true}}),[T3("3","3","3"),T3("6","6","6"),T3("9","9","9")],0),chT(Q.qWhere,P({hands:{}}),[T3("9","9","9"),T3("3","3","3"),T3("12","12","12")],1)]},
/* 4.4 */
{id:"4.4",title:T3("Без четверти","A quarter to","Kasoro robo"),freeHint:HINT,free:F.p90,
 intro:[
  ST(T3("Когда минутная стрелка на цифре 9, до нового часа осталась только четверть.","When the minute hand is on the number 9, only a quarter of an hour is left before the new hour.","Akrabu ya dakika ikiwa kwenye namba 9, robo saa tu imebaki kabla ya saa mpya."),{clock:C({...AT(3,45),hl:["minute","n9","mn45"]})}),
  ST(T3("3:45 — «без четверти четыре». «Без» значит: не хватает четверти до четырёх.","3:45 is “quarter to four”: a quarter of an hour is missing before four.","3:45 ni “saa 4 kasoro robo”. Kasoro inamaanisha: robo inakosekana kufika saa 4."),{clock:C({...AT(3,45),hl:["hour","minute"]}),cap:ph(3,45)}),
  ST(T3("Часовая стрелка уже почти у четвёрки, но час ещё три. Запомни: смотрим, какую цифру она прошла.","The hour hand is almost at four, but the hour is still three. Remember: look at the number it has passed.","Akrabu ya saa iko karibu na 4, lakini bado ni saa 3. Kumbuka: angalia namba iliyopita."),{clock:C({...AT(3,45),hl:["hour","n3"]})})],
 ex:[phraseEx(1,45,0),phraseEx(5,45,1),phraseEx(8,45,2),phraseEx(11,45,0),
     setBoth(5,45,2,0,true),setBoth(8,45,11,10,true),setBoth(12,45,6,30,true),
     readEx(9,45,1),readEx(2,45,2),readEx(6,45,0)]},
/* 4.5 */
{id:"4.5",title:T3("Без пяти, без десяти","Five to, ten to","Kasoro tano, kasoro kumi"),freeHint:HINT,free:F.p30,
 intro:[
  ST(T3("До нового часа может остаться пять или десять минут.","Five or ten minutes can be left before the new hour.","Dakika tano au kumi zinaweza kubaki kabla ya saa mpya."),{clock:C({...AT(3,55),hl:["minute","mn55"]})}),
  ST(T3("3:55 — «без пяти четыре». 3:50 — «без десяти четыре».","3:55 is “five to four”. 3:50 is “ten to four”.","3:55 ni “saa 4 kasoro dakika 5”. 3:50 ni “saa 4 kasoro dakika 10”."),{clock:C({...AT(3,50),hl:["minute","mn50"]}),cap:T3("3:50 · без десяти четыре","3:50 · ten to four","3:50 · saa 4 kasoro dakika 10")}),
  ST(T3("А после часа: 3:05 — «пять минут четвёртого». 3:10 — «десять минут четвёртого».","And after the hour: 3:05 is “five past three”. 3:10 is “ten past three”.","Na baada ya saa: 3:05 ni “saa 3 na dakika 5”. 3:10 ni “saa 3 na dakika 10”."),{clock:C({...AT(3,5),hl:["minute","mn5"]}),cap:ph(3,5)})],
 ex:[phraseEx(4,55,0),phraseEx(7,50,1),phraseEx(9,55,2),phraseEx(2,50,0),phraseEx(12,55,1),
     readEx(1,50,2),readEx(6,55,0),readEx(10,50,1),
     setBoth(4,50,10,0,true),setBoth(8,55,2,20,true)]},
/* 4.6 */
{id:"4.6",title:T3("Слова и цифры","Words and numbers","Maneno na namba"),freeHint:HINT,free:F.p30,
 intro:[
  ST(T3("Вот шпаргалка. Четверть.","Here is a cheat sheet. A quarter.","Hii ni karatasi ya kumbukumbu. Robo."),{clock:C({...AT(3,15),hl:["minute"]}),cap:ph(3,15)}),
  ST(T3("Половина.","Half.","Nusu."),{clock:C({...AT(3,30),hl:["minute"]}),cap:ph(3,30)}),
  ST(T3("Без четверти.","A quarter to.","Kasoro robo."),{clock:C({...AT(3,45),hl:["minute"]}),cap:ph(3,45)}),
  ST(T3("Без десяти.","Ten to.","Kasoro dakika kumi."),{clock:C({...AT(3,50),hl:["minute"]}),cap:ph(3,50)})],
 ex:[phraseEx(3,15,0),phraseEx(7,30,1),phraseEx(10,45,2),phraseEx(12,50,0),phraseEx(6,5,1),
     reverseEx(5,15,0),reverseEx(8,45,1),reverseEx(2,30,2),reverseEx(11,50,0),reverseEx(9,15,1)]},
/* 4.7 */
{id:"4.7",title:T3("Проверка темы","Topic check","Mtihani wa mada"),freeHint:HINT,free:F.p30,
 intro:[ST(T3("Покажи, что ты знаешь половину, четверть и «без». Нужно 8 верных ответов из 10.","Show that you know half, quarter and “to”. You need 8 correct answers out of 10.","Onyesha unajua nusu, robo na “kasoro”. Unahitaji majibu 8 sahihi kati ya 10."),{clock:C({...AT(6,30)})})],
 ex:[phraseEx(3,30,1),phraseEx(8,15,2),phraseEx(11,45,0),phraseEx(5,50,1),
     readEx(4,30,2),readEx(7,45,0),readEx(10,15,1),
     setBoth(6,45,2,10,true),setBoth(9,30,4,0,true),setBoth(2,15,8,30,true)]}
]};
})();
