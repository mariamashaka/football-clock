"use strict";
/* Движок уроков: тропинка тем, объяснение, 10 заданий, результат, «покрути сам».
   Сами темы лежат в theme1.js, theme2.js ... и регистрируются в window.THEME_DATA. */
window.THEME_DATA=window.THEME_DATA||{};
const Lessons=(()=>{
const PASS=8;
const THEMES=[
 {n:1,ru:"Часы и стрелки",en:"The clock and its hands",sw:"Saa na akrabu zake"},
 {n:2,ru:"Ровно час",en:"On the hour",sw:"Saa kamili"},
 {n:3,ru:"Минуты",en:"Minutes",sw:"Dakika"},
 {n:4,ru:"Половина и четверти",en:"Half and quarters",sw:"Nusu na robo"},
 {n:5,ru:"Цифровые и стрелочные часы",en:"Digital and analog clocks",sw:"Saa za dijitali na za akrabu"},
 {n:6,ru:"24 часа",en:"24 hours",sw:"Saa 24",need:"24"},
 {n:7,ru:"Суахилийское время",en:"Swahili time",sw:"Saa za Kiswahili",need:"sw"},
 {n:8,ru:"Суахили ↔ европейское время",en:"Swahili ↔ European time",sw:"Saa za Kiswahili ↔ za Kizungu",need:"sw"},
 {n:9,ru:"Три системы вместе",en:"Three systems together",sw:"Mifumo mitatu pamoja",min2:true},
 {n:10,ru:"Разные циферблаты",en:"Different clock faces",sw:"Nyuso tofauti za saa"},
 {n:11,ru:"Мастер",en:"Master",sw:"Bingwa"}];
const U={
 lessons:{ru:"Уроки",en:"Lessons",sw:"Masomo"},soon:{ru:"скоро",en:"coming soon",sw:"inakuja"},
 settings:{ru:"⚙ Настройки",en:"⚙ Settings",sw:"⚙ Mipangilio"},
 next:{ru:"Дальше ▶",en:"Next ▶",sw:"Endelea ▶"},back:{ru:"◀ Назад",en:"◀ Back",sw:"◀ Rudi"},
 toEx:{ru:"К заданиям ▶",en:"Start the tasks ▶",sw:"Kwenye mazoezi ▶"},
 listen:{ru:"Послушать",en:"Listen",sw:"Sikiliza"},
 ok:{ru:"Верно!",en:"Correct!",sw:"Sahihi!"},no:{ru:"Не совсем.",en:"Not quite.",sw:"Si sawa kabisa."},rightIs:{ru:"Правильно:",en:"Correct:",sw:"Jibu sahihi:"},
 task:{ru:"Задание",en:"Task",sw:"Zoezi"},
 passT:{ru:"Урок пройден!",en:"Lesson complete!",sw:"Umemaliza somo!"},failT:{ru:"Почти! Попробуем ещё раз.",en:"Almost! Let's try again.",sw:"Karibu! Jaribu tena."},
 of:{ru:"из",en:"out of",sw:"kati ya"},need:{ru:"Нужно верных ответов:",en:"Correct answers needed:",sw:"Majibu sahihi yanayohitajika:"},
 play:{ru:"Покрути сам ▶",en:"Play with it ▶",sw:"Cheza mwenyewe ▶"},again:{ru:"Ещё раз",en:"Try again",sw:"Jaribu tena"},
 reread:{ru:"Послушать объяснение ещё раз",en:"Hear the lesson again",sw:"Sikiliza somo tena"},toLessons:{ru:"К урокам",en:"Back to lessons",sw:"Kwenye masomo"},
 ready:{ru:"Готово",en:"Done",sw:"Tayari"},done:{ru:"Готово ▶",en:"Done ▶",sw:"Tayari ▶"},freeT:{ru:"Покрути сам",en:"Play with it",sw:"Cheza mwenyewe"},exit:{ru:"К урокам",en:"To lessons",sw:"Kwenye masomo"}};
const lang=()=>Clock.setup().main||"ru";
const ui=o=>o[lang()]||o.en||o.ru;
const tx=o=>o==null?"":typeof o==="string"?o:(o[lang()]||o.ru||o.en||"");
const DATA=()=>window.THEME_DATA;

/* ---- прогресс ---- */
let prog={};try{prog=JSON.parse(localStorage.getItem("clock_progress2"))||{}}catch(e){}
const saveProg=()=>{try{localStorage.setItem("clock_progress2",JSON.stringify(prog))}catch(e){}};
const done=id=>!!(prog[id]&&prog[id].done);

/* ---- голос (читает вслух встроенным голосом устройства) ---- */
let mute=false;try{mute=localStorage.getItem("clock_mute")==="1"}catch(e){}
const canSay="speechSynthesis" in window;
function speak(text){
  if(!canSay||!text)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);
    u.lang={ru:"ru-RU",en:"en-US",sw:"sw-TZ"}[lang()]||"en-US";u.rate=.9;speechSynthesis.speak(u)}catch(e){}
}
const say=t=>{if(!mute)speak(t)};
const hush=()=>{if(canSay)try{speechSynthesis.cancel()}catch(e){}};

