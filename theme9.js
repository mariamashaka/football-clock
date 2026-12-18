"use strict";
/* Тема 9. Три системы вместе: 12 часов ↔ 24 часа ↔ суахилийское время (10 уроков по 10 заданий).
   Уроки показываются только тем, кто выбрал нужные системы (need). Тексты на трёх языках: ru, en, sw.
   Суахили написан мной и ещё НЕ проверен носителем. */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const SWR=[7,8,9,10,11,12,1,2,3,4,5,6];
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});
const C=(o={})=>({nums:ALL,hands:{h:true,m:true},mins:true,...o});
const C24=(o={})=>C({inner:true,...o});
const CR=(o={})=>C({inner:SWR,...o});
const ST=(text,pic)=>({text,pic});
const lang=()=>Clock.setup().main||"ru";
const pick=o=>o[lang()]||o.ru;
const mm=n=>String(n).padStart(2,"0");
const wrap=n=>((n-1)%12+12)%12+1;
const W=["","moja","mbili","tatu","nne","tano","sita","saba","nane","tisa","kumi","kumi na moja","kumi na mbili"];
const swH=H=>(((H-6)%12)+12)%12||12;
const h12=H=>H%12||12;
const EU={night:T3("ночи","at night","usiku"),morning:T3("утра","in the morning","asubuhi"),day:T3("дня","in the afternoon","mchana"),evening:T3("вечера","in the evening","jioni")};
const euPart=H=>H<6?"night":H<12?"morning":H<18?"day":"evening";
const OPP={night:"day",day:"night",morning:"evening",evening:"morning"};
const swPartW=H=>H<6?"usiku":H<12?"asubuhi":H<16?"mchana":H<19?"jioni":"usiku";
const f24=(H,m)=>{const t=`${mm(((H%24)+24)%24)}:${mm(m)}`;return T3(t,t,t)};
const euM=(h,m,p)=>T3(`${h}:${mm(m)} ${EU[p].ru}`,`${h}:${mm(m)} ${EU[p].en}`,`${h}:${mm(m)} (Kizungu) ${EU[p].sw}`);
const eu=(H,m)=>euM(h12(H),m,euPart(H));
const swp=(s,m)=>{const n=wrap(s+1);
  return m===0?`saa ${W[s]}`:m===15?`saa ${W[s]} na robo`:m===30?`saa ${W[s]} na nusu`:m===45?`saa ${W[n]} kasoro robo`:
         m<30?`saa ${W[s]} na dakika ${m}`:`saa ${W[n]} kasoro dakika ${60-m}`};
const sp=(s,m)=>{const p=swp(s,m);return T3(`${s}:${mm(m)} (${p})`,`${s}:${mm(m)} (${p})`,p)};
const swFull=(H,m)=>{const s=swH(H),p=swp(s,m)+" "+swPartW(H);return T3(`${p} (${s}:${mm(m)})`,`${p} (${s}:${mm(m)})`,p)};
const chT=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t})),a});
const place=(right,wrong,k)=>{const o=wrong.slice(0,2);o.splice(k,0,right);return o};
const uniq=(right,list)=>{const key=x=>JSON.stringify(x),seen=new Set([key(right)]),o=[];list.forEach(x=>{const k=key(x);if(!seen.has(k)){seen.add(k);o.push(x)}});return o};
const Q3=(f)=>T3(f("ru"),f("en"),f("sw"));
const NM={s24:T3("24-часовая запись","24-hour notation","saa 24"),s12:T3("12-часовая запись","12-hour notation","saa 12 (Kizungu)"),ssw:T3("суахилийское время","Swahili time","saa ya Kiswahili")};

/* события «из жизни» с 24-часовой записью (расписания) */
const EV=[
 T3("Поезд отправляется","The train leaves","Treni inaondoka"),
 T3("Автобус отправляется","The bus leaves","Basi linaondoka"),
 T3("Приём в клинике начинается","Clinic appointments start","Miadi zahanati inaanza"),
 T3("Фильм начинается","The film starts","Filamu inaanza"),
 T3("Матч начинается","The match starts","Mchezo unaanza"),
 T3("Урок начинается","The lesson starts","Kipindi kinaanza"),
 T3("Рейс вылетает","The flight departs","Ndege inaondoka"),
 T3("Магазин закрывается","The shop closes","Duka linafungwa")];
