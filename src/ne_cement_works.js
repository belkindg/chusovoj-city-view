import {cladding, metric} from './plant_finish.js';
import {bins, buildings, frames, point as p} from './ne_cement_site.js';
import {col, concrete, newCast, deck, iron, zinc, rail, dark, cream, windowGlass, ochre, tau, up} from './ne_cement_model.js';

// Швы скользящей опалубки на железобетонных силосах. Верх силоса сырья
// обшит светлым профилем по многогранному каркасу.
function silo(s,shape,finish) {
  const {at,drum,skin,box,rod,guard} = s;
  const [u,v,r,h] = shape, y=at(u,v), cap=finish==='meal', body=cap?h-7.3:h;
  const cast=finish==='feed'?col('#aaa9a5'):col('#a39d91');
  const steps=Math.round(body/1.65);
  for (let k=0;k<steps;k++) {
    const a=k*body/steps,b=(k+1)*body/steps;
    const tint=cast.clone().multiplyScalar(.98+.065*Math.sin(k*57.6)+.045*Math.sin(k*5.1));
    skin(u,v,y+(k===0?-.65:a),y+b,r,r,tint,32,'concrete',a);
    skin(u,v,y+b-.048,y+b+.018,r+.037,r+.037,k%3===0?concrete:deck,32,'concrete',b-.05);
  }
  drum(u,v,y-.6,r+.24,1.28,deck,32);
  drum(u,v,y+body-.25,r+.17,.38,newCast,32);
  const service=y+body+.14;
  if (cap) {
    skin(u,v,service,service+7.07,r+.02,r+.02,cream,12,'sheet');
    drum(u,v,y+h-.12,r+.14,.18,deck,12);
    for (let i=0;i<12;i++) {
      const a=tau*i/12;
      box(u+r*Math.cos(a),v+r*Math.sin(a),service,.09,.09,7.1,newCast);
    }
    box(u-.8,v-1,y+h,3.5,2.8,.46,dark);
    box(u-.8,v-1,y+h+.44,3.64,2.93,.15,zinc);
    drum(u-3.8,v+2.2,y+h,.42,1.16,iron,10);
    drum(u-3.8,v+2.2,y+h+1.16,.67,.44,rail,10,.3);
  } else {
    for (const delta of [-1.4,1.35]) drum(u+delta,v-.5,service,.33,.68,iron,10);
    if (finish==='cement') {
      box(u,v,service,6,4,3.9,zinc,'sheet');
      box(u,v,service+3.9,6.4,4.36,.19,iron);
      guard(Array.from({length:16},(_,i)=>p(u+(r-.48)*Math.cos(i*tau/16),v+(r-.48)*Math.sin(i*tau/16),service)),rail,true);
    }
  }
  box(u,v+r+.01,y+.66,1.12,.13,2.1,dark);
  box(u,v+r+.083,y+.67,.91,.06,1.95,iron);
  box(u,v+r+.22,y+.53,1.52,.7,.14,concrete);
  for(let i=0;i<3;i++) box(u,v+r+.54+i*.33,y-.03,1.52,.33,.54-.17*i,deck);
  if (!cap && finish!=='feed') {
    for (const t of [-.42,.42]) rod(p(u+r+.34,v+t,y+.42),p(u+r+.34,v+t,service+.88),.083,iron);
    for (let q=.71;q<body;q+=.51) rod(p(u+r+.34,v-.42,y+q),p(u+r+.34,v+.42,y+q),.052,iron);
    for (let q=1;q<body;q+=4) for (const t of [-.42,.42]) rod(p(u+r-.1,v+t,y+q),p(u+r+.34,v+t,y+q),.11,iron);
  }
}

