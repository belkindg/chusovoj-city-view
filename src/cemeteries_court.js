import {beam} from './plant.js';
import {trace,ribbon} from './ne_pol_ground.js';
import {drapePolygon} from './works.js';
import {colour,paintSet,pattern} from './cemeteries_material.js';

const iron=colour('#3e494a'),lead=colour('#555c5a'),cap=colour('#aaa493');
const stone=colour('#c0bfb8'),slab=colour('#aba9a2'),dark=colour('#676560');
const brick=paintSet('986254 966654 956957 a56d58 9b614f 874c3f');
const bronze=colour('#aa8655'),foil=colour('#dabb84'),oak=colour('#685944');
const road=colour('#74746f'),soil=colour('#695d4d');
const granite=paintSet('6e6a68 787673 89837e 615e5d 77716b 837773');
const pavers=paintSet('b4b2a9 bfbcb3 b9b6ad c1beb6 b3b0a5 b7b3a9 bcb9b0');
const opening=2.8;
const a=.925/Math.hypot(.925,.38),b=.38/Math.hypot(.925,.38);

function court(ctx,x,z){
  const {at,collision,b:batch}=ctx,ground=at(x,z);
  const p=(u,v,h)=>[x+a*u+b*v,ground+h,z-b*u+a*v];
  const flat=(u,v)=>[x+a*u+b*v,z-b*u+a*v];
  function protect(u,w,v,d){
    collision.insert([[flat(u,v),flat(w,v),flat(w,d),flat(u,d)]]);
  }
  function block(u,w,v,d,y,h,fill){
    const a=p(u,v,y),b=p(w,v,y),c=p(w,d,y),e=p(u,d,y);
    const A=p(u,v,h),B=p(w,v,h),C=p(w,d,h),E=p(u,d,h);
    batch.quad(a,b,B,A,fill);batch.quad(b,c,C,B,fill);
    batch.quad(c,e,E,C,fill);batch.quad(e,a,A,E,fill);
    batch.quad(A,E,C,B,fill);
  }
  function tile(u,w,v,d,level){
    block(u,w,v,d,-.13,level-.009,dark);
    const rows=Math.ceil((w-u)/.53),cols=Math.ceil((d-v)/.52);
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const left=u+(w-u)*i/rows+.006,right=u+(w-u)*(i+1)/rows-.006;
      const lo=v+(d-v)*j/cols+.006,hi=v+(d-v)*(j+1)/cols-.006;
      const fill=pavers[(7*i+5*j+i*j)%pavers.length];
      batch.quad(p(left,lo,level),p(left,hi,level),p(right,hi,level),p(right,lo,level),fill);
    }
  }
  return {p,flat,protect,block,tile};
}

function flowers(f,p,u,v,count,w,base){
  for(let j=0;j<count;j++){
    const z=v+w*((j+.5)/count-.5),x=u+.078*Math.sin(j*1.7);
    const h=base+.19+.117*(1+Math.cos(j*.63));
    const c=28+((j+7)%4);
    for(const s of [-1,1]){
      const p0=p(x-.113,z-.129*s,base-.01),p1=p(x+.113,z+.129*s,base-.01);
      pattern(f,c,p0,p1,p(x+.265,z+.19*s,h),p(x-.265,z-.19*s,h));
    }
  }
}

