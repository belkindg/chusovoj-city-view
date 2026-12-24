// Внешний вид небольших промплощадок. Корпуса, цоколи, опоры и проезды
// опираются на фактическую сетку рельефа под каждой частью сооружения.
import * as THREE from 'three';
import {beam, shell, pipe} from './plant.js';
import {lettering} from './old_materials.js';
import {surface} from './west_yards.js';
import {parkedCar} from './newtown_parking_cars.js';
import {addParkedVehicle} from './vehicles.js';

const col=value=>new THREE.Color(value);
const steel=col('#6c7d80'),grey=col('#9aa4a3'),zinc=col('#bcc4bd'),dark=col('#465258');
const concrete=col('#aba99d'),toe=col('#7e8075'),stone=col('#c1bdaf'),umber=col('#8a7360');
const amber=col('#d7a440'),gold=col('#ecc554'),ochre=col('#b88439'),ink=col('#303e45');
const chalk=col('#d9dbd2'),oxide=col('#a14e43'),blue=col('#486b85'),ice=col('#c7d6da');
const panel=col('#98a6a5'),lamp=col('#f3e0a5');
const tau=2*Math.PI;
function place(c,x,z,angle,base=c.at(x,z)){
  const r=angle*Math.PI/180,dx=Math.cos(r),dz=Math.sin(r);
  const p=(u,h,v)=>[x+dx*u-dz*v,base+h,z+dz*u+dx*v];
  p.g=(u,v)=>c.at(x+dx*u-dz*v,z+dz*u+dx*v)-base;
  p.base=base;
  return p;
}
function rod(batch,a,b,r,tint,steps=7){
  pipe(batch,[a,b],r,tint,steps,true);
}
function cuboid(batch,p,x,y,z,w,h,d,color){
  beam(batch,p(x-w/2,y,z),p(x+w/2,y,z),d,h,color);
}
function feet(batch,p,x,y,z,w,d,color=toe){
  const bottom=Math.min(...[-1,1].flatMap(i=>[-1,1].map(j=>p.g(x+i*w*.5,z+j*d*.5))))-.16;
  cuboid(batch,p,x,(y+bottom)/2,z,w,y-bottom,d,color);
}
function post(batch,p,x,z,y,d,color,start=p.g(x,z)-.13){
  beam(batch,p(x,start,z),p(x,y,z),d,d,color);
}

