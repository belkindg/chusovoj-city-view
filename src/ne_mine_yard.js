import { beam, chimney, disc, pipe, shell, truss } from './plant.js';
import { portal, transformer, wire } from './plant_power.js';
import { detailedHall } from './plant_halls.js';
import { line3, deadEnd } from './ne_rail_end.js';
import { train } from './plant_shops.js';
import { logYard, yardGate } from './lyamino.js';
import { pile } from './works.js';
import { addParkedVehicle } from './vehicles.js';
import { bearing, block, color, grade, halls, rail, stock, xz, P, black, brick,
  concrete, green, iron, ochre, ox, pale, soot, steel, wood, zinc } from './ne_mine_layout.js';

const plaster=color('#d2c2a3'), sand=color('#b6956b'), cable=color('#3c3b34');
const darkGreen=color('#39584e'), rust=color('#725043');
function signboard(batch,p,d) {
  for(const s of [-d,d]) beam(batch,p(s,-.1),p(s,3.62),.25,.25,concrete);
  beam(batch,p(-d-.34,3.67),p(d+.34,3.67),2.96,.225,plaster);
  for(const s of [-d,d]) beam(batch,p(s,.05),p(s,.93),.43,.44,ox);
}

function buildings(batch,details,at) {
  for(const [id,u,v,length,width,turn,h,wall,roofColor,style] of halls) {
    const [x,z]=xz(u,v), base=at(x,z)-.26;
    detailedHall(batch,batch,{
      id:'polovinka-mine-'+id, x,z,length,width,height:h+.26, angle:bearing+turn,wall,roofColor,
      roof:'gable', material:'brick', rise:Math.min(2,width*.105), bay:5.5, kind:'hall', infill:.045,
      damage:.008, frame:'#c5bda6', plinth:'#67584d', windowDatum:true, gates:[], annexes:[],
      ...style,
    },base,at,details);
  }
  // Центральная группа АБК со ступенями и остеклёнными дверями по обе стороны.
  for(const side of [-1,1]) {
    const f=(s,h,d=2.2)=>P(77+s+.0454*side*(d+6.95),-173+side*(d+6.95)-.0454*s,h);
    signboard(batch,(s,h)=>f(s,h,1.44),2.38);
    for(const j of [0,1]) beam(batch,f(-2.55,.129+j*.094,1.61-j*.235),
      f(2.55,.129+j*.094,1.61-j*.235),3.2-j*.48,.157,concrete);
    for(const s of [-1.48,1.48]) beam(batch,f(s,0,.23),f(s,3.62,.23),.26,.26,plaster);
  }
}

function entrance(batch,close,at,collision) {
  yardGate(batch,at,{span:[xz(115,-186.4),xz(126,-186.4)],name:'ШАХТА СКАЛЬНАЯ',
    open:1.43, height:2.23,color:'#477163',sunburst:true});
  for(const [l,r] of [[99,115],[134,154],[154,179]]) {
    const hf=(u,h)=>P(u,u<126 ? -186.4 : -185.2+.095*(u-134),h);
    for(const h of [.31,1.34]) beam(batch,hf(l,h),hf(r,h),.1,.13,wood);
    for(let i=l;i<r;i+=2.5) beam(batch,hf(i,-.03),hf(i,1.78),.19,.2,concrete);
    for(let i=l;i<r;i+=.32) beam(close,hf(i,.17),hf(i,1.51+.09*Math.sin(i*.79)),.121,.1,green);
  }
  for(const u of [115,126]) collision.insert([block(u-.22,-186.64,u+.22,-180.83)]);
}