const wev=(i,t)=>T3(`${EV[i%8].ru}: ${t.ru}`,`${EV[i%8].en}: ${t.en}`,`${EV[i%8].sw}: ${t.sw}`);

/* ---- шесть видов перевода ---- */
/* 24 -> 12 */
const q24to12=(H,m,k,life)=>{const p=euPart(H),right=eu(H,m),w=uniq(right,[euM(h12(H),m,OPP[p]),euM(wrap(h12(H)+1),m,p),euM(h12(H),m,p==="day"?"morning":p==="morning"?"day":p==="evening"?"night":"evening")]);
  const f=f24(H,m),t=life!==undefined?wev(life,f):f;
  return chT(Q3(l=>life!==undefined?`${t[l]}. ${{ru:"Как это сказать по 12-часовым часам?",en:"How do we say this on a 12-hour clock?",sw:"Tunasemaje kwa saa 12?"}[l]}`:`${{ru:"24 часа",en:"24-hour",sw:"Saa 24"}[l]}: ${f[l]}. ${{ru:"Как это сказать по 12-часовым часам?",en:"How do we say this on a 12-hour clock?",sw:"Tunasemaje kwa saa 12?"}[l]}`),null,place(right,w,k),k)};
/* 12 -> 24 */
const q12to24=(H,m,k)=>{const right=f24(H,m),w=uniq(right,[f24(H+12,m),f24(H-12,m),f24(H+1,m),f24(H-1,m),f24(h12(H),m)]);
  const e=eu(H,m);
  return chT(Q3(l=>`${e[l]}. ${{ru:"Как это записать в 24-часовой системе?",en:"How do we write this in the 24-hour system?",sw:"Tunaandikaje kwa mfumo wa saa 24?"}[l]}`),null,place(right,w,k),k)};
/* суахили -> 24 */
const qSwTo24=(H,m,k,life)=>{const s=swH(H),right=f24(H,m),w=uniq(right,[f24(H+12,m),f24(s,m),f24(s+12,m),f24(H+1,m)]);
  const f=swFull(H,m),t=life!==undefined?wev(life,f):f;
  return chT(Q3(l=>`${life!==undefined?t[l]:({ru:"По-суахилийски",en:"In Swahili time",sw:"Kwa Kiswahili"}[l]+": "+f[l])}. ${{ru:"Как это записать в 24-часовой системе?",en:"How do we write this in the 24-hour system?",sw:"Tunaandikaje kwa mfumo wa saa 24?"}[l]}`),null,place(right,w,k),k)};
/* 24 -> суахили */
const q24toSw=(H,m,k,life)=>{const s=swH(H),right=sp(s,m),w=uniq(right,[sp(h12(H),m),sp(wrap(s+1),m),sp(wrap(s-1),m)]);
  const f=f24(H,m),t=life!==undefined?wev(life,f):f;
  return chT(Q3(l=>`${life!==undefined?t[l]:({ru:"24 часа",en:"24-hour",sw:"Saa 24"}[l]+": "+f[l])}. ${{ru:"Что покажут суахилийские часы?",en:"What will Swahili time show?",sw:"Saa ya Kiswahili itaonyesha nini?"}[l]}`),null,place(right,w,k),k)};
