"use strict";
/* Тема 5. Цифровые и стрелочные часы. Тексты на трёх языках: ru, en, sw.
   Суахили написан мной и ещё не проверен носителем языка (время записано цифрами). */
(()=>{
const T3=(ru,en,sw)=>({ru,en,sw});
const ALL=[1,2,3,4,5,6,7,8,9,10,11,12];
const AT=(h,m)=>({ha:(h%12)*30+m*.5,ma:m*6});
const C=(o={})=>({nums:ALL,hands:{h:true,m:true},mins:true,...o});
const ST=(text,pic)=>({text,pic});
const wrap=n=>((n-1+12)%12)+1;
const mm=n=>String(n).padStart(2,"0");
const tstr=(h,m)=>`${h}:${mm(m)}`;
const D=(h,m,ap)=>({digital:tstr(h,m)+(ap?" "+ap:"")});
const both=(h,m,ap)=>[{clock:C(AT(h,m))},D(h,m,ap)];

/* ---- формы заданий ---- */
const ch=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t:String(t)})),a});
const chT=(q,pic,opts,a)=>({kind:"choice",q,pic,opts:opts.map(t=>({t})),a});
const place=(right,wrong,k)=>{const o=wrong.slice(0,2);o.splice(k,0,right);return o};
const Q={
 time:T3("Который час? Выбери цифровую запись.","What time is it? Choose the digital way to write it.","Ni saa ngapi? Chagua uandishi wa dijitali."),
 hoursPart:T3("Сколько здесь часов?","How many hours are there?","Kuna saa ngapi hapa?"),
 minsPart:T3("Сколько здесь минут?","How many minutes are there?","Kuna dakika ngapi hapa?"),
 between:T3("Что стоит между часами и минутами?","What stands between the hours and the minutes?","Ni nini kati ya saa na dakika?"),
 readW:t=>T3(`Как читается ${t}?`,`How do we read ${t}?`,`${t} inasomwaje?`),
 write:T3("Как записать цифрами?","How do we write it in digits?","Tunaandikaje kwa namba?"),
 setD:T3("Поставь стрелки так, чтобы они показывали то же время, что и цифровые часы.","Set the hands to show the same time as the digital clock.","Weka akrabu zionyeshe muda ule ule kama saa ya dijitali."),
 same:T3("Часы показывают одно и то же время?","Do the clocks show the same time?","Saa zinaonyesha muda ule ule?"),
 yes:T3("Да","Yes","Ndiyo"),no:T3("Нет","No","Hapana"),
 ampm:T3("Это до полудня или после полудня?","Is this before noon or after noon?","Ni kabla ya adhuhuri au baada ya adhuhuri?"),
 before:T3("До полудня","Before noon","Kabla ya adhuhuri"),after:T3("После полудня","After noon","Baada ya adhuhuri"),
 am:T3("Что значит AM?","What does AM mean?","AM ina maana gani?"),pm:T3("Что значит PM?","What does PM mean?","PM ina maana gani?"),
 wr:p=>T3(`Сейчас ${p?"после":"до"} полудня. Как записать это время цифрами?`,`It is ${p?"after":"before"} noon. How do we write this time in digits?`,`Ni ${p?"baada ya":"kabla ya"} adhuhuri. Tunaandikaje muda huu kwa namba?`)
};
/* аналоговые -> цифровая запись (ловушки: соседние часы, перепутанные часы и минуты) */
const readEx=(h,m,k)=>{
  const right=tstr(h,m),sw=m%5===0&&m>0?tstr(m/5,(h*5)%60):tstr(wrap(h+2),m);
  const w=[tstr(wrap(h+1),m),tstr(h,(m+5)%60),sw,tstr(wrap(h-1),m)].filter((x,i,a)=>x!==right&&a.indexOf(x)===i);
  return ch(Q.time,{clock:C(AT(h,m))},place(right,w,k),k);
};
/* цифровые -> поставить стрелки */
const setD=(h,m,sh,sm)=>({kind:"set2",q:Q.setD,pic:D(h,m),clock:C(AT(sh,sm)),move:["hour","minute"],target:{h,m}});
/* совпадают ли часы */
const sameEx=(h,m,dh,dm,yes)=>chT(Q.same,[{clock:C(AT(h,m))},D(dh,dm)],[Q.yes,Q.no],yes?0:1);
/* AM/PM */
const apEx=(h,m,ap)=>chT(Q.ampm,D(h,m,ap),[Q.before,Q.after],ap==="AM"?0:1);
const wrEx=(h,m,pm,k)=>{
  const ap=pm?"PM":"AM",other=pm?"AM":"PM",right=`${tstr(h,m)} ${ap}`;
  const w=[`${tstr(h,m)} ${other}`,`${tstr(h,(m+10)%60)} ${ap}`];
  return ch(Q.wr(pm),{clock:C(AT(h,m))},place(right,w,k),k);
};