/* ---- показ экрана ---- */
let redo=null;
function put(nodes,r){
  if(r)redo=r;
  hush();stopAnims();nodes=[langBar(()=>redo&&redo()),...nodes];$("dots").style.display="none";$("screen").classList.remove("first");
  $("screen").replaceChildren(...nodes);
  const sc=$("screen");sc.classList.remove("enter");void sc.offsetWidth;sc.classList.add("enter");window.scrollTo(0,0);
}
const shuffle=a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
const plain=(f,cls)=>{const b=el("button",{type:"button",className:cls},...[].concat(f.k));b.onclick=f.fn;return b};

/* ---- картинки: {img}, {sky:час}, {emoji}, {big}, {fn}, массив, подпись cap ---- */
function pic(p,cls=""){
  if(Array.isArray(p))return el("div",{className:"pics "+cls},...p.map(x=>pic(x,cls)));
  const w=el("figure",{className:"pic "+cls});
  if(p.img)w.append(el("img",{src:p.img,alt:""}));
  else if(p.sky!=null){const d=el("div",{className:"skybox"});d.innerHTML=skySVG(p.sky);w.append(d)}
  else if(p.emoji)w.append(el("div",{className:"emo",textContent:p.emoji,"aria-hidden":"true"}));
  else if(p.big)w.append(el("div",{className:"bigtxt",textContent:p.big}));
  else if(p.clock)w.append(makeClock(p.clock).el);
  else if(p.digital)w.append(el("div",{className:"lcd",textContent:p.digital}));
  else if(p.fn)w.append(p.fn());
  if(p.cap)w.append(el("figcaption",{textContent:tx(p.cap)}));
  return w;
}

/* ---- верхняя полоска ---- */
function bar(prog_,total){
  const dots=el("div",{className:"pd"});
  if(total)for(let i=0;i<total;i++)dots.append(el("i",{className:i<prog_?"on":i===prog_?"now":""}));
  const x=el("button",{type:"button",className:"xbtn","aria-label":ui(U.exit),textContent:"✕"});x.onclick=()=>{hush();trail()};
  const parts=[x,dots];
  if(canSay){const m=el("button",{type:"button",className:"xbtn",textContent:mute?"🔇":"🔊","aria-label":"sound"});
    m.onclick=()=>{mute=!mute;try{localStorage.setItem("clock_mute",mute?"1":"0")}catch(e){}if(mute)hush();m.textContent=mute?"🔇":"🔊"};parts.push(m)}
  return el("div",{className:"bar"},...parts);
}
function sayBtn(text){
  if(!canSay)return null;
  const b=el("button",{type:"button",className:"say","aria-label":ui(U.listen),textContent:"🔊"});
  b.onclick=()=>speak(text);return b;
}

