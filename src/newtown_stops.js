// New Town bus stops and crossings. OSM anchors were checked against
// street views of 15 August 2025 and the spring dashcam record of Сивкова.
// The two old opaque outlines now have thin walls and a walkable front.
import layout from './newtown_stops_layout.json';
import {roadFrame} from './newtown_stops_kit.js';
import {streetBoards} from './newtown_stops_boards.js';
import {crossings} from './newtown_stops_road.js';
import {stop,glazing,platformBounds} from './newtown_stops_shelters.js';
import {streetWires} from './newtown_stops_lines.js';
import {shopForecourt} from './komm_shops.js';
import {birchAlley} from './komm_alley.js';
import {mallGrades} from './komm_boulevard.js';
import {komBank,stopWalks,alleyApproach} from './newtown_stops_walks.js';

export const stopReplacements=new Set(['403184917','402354453']);

// Stops: id, road centre x/z, heading from east, road half-width, shelter
// offset, model, lettering, length, bay depth, start and end along the road.
// Crossings: x, z, heading, carriageway width, walking width, optional form.
const alleyCrossing=[-572.47,1834.22,-108.03];
const aprons=layout.stops.map(([id,x,z,h,half,off,kind,,len,bay,l,r])=>{
  const {nx,nz}=roadFrame(x,z,h);
  return {x,z,nx,nz,half,off,len,bay,l,r,platform:platformBounds(id,off,kind,len,l,r)};
});

// Level only the small patch under the seats. Blend the edges into the
// sloping pavement, stopping short of the vehicle bay and the travel lane.
export function stopGrades(ground){
  const grades=aprons.filter(a=>a.len).map(a=>{
    const x=a.x-a.nx*a.off,z=a.z-a.nz*a.off,h=ground.heightAt(x,z);
    const w=a.len/2+1.14,depth=2.02,blend=1.79;
    const reach=Math.hypot(w,depth)+blend,front=a.off-a.half-a.bay-.13;
    return {bounds:[x-reach,z-reach,x+reach,z+reach],spacing:1.22,
      gradeGround(px,pz,y){
        const dx=px-x,dz=pz-z;
        const u=-dx*a.nz+dz*a.nx,d=dx*a.nx+dz*a.nz;
        if(d>=front)return;
        const distance=Math.hypot(Math.max(0,Math.abs(u)-w),Math.max(0,Math.abs(d)-depth));
        const t=Math.max(distance/blend,(d-depth)/(front-depth));
        if(t>=1)return;
        const weight=1-t*t*(3-2*t);
        return {distance,weight,y:y+(h-y)*weight};
      }};
  });
  grades.push(komBank(layout.stops.find(([id])=>id===5)));
  grades.push(komBank([null,...alleyCrossing],1.117),...mallGrades(ground));
  return grades;
}

export function keepStopTree(x,z){
  if(x< -630||x>1545||z<1393||z>3152)return true;
  for(const a of aprons){
    const dx=x-a.x,dz=z-a.z;
    if(Math.abs(dx)>22||Math.abs(dz)>22)continue;
    const u=-dx*a.nz+dz*a.nx,d=-dx*a.nx-dz*a.nz;
    if(d<a.half-.34)continue;
    if(a.platform&&u>a.platform.a&&u<a.platform.v&&d<a.platform.q)return false;
    if(a.bay&&u>a.l&&u<a.r&&d<a.half+a.bay+.43)return false;
    if(a.len&&u>a.l+1.42&&u<a.r-1.42&&d<a.off+1.55)return false;
    if(a.len&&Math.abs(u)<a.len/2+1.28&&d<a.off+2.17)return false;
  }
  return true;
}

export function newtownStops(cellAt,lamps=[]){
  const anchor=cellAt(7.6,2254.8),boards=streetBoards(anchor),glass=glazing(anchor);
  for(const entry of layout.stops){
    const [id,x,z,h]=entry,c=cellAt(x,z),f=roadFrame(x,z,h);
    stop(c,f,entry,boards.sign,glass.pane);
    stopWalks(c,f,id,boards.sign);
  }
  shopForecourt(cellAt(-412,2260));
  birchAlley(cellAt);
  alleyApproach(cellAt(...alleyCrossing),roadFrame(...alleyCrossing));
  crossings(cellAt,layout.crossings,boards.sign);
  streetWires(cellAt,lamps,layout.lines);
  boards.finish();
  glass.finish();
}
