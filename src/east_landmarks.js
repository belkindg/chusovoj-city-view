import * as THREE from 'three';
import { block, doorAt, hippedRoof, plane, renderSign, wallFrame, windowAt } from './architecture.js';
import { beam, disc, pipe, shell } from './plant.js';
import { hallDetails } from './plant_halls.js';
import { cladding, worksMaterial } from './plant_finish.js';
import { frame } from './lyamino.js';
import { addVehicle } from './vehicles.js';
import { furniture } from './municipal.js';
import { pavement } from './east_yards.js';
import { footprints as plans, mosqueFence } from './east_sites.js';

const c=v=>new THREE.Color(v);
const plaster=c('#e3ddd0'),white=c('#f0eee4'),dark=c('#404648'),steel=c('#96a2a5'),iron=c('#474d50');
const panes=['#496168','#57676a','#667575','#48585e','#617276','#5a706e'].map(c);
const granite=c('#817369'),sidewalk=c('#ada999'),asphalt=c('#7d7d76');
const green=c('#265243'),sand=c('#e4c18c'),umber=c('#894526'),aqua=c('#4d967e');
const to2=([x,y,z])=>[x,z];
const plus=([x,y,z],h)=>[x,y+h,z];
const mean=(points,at)=>points.reduce((y,p)=>y+at(...p),0)/points.length;
const walls=(ring,base)=>ring.map((a,i)=>wallFrame(a,ring[(i+1)%ring.length],base));
const rect=(o,w,d)=>[[o[0]-w/2,o[1]-d/2],[o[0]+w/2,o[1]-d/2],[o[0]+w/2,o[1]+d/2],[o[0]-w/2,o[1]+d/2]];
function skin(b,f,lo,hi,tone,material='brick',d=0,l=0,r=f.length){
  const p=f.point;
  b.quad(p(l,lo,d),p(r,lo,d),p(r,hi,d),p(l,hi,d),tone,cladding(material,l,r,lo,hi));
}
function trim(b,f,y,h,d,tone,l=-.055,r=f.length+.055){
  block(b,f,l,r,y,y+h,-.032,d,tone);
}
function win(b,f,u,y,w,h,tint,frameColor=white,arch=false,d=.035,n=2){
  const l=u-w/2,r=u+w/2;
  plane(b,f,l-.16,r+.16,y-.12,y+h+.12,d-.003,dark);
  windowAt(b,f,u,y,w,h,d,frameColor,tint,{arch,panes:n,sashes:Math.floor(u+y)%5+1,clearTop:h<1.93});
  block(b,f,l-.12,r+.12,y-.105,y-.03,0,d+.18,frameColor);
}
function slab(b,f,l,r,y,d,fill){
  block(b,f,l,r,y-.18,y,.0,d,fill);
  block(b,f,l-.064,r+.064,y,y+.055,-.02,d+.078,iron);
}
function handrail(b,a,z,tone=steel,h=.92,step=1.31){
  const n=Math.ceil(Math.hypot(z[2]-a[2],z[0]-a[0])/step);
  for(let i=0;i<=n;i++){
    const p=a.map((x,k)=>x+(z[k]-x)*i/n);
    beam(b,p,plus(p,h),.05,.05,tone);
  }
  for(const y of [h*.47,h])beam(b,plus(a,y),plus(z,y),.05,.057,tone);
}
function steps(b,at,f,u,w,top,landing=1.4,shade=granite,rails=true){
  const P=f.point, base=P(u,0)[1];
  const foot=reach=>at(...to2(P(u,0,reach)))-base+.085;
  let n=3;
  for(let j=0;j<3;j++)n=Math.max(1,Math.ceil((top-foot(landing+n*.31))/.172));
  const end=landing+(n-1)*.31,lo=Math.min(top-.07,foot(end)),rise=(top-lo)/n;
  for(let j=0;j<n;j++){
    const y=top-j*rise,d=landing+j*.31;
    block(b,f,u-w/2,u+w/2,lo-.65,y,j?d-.31:-.01,d,shade);
    block(b,f,u-w/2-.04,u+w/2+.04,y-.045,y+.017,d-.32,d+.027,sidewalk);
  }
  if(rails)for(const x of [u-w/2+.09,u+w/2-.09]){
    handrail(b,P(x,top,.12),P(x,top,landing));
    if(n>1)handrail(b,P(x,top,landing),P(x,lo+.09,end));
  }
  return end;
}
function ramp(b,at,f,u,start,end,w,y,reverse=1){
  const a=f.point(u,y,start),v=f.point(u+reverse*end,y,start),z=at(...to2(v))+.11;
  const P=(s,q)=>f.point(u+reverse*end*s,y+(z-a[1])*s,start+w*q);
  for(const q of [-.5,.5]){
    const l=P(0,q),r=P(1,q);
    b.quad(l,r,plus(r,-.22),plus(l,-.22),iron);
    handrail(b,l,r,steel,.98);
    for(let i=1;i<7;i++){
      const p=P(i/7,q);
      beam(b,[p[0],at(...to2(p))-.2,p[2]],p,.072,.072,steel);
    }
  }
  b.quad(P(0,-.5),P(0,.5),P(1,.5),P(1,-.5),sidewalk);
}
function forecourt(b,at,pts,tone=sidewalk,y=.11){pavement(b,at,pts,tone,y);}
function apron(b,at,f,l,r,a,z,tone,y){
  forecourt(b,at,[[l,a],[r,a],[r,z],[l,z]].map(([u,v])=>to2(f.point(u,0,v))),tone,y);
}
function sign(group,f,x,y,d,t,w,h,p,ink){
  return renderSign(group,f,x,y,d,t,w,h,p,ink,'street');
}

