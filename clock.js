"use strict";
/* Часы-циферблат для уроков: рисуются в коде, стрелки можно двигать пальцем,
   на них можно нажимать, цифры можно подсвечивать и убирать. */
const SV="http://www.w3.org/2000/svg";
function S(tag,attrs={},...kids){const e=document.createElementNS(SV,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);e.append(...kids);return e}
const norm360=a=>((a%360)+360)%360;
const dAng=(a,b)=>((a-b+540)%360+360)%360-180;      /* кратчайшая разница углов */
const INK="#10302f";
const RM=["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
function makeClock(o={}){
  const nums=o.nums||[],slots=o.slots||[],hands=o.hands||{h:true,m:true},mins=!!o.mins;
  const svg=S("svg",{viewBox:"-60 -60 120 120",class:"dial"+(mins?" mins":"")+(o.roman?" rom":"")+(o.cls?" "+o.cls:"")});
  svg.setAttribute("aria-hidden","true");
  svg.append(S("circle",{r:54,fill:"#fff",stroke:INK,"stroke-width":4,"data-part":"face"}));
  if(o.ticks||mins)for(let i=0;i<60;i++){const a=i*6*Math.PI/180,big=i%5===0,r1=mins?(big?46.5:49.5):(big?46:49),r2=mins?52.5:52;svg.append(S("line",{class:"tk","data-part":"t"+i,x1:Math.sin(a)*r1,y1:-Math.cos(a)*r1,x2:Math.sin(a)*r2,y2:-Math.cos(a)*r2,stroke:INK,"stroke-width":big?2:1,"pointer-events":"none"}))}
  if(o.dots)for(let n=1;n<=12;n++){const a=n*30*Math.PI/180,q=n%3===0;svg.append(S("circle",{cx:Math.sin(a)*47,cy:-Math.cos(a)*47,r:q?3:1.7,fill:INK,"data-part":"d"+n,"pointer-events":"none"}))}
  const pos=(n,r)=>{const a=n*30*Math.PI/180;return [Math.sin(a)*r,-Math.cos(a)*r]};
  const NR=mins?31:38,NB=mins?7.8:8.5;
  if(mins)for(let v=5;v<=55;v+=5){const [x,y]=pos(v/5,43);svg.append(S("g",{class:"mlab","data-part":"mn"+v,transform:`translate(${x} ${y})`,"pointer-events":"none"},S("circle",{r:3.7,class:"mbg"}),S("text",{y:1.7,"text-anchor":"middle"},String(v))))}
  slots.forEach(n=>{const [x,y]=pos(n,NR);svg.append(S("g",{class:"slot","data-slot":n,transform:`translate(${x} ${y})`},S("circle",{r:mins?8.6:9.5,class:"sbg"})))});
  if(o.inner)for(let n=1;n<=12;n++){const [x,y]=pos(n,mins?19.5:23),L=Array.isArray(o.inner);svg.append(S("text",{class:"inum"+(L?" sw":""),"data-part":"i"+(n+12),x,y:y+1.9,"text-anchor":"middle","pointer-events":"none"},String(L?o.inner[n-1]:(n===12?24:n+12))))}
  nums.forEach(n=>{const [x,y]=pos(n,NR);svg.append(S("g",{class:"num","data-part":"n"+n,transform:`translate(${x} ${y})`},S("circle",{r:NB,class:"nbg"}),S("text",{y:4.3,"text-anchor":"middle"},String(o.roman?RM[n]:n))))});
  const hand=(len,w,col,part)=>S("g",{class:"hand","data-part":part},
    S("line",{class:"glow",x1:0,y1:7,x2:0,y2:-len,stroke:"#ffd25a","stroke-width":w+9,"stroke-linecap":"round"}),
    S("line",{x1:0,y1:7,x2:0,y2:-len,stroke:col,"stroke-width":w,"stroke-linecap":"round"}),
    S("line",{class:"hit",x1:0,y1:0,x2:0,y2:-len,stroke:"transparent","stroke-width":22,"stroke-linecap":"round","pointer-events":"stroke"}));
  const gh=hand(mins?20:22,6.5,INK,"hour"),gm=hand(mins?40:31,mins?3.4:3.8,"#f7866b","minute"),gs=hand(mins?44:36,1.8,"#2f9e5b","second");
  if(hands.h)svg.append(gh);if(hands.m)svg.append(gm);if(hands.s)svg.append(gs);
  svg.append(S("circle",{r:11,fill:"transparent","data-part":"center"}),S("circle",{r:4.6,fill:INK,"data-part":"center","pointer-events":"none"}));
  let ha=o.ha??0,ma=o.ma??0,sa=o.sa??0;
  const rot=()=>{gh.setAttribute("transform",`rotate(${ha})`);gm.setAttribute("transform",`rotate(${ma})`);gs.setAttribute("transform",`rotate(${sa})`)};
  rot();
  const api={el:svg,
    get ha(){return ha},get ma(){return ma},get sa(){return sa},
    set(a,b,c){if(a!=null)ha=norm360(a);if(b!=null)ma=norm360(b);if(c!=null)sa=norm360(c);rot()},
    hl(list){svg.querySelectorAll(".hl").forEach(x=>x.classList.remove("hl"));[].concat(list||[]).forEach(p=>{const e=svg.querySelector(`[data-part="${p}"]`);if(e)e.classList.add("hl")})},
    fill(n){const s=svg.querySelector(`[data-slot="${n}"]`);if(!s)return;s.classList.add("filled");s.append(S("text",{y:4.3,"text-anchor":"middle"},String(n)))},
    /* двигать руками: opt={hands:["minute"],snap:{hour:30,minute:0},coupled,onChange,onEnd} */
    drag(opt){
      let cur=null,last=0,raw=0;
      const ang=e=>{const r=svg.getBoundingClientRect();return norm360(Math.atan2(e.clientX-(r.left+r.width/2),-(e.clientY-(r.top+r.height/2)))*180/Math.PI)};
      svg.classList.add("grab");
      svg.addEventListener("pointerdown",e=>{
        const a=ang(e);let best=null,bd=40;
        const rc=svg.getBoundingClientRect(),rr=Math.hypot(e.clientX-(rc.left+rc.width/2),e.clientY-(rc.top+rc.height/2))/(rc.width/120);
        opt.hands.forEach(h=>{const d=Math.abs(dAng(a,h==="minute"?ma:h==="hour"?ha:sa));if(d<bd-.5||(best&&Math.abs(d-bd)<=.5&&h==="minute"&&rr>(mins?24:26))){bd=d;best=h}});
        if(!best)return;
        cur=best;last=a;raw=cur==="minute"?ma:ha;try{svg.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault();
      });
      svg.addEventListener("pointermove",e=>{
        if(!cur)return;const a=ang(e),d=dAng(a,last);last=a;
        if(cur==="minute"){raw+=d;const sn=(opt.snap&&opt.snap.minute)||0;const v=sn?Math.round(raw/sn)*sn:raw;
          if(opt.coupled)ha=norm360(ha+d/12);ma=norm360(v)}
        else{const sn=(opt.snap&&opt.snap.hour)||0;ha=norm360(sn?Math.round(a/sn)*sn:a)}
        rot();opt.onChange&&opt.onChange(api);
      });
      const end=()=>{if(!cur)return;cur=null;opt.onEnd&&opt.onEnd(api)};
      svg.addEventListener("pointerup",end);svg.addEventListener("pointercancel",end);
    }};
  if(o.hl)api.hl(o.hl);
  if(o.spin){
    const sp=o.spin,dt=40,hand_=sp.hand||"minute",dir=sp.dir||1,per=sp.period||6000;
    const iv=setInterval(()=>{if(!svg.isConnected){clearInterval(iv);return}const d=dir*360*dt/per;
      if(hand_==="minute")api.set(sp.coupled?ha+d/12:null,ma+d);else if(hand_==="hour")api.set(ha+d);else api.set(null,null,sa+d)},dt);
  }
  return api;
}