// Обшивка, фасонные кромки и вентрешётки остаются только в ближнем плане.
function louvre(c,p,x,y,z,w,h,s){
  cuboid(c.detail,p,x,y,z+s*.04,w,h,.079,grey);
  cuboid(c.detail,p,x,y,z+s*.09,w-.095,h-.10,.041,ink);
  const count=Math.max(3,Math.round(h/.1));
  for(let i=1;i<count;i++){
    const v=y-h*.5+.025+i*(h-.05)/count;
    cuboid(c.fine,p,x,v,z+s*.117,w-.095,.045,.024,zinc);
  }
}
function entry(c,p,x,z,s,w,h,paint,pair=false){
  const local=(a,b,d)=>p(x+a,b,z+d*s);
  cuboid(c.detail,p,x,h*.5,z+s*.059,w+.14,h+.09,.12,dark);
  const n=pair?2:1;
  for(let k=0;k<n;k++){
    const dx=x+(k-(n-1)*.5)*(w/n);
    cuboid(c.detail,p,dx,h*.5,z+s*.118,w/n-.035,h-.04,.043,paint);
    for(const y of [.17,h-.18])cuboid(c.fine,p,dx,y,z+s*.15,w/n-.1,.036,.029,grey);
    for(const y of [.33,h-.38]){
      const u=dx+(w/(2*n)-.053)*(k?1:-1);
      cuboid(c.fine,p,u,y,z+s*.158,.064,.13,.037,dark);
    }
  }
  const knob=pair?.126:-w*.36;
  cuboid(c.fine,p,x+knob,1.09,z+s*.159,.072,.24,.034,dark);
  cuboid(c.fine,p,x+knob+.045,1.115,z+s*.186,.145,.028,.034,zinc);
  // Порог и ступени от фактической земли у двери, в том числе на косогоре.
  const low=p.g(x,z+s*.49),nSteps=Math.max(1,Math.ceil((-low-.03)/.19));
  for(let j=0;j<nSteps;j++){
    const a=z+s*(.33+.255*j),h0=-.043+j*(low+.043)/nSteps;
    feet(c.detail,p,x,h0,a,w+.28,.34,concrete);
    cuboid(c.fine,p,x,h0+.014,a,w+.32,.028,.37,stone);
  }
  if(h>2.04){
    const b=h+.26;
    cuboid(c.detail,p,x,b,z+s*.51,w+.57,.063,.96,paint);
    for(const k of [-1,1]){
      const a=k*(w*.5+.14);
      beam(c.fine,local(a,b-.43,.09),local(a,b-.041,.78),.035,.041,grey);
    }
  }
}
function cabin(c,b){
  const [a,m,n]=b.p,w=Math.hypot(m[0]-a[0],m[1]-a[1]),d=Math.hypot(n[0]-m[0],n[1]-m[1]);
  const x=(a[0]+n[0])/2,z=(a[1]+n[1])/2,angle=Math.atan2(m[1]-a[1],m[0]-a[0])*180/Math.PI;
  const lift=b.p.map(q=>c.at(...q)),y=Math.max(...lift,c.at(x,z))+.245;
  const p=place(c,x,z,angle,y),l=w/2,v=d/2,h=b.height,r=b.rise;
  const wall=col(b.wall),roof=col(b.roof),shade=roof.clone().multiplyScalar(.73);
  const long=w>9,tall=b.custom==='blue',pale=b.custom==='white',shed=b.custom==='brick';
  const trailer=b.custom.startsWith('radio'),s=b.front===2?1:-1;
  const flash=shed?umber:pale?grey:blue;
  if(trailer){
    // На склоне у вышки под вагончиками видны раздельные опоры.
    for(const xx of [-l+.44,0,l-.44])for(const zz of [-v+.31,v-.31]){
      feet(c.b,p,xx,-.16,zz,.47,.46);
      cuboid(c.detail,p,xx,-.136,zz,.58,.087,.57,concrete);
    }
    cuboid(c.b,p,0,-.08,0,w,.17,d,dark);
    for(const zz of [-v+.29,v-.29])cuboid(c.detail,p,0,-.18,zz,w-.04,.18,.17,steel);
  }else{
    const floor=Math.min(...lift)-y-.18;
    cuboid(c.b,p,0,floor*.5,0,w+.09,-floor,d+.09,toe);
  }
  const skin=shed?c.brick:c.metal;
  for(const j of [-1,1]){
    const a=j*l,b=j*v;
    skin.quad(p(-l,0,b),p(l,0,b),p(l,h,b),p(-l,h,b),wall,
      [[0,0],[w/2.5,0],[w/2.5,h/2.05],[0,h/2.05]]);
    skin.quad(p(a,0,-v),p(a,0,v),p(a,h,v),p(a,h,-v),wall,
      [[0,0],[d/2.5,0],[d/2.5,h/2.05],[0,h/2.05]]);
  }
  for(const i of [-1,1]){
    const u=i*l;
    c.b.face(p(u,h,-v),p(u,h,v),p(u,h+r,0),wall);
    for(const j of [-1,1]){
      post(c.detail,p,u,j*v,h+.021,.09,flash,0);
      if(!pale&&j!==s){
        const down=u-i*.16,side=j*(v+.19);
        rod(c.detail,p(down,p.g(down,side)+.21,side),p(down,h,side),.059,zinc);
      }
    }
    if(!pale){
      const count=Math.max(3,Math.round(d/.53));
      for(let k=1;k<count;k++){
        const t=-v+k*d/count;
        c.fine.quad(p(u+i*.019,.23,t-.013),p(u+i*.019,.23,t+.013),
          p(u+i*.019,h,t+.013),p(u+i*.019,h,t-.013),wall.clone().multiplyScalar(.75));
      }
    }
  }
  const lip=tall?.32:.22,over=lip*r/v;
  const seam=roof.clone().multiplyScalar(1.25);
  for(const j of [-1,1]){
    const zz=j*(v+lip),hh=h-over+.047;
    const tx=(w+2*lip)/3.5,ty=(v+lip)/4.67;
    c.slate.quad(p(-l-lip,h+r+.047,0),p(l+lip,h+r+.047,0),p(l+lip,hh,zz),p(-l-lip,hh,zz),roof,
      [[0,0],[tx,0],[tx,ty],[0,ty]]);
    cuboid(c.b,p,0,hh-.018,zz,w+lip*2,.127,.078,shade);
    for(const xx of [-l-lip,l+lip])beam(c.detail,p(xx,h+r+.035,0),p(xx,hh,zz),.058,.092,shade);
    const units=Math.ceil((w+2*lip)/.65);
    for(let k=1;k<units;k++){
      const u=-l-lip+k*(w+2*lip)/units;
      c.fine.quad(p(u-.014,h+r+.065,0),p(u+.014,h+r+.065,0),
        p(u+.014,hh+.018,zz),p(u-.014,hh+.018,zz),seam);
    }
    cuboid(c.detail,p,0,.11,j*(v+.021),w,.19,.046,flash);
    cuboid(c.detail,p,0,h-.14,j*(v+.017),w,.096,.048,grey);
    if(shed){
      for(const y of [.48,1.15,1.74,2.33])cuboid(c.fine,p,0,y,j*(v+.012),w-.04,.023,.025,umber);
    }else{
      const n=Math.ceil(w/.49),groove=wall.clone().multiplyScalar(.7);
      for(let i=1;i<n;i++){
        const u=-l+i*w/n,q=j*(v+.015);
        c.fine.quad(p(u-.013,.173,q),p(u+.013,.173,q),p(u+.013,h-.14,q),p(u-.013,h-.14,q),groove);
      }
      if(long)cuboid(c.detail,p,0,.40,j*(v+.021),w,.13,.049,blue);
    }
  }
  cuboid(c.b,p,0,h+r+.066,0,w+2*lip,.072,.117,shade);
  if(long){
    if(b.custom==='kalino'){
      cuboid(c.detail,p,-l-.036,2.32,0,.074,.672,2.61,chalk);
      cuboid(c.detail,p,-l-.083,2.32,0,.032,.59,2.54,blue);
      lettering(c.letters,{point:(u,y,d)=>p(-l-d,y,-u)},'ГРС КАЛИНО',0,2.32,.123,2.10,.326);
    }
    entry(c,p,-l*.55,s*v,s,1.55,2.17,blue,true);
    entry(c,p,l*.51,s*v,s,.97,2.12,steel);
    for(const u of [-.91,.47,l-.71])louvre(c,p,u,1.68,s*v,1.02,.87,s);
    for(const u of [-l+.96,0,l-.94])louvre(c,p,u,1.97,-s*v,1.17,.88,-s);
    for(const u of [-l*.55,.12,l*.54]){
      const vent=p(u,h+r,.0);
      cuboid(c.detail,p,u,h+r+.182,0,.66,.35,.66,grey);
      cuboid(c.detail,p,u,h+r+.397,0,.57,.092,.56,dark);
      cuboid(c.detail,p,u,h+r+.481,0,.83,.089,.83,zinc);
      if(u>1)shell(c.detail,vent[0],vent[2],vent[1]+.52,vent[1]+1.02,.111,.111,zinc,7);
    }
  }else{
    const u=trailer?-.41:0;
    entry(c,p,u,s*v,s,tall?1.27:.98,pale?2.0:2.12,flash,tall);
    louvre(c,p,l-.64,1.55,s*v,.66,.56,s);
    if(!shed)louvre(c,p,-l+.86,1.55,-s*v,1.04,.66,-s);
    if(shed||tall){
      const g=p(-l+.63,h+r-.24,.32);
      shell(c.detail,g[0],g[2],g[1],g[1]+.75,.095,.095,dark,7);
      shell(c.fine,g[0],g[2],g[1]+.71,g[1]+.79,.18,.072,zinc,7);
    }
  }
}

