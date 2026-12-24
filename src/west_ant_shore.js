// Bars of shingle below the willow strip, the tongue at the western landing,
// the lee of the central bend and the path across the flood meadow.
import plan from './west_ant_plan.json';
import {col} from './ne_pol_houses.js';
import {beam} from './plant.js';
import {trace,clamp} from './ne_pol_ground.js';

const bars=plan.bars;
const sand=col('#bbaa8d'),dark=col('#8b8269'),pearl=col('#c2b79a');
const rocks=['#887963','#736d60','#aea99b','#93887c','#c7b897'].map(col);
const willow=col('#7a803e'),straw=col('#ada165');

function shingle(c,point,id){
  const [x,,z]=point;
  for(let j=0;j<4;j++){
    const a=id*.13+2.39*j,w=.053+.06*Math.cos(a*2)**2,h=w*(.54+.24*Math.cos(a));
    const X=x+.26*Math.sin(a),Z=z+.25*Math.cos(a);
    const ground=c.at(X,Z)+.071;
    const top=[X,ground+h,Z],shade=rocks[(id+j)%rocks.length];
    const ring=[[X-w,ground-.059,Z],[X,ground-.051,Z+w*.7],[X+w,ground-.076,Z],[X,ground-.083,Z-w*.72]];
    for(let i=0;i<4;i++)c.fine.face(ring[i],ring[(i+1)%4],top,shade);
  }
}

function sedge(c,point,id){
  const [x,y,z]=point;
  for(let j=0;j<8;j++){
    const t=id+j*2.39,k=Math.sin(t),r=Math.cos(t);
    const w=.037+.015*k,h=.37+.25*Math.sin(t*.41)**2;
    const X=x+.34*r,Z=z+.34*k;
    c.fine.face([X+w*k,y-.12,Z-w*r],[X-w*k,y-.12,Z+w*r],
      [X+r*.14,y+h,Z+k*.15],j%3?willow:straw);
  }
}

// Local detail derived from the little open boat in the river photograph.
// The hull sits in the water beside the beach rather than across the track.
function skiff(cell,level){
  const x=-5677.15,z=-408.78,c=cell(x,z),b=c.detail;
  const p=(u,v,h)=>[x+.94*u-.341*v,level+h,z+.341*u+.94*v];
  const blue=col('#39566b'),sheet=col('#91a4a9'),timber=col('#987653'),dark=col('#485553');
  const hull=[[-1.89,.44,.31],[-1.38,.674,.29],[-.24,.73,.25],[.81,.664,.29],[1.52,.411,.378],[1.99,.018,.44]];
  for(let i=0;i<hull.length-1;i++){
    const [u,a,h]=hull[i],[v,d,k]=hull[i+1];
    for(const side of [-1,1]){
      const left=side*a,right=side*d;
      b.quad(p(u,left,h),p(v,right,k),p(v,right*.68,-.13),p(u,left*.68,-.13),blue);
      b.quad(p(u,left,h),p(u,left*.95,h-.053),p(v,right*.95,k-.053),p(v,right,k),sheet);
      b.quad(p(u,left*.95,h-.053),p(v,right*.95,k-.053),p(v,right*.63,.039),p(u,left*.63,.039),sheet);
    }
    b.quad(p(u,-a*.63,.039),p(u,a*.63,.039),p(v,d*.63,.039),p(v,-d*.63,.039),dark);
  }
  for(const [u,a,h] of [hull[0],hull.at(-1)])
    b.quad(p(u,-a,h),p(u,a,h),p(u,a*.68,-.13),p(u,-a*.68,-.13),sheet);
  for(const u of [-1.13,.11,.91])beam(b,p(u,-.59,.22),p(u,.59,.22),.24,.042,timber);
  beam(c.fine,p(-1.32,.07,.27),p(.94,.19,.31),.05,.044,timber);
  beam(c.fine,p(.91,.18,.31),p(1.43,.209,.32),.134,.032,timber);
  const a=-5673.22,q=-413.22,y=c.at(a,q);
  beam(b,[a,y-.14,q],[a,y+.45,q],.104,.094,timber);
  beam(c.fine,p(1.9,0,.41),[a,y+.29,q],.026,.025,col('#89795b'));
}