/* ---- тропинка ---- */
function foldGet(){try{return JSON.parse(localStorage.getItem("clock_fold"))||{}}catch(e){return{}}}
const SK=()=>{const F=window.Football,G=window.Garden;return F&&F.on()?F:G&&G.on()?G:null};
function trail(){
  redo=trail;
  const out=[],sk=Clock.setup().skin;
  const hero=el("div",{className:"hero"},el("h1",{textContent:ui(U.lessons)}));
  out.push(hero);
  const sys=Clock.setup().sys,vis=THEMES.filter(t=>!(t.need&&!sys.includes(t.need))&&!(t.min2&&sys.length<2)&&!(DATA()[t.n]&&DATA()[t.n].lessons.length===0));
  vis.forEach((t,vi)=>{
    const th=DATA()[t.n],prev=vi?DATA()[vis[vi-1].n]:null;
    const open=th&&(vi===0||(prev&&prev.lessons.every(l=>done(l.id))));
    const name=tx(t);
    if(!th||!open){out.push(el("div",{className:"theme lock"},el("span",{className:"tn",textContent:t.n}),el("span",{className:"tt",textContent:name}),el("small",{textContent:th?"🔒":ui(U.soon)})));return}
    const nd=th.lessons.filter(l=>done(l.id)).length,all=nd===th.lessons.length;
    const fold=foldGet(),folded=t.n in fold?fold[t.n]:all;
    const hd=el("button",{type:"button",className:"theme open"+(folded?" folded":""),"aria-expanded":String(!folded)},el("span",{className:"tn",textContent:t.n}),el("span",{className:"tt",textContent:name}),el("small",{textContent:`${nd}/${th.lessons.length}`}),el("span",{className:"chev",textContent:"▾","aria-hidden":"true"}));
    hd.onclick=()=>{const f=foldGet();f[t.n]=!folded;try{localStorage.setItem("clock_fold",JSON.stringify(f))}catch(e){}trail()};
    out.push(hd);
    if(folded)return;
    th.lessons.forEach((L,i)=>{
      const ok=i===0||done(th.lessons[i-1].id),dn=done(L.id);
      const b=el("button",{type:"button",className:"lesson"+(dn?" done":"")+(ok&&!dn?" cur":""),disabled:!ok},
        el("span",{className:"lc",textContent:dn?"✓":ok?"▶":"🔒"}),
        el("span",{className:"lt"},el("b",{textContent:L.id+"  "+tx(L.title)}),dn&&prog[L.id].best!=null?el("small",{textContent:`⭐ ${prog[L.id].best}/10`}):null));
      b.onclick=()=>{const FB=SK();if(FB&&FB.needsPick(parseInt(L.id,10)))FB.pick(parseInt(L.id,10),()=>intro(th,i,0));else intro(th,i,0)};out.push(b);
    });
  });
  const st=el("button",{type:"button",className:"back",textContent:ui(U.settings)});st.onclick=()=>Clock.settings();
  out.push(st);
  put(out);
}

/* ---- объяснение ---- */
function intro(th,li,k){
  redo=()=>intro(th,li,k);
  const L=th.lessons[li],S=L.intro[k],last=k===L.intro.length-1,text=tx(S.text);
  const stage=el("div",{className:"stage"},pic(S.pic),el("div",{className:"say-row"},sayBtn(text),el("p",{className:"big",textContent:text})));
  const nx=el("button",{type:"button",className:"go",textContent:ui(last?U.toEx:U.next)});
  nx.onclick=()=>last?runEx(th,li,0,[]):intro(th,li,k+1);
  const out=[bar(k,L.intro.length),el("h2",{className:"center",textContent:L.id+"  "+tx(L.title)}),stage,nx];
  if(k>0){const bk=el("button",{type:"button",className:"back",textContent:ui(U.back)});bk.onclick=()=>intro(th,li,k-1);out.push(bk)}
  put(out);say(text);
}

