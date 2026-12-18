"use strict";
/* Тема 7. Суахилийское время. Тексты на трёх языках: ru, en, sw.
   В ru/en суахилийские числа даются в скобках: 4 (saa nne). В sw интерфейсе всё по-суахили.
   Суахили написан мной и ещё НЕ проверен носителем языка (особенно kasoro, асубухи/мчана/джиони/усику и границы частей суток). */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const SWR=[7,8,9,10,11,12,1,2,3,4,5,6]; /* суахилийское число рядом с цифрой n на циферблате */
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});
const C=(o={})=>({nums:ALL,hands:{h:true,m:true},mins:true,inner:SWR,...o});
const ST=(text,pic)=>({text,pic});
const lang=()=>Clock.setup().main||"ru";
const pick=o=>o[lang()]||o.ru;
const mm=n=>String(n).padStart(2,"0");
const wrap=n=>((n-1)%12+12)%12+1;
const W=["","moja","mbili","tatu","nne","tano","sita","saba","nane","tisa","kumi","kumi na moja","kumi na mbili"];
const swH=H=>(((H-6)%12)+12)%12||12;          /* европейский час 0..23 -> суахилийский 1..12 */
const h12=H=>H%12||12;

/* части суток */
const EU={night:T3("ночи","at night","usiku"),morning:T3("утра","in the morning","asubuhi"),day:T3("дня","in the afternoon","mchana"),evening:T3("вечера","in the evening","jioni")};
const euPart=H=>H<6?"night":H<12?"morning":H<18?"day":"evening";
const OPP={night:"day",day:"night",morning:"evening",evening:"morning"};
const euStr=(h,p)=>T3(`${h} ${EU[p].ru}`,`${h} ${EU[p].en}`,`saa ${h} (Kizungu) ${EU[p].sw}`);
const eu=H=>euStr(h12(H),euPart(H));
const swPartW=H=>H<6?"usiku":H<12?"asubuhi":H<16?"mchana":H<19?"jioni":"usiku";
const SWP={asubuhi:T3("утро","morning","asubuhi"),mchana:T3("день","daytime","mchana"),jioni:T3("вечер","evening","jioni"),usiku:T3("ночь","night","usiku")};

/* фраза по-суахилийски: s — суахилийский час, m — минуты */
const swp=(s,m)=>{const n=wrap(s+1);
  return m===0?`saa ${W[s]}`:m===15?`saa ${W[s]} na robo`:m===30?`saa ${W[s]} na nusu`:m===45?`saa ${W[n]} kasoro robo`:
         m<30?`saa ${W[s]} na dakika ${m}`:`saa ${W[n]} kasoro dakika ${60-m}`};
const sp=(s,m)=>{const p=swp(s,m);return T3(`${s}:${mm(m)} (${p})`,`${s}:${mm(m)} (${p})`,p)};
const spH=(s)=>T3(`${s} (saa ${W[s]})`,`${s} (saa ${W[s]})`,`saa ${W[s]}`);