export function riverbank(cell,level){
  const rows=trace(plan.bank,2.14);
  // Smooth the normals over a few metres on the broader gravel bars. At
  // a bend a long miter from a single vertex would fold the sand back on
  // itself. Keep the waterline itself at its original measured vertices.
  const spans=[];
  for(const [i,t] of rows.entries()){
    const c=cell(t.x,t.z),u=(t.x+6300)*.9+(t.z+920)*Math.sqrt(.19);
    let width=0;
    for(const [start,stop,depth] of bars)if(u>start&&u<stop){
      const f=clamp((u-start)/(stop-start));
      width=Math.max(width,depth*Math.sin(Math.PI*f)**.55);
    }
    width*=.94+.065*Math.cos(t.s*.22)+.06*Math.sin(t.s*.037);
    const n=Math.min(6,Math.ceil(width*.36)),a=rows[Math.max(0,i-n)],b=rows[Math.min(rows.length-1,i+n)];
    const len=Math.hypot(b.z-a.z,b.x-a.x),nx=len?(b.z-a.z)/len:t.nx,nz=len?(a.x-b.x)/len:t.nz;
    const point=(d,h)=>{
      const x=t.x+nx*d,z=t.z+nz*d;
      return [x,c.at(x,z)+h,z];
    };
    const lip=.24*Math.sin(t.s*.88)+.19*Math.cos(t.s*.37);
    const q=[point(-.65,.028),point(.81+lip,.047)];
    if(width>0){
      for(const f of [.13,.26,.43,.66,1])q.push(point(1.1+width*f,.066));
    }else q.push(point(1.1,.058));
    // Lift adjacent corners together, as in the road builder. Otherwise
    // the narrow pitches between the DEM triangles can poke through.
    const prev=spans.at(-1);
    if(prev){
      const lift=(a,b)=>{
        const h=c.at((a[0]+b[0])*.5,(a[2]+b[2])*.5)+.016-(a[1]+b[1])*.5;
        if(h>0){a[1]+=h;b[1]+=h;}
      };
      for(let j=1;j<Math.max(q.length,prev.length);j++){
        const a=prev[Math.min(j-1,prev.length-1)],b=prev[Math.min(j,prev.length-1)];
        const d=q[Math.min(j,q.length-1)],e=q[Math.min(j-1,q.length-1)];
        lift(a,d);lift(b,d);lift(e,d);
      }
    }
    spans.push(q);
    if(width>3){
      const wash=.57+.43*Math.cos(t.s*.48);
      if(wash>.46)shingle(c,point(.72+wash*1.41,.082),i);
      if(i%3===1)shingle(c,point(1.43+width*.27,.082),i);
      if(width>8&&wash>.83)sedge(c,point(.82+width*.93,.065),i+3);
    }
    if(width<2.1&&i%4!==1)sedge(c,point(1.36+.54*Math.cos(i),.045),i);
  }
  for(let i=1;i<spans.length;i++){
    const near=spans[i],prev=spans[i-1],batch=cell(rows[i].x,rows[i].z).loose;
    for(let k=1;k<Math.max(near.length,prev.length);k++){
      const a=prev[Math.min(k-1,prev.length-1)],b=prev[Math.min(k,prev.length-1)];
      const d=near[Math.min(k,near.length-1)],e=near[Math.min(k-1,near.length-1)];
      const fill=k===1?dark:k<=4?sand:pearl;
      if(a===b)batch.face(a,d,e,fill);
      else if(d===e)batch.face(a,b,d,fill);
      else batch.quad(a,b,d,e,fill);
    }
  }
  skiff(cell,level);
}
