"use strict";
/* Тема 8. Суахили ↔ европейское время (12 уроков по 10 заданий). Тексты на трёх языках: ru, en, sw.
   Суахилийские числа в ru/en даются в скобках. Суахили написан мной и ещё НЕ проверен носителем
   (особенно kasoro, части суток, названия событий). */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const SWR=[7,8,9,10,11,12,1,2,3,4,5,6];
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});
const C=(o={})=>({nums:ALL,hands:{h:true,m:true},mins:true,...o});      /* без кольца */
const CR=(o={})=>C({inner:SWR,...o});                                   /* с кольцом */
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
const SWP={asubuhi:T3("утро","morning","asubuhi"),mchana:T3("день","daytime","mchana"),jioni:T3("вечер","evening","jioni"),usiku:T3("ночь","night","usiku")};

/* европейское время «10:30 утра» */
const euM=(h,m,p)=>T3(`${h}:${mm(m)} ${EU[p].ru}`,`${h}:${mm(m)} ${EU[p].en}`,`saa ${h}:${mm(m)} (Kizungu) ${EU[p].sw}`);
const eu=(H,m)=>euM(h12(H),m,euPart(H));
/* суахилийская фраза */
const swp=(s,m)=>{const n=wrap(s+1);
  return m===0?`saa ${W[s]}`:m===15?`saa ${W[s]} na robo`:m===30?`saa ${W[s]} na nusu`:m===45?`saa ${W[n]} kasoro robo`:
         m<30?`saa ${W[s]} na dakika ${m}`:`saa ${W[n]} kasoro dakika ${60-m}`};
const sp=(s,m)=>{const p=swp(s,m);return T3(`${s}:${mm(m)} (${p})`,`${s}:${mm(m)} (${p})`,p)};
const swFull=(H,m)=>{const s=swH(H),p=swp(s,m)+" "+swPartW(H);return T3(`${p} (${s}:${mm(m)})`,`${p} (${s}:${mm(m)})`,p)};

const chT=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t})),a});
const place=(right,wrong,k)=>{const o=wrong.slice(0,2);o.splice(k,0,right);return o};
const uniq=(right,list)=>{const key=x=>JSON.stringify(x),seen=new Set([key(right)]),o=[];list.forEach(x=>{const k=key(x);if(!seen.has(k)){seen.add(k);o.push(x)}});return o};

/* события для задач «из жизни» */
const EV=[
 T3("Автобус отправляется","The bus leaves","Basi linaondoka"),
 T3("Урок в школе начинается","The school lesson starts","Kipindi shuleni kinaanza"),
 T3("Служба в церкви начинается","The church service starts","Ibada kanisani inaanza"),
 T3("Рынок открывается","The market opens","Soko linafunguliwa"),
 T3("Футбольный матч начинается","The football match starts","Mchezo wa mpira unaanza"),
 T3("Клиника открывается","The clinic opens","Zahanati inafunguliwa"),
 T3("Ужин готов","Dinner is ready","Chakula cha jioni kiko tayari"),
 T3("Фильм начинается","The film starts","Filamu inaanza")];
const ev=(i,t)=>T3(`${EV[i%8].ru}: ${t.ru}`,`${EV[i%8].en}: ${t.en}`,`${EV[i%8].sw}: ${t.sw}`);