// Два ряда плит с узкими швами. Каждая полуплита имеет свои отметки
// четырёх углов, поскольку въезды пересекают границу площадки.
const concreteShades=['#c3c0b4','#c8c5b8','#cfcabe','#c6c5b8','#c0bcaf'];
function tile(c,west,poly,index){
  surface(c,west,poly,'concrete',.111,concreteShades[index]);
  const edge=([x,z],u)=>[x,c.at(x,z)+u,z];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    c.detail.quad(edge(a,.105),edge(b,.105),edge(b,-.082),edge(a,-.082),toe);
  }
}

// Дальние сетки с альфа-текстурой выглядят сплошными из-за усреднения
// пикселей. На узлах остаются просветы между стойками и тонкие секции.
function perimeter(c,line,top){
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1];
    const length=Math.hypot(dx,dz),count=Math.max(1,Math.round(length/2.56));
    const p=place(c,...a,Math.atan2(dz,dx)*180/Math.PI);
    const vertex=(u,h)=>p(u,p.g(u,0)+h,0);
    for(let j=0;j<count;j++){
      const u=length*j/count,v=length*(j+1)/count;
      // Совпадают с шагом стоек wire основного слоя дворов.
      for(const y of [.17,top-.18,top+.012]){
        const h=y<top?.028:.051;
        c.detail.quad(vertex(u,y),vertex(v,y),vertex(v,y+h),vertex(u,y+h),steel);
      }
      for(let k=1;k<8;k++){
        const t=u+(v-u)*k/8;
        c.fine.quad(vertex(t-.008,.17),vertex(t+.008,.17),
          vertex(t+.008,top-.16),vertex(t-.008,top-.16),grey);
      }
      if(j===0||j===count-1){
        const lo=j?u:v,hi=j?v:u;
        c.detail.quad(vertex(lo,.21),vertex(lo,.268),vertex(hi,top-.18),vertex(hi,top-.238),steel);
      }
    }
  }
}
function gate(c,a,b,height){
  const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz),wide=span>3;
  const p=place(c,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(dz,dx)*180/Math.PI);
  for(const s of [-1,1]){
    const x=s*span/2,low=p.g(x,0);
    feet(c.detail,p,x,low+.21,0,.29,.29,concrete);
    post(c.b,p,x,0,low+height+.22,.143,steel);
    cuboid(c.detail,p,x,low+height+.23,0,.187,.062,.18,zinc);
    for(const y of [.42,height-.27])cuboid(c.fine,p,x,low+y,0,.178,.107,.17,amber);
    if(!wide&&s<0)continue;
    // Створка отведена вдоль сетки, а не поперёк проезда.
    const len=Math.min(2.45,span*(wide?.465:.86)),out=x+s*len;
    const q=(u,y)=>p(x+u*s,p.g(x+u*s,.21)+y,.21+u*.034);
    for(const y of [.22,height-.14])beam(c.detail,q(0,y),q(len,y),.063,.075,steel);
    for(const u of [0,len])beam(c.detail,q(u,.22),q(u,height-.14),.062,.059,steel);
    beam(c.detail,q(0,.22),q(len,height-.14),.05,.053,grey);
    const count=Math.ceil(len/.23);
    for(let i=1;i<count;i++){
      const u=len*i/count;
      beam(c.fine,q(u,.22),q(u,height-.14),.021,.025,zinc);
    }
    if(s>0){
      const y=p.g(out,.21)+1.43;
      cuboid(c.detail,p,out-s*.36,y,.166,.56,.34,.062,blue);
      for(const dy of [-.057,.058])cuboid(c.fine,p,out-s*.36,y+dy,.122,.42,.027,.027,chalk);
    }
  }
}
function light(c,x,z,h,angle){
  const p=place(c,x,z,angle),base=p.base;
  feet(c.detail,p,0,.28,0,.52,.52,concrete);
  shell(c.b,x,z,base+.14,base+h,.12,.059,steel,7);
  cuboid(c.detail,p,0,1.09,0,.245,.54,.22,panel);
  cuboid(c.detail,p,0,h-.26,0,1.26,.078,.094,dark);
  for(const i of [-1,1]){
    cuboid(c.detail,p,i*.49,h-.26,.083,.31,.229,.186,steel);
    cuboid(c.detail,p,i*.49,h-.27,.186,.24,.166,.035,lamp);
  }
}
function box(c,p,u,v,length=1.25){
  const top=p.g(u,v)+.27;
  feet(c.detail,p,u,top,v,length+.25,.84,concrete);
  cuboid(c.b,p,u,top+.67,v,length,1.34,.60,grey);
  cuboid(c.detail,p,u,top+1.37,v,length+.11,.061,.73,zinc);
  cuboid(c.detail,p,u,top+.69,v+.307,length-.13,1.14,.043,blue);
  cuboid(c.fine,p,u,top+.96,v+.345,length*.46,.147,.042,ice);
  cuboid(c.fine,p,u+length*.32,top+.69,v+.357,.043,.132,.024,dark);
  cuboid(c.detail,p,u,top+.155,v-.314,length-.15,.083,.033,amber);
}
function valve(c,p,u,v,y,s=1){
  const q=(du,h,dv)=>p(u+s*du,y+s*h,v+s*dv);
  rod(c.detail,q(-.32,0,0),q(.32,0,0),.283*s,steel,8);
  for(const k of [-1,1]){
    rod(c.detail,q(.326*k,0,0),q(.379*k,0,0),.295*s,zinc,8);
  }
  rod(c.detail,q(0,.164,0),q(0,.47,0),.116*s,amber);
  rod(c.detail,q(0,.47,0),q(0,.67,0),.052*s,steel);
  // Условная силуэтная арматура; ближний план отделён от дальней сцены.
  const at=t=>q(Math.cos(t)*.266,.69,Math.sin(t)*.266);
  for(let i=0;i<8;i++)beam(c.fine,at(tau*i/8),at(tau*(i+1)/8),.038*s,.038*s,oxide);
  for(let i=0;i<2;i++)beam(c.fine,at(i*tau/4),at(Math.PI+i*tau/4),.032*s,.032*s,oxide);
}
function rack(c,p,u,v,y,w){
  const floor=p.g(u,v);
  feet(c.detail,p,u,floor+.19,v,.53,w+.17,concrete);
  for(const j of [-1,1])post(c.detail,p,u,v+j*(w*.5-.125),y,.101,steel);
  cuboid(c.detail,p,u,y,v,.23,.101,w,grey);
}
function service(c,p,type,length,width){
  const l=length/2;
  if(type==='post'){
    box(c,p,0,0,length);
    return;
  }
  if(type==='bank'){
    // Светлый горизонтальный агрегат на опорах и жёлтое продолжение.
    // Силуэт длинного участка на снимке разделяет разные материалы.
    const at=(u,y=0,v=0)=>p(u,.99+y+u*slope,v);
    const slope=(p.g(l,0)-p.g(-l,0))/length;
    for(const u of [-9.05,-3.6,1.45,6.7,10.31])rack(c,p,u,0,.99+u*slope-(u<0?.37:.558),1.87);
    rod(c.b,at(-l),at(-.8),.305,amber,8);
    rod(c.b,at(-.8),at(l),.506,zinc,9);
    rod(c.detail,at(-l),p(-l,p.g(-l,0)-.11,0),.29,ochre);
    for(const u of [-.74,2.18,6.83,10.68,l-.13]){
      rod(c.detail,at(u-.077),at(u+.077),.578,u>10?steel:grey,9);
    }
    valve(c,p,-5.23,0,.99-5.23*slope,1.14);
    for(const u of [4.55,8.21])post(c.detail,p,u,-.85,1.9+u*slope,.061,steel);
    for(const y of [1.37,1.91]){
      beam(c.detail,at(4.55,y-.99,-.85),at(8.21,y-.99,-.85),.054,.054,gold);
    }
    return;
  }
  if(type==='pair'||type==='small'){
    const tiny=type==='small',k=tiny?.73:1,r=tiny?.134:.219;
    for(const s of [-1,1]){
      const v=s*width*(tiny?.277:.335),y=Math.max(p.g(-l,v),p.g(l,v),p.g(0,v))+.68*k;
      rod(c.b,p(-l,y,v),p(l,y,v),r,s<0?amber:chalk);
      for(const i of [-1,1]){
        const u=i*l;
        rod(c.detail,p(u,p.g(u,v)-.17,v),p(u,y,v),r,zinc);
        rack(c,p,u*.66,v,y-r-.025,1.02*k);
      }
      valve(c,p,s*l*.31,v,y,k);
    }
    if(!tiny){
      box(c,p,-l+.95,0,1.21);
      for(const u of [-2.04,.88,3.17]){
        const h=.71+p.g(u,0);
        rod(c.detail,p(u,h,-2.39),p(u,h,2.39),.126,zinc);
        cuboid(c.detail,p,u,h/2+.015,0,.49,h,.56,blue);
      }
      for(const v of [-.74,.74]){
        cuboid(c.detail,p,1,p.g(1,v)+.16,v,6.25,.23,.38,concrete);
      }
    }
    return;
  }
  const pair=type==='run'||type==='elbow';
  const top=Math.max(p.g(-l,0),p.g(l,0),p.g(0,0))+(pair?.725:.61);
  for(const u of [-l*.65,l*.64])rack(c,p,u,0,top-.206,pair?1.38:1.19);
  for(const v of pair?[-.445,.445]:[0]){
    rod(c.b,p(-l,top,v),p(l,top,v),.153,v<0?zinc:gold);
    for(const i of [-1,1]){
      if(type==='run'&&i<0)continue;
      const u=i*l;
      rod(c.detail,p(u,top,v),p(u,p.g(u,v)-.095,v),.15,v<0?grey:ochre);
    }
    valve(c,p,v*1.33,v,top,.88);
  }
  if(!pair)box(c,p,-.85,-.82,.66);
}

