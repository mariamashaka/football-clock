"use strict";
/* Тема 1. Что такое время. Тексты на трёх языках: ru, en, sw.
   Суахили написан мной и ещё не проверен носителем языка. */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const D=n=>({img:"assets/d-"+n+".png"}), O=n=>({img:"assets/o-"+n+".png"});
const SKYH={m:7.5,d:12.5,e:18.8,n:0.5};
const sk=(h,cap)=>({sky:h,cap});
const MORN=T3("Утро","Morning","Asubuhi"),DAY=T3("День","Day","Mchana"),EVE=T3("Вечер","Evening","Jioni"),NIGHT=T3("Ночь","Night","Usiku");
const PARTS=[{t:MORN},{t:DAY},{t:EVE},{t:NIGHT}];
const part=(q,pic,a)=>({kind:"choice",q,pic,opts:PARTS,a});
const Q_WHEN=T3("Когда это бывает?","When does this happen?","Hii hutokea lini?");
const Q_PART=T3("Какая это часть дня?","Which part of the day is this?","Hii ni sehemu gani ya siku?");
const pair=(q,a,b,ans)=>({kind:"choice",q,opts:[{pic:a},{pic:b}],a:ans});
const order=(q,items)=>({kind:"order",q,items:items.map(p=>({pic:p}))});
const Q_ORDER=T3("Расставь по порядку. Что было сначала, что потом?","Put them in order. What came first, what came next?","Panga kwa mpangilio. Nini kilitangulia, nini kilifuata?");
const Q_EARLY=T3("Что было раньше?","What happened earlier?","Nini kilitokea mapema zaidi?");
const dur=(q,e1,e2,ans)=>({kind:"choice",q,opts:[{pic:{emoji:e1[0],cap:e1[1]}},{pic:{emoji:e2[0],cap:e2[1]}}],a:ans});
const Q_HOW=T3("Сколько это длится: секунду, минуту или час?","How long does this take: a second, a minute or an hour?","Hii inachukua muda gani: sekunde, dakika au saa?");
const HOW=(emo,a)=>({kind:"choice",q:Q_HOW,pic:{emoji:emo},opts:[{t:T3("Секунду","A second","Sekunde")},{t:T3("Минуту","A minute","Dakika")},{t:T3("Час","An hour","Saa")}],a});
const FAST=T3("Что быстрее?","Which is faster?","Ipi ni haraka zaidi?");
const AFTER=(w,a)=>({kind:"choice",q:w,opts:PARTS,a});
const C={blink:T3("моргнуть","blink","kupepesa macho"),wash:T3("помыть руки","wash hands","kunawa mikono"),lesson:T3("школьный урок","school lesson","kipindi cha shule"),
  cartoon:T3("мультфильм","cartoon","katuni"),sneeze:T3("чихнуть","sneeze","kupiga chafya"),shoes:T3("надеть кроссовки","put on sneakers","kuvaa viatu"),
  clap:T3("хлопнуть","clap","kupiga kofi"),teeth:T3("почистить зубы","brush teeth","kupiga mswaki")};

/* --- покрути сам --- */
const lang=()=>Clock.setup().main||"ru";
const pick=o=>o[lang()]||o.ru;
function freeSun(host){
  const box=el("div",{className:"skybox big"}),lab=el("div",{className:"partlabel"});
  const sl=el("input",{type:"range",min:0,max:100,value:6,className:"slider","aria-label":"sun"});
  const NM=[MORN,DAY,EVE,NIGHT];
  const up=()=>{const h=5+sl.value*.24;box.innerHTML=skySVG(h);lab.textContent=pick(NM[partOfDay(h)])};
  sl.oninput=up;up();host.append(box,lab,sl);
}
const HRS=T3("Часов в сутках","Hours in a day","Saa katika siku");
function freeDay(host){
  const box=el("div",{className:"skybox big"}),cnt=el("div",{className:"partlabel"});
  host.append(box,cnt);
  let t=0;const P=14000,step=()=>{t=(t+60)%P;const f=t/P;box.innerHTML=skySVG(5+f*24);cnt.textContent=pick(HRS)+": "+Math.floor(f*24)+" / 24"};
  step();if(!still)timers.push(setInterval(step,60));else cnt.textContent=pick(HRS)+": 24 / 24";
}
const TS={clap:T3("Хлоп! Это одна секунда.","Clap! That is one second.","Kofi! Hiyo ni sekunde moja."),
  min:T3("Минута — это 60 секунд. Подожди и посмотри.","A minute is 60 seconds. Wait and watch.","Dakika ni sekunde 60. Subiri uone."),
  hour:T3("Час — это 60 минут. Каждая точка — одна минута.","An hour is 60 minutes. Each dot is one minute.","Saa ni dakika 60. Kila nukta ni dakika moja.")};