/* суахили -> европейское */
const swToEu=(H,m,k,life)=>{
  const s=swH(H),p=euPart(H),right=eu(H,m);
  const w=uniq(right,[euM(s,m,p),euM(h12(H),m,OPP[p]),euM(wrap(h12(H)+1),m,p)]);
  const f=swFull(H,m);
  const q=life!==undefined?T3(`${ev(life,f).ru}. Сколько это на обычных (европейских) часах?`,`${ev(life,f).en}. What is this on an ordinary (European) clock?`,`${ev(life,f).sw}. Ni saa ngapi kwa saa za Kizungu?`)
    :T3(`По-суахилийски: ${f.ru}. Сколько это по-европейски?`,`In Swahili time: ${f.en}. What is this in European time?`,`Kwa Kiswahili: ${f.sw}. Ni saa ngapi kwa Kizungu?`);
  return chT(q,null,place(right,w,k),k);
};
/* европейское -> суахили */
const euToSw=(H,m,k,life)=>{
  const s=swH(H),right=sp(s,m),e=eu(H,m);
  const w=uniq(right,[sp(h12(H),m),sp(wrap(s+1),m),sp(wrap(s-1),m)]);
  const q=life!==undefined?T3(`${ev(life,e).ru}. Что скажут суахилийские часы?`,`${ev(life,e).en}. What will Swahili time say?`,`${ev(life,e).sw}. Saa ya Kiswahili itasema nini?`)
    :T3(`Европейское время: ${e.ru}. Какое это время по-суахилийски?`,`European time: ${e.en}. What is this in Swahili time?`,`Saa ya Kizungu: ${e.sw}. Ni saa ngapi kwa Kiswahili?`);
  return chT(q,null,place(right,w,k),k);
};
/* по стрелкам -> суахили */
const clockToSw=(H,m,k)=>{
  const s=swH(H),right=sp(s,m);
  const w=uniq(right,[sp(h12(H),m),sp(wrap(s+1),m),sp(wrap(s-1),m)]);
  return chT(T3("Часы показывают европейское время. Какое это время по-суахилийски?","The clock shows European time. What is this in Swahili time?","Saa inaonyesha muda wa Kizungu. Ni saa ngapi kwa Kiswahili?"),{clock:C(AT(H,m))},place(right,w,k),k);
};
/* части суток */
const wordEx=(H,k)=>{
  const right=swPartW(H),others=["asubuhi","mchana","jioni","usiku"].filter(x=>x!==right).slice(0,2);
  return chT(T3(`Какое слово подходит к «${eu(H,0).ru}» по-суахилийски?`,`Which Swahili word fits “${eu(H,0).en}”?`,`Neno gani linafaa kwa “${eu(H,0).sw}”?`),null,place(right,others,k).map(x=>SWP[x]),k);
};
const meanEx=(w,k)=>{
  const others=Object.keys(SWP).filter(x=>x!==w).slice(0,2);
  return chT(T3(`Что значит слово «${w}»?`,`What does the word “${w}” mean?`,`Neno “${w}” lina maana gani?`),null,place(w,others,k).map(x=>SWP[x]),k);
};
/* поставить стрелки по суахилийскому времени */
const setEx=(H,m,sh,sm)=>({kind:"set2",
  q:T3(`По-суахилийски: ${swFull(H,m).ru}. Поставь стрелки на это время. Внутреннее кольцо поможет проверить.`,`In Swahili time: ${swFull(H,m).en}. Set the hands to this time. The inner ring will help you check.`,`Kwa Kiswahili: ${swFull(H,m).sw}. Weka akrabu kwa muda huu. Mduara wa ndani utakusaidia kuangalia.`),
  clock:CR(AT(sh,sm)),move:["hour","minute"],target:{h:h12(H),m}});

/* «покрути сам» */
const lab=(h,m)=>{const s=swH(h);return `${h}:${mm(m)} → ${pick(sp(s,m))}`};
function freeClock(host){
  const c=makeClock(CR({...AT(10,0)})),l=el("div",{className:"partlabel",textContent:"\u00a0"});
  host.append(c.el,l);
  const read=cc=>{const m=Math.round(cc.ma/6)%60,h=Math.round((cc.ha-m*.5)/30)%12||12;return [h,m]};
  const up=cc=>{const [h,m]=read(cc);l.textContent=lab(h,m)};
  c.drag({hands:["minute"],snap:{minute:6},coupled:true,onChange:up,onEnd:cc=>{const [h,m]=read(cc);Lessons.speak(swp(swH(h),m))}});
  up(c);return c;
}
const HINT=T3("Двигай минутную стрелку. Внизу европейское время и суахилийское.","Move the minute hand. Below you see European time and Swahili time.","Sogeza akrabu ya dakika. Chini kuna saa ya Kizungu na ya Kiswahili.");
const RULE=ST(T3("Помни правило: суахилийский час = европейский − 6, а европейский = суахилийский + 6. Если вышло больше 12 — отними 12, если меньше 1 — прибавь 12.","Remember the rule: Swahili hour = European − 6, and European = Swahili + 6. If you get more than 12, subtract 12; if less than 1, add 12.","Kumbuka kanuni: saa ya Kiswahili = ya Kizungu − 6, na ya Kizungu = ya Kiswahili + 6. Ukipata zaidi ya 12, toa 12; chini ya 1, ongeza 12."),{clock:CR({...AT(10,0),hl:["n10","i22"]}),cap:T3("10 ↔ 4 (saa nne)","10 ↔ 4 (saa nne)","10 ↔ saa nne")});
const NORING=ST(T3("Теперь на циферблате нет внутреннего кольца. Считай сам: ±6.","Now the dial has no inner ring. Count it yourself: ±6.","Sasa saa haina mduara wa ndani. Hesabu mwenyewe: ±6."),{clock:C({...AT(4,0)})});
const mix=(a,b,Hs,ms,life)=>Hs.map((H,i)=>(i%2?a:b)(H,ms[i%ms.length],i%3,life?i:undefined));
const L=(id,title,intro,ex)=>({id,title,freeHint:HINT,free:freeClock,intro,ex});

