"use strict";
/* Тема 11. Мастер: один финальный урок, 10 заданий из проверок всех пройденных тем.
   Набор зависит от выбранных систем времени. Тексты на трёх языках: ru, en, sw. */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});
const C=(o={})=>({nums:ALL,hands:{h:true,m:true},mins:true,...o});
const ST=(text,pic)=>({text,pic});
const mm=n=>String(n).padStart(2,"0");

function pool(){
  const sys=Clock.setup().sys||[],D=window.THEME_DATA,out=[];
  const last=n=>{const t=D[n];if(!t)return;const ls=t.lessons;if(ls.length)out.push(ls[ls.length-1])};
  last(1);last(2);last(3);last(4);last(5);
  if(sys.includes("24"))last(6);
  if(sys.includes("sw")){last(7);last(8)}
  last(9);last(10);
  return out;
}
const SEQ=[2,5,7,1,8,4,0,3,6,9];
const cache={};
function build(){
  const sys=(Clock.setup().sys||[]).join(","),key=sys;
  if(cache[key])return cache[key];
  const P=pool(),ex=[];
  for(let r=0;ex.length<10&&r<SEQ.length;r++)
    for(const l of P){if(ex.length>=10)break;const e=l.ex[SEQ[r]%l.ex.length];if(e&&!ex.includes(e))ex.push(e)}
  const sw=sys.includes("sw");
  const lesson={id:"11.1",title:T3("Мастер часов","Clock Master","Bingwa wa saa"),
    freeHint:T3("Двигай минутную стрелку. Ты уже мастер!","Move the minute hand. You are already a master!","Sogeza akrabu ya dakika. Tayari wewe ni bingwa!"),
    free:host=>{
      const c=makeClock(C({...AT(3,0)})),lab=el("div",{className:"lcd"});
      host.append(c.el,lab);
      const rd=cc=>{const m=Math.round(cc.ma/6)%60,h=Math.round((cc.ha-m*.5)/30)%12||12;return [h,m]};
      const up=cc=>{const [h,m]=rd(cc);lab.textContent=`${h}:${mm(m)}`};
      c.drag({hands:["minute"],snap:{minute:6},coupled:true,onChange:up,onEnd:cc=>{const [h,m]=rd(cc);Lessons.speak(`${h}:${mm(m)}`)}});
      up(c);return c;
    },
    intro:[
     ST(T3("Это последний урок. В нём десять заданий из всего, что ты выучил: стрелки, минуты, цифровые часы"+(sys.includes("24")?", 24 часа":"")+(sw?", суахилийское время":"")+" и разные циферблаты.","This is the last lesson. It has ten tasks from everything you have learned: hands, minutes, digital clocks"+(sys.includes("24")?", 24 hours":"")+(sw?", Swahili time":"")+" and different dials.","Hili ni somo la mwisho. Lina maswali kumi kutoka kwa yote uliyojifunza: akrabu, dakika, saa za dijitali"+(sys.includes("24")?", saa 24":"")+(sw?", saa za Kiswahili":"")+" na nyuso tofauti za saa."),{clock:C(AT(10,10))}),
     ST(T3("Нужно 8 верных ответов из 10. Не спеши, смотри на стрелки внимательно. Ты справишься!","You need 8 correct answers out of 10. Do not rush, look at the hands carefully. You can do it!","Unahitaji majibu 8 sahihi kati ya 10. Usiharakishe, angalia akrabu kwa makini. Unaweza!"),{clock:C(AT(1,0))})],
    ex};
  return cache[key]=[lesson];
}
window.THEME_DATA[11]={get lessons(){return build()}};
})();