function freeTime(host){
  const stage=el("div",{className:"timestage"});
  const C0=2*Math.PI*44;
  const ring=()=>el("div",{className:"ringbox",innerHTML:`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fff" stroke="#e6dcc6" stroke-width="8"/><circle class="rg" cx="50" cy="50" r="44" fill="none" stroke="#f7866b" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C0}" stroke-dashoffset="${C0}" transform="rotate(-90 50 50)"/></svg><b class="rn"></b>`});
  let run=null;
  const stop=()=>{if(run){clearInterval(run);run=null}stage.replaceChildren()};
  const go=kind=>{
    stop();
    if(kind==="s"){const t=pick(TS.clap);stage.append(el("div",{className:"emo huge pop",textContent:"👏"}),el("p",{className:"big",textContent:t}));speak(t)}
    else if(kind==="m"){
      const r=ring(),rg=r.querySelector(".rg"),rn=r.querySelector(".rn");
      stage.append(r,el("p",{className:"big",textContent:pick(TS.min)}));
      const t0=Date.now(),f=()=>{const s=Math.min(60,(Date.now()-t0)/1000);rg.style.strokeDashoffset=C0*(1-s/60);rn.textContent=Math.floor(s);if(s>=60){clearInterval(run);run=null;rn.textContent="60 ✓"}};
      run=setInterval(f,100);timers.push(run);f();
    }else{
      const g=el("div",{className:"dots60"},...Array.from({length:60},()=>el("i")));
      stage.append(g,el("p",{className:"big",textContent:pick(TS.hour)}));
      let k=0;run=setInterval(()=>{if(k<60)g.children[k++].classList.add("on");else{clearInterval(run);run=null}},90);timers.push(run);
    }
  };
  const row=el("div",{className:"row3"},...[["s",T3("Секунда","Second","Sekunde")],["m",T3("Минута","Minute","Dakika")],["h",T3("Час","Hour","Saa")]].map(([k,t])=>{const b=el("button",{type:"button",className:"opt",textContent:pick(t)});b.onclick=()=>go(k);return b}));
  host.append(row,stage);
}
const thumb=p=>{const w=el("figure",{className:"pic sm"});w.append(el("img",{src:p.img,alt:""}));return w};
function freeStory(host){
  const names=["wake","wash","breakfast","school","lunch","play","dinner","sleep"];
  const strip=el("div",{className:"strip"}),pal=el("div",{className:"palette"}),
    hint=el("p",{className:"center",textContent:pick(T3("Нажимай на картинки внизу. Они выстроятся в твою историю дня.","Tap the pictures below. They line up into the story of your day.","Bonyeza picha zilizo chini. Zitapangwa kuwa hadithi ya siku yako."))});
  const upd=()=>{hint.hidden=strip.children.length>0};
  names.forEach(n=>{const b=el("button",{type:"button",className:"opt sm"},thumb(D(n)));
    b.onclick=()=>{const c=el("button",{type:"button",className:"opt sm placed"},thumb(D(n)));c.onclick=()=>{c.remove();upd()};strip.append(c);upd()};pal.append(b)});
  host.append(strip,hint,pal);
}