function steam(batch,close,at,collision) {
  const [x,z]=xz(127,-94.7);
  chimney(batch,{x,z,base:3.28,top:1.69,height:32.7,material:'brick',color:'#91553f',hoops:3.4},at(x,z));
  shell(batch,x,z,grade-.16,grade+1.47,2.23,1.95,concrete,16);
  beam(batch,P(127,-94.25,1.18),P(127,-85,1.18),2.42,2.42,brick);
  beam(batch,P(127,-94.25,2.39),P(127,-85,2.39),2.63,.22,concrete);
  for(let i=1;i<=30;i+=.45) {
    const u=128.8-.025*i;
    beam(close,P(u,-94.92,i),P(u,-94.45,i),.046,.053,steel);
    for(const v of [-94.91,-94.46]) beam(close,P(u,v,i),P(u-.31,v,i),.05,.051,steel);
  }
  collision.insert([block(124.96,-96.75,129.1,-85.11)]);
  // Пара труб над заводской дорогой и путём. На переезде нижний пояс на 7 м.
  for(const [u,v,side] of [[122,-62,0],[115,-59,1],[95,-59,1],[91,-37,0],[91,-12,0],[91,8,0]]) {
    const f=(s,h)=>P(u+(!side?s:0),v+(side?s:0),h);
    for(const s of [-1.13,1.13]) {
      beam(batch,f(s,.04),f(s,1),.66,.69,concrete);
      beam(batch,f(s,.67),f(s,8.29),.237,.23,steel);
      beam(batch,f(s,6.4),f(-s,7.92),.11,.097,steel);
    }
    beam(batch,f(-1.45,8.13),f(1.45,8.13),.218,.22,steel);
  }
  for(const [a,b] of [[[122,-59],[91,-59]],[[91,-59],[91,13.4]]])
    truss(batch,P(...a,7.65),P(...b,7.65),1.22,1.01,steel,4.6,.115);
  for(const s of [-.4,.4]) {
    const line=[[122+s,-71.55],[122+s,-59+s],[91+s,-59+s],[91+s,14]];
    for(let i=1;i<line.length;i++) {
      const a=P(...line[i-1],8.45), b=P(...line[i],8.45);
      pipe(batch,[a,b],.215,s>0?pale:zinc,10,true);
      const n=Math.floor(Math.hypot(a[0]-b[0],a[2]-b[2])/4);
      const t=j=>a.map((v,k)=>v+(b[k]-v)*j/n);
      for(let j=1;j<n;j++) pipe(close,[t(j-.015),t(j+.015)],.243,ox,9);
    }
  }
}

function electrical(batch,at,collision) {
  const t=transformer(batch,at,xz(168,-159),bearing);
  const p=portal(batch,at,xz(168,-169),8.83,bearing);
  const q=portal(batch,at,xz(197,-168),8.4,bearing);
  for(let i=0;i<3;i++) {
    wire(batch,p[i],t((i-1)*1.47,-.45,5.68),.71,.04);
    wire(batch,p[i],q[i],.79,.041);
    const u=195+(i-1)*1.65;
    wire(batch,q[i],P(u,-142.04,6.99),.86,.039);
    beam(batch,P(u,-142.04,5.12),P(u,-142.04,7.02),.124,.118,steel);
  }
  for(const v of [-172,-156.5]) {
    for(const h of [.35,1.12,1.87]) beam(batch,P(161,v,h),P(204,v,h),.052,.073,steel);
    for(let i=161;i<=204;i+=2.8) beam(batch,P(i,v,-.03),P(i,v,2.03),.114,.115,steel);
  }
  collision.insert([block(161,-172,204,-156.5)]);
}