function blendStore(s) {
  const {at,drum,box,batch,rod,frame}=s;
  const [u,v,r,h]=bins.blend, y=at(u,v), base=2.7;
  const colors=['#187d96','#19819a','#187b97','#177992'].map(col);
  const ribs=48, rings=10;
  // Сферический сегмент с касательной у нижней кромки, на отдельном поясе.
  const rise=h-base, radius=(r*r+rise*rise)/(2*rise), angle=Math.asin(r/radius);
  const shellPoint=(k,i,dr=0)=>{
    const q=angle*(1-k/rings), a=i*tau/ribs, len=(radius+dr)*Math.sin(q);
    return p(u+len*Math.cos(a),v+len*Math.sin(a),y+h-radius+(radius+dr)*Math.cos(q));
  };
  for(let k=0;k<rings;k++) for(let i=0;i<ribs;i++) {
    const a=shellPoint(k,i),b=shellPoint(k,i+1),c=shellPoint(k+1,i+1),d=shellPoint(k+1,i);
    const fill=colors[(i*17+(i>>2))%colors.length];
    const t=radius*angle/rings;
    if(k===rings-1) batch.face(a,b,c,fill,[metric('sheet',0,k*t),metric('sheet',1,k*t),metric('sheet',.5,(k+1)*t)]);
    else batch.quad(a,b,c,d,fill,cladding('sheet',0,Math.hypot(a[0]-b[0],a[2]-b[2]),k*t,(k+1)*t));
    if(i%2===0) rod(shellPoint(k,i,.055),shellPoint(k+1,i,.055),.119,col('#396f79'));
  }
  drum(u,v,y-.45,r+.07,3.18,col('#265765'),48);
  drum(u,v,y-.53,r+.28,.98,deck,48);
  drum(u,v,y+base-.17,r+.15,.22,col('#215262'),48,r+.15,false);
  drum(u,v,y+h-.1,1.82,.31,col('#437780'),20);
  for (const sign of [-1,1]) {
    const x=u+sign*r;
    box(x,v,y+.31,.37,6.3,3.58,dark);
    box(x+sign*.17,v,y+.33,.11,5.5,3.38,col('#294754'),'sheet');
    box(x,v,y+3.87,1.51,6.84,.2,rail);
  }
  const z=at(38,199);
  frame(frames.end,1,1,z,4,4.65,0,.63);
  for (let i=0;i<4;i++) {
    const lo=z+4.65*i, hi=lo+4.55;
    for(const side of [-1,1]) rod(p(37.5-4.4*side,194,lo+.08),p(37.5+4.4*side,194,hi),.21,rail);
  }
}

function stair(s,u,v,r,b,y,step) {
  const {rod,box,batch}=s;
  const n=17, run=r-u-1.92;
  for (let i=0;i<2;i++) {
    const low=y+i*step*.5, left=i===0?u+.96:r-.96, sign=i===0?1:-1;
    const mid=i===0?v+1.12:b-1.12;
    box(left-sign*.45,(v+b)/2,low-.18,1.03,b-v-.11,.18,deck);
    const edge=(t,x,h=0)=>p(left+sign*t*run,mid+x,low+t*step*.5+h);
    for (const x of [-.79,.79]) {
      rod(edge(0,x,-.17),edge(1,x,-.17),.15,iron,.24);
      for(const h of [.58,1.03]) rod(edge(0,x,h),edge(1,x,h),.068,zinc);
      for(const k of [0,.5,1]) rod(edge(k,x),edge(k,x,1.04),.073,zinc);
    }
    for(let k=0;k<n;k++) {
      const a=k/n, e=(k+1)/n, h=step/(2*n);
      const pa=edge(a,-.79,h),pb=edge(a,.79,h);
      batch.quad(pa,pb,edge(e,.79),edge(e,-.79),zinc);
      batch.quad(pa,pb,up(pb,-.065),up(pa,-.065),iron);
    }
  }
}

