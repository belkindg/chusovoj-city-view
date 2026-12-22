// Мост улицы Пушкина в Скальном. OSM 821904216, русло 1028620557.
// The centre line is also the centre of the existing gap in the gravel road.
// Keep the original map label and index, and replace just the generic span.
import { Color } from 'three';
import { beam } from './plant.js';

const a=[9518.18,-7271.06],b=[9540.91,-7252.15];
const x0=(a[0]+b[0])/2,z0=(a[1]+b[1])/2;
const half=Math.hypot(b[0]-a[0],b[1]-a[1])/2;
const u=(b[0]-a[0])/(2*half),v=(b[1]-a[1])/(2*half);
const xy=(s,q)=>[x0+u*s-v*q,z0+v*s+u*q];
const along=(x,z)=>(x-x0)*u+(z-z0)*v;
const across=(x,z)=>(z-z0)*u-(x-x0)*v;
const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
const mix=(a,b,t)=>a+(b-a)*t;
const location={x:x0,z:z0};

export function prepare(data) {
  const record=data.roads.find(([,width,name,bridge,,p])=>bridge&&name==='улица Пушкина'&&
    Math.hypot(p[0]-b[0],p[1]-b[1])<.2&&Math.hypot(p[2]-a[0],p[3]-a[1])<.2);
  if (record)record[3]=false;
}

// Smooth transitions from a constant-grade deck to the two existing banks.
const blend=36;
function grade(s) {
  const deck=153.23-.022*s;
  if(Math.abs(s)<=half)return deck;
  const side=Math.sign(s);
  const span=blend-half;
  const t=Math.min(1,(Math.abs(s)-half)/span);
  const inner=153.23-.022*half*side;
  const outer=side>0?152.12:154.99;
  const slope=side>0?.022:.083;
  return mix(inner,outer,smooth(t))+span*t*(1-t)*((1-t)*-.022*side-t*slope);
}
function roadWeight(s,q) {
  return smooth((blend-Math.abs(s))/6)*smooth((9-Math.abs(q))/4.8);
}

// Water runs from the north-east towards the valley. Heights were fitted to
// the DEM banks on each side and kept monotonically descending under the span.
const reach=[
  [9597.2,-7338.5,152.64],[9578.69,-7325.61,152.1],[9569.2,-7321.68,151.88],
  [9538.79,-7270.53,150.73],[9513.91,-7247.32,150.06],[9508.38,-7219.39,149.61],
  [9485.07,-7223.32,148.85],[9476.78,-7205.22,148.12],[9463.5,-7193.93,147.62]
];
const flow=[];
let total=0;
for(let k=1;k<reach.length;k++){
  const start=reach[k-1],end=reach[k],dx=end[0]-start[0],dz=end[1]-start[1];
  const d=Math.hypot(dx,dz);
  flow.push({start,end,dx,dz,d,t:total});
  total+=d;
}
function creek(x,z) {
  let best=11*11,h,t;
  for(const e of flow){
    const dx=x-e.start[0],dz=z-e.start[1];
    const k=Math.max(0,Math.min(1,(dx*e.dx+dz*e.dz)/(e.d*e.d)));
    const dd=(dx-k*e.dx)**2+(dz-k*e.dz)**2;
    if(dd>=best)continue;
    best=dd;h=mix(e.start[2],e.end[2],k);t=e.t+k*e.d;
  }
  if(h===undefined)return;
  const d=Math.sqrt(best);
  const w=smooth((10.5-d)/7)*smooth(Math.min(t,total-t)/10);
  return {h:h-.18+Math.max(0,d-1.22)*.29,w,d};
}
function shape(x,z,y) {
  const s=along(x,z),q=across(x,z);
  const stream=creek(x,z);
  const road=roadWeight(s,q);
  if(!road&&!stream?.w)return;
  let level=stream?mix(y,stream.h,stream.w):y;
  if(road){
    const bank=smooth((Math.abs(s)-11.1)/3.9);
    const deck=grade(s);
    const bed=Math.min(level,deck-.97-.065*(half-Math.abs(s)));
    level=mix(level,mix(bed,deck-.096,bank),road);
  }
  return {y:level,weight:Math.max(road,stream?.w||0),
    distance:road?Math.max(-.86,(Math.abs(q)-3.2)/3):stream.d};
}
export function bridgeGrades() {
  const sections=[{bounds:[9493,-7295,9566,-7228],spacing:1.5,gradeGround:shape}];
  for(const {start:p,end:q} of flow) {
    // Local boxes, avoiding a large high-resolution rectangle across the valley.
    const bounds=[Math.min(p[0],q[0])-11,Math.min(p[1],q[1])-11,
                  Math.max(p[0],q[0])+11,Math.max(p[1],q[1])+11];
    sections.push({bounds,spacing:1.5,gradeGround:shape});
  }
  return sections;
}