function fanPlant(batch,close,collision) {
  // Два центробежных вентилятора, улитка на валу, электродвигатель и
  // расходящиеся устья диффузоров. Точное исполнение установок неизвестно.
  beam(batch,P(151,-63.4,.24),P(178,-63.4,.24),15.9,.48,concrete);
  for(const u of [157.3,170.55]) {
    const y=3.18, v=-61.4;
    const f=(s,h,d)=>P(u+s,v+d,h);
    for(const s of [-1,1]) beam(batch,f(s,.46,0),f(s,y-.7,0),.39,1.57,steel);
    pipe(batch,[f(0,y,-1.07),f(0,y,1.07)],2.52,green,24,true);
    for(const d of [-1.07,1.07]) pipe(batch,[f(0,y,d),f(0,y,d+.14)],2.59,darkGreen,24,true);
    pipe(batch,[f(0,y,-5.34),f(0,y,-1.03)],1.87,zinc,16,true);
    beam(batch,f(0,y/2,-5.6),f(0,y/2,-3.7),4.05,y,concrete);
    pipe(batch,[f(0,y,1.21),f(0,y,2.45)],.28,iron,10,true);
    pipe(batch,[f(0,y,2.41),f(0,y,4.25)],1.02,darkGreen,12,true);
    for(let i=0;i<=9;i++) {
      const d=2.58+i*.152;
      pipe(close,[f(0,y,d),f(0,y,d+.034)],1.099,steel,12);
    }
    beam(batch,f(0,1.34,2.39),f(0,1.34,4.19),1.73,1.78,concrete);
    const rim=(j)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      f(1.76+j*.88+a*(1.02+j*.73),3.84+j*3.22,b*(1.05+j*.72)));
    const bot=rim(0),top=rim(1);
    batch.quad(...top,black);
    for(let i=0;i<4;i++) {
      const k=(i+1)%4;
      batch.quad(bot[i],bot[k],top[k],top[i],i%2?zinc:steel);
      beam(batch,top[i],top[k],.16,.135,greyCap);
      beam(close,bot[i],top[i],.14,.11,ox);
    }
    for(let i=-1.45;i<1.65;i+=.31) beam(close,f(2.64+i,7.13,-1.75),f(2.64+i,7.13,1.75),.07,.078,steel);
  }
  collision.insert([block(154.33,-67.9,175.39,-56.98)]);
}
const greyCap = color('#828375');

function timber(batch,close,at,collision) {
  for (const [u,v,n] of [[178,-26.1,3],[279,-71.2,2]]) {
    const p=xz(u,v);
    logYard(close,(x,z)=>at(x,z)+.045,{at:p,angle:bearing,rows:1,bays:n,seed:37});
    // На общем плане сохраняем объём штабеля под кругляком.
    const y=at(...p)-grade;
    for(let j=0;j<n;j++) {
      const s=u+(j-(n-1)/2)*8.5;
      beam(batch,P(s-2.26,v,y+.59),P(s+2.26,v,y+.59),1.93,.92,wood);
    }
    collision.insert([block(u-n*4,v-1.76,u+n*4,v+1.76)]);
  }
  for(const [u,v] of [[256,-83.3],[269,-83.3],[281,-83.3],[271,-23],[279,-23]]) {
    const y=at(...xz(u,v))-grade;
    for(let i=0;i<7;i++) {
      const w=i%2===0?2.83:2.74;
      beam(batch,P(u-3.29,v,y+.17+i*.285),P(u+3.29,v,y+.17+i*.285),w,.237,i%3===1?sand:wood);
      for(const d of [-1,1]) beam(close,P(u+2*d,v-w/2,y+.3+i*.285),P(u+2*d,v+w/2,y+.3+i*.285),.12,.076,sand);
    }
    collision.insert([block(u-3.29,v-1.42,u+3.29,v+1.42)]);
  }
  // Малый козловой кран лесного двора. Балки над штабелями оставляют
  // просвет над проездом, концы рельсов упираются в башмаки.
  for(const v of [-88.4,-78.5]) {
    beam(batch,P(244,v,.08),P(285,v,.08),.36,.2,concrete);
    beam(batch,P(244,v,.217),P(285,v,.217),.085,.12,iron);
    for(const u of [244.3,284.7]) beam(batch,P(u,v,.27),P(u,v,.95),.198,.231,ox);
    for(const s of [-1,1]) {
      const u=268.7+2.6*s;
      pipe(batch,[P(u,v-.32,.58),P(u,v+.32,.58)],.31,iron,10,true);
      beam(batch,P(u,v,.75),P(268.7+s*.95,v,8.24),.31,.39,green);
    }
    beam(batch,P(265.37,v,.88),P(272.03,v,.88),.426,.37,steel);
    beam(batch,P(267.19,v,8.24),P(270.21,v,8.24),.61,.52,steel);
  }
  truss(batch,P(268.7,-91.5,8.61),P(268.7,-75.09,8.61),1.61,1.17,green,2.21,.148);
  beam(batch,P(268.7,-81.42,7.94),P(268.7,-79.65,7.94),1.59,.44,iron);
  for(const u of [268.38,269.02]) beam(batch,P(u,-80.41,7.96),P(u,-80.41,4.1),.046,.046,cable);
  pipe(batch,[P(268.46,-80.43,4.21),P(268.46,-80.43,3.96),P(268.7,-80.43,3.71),
    P(269,-80.43,3.91),P(269,-80.43,4.11)],.073,ochre,8);
}

