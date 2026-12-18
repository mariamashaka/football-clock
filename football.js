"use strict";
/* Скин «Футбол». Каждая тема = один матч. Каждый ответ = удар: верно — гол, неверно — вратарь ловит.
   Игрок (мальчик или девочка) надевает форму выбранной команды: форма перекрашивается в коде,
   по трём ключевым цветам на рисунках (зелёная майка, синие шорты, жёлтые гетры).
   Названия команд на суахили — мои, носитель языка их ещё не проверял. */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const lang=()=>Clock.setup().main||"ru";
const tx=o=>typeof o==="string"?o:(o[lang()]||o.ru||o.en||"");
const K=(shirt,shorts,socks)=>({shirt,shorts,socks});

/* ---- команды ---- */
const TEAMS={
 simba:{n:T3("Симба","Simba","Simba"),k:K("#d81f26","#ffffff","#d81f26")},
 yanga:{n:T3("Янга","Yanga","Yanga"),k:K("#ffd500","#0b7a3b","#0b7a3b")},
 spartak:{n:T3("Спартак","Spartak","Spartak"),k:K("#d4202b","#ffffff","#d4202b")},
 cska:{n:T3("ЦСКА","CSKA","CSKA"),k:K("#1c4f9c","#c8102e","#1c4f9c")},
 galaxy:{n:T3("Гэлакси","LA Galaxy","LA Galaxy"),k:K("#ffffff","#0b2a5b","#ffffff")},
 miami:{n:T3("Интер Майами","Inter Miami","Inter Miami"),k:K("#f7b5cd","#222222","#f7b5cd")},
 real:{n:T3("Реал Мадрид","Real Madrid","Real Madrid"),k:K("#ffffff","#ffffff","#ffffff")},
 barca:{n:T3("Барселона","Barcelona","Barcelona"),k:K("#a50044","#004d98","#a50044")},
 kenya:{n:T3("Кения","Kenya","Kenya"),k:K("#bb1e23","#ffffff","#bb1e23")},
 uganda:{n:T3("Уганда","Uganda","Uganda"),k:K("#fcdc04","#161616","#fcdc04")},
 brazil:{n:T3("Бразилия","Brazil","Brazil"),k:K("#ffdf00","#1b4da8","#ffffff")},
 argentina:{n:T3("Аргентина","Argentina","Ajentina"),k:K("#75aadb","#161616","#ffffff")},
 england:{n:T3("Англия","England","Uingereza"),k:K("#c8102e","#ffffff","#c8102e")},
 germany:{n:T3("Германия","Germany","Ujerumani"),k:K("#ffffff","#161616","#ffffff")},
 france:{n:T3("Франция","France","Ufaransa"),k:K("#1b3a8c","#ffffff","#d2232a")},
 spain:{n:T3("Испания","Spain","Uhispania"),k:K("#c8102e","#1b2a5b","#1b2a5b")},
 nigeria:{n:T3("Нигерия","Nigeria","Nigeria"),k:K("#0e9f46","#ffffff","#0e9f46")},
 ghana:{n:T3("Гана","Ghana","Ghana"),k:K("#fcd116","#006b3f","#ce1126")},
 japan:{n:T3("Япония","Japan","Japani"),k:K("#1e4fa3","#ffffff","#1e4fa3")},
 korea:{n:T3("Южная Корея","South Korea","Korea Kusini"),k:K("#cd2e3a","#161616","#cd2e3a")},
 russia:{n:T3("Россия","Russia","Urusi"),k:K("#d52b1e","#ffffff","#0039a6")},
 tanzania:{n:T3("Танзания","Tanzania","Tanzania"),k:K("#1eb53a","#00a3dd","#1eb53a")},
 italy:{n:T3("Италия","Italy","Italia"),k:K("#1e56b0","#ffffff","#1e56b0")},
 netherlands:{n:T3("Нидерланды","Netherlands","Uholanzi"),k:K("#f36c21","#ffffff","#f36c21")},
 senegal:{n:T3("Сенегал","Senegal","Senegali"),k:K("#ffffff","#00853f","#fdef42")},
 cameroon:{n:T3("Камерун","Cameroon","Kamerun"),k:K("#007a5e","#ce1126","#fcd116")},
 portugal:{n:T3("Португалия","Portugal","Ureno"),k:K("#c8102e","#006600","#c8102e")},
 mexico:{n:T3("Мексика","Mexico","Meksiko"),k:K("#006847","#ffffff","#ce1126")}
};
/* первый матч зависит от страны, остальные у всех одинаковые */
const CLUB={tz:["simba","yanga"],ru:["spartak","cska"],us:["galaxy","miami"],eu:["real","barca"]};
const FIXED={2:["kenya","uganda"],3:["brazil","argentina"],4:["england","germany"],5:["italy","netherlands"],6:["france","spain"],
 7:["nigeria","ghana"],8:["senegal","cameroon"],9:["japan","korea"],10:["portugal","mexico"],11:["russia","tanzania"]};