window.THEME_DATA[8]={lessons:[
L("8.1",T3("Суахили → европейское: часы","Swahili → European: hours","Kiswahili → Kizungu: saa"),[RULE,NORING],
  [10,15,8,19,12,21,7,13,17,22].map((H,i)=>swToEu(H,0,i%3))),
L("8.2",T3("Европейское → суахили: часы","European → Swahili: hours","Kizungu → Kiswahili: saa"),[RULE,NORING],
  [9,14,6,20,11,16,8,23,12,18].map((H,i)=>euToSw(H,0,i%3))),
L("8.3",T3("Туда и обратно: часы","Back and forth: hours","Huku na huko: saa"),[RULE],
  [10,3,19,12,8,21,7,15,13,18].map((H,i)=>(i%2?euToSw:swToEu)(H,0,i%3))),
L("8.4",T3("Половина и четверть","Half and quarter","Nusu na robo"),[ST(T3("«Na nusu» — и половина, «na robo» — и четверть. Час переводим как обычно, минуты не меняются: 10:30 — saa nne na nusu.","“Na nusu” is a half past, “na robo” is a quarter past. We convert the hour as usual, the minutes stay: 10:30 is saa nne na nusu.","“Na nusu” ni nusu baada, “na robo” ni robo baada. Saa tunabadilisha kama kawaida, dakika hazibadiliki: 10:30 ni saa nne na nusu."),{clock:C(AT(10,30))})],
  [[10,30],[8,15],[15,30],[19,15],[7,30],[13,15],[21,30],[11,15],[17,30],[9,15]].map(([H,m],i)=>(i%2?euToSw:swToEu)(H,m,i%3))),
L("8.5",T3("Без четверти и без минут","A quarter to and minutes to","Robo kasoro na dakika kasoro"),[ST(T3("«Kasoro» значит «без». Называем следующий час: 10:45 — это 4:45, saa tano kasoro robo. Не путай час!","“Kasoro” means “to” (minus). We name the next hour: 10:45 is 4:45, saa tano kasoro robo. Do not mix up the hour!","“Kasoro” ina maana ya “pungufu”. Tunataja saa inayofuata: 10:45 ni saa tano kasoro robo. Usichanganye saa!"),{clock:C(AT(10,45))})],
  [[10,45],[8,50],[15,45],[19,40],[7,55],[13,45],[21,50],[11,35],[17,45],[9,40]].map(([H,m],i)=>(i%2?euToSw:swToEu)(H,m,i%3))),
L("8.6",T3("Любые минуты","Any minutes","Dakika zozote"),[ST(T3("Если минут меньше 30 — «na dakika»: saa nne na dakika 10. Если больше 30 — «kasoro dakika» и следующий час: saa tano kasoro dakika 10.","Under 30 minutes: “na dakika”, as in saa nne na dakika 10. Over 30: “kasoro dakika” and the next hour: saa tano kasoro dakika 10.","Chini ya dakika 30: “na dakika”, mfano saa nne na dakika 10. Zaidi ya 30: “kasoro dakika” na saa inayofuata: saa tano kasoro dakika 10."),{clock:C(AT(10,50))})],
  [[10,10],[8,25],[14,20],[19,35],[7,5],[12,40],[21,25],[11,50],[16,10],[9,55]].map(([H,m],i)=>(i%2?euToSw:swToEu)(H,m,i%3))),
L("8.7",T3("Утро, день, вечер, ночь","Morning, day, evening, night","Asubuhi, mchana, jioni, usiku"),[ST(T3("Слова по-суахили: asubuhi — утро, mchana — день, jioni — вечер, usiku — ночь. Они нужны, чтобы не перепутать saa nne утра и saa nne вечера (10 утра и 10 вечера).","Swahili words: asubuhi is morning, mchana is daytime, jioni is evening, usiku is night. They tell saa nne in the morning from saa nne in the evening (10 a.m. and 10 p.m.).","Maneno: asubuhi, mchana, jioni, usiku. Yanasaidia kutofautisha saa nne asubuhi na saa nne usiku."),{clock:CR(AT(7,0))})],
  [wordEx(7,0),wordEx(10,1),wordEx(12,2),wordEx(15,0),wordEx(17,1),wordEx(19,2),meanEx("asubuhi",0),meanEx("mchana",1),meanEx("jioni",2),meanEx("usiku",0)]),
L("8.8",T3("Из жизни: суахили → европейское","Real life: Swahili → European","Maisha halisi: Kiswahili → Kizungu"),[ST(T3("Теперь задачи из жизни. Сначала переведи время, потом выбери ответ. Часто в Танзании время называют по-суахилийски: «Basi linaondoka saa tatu asubuhi».","Now real-life problems. First convert the time, then choose the answer. In Tanzania people often say the time in Swahili: “Basi linaondoka saa tatu asubuhi”.","Sasa maswali ya maisha halisi. Kwanza badilisha saa, kisha chagua jibu. Nchini Tanzania watu mara nyingi hutaja saa kwa Kiswahili: “Basi linaondoka saa tatu asubuhi”."),{clock:C(AT(9,0))})],
  [[10,0],[15,30],[8,0],[19,15],[13,0],[16,45],[7,30],[21,0],[12,0],[18,30]].map(([H,m],i)=>swToEu(H,m,i%3,i))),
L("8.9",T3("Из жизни: европейское → суахили","Real life: European → Swahili","Maisha halisi: Kizungu → Kiswahili"),[ST(T3("Теперь наоборот: в расписании европейское время, а тебе нужно сказать, что покажут суахилийские часы.","Now the other way: the timetable gives European time, and you say what Swahili time shows.","Sasa kinyume: ratiba ina saa ya Kizungu, na wewe unasema saa ya Kiswahili ni ngapi."),{clock:C(AT(14,30))})],
  [[9,0],[14,30],[7,0],[20,15],[11,30],[15,0],[8,45],[12,30],[17,0],[10,15]].map(([H,m],i)=>euToSw(H,m,i%3,i+3))),
L("8.10",T3("Поставь стрелки","Set the hands","Weka akrabu"),[ST(T3("Тебе скажут суахилийское время, а стрелки ставишь ты. Стрелки показывают европейское время, так что прибавь 6 к часу. Внутреннее кольцо подскажет.","You get Swahili time and set the hands yourself. The hands show European time, so add 6 to the hour. The inner ring will help.","Utapewa saa ya Kiswahili na utaweka akrabu mwenyewe. Akrabu zinaonyesha saa ya Kizungu, kwa hiyo ongeza 6. Mduara wa ndani utasaidia."),{clock:CR(AT(10,30))})],
  [[10,0,12,0],[15,30,6,10],[8,15,3,0],[19,0,9,30],[12,45,11,5],[13,10,2,40],[17,0,7,0],[21,30,1,20],[7,50,10,30],[22,15,4,0]].map(([H,m,a,b])=>setEx(H,m,a,b))),
L("8.11",T3("Стрелки → суахилийское время","Hands → Swahili time","Akrabu → saa ya Kiswahili"),[ST(T3("Смотрим на стрелки, читаем европейское время и называем суахилийское. Внутреннего кольца нет.","We look at the hands, read the European time and say the Swahili time. There is no inner ring.","Tunaangalia akrabu, tunasoma saa ya Kizungu na kutaja ya Kiswahili. Hakuna mduara wa ndani."),{clock:C(AT(2,20))})],
  [[10,30],[3,15],[8,45],[6,0],[11,10],[4,50],[9,30],[1,45],[7,20],[12,15]].map(([H,m],i)=>clockToSw(H,m,i%3))),
L("8.12",T3("Проверка темы","Topic check","Mtihani wa mada"),[ST(T3("Покажи, что ты переводишь время туда и обратно. Нужно 8 верных ответов из 10.","Show that you can convert time both ways. You need 8 correct answers out of 10.","Onyesha unaweza kubadilisha saa pande zote mbili. Unahitaji majibu 8 sahihi kati ya 10."),{clock:CR(AT(10,0))})],
  [swToEu(9,0,1),euToSw(16,0,0),swToEu(14,30,2),euToSw(8,15,1),swToEu(19,45,0),clockToSw(5,40,2),wordEx(19,1),swToEu(8,0,2,0),euToSw(15,30,0,2),setEx(11,30,12,0)])
]};
})();