/* ---- задания ---- */
function runEx(th,li,i,res){
  redo=()=>runEx(th,li,i,res);
  const L=th.lessons[li],E=L.ex[i],n=L.ex.length,q=tx(E.q);
  const SKm=SK(),FB=SKm?SKm.strip(th,li,res):null;
  const head=FB?[FB.el,bar(i,n)]:[bar(i,n),el("div",{className:"stars"},...res.map(r=>el("i",{className:r?"y":"n",textContent:r?"⭐":"·"})))];
  const qbox=el("div",{className:"stage q"},E.pic?pic(E.pic):null,el("div",{className:"say-row"},sayBtn(q),el("p",{className:"big",textContent:q})));
  const fb=el("div",{className:"fb",hidden:true}),nx=el("button",{type:"button",className:"go",textContent:ui(U.next),hidden:true});
  const fin=ok=>{
    const r=[...res,ok];
    if(FB)FB.shot(ok);
    fb.hidden=false;fb.className="fb "+(ok?"good":"bad");
    const ct=E.kind==="choice"?tx(E.opts[E.a].t):"";
    fb.textContent=ok?"⭐ "+ui(U.ok):ui(U.no)+(ct?" "+ui(U.rightIs)+" "+ct:"");
    nx.hidden=false;nx.onclick=()=>i+1<n?runEx(th,li,i+1,r):result(th,li,r);
    if(ok&&!still)fb.classList.add("pop");
    nx.scrollIntoView({block:"nearest",behavior:"smooth"});
  };
  let body;
  if(E.kind==="choice"){
    const opts=el("div",{className:"opts"+(E.opts.some(o=>o.pic)?" withpic":"")});
    const bs=E.opts.map((o,j)=>{
      const b=el("button",{type:"button",className:"opt"},o.pic?pic(o.pic,"sm"):null,o.t?el("span",{textContent:tx(o.t)}):null);
      b.onclick=()=>{bs.forEach((x,m)=>{x.disabled=true;if(m===E.a)x.classList.add("good")});if(j!==E.a)b.classList.add("bad");fin(j===E.a)};
      return b});
    opts.append(...bs);body=opts;
  }else if(E.kind==="tap"){
    const c=makeClock(E.clock);let lock=false;
    c.el.onclick=ev=>{if(lock)return;const p=ev.target.closest("[data-part]");if(!p)return;lock=true;c.hl([E.target]);fin(p.dataset.part===E.target)};
    body=el("div",{className:"stage"},c.el);
  }else if(E.kind==="set"){
    const c=makeClock(E.clock),tgt=(E.target%12)*30,ok_=el("button",{type:"button",className:"go",textContent:ui(U.ready)});
    c.drag({hands:[E.move],snap:{hour:30,minute:30}});
    ok_.onclick=()=>{ok_.hidden=true;c.el.classList.remove("grab");const cur=E.move==="minute"?c.ma:c.ha,ok=Math.abs(dAng(cur,tgt))<8;
      if(E.move==="minute")c.set(null,tgt);else c.set(tgt);c.hl([E.move==="minute"?"minute":"hour"]);fin(ok)};
    body=el("div",{className:"stage"},c.el,ok_);
  }else if(E.kind==="set2"){
    /* поставить время: двигаются E.move (часовая и/или минутная), проверка с допуском */
    const c=makeClock(E.clock),T=E.target,ok_=el("button",{type:"button",className:"go",textContent:ui(U.ready)});
    c.drag({hands:E.move,snap:{minute:E.snap||6},coupled:false});
    ok_.onclick=()=>{ok_.hidden=true;c.el.classList.remove("grab");
      const hA=(T.h%12)*30+T.m*.5,mA=T.m*6;
      const mOk=!E.move.includes("minute")||Math.abs(dAng(c.ma,mA))<=7,hOk=!E.move.includes("hour")||Math.abs(dAng(c.ha,hA)).valueOf()<=12;
      c.set(hA,mA);c.hl(["hour","minute"]);fin(mOk&&hOk)};
    body=el("div",{className:"stage"},c.el,ok_);
  }else if(E.kind==="drop"){
    const c=makeClock({...E.clock,slots:E.drop});let sel=null,bad=false,left=E.drop.length;
    const stage=el("div",{className:"stage"},c.el),tray=el("div",{className:"tray"});
    const place=(tok,n)=>{
      if(tok.n===n){c.fill(n);tok.b.hidden=true;sel=null;if(--left===0)fin(!bad)}
      else{bad=true;tok.b.classList.remove("shake");void tok.b.offsetWidth;tok.b.classList.add("shake");tok.b.classList.remove("sel");sel=null}};
    const toks=shuffle(E.drop).map(n=>{
      const b=el("button",{type:"button",className:"opt tok",textContent:String(n)}),tok={n,b};
      b.addEventListener("pointerdown",ev=>{
        ev.preventDefault();const x0=ev.clientX,y0=ev.clientY;let g=null;
        try{b.setPointerCapture(ev.pointerId)}catch(x){}
        const mv=m=>{if(!g&&Math.hypot(m.clientX-x0,m.clientY-y0)>8){g=el("div",{className:"ghost",textContent:String(n)});document.body.append(g)}
          if(g){g.style.left=m.clientX+"px";g.style.top=m.clientY+"px"}};
        const up=m=>{b.removeEventListener("pointermove",mv);b.removeEventListener("pointerup",up);b.removeEventListener("pointercancel",up);
          if(g){g.remove();const t=document.elementFromPoint(m.clientX,m.clientY),s=t&&t.closest&&t.closest("[data-slot]");if(s&&!s.classList.contains("filled"))place(tok,+s.dataset.slot)}
          else{if(sel&&sel!==tok)sel.b.classList.remove("sel");sel=sel===tok?null:tok;b.classList.toggle("sel",sel===tok)}};
        b.addEventListener("pointermove",mv);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);
      });
      return b});
    toks.forEach(b=>tray.append(b));
    c.el.addEventListener("click",ev=>{const s=ev.target.closest("[data-slot]");if(!s||!sel||s.classList.contains("filled"))return;place(sel,+s.dataset.slot)});
    body=el("div",{},stage,tray);
  }else{
    const cnt=E.items.length;let nxt=0,bad=false;
    const slots=E.items.map((_,j)=>el("div",{className:"slot",textContent:j+1}));
    let ord=[...E.items.keys()];if(cnt>1)while(ord.every((v,j)=>v===j))ord=shuffle(ord);else ord=shuffle(ord);
    const cards=ord.map(idx=>{
      const b=el("button",{type:"button",className:"opt card"},pic(E.items[idx].pic,"sm"),E.items[idx].t?el("span",{textContent:tx(E.items[idx].t)}):null);
      b.onclick=()=>{
        if(idx===nxt){slots[nxt].replaceChildren(pic(E.items[idx].pic,"sm"));slots[nxt].classList.add("filled");b.hidden=true;nxt++;if(nxt===cnt)fin(!bad)}
        else{bad=true;b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake")}};
      return b});
    body=el("div",{},el("div",{className:"slots"},...slots),el("div",{className:"cards",style:`display:grid;grid-template-columns:repeat(${cnt===4?2:cnt},1fr)`},...cards));
  }
  put([...head,qbox,body,fb,nx]);say(q);
}

/* ---- результат ---- */
function result(th,li,res){
  redo=()=>result(th,li,res);
  const L=th.lessons[li],n=res.filter(Boolean).length,pass=n>=PASS;
  if(pass){const p=prog[L.id]||{};prog[L.id]={done:true,best:Math.max(p.best||0,n)};saveProg()}
  const sk=Clock.setup().skin,FBon=SK();
  if(FBon)FBon.record(th,li,n,res.length);
  const isLast=li===th.lessons.length-1;
  const out=[el("div",{className:"hero res"},el("h1",{textContent:ui(pass?U.passT:U.failT)}),
    el("div",{className:"bigscore",textContent:`${n} ${ui(U.of)} ${res.length}`}),
    ...(FBon?FBon.resultBits(th,li,pass,isLast):[el("div",{className:"stars big"},...res.map(r=>el("i",{className:r?"y":"n",textContent:r?"⭐":"·"}))),pass?el("div",{className:"rew"},icon(sk||"classic")):null]),
    pass?null:el("p",{textContent:`${ui(U.need)} ${PASS}`}))];
  if(pass){
    if(L.id==="11.1")out.push(plain({k:"🏅 "+ui(DIP.h),fn:diploma},"go"));
    out.push(plain({k:ui(U.play),fn:()=>free(th,li)},"go"),plain({k:ui(U.toLessons),fn:trail},"back"));
  }else{
    out.push(plain({k:ui(U.again),fn:()=>runEx(th,li,0,[])},"go"),plain({k:ui(U.reread),fn:()=>intro(th,li,0)},"back"),plain({k:ui(U.toLessons),fn:trail},"back"));
  }
  put(out);
}


/* ---- диплом Мастера часов ---- */
const DIP={
 h:{ru:"Диплом",en:"Diploma",sw:"Cheti"},t:{ru:"Мастер часов",en:"Clock Master",sw:"Bingwa wa saa"},
 s:{ru:"умеет читать любые часы",en:"can read any clock",sw:"anaweza kusoma saa yoyote"},
 ph:{ru:"Твоё имя",en:"Your name",sw:"Jina lako"},
 tip:{ru:"Сделай снимок экрана и покажи всем!",en:"Take a screenshot and show everyone!",sw:"Piga picha ya skrini na uwaonyeshe wote!"},
 back:{ru:"К урокам",en:"To lessons",sw:"Kwenye masomo"}};
function diploma(){
  let nm="";try{nm=localStorage.getItem("clock_name")||""}catch(e){}
  const inp=el("input",{type:"text",className:"dipname",placeholder:ui(DIP.ph),maxLength:24,value:nm});
  inp.oninput=()=>{try{localStorage.setItem("clock_name",inp.value)}catch(e){}};
  const sys=Clock.setup().sys||[],sk=[];
  const card=el("div",{className:"dip"},
    el("div",{className:"dipconf","aria-hidden":"true",textContent:"🎉 ⭐ 🎊 ⭐ 🎉"}),
    el("div",{className:"dipcup","aria-hidden":"true",textContent:"🏆"}),
    el("div",{className:"diph",textContent:ui(DIP.h)}),
    inp,
    el("div",{className:"dips",textContent:ui(DIP.s)}),
    el("div",{className:"dipt",textContent:ui(DIP.t)}),
    el("div",{className:"dipd",textContent:new Date().toLocaleDateString()}));
  put([card,el("p",{className:"diptip",textContent:ui(DIP.tip)}),plain({k:ui(DIP.back),fn:trail},"back")]);
}

/* ---- «покрути сам» ---- */
function free(th,li){
  redo=()=>free(th,li);
  const L=th.lessons[li],host=el("div",{className:"free"});
  const out=[el("div",{className:"hero"},el("h1",{textContent:ui(U.freeT)}),L.freeHint?el("p",{textContent:tx(L.freeHint)}):null),host,plain({k:ui(U.done),fn:trail},"go")];
  put(out);
  if(L.free)L.free(host);
  if(L.freeHint)say(tx(L.freeHint));
}

return {result,diploma,trail,PASS,free,runEx,intro,speak,hush,tx,ui,put,say,muted:()=>mute};
})();
window.openTrail=Lessons.trail;