function reserve(batch,at,collision) {
  for(const [u,v,l,w,h,fill] of stock) {
    pile(batch,(x,z)=>at(x,z)+.014,{at:xz(u,v),angle:bearing,size:[l,w,h],color:fill});
    collision.insert([block(u-l*.39,v-w*.38,u+l*.39,v+w*.38)]);
  }
}

function railway(batch,close,ground,collision) {
  const path=rail.map(([x,z])=>[x,grade+.09,z]);
  deadEnd(batch,ground,path);
  // Плоскость касания колёс с головкой, у обоих модулей одна отметка.
  const axis=line3(path.map(([x,y,z])=>[x,y+.30,z]));
  const consist={vehicles:['gondola','gondola','gondola'],cargo:'#343230'};
  train(batch,axis,consist,195.77);
  for(const u of [182.79,195.77,208.75]) {
    for(const d of [-1,1]) {
      const s=u+d*5.995;
      for(const w of [-1.19,-.43,.43,1.19]) beam(close,P(s,w,1.75),P(s,w,3.42),.108,.117,ox);
      for(const y of [1.83,3.37]) beam(close,P(s,-1.405,y),P(s,1.405,y),.14,.133,steel);
    }
  }
  collision.insert([block(176.5,-1.52,215.05,1.52)]);
  for(const u of [40,167]) {
    beam(batch,P(u,-4.81,-.19),P(u,-4.81,1.24),.16,.17,pale);
    beam(batch,P(u,-4.81,.94),P(u,-4.81,1.17),.188,.191,iron);
  }
}

function smallHaulage(batch,close,at,collision) {
  // От породного бункера к западной оконечности площадки идёт лёгкая
  // вагонеточная колея. Это местный транспорт, с магистралью не соединён.
  const h=(u,v)=>at(...xz(u,v))-grade;
  const track=(u,v,s)=>P(u,v,h(u,v)+s);
  const center=18.52;
  // Затвор в наружной стене над первой вагонеткой.
  beam(batch,P(213.81,center,4.41),P(216.92,center,2.22),1.39,.14,iron);
  for(const d of [-1,1]) {
    beam(batch,P(213.81,center+d*.64,4.67),P(216.92,center+d*.64,2.48),.12,.53,ox);
    beam(batch,P(214.31,center+d*1.13,-.11),P(214.31,center+d*1.13,4.8),.18,.18,steel);
    beam(batch,P(214.31,center+d*1.13,2.06),P(216.02,center+d*.65,3.29),.105,.1,steel);
  }
  for(let u=213.51;u<385;u+=3) {
    const end=Math.min(385,u+3);
    beam(batch,track(u,center,.082),track(end,center,.082),1.45,.13,soot);
    for(const v of [center-.334,center+.334]) beam(batch,track(u,v,.194),track(end,v,.194),.067,.092,steel);
    for(let s=u;s<end;s+=.75) beam(close,track(s,center-.64,.144),track(s,center+.64,.144),.12,.082,wood);
  }
  // На обоих пересечениях доски уложены вровень с головкой.
  for(const u of [222.42,238.36]) for(const v of [center-.69,center,center+.69])
    beam(batch,track(u-2.54,v,.19),track(u+2.54,v,.19),.54,.088,wood);
  beam(batch,track(384.53,center-.84,.51),track(384.53,center+.84,.51),.18,.24,ox);
  for(const s of [-1,1]) beam(batch,track(383.84,center+s*.34,.15),track(384.58,center+s*.34,.54),.078,.086,iron);
  for(const u of [216.87,219.41,373.76,376.3,378.84]) {
    const p=(s,v,y)=>P(u+s,center+v,h(u,center)+y);
    beam(batch,p(-1.11,0,.66),p(1.11,0,.66),.91,.144,iron);
    for(const s of [-.55,.55]) {
      pipe(batch,[p(s,-.51,.448),p(s,.51,.448)],.066,steel,8);
      for(const v of [-.334,.334]) pipe(batch,[p(s,v-.067,.448),p(s,v+.067,.448)],.21,black,12,true);
    }
    const rim=k=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>p(a*(.82+.22*k),b*(.34+.22*k),.73+.86*k));
    const bot=rim(0),top=rim(1);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      batch.quad(bot[i],bot[j],top[j],top[i],u<300?ox:darkGreen);
      beam(batch,top[i],top[j],.048,.084,steel);
      batch.face(top[i],top[j],p(.09,.03,1.79),i%2?soot:rust);
    }
    collision.insert([block(u-1.13,center-.56,u+1.13,center+.56)]);
  }
}


