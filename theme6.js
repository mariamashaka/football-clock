"use strict";
/* Тема 6. 24 часа. Тексты на трёх языках: ru, en, sw.
   Суахили написан мной и ещё не проверен носителем языка. */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});
const C=(o={})=>({nums:ALL,hands:{h:true,m:true},mins:true,inner:true,...o});
const P=o=>({clock:C(o)});
const ST=(text,pic)=>({text,pic});
const lang=()=>Clock.setup().main||"ru";
const pick=o=>o[lang()]||o.ru;
const mm=n=>String(n).padStart(2,"0");
const f24=(h,m)=>`${mm(h)}:${mm(m)}`;

/* части суток: ночь 0–6, утро 6–12, день 12–18, вечер 18–24 */
const PART={
 night:{ru:"ночи",en:"at night",sw:"usiku",n:T3("ночь","night","usiku")},
 morning:{ru:"утра",en:"in the morning",sw:"asubuhi",n:T3("утро","morning","asubuhi")},
 day:{ru:"дня",en:"in the afternoon",sw:"mchana",n:T3("день","afternoon","mchana")},
 evening:{ru:"вечера",en:"in the evening",sw:"jioni",n:T3("вечер","evening","jioni")}};
const h24of=(h12,part)=>part==="day"||part==="evening"?(h12===12?12:h12+12):(h12===12?0:h12);
const pw=(h12,part)=>T3(`${h12} ${PART[part].ru}`,`${h12} ${PART[part].en}`,`saa ${h12} ${PART[part].sw}`);

/* ---- формы заданий ---- */
const ch=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t:String(t)})),a});
const chT=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t})),a});
const Q={
 hours:T3("Сколько часов в сутках?","How many hours are in a day?","Kuna saa ngapi katika siku moja?"),
 laps:T3("Сколько кругов делает часовая стрелка за сутки?","How many times does the hour hand go around in a day?","Akrabu ya saa huzunguka mara ngapi kwa siku moja?"),
 inner:d=>T3(`Какое число написано на внутреннем кольце рядом с цифрой ${d}?`,`Which number is written on the inner ring next to the number ${d}?`,`Ni namba gani iko kwenye mduara wa ndani karibu na namba ${d}?`),
 part:t=>T3(`Какая это часть суток: ${t}?`,`Which part of the day is ${t}?`,`Ni sehemu gani ya siku: ${t}?`),
 to24:w=>T3(`Как записать «${w.ru}» по 24-часовой системе?`,`How do we write “${w.en}” in the 24-hour system?`,`Tunaandikaje “${w.sw}” kwa mfumo wa saa 24?`),
 to12:t=>T3(`${t} — как это сказать обычными часами?`,`${t} — how do we say this on an ordinary clock?`,`${t} — tunasemaje kwa saa za kawaida?`),
 read:p=>T3(`Часы показывают время. Сейчас ${PART[p].n.ru==="ночь"?"ночь":PART[p].n.ru}. Какое время в 24-часовой системе?`,`The clock shows the time. It is ${PART[p].en}. What time is it in the 24-hour system?`,`Saa inaonyesha muda. Ni ${PART[p].sw}. Ni saa ngapi kwa mfumo wa saa 24?`),
 set:(t,p)=>T3(`Поставь ${t} (${PART[p].n.ru}). Сначала часовая, потом минутная.`,`Set ${t} (${PART[p].n.en}). First the hour hand, then the minute hand.`,`Weka ${t} (${PART[p].n.sw}). Kwanza akrabu ya saa, kisha ya dakika.`)
};
const rot=(arr,k)=>{const o=arr.slice(1);o.splice(k,0,arr[0]);return o};
/* прочитать время по 24-часовой системе: часы 12-часовые, часть суток известна */
const readEx=(h12,m,part,k)=>{
  const r=h24of(h12,part),right=f24(r,m);
  const alt=h24of(h12,(part==="day"||part==="evening")?"morning":"evening");
  const o=[right,f24(alt,m),f24((r+1)%24,m)].filter((x,i,a)=>a.indexOf(x)===i);
  const opts=o.slice(1,3);opts.splice(k,0,right);
  return ch(Q.read(part),P(AT(h12,m)),opts,k);
};
const to24Ex=(h12,part,k)=>{
  const r=h24of(h12,part),right=f24(r,0);
  const alt=f24(h24of(h12,(part==="day"||part==="evening")?"morning":"evening"),0),o=[f24((r+1)%24,0),alt].filter(x=>x!==right);
  const opts=o.slice(0,2);opts.splice(k,0,right);
  return ch(Q.to24(pw(h12,part)),null,opts,k);
};
const to12Ex=(h12,part,k)=>{
  const r=h24of(h12,part),other={night:"morning",morning:"night",day:"evening",evening:"day"}[part];
  const h2=h12===11?10:h12+1,right=pw(h12,part),o=[pw(h12,other),pw(h2,part)];
  const opts=o.slice();opts.splice(k,0,right);
  return chT(Q.to12(f24(r,0)),null,opts,k);
};
const setBoth=(h,m,part,sh,sm)=>{const r=h24of(h,part);return {kind:"set2",q:Q.set(f24(r,m),part),clock:C(AT(sh,sm)),move:["hour","minute"],target:{h,m}}};
const partEx=(h,k)=>{
  const p=h<6?"night":h<12?"morning":h<18?"day":"evening",all=["night","morning","day","evening"];
  const o=all.filter(x=>x!==p).slice(0,2);const opts=[...o.map(x=>PART[x].n)];opts.splice(k,0,PART[p].n);
  return chT(Q.part(f24(h,0)),null,opts,k);
};