const pair=n=>n===1?(CLUB[Clock.setup().place]||CLUB.tz):(FIXED[n]||CLUB.tz);
const nameOf=id=>tx(TEAMS[id].n);

/* ---- вступление к каждому матчу ---- */
const PRE={
 ru:[["Матч века!","{A} и {B} борются за победу. Помоги им своими правильными ответами."],
  ["Новый матч!","{A} встречается с {B}. Каждый твой верный ответ — гол."],
  ["Большая игра!","{A} против {B}. Забивай верными ответами."],
  ["Матч сезона!","{A} и {B} выходят на поле. Помоги своей команде победить."],
  ["Горячий матч!","{A} играет с {B}. Верные ответы приносят голы."],
  ["Матч за кубок!","{A} и {B} борются за кубок. Твои ответы решают всё."],
  ["Почти финал!","{A} и {B} уже на поле. Каждый гол важен."],
  ["Финал!","{A} и {B} играют за главный кубок. Ты решаешь, кто победит."]],
 en:[["The match of the century!","{A} and {B} are fighting for the win. Help them with your correct answers."],
  ["A new match!","{A} meets {B}. Every correct answer is a goal."],
  ["A big game!","{A} against {B}. Score with correct answers."],
  ["The match of the season!","{A} and {B} step onto the pitch. Help your team win."],
  ["A hot match!","{A} plays {B}. Correct answers bring goals."],
  ["The cup match!","{A} and {B} fight for the cup. Your answers decide everything."],
  ["Almost the final!","{A} and {B} are on the pitch. Every goal matters."],
  ["The final!","{A} and {B} play for the big cup. You decide who wins."]],
 sw:[["Mechi ya karne!","{A} na {B} zinapigania ushindi. Saidia kwa majibu sahihi."],
  ["Mechi mpya!","{A} inakutana na {B}. Kila jibu sahihi ni goli."],
  ["Mchezo mkubwa!","{A} dhidi ya {B}. Funga mabao kwa majibu sahihi."],
  ["Mechi ya msimu!","{A} na {B} zinaingia uwanjani. Saidia timu yako kushinda."],
  ["Mechi kali!","{A} inacheza na {B}. Majibu sahihi yanaleta mabao."],
  ["Mechi ya kombe!","{A} na {B} zinapigania kombe. Majibu yako yanaamua yote."],
  ["Karibu fainali!","{A} na {B} ziko uwanjani. Kila bao lina maana."],
  ["Fainali!","{A} na {B} zinacheza kwa kombe kubwa. Wewe unaamua nani anashinda."]]
};
const L10=o=>o[lang()]||o.ru;
const UI={
 pickTeam:T3("Выбери команду","Choose a team","Chagua timu"),
 pickWho:T3("Выбери игрока","Choose a player","Chagua mchezaji"),
 boy:T3("Мальчик","Boy","Mvulana"),girl:T3("Девочка","Girl","Msichana"),
 play:T3("Играть ▶","Play ▶","Cheza ▶"),back:T3("◀ К урокам","◀ Back to lessons","◀ Rudi kwenye masomo"),
 goal:T3("Гол!","Goal!","Goli!"),saved:T3("Сейв!","Saved!","Imeokolewa!"),
 match:T3("Счёт матча","Match score","Matokeo ya mechi"),
 full:T3("Финальный свисток!","Full time!","Mchezo umekwisha!"),
 win:T3("Победа!","Victory!","Ushindi!"),draw:T3("Ничья!","A draw!","Sare!"),lose:T3("Хорошая игра!","Good game!","Mchezo mzuri!")
};

