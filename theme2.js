"use strict";
/* Тема 2. Ровно час. Тексты на трёх языках: ru, en, sw.
   Суахили написан мной и ещё не проверен носителем языка.
   В суахили часы называем цифрами («saa 3»), чтобы не путать с суахилийским счётом времени. */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});
const C=(o={})=>({nums:ALL,hands:{h:true,m:true},...o});
const P=o=>({clock:C(o)});
const ST=(text,pic)=>({text,pic});
const lang=()=>Clock.setup().main||"ru";
const pick=o=>o[lang()]||o.ru;
const numOf=a=>Math.round(a/30)%12||12;
const wrap=n=>((n-1+12)%12)+1;

/* слова для часов */
const RU=["","один час","два часа","три часа","четыре часа","пять часов","шесть часов","семь часов","восемь часов","девять часов","десять часов","одиннадцать часов","двенадцать часов"];
const EN=["","one o’clock","two o’clock","three o’clock","four o’clock","five o’clock","six o’clock","seven o’clock","eight o’clock","nine o’clock","ten o’clock","eleven o’clock","twelve o’clock"];
const words=n=>T3(RU[n],EN[n],`saa ${n}`);
const form=(n,j)=>`${n} ${["час","часа","часов"][j]}`;              /* j: 0 час, 1 часа, 2 часов */
const right=n=>n===1?0:n<=4?1:2;
const dig=n=>`${n}:00`;
const cap=n=>T3(`${n}:00 · ${RU[n]}`,`${n}:00 · ${EN[n]}`,`${n}:00 · saa ${n}`);
const say=n=>pick(words(n));

/* ---- формы заданий ---- */
const tap=(q,clock,target)=>({kind:"tap",q,clock:C(clock),target});
const set=(q,clock,move,target)=>({kind:"set",q,clock:C(clock),move,target});
const ch=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t:String(t)})),a});
const chT=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t})),a});

const Q={
 time:T3("Сколько времени показывают часы?","What time do the clocks show?","Saa inaonyesha muda gani?"),
 say:T3("Как сказать это время словами?","How do we say this time in words?","Tunasemaje muda huu kwa maneno?"),
 write:T3("Как записать это время цифрами?","How do we write this time with numbers?","Tunaandikaje muda huu kwa namba?"),
 setH:n=>T3(`Поставь ${n}:00. Двигай часовую стрелку.`,`Set ${n}:00. Move the hour hand.`,`Weka ${n}:00. Sogeza akrabu ya saa.`),
 tapH:n=>T3(`Нажми на часовую стрелку, когда на часах ${n}:00.`,`Tap the hour hand when the clock shows ${n}:00.`,`Gusa akrabu ya saa wakati saa inaonyesha ${n}:00.`),
 grammar:T3("Выбери правильную запись.","Choose the right way to say it.","Chagua njia sahihi ya kusema.")
};
/* ответы: digits — три записи цифрами, правильная на месте k */
const digEx=(n,k,q=Q.time)=>ch(q,P(AT(n,0)),[0,1,2].map(j=>dig(wrap(n+j-k))),k);
const wordEx=(n,k)=>chT(Q.say,P(AT(n,0)),[0,1,2].map(j=>words(wrap(n+j-k))),k);
const setEx=(n,from)=>set(Q.setH(n),AT(from,0),"hour",n);
const tapEx=(n,other)=>tap(Q.tapH(n),AT(n,0),"hour");
/* «час / часа / часов»: на русском выбираем форму, на других языках — запись про те же часы */
const gramEx=n=>{const k=right(n);
  const opts=[0,1,2].map(j=>T3(form(n,j),`${wrap(n+j-k)} o’clock`,`saa ${wrap(n+j-k)}`));
  return chT(Q.grammar,P(AT(n,0)),opts,k)};

const free=host=>{
  const c=makeClock({nums:ALL,hands:{h:true,m:true},ticks:false,ha:90,ma:0}),lab=el("div",{className:"partlabel",textContent:"\u00a0"});
  host.append(c.el,lab);
  const up=cc=>{const n=numOf(cc.ha);lab.textContent=`${n}:00 · ${say(n)}`};
  c.drag({hands:["hour"],snap:{hour:30},onChange:up,onEnd:cc=>{Lessons.speak(say(numOf(cc.ha)))}});
  up(c);return c;
};
const freeHint=T3("Двигай часовую стрелку. Внизу пишется время и как его сказать.","Move the hour hand. The time and how to say it appear below.","Sogeza akrabu ya saa. Chini inaandikwa muda na jinsi ya kuusema.");

const intro=(a,b)=>{const out=[];for(let n=a;n<=b;n++)out.push(ST(T3(`${n} часов. Часовая стрелка на ${n}, минутная на 12.`.replace(/^1 часов/,"1 час").replace(/^([234]) часов/,"$1 часа"),`${EN[n][0].toUpperCase()+EN[n].slice(1)}. The hour hand is on ${n}, the minute hand is on 12.`,`Saa ${n}. Akrabu ya saa iko kwenye ${n}, akrabu ya dakika iko kwenye 12.`),{clock:C({...AT(n,0),hl:["hour","n"+n]}),cap:cap(n)}));return out};

