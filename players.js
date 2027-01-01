"use strict";
/* Несколько игроков на одном телефоне. У каждого свои настройки, уроки, сад и матчи.
   Первый игрок берёт то, что уже было сохранено (старые ключи без приставки), поэтому прогресс не теряется. */
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const Players=(()=>{
let data={list:[],cur:0};
try{const d=JSON.parse(LS.get("clock_players"));if(d&&Array.isArray(d.list))data=d}catch(e){}
const key=k=>data.cur?k+"@"+data.cur:k;
const current=()=>data.list.find(p=>p.id===data.cur)||null;
const keep=()=>LS.set("clock_players",JSON.stringify(data));

const TX={
 who:{en:"Who is playing?",ru:"Кто играет?",sw:"Nani anacheza?"},
 make:{en:"New player",ru:"Новый игрок",sw:"Mchezaji mpya"},
 edit:{en:"My name and picture",ru:"Моё имя и картинка",sw:"Jina na picha yangu"},
 name:{en:"Name",ru:"Имя",sw:"Jina"},
 pic:{en:"Choose a picture",ru:"Выбери картинку",sw:"Chagua picha"},
 ok:{en:"Done ▶",ru:"Готово ▶",sw:"Tayari ▶"},
 back:{en:"◀ Back",ru:"◀ Назад",sw:"◀ Rudi"},
 old:{en:"The lessons already done on this phone will belong to this player.",ru:"Уроки, уже пройденные на этом телефоне, достанутся этому игроку.",sw:"Masomo yaliyokwisha fanyika kwenye simu hii yatakuwa ya mchezaji huyu."}};

/* четыре аватарки: девочка и мальчик, светлые и тёмные */
const AV={
 g1:{girl:1,skin:"#ffd7b0",hair:"#f2b93b",shirt:"#f7866b"},
 g2:{girl:1,skin:"#a8653c",hair:"#33201a",shirt:"#ffc22e"},
 b1:{girl:0,skin:"#ffd0a3",hair:"#e59a2f",shirt:"#3f7fc4"},
 b2:{girl:0,skin:"#935634",hair:"#261712",shirt:"#2f9e7a"}};
function avatar(k){
  const a=AV[k]||AV.g1,ink="#10302f",o=`stroke="${ink}" stroke-width="3" stroke-linejoin="round"`;
  const back=a.girl?(k==="g2"
    ?`<circle cx="20" cy="26" r="15" fill="${a.hair}" ${o}/><circle cx="80" cy="26" r="15" fill="${a.hair}" ${o}/>`
    :`<path d="M18 48C14 12 86 12 82 48L88 82Q74 86 68 74L32 74Q26 86 12 82Z" fill="${a.hair}" ${o}/>`):"";
  const top=a.girl
    ?`<path d="M22 52C16 10 84 10 78 52C70 44 66 34 62 28C52 40 36 44 22 52Z" fill="${a.hair}" ${o}/>`+(k==="g2"?`<circle cx="29" cy="30" r="5" fill="#ffd25a" ${o}/><circle cx="71" cy="30" r="5" fill="#ffd25a" ${o}/>`:`<circle cx="70" cy="28" r="6" fill="#f7866b" ${o}/>`)
    :(k==="b2"
      ?`<path d="M22 46C18 8 82 8 78 46Q72 30 62 30Q50 26 38 30Q28 30 22 46Z" fill="${a.hair}" ${o}/>`
      :`<path d="M22 50C12 22 38 10 48 16Q58 6 66 17Q86 18 78 50Q72 36 66 32Q52 40 38 31Q34 40 22 50Z" fill="${a.hair}" ${o}/>`);
  const s=document.createElementNS("http://www.w3.org/2000/svg","svg");
  s.setAttribute("viewBox","0 0 100 100");s.setAttribute("class","ava");s.setAttribute("aria-hidden","true");
  s.innerHTML=`${back}<path d="M18 100Q22 76 50 76Q78 76 82 100Z" fill="${a.shirt}" ${o}/>
  <circle cx="22" cy="52" r="7" fill="${a.skin}" ${o}/><circle cx="78" cy="52" r="7" fill="${a.skin}" ${o}/>
  <ellipse cx="50" cy="50" rx="28" ry="30" fill="${a.skin}" ${o}/>${top}
  <ellipse cx="39" cy="53" rx="4.5" ry="5.5" fill="${ink}"/><ellipse cx="61" cy="53" rx="4.5" ry="5.5" fill="${ink}"/>
  <circle cx="40.5" cy="51" r="1.6" fill="#fff"/><circle cx="62.5" cy="51" r="1.6" fill="#fff"/>
  <path d="M39 66Q50 75 61 66" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
  return s;
}

const L=o=>o[s.main]||o.en;
function show(nodes,redo){
  stopAnims();$("dots").style.display="none";$("screen").classList.remove("first");
  $("screen").replaceChildren(langBar(redo),...nodes);window.scrollTo(0,0);
}
const enter=()=>{try{sessionStorage.setItem("clock_picked","1")}catch(e){}location.reload()};
const pickBtn=(cls,kids,fn)=>{const b=el("button",{type:"button",className:cls},...kids);b.onclick=fn;return b};

function chooser(){
  show([hero(L(TX.who)),
    el("div",{className:"grid"},
      ...data.list.map(p=>pickBtn("choice player"+(p.id===data.cur?" mine":""),[avatar(p.av),el("span",{textContent:p.name})],()=>{data.cur=p.id;keep();enter()})),
      pickBtn("choice player add",[el("b",{textContent:"＋"}),el("span",{textContent:L(TX.make)})],()=>form(null))),
    current()?pickBtn("back",[L(TX.edit)],()=>form(current())):null].filter(Boolean),chooser);
}
/* p — кого правим; null — новый игрок. draft переживает смену языка. */
function form(p,draft){
  const first=!data.list.length, d=draft||{name:p?p.name:(first?LS.get("clock_name")||"":""),av:p?p.av:null};
  const inp=el("input",{type:"text",className:"dipname pname",maxLength:24,value:d.name,placeholder:L(TX.name),"aria-label":L(TX.name)});
  const ok=pickBtn("go",[L(TX.ok)],()=>{
    if(p){p.name=d.name.trim();p.av=d.av}
    else{const id=first?0:Math.max(...data.list.map(x=>x.id))+1;data.list.push({id,name:d.name.trim(),av:d.av});data.cur=id}
    keep();enter()});
  const check=()=>ok.disabled=!(d.name.trim()&&d.av);
  inp.oninput=()=>{d.name=inp.value;check()};
  const pics=el("div",{className:"grid"},...Object.keys(AV).map(k=>{
    const b=pickBtn("choice player",[avatar(k)],()=>{d.av=k;[...pics.children].forEach(c=>c.setAttribute("aria-pressed",c===b));check()});
    b.setAttribute("aria-pressed",d.av===k);b.setAttribute("aria-label",k);return b}));
  check();
  show([hero(L(p?TX.edit:TX.make)),
    first&&LS.get("clock_progress2")?el("p",{className:"note",textContent:L(TX.old)}):null,
    inp,el("h2",{textContent:L(TX.pic)}),pics,ok,
    first?null:pickBtn("back",[L(TX.back)],chooser)].filter(Boolean),()=>form(p,d));
}
/* кнопка «кто играет» наверху главных экранов */
function chip(){
  const p=current();if(!p)return null;
  return pickBtn("chip",[avatar(p.av),el("span",{textContent:p.name}),el("small",{textContent:"▾"})],chooser);
}
/* при открытии: нет игроков — создать, несколько — спросить, кто играет */
function gate(){
  try{localStorage.setItem("clock_test","1");localStorage.removeItem("clock_test")}catch(e){return false}
  if(!current()){data.list.length?chooser():form(null);return true}
  let picked=false;try{picked=!!sessionStorage.getItem("clock_picked")}catch(e){}
  if(!picked){chooser();return true}
  return false;
}
return {key,current,chip,gate};
})();
/* личное хранилище текущего игрока */
const PS={get:k=>LS.get(Players.key(k)),set:(k,v)=>LS.set(Players.key(k),v)};