const ST=(text,p)=>({text,pic:p});
window.THEME_DATA[1]={lessons:[
{id:"1.1",title:T3("Части дня","Parts of the day","Sehemu za siku"),
 freeHint:T3("Двигай солнце по небу и смотри, как меняется день.","Move the sun across the sky and watch the day change.","Sogeza jua angani uone siku inavyobadilika."),free:freeSun,
 intro:[
  ST(T3("Каждый день у нас бывает утро, день, вечер и ночь.","Every day has a morning, a day, an evening and a night.","Kila siku kuna asubuhi, mchana, jioni na usiku."),[sk(SKYH.m,MORN),sk(SKYH.d,DAY),sk(SKYH.e,EVE),sk(SKYH.n,NIGHT)]),
  ST(T3("Утро. Солнце встаёт. Мы просыпаемся, чистим зубы, завтракаем и идём в школу.","Morning. The sun rises. We wake up, brush our teeth, eat breakfast and go to school.","Asubuhi. Jua linachomoza. Tunaamka, tunapiga mswaki, tunakula kifungua kinywa na kwenda shuleni."),[D("wake"),D("wash"),D("breakfast"),D("school")]),
  ST(T3("День. Солнце высоко. Мы обедаем и играем.","Day. The sun is high. We eat lunch and play.","Mchana. Jua liko juu. Tunakula chakula cha mchana na kucheza."),[D("lunch"),D("play")]),
  ST(T3("Вечер. Солнце садится. Мы ужинаем.","Evening. The sun goes down. We eat dinner.","Jioni. Jua linazama. Tunakula chakula cha jioni."),[D("dinner"),sk(SKYH.e)]),
  ST(T3("Ночь. Темно. Мы спим.","Night. It is dark. We sleep.","Usiku. Kuna giza. Tunalala."),[D("sleep"),sk(SKYH.n)])],
 ex:[part(Q_WHEN,D("wake"),0),part(Q_WHEN,D("breakfast"),0),part(Q_WHEN,D("play"),1),part(Q_WHEN,D("lunch"),1),part(Q_WHEN,D("dinner"),2),
     part(Q_WHEN,D("sleep"),3),part(Q_PART,sk(0.5),3),part(Q_PART,sk(12.5),1),part(Q_PART,sk(18.8),2),part(Q_WHEN,D("school"),0)]},

{id:"1.2",title:T3("Сутки","A whole day","Siku nzima"),
 freeHint:T3("Солнце идёт по кругу. Смотри, как набираются часы.","The sun goes around. Watch the hours add up.","Jua linazunguka. Tazama saa zinavyoongezeka."),free:freeDay,
 intro:[
  ST(T3("Утро, день, вечер и ночь вместе называются сутки.","Morning, day, evening and night together make one whole day.","Asubuhi, mchana, jioni na usiku kwa pamoja ni siku nzima."),[sk(SKYH.m),sk(SKYH.d),sk(SKYH.e),sk(SKYH.n)]),
  ST(T3("Солнце делает один круг, и проходят одни сутки.","The sun goes around once, and one day passes.","Jua linazunguka mara moja, na siku moja inapita."),{fn:()=>{const b=el("div",{className:"skybox"});let t=0;const f=()=>{t=(t+80)%9000;b.innerHTML=skySVG(5+t/9000*24)};f();if(!still)timers.push(setInterval(f,80));return b}}),
  ST(T3("В сутках 24 часа.","A day has 24 hours.","Siku ina saa 24."),{big:"24"}),
  ST(T3("Часы нужны, чтобы мерить время. Как линейка мерит длину.","Clocks measure time, like a ruler measures length.","Saa hupima muda, kama rula inavyopima urefu."),[{emoji:"📏"},{fn:()=>cartoonClock("spin")}])],
 ex:[order(Q_ORDER,[sk(SKYH.m),sk(SKYH.d),sk(SKYH.e),sk(SKYH.n)]),
     order(Q_ORDER,[D("wake"),D("school"),D("dinner"),D("sleep")]),
     order(Q_ORDER,[D("breakfast"),D("lunch"),D("dinner")]),
     order(Q_ORDER,[D("breakfast"),D("play"),D("sleep")]),
     {kind:"choice",q:T3("Что было раньше: обед или ужин?","What was earlier: lunch or dinner?","Kipi kilitangulia: chakula cha mchana au cha jioni?"),opts:[{pic:D("dinner")},{pic:D("lunch")}],a:1},
     {kind:"choice",q:T3("Что было раньше: проснулся или пообедал?","What was earlier: waking up or lunch?","Kipi kilitangulia: kuamka au chakula cha mchana?"),opts:[{pic:D("wake")},{pic:D("lunch")}],a:0},
     {kind:"choice",q:T3("Что было раньше: сон или игра на улице?","What was earlier: sleeping or playing outside?","Kipi kilitangulia: kulala au kucheza nje?"),opts:[{pic:D("sleep")},{pic:D("play")}],a:1},
     AFTER(T3("Что будет после ночи?","What comes after the night?","Nini kinakuja baada ya usiku?"),0),
     AFTER(T3("Что будет после утра?","What comes after the morning?","Nini kinakuja baada ya asubuhi?"),1),
     AFTER(T3("Что будет после дня?","What comes after the day?","Nini kinakuja baada ya mchana?"),2)]},

{id:"1.3",title:T3("Секунда, минута, час","Second, minute, hour","Sekunde, dakika, saa"),
 freeHint:T3("Нажми на кнопку и посмотри, сколько это длится.","Press a button and see how long it lasts.","Bonyeza kitufe uone inachukua muda gani."),free:freeTime,
 intro:[
  ST(T3("Время можно мерить. Самое короткое — секунда. Секунда — это один хлопок в ладоши.","Time can be measured. The shortest is a second. A second is one clap.","Muda unaweza kupimwa. Mfupi zaidi ni sekunde. Sekunde ni kupiga kofi mara moja."),{emoji:"👏"}),
  ST(T3("Минута — это 60 секунд. За минуту можно почистить зубы.","A minute is 60 seconds. In a minute you can brush your teeth.","Dakika ni sekunde 60. Kwa dakika moja unaweza kupiga mswaki."),[D("wash"),{big:"60"}]),
  ST(T3("Час — это 60 минут. За час можно посмотреть серию мультфильма.","An hour is 60 minutes. In an hour you can watch an episode of a cartoon.","Saa ni dakika 60. Kwa saa moja unaweza kutazama kipindi cha katuni."),{emoji:"📺"}),
  ST(T3("Секунда короткая. Минута длиннее. Час самый долгий.","A second is short. A minute is longer. An hour is the longest.","Sekunde ni fupi. Dakika ni ndefu zaidi. Saa ndiyo ndefu kuliko zote."),{fn:()=>el("div",{className:"bars"},el("i",{style:"width:12%"}),el("i",{style:"width:45%"}),el("i",{style:"width:100%"}))})],
 ex:[dur(FAST,["👁️",C.blink],["🧼",C.wash],0),dur(FAST,["🧼",C.wash],["📚",C.lesson],0),dur(FAST,["📺",C.cartoon],["🤧",C.sneeze],1),
     dur(FAST,["👟",C.shoes],["👏",C.clap],1),dur(FAST,["🦷",C.teeth],["👁️",C.blink],1),
     HOW("👏",0),HOW("👟",1),HOW("📺",2),HOW("🤧",0),HOW("📚",2)]},

{id:"1.4",title:T3("Раньше и позже","Earlier and later","Mapema na baadaye"),
 freeHint:T3("Выстрой свой день из картинок в любом порядке.","Build your own day from the pictures, in any order.","Tengeneza siku yako kwa picha, kwa mpangilio wowote."),free:freeStory,
 intro:[
  ST(T3("То, что было до, случилось раньше. То, что после, случилось позже.","What happened before is earlier. What happened after is later.","Kilichotokea kwanza kilitokea mapema. Kilichotokea baada yake kilitokea baadaye."),[O("seed1"),O("seed2"),O("seed3")]),
  ST(T3("Сначала ты проснулся. Потом позавтракал. Завтрак позже, чем пробуждение.","First you woke up. Then you ate breakfast. Breakfast was later than waking up.","Kwanza uliamka. Kisha ukala kifungua kinywa. Kifungua kinywa kilikuja baada ya kuamka."),[D("wake"),D("breakfast")]),
  ST(T3("Скоро мы научимся говорить, во сколько что случилось.","Soon we will learn to say at what time things happened.","Hivi karibuni tutajifunza kusema kila kitu kilitokea saa ngapi."),{fn:()=>cartoonClock("spin")})],
 ex:[order(Q_ORDER,[O("seed1"),O("seed2"),O("seed3")]),order(T3("Наливаем воду. Расставь по порядку.","We are pouring water. Put them in order.","Tunamimina maji. Panga kwa mpangilio."),[O("glass1"),O("glass2"),O("glass3")]),
     order(Q_ORDER,[D("wake"),D("breakfast"),D("school")]),order(Q_ORDER,[D("lunch"),D("dinner"),D("sleep")]),order(Q_ORDER,[O("seed1"),O("seed3")]),
     pair(Q_EARLY,O("seed3"),O("seed1"),1),pair(Q_EARLY,D("school"),D("dinner"),0),pair(Q_EARLY,D("play"),D("breakfast"),1),
     pair(T3("Наливали воду. Что было раньше?","We poured water. What happened earlier?","Tulimimina maji. Kipi kilitangulia?"),O("glass3"),O("glass1"),1),pair(Q_EARLY,D("lunch"),D("sleep"),0)]}
]};
})();
