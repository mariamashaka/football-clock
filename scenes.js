"use strict";
/* Нарисованные в коде картинки: небо с солнцем и луной для любого часа суток. */
const lerp=(a,b,t)=>a+(b-a)*t;
const hexRGB=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mixCol=(c1,c2,t)=>{const a=hexRGB(c1),b=hexRGB(c2);return "#"+a.map((v,i)=>Math.round(lerp(v,b[i],t)).toString(16).padStart(2,"0")).join("")};
const SKY=[[0,"#141c45","#26346e"],[5,"#26346e","#5a4a8a"],[6.5,"#ff9f7a","#ffd9a0"],[9,"#6cc4ff","#bfe8ff"],[13,"#4fb6ff","#a8e0ff"],[17,"#ff9f6a","#ffd9a0"],[19,"#5a4b8a","#ff9f7a"],[21,"#26346e","#3a3f80"],[24,"#141c45","#26346e"]];
function skyColors(h){
  for(let i=0;i<SKY.length-1;i++){const a=SKY[i],b=SKY[i+1];
    if(h>=a[0]&&h<=b[0]){const t=(h-a[0])/(b[0]-a[0]);return [mixCol(a[1],b[1],t),mixCol(a[2],b[2],t)]}}
  return [SKY[0][1],SKY[0][2]];
}
let skyN=0;
const STARS=[[30,24],[70,52],[112,18],[150,44],[196,20],[236,50],[268,24],[90,86],[214,84]];
function skySVG(h){
  const id="sk"+(++skyN), hh=((h%24)+24)%24, [c1,c2]=skyColors(hh);
  const night=(hh>=20.5||hh<=4.5)?1:hh>19.5?hh-19.5:hh<5.5?5.5-hh:0;
  let body="";
  if(hh>=5.5&&hh<=19.5){
    const p=(hh-5.5)/14,x=30+p*240,y=148-Math.sin(p*Math.PI)*118,low=Math.abs(p-.5)>.36;
    body=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="40" fill="#fff6b0" opacity=".35"/><circle r="24" fill="${low?"#ffb347":"#ffd93d"}" stroke="#10302f" stroke-width="3"/></g>`;
  }else{
    const q=(hh>=19.5?hh-19.5:hh+4.5)/10,x=30+q*240,y=148-Math.sin(q*Math.PI)*110;
    body=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M6 -22A23 23 0 1 0 6 22A17 17 0 1 1 6 -22Z" fill="#fff3c4" stroke="#10302f" stroke-width="3" stroke-linejoin="round"/></g>`;
  }
  const stars=STARS.map(([x,y])=>`<path d="M${x} ${y-5}l1.6 3.4 3.7.5-2.7 2.6.7 3.7L${x} ${y+4}l-3.3 1.7.7-3.7-2.7-2.6 3.7-.5z" fill="#ffe27a" opacity="${night.toFixed(2)}"/>`).join("");
  const cl=(1-night).toFixed(2), dx=((hh*9)%40)-20;
  const clouds=`<g fill="#fff" stroke="#10302f" stroke-width="2.5" opacity="${cl}" transform="translate(${dx.toFixed(1)} 0)"><ellipse cx="70" cy="46" rx="26" ry="11"/><ellipse cx="88" cy="40" rx="16" ry="11"/><ellipse cx="220" cy="66" rx="24" ry="10"/><ellipse cx="236" cy="60" rx="14" ry="10"/></g>`;
  const hill=mixCol("#6fcf7a","#2c5a55",night*.8);
  return `<svg viewBox="0 0 300 180" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><clipPath id="${id}c"><rect width="300" height="180" rx="20"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="300" height="180" fill="url(#${id})"/>${stars}${clouds}${body}<path d="M-5 150Q70 122 150 144T305 136V185H-5Z" fill="${hill}" stroke="#10302f" stroke-width="3"/></g><rect x="1.5" y="1.5" width="297" height="177" rx="19" fill="none" stroke="#10302f" stroke-width="3"/></svg>`;
}
const partOfDay=h=>{h=((h%24)+24)%24;return h>=6&&h<12?0:h>=12&&h<18?1:h>=18&&h<23?2:3};