function timberCrossing(batch,close) {
  // Доски идут вдоль рельсов, желоба со стороны колеи остаются свободными.
  for(const [a,b] of [[-2.04,-.88],[-.68,.68],[.88,2.04]]) {
    const n=Math.round((b-a)/.21), width=(b-a)/n;
    for(let i=0;i<n;i++) {
      const v=a+width*(i+.5);
      beam(batch,P(73.41,v,.331),P(78.59,v,.331),width-.008,.096,i%2?wood:rust);
      for(const u of [73.64,78.36]) beam(close,P(u,v-.036,.386),P(u,v+.036,.386),.044,.019,steel);
    }
  }
  for(const d of [-1,1]) {
    const f=(s,h,q=0)=>P(76+3.24*d+s,5.1*d+q,h);
    beam(batch,f(0,-.11),f(0,3.34),.116,.116,pale);
    for(const y of [.52,1.18]) beam(batch,f(0,y),f(0,y+.34),.13,.13,black);
    for(const side of [-1,1]) {
      const h=t=>f(t,3.06+.45*t*side,side*.041);
      beam(batch,h(-.77),h(.77),.08,.17,brick);
      beam(batch,h(-.691),h(.691),.093,.099,pale);
    }
  }
}

function waste(batch,close,at,collision) {
  let seed=576;
  const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const slate=['#68584d','#534c48','#62544b','#736452','#4f433b','#977960'].map(color);
  const coal=['#353435','#423e38','#343638','#262525'].map(color);
  function chip(u,v,r,stones) {
    const y=at(...xz(u,v))-grade;
    const top=P(u+r*.25,v-r*.18,y+r*(.39+next()*.36));
    const ring=[], phi=next()*3.14159;
    for(let i=0;i<5;i++) {
      const a=phi+i*2*Math.PI/5, s=r*(.8+.31*next());
      const x=u+s*Math.cos(a), z=v+s*Math.sin(a);
      ring.push(P(x,z,at(...xz(x,z))-grade-.055));
    }
    const shade=stones[Math.floor(next()*stones.length)];
    for(let i=0;i<5;i++) close.face(ring[i],ring[(i+1)%5],top,shade);
  }
  for(const [s,v,h,w,l] of [[371,-30,2.6,16,32],[386,-10,2.2,17,23],[360,7,1.22,9,21],[379,25,1.56,9,15],[332,-19,1.68,11,20]]) {
    pile(batch,at,{at:xz(s,v),angle:bearing,size:[l,w,h],color:'#625448'});
    collision.insert([block(s-l*.36,v-w*.33,s+l*.36,v+w*.33)]);
    for(let i=0;i<59;i++) {
      const a=next()*Math.PI*2, r=.37+.34*next();
      chip(s+l*r*Math.cos(a),v+w*r*Math.sin(a),.16+next()*.67,slate);
    }
  }
  for(const [s,v,l,w] of stock) for(let i=0;i<53;i++) {
    const a=next()*Math.PI*2, r=.43+.23*next();
    chip(s+l*r*Math.cos(a),v+w*r*Math.sin(a),.083+next()*.32,coal);
  }
  // Разделительные стенки между штабелями угля.
  for(const u of [84,122,158]) {
    for(const v of [-14.9,-11,-7.5]) beam(batch,P(u,v,-.08),P(u,v,1.08),.13,.15,iron);
    for(let i=0;i<4;i++) beam(batch,P(u+.09,-15.2,.16+i*.231),P(u+.09,-7.25,.16+i*.231),.2,.213,wood);
    collision.insert([block(u-.11,-15.2,u+.21,-7.25)]);
  }
}