function cornerChain(b,f,x,lo,hi,w=.215){
  const p=f.point;
  for(let i=0;i<(hi-lo)/.152;i++){
    const y=lo+i*.152,d=i%2?.095:0;
    b.quad(p(x-w/2-d,y,.055),p(x+w/2+d,y,.055),p(x+w/2+d,y+.145,.055),p(x-w/2-d,y+.145,.055),umber);
  }
}
function diamonds(b,f,y,nominal=1.28){
  const n=Math.max(1,Math.round(f.length/nominal)),w=f.length/n,p=f.point;
  for(let i=0;i<n;i++){
    const x=(i+.5)*w;
    const rhomb=(a,r,d,t)=>b.quad(p(x-a,y,d),p(x,y+r,d),p(x+a,y,d),p(x,y-r,d),t);
    rhomb(w*.577,.41,.06,umber);rhomb(w*.359,.226,.068,sand);rhomb(w*.13,.088,.073,umber);
  }
}
function zigzag(b,f,x,lo,hi){
  const p=f.point,w=.143;
  for(let j=0;lo+(j+1)*.116<hi;j++){
    const y=lo+j*.116,span=Math.min(4,Math.floor((hi-y)/.287)),m=Math.abs((j%10)-5)-2;
    for(let a=-span;a<=span;a++){
      if((a===-span||a===span)&&span<4||[m,m-1,m-4,m-5,m+3,m+4].includes(a)){
        const u=x+w*a;
        b.quad(p(u,y,.07),p(u+w,y,.07),p(u+w,y+.113,.07),p(u,y+.113,.07),umber);
      }
    }
  }
}
function lancet(b,f,x,y,w,h,n=1){
  const t=h*.16,lo=y+h-t,p=f.point,l=x-w/2,r=x+w/2;
  win(b,f,x,y,w,h-t,aqua,white,false,.064,n);
  for(const [pad,d,tone] of [[.17,.062,umber],[.082,.079,white],[0,.091,aqua]]){
    b.face(p(l-pad,lo,d),p(x,lo+t+pad,d),p(r+pad,lo,d),tone);
  }
  for(const u of [l-.154,r+.154])cornerChain(b,f,u,y,lo,.094);
  if(h>3.5)block(b,f,l,r,y+h*.4,y+h*.4+.075,.09,.152,white);
}
function finial(b,x,y,z,s){
  const brass=c('#b99249');
  shell(b,x,z,y,y+.87*s,.047*s,.024*s,brass,8);
  for(let i=0;i<3;i++){
    const r=(.135-i*.028)*s,h=y+(.12+.23*i)*s;
    shell(b,x,z,h-r,h,r*.19,r,brass,12);
    shell(b,x,z,h,h+r,r,r*.19,brass,12);
  }
  // Curved open crescent, visible from both approach roads.
  const arc=(v,inner)=>{
    const a=v*Math.PI*1.45+.38;
    const dx=(.29*Math.cos(a)+(inner?.125*Math.sin(Math.PI*v):0))*s;
    return [x+dx*.73,y+(1.07+.304*Math.sin(a))*s,z+dx*.68];
  };
  for(let i=0;i<22;i++){
    const l=i/22,r=(i+1)/22;
    b.quad(arc(l,false),arc(r,false),arc(r,true),arc(l,true),brass);
    beam(b,arc(l,false),arc(r,false),.026,.026,brass);
  }
}
function lantern(b,x,z,y,r,h,rise){
  const ring=Array.from({length:8},(_,j)=>[x+r*Math.cos(j*Math.PI/4),z+r*Math.sin(j*Math.PI/4)]);
  for(const f of walls(ring,y)){
    skin(b,f,0,h,sand,'silicate');
    lancet(b,f,f.length/2,h*.15,f.length*.43,h*.73);
  }
  shell(b,x,z,y+h-.09,y+h+.025,r,r+.19,green,8);
  shell(b,x,z,y+h,y+h+rise,r+.23,.16,green,8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    beam(b,[x+(r+.24)*Math.cos(a),y+h,z+(r+.24)*Math.sin(a)],[x,y+h+rise+.15,z],.045,.044,c('#497461'));
  }
  disc(b,x,z,y+h+rise,.165,green,8);
  finial(b,x,y+h+rise,z,.91);
}
function minaret(b,x,z,base){
  const square=rect([x,z],3.42,3.42);
  for(const f of walls(square,base)){
    skin(b,f,-1.8,11.88,sand,'silicate');
    trim(b,f,.02,.6,.09,granite);
    for(const u of [.128,f.length-.128])cornerChain(b,f,u,.55,11.87);
    zigzag(b,f,f.length/2,1.03,10.13);diamonds(b,f,11.14);
    trim(b,f,11.81,.128,.17,green);
  }
  const ring=Array.from({length:8},(_,j)=>[x+1.43*Math.cos(j*Math.PI/4),z+1.43*Math.sin(j*Math.PI/4)]);
  for(const f of walls(square,base)){
    b.quad(f.point(-.14,11.93,.14),f.point(f.length+.14,11.93,.14),
      f.point(f.length-.45,12.22,-.45),f.point(.45,12.22,-.45),green);
  }
  for(const f of walls(ring,base)){
    skin(b,f,11.92,20.65,sand,'silicate');
    cornerChain(b,f,.048,12.12,20.66,.085);
  }
  const Y=base+20.64;
  for(let j=0;j<12;j++){
    const a=1.4+j*.043;
    shell(b,x,z,Y+j*.117,Y+(j+1)*.117,a,a+.043,j%2?umber:sand,8);
  }
  for(let i=0;i<8;i++){
    const point=(r,j)=>[x+r*Math.cos(j*Math.PI/4),z+r*Math.sin(j*Math.PI/4)];
    const f=wallFrame(point(1.956,i),point(1.956,i+1),Y+1.4);
    handrail(b,f.point(0,0),f.point(f.length,0),iron,.5,.36);
  }
  shell(b,x,z,Y+1.37,Y+1.53,1.94,1.95,green,8);
  disc(b,x,z,Y+1.54,1.95,sand,8);
  lantern(b,x,z,Y+1.52,1.36,2.18,4.23);
}