/* ---- память: команда, игрок, счёт по урокам ---- */
let store={};try{store=JSON.parse(localStorage.getItem("clock_match"))||{}}catch(e){}
const save=()=>{try{localStorage.setItem("clock_match",JSON.stringify(store))}catch(e){}};
const on=()=>(Clock.setup().skin||"")==="football";
const themeOf=L=>parseInt(L.id,10);
const rec=n=>{const m=store[n];return m&&pair(n).includes(m.team)?m:null};
const lastWho=()=>{for(const k in store)if(store[k]&&store[k].who)return store[k].who;return "boy"};
function ensure(n){let m=rec(n);if(!m){m=store[n]={team:pair(n)[0],who:lastWho(),sc:{}};save()}return m}
/* счёт матча: свои голы = верные ответы, голы соперника = неверные; считается по последней попытке каждого урока */
function score(n,except){const m=ensure(n);let me=0,op=0;
  for(const id in m.sc){if(id===except)continue;const [g,t]=m.sc[id];me+=g;op+=t-g}
  return {me,op}}
const needsPick=n=>on()&&!rec(n);

/* ---- рисунки игроков и перекраска формы ---- */
const POSE={stand:1,run:2,kick:3,joy:4,sad:5};
const imgs={},cache={};
const loadImg=src=>imgs[src]||(imgs[src]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src}));
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function recolor(px,kit){
  const d=px.data,S=hex(kit.shirt),P=hex(kit.shorts),Q=hex(kit.socks);
  for(let i=0;i<d.length;i+=4){
    if(!d[i+3])continue;
    const r=d[i],g=d[i+1],b=d[i+2],mx=Math.max(r,g,b),dl=mx-Math.min(r,g,b);
    if(dl<40)continue;
    const s=dl/mx,v=mx/255;if(s<.45||v<.12)continue;
    let h=mx===r?((g-b)/dl)%6:mx===g?(b-r)/dl+2:(r-g)/dl+4;h*=60;if(h<0)h+=360;
    let t=null;
    if(h>=80&&h<=165)t=S;else if(h>=200&&h<=270)t=P;else if(h>=46&&h<=72&&s>.6)t=Q;
    if(!t)continue;
    const w=Math.min(1,(s-.45)/.25);
    d[i]=r+(t[0]*v-r)*w;d[i+1]=g+(t[1]*v-g)*w;d[i+2]=b+(t[2]*v-b)*w;
  }
}
const base=(who,pose)=>`assets/fb/${who}-${POSE[pose]}.png`;
function sprite(who,pose,team){
  const key=`${who}-${pose}-${team}`;
  if(cache[key])return Promise.resolve(cache[key]);
  return loadImg(base(who,pose)).then(img=>{
    let url=img.src;
    try{const c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;
      const x=c.getContext("2d");x.drawImage(img,0,0);const px=x.getImageData(0,0,c.width,c.height);
      recolor(px,TEAMS[team].k);x.putImageData(px,0,0);url=c.toDataURL()}catch(e){}
    return cache[key]=url;
  }).catch(()=>base(who,pose));
}
/* картинка игрока: сразу, если уже готова, иначе подставится, когда перекрасится */
function man(who,pose,team,cls){
  const i=el("img",{className:"fbman "+(cls||""),alt:"",draggable:false});
  const key=`${who}-${pose}-${team}`;
  if(cache[key])i.src=cache[key];else{i.style.visibility="hidden";sprite(who,pose,team).then(u=>{i.src=u;i.style.visibility=""})}
  i.setPose=(p,t)=>{const k=`${who}-${p}-${t||team}`;if(cache[k])i.src=cache[k];else sprite(who,p,t||team).then(u=>{i.src=u})};
  return i;
}
const warm=(who,team)=>Promise.all(Object.keys(POSE).map(p=>sprite(who,p,team)));


