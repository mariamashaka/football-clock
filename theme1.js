"use strict";
/* Тема 1. Что такое время. Тексты пока на русском; en и sw добавим позже в те же места. */
(()=>{
const D=n=>({img:"assets/d-"+n+".png"}), O=n=>({img:"assets/o-"+n+".png"});
const SKYH={m:7.5,d:12.5,e:18.8,n:0.5};
const sk=(h,cap)=>({sky:h,cap});
const PARTS=[{t:{ru:"Утро",en:"Morning"}},{t:{ru:"День",en:"Day"}},{t:{ru:"Вечер",en:"Evening"}},{t:{ru:"Ночь",en:"Night"}}];
const part=(q,pic,a)=>({kind:"choice",q,pic,opts:PARTS,a});
const Q_WHEN={ru:"Когда это бывает?"};
const pair=(q,a,b,ans)=>({kind:"choice",q,opts:[{pic:a},{pic:b}],a:ans});
const order=(q,items)=>({kind:"order",q,items:items.map(p=>({pic:p}))});
const Q_ORDER={ru:"Расставь по порядку. Что было сначала, что потом?"};
const Q_EARLY={ru:"Что было раньше?"};
const dur=(q,e1,e2,ans)=>({kind:"choice",q,opts:[{pic:{emoji:e1[0],cap:e1[1]}},{pic:{emoji:e2[0],cap:e2[1]}}],a:ans});
const HOW=(q,emo,a)=>({kind:"choice",q,pic:{emoji:emo},opts:[{t:{ru:"Секунду"}},{t:{ru:"Минуту"}},{t:{ru:"Час"}}],a});
const FAST={ru:"Что быстрее?"};
const AFTER=(w,a)=>({kind:"choice",q:{ru:"Что будет после "+w+"?"},opts:PARTS,a});

/* --- покрути сам --- */
function freeSun(host){
  const box=el("div",{className:"skybox big"}),lab=el("div",{className:"partlabel"});
  const sl=el("input",{type:"range",min:0,max:100,value:6,className:"slider","aria-label":"sun"});
  const NM=["Утро","День","Вечер","Ночь"];
  const up=()=>{const h=5+sl.value*.24;box.innerHTML=skySVG(h);lab.textContent=NM[partOfDay(h)]};
  sl.oninput=up;up();host.append(box,lab,sl);
}
function freeDay(host){
  const box=el("div",{className:"skybox big"}),cnt=el("div",{className:"partlabel"});
  host.append(box,cnt);
  let t=0;const T=14000,step=()=>{t=(t+60)%T;const f=t/T,h=5+f*24;box.innerHTML=skySVG(h);cnt.textContent="Часов в сутках: "+Math.floor(f*24)+" / 24"};
  step();if(!still)timers.push(setInterval(step,60));else cnt.textContent="Часов в сутках: 24";
}
function freeTime(host){
  const stage=el("div",{className:"timestage"});
  const ring=(sec)=>{const C=2*Math.PI*44;return el("div",{className:"ringbox",innerHTML:`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fff" stroke="#e6dcc6" stroke-width="8"/><circle class="rg" cx="50" cy="50" r="44" fill="none" stroke="#f7866b" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 50 50)"/></svg><b class="rn"></b>`})};
  let run=null;
  const stop=()=>{if(run){clearInterval(run);run=null}stage.replaceChildren()};
  const go=(kind)=>{
    stop();
    if(kind==="s"){
      stage.append(el("div",{className:"emo huge pop",textContent:"👏"}),el("p",{className:"big",textContent:"Хлоп! Это одна секунда."}));speak("Хлоп! Это одна секунда.");
    }else if(kind==="m"){
      const r=ring(60),rg=r.querySelector(".rg"),rn=r.querySelector(".rn"),C=2*Math.PI*44;
      stage.append(r,el("p",{className:"big",textContent:"Минута — это 60 секунд. Подожди и посмотри."}));
      const t0=Date.now();const f=()=>{const s=Math.min(60,(Date.now()-t0)/1000);rg.style.strokeDashoffset=C*(1-s/60);rn.textContent=Math.floor(s);if(s>=60){clearInterval(run);run=null;rn.textContent="60 ✓"}};
      run=setInterval(f,100);timers.push(run);f();
    }else{
      const g=el("div",{className:"dots60"},...Array.from({length:60},()=>el("i")));
      stage.append(g,el("p",{className:"big",textContent:"Час — это 60 минут. Каждая точка — одна минута."}));
      let k=0;run=setInterval(()=>{if(k<60)g.children[k++].classList.add("on");else{clearInterval(run);run=null}},90);timers.push(run);
    }
  };
  const row=el("div",{className:"row3"},...[["s","Секунда"],["m","Минута"],["h","Час"]].map(([k,t])=>{const b=el("button",{type:"button",className:"opt",textContent:t});b.onclick=()=>go(k);return b}));
  host.append(row,stage);
}
function freeStory(host){
  const names=["wake","wash","breakfast","school","lunch","play","dinner","sleep"];
  const strip=el("div",{className:"strip"}),pal=el("div",{className:"palette"}),hint=el("p",{className:"center",textContent:"Нажимай на картинки внизу. Они выстроятся в твою историю дня."});
  const upd=()=>{hint.hidden=strip.children.length>0};
  names.forEach(n=>{const b=el("button",{type:"button",className:"opt sm"},pic(D(n),"sm"));
    b.onclick=()=>{const c=el("button",{type:"button",className:"opt sm placed"},pic(D(n),"sm"));c.onclick=()=>{c.remove();upd()};strip.append(c);upd()};pal.append(b)});
  host.append(strip,hint,pal);
}
function pic(p,c){const w=el("figure",{className:"pic "+c});w.append(el("img",{src:p.img,alt:""}));return w}

const ST=(text,p)=>({text,pic:p});
window.THEME_DATA[1]={lessons:[
{id:"1.1",title:{ru:"Части дня",en:"Parts of the day"},
 freeHint:{ru:"Двигай солнце по небу и смотри, как меняется день."},free:freeSun,
 intro:[
  ST({ru:"Каждый день у нас бывает утро, день, вечер и ночь."},[sk(SKYH.m,{ru:"утро"}),sk(SKYH.d,{ru:"день"}),sk(SKYH.e,{ru:"вечер"}),sk(SKYH.n,{ru:"ночь"})]),
  ST({ru:"Утро. Солнце встаёт. Мы просыпаемся, чистим зубы, завтракаем и идём в школу."},[D("wake"),D("wash"),D("breakfast"),D("school")]),
  ST({ru:"День. Солнце высоко. Мы обедаем и играем."},[D("lunch"),D("play")]),
  ST({ru:"Вечер. Солнце садится. Мы ужинаем."},[D("dinner"),sk(SKYH.e)]),
  ST({ru:"Ночь. Темно. Мы спим."},[D("sleep"),sk(SKYH.n)])],
 ex:[part(Q_WHEN,D("wake"),0),part(Q_WHEN,D("breakfast"),0),part(Q_WHEN,D("play"),1),part(Q_WHEN,D("lunch"),1),part(Q_WHEN,D("dinner"),2),
     part(Q_WHEN,D("sleep"),3),part({ru:"Какая это часть дня?"},sk(0.5),3),part({ru:"Какая это часть дня?"},sk(12.5),1),part({ru:"Какая это часть дня?"},sk(18.8),2),part(Q_WHEN,D("school"),0)]},

{id:"1.2",title:{ru:"Сутки",en:"A whole day"},
 freeHint:{ru:"Солнце идёт по кругу. Смотри, как набираются часы."},free:freeDay,
 intro:[
  ST({ru:"Утро, день, вечер и ночь вместе называются сутки."},[sk(SKYH.m),sk(SKYH.d),sk(SKYH.e),sk(SKYH.n)]),
  ST({ru:"Солнце делает один круг, и проходят одни сутки."},{fn:()=>{const b=el("div",{className:"skybox"});let t=0;const f=()=>{t=(t+80)%9000;b.innerHTML=skySVG(5+t/9000*24)};f();if(!still)timers.push(setInterval(f,80));return b}}),
  ST({ru:"В сутках 24 часа."},{big:"24"}),
  ST({ru:"Часы нужны, чтобы мерить время. Как линейка мерит длину."},[{emoji:"📏"},{fn:()=>cartoonClock("spin")}])],
 ex:[order(Q_ORDER,[sk(SKYH.m),sk(SKYH.d),sk(SKYH.e),sk(SKYH.n)]),
     order(Q_ORDER,[D("wake"),D("school"),D("dinner"),D("sleep")]),
     order(Q_ORDER,[D("breakfast"),D("lunch"),D("dinner")]),
     order(Q_ORDER,[D("breakfast"),D("play"),D("sleep")]),
     {kind:"choice",q:{ru:"Что было раньше: обед или ужин?"},opts:[{pic:D("dinner")},{pic:D("lunch")}],a:1},
     {kind:"choice",q:{ru:"Что было раньше: проснулся или пообедал?"},opts:[{pic:D("wake")},{pic:D("lunch")}],a:0},
     {kind:"choice",q:{ru:"Что было раньше: сон или игра на улице?"},opts:[{pic:D("sleep")},{pic:D("play")}],a:1},
     AFTER({ru:"ночи"}.ru,0),AFTER("утра",1),AFTER("дня",2)]},

{id:"1.3",title:{ru:"Секунда, минута, час",en:"Second, minute, hour"},
 freeHint:{ru:"Нажми на кнопку и посмотри, сколько это длится."},free:freeTime,
 intro:[
  ST({ru:"Время можно мерить. Самое короткое — секунда. Секунда — это один хлопок в ладоши."},{emoji:"👏"}),
  ST({ru:"Минута — это 60 секунд. За минуту можно почистить зубы."},[D("wash"),{big:"60"}]),
  ST({ru:"Час — это 60 минут. За час можно посмотреть серию мультфильма."},{emoji:"📺"}),
  ST({ru:"Секунда короткая. Минута длиннее. Час самый долгий."},{fn:()=>el("div",{className:"bars"},el("i",{style:"width:12%"}),el("i",{style:"width:45%"}),el("i",{style:"width:100%"}))})],
 ex:[dur(FAST,["👁️","моргнуть"],["🧼","помыть руки"],0),dur(FAST,["🧼","помыть руки"],["📚","школьный урок"],0),dur(FAST,["📺","мультфильм"],["🤧","чихнуть"],1),
     dur(FAST,["👟","надеть кроссовки"],["👏","хлопнуть"],1),dur(FAST,["🦷","почистить зубы"],["👁️","моргнуть"],1),
     HOW({ru:"Сколько это длится: секунду, минуту или час?"},"👏",0),HOW({ru:"Сколько это длится: секунду, минуту или час?"},"👟",1),
     HOW({ru:"Сколько это длится: секунду, минуту или час?"},"📺",2),HOW({ru:"Сколько это длится: секунду, минуту или час?"},"🤧",0),HOW({ru:"Сколько это длится: секунду, минуту или час?"},"📚",2)]},

{id:"1.4",title:{ru:"Раньше и позже",en:"Earlier and later"},
 freeHint:{ru:"Выстрой свой день из картинок в любом порядке."},free:freeStory,
 intro:[
  ST({ru:"То, что было до, случилось раньше. То, что после, случилось позже."},[O("seed1"),O("seed2"),O("seed3")]),
  ST({ru:"Сначала ты проснулся. Потом позавтракал. Завтрак позже, чем пробуждение."},[D("wake"),D("breakfast")]),
  ST({ru:"Скоро мы научимся говорить, во сколько что случилось."},{fn:()=>cartoonClock("spin")})],
 ex:[order(Q_ORDER,[O("seed1"),O("seed2"),O("seed3")]),order({ru:"Наливаем воду. Расставь по порядку."},[O("glass1"),O("glass2"),O("glass3")]),
     order(Q_ORDER,[D("wake"),D("breakfast"),D("school")]),order(Q_ORDER,[D("lunch"),D("dinner"),D("sleep")]),order(Q_ORDER,[O("seed1"),O("seed3")]),
     pair(Q_EARLY,O("seed3"),O("seed1"),1),pair(Q_EARLY,D("school"),D("dinner"),0),pair(Q_EARLY,D("play"),D("breakfast"),1),
     pair({ru:"Наливали воду. Что было раньше?"},O("glass3"),O("glass1"),1),pair(Q_EARLY,D("lunch"),D("sleep"),0)]}
]};
})();