function exchanger(s) {
  const {at,rod,box,drum,guard,tube,block,lattice}=s;
  const [u,v,r,b]=frames.tower, y=at(-30,-4);
  const storeys=9, step=7.63, top=y+storeys*step;
  const corners=[[u,v],[r,v],[r,b],[u,b]], cabin=[[-31,b],[-25,b],[-25,5],[-31,5]];
  block(u,v,r,b); block(-31,b,-25,5);
  for (const [a,t] of [...corners,...cabin]) {
    const main=a===u || a===r;
    box(a,t,y-.55,main?1.61:1.12,main?1.61:1.12,1.45,deck,'concrete');
    box(a,t,y+.81,main?.55:.33,main?.55:.33,top-y+(main?-.5:2.13),rail);
    if (main) for (const sign of [-1,1])
      box(a,t+.29*sign,y+.81,.78,.084,top-y-.44,zinc);
  }
  for (let i=0;i<=storeys;i++) {
    const lo=y+step*i;
    for(let j=0;j<4;j++) {
      const [a,t]=corners[j], [c,d]=corners[(j+1)%4];
      const A=p(a,t,lo), B=p(c,d,lo);
      rod(A,B,.4,iron,.55);
      if (i<storeys) {
        box(a,t,lo-.44,.76,.76,.89,iron);
        rod(A,up(B,step),.21,rail);
        if (j===2 || i%2===0) rod(B,up(A,step),.21,rail);
      }
      if (i>0) {
        const da=Math.sign(t-d),db=Math.sign(c-a);
        rod(p(a+.5*da,t+.5*db,lo+.16),p(c+.5*da,d+.5*db,lo+.16),1.18,deck,.16);
        if (i%2===0 || i===storeys) guard([p(a,t,lo+.25),p(c,d,lo+.25)],zinc);
      }
    }
    if (i===storeys) break;
    stair(s,-31,1,-25,5,lo+.25,step);
    for(let j=1;j<4;j++) {
      const [a,t]=cabin[j], [c,d]=cabin[(j+1)%4];
      const A=p(a,t,lo+.18), B=p(c,d,lo+.18);
      rod(A,B,.26,rail); rod(A,up(B,step),.15,zinc); rod(B,up(A,step),.15,zinc);
    }
  }
  box(-29.5,-6,top-.31,13.4,14.4,.5,deck);
  box(-28,3,top+2.88,6.6,4.45,.31,iron);
  box(-28,3,top+3.18,6.69,4.53,.13,zinc);
  for (const [a,t] of [[-33.2,-2.9],[-26.5,-7.3]]) {
    drum(a,t,y+2,1.03,6.9,dark,14);
    drum(a,t,y+8.9,1,3.7,cream,16,2.17);
    drum(a,t,y+12.6,2.17,12.45,cream,16);
    for (let i=0;i<4;i++) {
      const z=y+25+i*9.8;
      drum(a,t,z,1.01,4.3,concrete,16,2.38);
      drum(a,t,z+4.3,2.38,4.1,cream,16);
      drum(a,t,z+8.4,2.38,.81,newCast,16,1.02);
      drum(a,t,z+3.99,2.43,.24,iron,16);
      drum(a,t,z+8.12,2.43,.26,rail,16);
      drum(a,t,z+9.21,1.02,.71,iron,14);
      tube([p(a,t-1.7,z+7),p(a,t-3,z+6.4),p(a+(i%2?1:-1),t-3.6,z+2.9),p(a,t-3,z+.9)],.72,deck,9);
    }
    drum(a,t,top-.18,.77,2.28,deck,12);
    drum(a,t,top+1.93,.91,.2,zinc,12);
  }
  for (let k=0;k<4;k++) {
    const lo=y+26+k*9.19;
    tube([p(-33,-3.2,lo),p(-33,-7.1,lo+2),p(-31,-9,lo+4.75),p(-27.4,-8,lo+7.4)],.84,rail,9);
  }
  for (const a of [-33.6,-28.1]) tube([p(a,-11,y+3),p(a,-11,y+52),p(a+2,-11,y+60)],1.05,iron,12);
  const main=p(-31,-4.5,y+15);
  tube([p(-36,-4.5,y+9.5),main,p(-30.4,-7,y+21)],1.54,zinc,12);
  for(const t of [-5.8,-4.9,-4]) {
    const a=p(-36.58,t,y+.67), b=p(-36.58,t,top-2);
    rod(a,b,.21,iron);
    for(let i=1;i<storeys;i++) rod(p(-36.69,t,y+step*i),p(-35.85,t,y+step*i),.11,zinc);
  }
  for (const k of [2,5]) {
    const lo=y+step*k+.6;
    lattice(p(-23,-1,lo),p(-21,-1,lo),2.44,1.21,rail,1.6,.13);
    rod(p(-23,-1,lo-.53),p(-21,-1,lo-.53),2.51,deck,.19);
  }
}

