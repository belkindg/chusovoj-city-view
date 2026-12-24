import houses from './reviewed_houses.json';
import { refineLysva } from './lys.js';
import { shapeKosmo } from './kosmo_facades.js';
import { refineKommHouses } from './komm_houses.js';
import { applyKommunistEntries } from './komm_entries_profiles.js';
import { shape2 } from './komm_2.js';
import { shape6 } from './komm_6.js';
import { shape12 } from './komm_12.js';
import { shapeLibrary } from './komm_library.js';

import oldHouses from './old_houses.json';
import { siteNames } from './mechanical_sites.js';
import { eastHouses } from './east_houses.js';
import { passengerIds } from './station_plan.js';
import { frontOf, wallFrame, wallOpenings } from './architecture.js';

export const reviewedHouses = houses.concat(oldHouses,eastHouses);
refineKommHouses(reviewedHouses);
refineLysva(reviewedHouses);
for(const house of reviewedHouses){
  shapeKosmo(house);
  applyKommunistEntries(house);
  // Fit openings and the ground-floor return before computing terrain
  // levels, walking obstacles, cell bounds and the desktop model.
  switch(house.id){
    case '230732700': shape2(house);break;
    case '230732699': shape6(house);shapeLibrary(house);break;
    case '230709241': case '402596265': shape12(house);break;
    default: continue;
  }
  for(const wing of house.wings)for(const face of wing.profile.edgeFaces){
    if(face?.komm)face.komm.survey=true;
  }
}
export const reviewedBuildingIds = new Set(reviewedHouses.flatMap(house => house.keys));

function terrainLevel(wing, ground) {
  const { outline, profile } = wing;
  const elevations = [];
  const facade = new Map();
  if (profile.faces) {
    const frames=outline.map((p,i)=>wallFrame(p,outline[(i+1)%outline.length],0));
    for(const [name,offset] of [['front',0],['start',-90],['end',90],['back',180]]) {
      if(profile.faces[name]) facade.set(frames.indexOf(frontOf(frames,profile.bearing+offset)),profile.faces[name]);
    }
  }
  let windowLevel = -Infinity;
  for (const [i, [x,z]] of outline.entries()) {
    const [endX,endZ] = outline[(i+1)%outline.length];
    const dx=endX-x, dz=endZ-z;
    const samples=Math.max(1,Math.ceil(Math.hypot(dx,dz)/(wing.fitSteps ? 1.5 : 5)));
    const at = u => ground.heightAt(x+dx*u,z+dz*u);
    for (let j=0;j<samples;j++) elevations.push(at(j/samples));
    const face=profile.edgeFaces?.[i] ?? facade.get(i);
    if (!face?.windows) {
      windowLevel=Math.max(windowLevel,at(.5)-.4);
      continue;
    }
    const length=Math.hypot(dx,dz);
    if(face.landing){
      const porch=wallFrame([x,z],[endX,endZ],0);
      for(const side of [-.8,.8]){
        const [a,,b]=porch.point(face.landing*length+side,0,1.86);
        windowLevel=Math.max(windowLevel,ground.heightAt(a,b));
      }
    }
    for(const hole of wallOpenings(face,profile,length)) {
      if(hole.bottom>3.2 || hole.kind==='through')continue;
      if(!profile.oldTown && hole.kind!=='window' && hole.kind!=='door')continue;
      // On a bank a broad shopfront can clear the ground at the centre
      // but be cut off at the uphill jamb. Use the renderer's actual width.
      const margin=hole.outline?.bay ? .075 : hole.kind==='door' && !profile.oldTown ? .22 : .15;
      for(const u of [hole.u-hole.half,hole.u,hole.u+hole.half])
        windowLevel=Math.max(windowLevel,at(u/length)-hole.bottom+margin);
    }
  }
  elevations.sort((a,b) => a-b);
  return { base:Math.max(elevations[Math.floor(elevations.length*.55)],windowLevel), low:elevations[0] };
}

// Surveyed cottages use the same wall frames and door widths as the blocks.
// The low corner of a garden is rarely the level at its back entrance.
export function fitHouse(outline,profile,ground){
  const {base,low}=terrainLevel({outline,profile,fitSteps:true},ground);
  return {base,foundation:low-base-(profile.foundationDepth??.65),fitSteps:true,cottage:profile.use==='Частный дом'};
}

// Keep the original street and yard coordinates when splitting at a party wall.
function sliceFace(face,from,to) {
  const inside=u=>u>=from && u<to;
  const local=u=>(u-from)/(to-from);
  const points=list=>list.filter(inside).map(local);
  const spans=list=>list?.filter(([a,b])=>a<to && b>from)
    .map(([a,b,...rest])=>[local(Math.max(a,from)),local(Math.min(b,to)),...rest]);
  const items=list=>list?.filter(d=>inside(d.at)).map(d=>({...d,at:local(d.at)}));
  return { ...face, windows:face.windows.map(points), entries:items(face.entries),
    apartmentBays:items(face.apartmentBays), joints:face.joints && {...face.joints,u:points(face.joints.u)},
    downpipes:points(face.downpipes || []), cladding:spans(face.cladding), parapets:spans(face.parapets),
    signs:face.signs?.filter(([u])=>inside(u)).map(([u,...rest])=>[local(u),...rest]) };
}