/* ---- крик «Гол!»: сначала запись assets/audio/cheer.mp3 (ликование), если она есть; иначе шум трибун и растянутый голос ---- */
let actx=null;
function crowd(){
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    const c=actx,len=Math.floor(c.sampleRate*1.6),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    const src=c.createBufferSource();src.buffer=buf;
    const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1400;bp.Q.value=.6;
    const g=c.createGain();g.gain.setValueAtTime(0,c.currentTime);
    g.gain.linearRampToValueAtTime(.55,c.currentTime+.18);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+1.6);
    src.connect(bp);bp.connect(g);g.connect(c.destination);src.start();
  }catch(e){}
}
function voice(word){
  if(!("speechSynthesis" in window))return;
  try{const u=new SpeechSynthesisUtterance(word);u.lang={ru:"ru-RU",en:"en-US",sw:"sw-TZ"}[lang()]||"en-US";
    u.pitch=1.7;u.rate=.65;u.volume=1;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}
}
function cheer(){
  if(Lessons.muted&&Lessons.muted())return;
  const word={ru:"Гоооол!",en:"Gooooal!",sw:"Gooooli!"}[lang()]||"Goal!";
  const fallback=()=>{crowd();voice(word)};
  try{
    const a=new Audio("assets/audio/cheer.mp3");a.volume=1;
    a.onerror=fallback;
    const r=a.play();if(r&&r.catch)r.catch(fallback);
  }catch(e){fallback()}
}

function groan(){
  if(Lessons.muted&&Lessons.muted())return;
  try{const a=new Audio("assets/audio/miss.mp3");a.volume=1;const r=a.play();if(r&&r.catch)r.catch(()=>{})}catch(e){}
}

/* ---- табло ---- */
function board(a,b,me,op){
  const dot=id=>el("i",{className:"kdot",style:`background:${TEAMS[id].k.shirt}`});
  return el("div",{className:"sb"},dot(a),el("span",{className:"tn",textContent:nameOf(a)}),
    el("b",{className:"sc",textContent:`${me} : ${op}`}),el("span",{className:"tn",textContent:nameOf(b)}),dot(b));
}

/* ---- поле с ударом: ставится наверх упражнения ---- */
function strip(th,li,res){
  const L=th.lessons[li],n=themeOf(L),m=ensure(n),mine=m.team,[p,q]=pair(n),opp=mine===p?q:p;
  const b0=score(n,L.id);
  let me=b0.me+res.filter(Boolean).length,op=b0.op+res.filter(x=>!x).length;
  const kw=m.who==="boy"?"girl":"boy";
  const player=man(m.who,"stand",mine,"pl"),keeper=man(kw,"stand",opp,"kp");
  const ball=el("img",{className:"fbball",src:"assets/ball.png",alt:"",draggable:false});
  const net=el("div",{className:"net"});
  const msg=el("div",{className:"gmsg"});
  let sb=board(mine,opp,me,op);
  const w=el("div",{className:"pitch"},el("div",{className:"grass"}),net,keeper,player,ball,msg,sb);
  warm(m.who,mine);warm(kw,opp);
  const pop=(txt,good)=>{msg.textContent=txt;msg.className="gmsg "+(good?"g":"s");
    msg.animate([{transform:"scale(.3)",opacity:0},{transform:"scale(1.15)",opacity:1,offset:.3},{transform:"scale(1)",opacity:1,offset:.75},{transform:"scale(1)",opacity:0}],{duration:1300,fill:"forwards"})};
  const api={el:w,shot(ok){
    if(api.busy)return;api.busy=true;
    if(ok)me++;else op++;
    const go=(ms,f)=>setTimeout(()=>{if(w.isConnected)f()},ms);
    player.setPose("run");
    ball.animate([{left:"20%",bottom:"10px"},{left:"20%",bottom:"10px"}],{duration:1,fill:"forwards"});
    go(170,()=>{
      player.setPose("kick");
      const hi=26+Math.random()*34,side=Math.random()<.5?-1:1;
      if(ok){
        ball.animate([{left:"20%",bottom:"12px"},{left:"58%",bottom:(hi+30)+"px",offset:.55},{left:"90%",bottom:hi+"px"}],{duration:520,easing:"ease-out",fill:"forwards"});
        keeper.animate([{transform:"translate(0,0)"},{transform:`translate(${-14}px,${side*0}px) rotate(-8deg)`}],{duration:500,fill:"forwards"});
        go(420,()=>{keeper.setPose("sad");net.classList.add("hit");pop(L10(UI.goal),true);cheer()});
      }else{
        ball.animate([{left:"20%",bottom:"12px"},{left:"58%",bottom:"52px",offset:.55},{left:"78%",bottom:"36px"},{left:"77%",bottom:"10px"}],{duration:640,easing:"ease-out",fill:"forwards"});
        go(430,()=>{keeper.setPose("joy");pop(L10(UI.saved),false);groan()});
      }
    });
    go(640,()=>{player.setPose(ok?"joy":"sad");sb.querySelector(".sc").textContent=`${me} : ${op}`;sb.classList.remove("bump");void sb.offsetWidth;sb.classList.add("bump")});
  }};
  return api;
}