function stores(batch,close,collision) {
  // Крепёжная сталь, бухты и деревянные катушки у ремонтной мастерской.
  for(const [u,v,r] of [[182,-70,1.34],[185,-70,1.11],[188,-70,1.26],[185,-66,.94],[113,-30,1.2]]) {
    const y=r+.09;
    for(const side of [-1,1]) {
      const w=v+side*.88;
      pipe(batch,[P(u,w-.087,y),P(u,w+.087,y)],r,wood,14,true);
      pipe(batch,[P(u,w-.13,y),P(u,w+.13,y)],.216,black,10,true);
      for(let i=0;i<7;i++) {
        const a=i*2*Math.PI/7;
        beam(close,P(u,w+side*.095,y),P(u+Math.cos(a)*r*.89,w+side*.095,y+Math.sin(a)*r*.89),.059,.07,sand);
      }
    }
    pipe(batch,[P(u,v-.81,y),P(u,v+.81,y)],r*.84,cable,14);
    for(let i=-.74;i<.8;i+=.12)
      pipe(close,[P(u,v+i-.025,y),P(u,v+i+.025,y)],r*.87,steel,12);
    collision.insert([block(u-r,v-1,u+r,v+1)]);
  }
  for(const [u,v] of [[202,-69],[202,-64],[109,-41],[94,-32]]) {
    for(const d of [-1,1]) beam(batch,P(u+d*3.71,v-1.62,.16),P(u+d*3.71,v+1.62,.16),.21,.28,wood);
    for(let j=0;j<3;j++) for(let i=0;i<7-j;i++) {
      const q=v+.44*(i-(6-j)/2), y=.49+.38*j;
      pipe(batch,[P(u-5.44,q,y),P(u+5.44,q,y)],.205,j%2?steel:ox,9,true);
      for(const d of [-1,1]) pipe(close,[P(u+d*5.435,q,y),P(u+d*5.452,q,y)],.155,black,9,true);
    }
    collision.insert([block(u-5.5,v-1.61,u+5.5,v+1.61)]);
  }
}

function exterior(batch,details,at,collision) {
  for(const [u,v,s] of [[126,-151,1],[230,-44,1],[156,-35,-1],[78,-37,-1],[75,-190,-1],
    [36,-153,-1],[77,-76,1],[187,-52,-1],[283,-36,-1],[238,-157,-1],[166,36,-1]]) {
    const p=(q,h)=>P(u,v+q*s,at(...xz(u,v))-grade+h);
    beam(batch,p(0,-.19),p(0,7.13),.167,.167,wood);
    beam(batch,p(0,6.87),p(1.42,7.25),.083,.08,steel);
    const [x,y,z]=p(1.42,7.25);
    shell(batch,x,z,y-.25,y,.316,.117,green,9);
    disc(batch,x,z,y-.253,.31,pale,9);
  }
  for(const [u,v,a,paint] of [[168,-121,4,'#536958'],[236,-72,184,'#507672'],[82,-64,0,'#788367']]) {
    addParkedVehicle(batch,details,(x,z)=>at(x,z)+.042,xz(u,v),bearing+a,'gaz51',{paint});
    collision.insert([block(u-3.03,v-1.22,u+3.03,v+1.22)]);
  }
}

export function yard(batch,close,details,ground,collision) {
  const at=ground.heightAt;
  buildings(batch,details,at);
  entrance(batch,close,at,collision);
  steam(batch,close,at,collision);
  electrical(batch,at,collision);
  fanPlant(batch,close,collision);
  timber(batch,close,at,collision);
  reserve(batch,at,collision);
  railway(batch,close,ground,collision);
  smallHaulage(batch,close,at,collision);
  timberCrossing(batch,close);
  waste(batch,close,at,collision);
  stores(batch,close,collision);
  exterior(batch,details,at,collision);
}