/* два совпадающих -> третье */
const qThird=(H,m,from,to,k)=>{
  const R={s24:f24(H,m),s12:eu(H,m),ssw:sp(swH(H),m)};
  const rightOpts={s24:()=>[R.s24,uniq(R.s24,[f24(H+12,m),f24(H+1,m),f24(swH(H),m)])],s12:()=>[R.s12,uniq(R.s12,[euM(h12(H),m,OPP[euPart(H)]),euM(wrap(h12(H)+1),m,euPart(H))])],ssw:()=>[R.ssw,uniq(R.ssw,[sp(h12(H),m),sp(wrap(swH(H)+1),m),sp(wrap(swH(H)-1),m)])]};
  const [right,w]=rightOpts[to]();
  return chT(Q3(l=>({ru:`${R[from[0]][l]} и ${R[from[1]][l]} — это одно и то же время. Запиши его так: ${NM[to].ru}.`,en:`${R[from[0]][l]} and ${R[from[1]][l]} are the same time. How does it look in ${NM[to].en}?`,sw:`${R[from[0]][l]} na ${R[from[1]][l]} ni muda mmoja. Unaonekanaje: ${NM[to].sw}?`}[l])),null,place(right,w,k),k);
};
/* лишняя запись */
const qOdd=(H,m,bad,k)=>{
  const arr=[f24(H,m),eu(H,m),sp(swH(H),m)],err=[f24(H+12,m),euM(h12(H),m,OPP[euPart(H)]),sp(h12(H),m)];
  arr[bad]=err[bad];
  const order=[0,1,2].map(i=>(i+k)%3),opts=order.map(i=>arr[i]);
  return chT(T3("Три записи одного времени, но одна из них показывает другое время. Какая?","Three notations of one time, but one of them shows a different time. Which one?","Maandishi matatu ya muda mmoja, lakini moja linaonyesha muda tofauti. Lipi?"),null,opts,order.indexOf(bad));
};
/* стрелки */
const setEx=(H,m,from,sh,sm)=>{
  const f=from==="24"?f24(H,m):swFull(H,m),pre=from==="24"?T3("24 часа","24-hour","Saa 24"):T3("По-суахилийски","In Swahili time","Kwa Kiswahili");
  return {kind:"set2",q:Q3(l=>`${pre[l]}: ${f[l]}. ${{ru:"Поставь стрелки на это время.",en:"Set the hands to this time.",sw:"Weka akrabu kwa muda huu."}[l]}`),clock:from==="24"?C24(AT(sh,sm)):CR(AT(sh,sm)),move:["hour","minute"],target:{h:h12(H),m}};
};

/* «покрути сам»: время во всех выбранных системах */
const lab=(h,m)=>{const sys=Clock.setup().sys||[];
  const parts=[`${mm(h===12?0:h)}:${mm(m)} · ${mm(h===12?12:h+12)}:${mm(m)}`];
  if(sys.includes("sw"))parts.push(pick(sp(swH(h),m)));
  return parts.join(" → ")};
function freeClock(host){
  const sw=(Clock.setup().sys||[]).includes("sw");
  const c=makeClock((sw?CR:C24)({...AT(10,0)})),l=el("div",{className:"partlabel",textContent:"\u00a0"});
  host.append(c.el,l);
  const read=cc=>{const m=Math.round(cc.ma/6)%60,h=Math.round((cc.ha-m*.5)/30)%12||12;return [h,m]};
  const up=cc=>{const [h,m]=read(cc);l.textContent=lab(h,m)};
  c.drag({hands:["minute"],snap:{minute:6},coupled:true,onChange:up,onEnd:cc=>{const [h,m]=read(cc);Lessons.speak(sw?swp(swH(h),m):`${h}:${mm(m)}`)}});
  up(c);return c;
}
const HINT=T3("Двигай минутную стрелку. Внизу время в разных системах.","Move the minute hand. Below you see the time in different systems.","Sogeza akrabu ya dakika. Chini kuna saa katika mifumo tofauti.");
const L=(id,need,title,intro,ex)=>({id,need,title,freeHint:HINT,free:freeClock,intro,ex});