/* ---- экран выбора команды и игрока (в начале каждой темы) ---- */
function pick(n,then){
  const [a,b]=pair(n);const m=rec(n);
  let team=m?m.team:a,who=m?m.who:lastWho();
  const draw=()=>{
    const pre=PRE[lang()||"ru"]||PRE.ru,t=pre[n>=11?7:(n-1)%7]||pre[0];
    const A=nameOf(a),B=nameOf(b),text=t[1].replace("{A}",A).replace("{B}",B);
    const card=(id)=>{const i=man(who,"stand",id,"pv");
      const c=el("button",{type:"button",className:"fbcard"+(team===id?" sel":""),"aria-pressed":team===id},i,el("span",{textContent:nameOf(id)}));
      c.onclick=()=>{team=id;draw()};return c};
    const wcard=(w)=>{const i=man(w,"stand",team,"pv");
      const c=el("button",{type:"button",className:"fbcard"+(who===w?" sel":""),"aria-pressed":who===w},i,el("span",{textContent:L10(UI[w])}));
      c.onclick=()=>{who=w;draw()};return c};
    const go=el("button",{type:"button",className:"go",textContent:L10(UI.play)});
    go.onclick=()=>{const old=store[n]&&store[n].sc?store[n].sc:{};store[n]={team,who,sc:old};save();then()};
    const bk=el("button",{type:"button",className:"back",textContent:L10(UI.back)});bk.onclick=()=>Lessons.trail();
    Lessons.put([el("div",{className:"hero fbhero"},el("h1",{textContent:t[0]}),el("p",{textContent:text})),
      el("h3",{className:"center fbh",textContent:L10(UI.pickTeam)}),el("div",{className:"fbrow"},card(a),card(b)),
      el("h3",{className:"center fbh",textContent:L10(UI.pickWho)}),el("div",{className:"fbrow"},wcard("boy"),wcard("girl")),
      go,bk],draw);
    if(!draw.said){draw.said=1;Lessons.say(t[0]+" "+text)}
  };
  draw();
}

/* ---- итог урока: счёт матча; в конце темы — финальный свисток ---- */
function record(th,li,correct,total){
  const L=th.lessons[li],n=themeOf(L),m=ensure(n);m.sc[L.id]=[correct,total];save();
}
function resultBits(th,li,pass,isLast){
  const L=th.lessons[li],n=themeOf(L),m=ensure(n),[p,q]=pair(n),opp=m.team===p?q:p;
  const s=score(n),out=[];
  out.push(man(m.who,pass?"joy":"sad",m.team,"big"));
  out.push(el("div",{className:"matchtitle",textContent:L10(UI.match)}));
  out.push(board(m.team,opp,s.me,s.op));
  if(pass&&isLast){
    out.push(el("div",{className:"fullt"},el("div",{className:"cup",textContent:"🏆"}),
      el("b",{textContent:L10(UI.full)+" "+L10(s.me>s.op?UI.win:s.me===s.op?UI.draw:UI.lose)})));
  }
  return out;
}

window.Football={on,needsPick,pick,strip,record,resultBits};
})();