// Measured outline of the listed burial ground on Udarnika. Site inventory
// https://hospitals.permgaspi.ru/hospitals/view?id=162 and the regional
// boundary order of 21 December 2021, Пр55-01-06-532. The stone's finish,
// relief and planting are an interpretation. No individual names are inferred.
export function warMemorial(c){
  const {p,protect,block,tile}=court(c,1353.6,-1702.5);
  const {b:body,print}=c;
  // 20.4 × 22 perimeter with a 2.8 m opening gives 82 m of cast iron.
  function wall(u,v,du,dv,L){
    const along=(t,q,h)=>p(u+du*t-dv*q,v+dv*t+du*q,h);
    const span=(t,s,low,high,w,ink)=>beam(body,along(t,0,(low+high)/2),along(s,0,(low+high)/2),w,high-low,ink);
    const u1=u+du*L,v1=v+dv*L;
    protect(Math.min(u,u1)-.126,Math.max(u,u1)+.126,Math.min(v,v1)-.126,Math.max(v,v1)+.126);
    span(0,L,-.13,.255,.224,oak);
    for(let row=0;row<3;row++){
      const y=.003+.084*row;
      for(let l=row%2?-.133:0;l<L-.006;l+=.286){
        const j=Math.max(0,l),k=Math.min(L,l+.276);
        if(k>j)span(j,k,y,y+.074,.234,brick[(row*5+Math.round(l/.286))%brick.length]);
      }
    }
    span(0,L,.26,.324,.284,cap);
    const n=Math.ceil(L/2.39);
    for(let i=0;i<=n;i++){
      const t=L*i/n;
      const top=1.286+(i===0||i===n?.04:0);
      beam(body,along(t,0,.296),along(t,0,top),.069,.069,iron);
      beam(body,along(t,0,top),along(t,0,top+.035),.109,.109,lead);
      if(!i)continue;
      const l=L*(i-1)/n;
      span(l,t,1.135,1.183,.065,lead);
      span(l,t,.392,.422,.042,iron);
      pattern(print,6,along(l,0,.314),along(t,0,.314),along(t,0,1.287),along(l,0,1.287),iron);
    }
  }
  wall(-10.2,-11,1,0,20.4);wall(-10.2,11,1,0,20.4);
  wall(10.2,-11,0,1,22);
  wall(-10.2,-11,0,1,11-opening/2);wall(-10.2,opening/2,0,1,11-opening/2);
  // Paved net area 14 × 13.9 + 1.68 × 2.8 − 4.02 × 5 ≈ 179.2 m².
  tile(-10.2,-8.52,-1.4,1.4,.069);
  tile(-8.52,5.48,-6.95,6.95,.069);
  for(const sign of [-1,1]){
    const v=sign*8.36;
    for(let i=0;i<2;i++){
      const u=-8.35+7.08*i;
      block(u,u+6.6,v-1,v+1,-.06,.157,slab);
      block(u+.105,u+6.495,v-.887,v+.887,.155,.164,soil);
      protect(u,u+6.6,v-1,v+1);
      for(let j=0;j<15;j++)flowers(print,p,u+.32+j*.42,v,5,1.6,.16);
    }
    block(-8.55,5.54,sign*6.95-.046,sign*6.95+.046,-.026,.135,stone);
  }
  // Decorative stone plinth with a dressed edge; the smaller steps are
  // inset so every part of the memorial is contained by its 20.1 m² base.
  block(.34,4.36,-2.5,2.5,-.1,.202,slab);protect(.34,4.36,-2.5,2.5);
  block(.55,4.14,-2.26,2.26,.202,.36,cap);
  block(.73,4,-2.12,2.12,.36,.407,stone);
  for(let r=0;r<4;r++)for(let j=0;j<8;j++){
    const v=-1.655+.414*j;
    block(1.38,3.5,v,v+.406,.405+.157*r,.556+.157*r,granite[(r*2+j*5)%6]);
  }
  block(1.29,3.59,-1.75,1.75,1.032,1.14,stone);
  const low=1.14,high=5.375;
  function taper(u,w,axis,sign,reach,height){
    return [p(u,sign*axis,low),p(w,sign*axis,low),p(w-.075,sign*reach,height),p(u+.075,sign*reach,height)];
  }
  const l=taper(1.9,2.99,.893,-1,.571,high),r=taper(1.9,2.99,.893,1,.571,high);
  body.quad(...l,slab);body.quad(...r,slab);body.quad(l[3],r[3],r[2],l[2],stone);
  body.quad(l[0],r[0],r[3],l[3],stone);body.quad(l[1],l[2],r[2],r[1],cap);
  block(1.861,1.964,-.61,.61,1.523,2.841,dark);
  pattern(print,15,p(1.857,-.57,1.916),p(1.857,.57,1.916),p(1.857,.57,2.451),p(1.857,-.57,2.451));
  const star=t=>p(1.932,(t%2?.187:.451)*Math.sin(.2*Math.PI*t),4.362+(t%2?.187:.451)*Math.cos(.2*Math.PI*t));
  for(let j=0;j<10;j++)body.face(p(1.793,0,4.362),star(j),star(j+1),j%2?bronze:foil);
  flowers(print,p,1.041,0,12,2.75,.415);
}

// The second site has a much smaller paved square and a path to its east.
// Only the position and outline of its pedestal are legible in the imagery.
export function northMemorial(c){
  const {block,p,tile,flat,protect}=court(c,1296.5,-3619);
  tile(-3.4,3.4,-5.53,5.53,.077);
  const link=trace([flat(3.4,0),[1307.2,-3623.4]],.74);
  ribbon(c.street,c.at,link,[-1.3,0,1.3],.074,stone);
  block(.14,2.65,-4.18,-1.48,-.06,.228,cap);
  block(.31,2.48,-3.98,-1.68,.228,.392,slab);
  block(.61,2.12,-3.59,-2.02,.392,.773,dark);
  block(.594,2.13,-3.62,-1.99,.773,.839,stone);
  block(1.01,1.82,-3.34,-2.27,.839,3.461,lead);
  block(1.07,1.77,-3.29,-2.32,3.461,3.568,cap);
  protect(.14,2.65,-4.18,-1.48);
  flowers(c.print,p,.434,-2.813,5,1.72,.394);
}

export function parking(c){
  const loop=[[1291,-1687],[1312,-1697],[1323,-1679],[1302,-1664]];
  drapePolygon(c.street,c.at,loop,road,.063,1.65);
}