/* ---- «покрути сам» ---- */
function freeClock(label,speakEnd){
  return host=>{
    const c=makeClock(C({...AT(3,0)})),lab=el("div",{className:"partlabel",textContent:"\u00a0"});
    host.append(c.el,lab);
    const read=cc=>{const m=Math.round(cc.ma/6)%60,h=Math.round((cc.ha-m*.5)/30)%12||12;return [h,m]};
    const up=cc=>{const [h,m]=read(cc);lab.textContent=label(h,m)};
    c.drag({hands:["minute"],snap:{minute:6},coupled:true,onChange:up,onEnd:cc=>{const [h,m]=read(cc);Lessons.speak(speakEnd(h,m))}});
    up(c);return c;
  };
}
const both=(h,m)=>`${f24(h===12?0:h,m)} · ${f24(h===12?12:h+12,m)}`;
const F=freeClock(both,both);
const HINT=T3("Двигай минутную стрелку. Внизу два времени: до полудня и после.","Move the minute hand. Below you see two times: before noon and after noon.","Sogeza akrabu ya dakika. Chini kuna nyakati mbili: kabla ya adhuhuri na baada.");

window.THEME_DATA[6]={lessons:[
/* 5.1 */
{id:"6.1",title:T3("Сутки и 24 часа","A day and 24 hours","Siku na saa 24"),freeHint:HINT,free:F,
 intro:[
  ST(T3("В сутках 24 часа: день и ночь вместе.","A day has 24 hours: day and night together.","Siku ina saa 24: mchana na usiku pamoja."),{clock:C({hands:{h:true},ha:0,spin:{hand:"hour",period:16000}}),cap:T3("1 сутки = 24 часа","1 day = 24 hours","Siku 1 = saa 24")}),
  ST(T3("Часовая стрелка за сутки делает два круга. Один круг — 12 часов.","The hour hand goes around two times in a day. One circle is 12 hours.","Akrabu ya saa huzunguka mara mbili kwa siku. Mzunguko mmoja ni saa 12."),{clock:C({hands:{h:true},ha:0,hl:["n12"]})}),
  ST(T3("Чтобы цифры не повторялись, после 12 мы считаем дальше: 13, 14, 15 и так до 24. Эти числа написаны мелко внутри циферблата.","So that the numbers do not repeat, after 12 we keep counting: 13, 14, 15 and so on up to 24. These small numbers are written inside the clock face.","Ili namba zisijirudie, baada ya 12 tunaendelea: 13, 14, 15 hadi 24. Namba hizi ndogo zimeandikwa ndani ya saa."),{clock:C({hands:{},hl:["i13","i14","i15","i16"]})}),
  ST(T3("Запомни: у 3 стоит 15, у 6 — 18, у 9 — 21, у 12 — 24.","Remember: by 3 there is 15, by 6 there is 18, by 9 there is 21, by 12 there is 24.","Kumbuka: karibu na 3 kuna 15, na 6 kuna 18, na 9 kuna 21, na 12 kuna 24."),{clock:C({hands:{},hl:["n3","n6","n9","n12","i15","i18","i21","i24"]})})],
 ex:[ch(Q.hours,null,[12,24,60],1),ch(Q.hours,null,[24,12,48],0),ch(Q.hours,null,[60,12,24],2),
     ch(Q.laps,null,[2,1,12],0),ch(Q.laps,null,[1,2,24],1),ch(Q.laps,null,[12,24,2],2),
     ch(Q.inner(3),P({hands:{}}),[15,13,18],0),ch(Q.inner(6),P({hands:{}}),[16,18,24],1),ch(Q.inner(9),P({hands:{}}),[19,20,21],2),ch(Q.inner(4),P({hands:{}}),[16,14,20],0)]},
/* 5.2 */
{id:"6.2",title:T3("Утро, день, вечер, ночь","Morning, afternoon, evening, night","Asubuhi, mchana, jioni, usiku"),freeHint:HINT,free:F,
 intro:[
  ST(T3("Сутки делятся на четыре части. Ночь — с 0 до 6 часов.","The day has four parts. Night is from 0 to 6 o’clock.","Siku ina sehemu nne. Usiku ni kuanzia saa 0 hadi 6."),{clock:C({...AT(3,0),hands:{h:true},hl:["i24","n3"]}),cap:T3("🌙 ночь: 0–6","🌙 night: 0–6","🌙 usiku: 0–6")}),
  ST(T3("Утро — с 6 до 12 часов.","Morning is from 6 to 12 o’clock.","Asubuhi ni kuanzia saa 6 hadi 12."),{clock:C({...AT(9,0),hands:{h:true},hl:["n9"]}),cap:T3("🌅 утро: 6–12","🌅 morning: 6–12","🌅 asubuhi: 6–12")}),
  ST(T3("День — с 12 до 18 часов.","Afternoon is from 12 to 18 o’clock.","Mchana ni kuanzia saa 12 hadi 18."),{clock:C({...AT(3,0),hands:{h:true},hl:["i15","n3"]}),cap:T3("☀️ день: 12–18","☀️ afternoon: 12–18","☀️ mchana: 12–18")}),
  ST(T3("Вечер — с 18 до 24 часов.","Evening is from 18 to 24 o’clock.","Jioni ni kuanzia saa 18 hadi 24."),{clock:C({...AT(9,0),hands:{h:true},hl:["i21","n9"]}),cap:T3("🌆 вечер: 18–24","🌆 evening: 18–24","🌆 jioni: 18–24")})],
 ex:[partEx(3,0),partEx(8,1),partEx(14,2),partEx(19,0),partEx(10,1),partEx(16,2),partEx(22,0),partEx(1,1),partEx(13,2),partEx(20,1)]},
/* 5.3 */
{id:"6.3",title:T3("До полудня и после","Before noon and after noon","Kabla ya adhuhuri na baada"),freeHint:HINT,free:F,
 intro:[
  ST(T3("До полудня число то же самое. 9 часов утра — это 9:00. 7 утра — 7:00.","Before noon the number is the same. 9 in the morning is 9:00. 7 in the morning is 7:00.","Kabla ya adhuhuri namba ni ile ile. Saa 9 asubuhi ni 9:00. Saa 7 asubuhi ni 7:00."),{clock:C({...AT(9,0),hl:["hour","n9"]}),cap:T3("9 утра = 9:00","9 in the morning = 9:00","Saa 9 asubuhi = 9:00")}),
  ST(T3("После полудня прибавляем 12. 3 часа дня — это 3 + 12 = 15, то есть 15:00.","After noon we add 12. 3 in the afternoon is 3 + 12 = 15, which is 15:00.","Baada ya adhuhuri tunaongeza 12. Saa 3 mchana ni 3 + 12 = 15, yaani 15:00."),{clock:C({...AT(3,0),hl:["hour","n3","i15"]}),cap:T3("3 дня = 15:00","3 in the afternoon = 15:00","Saa 3 mchana = 15:00")}),
  ST(T3("9 часов вечера — это 9 + 12 = 21, то есть 21:00.","9 in the evening is 9 + 12 = 21, which is 21:00.","Saa 9 jioni ni 9 + 12 = 21, yaani 21:00."),{clock:C({...AT(9,0),hl:["hour","n9","i21"]}),cap:T3("9 вечера = 21:00","9 in the evening = 21:00","Saa 9 jioni = 21:00")}),
  ST(T3("Особые случаи. 12 дня — это 12:00. А полночь, 12 ночи, — это 00:00.","Special cases. 12 at noon is 12:00. And midnight, 12 at night, is 00:00.","Visa maalum. Saa 12 mchana ni 12:00. Na usiku wa manane, saa 12 usiku, ni 00:00."),{clock:C({...AT(12,0),hl:["n12","i24"]}),cap:T3("полдень 12:00 · полночь 00:00","noon 12:00 · midnight 00:00","adhuhuri 12:00 · usiku wa manane 00:00")})],
 ex:[to24Ex(9,"morning",0),to24Ex(2,"day",1),to24Ex(5,"evening",2),to24Ex(11,"evening",0),to24Ex(7,"morning",1),to24Ex(1,"day",2),to24Ex(8,"evening",0),to24Ex(12,"day",1),to24Ex(4,"day",2),to24Ex(10,"evening",0)]},
/* 5.4 */
{id:"6.4",title:T3("Читаем 24 часа","Reading 24 hours","Kusoma saa 24"),freeHint:HINT,free:F,
 intro:[
  ST(T3("Читаем так: смотрим на часы и вспоминаем, какая сейчас часть суток.","We read it like this: look at the clock and remember which part of the day it is.","Tunasoma hivi: tunaangalia saa na kukumbuka ni sehemu gani ya siku."),{clock:C({...AT(3,30)})}),
  ST(T3("Часы показывают 3:30. Если сейчас день, прибавляем 12: получается 15:30.","The clock shows 3:30. If it is afternoon, we add 12: that gives 15:30.","Saa inaonyesha 3:30. Ikiwa ni mchana, tunaongeza 12: inakuwa 15:30."),{clock:C({...AT(3,30),hl:["hour","i15"]}),cap:T3("день: 15:30","afternoon: 15:30","mchana: 15:30")}),
  ST(T3("Если сейчас утро или ночь, число остаётся: 3:30 ночи — это 03:30.","If it is morning or night, the number stays: 3:30 at night is 03:30.","Ikiwa ni asubuhi au usiku, namba inabaki: saa 3:30 usiku ni 03:30."),{clock:C({...AT(3,30),hl:["hour","n3"]}),cap:T3("ночь: 03:30","night: 03:30","usiku: 03:30")})],
 ex:[readEx(3,30,"day",0),readEx(9,15,"evening",1),readEx(7,45,"morning",2),readEx(5,10,"evening",0),readEx(11,20,"evening",1),readEx(2,40,"day",2),readEx(8,5,"morning",0),readEx(6,50,"evening",1),readEx(1,25,"night",2),readEx(10,35,"morning",0)]},
/* 5.5 */
{id:"6.5",title:T3("Туда и обратно","There and back","Huko na kurudi"),freeHint:HINT,free:F,
 intro:[
  ST(T3("Теперь в обратную сторону. Если число больше 12, вычитаем 12. 17:00 — это 17 − 12 = 5 часов вечера.","Now the other way. If the number is more than 12, we subtract 12. 17:00 is 17 − 12 = 5 in the evening.","Sasa kinyume. Ikiwa namba ni kubwa kuliko 12, tunaondoa 12. 17:00 ni 17 − 12 = saa 5 jioni."),{clock:C({...AT(5,0),hl:["i17","n5"]}),cap:T3("17:00 = 5 вечера","17:00 = 5 in the evening","17:00 = saa 5 jioni")}),
  ST(T3("Если число меньше 12, оно то же: 08:00 — это 8 утра. 00:00 — это 12 ночи.","If the number is less than 12, it stays: 08:00 is 8 in the morning. 00:00 is 12 at night.","Ikiwa namba ni ndogo kuliko 12, inabaki: 08:00 ni saa 8 asubuhi. 00:00 ni saa 12 usiku."),{clock:C({...AT(8,0),hl:["n8"]}),cap:T3("08:00 = 8 утра","08:00 = 8 in the morning","08:00 = saa 8 asubuhi")})],
 ex:[to12Ex(5,"evening",0),to12Ex(3,"day",1),to12Ex(9,"morning",2),to12Ex(10,"evening",0),to12Ex(1,"day",1),
     setBoth(4,0,"day",10,0),setBoth(9,30,"evening",3,0),setBoth(6,15,"morning",12,0),setBoth(11,45,"evening",5,20),setBoth(2,10,"day",9,0)]},
/* 5.6 */
{id:"6.6",title:T3("Проверка темы","Topic check","Mtihani wa mada"),freeHint:HINT,free:F,
 intro:[ST(T3("Покажи, что ты умеешь считать сутки. Нужно 8 верных ответов из 10.","Show that you can count a whole day. You need 8 correct answers out of 10.","Onyesha unaweza kuhesabu siku nzima. Unahitaji majibu 8 sahihi kati ya 10."),{clock:C({...AT(3,0)})})],
 ex:[to24Ex(6,"evening",1),to24Ex(3,"day",0),to12Ex(7,"evening",2),to12Ex(11,"morning",0),
     readEx(4,15,"day",2),readEx(10,50,"evening",0),readEx(8,25,"morning",1),
     setBoth(5,30,"day",11,10),setBoth(9,5,"evening",4,40),setBoth(1,45,"night",8,0)]}
]};
})();
