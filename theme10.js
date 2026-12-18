"use strict";
/* Тема 10. Разные циферблаты: римские цифры, только 12-3-6-9, без цифр, без минутных штрихов.
   Тексты на трёх языках: ru, en, sw. Суахили написан мной и ещё не проверен носителем. */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const RM=["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});
const BASE={hands:{h:true,m:true}};
const FACE={
 roman:{nums:ALL,roman:true,ticks:true},
 quarter:{nums:[12,3,6,9],ticks:true},
 dots:{nums:[],dots:true},
 notick:{nums:ALL},
 plain:{nums:ALL,ticks:true}};
const C=(face,o={})=>({...BASE,...FACE[face],...o});
const ST=(text,pic)=>({text,pic});
const wrap=n=>((n-1+12)%12)+1;
const mm=n=>String(n).padStart(2,"0");
const tstr=(h,m)=>`${h}:${mm(m)}`;
const ch=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t:String(t)})),a});
const place=(right,wrong,k)=>{const o=wrong.slice(0,2);o.splice(k,0,right);return o};
const uniq=(right,list)=>{const seen=new Set([right]),o=[];list.forEach(x=>{if(!seen.has(x)){seen.add(x);o.push(x)}});return o};
const QT=T3("Который час? Выбери цифровую запись.","What time is it? Choose the digital way to write it.","Ni saa ngapi? Chagua uandishi wa dijitali.");

/* прочитать время на часах данного вида */
const read=(face,h,m,k)=>{
  const right=tstr(h,m),sw=m%5===0&&m>0?tstr(m/5,(h*5)%60):tstr(wrap(h+2),m);
  const w=uniq(right,[tstr(wrap(h+1),m),tstr(h,(m+5)%60),sw,tstr(wrap(h-1),m)]);
  return ch(QT,{clock:C(face,AT(h,m))},place(right,w,k),k);
};
const readMix=(list)=>list.map(([f,h,m],i)=>read(f,h,m,i%3));
/* римские цифры */
const numOf=(n,k)=>{const right=String(n),w=uniq(right,[String(n+1),String(n-1),String(n===4?6:n===6?4:n===9?11:n===11?9:n+2)]);
  return ch(T3(`Какое число обозначает римская цифра ${RM[n]}?`,`Which number does the Roman numeral ${RM[n]} stand for?`,`Namba ya Kirumi ${RM[n]} inamaanisha namba gani?`),{clock:C("roman",{...AT(n,0),hl:["n"+n]})},place(right,w,k),k)};
const romOf=(n,k)=>{const right=RM[n],w=uniq(right,[RM[wrap(n+1)],RM[wrap(n-1)],n===4?"VI":n===6?"IV":n===9?"XI":n===11?"IX":RM[wrap(n+2)]]);
  return ch(T3(`Как записать римскими цифрами число ${n}?`,`How do we write the number ${n} in Roman numerals?`,`Tunaandikaje namba ${n} kwa namba za Kirumi?`),null,place(right,w,k),k)};
/* поставить стрелки */
const setD=(face,h,m,sh,sm)=>({kind:"set2",q:T3(`Поставь стрелки на ${tstr(h,m)}.`,`Set the hands to ${tstr(h,m)}.`,`Weka akrabu kwenye ${tstr(h,m)}.`),pic:{digital:tstr(h,m)},clock:C(face,AT(sh,sm)),move:["hour","minute"],target:{h,m}});

/* «покрути сам» */
const free=face=>host=>{
  const c=makeClock(C(face,AT(3,0))),lab=el("div",{className:"lcd"});
  host.append(c.el,lab);
  const rd=cc=>{const m=Math.round(cc.ma/6)%60,h=Math.round((cc.ha-m*.5)/30)%12||12;return [h,m]};
  const up=cc=>{const [h,m]=rd(cc);lab.textContent=tstr(h,m)};
  c.drag({hands:["minute"],snap:{minute:6},coupled:true,onChange:up,onEnd:cc=>{const [h,m]=rd(cc);Lessons.speak(tstr(h,m))}});
  up(c);return c;
};
const HINT=T3("Двигай минутную стрелку. Внизу цифровые часы показывают то же время.","Move the minute hand. The digital clock below shows the same time.","Sogeza akrabu ya dakika. Saa ya dijitali chini inaonyesha muda ule ule.");
const L=(id,title,face,intro,ex)=>({id,title,freeHint:HINT,free:free(face),intro,ex});