// Силуэт у посёлка Металлургов. Решётка в четыре грани вместо сплошного
// конуса, отдельные башмаки стоек на перепаде рельефа, две площадки наверху.
function tower(c,p){
  const heights=[.62,6.29,12.05,17.66,23.31,28.92,34.42,39.67,44.7,49.35,53.76,57.92];
  const half=[4.54,4.13,3.7,3.28,2.86,2.48,2.1,1.77,1.48,1.2,1.12,1.12];
  const dirs=[[-1,-1],[1,-1],[1,1],[-1,1]];
  function point(i,j,h=0,d=0){
    const [u,v]=dirs[j%4],r=half[i]+d;
    return p(u*r,heights[i]+h,v*r);
  }
  for(const [u,v] of dirs){
    const x=u*half[0],z=v*half[0];
    feet(c.b,p,x,.54,z,1.42,1.42,concrete);
    cuboid(c.b,p,x,.59,z,.89,.117,.89,dark);
    for(const i of [-1,1])for(const j of [-1,1])
      post(c.fine,p,x+i*.31,z+j*.31,.717,.076,zinc,.64);
  }
  for(let i=1;i<heights.length;i++){
    const color=i<=2||i===5||i===6||i===9||i===11?oxide:chalk;
    const leg=i<5?.224:.172,brace=i<=4?.113:.091;
    for(let j=0;j<4;j++){
      const a=point(i-1,j),b=point(i,j),d=point(i,j+1),e=point(i-1,j+1);
      beam(c.b,a,b,leg,leg,color);
      beam(c.b,b,d,.11,.128,color);
      beam(c.b,a,d,brace,brace,color);
      beam(c.detail,e,b,brace,brace,color);
      if(i<9){
        const centre=a.map((v,k)=>(v+e[k]+b[k]+d[k])*.25);
        const pole=(j%2)?[.063,.52]:[.52,.063];
        cuboid(c.fine,place(c,centre[0],centre[2],0,centre[1]),0,0,0,pole[0],.34,pole[1],color);
      }
    }
    if(i===8||i===11){
      const edge=i===8?.52:.71,r=half[i]+edge;
      cuboid(c.b,p,0,heights[i],0,r*2,.146,r*2,steel);
      for(let j=0;j<4;j++){
        const pt=(k,h)=>point(i,k,h,edge-.06);
        beam(c.detail,pt(j,0),pt(j,1.08),.051,.051,color);
        for(const h of [.51,1.06])beam(c.detail,pt(j,h),pt(j+1,h),.046,.046,color);
      }
    }
  }
  for(const v of [-.296,.296])post(c.detail,p,.61,v,57.9,.056,grey,.3);
  for(let y=.54;y<57.92;y+=.405)beam(c.fine,p(.61,y,-.29),p(.61,y,.29),.027,.027,grey);
  for(const [i,j] of [[8,0],[8,1],[11,2],[11,3]]){
    const [u,v]=dirs[j],r=half[i]+.4;
    post(c.detail,p,u*r,v*r,heights[i]+2.26,.088,zinc,heights[i]+.04);
    cuboid(c.b,p,u*(r+.187),heights[i]+1.47,v*r,.32,1.57,.193,ice);
  }
  post(c.b,p,0,0,62.3,.127,chalk,57.91);
  cuboid(c.detail,p,0,62.38,0,.18,.17,.18,oxide);
  for(const [x,z] of [[-1.9,.33],[.73,-1.94]]){
    const y=x<0?51.3:46.23;
    const n=Math.hypot(x,z);
    rod(c.detail,p(0,y,0),p(x,y,z),.071,steel);
    rod(c.b,p(x,y,z),p(x+x*.46/n,y,z+z*.46/n),.59,chalk,12);
  }
}

