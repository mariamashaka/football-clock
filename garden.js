"use strict";
/* Цветочный скин. Тема = один вид цветов, каждый урок = один цветок своего цвета.
   Правильный ответ = полив; каждые 2 верных ответа цветок переходит на новую стадию. Ошибка = тучка без дождя. */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const lang=()=>Clock.setup().main||"ru";
const L10=o=>o[lang()]||o.ru;
const still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const SP={1:"daisy",2:"sunflower",3:"tulip",4:"bluebell",5:"pansy",6:"rose",7:"poppy",8:"hibiscus",9:"daffodil",10:"lily",11:"orchid"};
/* названия видов во множественном числе; суахили не проверен носителем */
const NAME={daisy:T3("ромашки","daisies","maua ya daisy"),sunflower:T3("подсолнухи","sunflowers","alizeti"),tulip:T3("тюльпаны","tulips","maua ya tulip"),
  bluebell:T3("колокольчики","bluebells","maua ya bluebell"),rose:T3("розы","roses","waridi"),poppy:T3("маки","poppies","maua ya poppy"),
  hibiscus:T3("гибискусы","hibiscus flowers","maua ya hibiscus"),orchid:T3("орхидеи","orchids","maua ya orchid"),
  pansy:T3("анютины глазки","pansies","maua ya pansy"),daffodil:T3("нарциссы","daffodils","maua ya daffodil"),lily:T3("лилии","lilies","maua ya lily")};
const HUES=[355,25,205,265,320,170,140,45];
const UI={
 head:T3("Клумба","Flowerbed","Bustani ya maua"),
 pre:T3("Сегодня выращиваем {X}! Правильный ответ — полив: цветок растёт. Ошибка — тучка без дождя.","Today we grow {X}! A correct answer waters the flower and it grows. A mistake brings a cloud with no rain.","Leo tunapanda {X}! Jibu sahihi linamwagilia ua na linakua. Kosa linaleta wingu bila mvua."),
 go:T3("Сажаем ▶","Let us plant ▶","Tupande ▶"),back:T3("◀ Назад","◀ Back","◀ Rudi"),
 grow:T3("Растёт!","Growing!","Inakua!"),water:T3("Полив!","Watered!","Imemwagiliwa!"),oops:T3("Ой!","Oops!","Lo!"),
 bed:T3("Твоя клумба","Your flowerbed","Bustani yako"),
 full:(k,t)=>T3(`Клумба расцвела! Полностью расцвели ${k} из ${t}.`,`The flowerbed is in bloom! ${k} of ${t} in full bloom.`,`Bustani imechanua! ${k} kati ya ${t} zimechanua kabisa.`)
};

/* ---- состояние ---- */
let store={};try{store=JSON.parse(localStorage.getItem("clock_garden"))||{}}catch(e){}
const save=()=>{try{localStorage.setItem("clock_garden",JSON.stringify(store))}catch(e){}};
const on=()=>(Clock.setup().skin||"")==="garden";
const themeOf=L=>parseInt(L.id,10);
const needsPick=n=>on()&&!store[n];
const ensure=n=>store[n]||(store[n]={sc:{}});
const stageOf=c=>Math.min(5,1+Math.floor(c/2));

/* ---- перекраска лепестков (розовый -> нужный цвет) ---- */
const imgs={},cache={};
const loadImg=src=>imgs[src]||(imgs[src]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src}));
function hsv2rgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return [f(5)*255,f(3)*255,f(1)*255]}
function recolor(name,hue,H){
  const key=name+"|"+hue+"|"+H;
  return cache[key]||(cache[key]=loadImg(`assets/fl/${name}.png`).then(img=>{
    const k=H/img.naturalHeight,c=document.createElement("canvas");c.width=Math.round(img.naturalWidth*k);c.height=H;
    const x=c.getContext("2d");x.drawImage(img,0,0,c.width,c.height);
    try{
      const d=x.getImageData(0,0,c.width,c.height),p=d.data;
      for(let i=0;i<p.length;i+=4){
        if(!p[i+3])continue;
        const r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),dd=mx-mn;
        if(dd<.001)continue;
        let h=mx===r?((g-b)/dd)%6:mx===g?(b-r)/dd+2:(r-g)/dd+4;h*=60;if(h<0)h+=360;
        const s=dd/mx;
        if(h>285&&h<345&&s>.45){const [R,G,B]=hsv2rgb(hue,s,mx);p[i]=R;p[i+1]=G;p[i+2]=B}
      }
      x.putImageData(d,0,0);return c.toDataURL();
    }catch(e){return `assets/fl/${name}.png`}
  }).catch(()=>`assets/fl/${name}.png`));
}
/* картинка цветка: пока не готова перекраска, она невидима (чтобы не мелькнул розовый) */
function flower(name,hue,H,cls){
  const i=el("img",{className:cls||"gfl",alt:"",draggable:false});i.style.opacity="0";
  i.setName=(n)=>{i.dataset.n=n;recolor(n,hue,H).then(u=>{if(i.dataset.n===n){i.src=u;i.style.opacity="1"}})};
  i.setName(name);return i;
}
const warm=(sp,hue)=>{for(let s=1;s<=5;s++)recolor(sp+"-"+s,hue,240);recolor("wilt",hue,240)};