window.THEME_DATA[2]={lessons:[
{id:"2.1",title:T3("Один, два, три… шесть часов","One, two, three… six o’clock","Saa 1, 2, 3… 6"),
 freeHint,free,
 intro:[
  ST(T3("Когда большая стрелка смотрит вверх, на 12, время ровное.","When the big hand points up, at 12, the time is exactly on the hour.","Akrabu ndefu ikielekea juu, kwenye 12, muda ni saa kamili."),{clock:C({...AT(3,0),hl:["minute","n12"]})}),
  ST(T3("Тогда смотрим только на часовую (маленькую) стрелку. На какую цифру она показывает, столько и часов.","Then we look only at the hour hand. The number it points at is the hour.","Kisha tunaangalia akrabu ya saa tu. Namba inayoielekea ndiyo saa."),{clock:C({...AT(3,0),hl:["hour"]})}),
  ...intro(1,6),
  ST(T3("Такое время можно сказать двумя способами: «4 часа» или «4 часа ровно».","This time can be said in two ways: “four o’clock” or “four o’clock sharp”.","Muda huu unaweza kusema kwa njia mbili: “saa 4” au “saa 4 kamili”."),{clock:C({...AT(4,0),hl:["hour","minute"]}),cap:T3("4:00 · 4 часа ровно","4:00 · four o’clock sharp","4:00 · saa 4 kamili")})],
 ex:[digEx(3,0),wordEx(5,1),setEx(2,6),digEx(6,2),digEx(1,1),setEx(4,9),wordEx(2,0),digEx(5,2),setEx(6,12),wordEx(4,2)]},
{id:"2.2",title:T3("Семь, восемь… двенадцать часов","Seven, eight… twelve o’clock","Saa 7, 8… 12"),
 freeHint,free,
 intro:[
  ST(T3("Теперь часы с 7 до 12. Всё так же: большая стрелка на 12, а часовая показывает час.","Now the hours from 7 to 12. It is the same: the minute hand is on 12 and the hour hand shows the hour.","Sasa saa 7 hadi 12. Ni vilevile: akrabu ndefu iko kwenye 12 na akrabu ya saa inaonyesha saa."),{clock:C({...AT(9,0),hl:["hour"]})}),
  ...intro(7,12),
  ST(T3("Двенадцать часов: обе стрелки смотрят вверх, как две руки вверх.","Twelve o’clock: both hands point up, like two arms raised.","Saa 12: akrabu zote mbili zinaelekea juu, kama mikono miwili juu."),{clock:C({...AT(12,0),hl:["hour","minute"]}),cap:cap(12)}),
  ST(T3("Шесть часов: большая стрелка вверх, маленькая вниз. Получается прямая палка.","Six o’clock: the big hand points up and the small one points down. They make a straight stick.","Saa 6: akrabu ndefu juu na fupi chini. Zinakuwa kama fimbo ya moja kwa moja."),{clock:C({...AT(6,0),hl:["hour","minute"]}),cap:cap(6)})],
 ex:[digEx(9,1),digEx(7,0),wordEx(10,2),setEx(8,3),tapEx(11),digEx(12,2),setEx(7,1),wordEx(9,1),tapEx(8),setEx(10,4)]},
{id:"2.3",title:T3("Час, часа, часов","Saying the hour","Kusema saa"),
 freeHint,free,
 intro:[
  ST(T3("Один час.","One o’clock.","Saa 1."),{clock:C({...AT(1,0),hl:["hour"]}),cap:T3("1 час","1 o’clock","saa 1")}),
  ST(T3("Два часа. Три часа. Четыре часа.","Two o’clock. Three o’clock. Four o’clock.","Saa 2. Saa 3. Saa 4."),{clock:C({...AT(3,0),hl:["hour"]}),cap:T3("2, 3, 4 часа","2, 3, 4 o’clock","saa 2, 3, 4")}),
  ST(T3("Пять часов, шесть часов, и так до двенадцати: часов.","Five o’clock, six o’clock, and so on up to twelve.","Saa 5, saa 6, na kadhalika hadi saa 12."),{clock:C({...AT(7,0),hl:["hour"]}),cap:T3("5 … 12 часов","5 … 12 o’clock","saa 5 … 12")}),
  ST(T3("Запомни три слова: час, часа, часов.","Remember: say the number, then “o’clock”. Three o’clock, ten o’clock.","Kumbuka: ukisema saa, sema namba kisha neno saa."),{clock:C({...AT(4,0),hl:["hour"]}),cap:T3("час · часа · часов","N o’clock","saa N")})],
 ex:[gramEx(1),gramEx(2),gramEx(4),gramEx(5),gramEx(11),digEx(5,2,Q.write),digEx(2,0,Q.write),digEx(11,1,Q.write),wordEx(1,1),wordEx(12,0)]},
{id:"2.4",title:T3("Поставь сам","Set it yourself","Weka mwenyewe"),
 freeHint,free,
 intro:[ST(T3("Теперь ты ставишь часы. Покажи часовой стрелкой нужное время. Большая стрелка смотрит вверх.","Now you set the clock. Show the time with the hour hand. The big hand points up.","Sasa unaweka saa. Onyesha muda kwa akrabu ya saa. Akrabu ndefu inaelekea juu."),{clock:C({...AT(8,0),hl:["hour"]})})],
 ex:[setEx(8,2),setEx(12,5),setEx(3,9),setEx(10,1),setEx(5,11),setEx(1,7),setEx(9,4),setEx(6,12),setEx(11,3),setEx(2,8)]},
{id:"2.5",title:T3("Проверка темы","Topic check","Mtihani wa mada"),
 freeHint,free,
 intro:[ST(T3("Покажи, что ты умеешь читать ровные часы. Нужно 8 верных ответов из 10.","Show that you can read the hours. You need 8 correct answers out of 10.","Onyesha unaweza kusoma saa kamili. Unahitaji majibu 8 sahihi kati ya 10."),{clock:C({...AT(4,0),hl:["hour"]})})],
 ex:[digEx(7,2),setEx(4,10),wordEx(11,0),digEx(2,1),setEx(9,6),tapEx(3),wordEx(8,1),setEx(12,3),digEx(10,0),tapEx(6)]}
]};
})();