// На западном доме в конце тупика различим поперечный излом вальмы.
// Поперечные скаты заходят под основную кровлю, повторяя её материал.
function returnRoof(c,b){
  const [a,m,n]=b.p;
  const p=place(c,(a[0]+n[0])/2,(a[1]+n[1])/2,Math.atan2(m[1]-a[1],m[0]-a[0])*180/Math.PI);
  const e=b.height,roof=col(b.roof),ridge=roof.clone().multiplyScalar(1.21),trim=col(b.trim);
  for(const side of [-1,1]){
    const z=side*6.87,centre=-1.75;
    const l=p(centre-3.84,e,z),r=p(centre+3.84,e,z),f=p(centre,e+2.55,side*4.17),
          end=p(centre,e+2.55,side*.16);
    c.slate.face(l,r,f,roof,[[0,0],[2.12,0],[1.06,.93]]);
    beam(c.detail,l,r,.085,.144,trim);
    for(const [base,dx] of [[l,-3.84],[r,3.84]]){
      const inside=p(centre+dx,e,side*.16);
      c.slate.quad(base,inside,end,f,roof,[[0,0],[2.04,0],[2.04,1.17],[.84,1.17]]);
      beam(c.detail,base,f,.088,.084,ridge);
      beam(c.detail,base,inside,.073,.133,trim);
    }
    beam(c.detail,f,end,.12,.10,ridge);
  }
}

