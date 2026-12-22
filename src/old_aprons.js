import benches from './city_aprons.json';
import estates from './city_estates.json';
// Local benches on the hillside streets. Levels are relative to the map
// datum. Each entry carries lane and track segments with protected
// half-widths, followed by the neighbouring buildings to keep in place.
import sites from './old_aprons.json';
import houses from './old_district.json';
import {distance} from './newtown_ground.js';
import {frames, clamp} from './newtown_forms.js';

const cells=new Set(), key=(i,j)=>8192*j+i;
export const onOldApron=(x,z)=>cells.has(key(Math.floor(x/28),Math.floor(z/28)));

function ease(t){
  t=clamp(t,0,1);
  return t*t*(3-2*t);
}
function edges(ring){
  return ring.map(([x,z],i)=>{
    const [a,b]=ring[(i+1)%ring.length],dx=a-x,dz=b-z;
    return {x,z,dx,dz,inv:1/(dx*dx+dz*dz)};
  });
}
// The coarse spoil-bank inset left a ridge across the parking strip.
// Join the west shed and the access lane, keeping the track to the east.
const depotLot={
  bounds:[-1313,-2179,-1283.45,-2123],
  gradeGround(x,z,y){
    const weight=ease((x+1313)/8)*ease((-1283.45-x)/2.5)*ease((z+2179)/10)*ease((-2123-z)/10);
    if(!weight)return;
    const level=5.46+.004*(x+1306)+.005*(z+2153);
    return {distance:0,weight,y:y+(level-y)*weight};
  }
};
export function oldAprons(data,ground){
  const sections=[depotLot];
  const contours=new Map();
  for(const [,,rings,id] of data.buildings)contours.set(Number(id),rings[0]);
  const perimeter=flat=>{
    const ring=[];
    for(let i=0;i<flat.length;i+=2)ring.push([flat[i],flat[i+1]]);
    return ring;
  };
  for(const [,,rings,id] of data.buildings){
    const site=sites[id]??benches[id];
    if(!site)continue;
    const [floor,entry,roads,adjacent]=site;
    const ring=perimeter(rings[0]);
    const nearby=adjacent.map(k=>contours.get(k)).filter(Boolean).map(p=>edges(perimeter(p)));
    const wall=edges(ring);
    let step,level;
    if(entry){
      const [,,,side,u,depth]=houses[id]??estates[id],frame=frames(ring,0)[side];
      const at=(a,d)=>{const [x,,z]=frame.point(u+a,0,d);return [x,z];};
      step=edges([at(-.87,0),at(.87,0),at(.87,depth),at(-.87,depth)]);
      level=floor??ground.heightAt(...at(0,depth*.5));
    }
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const bounds=[Math.min(...xs)-10,Math.min(...zs)-10,Math.max(...xs)+10,Math.max(...zs)+10];
    const [l,t,r,b]=bounds;
    for(let j=Math.floor(t/28);j<=Math.floor(b/28);j++)
      for(let i=Math.floor(l/28);i<=Math.floor(r/28);i++)cells.add(key(i,j));
    sections.push({
      bounds,
      gradeGround(x,z,y){
        if(x<l||x>r||z<t||z>b)return;
        const d=floor==null?Infinity:distance(x,z,wall),h=step?distance(x,z,step):Infinity;
        const edge=Math.min(d,h);
        if(d>=9&&h>=6.5)return;
        let weight=Math.max(.89*ease((9-d)/6.8),.975*ease((6.5-h)/4.3));
        for(const other of nearby){
          const gap=distance(x,z,other);
          weight=Math.min(weight,ease((gap+.65)/(1.32+edge*.82)));
        }
        for(const [a,b,c,e,radius] of roads){
          const dx=c-a,dz=e-b,u=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
          const gap=Math.hypot(x-a-u*dx,z-b-u*dz)-radius;
          // Only one coarse (4.5 m) sample fits between the wall and
          // the narrow access road at the edge of the slag dump.
          const shoulder=String(id)==='231026264'?1.19:1.78;
          weight=Math.min(weight,ease(gap/clamp(shoulder+edge,shoulder,4.7)));
        }
        if(weight>0)return {distance:edge,weight,y:y+((floor??level)-y)*weight};
      }
    });
  }
  return sections;
}