/* ---- формы заданий ---- */
const chT=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t})),a});
const place=(right,wrong,k)=>{const o=wrong.slice(0,2);o.splice(k,0,right);return o};
const uniq=(right,list,key=x=>JSON.stringify(x))=>{const seen=new Set([key(right)]),o=[];list.forEach(x=>{const k=key(x);if(!seen.has(k)){seen.add(k);o.push(x)}});return o};
const Q={
 start:T3("С какого момента начинается суахилийский счёт часов?","When does the Swahili count of hours begin?","Hesabu ya saa za Kiswahili huanza lini?"),
 ring:T3("Что показывают маленькие числа на внутреннем кольце циферблата?","What do the small numbers on the inner ring of the dial show?","Namba ndogo kwenye mduara wa ndani wa saa zinaonyesha nini?"),
 ringAt:d=>T3(`Какое число стоит на внутреннем кольце рядом с цифрой ${d}?`,`Which number is on the inner ring next to the number ${d}?`,`Ni namba gani iko kwenye mduara wa ndani karibu na namba ${d}?`),
 nowEu:(t)=>T3(`Сейчас ${t.ru}. Что покажут суахилийские часы?`,`It is ${t.en} now. What will Swahili time show?`,`Sasa ni ${t.sw}. Saa ya Kiswahili itaonyesha nini?`),
 toSw:t=>T3(`Европейское время: ${t.ru}. Какое это время по-суахилийски?`,`European time: ${t.en}. What is this in Swahili time?`,`Saa ya Kizungu: ${t.sw}. Ni saa ngapi kwa Kiswahili?`),
 toEu:(s,H)=>T3(`По-суахилийски: ${s} (saa ${W[s]} ${swPartW(H)}). Сколько это по-европейски?`,`In Swahili time: ${s} (saa ${W[s]} ${swPartW(H)}). What is this in European time?`,`Kwa Kiswahili: saa ${W[s]} ${swPartW(H)}. Ni saa ngapi kwa Kizungu?`),
 word:t=>T3(`Какое слово подходит: «${t.ru}» по-европейски?`,`Which word fits: “${t.en}” in European time?`,`Neno gani linafaa: “${t.sw}” kwa Kizungu?`),
 clockSw:T3("Часы показывают время по-европейски. Какое это время по-суахилийски?","The clock shows European time. What is this in Swahili time?","Saa inaonyesha muda wa Kizungu. Ni saa ngapi kwa Kiswahili?"),
 set:p=>T3(`По-суахилийски: ${p.ru}. Поставь стрелки на это время. Внутреннее кольцо поможет проверить.`,`In Swahili time: ${p.en}. Set the hands to this time. The inner ring will help you check.`,`Kwa Kiswahili: ${p.sw}. Weka akrabu kwa muda huu. Mduara wa ndani utakusaidia kuangalia.`)
};

/* европейское время (H:m) -> суахилийское: выбрать вариант */
const toSwEx=(H,m,k)=>{
  const s=swH(H),right=sp(s,m);
  const w=uniq(right,[sp(h12(H),m),sp(wrap(s+1),m),sp(wrap(s-1),m)]);
  return chT(Q.clockSw,{clock:C(AT(H,m))},place(right,w,k),k);
};
/* суахилийский час -> европейский (в виде «10 утра») */
const toEuEx=(H,k)=>{
  const s=swH(H),p=euPart(H),right=eu(H);
  const w=[euStr(s,p),euStr(h12(H),OPP[p])];
  return chT(Q.toEu(s,H),null,place(right,w,k),k);
};
const hourEx=(H,k)=>{ /* европейский час -> суахилийский */
  const s=swH(H),right=spH(s);
  const w=uniq(right,[spH(h12(H)),spH(wrap(s+1)),spH(wrap(s-1))]);
  return chT(Q.nowEu(eu(H)),{clock:C(AT(H,0))},place(right,w,k),k);
};
const ringEx=(d,k)=>{
  const right=T3(String(SWR[d-1]),String(SWR[d-1]),String(SWR[d-1]));
  const w=uniq(right,[T3(String(wrap(d+1)),String(wrap(d+1)),String(wrap(d+1))),T3(String(d+12>24?24:d+12),String(d+12>24?24:d+12),String(d+12>24?24:d+12)),T3(String(wrap(d-1)),String(wrap(d-1)),String(wrap(d-1)))]);
  return chT(Q.ringAt(d),{clock:C({...AT(d,0),hl:["n"+d,"i"+(d+12)]})},place(right,w,k),k);
};
const wordEx=(H,right,k)=>{
  const all=["asubuhi","mchana","usiku","jioni"].filter(x=>x!==right).slice(0,2);
  const opts=place(right,all,k).map(x=>SWP[x]);
  return chT(Q.word(eu(H)),null,opts,k);
};
const setEx=(s,m,sh,sm)=>{ /* целевое европейское время: час = s+6 */
  const H=((s+6-1)%12)+1,p=sp(s,m);
  return {kind:"set2",q:Q.set(p),clock:C(AT(sh,sm)),move:["hour","minute"],target:{h:H,m}};
};