// The lower and upper ends of these bent buildings lie up to 8 m apart
// vertically. Split only at existing corners, retaining all external walls.
const bends={
  '230723018': [[1,2,3,4,5,6,7],[7,8,9,10,0,1],[10,11,12,13,14,0]],
  '230723016': [[0,1,2,9,10,11],[2,3,4,5,6,7,8,9],[11,12,13,14,15,0]],
  '224884408': [[0,1,6,7],[1,2,5,6],[2,3,4,5]]
};
function splitBend(wing,parts) {
  const {outline,profile}=wing;
  const blind={windows:[],sills:[],heights:[],widths:[],trimMode:'plain',plinth:.61};
  const sections=parts.map(indices=>{
    const ring=indices.map(i=>outline[i]);
    const edgeFaces=indices.map((i,j)=>indices[(j+1)%indices.length]===(i+1)%outline.length ?
      profile.edgeFaces[i] : blind);
    const eave=profile.sectionEaves?.[indices[0]]??profile.eave;
    return {...wing,outline:ring,profile:{...profile,eave,edgeFaces},extras:[]};
  });
  for (const box of wing.extras) {
    const [x,,z]=box.at;
    const section=sections.find(({outline:ring})=>{
      let inside=false;
      for (const [j,[a,b]] of ring.entries()) {
        const [c,d]=ring[(j+1)%ring.length];
        if ((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) inside=!inside;
      }
      return inside;
    });
    if (section) section.extras.push(box);
  }
  return sections;
}

// Offset measured in storeys on the same photograph, translated to the pitch
// of the model. At Mira 8 the joint passes between the two central loggias.
// Mira 10 has a continuous cornice. Its setting is handled by the earthworks.
const shifts={
  '224329006': {axis:0, joint:.4868, rise:-2.82}, // Мира, 8
  '224329004': {axis:1, joint:.5, rise:1.40}      // 50 лет ВЛКСМ, 10
};
function terraces(wing) {
  if (bends[wing.key]) return splitBend(wing,bends[wing.key]);
  const step=shifts[wing.key];
  if (!step) return [wing];
  const {axis,joint,rise}=step;
  const rotate=(a,n)=>[...a.slice(n),...a.slice(0,n)];
  const [a,b,c,d]=rotate(wing.outline,axis);
  const between=(p,q,u)=>p.map((v,j)=>v+(q[j]-v)*u);
  const [side,end,other,start]=rotate(wing.profile.edgeFaces,axis);
  const party={windows:[],sills:[],heights:[],widths:[],trimMode:'plain',plinth:.52};
  const mid=between(a,b,joint);
  return [[0,joint],[joint,1]].map(([from,to],i)=>{
    const outline=rotate([between(a,b,from),between(a,b,to),between(d,c,to),between(d,c,from)],4-axis);
    const edgeFaces=rotate([sliceFace(side,from,to),i?end:party,
                     sliceFace(other,1-to,1-from),i?party:start],4-axis);
    const extras=wing.extras.filter(({at:[x,,z]})=>
      ((x-mid[0])*(b[0]-a[0])+(z-mid[1])*(b[1]-a[1])>=0)===Boolean(i));
    return {...wing,outline,extras,grade:i*rise,profile:{...wing.profile,edgeFaces}};
  });
}

export function houseSections(house) {
  return house.wings.flatMap(w=>terraces({...w,fitSteps:true}));
}

export function placeReviewedHouses(architecture, ground, collision, district) {
  for (const house of reviewedHouses) {
    // These footprints are already modelled in stationSquare, on the
    // separate street and platform levels. Keep their photo cards.
    if (passengerIds.has(house.id)) continue;
    // Preserve the measured collision rings and the address in the directory.
    if(siteNames[house.id]){
      for(const wing of house.wings)for(const r of wing.collision||[wing.outline])collision.insert([r]);
      continue;
    }
    const wings=houseSections(house);
    const levels=wings.map(wing=>terrainLevel(wing,ground));
    const stepped=(house.oldTown && wings.length>1) || wings.some(wing=>wing.grade);
    const datum=stepped ? Math.max(...levels.map(({base},i)=>base-(wings[i].grade || 0))) : null;
    wings.forEach((wing,i)=>{
      const level=levels[i];
      const base=stepped ? datum+(wing.grade || 0) : level.base;
      const renderer=house.id===district?.houseId?district:architecture;
      renderer.add(wing.outline,wing.profile,ground,{...wing,address:house.address,base,foundation:level.low-base-.65});
    });
    for (const wing of house.wings) {
      for (const ring of wing.collision || [wing.outline]) collision.insert([ring]);
    }
  }
}