function rawMill(s) {
  const {at,box,frame,drum,tube,rod,conveyor,guard,block}=s;
  const y=at(7,-18);
  frame(frames.raw,6,4,y,3,4.15,0,.58);
  frame([13,-25,25,-9],2,2,y+12.45,2,3,4,.52);
  // Два ряда круглых патрубков и обвязка на верхней плите.
  for (let k=0;k<5;k++) for (let j=0;j<2;j++) {
    const u=-10+k*1.89,v=-33.4+j*2.42;
    drum(u,v,y+12.43,.66,1.28,iron,10);
    drum(u,v,y+13.7,.79,.13,zinc,10);
    drum(u,v,y+13.83,.54,.028,dark,10);
  }
  for (const x of [-10,10,18]) {
    box(x,-26.25,y+12.43,3.28,2.56,.71,deck,'concrete');
    box(x,-26.25,y+13.14,2.93,2.28,.69,zinc,'sheet');
  }
  guard([p(-11.93,-9,y+12.46),p(-11.93,-35.94,y+12.46),p(24.94,-35.94,y+12.46)],zinc);
  for(const [a,t] of [[7,-18],[19,-17],[-6,-24]]) {
    drum(a,t,y,2.51,5.45,iron,16);
    drum(a,t,y+5.45,2.51,3.18,deck,16,1.63);
    drum(a,t,y+8.63,1.63,4.72,rail,16);
    for(const h of [1.2,5.45,9.1]) drum(a,t,y+h,h>6?1.72:2.59,.23,zinc,16);
    tube([p(a,t,y+13),p(a,t,y+15),p(a+1.4,t,y+16),p(a+4,t,y+16),p(a+5.1,t,y+14.1),p(a+5.1,t,y+9)],.87,zinc,12);
    block(a-2.4,t-2.4,a+2.4,t+2.4);
  }
  box(1,-21,y+.6,10,8.2,10.8,iron,'sheet');
  block(-4,-25,6,-17);
  // На фото за рамой виден тёмный вертикальный аппарат со светлыми поясами.
  const oxide=col('#713f37');
  drum(1,-28,y+.21,2.4,5.7,dark,16);
  drum(1,-28,y+5.91,2.4,17.25,oxide,16);
  drum(1,-28,y+23.16,2.4,2.29,iron,16,1.14);
  for (const h of [7.4,10.6,13.8,17,20.2,23.1]) drum(1,-28,y+h,2.5,.43,concrete,16);
  tube([p(1,-28,y+24),p(1,-28,y+27),p(2.1,-27,y+28.3),p(3,-24,y+27.2),p(4,-22,y+19),p(4,-22,y+12)],.83,deck,12);
  for(const a of [-2,4]) box(a,-31,y+12.3,.29,.29,11.17,rail);
  for(const h of [17.1,22.7]) {
    box(1,-31,y+h,6.43,2,.24,deck);
    guard([p(-2,-32,y+h+.22),p(4,-32,y+h+.22)]);
  }
  for(const a of [-5,27]) {
    drum(a,-11,y,.21,24,rail,8);
    for(let i=0;i<20;i++) box(a,-11,y+6+i*.89,.59,.39,.12,iron);
  }
  // Этажерки и две открытые галереи подачи от склада.
  const feedY=at(38,95);
  frame(frames.discharge,2,5,feedY,4,4.33,4.75,.52);
  for(let i=0;i<6;i++) for(const side of [-1,1]) {
    const u=38.01+4.5*side,v=80+i*4;
    for (const s of [-.14,.14]) box(u+s,v,feedY+22.05,.039,.039,.69,iron);
  }
  conveyor(38,81,feedY+15.8,38,24,at(38,24)+2.1,[.31,.67,.95]);
  box(38,20,at(38,20)-.14,5.1,8.61,2.91,deck,'concrete');
  block(35.45,15.69,40.55,24.31);
  const tip=at(122,110);
  conveyor(42,94,feedY+15.3,122,110,tip+7.3,[.23,.56,.87]);
  frame([119,107,125,113],1,1,tip,2,4);
  conveyor(122,111,tip+6.8,107,157,at(107,157)+2.75,[.52,.95],2.33,true);
  box(108,156,at(108,156)-.38,5.3,5.5,3.22,concrete,'concrete');
  block(105.35,153.25,110.65,158.75);
}

