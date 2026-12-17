"use strict";
const CLOCK=`<svg width="120" height="120" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="#fff" stroke="#10302f" stroke-width="5"/><g stroke="#10302f" stroke-width="4" stroke-linecap="round"><path d="M0-38v5M38 0h-5M0 38v-5M-38 0h5"/><path d="M0 0L-17-11" stroke-width="6"/><path d="M0 0L18-24" stroke="#f7866b"/></g><circle r="4" fill="#10302f"/></svg>`;
const T={
 en:{title:"Learn to tell the time",kids:"A clock game for children",main:"Choose your main language",more:"Add more languages if you want",next:"Next ▶",back:"◀ Back",
  where:"Where do you live?",systems:"Which time do you want to learn?",skin:"Choose your game",start:"Start ▶",first:"First match",
  places:{ru:"Russia",tz:"Tanzania",us:"America",eu:"Europe"},sys:{"12":"12-hour","24":"24-hour",sw:"Swahili time"},
  skins:{football:["Football","Play matches, score goals"],garden:["Flowers","Water and grow flowers"],classic:["Classic","Just the clock"]},
  saved:"Saved! The lessons are coming next.",demo:"Play the first football version"},
 ru:{title:"Научись понимать часы",kids:"Игра про часы для детей",main:"Выбери главный язык",more:"Можно добавить ещё языки",next:"Дальше ▶",back:"◀ Назад",
  where:"Где ты живёшь?",systems:"Какое время будем учить?",skin:"Выбери игру",start:"Начать ▶",first:"Первый матч",
  places:{ru:"Россия",tz:"Танзания",us:"Америка",eu:"Европа"},sys:{"12":"12-часовое","24":"24-часовое",sw:"Суахилийское"},
  skins:{football:["Футбол","Матчи и голы"],garden:["Цветы","Поливай и расти цветы"],classic:["Классика","Только часы"]},
  saved:"Сохранено! Уроки будут следующими.",demo:"Играть в первую футбольную версию"},
 sw:{title:"Jifunze kusoma saa",kids:"Mchezo wa saa kwa watoto",main:"Chagua lugha yako kuu",more:"Unaweza kuongeza lugha",next:"Endelea ▶",back:"◀ Rudi",
  where:"Unaishi wapi?",systems:"Unataka kujifunza saa gani?",skin:"Chagua mchezo",start:"Anza ▶",first:"Mechi ya kwanza",
  places:{ru:"Urusi",tz:"Tanzania",us:"Marekani",eu:"Ulaya"},sys:{"12":"Saa 12","24":"Saa 24",sw:"Saa za Kiswahili"},
  skins:{football:["Mpira","Mechi na magoli"],garden:["Maua","Mwagilia maua yakue"],classic:["Kawaida","Saa tu"]},
  saved:"Imehifadhiwa! Masomo yanafuata.",demo:"Cheza toleo la kwanza la mpira"}};
const PLACES={
 ru:{ru:["Спартак","ЦСКА"],en:["Spartak","CSKA"],sw:["Spartak","CSKA"]},
 tz:{ru:["Янга","Симба"],en:["Yanga","Simba"],sw:["Yanga","Simba"]},
 us:{ru:["Эл-Эй Гэлакси","Эл-Эй Эф-Си"],en:["LA Galaxy","LAFC"],sw:["LA Galaxy","LAFC"]},
 eu:{ru:["Реал Мадрид","Барселона"],en:["Real Madrid","Barcelona"],sw:["Real Madrid","Barcelona"]}};
const LANGS={en:"English",ru:"Русский",sw:"Kiswahili"};
const $=id=>document.getElementById(id);
const ORDER=["en","ru","sw"], SYS=["12","24","sw"];
let s={main:null,langs:[],place:null,sys:[],skin:null}, step=0, saved=false;
try{const d=JSON.parse(localStorage.getItem("clock_setup"));if(d&&T[d.main]&&Array.isArray(d.langs)&&PLACES[d.place]&&Array.isArray(d.sys))s=d}catch(e){}