function mosqueGate(b,at,start,end){
  const f=wallFrame(start,end,0),L=f.length,n=Math.max(1,Math.round(L/3.09));
  const P=(u,h)=>{
    const [x,,z]=f.point(u,0);
    return [x,at(x,z)+h,z];
  };
  for(let j=0;j<=n;j++){
    const u=L*j/n;
    beam(b,P(u,-.15),P(u,1.74),.33,.33,umber);
    beam(b,P(u,1.67),P(u,1.79),.423,.423,sand);
    if(j===n)break;
    const h=L/n;
    for(const y of [.25,.55,1.435])beam(b,P(u,y),P(u+h,y),.043,.057,iron);
    b.quad(P(u,.07),P(u+h,.07),P(u+h,.42),P(u,.42),green);
    for(let k=1;k<15;k++){
      const x=u+h*k/15;
      beam(b,P(x,.42),P(x,1.58),.025,.025,iron);
    }
  }
}
function mosque(b,groundMesh,at,polygon,collision){
  const ring=plans.mosque,base=mean(ring,at),fs=walls(ring,base),H=11.5;
  const crown=[914.73,base+13.39,3211.52];
  for(const [i,f] of fs.entries()){
    skin(b,f,-2.5,.64,granite,'concrete');
    skin(b,f,.61,H,sand,'silicate');
    cornerChain(b,f,.108,.56,H);cornerChain(b,f,f.length-.108,.56,H);
    diamonds(b,f,10.58);
    trim(b,f,H-.16,.21,.27,green);
    const A=f.point(-.28,H,.285),B=f.point(f.length+.28,H,.285);
    b.face(A,B,crown,green);
    b.face(f.point(0,H),f.point(f.length,H),crown,green);
    const v=f.point(0,H);
    beam(b,v,crown,.079,.077,c('#487360'));
    handrail(b,v,f.point(f.length,H),green,.38,2.23);
    if(i===4||i===3){
      const x=i===4?4.18:2.74;
      const u=i===4?10.93:7.4;
      for(const w of [x,x+1.86]){
        lancet(b,f,w,1.47,.79,2.15);
        lancet(b,f,w,4.18,.87,4.74);
      }
      for(const [lo,h] of [[1.41,1.39],[5.52,1.65],[8.12,.86]])win(b,f,u,lo,2.46,h,aqua,white,false,.045,3);
      if(i===3){
        const p=f.point;
        for(const y of [1.02,4.42])lancet(b,f,16.35,y,1.13,y<2?2.04:4.55);
        for(const v of [15.05,17.6])cornerChain(b,f,v,.63,10.21);
        block(b,f,.32,5.1,-.88,1.05,.025,1.42,plaster);
        b.quad(p(.21,2.5),p(5.17,1.17),p(5.17,1.17,1.67),p(.21,2.5,1.67),green);
        b.face(p(.32,1,1.42),p(5.1,1,1.42),p(.32,2.43,1.42),plaster);
        doorAt(b,f,1.24,.16,1.04,1.9,1.45,sand,green);
      }
    }
    if(i===0)for(const x of [2.7,5.1,7.5]){
      lancet(b,f,x,1.37,1.1,2.24);
      lancet(b,f,x,4.63,1.08,4.51);
    }
    if(i===1||i===2){
      const u=i===1?f.length*.50:4.04;
      const p=f.point;
      doorAt(b,f,u,.68,i===1?2.47:1.22,2.35,.077,plaster,green);
      for(const x of [u-(i===1?1.36:.78),u+(i===1?1.36:.78)])cornerChain(b,f,x,.61,3.03);
      if(i===1){
        win(b,f,u,4.31,2.84,2.48,aqua,plaster,false,.053,3);
        win(b,f,u,7.79,3.34,1.19,aqua,plaster,false,.053,3);
        slab(b,f,u-2.47,u+2.47,4.08,1.58,sand);
        handrail(b,p(u-2.44,4.1,1.54),p(u+2.44,4.1,1.54),green,.87,.265);
      }else{
        win(b,f,u,4.39,1.08,2.33,aqua,white);
        lancet(b,f,u,7.86,1.26,.97,2);
        for(const q of [-1,1]){
          b.quad(p(u,3.99),p(u+q*1.36,3.43),p(u+q*1.36,3.43,1.48),p(u,3.99,1.48),green);
          b.face(p(u,3.99,1.47),p(u+q*1.36,3.43,1.47),p(u,3.43,1.47),sand);
        }
      }
      const reach=steps(b,at,f,u,i===1?4.63:2.43,.68,1.35,granite);
      apron(groundMesh,at,f,u-2.8,u+2.8,.12,reach+1.4,sidewalk,.099);
    }
  }
  for(const p of [[918.77,3203.68],[925.97,3210.43]]){
    minaret(b,...p,base+.006);
    collision.insert([rect(p,3.42,3.42)]);
  }
  lantern(b,914.73,3211.52,base+12.87,1.72,2.36,2.42);
  // Gate paths stop at the two breaks in the fence.
  const fence=mosqueFence;
  for(const line of [[fence[0],[923.7,3191.02]],[[928.7,3191.31],fence[1]],[fence[1],[949.8,3202.4]],[[948.2,3207.58],fence[2]],fence.slice(2,4),fence.slice(3)]){
    mosqueGate(b,at,...line);
  }
  for(const pts of [
    [[898.4,3170],[951.9,3172.6],[946.4,3192.2],[897.9,3189.5]],
    [[924.64,3188],[928.18,3188],[926.22,3206.87],[922.4,3206.87]],
    [[925.27,3204.5],[929.13,3204.4],[929.68,3216.99],[925.36,3216.97]],
    [[943.1,3188.8],[949.8,3189],[944,3216.6],[937.61,3215.2]],
    [[939.5,3201.9],[961.9,3203.3],[960.6,3208.9],[938.6,3207.65]],
    [[926.94,3214.05],[942,3211.26],[941.57,3214.72],[926.89,3217.28]],
    [[904.9,3220.12],[928,3214.44],[928.85,3216.5],[905.2,3222.55]]]){
      forecourt(groundMesh,at,pts,sidewalk,.083);
  }
  const house=rect([904.9,3224.39],5.55,4.37),y=mean(house,at);
  for(const [i,f] of walls(house,y).entries()){
    skin(b,f,-1.1,2.77,plaster,'plaster');
    if(i===0)doorAt(b,f,2.6,.18,1.1,2,.04,white,green);
    if(i%2===1)win(b,f,2.1,1.11,.88,.97,panes[2]);
  }
  hippedRoof(b,polygon,house,y+2.77,1.46,green,'gable',plaster);
  collision.insert([house]);
}