function kiln(s) {
  const {at,tube,box,rod,guard,frame,wall,conveyor}=s;
  const y=at(-69,-5), exit=at(-35,-5);
  const axis=t=>p(-75+t*40,-4.5,y+7.7+(exit-y+1.8)*t);
  tube([axis(0),axis(1)],1.71,col('#9c9487'),20);
  for(let i=1;i<17;i++) tube([axis(i/17),axis(i/17+.0036)],1.76,iron,20);
  for(const t of [.17,.64,.89]) {
    const a=-75+t*40, low=at(a,-4.5), top=axis(t)[1];
    tube([axis(t-.012),axis(t+.012)],1.94,rail,20);
    box(a,-4.5,low-.33,2.81,4.88,top-low-1.43,deck,'concrete');
    for(const side of [-1,1]) {
      tube([p(a-1,-4.5+side*1.57,top-1.57),p(a+1,-4.5+side*1.57,top-1.57)],.46,iron,10);
    }
  }
  tube([axis(.32),axis(.36)],2.07,dark,20);
  tube([axis(.334),axis(.347)],2.14,rail,20);
  const a=p(-74,-2.12,y+6.08), b=p(-35,-2.12,exit+7.66);
  rod(a,b,1.38,iron,.19);
  guard([up(p(-74,-1.47,y+6.08),.08),up(p(-35,-1.47,exit+7.66),.08)]);
  for(const t of [.17,.64,.89]) {
    const x=-75+t*40;
    rod(p(x,-2,axis(t)[1]-4),p(x,-1.51,axis(t)[1]-1.75),.16,rail);
  }
  const [u,v,r,d]=buildings.mill;
  frame(buildings.mill,4,4,y,2,4.69);
  const brick=col('#a86850');
  box((u+r)/2,(v+d)/2,y-.52,r-u-.61,d-v-.6,9.65,brick,'brick');
  for(const t of [v-.07,d+.07]) for(let j=0;j<2;j++) for(let i=0;i<4;i++) {
    const start=u+(r-u)*i/4+.49, h=y+1.51+4.69*j;
    wall(p(start,t,h),p(start+5.48,t,h),2.52,windowGlass,'glass');
    for(let k=1;k<5;k++) box(start+5.48*k/5,t,h,.09,.13,2.54,zinc);
    box(start+2.74,t,h+1.81,5.5,.12,.094,zinc);
  }
  box((u+r)/2,(v+d)/2,y+9.24,27.38,33.22,.31,iron,'roof');
  frame(buildings.cooler,2,3,y,2,3.98,1.16);
  box(-71.5,-2,y-.38,9.8,25.39,8.02,deck,'sheet');
  tube([p(-74,-6,y+6.91),p(-81,-6,y+10.51),p(-89,-6,y+11.2)],1.32,iron,12);
  // Видимый сверху переход от мельницы к силосу клинкера.
  conveyor(-105,-12,y+8.21,-152,-14,at(-161,-13)+10.81,[.33,.78],3.15,true);
}