const R24=ST(T3("Правило для 24 часов и 12: после полудня к 12-часовому времени прибавляем 12. 3 дня — это 15:00. До полудня число то же: 10 утра — 10:00. Особые случаи: 12 дня — 12:00, полночь — 00:00.","Rule for 24 and 12 hours: after noon we add 12 to the 12-hour time. 3 p.m. is 15:00. Before noon the number stays: 10 a.m. is 10:00. Special cases: noon is 12:00, midnight is 00:00.","Kanuni ya saa 24 na 12: baada ya adhuhuri tunaongeza 12. Saa 3 alasiri ni 15:00. Kabla ya adhuhuri namba ni ile ile: saa 10 asubuhi ni 10:00. Adhuhuri ni 12:00, usiku wa manane ni 00:00."),{clock:C24({...AT(3,0),hl:["n3","i15"]})});
const RSW=ST(T3("Суахилийский час = европейский − 6. 15:00: 15 − 6 = 9, saa tisa. Для 22:00 сначала подумай «10 вечера», потом 10 − 6 = 4, saa nne usiku.","The Swahili hour is the European hour minus 6. 15:00: 15 − 6 = 9, saa tisa. For 22:00 first think “10 in the evening”, then 10 − 6 = 4, saa nne usiku.","Saa ya Kiswahili = saa ya Kizungu − 6. 15:00: 15 − 6 = 9, saa tisa. Kwa 22:00 kwanza fikiria saa 10 usiku, kisha 10 − 6 = 4, saa nne usiku."),{clock:CR({...AT(10,0),hl:["n10","i22"]})});

