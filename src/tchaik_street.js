// Street-side trees and the pedestrian links from the two forecourts to
// the existing street. Locations in tchaik_paths are derived from the wall
// edges and the existing drive ends. Widths and small plantings are estimates.
import {Color} from 'three';
import {beam} from './plant.js';
import plan from './tchaik_paths.json';

export function tchaikYards(layout){
  // Only trees under the new paving or in an entrance are retired. Keep the
  // shared yard data immutable for the other streets and the map export.
  const moved=new Set(plan.cleared.map(p=>p.join(',')));
  return {...layout,
    trees:layout.trees.filter(([x,z])=>!moved.has(x+','+z)).concat(plan.plant),
    cleared:[...layout.cleared,...plan.cleared],
    cars:layout.cars.concat(plan.vehicles),
    seats:layout.seats.filter(([type,x,z])=>type!=='bin'||!(
      x===612.05&&z===2704.93||x===465.05&&z===2232.1||x===471.65&&z===2246.14
    )).concat(plan.benches)
  };
}

// Slightly different lifts for a gravel spur, a shop landing and a footway.
// The driveway ends run into the original asphalt instead of covering it.
const finish=[
  [0x939184,.062],[0xb0aa98,.091],[0x85827d,.051],[0x998d7b,.059],
  [0xb1a99b,.094],[0xa89f90,.088]
].map(([color,h])=>[new Color(color),h]);
const bark=new Color('#625847'),lime=new Color('#d6d2c3'),iron=new Color('#393d3a');
const tones=[0x57743e,0x627f44,0x5c7647,0x59713e,0x627c43].map(c=>new Color(c));

function clippedTree(batch,x,y,z,h,j){
  const angle=j*2.367,scale=h/6.2,tone=tones[j%tones.length];
  const root=1.18+.11*Math.sin(angle),crotch=2.334*scale;
  const ring=(i,r,t)=>[x+Math.cos(i)*r,y+t,z+Math.sin(i)*r];
  const n=7;
  for(let i=0;i<n;i++){
    const a=angle+Math.PI*2*i/n,b=angle+Math.PI*2*(i+1)/n;
    batch.quad(ring(a,.181,-.113),ring(b,.181,-.113),ring(b,.15,root),ring(a,.15,root),lime);
    batch.quad(ring(a,.15,root),ring(b,.15,root),ring(b,.118,crotch),ring(a,.118,crotch),bark);
  }
  for(let i=0;i<3;i++)beam(batch,[x,y+crotch-.106,z],ring(angle+i*2.09,.583*scale,.523*h),.098,.101,bark);
  // Pollarded trees have a short bare stem and a crown that widens above
  // the cut. Keep the bottom of the crown well above the footway.
  let prev;
  for(const [k,[t,r]] of [[.38,.072],[.48,.177],[.693,.251],[.898,.197],[.998,.054]].entries()){
    const next=[];
    for(let i=0;i<n;i++){
      const a=angle+(i+.42*k)*Math.PI*2/n;
      next.push(ring(a,h*r*(1+.121*Math.cos(i*7.54+k)),h*t+.101*Math.sin(i*3.94+j+k)));
    }
    if(prev)for(let i=0;i<n;i++){
      const q=(i+1)%n;
      const c=tone.clone().multiplyScalar(.823+k*.054+.053*Math.cos(i*1.54+j));
      batch.quad(prev[i],prev[q],next[q],next[i],c);
    }
    if(k===0||k===4)for(let i=1;i<n-1;i++)batch.face(next[0],next[i],next[i+1],tone);
    prev=next;
  }
}

function lamp(batch,x,y,z){
  const point=(t,offset=0)=>[x+offset,y+t,z];
  for(const [a,b,w] of [[-.121,.223,.222],[.221,.783,.144],[.78,4.018,.078],[3.867,4.049,.206]])
    beam(batch,point(a),point(b),w,w,iron);
  const light=new Color('#e8dbbb');
  for(let i=0;i<4;i++){
    const edge=(k,t,w)=>[x+w*Math.cos(k*Math.PI/2+.3),y+t,z+w*Math.sin(k*Math.PI/2+.3)];
    const a=edge(i,4.047,.132),b=edge(i+1,4.047,.132);
    const c=edge(i+1,4.49,.261),d=edge(i,4.49,.261);
    batch.quad(a,b,c,d,light);
    beam(batch,a,d,.022,.022,iron);
    batch.face(c,d,point(4.666),iron);
  }
}

function railing(batch,a,b,at){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.671);
  const pos=(i,h)=>{
    const t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    return [x,at(x,z)+h,z];
  };
  for(let i=0;i<=n;i++){
    beam(batch,pos(i,-.041),pos(i,.639),.047,.047,iron);
    if(!i)continue;
    for(const h of [.123,.416])beam(batch,pos(i-1,h),pos(i,h),.029,.029,iron);
    for(let j=0;j<6;j++){
      const arc=k=>pos(i-1+k/6,.239+.331*Math.sin(k*Math.PI/6));
      beam(batch,arc(j),arc(j+1),.022,.022,iron);
    }
  }
}

export function tchaikStreet({surface,at,details,pavement}){
  for(const [points,k] of plan.plots){
    const [tint,h]=finish[k];
    pavement(surface,at,points,tint,h,false,1.65);
  }
  for(const [i,[x,z,h]] of plan.limes.entries())
    details.add([x,0,z],batch=>clippedTree(batch,x,at(x,z),z,h,i));
  for(const [x,z] of plan.lamps)
    details.add([x,0,z],batch=>lamp(batch,x,at(x,z),z));
  for(const [a,b] of plan.hedges)
    details.add([a[0],0,a[1]],batch=>railing(batch,a,b,at));
}