export const trees=[];
for(const e of flow) {
  for(let i=1;i<e.d;i+=3.6) for(const side of [-1,1]) {
    const k=Math.round((e.t+i)*7+side*2);
    const q=side*(3.25+(k%9)*.6);
    const x=e.start[0]+(e.dx*i-e.dz*q)/e.d,z=e.start[1]+(e.dz*i+e.dx*q)/e.d;
    if(Math.abs(across(x,z))<7.2)continue;
    const shrub=k%4===0;
    trees.push([x,z,shrub?1.6+k%6*.11:6.5+k%11*.45,shrub?6:k%3,k%5]);
  }
}
function water(ground,batch) {
  const bank=new Color(0x736c50),surface=new Color(0x648179),worn=new Color(0x9d9570);
  let prev;
  for(const e of flow) {
    const n=Math.ceil(e.d/1.9);
    for(let i=prev?1:0;i<=n;i++){
      const k=i/n,s=e.t+k*e.d;
      const x=mix(e.start[0],e.end[0],k),z=mix(e.start[1],e.end[1],k);
      const y=mix(e.start[2],e.end[2],k);
      const width=(.87+.095*Math.sin(s*.8)+.094*Math.sin(s*.14))*smooth(Math.min(s,total-s)/9);
      const point=(q,h)=>[x-e.dz*q/e.d,h,z+e.dx*q/e.d];
      const edge=q=>{
        const [a,,b]=point(q,y);
        return [a,Math.max(y+.02,ground.heightAt(a,b)+.045),b];
      };
      const next=[edge(-width-.48),point(-width,y),point(width,y),edge(width+.48)];
      if(prev) {
        for(let j=0;j<3;j++)batch.quad(prev[j],prev[j+1],next[j+1],next[j],j===1?surface:bank);
        if(i%5===2&&width>.5)batch.face(point(-.70,y+.013),point(-.38,y+.012),
          [prev[1][0],prev[1][1]+.011,prev[1][2]],worn);
      }
      prev=next;
    }
  }
}

export function buildBridge(ground,tile,material,collision,bridges) {
  const batch=tile.at(location),gravel=tile.at(location,material);
  const cement=new Color(0x9b988d),sideWall=new Color(0x878678),bottom=new Color(0x686a61);
  const rail=new Color(0x677875),trim=new Color(0xadb2a6),dark=new Color(0x41423d);
  const earth=new Color(0xc6b493),aggregate=new Color(0xb6a68e);
  water(ground,batch);
  function height(s,q) {
    const p=xy(s,q);
    const outer=ground.heightAt(...p)+.044;
    return mix(outer,grade(s)-Math.abs(q)*.006,roadWeight(s,q));
  }
  const pos=(s,q,h)=>{const [x,z]=xy(s,q);return [x,height(s,q)+h,z];};
  const block=(s1,s2,q,y,width,depth,paint)=>beam(batch,pos(s1,q,y),pos(s2,q,y),width,depth,paint);
  const transverse=(s,h,width,depth,paint)=>beam(batch,pos(s,-3.27,h),pos(s,3.27,h),width,depth,paint);
  for(let i=-36;i<36;i++) {
    for(const side of [-1,1]){
      const q=side*2.75;
      gravel.quad(pos(i,0,0),pos(i,q,0),pos(i+1,q,0),pos(i+1,0,0),earth,
        [[.5,i/8],[side*.5+.5,i/8],[side*.5+.5,(i+1)/8],[.5,(i+1)/8]]);
      if(Math.abs(i+.5)>=15&&Math.abs(i+.5)<20){
        const toe=s=>{
          const [x,z]=xy(s,side*3.54);
          return [x,ground.heightAt(x,z)+.05,z];
        };
        batch.quad(pos(i,q,-.012),toe(i),toe(i+1),pos(i+1,q,-.012),aggregate);
      }
    }
  }
  // Continuous slab on three short spans with reinforced concrete abutments.
  block(-half,half,0,-.168,6.68,.272,cement);
  for(const q of [-2.85,-1.45,0,1.45,2.85])block(-half,half,q,-.524,.345,.47,bottom);
  for(const s of [-5,5]){
    transverse(s,-.86,.62,.34,sideWall);
    for(const q of [-2.5,0,2.5])beam(batch,pos(s,q,-3.6),pos(s,q,-.89),.48,.52,cement);
  }
  for(const direction of [-1,1]){
    const s=direction*(half-.8);
    transverse(s,-1.29,1.31,2.27,sideWall);
    for(const side of [-1,1]){
      const q=3.20*side;
      beam(batch,pos(s,q,-.67),pos(s+direction*3.7,q+side*.47,-.77),.23,1.72,cement);
    }
    const t=direction*(half-.7);
    beam(batch,pos(t,-2.75,.006),pos(t,2.75,.006),.052,.014,dark);
  }
  for(const side of [-1,1]){
    const q=side*3.18;
    block(-half,half,side*3.035,.045,.57,.194,cement);
    block(-half-.9,half+.9,q,1.105,.074,.071,trim);
    for(const h of [.39,.75])block(-half-.9,half+.9,q,h,.062,.059,rail);
    for(let i=0;i<=16;i++){
      const s=mix(-half-.8,half+.8,i/16);
      beam(batch,pos(s,q,-.01),pos(s,q,1.135),.087,.091,rail);
      if(i%4===0)beam(batch,pos(s,q,.14),pos(s,q,.55),.106,.105,trim);
    }
    for(const end of [-1,1]){
      const foot=end*(half+3.5);
      beam(batch,pos(end*(half+.9),q,1.11),pos(foot,q,.32),.094,.092,rail);
      beam(batch,pos(foot,q,-.25),pos(foot,q,.36),.085,.085,rail);
    }
    const poly=[xy(-half-3,q-.061),xy(half+3,q-.061),xy(half+3,q+.061),xy(-half-3,q+.061)];
    collision.insert([poly]);
  }
  // A straight deck is exported as a standard span in DirectX. The browser
  // also needs the two eased approach profiles outside the bearing seats.
  const onRoad=(x,z)=>Math.abs(x-x0)<37&&Math.abs(z-z0)<34&&Math.abs(across(x,z))<3;
  bridges.push({a,b,width:5.5,lift:0,contains:(x,z)=>onRoad(x,z)&&Math.abs(along(x,z))<=half,
    heightAt:(x,z)=>grade(along(x,z))});
  bridges.push({lift:0,contains:(x,z)=>onRoad(x,z)&&Math.abs(along(x,z))<=blend,
    heightAt:(x,z)=>height(along(x,z),across(x,z))});
}