// На северном берегу Чусовой видна квадратная плита с белой окружностью.
function landing(c,west,x,z,angle){
  const p=place(c,x,z,angle);
  const mark=q=>surface(c,west,q,'concrete',.066,'#e6e3d4');
  function flat(a,b){
    const [u,,v]=p(a,0,b);
    return [u,v];
  }
  const at=(r,i)=>flat(Math.cos(i*tau/40)*r,Math.sin(i*tau/40)*r);
  for(let i=0;i<40;i++)mark([at(5.43,i),at(6.04,i),at(6.04,i+1),at(5.43,i+1)]);
  for(const u of [-1.48,1.48])mark([flat(u-.32,-2.54),flat(u+.32,-2.54),
    flat(u+.32,2.54),flat(u-.32,2.54)]);
  mark([flat(-1.17,-.36),flat(1.17,-.36),flat(1.17,.36),flat(-1.17,.36)]);
}

// На расчищенных участках ещё до строительства домов различимы ленты
// фундаментов. Оставляем их открытыми и учитываем разные высоты углов.
function footing(c,p){
  const mid=([x,z],[a,b])=>[(x+a)/2,(z+b)/2];
  const pt=([x,z])=>[x,c.at(x,z)+.132,z];
  const links=p.map((v,i)=>[v,p[(i+1)%4]]);
  links.push([mid(p[0],p[3]),mid(p[1],p[2])]);
  for(const [a,b] of links){
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/2.7);
    let q=pt(a);
    for(let i=1;i<=n;i++){
      const next=pt([a[0]+i*(b[0]-a[0])/n,a[1]+i*(b[1]-a[1])/n]);
      beam(c.b,q,next,.427,.493,concrete);
      q=next;
    }
  }
}

// Эти объекты используют те же группы дальности и освещение, что и дома.
// Ограждения, покрытия, растительность и коллизии приходят из плана.
export function detail(cell,ground,context,plan){
  fleet(cell,plan);
  landing(cell(plan.circle[0],plan.circle[1]),ground.west,...plan.circle);
  for(const p of plan.footings)footing(cell(...p[0]),p);
  for(const b of plan.buildings){
    if(b.custom==='hall')hall(cell(...b.p[0]),b);
    else if(b.custom)cabin(cell(...b.p[0]),b);
    else if(b.id==='utility-1768a')returnRoof(cell(...b.p[0]),b);
  }
  for(const [a,b,h] of plan.gates)gate(cell(...a),a,b,h);
  for(const [i,p] of plan.panels)tile(cell(...p[0]),ground.west,p,i);
  for(const [kind,p,h] of plan.fences)if(kind==='wire')perimeter(cell(...p[0]),p,h);
  for(const [x,z,h,r] of plan.poles)light(cell(x,z),x,z,h,r);
  for(const [type,x,z,angle,length,width] of plan.equipment){
    const c=cell(x,z),p=place(c,x,z,angle);
    if(type==='mast')tower(c,p);
    else service(c,p,type,length,width);
  }
}