window.THEME_DATA[10]={lessons:[
L("10.1",T3("Римские цифры","Roman numerals","Namba za Kirumi"),"roman",[
  ST(T3("На красивых и старых часах вместо цифр бывают римские цифры. Их три главные: I — это 1, V — это 5, X — это 10.","Fancy and old clocks often use Roman numerals instead of digits. There are three main ones: I is 1, V is 5, X is 10.","Saa nzuri na za zamani mara nyingi zina namba za Kirumi. Kuu ni tatu: I ni 1, V ni 5, X ni 10."),{clock:C("roman",{...AT(12,0)})}),
  ST(T3("Палочки считаем: II — это 2, III — это 3. Если палочка после большой цифры, прибавляем: VI — 6, VII — 7, VIII — 8, XI — 11, XII — 12.","Count the strokes: II is 2, III is 3. A stroke after a bigger numeral is added: VI is 6, VII is 7, VIII is 8, XI is 11, XII is 12.","Hesabu vijiti: II ni 2, III ni 3. Kijiti baada ya namba kubwa kinaongezwa: VI ni 6, VII ni 7, VIII ni 8, XI ni 11, XII ni 12."),{clock:C("roman",{...AT(8,0),hl:["n8"]})}),
  ST(T3("Если палочка стоит перед большой цифрой, отнимаем: IV — это 5 − 1 = 4, IX — это 10 − 1 = 9.","A stroke before a bigger numeral is subtracted: IV is 5 − 1 = 4, IX is 10 − 1 = 9.","Kijiti kabla ya namba kubwa kinatolewa: IV ni 5 − 1 = 4, IX ni 10 − 1 = 9."),{clock:C("roman",{...AT(9,0),hl:["n4","n9"]})})],
  [numOf(3,0),numOf(7,1),numOf(4,2),numOf(12,0),numOf(9,1),numOf(6,2),romOf(2,0),romOf(8,1),romOf(11,2),romOf(5,0)]),
L("10.2",T3("Римский циферблат: часы","Roman dial: hours","Saa ya Kirumi: saa"),"roman",[
  ST(T3("Часы читаются так же, как обычно. Часовая стрелка короткая и толстая, минутная длинная. Смотрим на римскую цифру, как на обычную.","The clock reads the same as usual. The hour hand is short and thick, the minute hand is long. We read a Roman numeral just like a normal number.","Saa inasomwa kama kawaida. Akrabu ya saa ni fupi na nene, ya dakika ni ndefu. Tunasoma namba ya Kirumi kama namba ya kawaida."),{clock:C("roman",AT(4,0))})],
  [[3,0],[7,0],[11,0],[4,0],[9,0],[1,0],[6,30],[10,30],[2,30],[8,30]].map(([h,m],i)=>read("roman",h,m,i%3))),
L("10.3",T3("Римский циферблат: минуты","Roman dial: minutes","Saa ya Kirumi: dakika"),"roman",[
  ST(T3("Минуты на римском циферблате считаем так же: минутная стрелка на I — это 5 минут, на II — 10, на III — 15, на IV — 20.","We count the minutes on a Roman dial the same way: the minute hand at I is 5 minutes, at II 10, at III 15, at IV 20.","Dakika kwenye saa ya Kirumi tunahesabu vivyo hivyo: akrabu ya dakika kwenye I ni dakika 5, II ni 10, III ni 15, IV ni 20."),{clock:C("roman",{...AT(6,20),hl:["minute","n4"]})})],
  [[3,15],[7,20],[11,45],[4,10],[9,25],[1,50],[6,35],[10,40],[2,5],[8,55]].map(([h,m],i)=>read("roman",h,m,i%3))),
L("10.4",T3("Только 12, 3, 6, 9","Only 12, 3, 6, 9","Namba 12, 3, 6, 9 tu"),"quarter",[
  ST(T3("На некоторых часах написаны только четыре цифры: 12, 3, 6 и 9. Остальные нужно угадать самому: между 12 и 3 стоят 1 и 2, между 3 и 6 стоят 4 и 5.","Some clocks show only four numbers: 12, 3, 6 and 9. You work out the rest yourself: between 12 and 3 are 1 and 2, between 3 and 6 are 4 and 5.","Saa nyingine zina namba nne tu: 12, 3, 6 na 9. Zilizobaki unazikisia mwenyewe: kati ya 12 na 3 kuna 1 na 2, kati ya 3 na 6 kuna 4 na 5."),{clock:C("quarter",AT(2,0))})],
  [[3,0],[5,0],[8,0],[11,0],[2,15],[7,30],[10,45],[4,30],[1,15],[6,45]].map(([h,m],i)=>read("quarter",h,m,i%3))),
L("10.5",T3("Часы без цифр","Clocks without numbers","Saa bila namba"),"dots",[
  ST(T3("Есть часы вообще без цифр: вместо них точки. Точек двенадцать, как цифр. Большие точки стоят там, где 12, 3, 6 и 9.","Some clocks have no numbers at all: dots instead. There are twelve dots, like numbers. The big dots are where 12, 3, 6 and 9 would be.","Kuna saa zisizo na namba kabisa: badala yake kuna nukta. Nukta ni kumi na mbili, kama namba. Nukta kubwa ziko mahali pa 12, 3, 6 na 9."),{clock:C("dots",AT(5,0))}),
  ST(T3("Начни от верхней большой точки: это 12. Считай точки по часовой стрелке.","Start from the top big dot: that is 12. Count the dots clockwise.","Anza na nukta kubwa ya juu: hiyo ni 12. Hesabu nukta kuelekea upande wa saa."),{clock:C("dots",AT(2,0))})],
  [[3,0],[6,0],[9,0],[12,0],[4,0],[8,0],[2,30],[5,30],[11,30],[7,0]].map(([h,m],i)=>read("dots",h,m,i%3))),
L("10.6",T3("Без минутных штрихов","No minute marks","Bila alama za dakika"),"notick",[
  ST(T3("На некоторых часах нет мелких минутных штрихов, только цифры. Тогда минуты считаем по цифрам: цифра 1 — это 5 минут, 2 — 10, 3 — 15 и так далее.","Some clocks have no small minute marks, only numbers. Then we count minutes by the numbers: number 1 is 5 minutes, 2 is 10, 3 is 15 and so on.","Saa nyingine hazina alama ndogo za dakika, namba tu. Basi tunahesabu dakika kwa namba: namba 1 ni dakika 5, 2 ni 10, 3 ni 15 na kadhalika."),{clock:C("notick",AT(4,25))})],
  [[3,0],[7,30],[11,15],[4,45],[9,20],[1,50],[6,35],[10,10],[2,55],[8,40]].map(([h,m],i)=>read("notick",h,m,i%3))),
L("10.7",T3("Все циферблаты вперемешку","All dials mixed","Nyuso zote pamoja"),"plain",[
  ST(T3("Теперь часы бывают любые: с римскими цифрами, с четырьмя цифрами, с точками, без штрихов. Смотри внимательно на стрелки, а не на вид часов.","Now clocks can be any kind: with Roman numerals, with four numbers, with dots, with no marks. Look carefully at the hands, not at the style of the clock.","Sasa saa zinaweza kuwa za aina yoyote: za Kirumi, za namba nne, za nukta, bila alama. Angalia akrabu kwa makini, si mtindo wa saa."),{clock:C("roman",AT(4,40))})],
  [["roman",9,15],["dots",4,30],["quarter",11,40],["notick",2,50],["plain",7,5],["roman",12,20],["dots",6,45],["quarter",1,10],["notick",10,35],["roman",5,55]].map(([f,h,m],i)=>read(f,h,m,i%3))),
L("10.8",T3("Поставь стрелки на разных часах","Set the hands on different dials","Weka akrabu kwenye saa tofauti"),"roman",[
  ST(T3("Теперь стрелки ставишь ты. Тебе покажут цифровые часы, а ты поставишь стрелки на часах необычного вида.","Now you set the hands. You see a digital clock and set the hands on an unusual dial.","Sasa unaweka akrabu mwenyewe. Utaonyeshwa saa ya dijitali, na utaweka akrabu kwenye saa ya aina isiyo ya kawaida."),{clock:C("roman",AT(3,0))})],
  [setD("roman",7,25,12,0),setD("dots",2,40,6,10),setD("quarter",10,15,3,30),setD("notick",5,5,9,45),setD("roman",8,50,1,0),setD("dots",1,30,7,20),setD("quarter",4,20,11,5),setD("notick",11,35,4,55),setD("roman",6,10,2,25),setD("dots",9,45,5,50)]),
L("10.9",T3("Проверка темы","Topic check","Mtihani wa mada"),"plain",[
  ST(T3("Покажи, что ты читаешь любые часы. Нужно 8 верных ответов из 10.","Show that you can read any clock. You need 8 correct answers out of 10.","Onyesha unaweza kusoma saa yoyote. Unahitaji majibu 8 sahihi kati ya 10."),{clock:C("roman",AT(10,10))})],
  [numOf(8,1),romOf(4,0),read("roman",5,15,2),read("quarter",9,30,0),read("dots",3,45,1),read("notick",12,20,2),read("roman",7,50,0),read("dots",10,5,1),setD("quarter",2,35,8,0),setD("roman",11,10,3,30)])
]};
})();