/* ---- поле: ставится наверх упражнения ---- */
function strip(th,li,res){
  const L=th.lessons[li],n=themeOf(L),sp=SP[n],hue=HUES[li%HUES.length];
  let c=res.filter(Boolean).length;
  const w=el("div",{className:"gpitch"});
  const sun=el("img",{className:"gsun",src:"assets/fl/sun.png",alt:"",draggable:false});
  const can=el("img",{className:"gcan",src:"assets/fl/can.png",alt:"",draggable:false});
  const fl=flower(sp+"-"+stageOf(c),hue,240,"gfl");
  const cloud=el("img",{className:"gcloud",src:"assets/fl/cloud.png",alt:"",draggable:false});
  const msg=el("div",{className:"gmsg2"});
  const soil=el("div",{className:"gsoil"});
  w.append(soil,sun,can,fl,cloud,msg);warm(sp,hue);
  const pop=(t,good)=>{msg.textContent=t;msg.className="gmsg2 "+(good?"g":"s");
    if(!still)msg.animate([{transform:"scale(.3)",opacity:0},{transform:"scale(1.1)",opacity:1,offset:.3},{transform:"scale(1)",opacity:1,offset:.75},{transform:"scale(1)",opacity:0}],{duration:1200,fill:"forwards"});else msg.style.opacity=1};
  const bounce=()=>{if(!still)fl.animate([{transform:"translateX(-50%) scale(1)"},{transform:"translateX(-50%) scale(1.14)"},{transform:"translateX(-50%) scale(1)"}],{duration:420,easing:"ease-out"})};
  const go=(ms,f)=>setTimeout(()=>{if(w.isConnected)f()},ms);
  const api={el:w,shot(ok){
    if(api.busy)return;api.busy=true;
    if(ok){
      const old=stageOf(c);c++;const nw=stageOf(c);
      if(!still)can.animate([{transform:"rotate(0)"},{transform:"rotate(-34deg)",offset:.25},{transform:"rotate(-34deg)",offset:.75},{transform:"rotate(0)"}],{duration:900,easing:"ease-in-out"});
      for(let i=0;i<5;i++){
        const d=el("i",{className:"gdrop"});w.append(d);
        if(!still)d.animate([{opacity:0,transform:"translate(0,0)"},{opacity:1,offset:.2},{opacity:1,transform:`translate(${14+i*5}px,${46+i*3}px)`,offset:.9},{opacity:0,transform:`translate(${14+i*5}px,${52+i*3}px)`}],{duration:620,delay:200+i*90,fill:"both"});
        go(1300,()=>d.remove());
      }
      go(650,()=>{if(nw!==old)fl.setName(sp+"-"+nw);bounce();pop(L10(nw!==old?UI.grow:UI.water),true)});
      go(1000,()=>{api.busy=false});
    }else{
      cloud.classList.add("show");
      go(260,()=>{fl.setName("wilt");pop(L10(UI.oops),false)});
      go(1250,()=>{fl.setName(sp+"-"+stageOf(c));cloud.classList.remove("show");api.busy=false});
    }
  }};
  return api;
}

/* ---- экран начала темы ---- */
function pick(n,then){
  const sp=SP[n],hue=HUES[0];
  const text=L10(UI.pre).replace("{X}",L10(NAME[sp]));
  const big=flower(sp+"-5",hue,240,"gbig");
  const go=el("button",{type:"button",className:"go",textContent:L10(UI.go)});
  go.onclick=()=>{ensure(n);save();then()};
  const bk=el("button",{type:"button",className:"back",textContent:L10(UI.back)});bk.onclick=()=>Lessons.trail();
  Lessons.put([el("div",{className:"hero fbhero"},el("h1",{textContent:L10(UI.head)+": "+L10(NAME[sp])}),el("p",{textContent:text})),
    el("div",{className:"gbigbox"},big),go,bk],()=>pick(n,then));
  Lessons.say(text);
}

/* ---- итог ---- */
function record(th,li,correct,total){const L=th.lessons[li];ensure(themeOf(L)).sc[L.id]=[correct,total];save()}
function resultBits(th,li,pass,isLast){
  const L=th.lessons[li],n=themeOf(L),sp=SP[n],m=ensure(n);
  const bed=el("div",{className:"gbed"});let full=0;
  th.lessons.forEach((x,i)=>{
    const s=m.sc[x.id],c=s?s[0]:null,st=c==null?1:stageOf(c);if(c!=null&&st===5)full++;
    const cell=el("div",{className:"gcell"+(c==null?" empty":"")+(i===li?" cur":"")},flower(sp+"-"+st,HUES[i%HUES.length],160,"gsm"));
    bed.append(cell);
  });
  const out=[el("div",{className:"matchtitle",textContent:L10(UI.bed)}),bed];
  if(pass){
    out.push(el("img",{className:"ghelp"+(still?" still":""),src:"assets/fl/"+(li%2?"bug":"bee")+".png",alt:"",draggable:false}));
    if(isLast)out.push(el("div",{className:"fullt"},el("div",{className:"cup",textContent:"🌸"}),el("b",{textContent:L10(UI.full(full,th.lessons.length))})));
  }
  return out;
}

window.Garden={on,needsPick,pick,strip,record,resultBits};
})();