const LES=[
L("9.1",["24"],T3("24 часа → 12 часов","24-hour → 12-hour","Saa 24 → saa 12"),[R24],
  [15,8,20,13,23,9,18,11,22,17].map((H,i)=>q24to12(H,0,i%3))),
L("9.2",["24"],T3("12 часов → 24 часа","12-hour → 24-hour","Saa 12 → saa 24"),[R24],
  [[10,30],[15,15],[20,45],[19,0],[23,20],[21,10],[17,50],[14,25],[13,5],[18,40]].map(([H,m],i)=>q12to24(H,m,i%3))),
L("9.3",["24"],T3("Туда и обратно: 12 ↔ 24","Back and forth: 12 ↔ 24","Huku na huko: 12 ↔ 24"),[R24],
  [[16,45],[8,5],[21,30],[12,0],[14,20],[0,15],[19,50],[6,35],[22,10],[13,40]].map(([H,m],i)=>(i%2?q12to24:q24to12)(H,m,i%3))),
L("9.4",["24","sw"],T3("Суахили → 24 часа","Swahili → 24-hour","Kiswahili → saa 24"),[RSW],
  [[10,0],[15,0],[8,30],[19,0],[13,15],[21,0],[7,45],[12,0],[17,30],[22,0]].map(([H,m],i)=>qSwTo24(H,m,i%3))),
L("9.5",["24","sw"],T3("24 часа → суахили","24-hour → Swahili","Saa 24 → Kiswahili"),[RSW],
  [[9,0],[14,0],[6,30],[20,0],[11,15],[16,0],[8,45],[23,0],[12,30],[18,0]].map(([H,m],i)=>q24toSw(H,m,i%3))),
L("9.6",["24","sw"],T3("Три системы: найди третью","Three systems: find the third","Mifumo mitatu: tafuta ya tatu"),[ST(T3("Одно и то же время можно записать тремя способами: 12 часов, 24 часа и по-суахилийски. Например: 3 дня = 15:00 = saa tisa mchana. Если знаешь два способа, найди третий.","One time can be written three ways: 12-hour, 24-hour and Swahili. For example: 3 p.m. = 15:00 = saa tisa mchana. If you know two, find the third.","Muda mmoja unaweza kuandikwa kwa njia tatu: saa 12, saa 24 na Kiswahili. Mfano: saa 3 alasiri = 15:00 = saa tisa mchana. Ukijua mbili, tafuta ya tatu."),{clock:C24({...AT(3,0),hl:["n3","i15"]})})],
  [[15,0,["s24","s12"],"ssw"],[10,30,["s12","ssw"],"s24"],[20,0,["s24","ssw"],"s12"],[8,15,["s24","s12"],"ssw"],[19,0,["s12","ssw"],"s24"],[13,30,["s24","ssw"],"s12"],[17,45,["s24","s12"],"ssw"],[9,0,["s12","ssw"],"s24"],[22,15,["s24","ssw"],"s12"],[11,0,["s24","s12"],"ssw"]].map(([H,m,f,t],i)=>qThird(H,m,f,t,i%3))),
L("9.7",["24","sw"],T3("Найди ошибку","Find the mistake","Tafuta kosa"),[ST(T3("Показываю три записи времени. Две из них одинаковые, а одна ошибочная. Найди ошибочную.","I show three notations of a time. Two of them agree, one is wrong. Find the wrong one.","Nitaonyesha maandishi matatu ya muda. Mawili yanakubaliana, moja ni kosa. Tafuta lenye kosa."),{clock:C24(AT(3,0))})],
  [[15,0,0],[10,30,1],[20,0,2],[8,15,1],[19,0,0],[13,30,2],[17,45,1],[9,0,0],[22,15,2],[11,0,1]].map(([H,m,b],i)=>qOdd(H,m,b,i%3))),
L("9.8",["24","sw"],T3("Из жизни: расписание в 24 часах","Real life: a 24-hour timetable","Maisha halisi: ratiba ya saa 24"),[ST(T3("В расписаниях поездов, самолётов и клиник часто пишут 24-часовое время. А люди вокруг говорят по-суахилийски. Переводи.","Train, plane and clinic timetables often use 24-hour time, while people around you speak Swahili time. Convert.","Ratiba za treni, ndege na zahanati mara nyingi hutumia saa 24, na watu karibu nawe husema saa za Kiswahili. Badilisha."),{clock:C24(AT(4,45))})],
  [[16,45,0],[8,30,1],[14,0,2],[19,15,3],[6,40,4],[11,0,5],[18,30,6],[21,0,7],[7,15,0],[15,50,1]].map(([H,m,e],i)=>(i%2?qSwTo24:q24toSw)(H,m,i%3,e))),
L("9.9",["24","sw"],T3("Поставь стрелки","Set the hands","Weka akrabu"),[ST(T3("Тебе скажут время в 24 часах или по-суахилийски, а стрелки ставишь ты. Помни: на циферблате 12 часов, поэтому 17:00 — это стрелка на 5.","You get a time in 24-hour form or in Swahili time, and you set the hands. Remember: the dial has 12 hours, so 17:00 is the hand at 5.","Utapewa muda kwa saa 24 au Kiswahili, na wewe utaweka akrabu. Kumbuka: saa ina namba 12, kwa hiyo 17:00 ni akrabu kwenye 5."),{clock:C24(AT(5,0))})],
  [[17,0,"24",12,0],[10,0,"sw",6,10],[21,30,"24",3,0],[8,15,"sw",1,0],[14,45,"24",9,30],[19,0,"sw",2,20],[6,20,"24",11,5],[13,30,"sw",4,40],[23,10,"24",7,0],[16,0,"sw",10,30]].map(([H,m,f,a,b])=>setEx(H,m,f,a,b))),
L("9.10",["24","sw"],T3("Проверка темы","Topic check","Mtihani wa mada"),[ST(T3("Три системы вместе: 12 часов, 24 часа и суахилийское время. Нужно 8 верных ответов из 10.","Three systems together: 12-hour, 24-hour and Swahili time. You need 8 correct answers out of 10.","Mifumo mitatu pamoja: saa 12, saa 24 na Kiswahili. Unahitaji majibu 8 sahihi kati ya 10."),{clock:C24(AT(3,0))})],
  [q24to12(16,0,1),q12to24(20,30,2),qSwTo24(9,0,0),q24toSw(21,0,1),qThird(14,0,["s24","s12"],"ssw",2),qThird(7,15,["s12","ssw"],"s24",0),qOdd(18,0,1,2),q24toSw(8,45,0,1),qSwTo24(15,30,2,5),setEx(17,45,"24",12,0)])
];
window.THEME_DATA[9]={get lessons(){const sys=(Clock.setup().sys)||[];return LES.filter(l=>l.need.every(n=>sys.includes(n)))}};
})();