function hygiene(b,pave,group,at,polygon,collision){
  const ring=plans.hygiene,base=mean(ring,at),H=12.38;
  const panels=c('#b19e90'),joint=c('#d5cabc');
  for(const [i,f] of walls(ring,base).entries()){
    const p=f.point,L=f.length,front=i===3,west=i===6;
    skin(b,f,-2.2,.6,granite,'concrete');
    skin(b,f,.6,H,panels,'concrete');
    for(const y of [.64,1.09,2.91,4.37,6.05,7.64,9.33,10.94,12.16])trim(b,f,y,.053,.043,joint,0,L);
    trim(b,f,H,.17,.19,iron);
    const count=Math.max(1,Math.round(L/3.15)),width=L/count;
    for(let j=0;j<count;j++){
      const x=width*(j+.5);
      if(i%2||i===2){
        if(j%2===0)block(b,f,j*width,j*width+.057,.57,H,0,.044,joint);
        for(let k=0;k<3;k++){
          if(front&&!k&&(j===7||j===8)||i===1&&!k&&j===1)continue;
          const w=j%2===0?1.29:1.55;
          win(b,f,x,1.16+3.23*k,w,1.6,panes[(j+2*k)%6],plaster,false,.053,w<1.4?1:2);
          for(const u of [x-w/2-.39,x+w/2+.39])block(b,f,u-.025,u+.025,1.12+k*3.23,2.94+k*3.23,0,.053,joint);
        }
        if(i%2)plane(b,f,j*width+.18,(j+1)*width-.18,10.56,11.18,.057,c('#516260'));
      }
    }
    if(west||i===4||i===0){
      for(const y of [4.63,7.86])win(b,f,L*.54,y,1.32,1.65,panes[0],plaster);
    }
    if(front||west||i===1){
      const u=front?width*8:west?5.19:width*1.5,top=west?.965:.54;
      const d=front?2.1:1.53;
      doorAt(b,f,u,top,front?2.17:1.42,2.19,.094,plaster,iron);
      slab(b,f,u-(front?3.23:2.22),u+(front?3.23:2.22),top+2.73,d,c('#b4b5b2'));
      for(const q of [-1,1])beam(b,p(u+q*(front?2.87:2),-1,d-.22),p(u+q*(front?2.87:2),top+2.63,d-.22),.206,.224,plaster);
      steps(b,at,f,u,front?5.78:2.16,top,d,sidewalk,west);
      if(west||front){
        const x=u+(front?-4.5:2.21);
        sign(group,f,x,2.14,.22,front?'ЦЕНТР ГИГИЕНЫ И ЭПИДЕМИОЛОГИИ':'ЛАБОРАТОРИЯ',front?3.45:1.93,.55,'#204664','#eeeede');
      }
      if(west){
        const x=u+1.84;
        steps(b,at,f,x,1.47,top,.87,sidewalk,false);
        const a=p(x,top,.82),v=p(x,0,8.71),delta=at(...to2(v))+.127-v[1];
        const z=p(x,delta,8.71);
        beam(b,a,z,1.49,.122,steel);
        for(const q of [-.687,.687])handrail(b,p(x+q,top,.82),p(x+q,delta,8.71),steel);
      }
    }
  }
  polygon(b,[ring],base+H+.03,c('#6e6d68'));
  const f=walls(ring,base)[5];
  for(let j=0;j<8;j++){
    const u=f.length*(.09+j*.116);
    block(b,f,u-.81,u+.81,H,H+.72,-8.36,-7.49,sidewalk);
    block(b,f,u-.92,u+.92,H+.72,H+.86,-8.44,-7.4,iron);
  }
  forecourt(pave,at,[[798.4,3186],[809.26,3186.28],[808.57,3224],[798.12,3223.81]],asphalt);
  forecourt(pave,at,[[825,3142],[839.72,3142.52],[838,3187.42],[821.89,3186.77]],asphalt);
  forecourt(pave,at,[[835.43,3183.26],[875.2,3184.21],[875.22,3186.1],[835.22,3185.31]],sidewalk);
  forecourt(pave,at,[[859.74,3184.6],[865.92,3184.67],[865.35,3198.94],[859.3,3198.55]],sidewalk);
  forecourt(pave,at,[[854.67,3191.63],[869.43,3191.75],[869.2,3198.37],[854.42,3197.92]],asphalt,.099);
  for(const [j,which] of ['eastShed','garages','small'].entries()){
    const plan=plans[which],y=mean(plan,at),h=j===0?8.09:3.55;
    for(const [i,f] of walls(plan,y).entries()){
      skin(b,f,-1.95,h,j?c('#c1b7a4'):c('#cbbfb1'),j?'concrete':'brick');
      skin(b,f,-1.98,.49,granite,'concrete',.023);
      trim(b,f,h-.21,.29,.159,j?iron:c('#965046'));
      // From the park side the light brick hall has tall windows with
      // a lattice. The openings face south across the yard (May 2019).
      if(j===0&&i===2){
        for(let r=0;r<7;r++){
          const u=f.length*(r+.5)/7;
          windowAt(b,f,u,1.94,2.31,4.94,.05,white,c('#a9a9b7'),{panes:2});
          block(b,f,u-1.23,u+1.23,5.33,5.61,.04,.16,sidewalk);
          plane(b,f,u-1.13,u+1.13,2.01,2.92,.118,dark);
          block(b,f,u-.046,u+.046,1.96,2.94,.122,.146,plaster);
          for(let k=0;k<=3;k++){
            const l=u-1.137+k*.568;
            for(let level=0;level<6;level++){
              const lo=2.96+level*.647;
              for(const x of [0,.558])beam(b,f.point(l+x,lo,.127),f.point(l+.558-x,lo+.647,.127),.023,.023,iron);
            }
          }
        }
        const a=f.length-.84;
        block(b,f,a-1.92,a+1,0,4.58,-18,.17,plaster);
        b.quad(f.point(a-1.89,6.66,.29),f.point(a+1.42,4.63,.29),f.point(a+1.42,4.63,-17.64),f.point(a-1.89,6.66,-17.64),c('#954a38'));
        b.face(f.point(a-1.89,6.66,.195),f.point(a+1.37,4.55,.195),f.point(a-1.89,4.55,.195),c('#97704d'));
        for(const u of [-.56,7.1,15.7,24.33,31.57])beam(b,f.point(u,-1.31,3.75),f.point(u,2.65,3.75),.102,.102,umber);
        beam(b,f.point(-.57,2.64,3.75),f.point(31.57,2.64,3.75),.121,.12,c('#d3aa55'));
      }else if(j===2&&(i===0||i===3)){
        const n=i===0?4:2;
        for(let m=0;m<n;m++){
          const u=f.length*(m+.5)/n;
          if(i===0&&m===1)doorAt(b,f,u,.11,1.1,2.37,.082,sidewalk,c('#633b34'));
          else windowAt(b,f,u,1.17,1.27,1.55,.079,sidewalk,dark,{panes:2});
        }
      }else if(i===(j===2?2:0)||i===1&&j===0||j===1&&(i===3||i===1)){
        const n=Math.round(f.length/4.1);
        for(let k=0;k<n;k++){
          const u=(k+.5)*f.length/n;
          const width=Math.min(f.length/n-.21,3.55);
          const foot=at(...to2(f.point(u,0,.42)))-y;
          const top=Math.min(h-.51,foot+2.79);
          plane(b,f,u-width/2,u+width/2,foot-.23,top,.056,k%2?iron:c('#71635a'));
          block(b,f,u-.035,u+.035,foot-.24,top,.061,.11,steel);
          block(b,f,u-width/2-.12,u+width/2+.12,top,top+.15,0,.155,granite);
        }
      }else{
        for(let x=.4;x<f.length-.24;x+=4.1){
          block(b,f,x,x+.127,-1.75,h-.18,.01,.092,sidewalk);
          if(x+1.18<f.length)plane(b,f,x+.51,x+1.11,h-.88,h-.56,.067,iron);
        }
        if(j===1)doorAt(b,f,4.57,.479,1.17,2.14,.086,sidewalk,iron);
      }
    }
    hippedRoof(b,polygon,plan,y+h,j===0?1.46:.17,j===0?c('#a05248'):iron,'hip',plaster);
    apron(pave,at,walls(plan,y)[0],0,Math.hypot(plan[1][0]-plan[0][0],plan[1][1]-plan[0][1]),0,6.7,asphalt,.085);
    if(j===1)forecourt(pave,at,[[792,3265],[808,3266],[807,3297],[781,3296],[782,3288],[794,3287]],asphalt,.077);
  }
}