/* ---- «покрути сам»: стрелки и цифры вместе ---- */
function freeClock(label){
  return host=>{
    const c=makeClock(C({...AT(3,0)})),lab=el("div",{className:"lcd"});
    host.append(c.el,lab);
    const read=cc=>{const m=Math.round(cc.ma/6)%60,h=wrap(Math.round((cc.ha-m*.5)/30)%12||12);return [h,m]};
    const up=cc=>{const [h,m]=read(cc);lab.textContent=label(h,m)};
    c.drag({hands:["minute"],snap:{minute:6},coupled:true,onChange:up,onEnd:cc=>{const [h,m]=read(cc);Lessons.speak(tstr(h,m))}});
    up(c);return c;
  };
}
const F=freeClock(tstr),FAP=freeClock((h,m)=>`${tstr(h,m)} AM`);
const HINT=T3("Двигай минутную стрелку. Цифровые часы показывают то же время.","Move the minute hand. The digital clock shows the same time.","Sogeza akrabu ya dakika. Saa ya dijitali inaonyesha muda ule ule.");

window.THEME_DATA[5]={lessons:[
/* 5.1 */
{id:"5.1",title:T3("Что такое цифровые часы","What is a digital clock","Saa ya dijitali ni nini"),freeHint:HINT,free:F,
 intro:[
  ST(T3("Бывают часы без стрелок. На них время написано цифрами. Такие часы называются цифровыми.","Some clocks have no hands. The time is written in numbers. Such clocks are called digital.","Kuna saa zisizo na akrabu. Muda umeandikwa kwa namba. Saa hizo huitwa za dijitali."),{digital:"3:05"}),
  ST(T3("Слева — часы. Справа — минуты. Между ними два кружка, двоеточие.","On the left are the hours. On the right are the minutes. Between them are two dots, a colon.","Upande wa kushoto ni saa. Upande wa kulia ni dakika. Katikati kuna nukta mbili."),{digital:"3:05",cap:T3("часы : минуты","hours : minutes","saa : dakika")}),
  ST(T3("Стрелочные и цифровые часы показывают одно и то же. Вот 3:05 в обоих видах.","Analog and digital clocks show the same thing. Here is 3:05 both ways.","Saa za akrabu na za dijitali zinaonyesha kitu kile kile. Hapa ni 3:05 kwa njia zote mbili."),both(3,5)),
  ST(T3("Минуты всегда пишутся двумя цифрами. Если минут меньше десяти, спереди стоит ноль: 3:05 читается «три ноль пять».","Minutes are always written with two digits. If there are fewer than ten minutes, a zero goes in front: 3:05 is read “three oh five”.","Dakika huandikwa kila mara kwa tarakimu mbili. Zikiwa chini ya kumi, sifuri huwekwa mbele: 3:05 inasomwa “saa 3 dakika 5”."),{digital:"3:05",cap:T3("3:05 = три ноль пять","3:05 = three oh five","3:05 = saa 3 dakika 5")})],
 ex:[ch(Q.hoursPart,{digital:"7:25"},place(7,[25,12],0),0),ch(Q.minsPart,{digital:"9:40"},place(40,[9,4],1),1),ch(Q.hoursPart,{digital:"11:05"},place(11,[5,1],2),2),ch(Q.minsPart,{digital:"2:15"},place(15,[2,12],0),0),
     ch(Q.between,{digital:"6:30"},[":",".",","],0),
     chT(Q.readW("3:05"),{digital:"3:05"},[T3("три ноль пять","three oh five","saa 3 dakika 5"),T3("три пять","three five","saa 3 dakika 50"),T3("тридцать пять","thirty-five","saa 35")],0),
     chT(Q.readW("7:08"),{digital:"7:08"},[T3("семь восемь","seven eight","saa 7 dakika 80"),T3("семь ноль восемь","seven oh eight","saa 7 dakika 8"),T3("семьдесят восемь","seventy-eight","saa 78")],1),
     chT(Q.readW("10:02"),{digital:"10:02"},[T3("десять два","ten two","saa 10 dakika 20"),T3("двадцать десять","twenty ten","saa 20 dakika 10"),T3("десять ноль два","ten oh two","saa 10 dakika 2")],2),
     chT(T3("Как записать цифрами: восемь часов ноль семь минут?","How do we write in digits: eight oh seven?","Tunaandikaje kwa namba: saa 8 dakika 7?"),null,[T3("8:07","8:07","8:07"),T3("8:70","8:70","8:70"),T3("7:08","7:08","7:08")],0),
     chT(T3("Как записать цифрами: двенадцать часов пятнадцать минут?","How do we write in digits: twelve fifteen?","Tunaandikaje kwa namba: saa 12 dakika 15?"),null,[T3("12:51","12:51","12:51"),T3("12:15","12:15","12:15"),T3("15:12","15:12","15:12")],1)]},
/* 5.2 */
{id:"5.2",title:T3("Из стрелок в цифры","From hands to digits","Kutoka akrabu hadi namba"),freeHint:HINT,free:F,
 intro:[
  ST(T3("Умеешь читать стрелочные часы? Тогда цифровые тоже сможешь. Сначала смотрим на часовую стрелку: сколько часов.","Can you read analog clocks? Then you can read digital ones too. First look at the hour hand: how many hours.","Unaweza kusoma saa za akrabu? Basi unaweza za dijitali pia. Kwanza tunaangalia akrabu ya saa: saa ngapi."),both(4,20)),
  ST(T3("Потом на минутную стрелку: сколько минут. Здесь она на цифре 4, это двадцать минут.","Then at the minute hand: how many minutes. Here it is on the number 4, that is twenty minutes.","Kisha akrabu ya dakika: dakika ngapi. Hapa iko kwenye namba 4, hizo ni dakika ishirini."),both(4,20)),
  ST(T3("Записываем: часы, двоеточие, минуты. Получилось 4:20.","Write: hours, colon, minutes. We get 4:20.","Tunaandika: saa, nukta mbili, dakika. Tunapata 4:20."),{digital:"4:20",cap:T3("4:20","4:20","4:20")})],
 ex:[readEx(3,5,0),readEx(7,40,1),readEx(10,15,2),readEx(1,50,0),readEx(5,30,1),readEx(8,10,2),readEx(2,45,0),readEx(11,25,1),readEx(6,55,2),readEx(4,35,0)]},
/* 5.3 */
{id:"5.3",title:T3("Из цифр в стрелки","From digits to hands","Kutoka namba hadi akrabu"),freeHint:HINT,free:F,
 intro:[
  ST(T3("Теперь наоборот: на цифровых часах 7:25, нужно поставить стрелки.","Now the other way: the digital clock shows 7:25, and we set the hands.","Sasa kinyume: saa ya dijitali inaonyesha 7:25, na tunaweka akrabu."),{digital:"7:25"}),
  ST(T3("Первое число — часы. Ставим часовую стрелку к цифре 7.","The first number is the hours. We put the hour hand near the number 7.","Namba ya kwanza ni saa. Tunaweka akrabu ya saa karibu na namba 7."),both(7,25)),
  ST(T3("Второе число — минуты. 25 минут: минутная стрелка на цифре 5.","The second number is the minutes. 25 minutes: the minute hand is on the number 5.","Namba ya pili ni dakika. Dakika 25: akrabu ya dakika iko kwenye namba 5."),{clock:C({...AT(7,25),hl:["minute","n5","mn25"]})})],
 ex:[setD(7,25,12,0),setD(2,40,6,10),setD(10,15,3,30),setD(5,5,9,45),setD(8,50,1,0),setD(1,30,7,20),setD(4,20,11,5),setD(11,35,4,55),setD(6,10,2,25),setD(9,45,5,50)]},
/* 5.4 */
{id:"5.4",title:T3("Утро и вечер: AM и PM","Morning and evening: AM and PM","Asubuhi na jioni: AM na PM"),freeHint:HINT,free:FAP,
 intro:[
  ST(T3("В сутках два раза по 12 часов. Чтобы не перепутать утро и вечер, на цифровых часах пишут AM или PM.","A day has two lots of 12 hours. To tell morning from evening, digital clocks write AM or PM.","Siku ina mizunguko miwili ya saa 12. Ili kutofautisha asubuhi na jioni, saa za dijitali huandika AM au PM."),{digital:"8:30 AM"}),
  ST(T3("AM — до полудня, то есть с полуночи до 12 часов дня. 8:30 AM — это утро.","AM is before noon, from midnight until 12 midday. 8:30 AM is morning.","AM ni kabla ya adhuhuri, kuanzia usiku wa manane hadi saa 12 mchana. 8:30 AM ni asubuhi."),{digital:"8:30 AM",cap:T3("до полудня","before noon","kabla ya adhuhuri")}),
  ST(T3("PM — после полудня, с 12 дня до полуночи. 8:30 PM — это вечер.","PM is after noon, from 12 midday until midnight. 8:30 PM is evening.","PM ni baada ya adhuhuri, kuanzia saa 12 mchana hadi usiku wa manane. 8:30 PM ni jioni."),{digital:"8:30 PM",cap:T3("после полудня","after noon","baada ya adhuhuri")}),
  ST(T3("Стрелки показывают одно и то же и утром, и вечером. Различает их только AM или PM.","The hands show the same in the morning and in the evening. Only AM or PM tells them apart.","Akrabu zinaonyesha sawa asubuhi na jioni. AM au PM tu ndiyo inayozitofautisha."),both(8,30,"PM"))],
 ex:[chT(Q.am,null,[Q.before,Q.after,T3("Ночь","Night","Usiku")],0),chT(Q.pm,null,[Q.before,Q.after,T3("Ночь","Night","Usiku")],1),
     apEx(9,30,"AM"),apEx(7,15,"PM"),apEx(11,40,"AM"),apEx(4,5,"PM"),apEx(10,25,"PM"),apEx(6,45,"AM"),
     wrEx(5,20,true,0),wrEx(8,10,false,1)]},
/* 5.5 */
{id:"5.5",title:T3("Найди пару","Find the match","Tafuta jozi"),freeHint:HINT,free:F,
 intro:[
  ST(T3("Покажу два вида часов рядом. Нужно сказать, показывают ли они одно и то же время.","I will show two kinds of clocks side by side. You say whether they show the same time.","Nitaonyesha aina mbili za saa pamoja. Unasema kama zinaonyesha muda ule ule."),both(6,15)),
  ST(T3("Здесь 6:15 и 6:15. Время одинаковое. А вот 6:15 и 3:06 — разное: часы и минуты перепутаны.","Here is 6:15 and 6:15. The time is the same. But 6:15 and 3:06 are different: the hours and the minutes are mixed up.","Hapa ni 6:15 na 6:15. Muda ni ule ule. Lakini 6:15 na 3:06 ni tofauti: saa na dakika zimechanganywa."),[{clock:C(AT(6,15))},D(3,6)])],
 ex:[sameEx(3,10,3,10,true),sameEx(7,25,5,35,false),sameEx(9,45,9,45,true),sameEx(2,30,3,30,false),sameEx(11,5,11,5,true),
     sameEx(4,20,4,25,false),sameEx(1,50,1,50,true),sameEx(8,15,3,40,false),sameEx(6,35,6,35,true),sameEx(12,40,8,0,false)]},
/* 5.6 */
{id:"5.6",title:T3("Проверка темы","Topic check","Mtihani wa mada"),freeHint:HINT,free:F,
 intro:[ST(T3("Покажи, что ты читаешь цифровые и стрелочные часы. Нужно 8 верных ответов из 10.","Show that you can read digital and analog clocks. You need 8 correct answers out of 10.","Onyesha unaweza kusoma saa za dijitali na za akrabu. Unahitaji majibu 8 sahihi kati ya 10."),both(5,35))],
 ex:[readEx(3,15,1),readEx(8,40,0),readEx(11,5,2),
     setD(6,20,1,0),setD(9,55,4,5),setD(2,35,8,30),
     apEx(5,45,"PM"),apEx(10,5,"AM"),
     sameEx(4,50,4,50,true),sameEx(7,10,10,7,false)]}
]};
})();