const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const k in props){if(k.includes("-"))e.setAttribute(k,props[k]);else e[k]=props[k]}e.append(...kids.filter(k=>k!=null));return e};
function btn(kids,pressed,fn,cls="choice"){
  const b=el("button",{type:"button",className:cls},...kids);
  if(pressed!==null)b.setAttribute("aria-pressed",pressed);
  b.onclick=()=>{if(fn()===false)return;render()};return b;
}
const go=n=>{step=n;saved=false;window.scrollTo(0,0);const sc=$("screen");sc.classList.remove("enter");void sc.offsetWidth;sc.classList.add("enter")};
const toggle=(list,v,order)=>order.filter(x=>x===v?!list.includes(v):list.includes(x));
function nav(ok,label,fn){
  const n=btn([label],null,fn,"go");n.disabled=!ok;return n;
}
/* переключатель языка: стоит на каждом экране */
function langBar(after){
  const w=el("div",{className:"langs"});
  [["ru","RU"],["en","EN"],["sw","SW"]].forEach(([k,t])=>{
    const b=el("button",{type:"button",className:"lg",textContent:t,"aria-pressed":s.main===k,title:LANGS[k]});
    b.onclick=()=>{s.main=k;if(!s.langs.includes(k))s.langs=ORDER.filter(x=>x===k||s.langs.includes(x));
      try{localStorage.setItem("clock_setup",JSON.stringify(s));localStorage.setItem("clock_lang",k)}catch(e){}after()};
    w.append(b)});
  return w;
}
/* ---- движущиеся картинки ---- */
const NS="http://www.w3.org/2000/svg", still=matchMedia("(prefers-reduced-motion:reduce)").matches;
let timers=[],stopGlobe=null;
function stopAnims(){timers.forEach(clearTimeout);timers=[];if(stopGlobe){stopGlobe();stopGlobe=null}}
function sprite(src,frames,cw,ch,cls){
  const e=el("div",{className:"sprite "+cls});
  e.style.cssText=`width:${cw}px;height:${ch}px;background-image:url(${src});background-size:${cw*frames}px ${ch}px`;
  e.setAttribute("aria-hidden","true");
  const set=i=>e.style.backgroundPosition=`${-i*cw}px 0`;set(0);return {el:e,set};
}
/* сценарий: список [кадр, миллисекунды], по кругу */
function play(sp,seq){
  if(still)return;let i=0;
  const next=()=>{const [f,ms]=seq[i%seq.length];sp.set(f);i++;timers.push(setTimeout(next,ms))};next();
}
function cartoonClock(cls){
  const v=document.createElementNS(NS,"svg");v.setAttribute("viewBox","0 0 100 100");v.setAttribute("class","cclock "+cls);v.setAttribute("aria-hidden","true");
  v.innerHTML=`<circle cx="50" cy="50" r="44" fill="#fff" stroke="#10302f" stroke-width="6"/>
  <g stroke="#10302f" stroke-width="4" stroke-linecap="round"><path d="M50 13v7M87 50h-7M50 87v-7M13 50h7"/></g>
  <g class="hh"><path d="M50 50L50 29" stroke="#10302f" stroke-width="7" stroke-linecap="round"/></g>
  <g class="mh"><path d="M50 50L50 18" stroke="#f7866b" stroke-width="5" stroke-linecap="round"/></g>
  <circle cx="50" cy="50" r="5" fill="#10302f"/>`;
  return v;
}
function icon(k){
  if(k==="classic")return cartoonClock("spin");
  const i=el("img",{src:k==="garden"?"assets/flower.png":"assets/ball.png",alt:"",className:"ic "+(k==="garden"?"sway":"bounce")});return i;
}
function hero(title,sub,clock){
  const h=el("div",{className:"hero"});
  if(clock)h.innerHTML=CLOCK;
  h.append(el("h1",{textContent:title}));
  if(sub)h.append(el("p",{textContent:sub}));
  return h;
}
function render(){
  /* первый экран всегда по-английски, дальше на главном языке */
  const l=step===0?"en":s.main, t=T[l];
  document.documentElement.lang=l;document.title=t.title;$("dots").style.display="";
  $("dots").replaceChildren(...[0,1,2,3].map(i=>el("i",{className:i===step?"on":""})));
  stopAnims();
  $("screen").classList.toggle("first",step===0);
  const out=[];
  if(step===0){
    out.push(hero(t.title,t.kids,true),
      el("h2",{textContent:t.main}),
      el("div",{className:"list"},...ORDER.map(k=>btn([LANGS[k]],s.main===k,()=>{s.main=k;if(!s.langs.includes(k))s.langs=ORDER.filter(x=>x===k||s.langs.includes(x))}))));
    if(s.main)out.push(el("h2",{textContent:t.more}),
      el("div",{className:"row"},...ORDER.filter(k=>k!==s.main).map(k=>btn([LANGS[k]],s.langs.includes(k),()=>s.langs=toggle(s.langs,k,ORDER)))));
    const boy=sprite("assets/boy.png",4,74,136,"boy");out[0].append(boy.el);
    play(boy,[[0,1400],[1,1800],[2,1800],[3,1800]]);
    out.push(nav(!!s.main,t.next,()=>go(1)));
  }else if(step===1){
    out.push(hero(t.where),
      el("div",{className:"grid"},...Object.keys(PLACES).map(k=>btn([t.places[k]],s.place===k,()=>{
        if(s.place!==k)s.sys=k==="tz"||s.langs.includes("sw")?[...SYS]:["12","24"];s.place=k}))),
      nav(!!s.place,t.next,()=>go(2)));
  }else if(step===2){
    out.push(hero(t.systems),
      el("div",{className:"list"},...SYS.map(k=>btn([t.sys[k]],s.sys.includes(k),()=>s.sys=toggle(s.sys,k,SYS)))),
      nav(s.sys.length>0,t.next,()=>go(3)));
    const girl=sprite("assets/girl.png",4,111,190,"girl"),pals=el("div",{className:"pals"},girl.el);
    play(girl,[[1,600],[2,600],[1,600],[2,600],[1,600],[2,600],[3,800]]);
    girl.set(1);
    out.push(pals);
  }else{
    out.push(hero(t.skin),
      el("div",{className:"list"},...["football","garden","classic"].map(k=>btn(
        [icon(k),el("div",{className:"txt"},el("span",{textContent:t.skins[k][0]}),el("small",{textContent:t.skins[k][1]}))],s.skin===k,()=>{s.skin=k;saved=false},"choice card skin"))));
    if(s.skin==="football")out.push(el("p",{className:"center",textContent:`${t.first}: ${PLACES[s.place][s.main].join(" — ")}`}));
    out.push(nav(!!s.skin,t.start,()=>{
      saved=true;
      try{localStorage.setItem("clock_setup",JSON.stringify(s));localStorage.setItem("clock_lang",s.main);localStorage.setItem("clock_sys",s.sys[0])}catch(e){}
      window.openTrail();return false;
    }));
  }
  if(step)out.push(btn([t.back],null,()=>go(step-1),"back"));
  if(step===1&&window.startGlobe){const c=el("canvas",{width:440,height:440,className:"globe"});c.setAttribute("aria-hidden","true");out.push(c);timers.push(setTimeout(()=>{stopGlobe=window.startGlobe(c)},0))}
  if(step)out.unshift(langBar(render));
  $("screen").replaceChildren(...out);
}
window.Clock={setup:()=>s,settings:()=>{step=0;saved=false;render()}};
if(s.main&&s.place&&s.skin&&s.sys.length)window.openTrail();else render();