/* ---- «покрути сам» ---- */
const lab=(h,m)=>{const s=swH(h),p=sp(s,m);return `${h}:${mm(m)} → ${pick(p)}`};
function freeClock(host){
  const c=makeClock(C({...AT(10,0)})),l=el("div",{className:"partlabel",textContent:"\u00a0"});
  host.append(c.el,l);
  const read=cc=>{const m=Math.round(cc.ma/6)%60,h=Math.round((cc.ha-m*.5)/30)%12||12;return [h,m]};
  const up=cc=>{const [h,m]=read(cc);l.textContent=lab(h,m)};
  c.drag({hands:["minute"],snap:{minute:6},coupled:true,onChange:up,onEnd:cc=>{const [h,m]=read(cc);Lessons.speak(swp(swH(h),m))}});
  up(c);return c;
}
const HINT=T3("Двигай минутную стрелку. Внизу европейское время и суахилийское.","Move the minute hand. Below you see European time and Swahili time.","Sogeza akrabu ya dakika. Chini kuna saa ya Kizungu na ya Kiswahili.");

window.THEME_DATA[7]={lessons:[
/* 7.1 */
{id:"7.1",title:T3("Два счёта времени","Two ways to count time","Njia mbili za kuhesabu saa"),freeHint:HINT,free:freeClock,
 intro:[
  ST(T3("В Танзании часы считают двумя способами. Первый — европейский: сутки начинаются в полночь, и в 10 утра часы показывают 10.","In Tanzania, hours are counted in two ways. The first is European: the day starts at midnight, and at 10 in the morning the clock shows 10.","Nchini Tanzania saa huhesabiwa kwa njia mbili. Ya kwanza ni ya Kizungu: siku huanza usiku wa manane, na saa 10 asubuhi saa inaonyesha 10."),{clock:C({...AT(10,0),hl:["n10"]})}),
  ST(T3("Второй — суахилийский. Там день начинается с рассвета, примерно в 6 утра. Через час после рассвета, в 7 утра, наступает первый час: saa moja.","The second is Swahili. There the day starts at sunrise, around 6 in the morning. One hour after sunrise, at 7 a.m., the first hour begins: saa moja.","Ya pili ni ya Kiswahili. Huko siku huanza alfajiri, karibu saa 6 ya Kizungu asubuhi. Saa moja baada ya alfajiri, yaani saa 7 ya Kizungu, ndiyo saa moja."),{clock:C({...AT(7,0),hl:["n7","i19"]})}),
  ST(T3("Поэтому суахилийский час на 6 меньше европейского. В 10 утра по-суахилийски будет 4 (saa nne). Эти числа вписаны в циферблат: маленькие оранжевые числа на внутреннем кольце.","So the Swahili hour is 6 less than the European one. At 10 a.m. it is 4 in Swahili time (saa nne). These numbers are on the dial: the small orange numbers on the inner ring.","Kwa hiyo saa ya Kiswahili ni ndogo kwa 6 kuliko ya Kizungu. Saa 10 asubuhi ni saa nne. Namba hizi ziko kwenye saa: namba ndogo za rangi ya machungwa kwenye mduara wa ndani."),{clock:C({...AT(10,0),hl:["n10","i22"]}),cap:T3("10 → 4 (saa nne)","10 → 4 (saa nne)","10 → saa nne")})],
 ex:[
  chT(Q.start,null,[T3("С рассвета, около 6 утра","From sunrise, around 6 a.m.","Tangu alfajiri, karibu saa 6 ya Kizungu"),T3("С полуночи","From midnight","Tangu usiku wa manane"),T3("С полудня","From noon","Tangu adhuhuri")],0),
  chT(Q.ring,{clock:C(AT(10,0))},[T3("Суахилийские часы","Swahili hours","Saa za Kiswahili"),T3("Минуты","Minutes","Dakika"),T3("Сутки до 24","Hours up to 24","Saa hadi 24")],0),
  ringEx(10,0),ringEx(12,1),ringEx(1,2),ringEx(6,0),ringEx(7,1),ringEx(3,2),
  hourEx(10,0),hourEx(15,1)]},
/* 7.2 */
{id:"7.2",title:T3("Из европейского в суахилийский","From European to Swahili","Kutoka Kizungu hadi Kiswahili"),freeHint:HINT,free:freeClock,
 intro:[
  ST(T3("Правило простое: от европейского часа отними 6. Было 10 утра — стало 4 (saa nne).","The rule is simple: take 6 away from the European hour. 10 a.m. becomes 4 (saa nne).","Kanuni ni rahisi: toa 6 kwenye saa ya Kizungu. Saa 10 asubuhi inakuwa saa nne."),{clock:C({...AT(10,0),hl:["n10","i22"]})}),
  ST(T3("Если вычитать нельзя, прибавь 12. Было 3 дня, то есть 15: 15 − 6 = 9 (saa tisa). Было 7 вечера, то есть 19: 19 − 6 = 13, это 1 (saa moja).","If you cannot subtract, add 12 first. 3 p.m. is 15: 15 − 6 = 9 (saa tisa). 7 p.m. is 19: 19 − 6 = 13, which is 1 (saa moja).","Usipoweza kutoa, ongeza 12. Saa 9 alasiri ni 15: 15 − 6 = 9 (saa tisa). Saa 1 usiku ya Kizungu ni 19: 19 − 6 = 13, yaani saa moja."),{clock:C({...AT(3,0),hl:["n3","i15"]})}),
  ST(T3("Части суток по-суахили: asubuhi — утро, mchana — день, jioni — вечер, usiku — ночь. Обрати внимание: 7 вечера по-суахилийски уже ночь, saa moja usiku.","Parts of the day in Swahili: asubuhi is morning, mchana is daytime, jioni is evening, usiku is night. Note that 7 p.m. is already night in Swahili: saa moja usiku.","Sehemu za siku: asubuhi, mchana, jioni, usiku. Kumbuka: saa 1 jioni ya Kizungu kwa Kiswahili ni saa moja usiku."),{clock:C({...AT(7,0),hl:["n7","i19"]})})],
 ex:[hourEx(10,1),hourEx(8,0),hourEx(15,2),hourEx(19,0),hourEx(12,1),hourEx(21,2),hourEx(6,1),hourEx(13,0),wordEx(10,"asubuhi",0),wordEx(19,"usiku",2)]},
/* 7.3 */
{id:"7.3",title:T3("Из суахилийского в европейский","From Swahili to European","Kutoka Kiswahili hadi Kizungu"),freeHint:HINT,free:freeClock,
 intro:[
  ST(T3("Теперь наоборот: к суахилийскому часу прибавь 6. Saa nne asubuhi: 4 + 6 = 10 утра.","Now the other way: add 6 to the Swahili hour. Saa nne asubuhi: 4 + 6 = 10 in the morning.","Sasa kinyume: ongeza 6 kwenye saa ya Kiswahili. Saa nne asubuhi: 4 + 6 = saa 10 asubuhi."),{clock:C({...AT(10,0),hl:["n10","i22"]})}),
  ST(T3("Если получилось больше 12, отними 12. Saa tisa mchana: 9 + 6 = 15, это 3 дня.","If the result is more than 12, take 12 away. Saa tisa mchana: 9 + 6 = 15, which is 3 in the afternoon.","Ukipata zaidi ya 12, toa 12. Saa tisa mchana: 9 + 6 = 15, yaani saa 3 alasiri."),{clock:C({...AT(3,0),hl:["n3","i15"]})}),
  ST(T3("Утро или вечер подскажет слово: asubuhi, mchana, jioni, usiku. Saa moja usiku: 1 + 6 = 7 вечера.","The word tells you morning or evening: asubuhi, mchana, jioni, usiku. Saa moja usiku: 1 + 6 = 7 in the evening.","Neno linakuambia ni asubuhi au jioni: asubuhi, mchana, jioni, usiku. Saa moja usiku: 1 + 6 = saa 7 jioni."),{clock:C({...AT(7,0),hl:["n7","i19"]})})],
 ex:[toEuEx(10,0),toEuEx(15,1),toEuEx(8,2),toEuEx(19,0),toEuEx(12,1),toEuEx(21,2),toEuEx(7,0),toEuEx(13,1),toEuEx(18,2),toEuEx(0,0)]},
/* 7.4 */
{id:"7.4",title:T3("Минуты по-суахили","Minutes in Swahili","Dakika kwa Kiswahili"),freeHint:HINT,free:freeClock,
 intro:[
  ST(T3("Минуты считаются так же, как у нас, меняется только час. 10:30 по-европейски — это 4:30, saa nne na nusu. «Na nusu» значит «и половина».","Minutes work as they do for us; only the hour changes. 10:30 in European time is 4:30, saa nne na nusu. “Na nusu” means “and a half”.","Dakika hazibadiliki, inabadilika saa tu. 10:30 ya Kizungu ni saa nne na nusu."),{clock:C({...AT(10,30)})}),
  ST(T3("Четверть после часа — «na robo»: 10:15 — это 4:15, saa nne na robo.","A quarter past is “na robo”: 10:15 is 4:15, saa nne na robo.","Robo baada ya saa ni “na robo”: 10:15 ni saa nne na robo."),{clock:C({...AT(10,15)})}),
  ST(T3("Без четверти — «kasoro robo», и называется следующий час. 10:45 — это 4:45, saa tano kasoro robo (без четверти пять).","A quarter to is “kasoro robo”, and the next hour is named. 10:45 is 4:45, saa tano kasoro robo (a quarter to five).","Robo kasoro ni “kasoro robo”, na hutajwa saa inayofuata. 10:45 ni saa tano kasoro robo."),{clock:C({...AT(10,45)})}),
  ST(T3("Другие минуты: «na dakika 10» — и 10 минут; «kasoro dakika 10» — без 10 минут, снова с названием следующего часа.","Other minutes: “na dakika 10” is “and 10 minutes”; “kasoro dakika 10” is “10 minutes to”, again naming the next hour.","Dakika nyingine: “na dakika 10” ni dakika 10 baada; “kasoro dakika 10” ni dakika 10 kabla, tena kwa kutaja saa inayofuata."),{clock:C({...AT(10,50)})})],
 ex:[toSwEx(10,30,0),toSwEx(8,15,1),toSwEx(3,45,2),toSwEx(7,0,0),toSwEx(9,10,1),toSwEx(11,50,2),toSwEx(2,30,0),toSwEx(5,45,1),toSwEx(4,20,2),toSwEx(1,40,0)]},
/* 7.5 */
{id:"7.5",title:T3("Поставь на часах","Set the clock","Weka saa"),freeHint:HINT,free:freeClock,
 intro:[
  ST(T3("Теперь тебе дадут суахилийское время, а стрелки поставишь ты. К суахилийскому часу прибавь 6 — получится час, на который встанет часовая стрелка.","Now you get Swahili time and set the hands yourself. Add 6 to the Swahili hour to find where the hour hand goes.","Sasa utapewa saa ya Kiswahili, na wewe utaweka akrabu. Ongeza 6 kwenye saa ya Kiswahili ili kupata mahali akrabu ya saa itakapokuwa."),{clock:C({...AT(10,30)})}),
  ST(T3("Проверь себя по внутреннему кольцу: под часовой стрелкой должно стоять нужное суахилийское число.","Check yourself with the inner ring: the right Swahili number should be under the hour hand.","Jikague kwa mduara wa ndani: namba sahihi ya Kiswahili inapaswa kuwa chini ya akrabu ya saa."),{clock:C({...AT(10,30),hl:["i22"]})})],
 ex:[setEx(4,30,12,0),setEx(9,0,6,10),setEx(1,15,3,0),setEx(12,0,9,30),setEx(2,20,11,5),setEx(11,10,2,40),setEx(3,45,7,0),setEx(8,5,1,20),setEx(5,50,10,30),setEx(6,30,4,0)]},
/* 7.6 */
{id:"7.6",title:T3("Проверка темы","Topic check","Mtihani wa mada"),freeHint:HINT,free:freeClock,
 intro:[ST(T3("Покажи, что ты умеешь переводить часы туда и обратно. Нужно 8 верных ответов из 10.","Show that you can convert in both directions. You need 8 correct answers out of 10.","Onyesha unaweza kubadilisha pande zote mbili. Unahitaji majibu 8 sahihi kati ya 10."),{clock:C({...AT(10,0),hl:["n10","i22"]})})],
 ex:[hourEx(11,1),hourEx(17,2),toEuEx(9,0),toEuEx(20,1),toSwEx(6,30,2),toSwEx(10,15,0),toSwEx(8,45,1),toEuEx(14,2),setEx(7,15,12,0),setEx(10,30,3,30)]}
]};
})();