function cranes(s) {
  const {at,lattice,rod,tube,box,drum,block}=s;
  const u=-35,v=-24,y=at(u,v),top=y+83.1, yellow=col('#c8964a');
  const mast=col('#797e7d');
  box(u,v,y-.44,7.4,6.8,1.51,concrete,'concrete');
  block(u-3.7,v-3.4,u+3.7,v+3.4);
  lattice(p(u,v,y+1),p(u,v,top),1.91,1.91,mast,2.13,.14);
  drum(u,v,top,1.39,.68,iron,12);
  const boom=(d,h)=>p(u+d*.95,v-d*.31,top+h);
  lattice(boom(-44,1.49),boom(1,1.49),1.39,1.65,mast,2.14,.094);
  rod(boom(0,1.01),boom(15,1.01),1.95,rail,.38);
  for(const d of [9,11.3,13.6]) rod(boom(d-.91,1.87),boom(d+.91,1.87),2.01,iron,1.34);
  box(u+1.41,v+1.07,top-.13,1.51,1.63,1.86,windowGlass,'glass');
  box(u+1.41,v+1.07,top+1.73,1.68,1.76,.17,yellow);
  for(const d of [-.6,.6]) rod(boom(d,1.8),boom(0,3.61),.15,iron);
  for(const d of [-36,-21,12.8]) rod(boom(0,3.61),boom(d,2.26),.066,dark);
  rod(boom(-11.5,.52),boom(-9.93,.52),1.42,yellow,.32);
  for(const d of [-11.24,-10.21]) rod(boom(d,.59),boom(-10.7,-5.84),.047,dark);
  rod(boom(-11.22,-5.76),boom(-10.15,-5.76),.44,yellow,.48);
  rod(boom(-10.68,-6.04),boom(-10.68,-10.24),.062,dark);
  tube([boom(-10.68,-10.25),boom(-10.47,-10.62),boom(-10.19,-10.37)],.09,iron,6);

  // Второй, зелёный решётчатый стреловой кран возле сырьевого отделения.
  const green=col('#788c42'), base=at(20,-2), apex=p(20,-14,base+64.3);
  const root=p(20,-2,base+2.46), hinge=p(20,-9,base+47.5);
  for(const t of [-3.83,.07]) box(21,t,base-.09,6.9,1.11,1.13,dark);
  box(21,-1.89,base+1,5.12,3.96,1.52,green,'sheet');
  box(22.5,-.62,base+2.5,1.81,1.33,1.23,windowGlass,'glass');
  box(22.5,-.62,base+3.68,1.86,1.38,.12,green);
  block(17.5,-4.41,24.5,.7);
  lattice(root,hinge,1.61,1.61,green,2.37,.094);
  lattice(hinge,apex,1.09,1.09,green,1.81,.09);
  const tight=p(25,-7,base+48.12);
  rod(hinge,tight,.21,green); rod(tight,apex,.063,iron); rod(tight,p(24,-2,base+2.36),.064,dark);
  for (const du of [-.23,.23]) rod(apex,p(20+du,-14,base+42),.046,dark);
  box(20,-14,base+41.23,.43,.43,.8,ochre);
}

export function works(s) {
  for (const [name,dimensions] of Object.entries(bins)) {
    if (name!=='blend') silo(s,dimensions,name.startsWith('cement')?'cement':name);
  }
  blendStore(s);
  exchanger(s);
  cranes(s);
  rawMill(s);
  kiln(s);
  const {at,frame,box,rod,wall}=s;
  const y=at(-231.5,129)+39;
  box(-231.5,128.85,y-39.43,17.6,34.6,.69,deck,'concrete');
  box(-14,16.8,at(-14,16.8)-.39,11.2,12.65,1.19,deck,'concrete');
  s.block(-19.6,10.475,-8.4,23.125);
  for (let i=0;i<5;i++) for (let j=0;j<2;j++)
    box(-18.8+i*2.4,11.56+j*10.69,at(-14,16.8)+.76,.085,.085,.67,iron);
  rod(p(-231.5,120,y+1.8),p(-231.5,137,y+1.8),2.1,iron,.25);
  for(const u of [-232.47,-230.53]) wall(p(u,120,y+1.81),p(u,137,y+1.81),1.31,zinc);
  box(-231.5,128.5,y+3.12,2.31,17.1,.15,rail);
  frame(frames.transfer,2,1,at(145,23),1,3.33,1.46);
  box(145.5,49,at(145.5,49)-.7,5.28,48,2.12,concrete,'concrete');
  s.block(142.86,25,148.14,73);
  const start=at(-83,97);
  for (let i=0;i<6;i++) box(-108+i*9,97,start-.82,7.94,7.46,1.66,concrete,'concrete');
  box(-83,97,start+.66,8.51,8.19,2.39,deck,'concrete');
  s.block(-112,93,-59,101);
}