// Складской двор на окраине. Привязка мест разгрузки и общая форма
// стальных залов сделаны по виду сверху, устройство фасадов приблизительно.
function roller(c,q,u,w,h,paint){
  const l=u-w/2,r=u+w/2;
  cuboid(c.b,q,u,h*.5,0,w+.32,h+.19,.16,dark);
  cuboid(c.b,q,u,h*.5,.11,w,h,.082,paint);
  const n=Math.ceil(h/.367);
  for(let i=1;i<n;i++){
    const y=h*i/n;
    cuboid(c.fine,q,u,y,.157,w-.09,.023,.029,steel);
  }
  const panes=Math.floor(w/1.02);
  for(let k=0;k<panes;k++){
    const x=l+.27+(k+.5)*(w-.54)/panes;
    cuboid(c.detail,q,x,h*.697,.174,.78,.294,.041,ink);
    cuboid(c.fine,q,x,h*.697,.204,.71,.221,.027,blue);
  }
  for(const x of [l-.087,r+.087]){
    cuboid(c.detail,q,x,h*.5,.145,.134,h+.07,.24,zinc);
    const bottom=q.g(x,.4);
    cuboid(c.detail,q,x,(bottom+1.09)/2,.397,.137,1.09-bottom,.131,ochre);
    for(const y of [.28,.67])cuboid(c.fine,q,x,y,.397,.149,.152,.141,ink);
  }
  cuboid(c.detail,q,u,h+.137,.173,w+.59,.293,.35,dark);
  cuboid(c.detail,q,u,h+.38,.46,w+.73,.071,1.18,grey);
  cuboid(c.fine,q,u,h+.32,.73,.64,.069,.179,lamp);
  const a=q(l,.013,.19),b=q(r,.013,.19);
  const d=q(l-.14,q.g(l-.14,1.94)+.062,1.94),e=q(r+.14,q.g(r+.14,1.94)+.062,1.94);
  const low=v=>[v[0],v[1]-.48,v[2]];
  c.b.quad(a,d,e,b,concrete);
  c.detail.quad(a,low(a),low(d),d,toe);
  c.detail.quad(b,e,low(e),low(b),toe);
}
function factoryPane(c,p,x,y,z,s,w=1.84){
  cuboid(c.detail,p,x,y,z+s*.035,w,1.17,.123,zinc);
  cuboid(c.detail,p,x,y,z+s*.106,w-.134,1.01,.055,ink);
  for(const j of [-1,1]){
    cuboid(c.fine,p,x+j*w*.222,y,z+s*.154,w*.392,.906,.045,blue);
  }
  cuboid(c.fine,p,x,y-.61,z+s*.111,w+.134,.047,.246,zinc);
  cuboid(c.fine,p,x,y+.139,z+s*.189,w-.04,.055,.025,grey);
}
function hall(c,b){
  const [a,m,n]=b.p,w=Math.hypot(m[0]-a[0],m[1]-a[1]),d=Math.hypot(n[0]-m[0],n[1]-m[1]);
  const x=(a[0]+n[0])/2,z=(a[1]+n[1])/2,angle=Math.atan2(m[1]-a[1],m[0]-a[0])*180/Math.PI;
  const tall=b.id==='utility-yard-east',lift=b.p.map(v=>c.at(...v)),y=Math.max(...lift,c.at(x,z))+.171;
  const p=place(c,x,z,angle,y),l=w/2,v=d/2,h=b.height,r=b.rise;
  const roof=col(b.roof),rim=tall?blue:steel,clad=col(b.wall);
  const bottom=Math.min(...lift)-y-.16;
  cuboid(c.b,p,0,bottom*.5,0,w+.14,-bottom,d+.14,toe);
  const sheet=(a,b,d,e,color,w,h)=>c.metal.quad(a,b,d,e,color,[[0,0],[w/3.24,0],[w/3.24,h/3.55],[0,h/3.55]]);
  for(const i of [-1,1]){
    const xx=l*i,zz=v*i,lip=(v+.377)*i;
    sheet(p(xx,0,-v),p(xx,0,v),p(xx,h,v),p(xx,h,-v),clad,d,h);
    sheet(p(-l,0,zz),p(l,0,zz),p(l,h,zz),p(-l,h,zz),clad,w,h);
    c.metal.face(p(xx,h,-v),p(xx,h,v),p(xx,h+r,0),clad,[[0,h/3.55],[d/3.24,h/3.55],[d/6.48,(h+r)/3.55]]);
    for(const j of [-1,1])post(c.detail,p,xx,v*j,h,.144,rim,0);
    cuboid(c.detail,p,0,.236,zz+i*.028,w,.421,.089,rim);
    cuboid(c.detail,p,xx+i*.028,.236,0,.089,.421,d,rim);
    for(const y of [h-.62,h-.14]){
      cuboid(c.detail,p,0,y,zz+i*.035,w,.118,.112,rim);
      cuboid(c.detail,p,xx+i*.035,y,0,.114,.118,d,rim);
    }
    c.slate.quad(p(-l-.38,h+r+.06,0),p(l+.38,h+r+.06,0),
      p(l+.38,h,lip),p(-l-.38,h,lip),roof,[[0,0],[w/4.86,0],[w/4.86,v/5.1],[0,v/5.1]]);
    cuboid(c.b,p,0,h-.038,lip,w+.84,.157,.149,rim);
    for(const s of [-1,1]){
      const x=s*(l+.361),u=s*(l-.38),z=i*(v+.187);
      beam(c.detail,p(x,h+r+.064,0),p(x,h,lip),.126,.096,grey);
      rod(c.detail,p(u,h-.169,lip),p(u,h-.63,z),.066,grey);
      rod(c.detail,p(u,h-.63,z),p(u,.096,z),.064,zinc);
      rod(c.fine,p(u,.096,z),p(u,.03,z+i*.22),.064,grey);
    }
    for(let k=1;k<6;k++){
      const u=-l+w*k/6;
      cuboid(c.fine,p,u,h/2,zz+i*.03,.044,h-.42,.05,zinc);
    }
  }
  cuboid(c.b,p,0,h+r+.089,0,w+.84,.108,.253,chalk);
  const end=tall?-1:1;
  const face=(u,h,s)=>p(end*(l+s),h,u);
  face.g=(u,s)=>p.g(end*(l+s),u);
  const side=(u,h,s)=>p(u,h,v+s);
  side.g=(u,s)=>p.g(u,v+s);
  if(tall){
    roller(c,side,5.72,4.61,3.76,grey);
    roller(c,face,.88,4.23,3.86,blue);
    entry(c,p,10.05,v,1,1.02,2.21,steel);
    for(const u of [-10.47,-7.29,-4.13,-.92])factoryPane(c,p,u,2.84,v,1);
    for(const u of [-9,-2.88,3.13,8.69])louvre(c,p,u,3.25,-v,1.19,.82,-1);
    const vent=p(-6.93,h+.675,4.77);
    shell(c.detail,vent[0],vent[2],vent[1],vent[1]+.83,.195,.19,grey,8);
    shell(c.detail,vent[0],vent[2],vent[1]+.81,vent[1]+.95,.329,.083,zinc,8);
  }else{
    roller(c,face,0,4.71,3.54,rim);
    entry(c,p,5.7,v,1,1.08,2.13,steel);
    for(const u of [-8.82,-5.58,-2.36,1.26,8.73])factoryPane(c,p,u,2.47,v,1,1.94);
    for(const u of [-7.06,1.73,8.42])louvre(c,p,u,2.78,-v,1.29,.66,-1);
  }
}
function stacks(c,x,z,w,d,h,index){
  const p=place(c,x,z,-26),timber=col('#8c7250');
  const shade=[stone,grey,umber,col('#baa071'),zinc][index%5];
  const n=Math.max(1,Math.floor(w/1.55)),step=w/n;
  for(let j=0;j<n;j++){
    const u=-w/2+(j+.5)*step,v=(j%3-1)*.061,y=p.g(u,v)+.047;
    const height=h*(1-((j+index*3)%4)*.092);
    cuboid(c.detail,p,u,y+.066,v,step-.069,.129,d,timber);
    cuboid(c.detail,p,u,y+.15+height/2,v,step-.09,height,d-.132,shade);
    for(const j of [-1,1]){
      cuboid(c.fine,p,u+step*j*.26,y+.16+height,v,.038,.026,d-.087,steel);
      for(const k of [-1,1])cuboid(c.fine,p,u+step*j*.26,y+.15+height/2,
        v+k*(d*.5-.053),.038,height,.031,steel);
    }
    const layers=Math.round(height/.32);
    for(let i=1;i<layers;i++)cuboid(c.fine,p,u,y+.15+i*height/layers,v,step-.073,.019,d-.11,toe);
  }
}
function fleet(cell,plan){
  for(const row of plan.parking){
    const c=cell(row[0],row[1]),road=row[0]>-2058&&row[1]<-1497;
    parkedCar({b:c.detail,detail:draw=>draw(c.fine),collision:c.collision},row,
      (x,z)=>c.at(x,z)+(road?.038:.031));
  }
  for(const [x,z,course,kind,paint] of plan.trucks){
    const c=cell(x,z);
    addParkedVehicle(c.detail,{add:(_,draw)=>draw(c.fine)},(x,z)=>c.at(x,z)+.032,
      [x,z],course,kind,{paint:col(paint)});
  }
  for(const [i,a] of plan.freight.entries())stacks(cell(a[0],a[1]),...a,i);
}
