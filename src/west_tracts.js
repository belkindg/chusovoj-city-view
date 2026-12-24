import {surface} from './west_yards.js';
import {col} from './ne_pol_houses.js';
import {beam} from './plant.js';

// Mown grass, dry tracks, young growth and wet hollows. The outside strips
// soften the transition to the underlying woodland texture at flight height.
const grass = [
  ['#919c60','#9ba467','#929c5e'],
  ['#999d65','#ada673','#969c65'],
  ['#89985a','#7c8f55','#88945a'],
  ['#829855','#728953','#899b5b']
];
const seedheads = ['#95884c','#859141','#a6a163','#8b9848','#b4aa6a'].map(c=>col(c));

function mix(a,b,t) {
  return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
}

function margin(c,a,b,seed) {
  const n=Math.min(12,Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/5));
  // A few tussocks at the unmown edge. Root every tuft in the actual DEM.
  for(let i=0;i<n;i++){
    const [x,z]=mix(a,b,(i+.35+.26*Math.sin(seed+i))/n);
    const y=c.at(x,z)-.035;
    for(let j=0;j<5;j++){
      const t=seed+i*3.7+j*2.51,ox=.19*Math.cos(t),oz=.19*Math.sin(t);
      const base=[x+ox,y,z+oz], tip=[x+2*ox,y+.48+.19*Math.sin(4.7*t),z+2*oz];
      const paint=seedheads[(seed+i+j)%seedheads.length];
      c.fine.face(base, [x+ox-oz*.68,y,z+oz+ox*.68],tip,paint);
    }
  }
}

// A broken 12 x 8 m rectangle is still discernible in the Brusun clearing.
// Its function and wall height are unknown. Keep the trace at ground level.
function remains(c,p){
  const colors=['#7c7163','#998978','#b0a391','#796753'].map(t=>col(t));
  const pt=([x,z])=>[x,c.at(x,z)+.027,z];
  for(let i=0;i<p.length;i++){
    const a=p[i], b=p[(i+1)%p.length], n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.55);
    for(let j=0;j<n;j++){
      if((3*i+j)%7===2)continue;
      const u=mix(a,b,j/n), v=mix(a,b,(j+.91)/n);
      beam(c.b,pt(u),pt(v),.29+.04*(j%3),.16+.052*((i+j)%3),colors[(j+i)%4]);
    }
  }
  for(let i=1;i<=17;i++){
    const u=(i*17%23+1)/25, v=(i*7%19+1)/21;
    const a=mix(p[0],p[1],u), b=mix(p[3],p[2],u);
    const [x,z]=mix(a,b,v);
    beam(c.detail,pt([x,z]),pt([x+.35*Math.cos(i),z+.73*Math.sin(i)]),
         .29,.13,colors[i%4]);
  }
}

export function detail(cell, ground, context, plan) {
  for(const p of plan.remains)remains(cell(...p[0]),p);
  for(const [tone,p] of plan.swaths){
    const colors=grass[tone], stops=[0,.19,.79,1], n=p.length;
    for(let i=0;i+1<n/2;i++){
      const a=p[i],b=p[i+1],u=p[n-1-i],v=p[n-2-i];
      const c=cell(...a);
      for(let j=0;j<3;j++){
        const l=stops[j],r=stops[j+1];
        const q=[mix(a,u,l),mix(b,v,l),mix(b,v,r),mix(a,u,r)];
        surface(c,ground.west,q,'grass',.012+.004*tone,colors[j]);
      }
      const seed=Math.abs(Math.round(3*a[0]+5*a[1]));
      if(seed%2)margin(c,a,b,seed);
      else margin(c,u,v,seed);
    }
  }
}