function bank(b,pave,group,at,polygon){
  const ring=plans.bank,base=mean(ring,at),wall=c('#994937'),relief=c('#a2513c');
  const metal=c('#909595'),darkBrick=c('#72382d'),H=12.73;
  const fs=walls(ring,base),f=fs[1],L=f.length,M=L/2;
  const P=f.point;
  for(const [i,s] of fs.entries()){
    const n=s.length;
    skin(b,s,-2.25,.95,c('#614b48'),'concrete');
    skin(b,s,.94,H,wall);
    for(const h of [1.01,4.39,4.57,8.28,8.61,12.25,12.52])trim(b,s,h,.114,.124,darkBrick);
    for(const u of [.42,n-.42])block(b,s,u-.26,u+.26,.8,H,0,.089,relief);
    if(i===1)continue;
    const count=i===3?9:4;
    for(let j=0;j<count;j++){
      const x=n*(j+.5)/count;
      for(let k=0;k<3;k++)win(b,s,x,1.96+3.64*k,1.7,1.81,panes[(j+k)%6]);
    }
    if(i!==3){
      b.face(s.point(0,H),s.point(n,H),s.point(n/2,H+4.37),wall);
      for(const x of [n*.43,n*.57])win(b,s,x,13.01,1.17,2.09,panes[0],plaster,true);
    }
  }
  const columns=[M-6.88,M-2.15,M+2.15,M+6.88];
  for(const u of columns){
    block(b,f,u-.32,u+.32,4.53,H+.33,-.017,.45,darkBrick);
    for(const h of [4.62,8.37,H-.32])block(b,f,u-.45,u+.45,h,h+.2,.12,.55,relief);
  }
  for(const [j,x] of [3.26,8.63,M-4.56,M,M+4.56,L-8.61,L-3.23].entries()){
    const middle=j>=2&&j<=4;
    if(!middle)win(b,f,x,1.97,1.96,1.7,panes[j%6],plaster,j===0||j===6);
    win(b,f,x,middle?5.39:5.67,j===3?2.66:1.93,middle?1.48:1.93,panes[(j+1)%6],plaster,middle);
    win(b,f,x,9.28,j===3?2.76:1.96,1.95,panes[(j+3)%6]);
  }
  // Staggered brick corbels below the three belts, and masonry trim at the piers.
    for(let u=.38;u<L-.17;u+=.421){
    for(const h of [4.04,8.08,8.79,12.14]){
      if(columns.some(v=>Math.abs(u-v)<.61)||h===4.04&&(u<4.54||u>L-4.54))continue;
      block(b,f,u-.123,u+.121,h,h+.188,.015,.171,relief);
    }
  }
  for(const x of [.41,L-.42]){
    for(let h=.97;h<H;h+=.36)block(b,f,x-.37,x+.37,h,h+.12,.06,.226,darkBrick);
    pipe(b,[P(x,H,.29),P(x,1.14,.29),P(x,.84,.56)],.073,iron,7);
  }
  const depth=fs[0].length,rr=c('#949e9f'),roofHeight=4.44;
  const roof=(u,v)=>P(u,H+Math.min(v,depth-v)*2*roofHeight/depth+.063,-v);
  for(const v of [-.46,depth+.46]){
    b.quad(roof(-.5,v),roof(L+.5,v),roof(L+.5,depth/2),roof(-.5,depth/2),rr,cladding('roof',0,L,0,depth/2));
    beam(b,roof(-.61,v),roof(L+.61,v),.18,.18,iron);
    for(let x=0;x<L;x+=1.42)beam(b,plus(roof(x,v),.042),plus(roof(x,depth/2),.042),.077,.053,metal);
    const e=v<0?2.93:depth-2.93,st=v<0?1:-1;
    for(let x=1.86;x<L-1;x+=2.82){
      if(v<0&&Math.abs(x-M)<6.56)continue;
      const pane=(u,y)=>plus(roof(u,y),.145);
      const lo=pane(x-.62,e),hi=pane(x+.62,e+st*1.7),a=pane(x+.62,e),d=pane(x-.62,e+st*1.7);
      b.quad(lo,a,hi,d,panes[4]);
      for(const [a1,a2] of [[lo,a],[a,hi],[hi,d],[d,lo]])beam(b,a1,a2,.12,.12,metal);
    }
  }
  beam(b,roof(0,depth/2),roof(L,depth/2),.19,.23,steel);
  const gH=4.43,w=7.18;
  b.face(P(M-w,H-.065,.386),P(M+w,H-.065,.386),P(M,H+gH,.386),wall);
  for(const dir of [-1,1]){
    const u=M+dir*w;
    b.face(P(u,H,.58),P(M,H+gH+.22,.58),P(M,H+gH+.22,-depth*.5),rr);
    b.face(P(u,H,.58),P(M,H+gH+.22,-depth*.5),P(u,H,-.86),rr);
    beam(b,P(u,H,.63),P(M,H+gH+.22,.63),.27,.22,iron);
    beam(b,P(u,H,.59),P(M,H+gH+.22,-depth*.5),.084,.11,metal);
  }
  win(b,f,M,H-.32,2.69,1.84,panes[2],plaster,true,.422,3);
  const arc=plans.arc;
  const arcFrames=walls(arc,base);
  for(const [j,s] of arcFrames.entries()){
    if(j===arcFrames.length-1)continue;
    const width=s.length;
    skin(b,s,-1.13,1.08,c('#584847'),'concrete');
    skin(b,s,1.04,4.61,c('#d9d6c9'),'plaster');
    if(j===0||j===8)doorAt(b,s,width/2,.916,1.96,2.46,.05,white,panes[0]);
    else{
      skin(b,s,1.13,4.2,panes[(j+2)%6],'glass',.089,.067,width-.067);
      for(const x of [.066,width/2,width-.066])block(b,s,x-.034,x+.034,1.04,4.23,.089,.165,plaster);
      trim(b,s,3.44,.076,.164,plaster,0,width);
    }
    trim(b,s,4.27,1.03,.385,plaster,-.089,width+.089);
    trim(b,s,4.28,.098,.401,c('#248452'),-.09,width+.09);
    trim(b,s,5.29,.092,.434,metal,-.126,width+.126);
  }
  polygon(b,[arc],base+5.29,metal);
  const name=arcFrames[4];
  sign(group,name,name.length/2,4.82,.44,'СБЕРБАНК',5.02,.79,'#e1ded2','#166741');
  for(const side of [-1,1]){
    const x=M+side*9.16;
    const end=steps(b,at,f,x,3.16,.925,2.7,granite);
    const g=side<0?arcFrames[0]:arcFrames[8];
    const u=side<0?-.03:g.length;
    block(b,g,Math.min(u,0),Math.max(u,g.length),-1,.928,-.36,2,granite);
    for(const delta of [-1.32,1.32]){
      const X=x+delta;
      beam(b,P(X,1,1.57),P(X,3.96,1.57),.078,.083,iron);
    }
    slab(b,f,x-1.66,x+1.66,3.99,2.37,darkBrick);
    apron(pave,at,f,x-2,x+2,0,end+4,sidewalk,.124);
  }
  ramp(b,at,f,M-10.58,1.8,8.43,1.38,.929,-1);
  for(let i=0;i<28;i++){
    const y=1+i*.441;
    beam(b,P(.03,y,.32),P(.84,y,.32),.048,.037,iron);
  }
  for(const u of [.051,.822])beam(b,P(u,.51,.32),P(u,H+.23,.32),.05,.05,iron);
  // Low red roof and enclosed connection behind the main building.
  const rear=plans.bankYard;
  for(const [i,s] of walls(rear,base).entries()){
    skin(b,s,-2.06,4.82,c('#99513e'));
    if(i===1||i===3)for(let u=2.18;u<s.length-1;u+=4.46)win(b,s,u,1.68,1.64,1.68,panes[3]);
  }
  hippedRoof(b,polygon,[rear[4],rear[1].map((x,j)=>x+(rear[1][j]-rear[2][j])*.155),rear[2],rear[3]],base+4.8,2.29,c('#a34333'),'hip',relief);
  polygon(b,[rear],base+4.78,c('#a24b3a'));
  apron(pave,at,f,-1.4,L+5.4,.02,21.02,asphalt,.089);
  apron(pave,at,f,0,L,0,9.36,sidewalk,.113);
  const rail=u=>{
    const pos=P(u,0,19.39);
    return [pos[0],at(...to2(pos))+.079,pos[2]];
  };
  for(let i=0;i<3;i++){
    const a=[-1,13.7,28.1][i],z=[9.84,24,41][i];
    for(let u=a;u<z;u+=2.4)handrail(b,rail(u),rail(Math.min(u+2.398,z)),iron,.69,2.42);
  }
  for(const x of [1.8,36.6])furniture(b,at,['urn',...to2(P(x,0,4))]);
  return f;
}

function supermarket(b,pave,group,at,polygon,Triangles,mat){
  const ring=plans.store,base=mean(ring,at),H=5.14,fs=walls(ring,base);
  for(const [i,f] of fs.entries()){
    skin(b,f,-2.8,.61,granite,'concrete');
    skin(b,f,.61,H,c('#c6b998'),'plaster');
    trim(b,f,.53,.172,.1,sidewalk);trim(b,f,H-.13,.24,.123,steel);
    if(i===1)continue;
    const n=Math.round(f.length/3.7);
    for(let j=1;j<n;j++){
      const u=f.length*j/n;
      block(b,f,u-.038,u+.038,.62,H,.0,.072,plaster);
    }
    if(i===0||i===3){
      for(let u=4;u<f.length-2;u+=8.58){
        block(b,f,u-1.66,u+1.66,-.42,3.47,.01,.16,steel);
        for(let y=.31;y<3.45;y+=.221)trim(b,f,y,.03,.18,iron,u-1.65,u+1.65);
      }
    }
  }
  polygon(b,[ring],base+H,steel);
  const f=fs[1],L=f.length,split=L*.59,x=split-3.72,p=f.point;
  const shopFrames=Array.from({length:16},(_,i)=>L*(i+.5)/16);
  for(let j=0;j<16;j++){
    const u=shopFrames[j];
    if(Math.abs(u-x)<2.14)continue;
    skin(b,f,1.04,3.76,panes[(j*2)%5],'glass',.069,u-1.16,u+1.16);
    for(const q of [-1.16,0,1.16])block(b,f,u+q-.043,u+q+.043,1.01,3.77,.064,.146,white);
    for(const y of [1,3.02,3.72])trim(b,f,y,.08,.14,white,u-1.19,u+1.19);
  }
  block(b,f,x-2.44,x+2.44,.21,3.9,0,.27,plaster);
  doorAt(b,f,x,.442,2.83,2.57,.299,white,panes[1]);
  for(const q of [-1.42,0,1.42])block(b,f,x+q-.04,x+q+.04,.45,3.06,.33,.45,white);
  slab(b,f,x-2.92,x+2.92,3.64,1.28,white);
  steps(b,at,f,x,5.16,.44,1.28,sidewalk,false);
  for(let j=0;j<8;j++){
    const u=4.15+j*4.33,v=-6.85-(j*11%32);
    block(b,f,u-.86,u+.86,H,H+.67,v-1.32,v+.39,plaster);
    block(b,f,u-.96,u+.96,H+.66,H+.76,v-1.41,v+.44,iron);
  }
  for(let j=0;j<6;j++){
    const [x,y,z]=p(9+j*3.78,H,-24.32);
    shell(b,x,z,y,y+1.3,.21,.21,iron,10);disc(b,x,z,y+1.31,.27,steel,10);
  }
  apron(pave,at,f,-2,L+2,0,6,sidewalk,.104);
  apron(pave,at,f,9.67,24.72,6,14.2,sidewalk,.106);
  apron(pave,at,f,L,L+6.85,-26,13.95,asphalt,.084);
  for(const u of [9.77,16.24,24.58]){
    const pt=d=>{const pos=p(u,0,d);return [pos[0],at(...to2(pos))+.091,pos[2]];};
    for(let k=0;k<5;k++)handrail(b,pt(6.27+k*1.54),pt(7.81+k*1.54),steel,.93,1.6);
  }
  for(const u of [x-4.29,x+4.25]){
    const pt=p(u,0,4),y=at(...to2(pt))-base;
    block(b,f,u-.11,u+.11,y,y+2.1,3.79,4.21,darkBrickRed);
    block(b,f,u-.56,u+.56,y+.47,y+2.16,3.85,4.15,darkBrickRed);
    for(let i=0;i<3;i++)plane(b,f,u-.4,u+.4,y+.86+i*.35,y+1.18+i*.35,4.156,i===1?plaster:sidewalk);
  }
  const variants={};
  for(const key of ['semya','lenta','2025']){
    const old=key==='semya',lenta=key==='lenta';
    const g=variants[key]=new THREE.Group(),skinBatch=new Triangles();
    const color=old?'#e7cd4e':lenta?'#14499a':'#137341';
    const side=old?'#176339':lenta?'#f8bd22':'#fbfaf5';
    const edge=old?'#146432':lenta?'#ffc629':'#f2f2dc';
    trim(skinBatch,f,3.79,1.37,.26,c(color),-.1,split);
    trim(skinBatch,f,3.76,.09,.293,c(side),-.1,split);
    block(skinBatch,f,split,L,3.78,5.184,.037,.217,plaster);
    const shopName=old?'Семья':lenta?'ЛЕНТА':'⑤  Пятёрочка';
    sign(g,f,split-4.9,4.5,.304,shopName,old?8.44:9.42,1.25,old?'#237338':color,old?'#f8ec89':edge);
    if(key!=='2025')sign(g,f,6.8,4.49,.287,'С У П Е Р М А Р К Е Т',11.74,1.08,color,lenta?'#ffffff':'#164628');
    if(old){
      block(skinBatch,f,split,L,.56,5.19,.013,.36,c('#c8c1ae'));
      sign(g,f,L-3.72,4.21,.49,'ВСЯ САНТЕХНИКА',7.1,1.67,'#4f4033','#fff7df');
      sign(g,f,L-10.75,4.21,.49,'РЕКЛАМА',6.79,1.67,'#eadbc2','#b63524');
      for(let i=0;i<4;i++){
        const x=L-2.08-i*3.846;
        const fill=['#4986a3','#4c6e96','#e8c283','#d6c7ae'][i];
        block(skinBatch,f,x-1.78,x+1.78,.74,3.12,.36,.429,c(fill));
        for(let k=0;k<6;k++)plane(skinBatch,f,x-1.25,x+1.38-k*.13,2.66-k*.213,2.721-k*.213,.473,white);
      }
    }else{
      sign(g,f,split+2.52,4.45,.235,'АРМАКС',4.65,.96,'#696558','#e8e6d0');
      sign(g,f,split+7.12,4.45,.235,'OZON',3.87,.96,'#ecede5','#374f92');
      sign(g,f,L-3.32,4.45,.235,'ОПТИКА',6.07,.93,'#d8d4b6','#635633');
      sign(g,f,x,3.31,.32,'АПТЕКА',3.62,.52,'#e2dec7','#728732');
    }
    g.add(skinBatch.mesh(mat));g.name='50 лет ВЛКСМ, 2В/1 · '+shopName;group.add(g);
  }
  const select=key=>{
    for(const [id,g] of Object.entries(variants))g.visible=id===key;
  };
  select('2025');
  return select;
}
const darkBrickRed=c('#a23e32');

export function eastLandmarks(ground,scene,{Triangles,collision,polygon}){
  const group=new THREE.Group(),mat=worksMaterial(),body=new Triangles(),pave=new Triangles(),at=ground.heightAt;
  group.name='Сивкова и 50 лет ВЛКСМ';
  const detail=hallDetails(Triangles,group,mat,'Подходы к городским зданиям',true);
  for(const plan of Object.values(plans))collision.insert([plan]);
  mosque(body,pave,at,polygon,collision);
  hygiene(body,pave,group,at,polygon,collision);
  const f=bank(body,pave,group,at,polygon);
  const selectStore=supermarket(body,pave,group,at,polygon,Triangles,mat);
  const cars=[[899.62,3174,182],[903.4,3174,182],[941.14,3174,6],[945.16,3174,2],[854.6,3193,178],
    [828,3153,84],[828,3156,88],[828,3164,88],[828,3173,90],[803.4,3209,0]];
  for(const u of [2.31,5.54,8.72,14.1,17.3,25.42,29.07,32.43,38.87])cars.push([...to2(f.point(u,0,13.98)),u<8?255:78]);
  const tones=['#afb3b9','#535f6e','#8d3c36','#555754','#e6e1d2','#bfc8ce'];
  for(const [i,[x,z,a]] of cars.entries()){
    addVehicle(body,detail,[x,at(x,z)+.11,z],a,['vaz2109','vaz2107','niva'][i%3],{paint:tones[(i*5)%6]});
  }
  const mesh=body.mesh(mat);
  mesh.castShadow=true;
  group.add(mesh,pave.mesh(mat));scene.add(group);
  return {selectStore,update:detail.update};
}
