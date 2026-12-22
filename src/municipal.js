import * as THREE from 'three';
import { civicBuilding, civicFence } from './civic.js';
import { frame, yardGate } from './lyamino.js';
import { beam, pipe, shell } from './plant.js';
import { ermak, parkDecks, parkPlaces, rideLabels } from './ermak.js';
import { historicPark, classicPlaces, classicLabels, oldDecks } from './ermak_history.js';
import { hallDetails } from './plant_halls.js';
import { cityLandmarks, municipalFootbridges } from './city_landmarks.js';
import { transformer } from './plant_power.js';
import { addVehicle } from './vehicles.js';
import { drapePolygon, parkingMarks, road, worksMaterial } from './works.js';
import { squareShell } from './newtown_square.js';
import sites from './municipal.json';
import { schoolFaces } from './education_faces.js';
import { campusPlace } from './education_places.js';
import { educationSites } from './education.js';
import { veranda, sandpit, playStructure } from './education_play.js';

export { sites as municipalSites };
export { furniture, playground, shelter };
const color = value => new THREE.Color(value);
const steel = color('#606967'), concrete = color('#b1ac9c'), yellow = color('#d4a73e');
const wood = color('#91714d'), dark = color('#3c5055'), zinc = color('#a8aaa1');
const surfaces = { asphalt:'#6f716d', pavers:'#b0a899', path:'#b9ad91', sport:'#7e8f72',
  rubber:'#9c7468', yard:'#8d8a7c', lawn:'#839861', blue:'#668ba2',
  'park-path':'#908f87', 'plaza-band':'#b39a8f', 'plaza-tile':'#c3b98f', deck:'#a58865' };
const xz = ([x, , z]) => [x,z];
const point = (at,[x,z],y = 0) => [x,at(x,z)+y,z];

export const municipalBuildingIds = new Set(sites.flatMap(site => site.buildings.flatMap(building =>
  building.osm ? [building.osm] : [])));
// The round OSM building corresponds to the ride platform on both park plans.
municipalBuildingIds.add('229883984');
export const municipalClearings = sites.flatMap(site => [...(site.clearings ?? []), ...site.buildings.map(b => b.outline)]);
export const municipalTrees = sites.flatMap(site => site.trees ?? []);
export const municipalFenceReplacements = new Set(sites.flatMap(site=>
  (site.replacedFences ?? []).map(path=>path.join(','))));
export const municipalMapFenceParts = sites.flatMap(site=>site.mapFenceParts ?? []);
export const municipalPond = sites.find(site => site.pond)?.pond;
export const municipalTerrainPatches = sites.flatMap(site =>
  [site.pond?.patch,site.groundPatch].filter(Boolean));
export const municipalBridges = (ground,visible) => [
  ...municipalFootbridges(ground,sites.filter(s=>s.id!=='park')),
  ...municipalFootbridges(ground,sites.filter(s=>s.id==='park')).concat(parkDecks).map(d=>({...d,active:()=>visible('today')})),
  ...oldDecks.map(d=>({...d,active:()=>visible('past')}))
];
export const municipalPlaces = sites.map(site => {
  const {name,address,view:[x,z,heading],id}=site;
  return {title:name,subtitle:address,x,z,heading,...campusPlace(site),
  ...(id==='park'?{pitch:12,fov:63,park:'1980',periods:true,subtitle:'Сивкова, 1 · ПКиО · выбрать время'}:{})
  };
}).concat(classicPlaces,parkPlaces);
export const municipalLabels = sites.flatMap(site => [...site.buildings.map((b,index) => ({
  id:`municipal-${site.id}-${index+1}`, name:b.name ?? site.name, kind:'hall', top:b.eave+b.roof.rise+0.35,
  shape:{ poly:b.outline,holes:b.holes }, facts:[site.address, ...(b.facts ?? site.facts ?? [])], basis:site.basis,
  park:site.id==='park'?'today':undefined,
})), ...(site.area ? [{
  id:`municipal-${site.id}-yard`, name:site.name, kind:'yard', top:1.85, shape:{ poly:site.area },
  facts:[site.address, ...(site.facts ?? [])], basis:site.basis,park:site.id==='park'?'today':undefined,
}] : [])]).concat(rideLabels(sites.find(s=>s.id==='park')),classicLabels);

function shelter(batch, at, { at: centre, angle, size:[length,width,height], roof, back, wings }) {
  const p = frame(centre,angle,at(...centre)), roofPaint = color(roof ?? '#496885');
  for (const s of [-length/2+0.38,length/2-0.38]) {
    for (const q of [-width/2+0.28,width/2-0.28]) {
      beam(batch,point(at,xz(p(s,q,0))),p(s,q,height),0.13,0.14,steel);
    }
  }
  beam(batch,p(-length/2,0,height),p(length/2,0,height),width,0.19,roofPaint);
  if (back) {
    const q = -width/2+0.18;
    batch.quad(p(-length/2+0.25,q,0.12),p(length/2-0.25,q,0.12),
      p(length/2-0.25,q,height-0.11),p(-length/2+0.25,q,height-0.11),color(back));
    if (wings) {
      beam(batch,p(-length/2,0,.095),p(length/2,0,.095),width,.15,wood);
      for (const s of [-length/2+.16,length/2-.16]) {
        batch.quad(p(s,q,.12),p(s,width*.31,.12),p(s,width*.31,1.1),p(s,q,height-.10),color(back));
      }
      beam(batch,p(-length*.45,q+.48,.40),p(length*.45,q+.48,.40),.31,.07,wood);
    }
  }
}

function furniture(batch, at, item) {
  const [kind,x,z,angle = 0] = item, y = at(x,z), p = frame([x,z],angle,y);
  if (kind === 'bench') {
    for (const s of [-0.72,0.72]) for (const q of [-0.22,0.22]) {
      beam(batch,p(s,q,0.01),p(s,q,0.50),0.075,0.075,steel);
    }
    beam(batch,p(-1.05,0,0.48),p(1.05,0,0.48),0.53,0.095,wood);
    beam(batch,p(-1.05,-0.25,0.91),p(1.05,-0.25,0.91),0.085,0.36,wood);
  } else if (kind === 'plaza-bench') {
    const slat=color('#8c4943'), stone=color('#c4bfb0');
    for (const s of [-.84,.84]) {
      beam(batch,p(s,-.23,.25),p(s,.24,.25),.23,.46,stone);
      beam(batch,p(s,-.26,.43),p(s,-.26,.87),.09,.084,steel);
    }
    for (const q of [-.18,-.04,.10,.24]) beam(batch,p(-1.08,q,.50),p(1.08,q,.50),.115,.063,slat);
    for (const h of [.71,.83]) beam(batch,p(-1.00,-.26,h),p(1.00,-.26,h),.075,.085,slat);
  } else if (kind === 'lamp') {
    beam(batch,p(0,0,0),p(0,0,3.55),0.089,0.089,steel);
    beam(batch,p(0,0,3.46),p(0.41,0,3.47),0.11,0.10,steel);
    beam(batch,p(0.30,0,3.40),p(0.56,0,3.40),0.22,0.10,concrete);
  } else if (kind === 'sandbox') {
    beam(batch,p(-.70,0,.08),p(.70,0,.08),1.40,.10,color('#baa482'));
    for (const s of [-.76,.76]) {
      beam(batch,p(s,-.76,.15),p(s,.76,.15),.13,.24,color('#8f7453'));
      beam(batch,p(-.76,s,.15),p(.76,s,.15),.13,.24,color('#8f7453'));
    }
  } else if (kind === 'urn') {
    const ceramic=color('#e3e1d5');
    shell(batch,x,z,y+.015,y+.095,.22,.20,ceramic,10);
    shell(batch,x,z,y+.09,y+.24,.13,.125,ceramic,10);
    shell(batch,x,z,y+.23,y+.48,.126,.265,ceramic,12);
    shell(batch,x,z,y+.46,y+.53,.268,.268,ceramic,12);
    const petals=[color('#82578b'),color('#b989a9'),color('#e4d9cc')];
    for (let i=0;i<7;i++) {
      const a=i*2.4, r=i===0 ? 0 : .19, X=x+Math.cos(a)*r, Z=z+Math.sin(a)*r;
      shell(batch,X,Z,y+.47,y+.56,.10,.073,color('#687d4c'),7);
      shell(batch,X,Z,y+.55,y+.60+(i%3)*.035,.056,.081,petals[i%petals.length],6);
    }
  } else if (kind === 'bin' || kind === 'plaza-bin') {
    shell(batch,x,z,y+0.04,y+0.67,0.18,0.23,kind === 'plaza-bin' ? color('#9b6242') : steel,10);
    if (kind === 'plaza-bin') shell(batch,x,z,y+.65,y+.70,.185,.18,steel,10);
  }
}

function playground(batch, at, { at: centre, angle = 0, palette, swings = true, scale = 1, kind }) {
  const axis = frame(centre,angle,at(...centre));
  const p=(s,q,y)=>axis(s*scale,q*scale,y*scale);
  const paints = (palette ?? ['#d6ae48','#489396','#bd604b']).map(color);
  if (kind !== 'swings') {
    for (const s of [-0.82,0.82]) for (const q of [-0.72,0.72]) {
      beam(batch,point(at,xz(p(s,q,0))),p(s,q,2.1),0.095,0.095,paints[1]);
    }
    beam(batch,p(-0.89,0,1.10),p(0.89,0,1.10),1.6*scale,0.16,wood);
    for (const side of [-1,1]) batch.quad(p(-0.99,side*0.87,2.08),p(0.99,side*0.87,2.08),
      p(0.99,0,2.69),p(-0.99,0,2.69),paints[0]);
    for (const side of [-0.29,0.29]) beam(batch,p(0.92,side,1.18),p(3.31,side,0.23),0.052,0.115,paints[2]);
    batch.quad(p(0.9,-0.29,1.17),p(3.31,-0.29,0.23),p(3.31,0.29,0.23),p(0.9,0.29,1.17),zinc);
    for (let i=0;i<5;i++) {
      const y=0.18+i*0.205, s=-2.14+i*0.25;
      beam(batch,p(s,-0.36,y),p(s,0.36,y),0.24,0.055,wood);
    }
  }
  if (!swings) return;
  const offset=kind==='swings' ? 0 : 3.25;
  for (const s of [-1.43,1.43]) for (const q of [offset-.9,offset+.9]) {
    beam(batch,point(at,xz(p(s,q,0))),p(s,offset,2.28),0.08,0.08,paints[1]);
  }
  beam(batch,p(-1.54,offset,2.28),p(1.54,offset,2.28),0.082,0.082,paints[1]);
  for (const s of [-0.67,0.67]) {
    for (const d of [-0.18,0.18]) beam(batch,p(s+d,offset,2.24),p(s+d,offset,0.53),0.025,0.025,steel);
    beam(batch,p(s-0.23,offset,0.52),p(s+0.23,offset,0.52),0.34,0.072,paints[2]);
  }
}

function court(batch, at, { at: centre, angle = 0, size:[length,width], tone, hoops = false }) {
  const p = frame(centre,angle,0), paint = color(tone ?? surfaces.sport);
  const edge = [p(-length/2,-width/2,0),p(length/2,-width/2,0),p(length/2,width/2,0),p(-length/2,width/2,0)].map(xz);
  drapePolygon(batch,at,edge,paint,0.119);
  const line = color('#e7dfca');
  for (const [i,a] of edge.entries()) beam(batch,point(at,a,0.105),point(at,edge[(i+1)%4],0.105),0.1,0.022,line);
  beam(batch,point(at,xz(p(0,-width/2,0)),0.12),point(at,xz(p(0,width/2,0)),0.12),0.11,0.023,line);
  if (!hoops) return;
  for (const s of [-length/2+1,length/2-1]) {
    const g = at(...xz(p(s,0,0))), end = frame(xz(p(s,0,0)),angle,g);
    beam(batch,end(0,0,0),end(0,0,3.23),0.10,0.11,steel);
    beam(batch,end(0,0,3.18),end(Math.sign(-s)*0.31,0,3.18),1.63,0.93,concrete);
  }
}

function utility(batch, at, { kind, at: centre, angle, size = 1, rows = 2 }) {
  const p = frame(centre,angle,at(...centre));
  if (kind === 'power') {
    for (let row=0; row<rows; row++) {
      const q = (row-(rows-1)/2)*11*size;
      const pos = xz(p(-4*size,q,0));
      transformer(batch,at,pos,angle);
      for (const s of [2,6,10]) {
        const x = s*size, height=4.2*size;
        beam(batch,point(at,xz(p(x,q,0)),0.03),p(x,q,height),0.21,0.20,steel);
        shell(batch,p(x,q,0)[0],p(x,q,0)[2],p(x,q,height-0.71)[1],p(x,q,height)[1],0.14,0.12,concrete,7);
      }
    }
    for (const q of [-(rows*5.5+2)*size,(rows*5.5+2)*size]) {
      beam(batch,point(at,xz(p(12*size,q,0))),p(12*size,q,7.5*size),0.44,0.52,steel);
    }
    beam(batch,p(12*size,-(rows*5.5+2)*size,7.5*size),p(12*size,(rows*5.5+2)*size,7.5*size),0.42,0.58,steel);
  } else if (kind === 'gas') {
    for (const q of [-1.05,1.05]) {
      for (const s of [-4,0,4]) beam(batch,point(at,xz(p(s*size,q*size,0))),p(s*size,q*size,0.82*size),0.23,0.24,concrete);
      pipe(batch,[p(-6*size,q*size,0.20),p(-6*size,q*size,0.92*size),p(5.8*size,q*size,0.92*size)],0.18*size,yellow,9);
      pipe(batch,[p(-1.1*size,q*size,0.92*size),p(0.66*size,q*size,0.92*size)],0.31*size,yellow,11,true);
    }
  } else if (kind === 'milk') {
    for (const q of [-1.65,1.65]) {
      const [x,y,z] = p(0,q*size,0);
      shell(batch,x,z,y+0.48,y+5.5*size,1.34*size,1.34*size,zinc,20);
      shell(batch,x,z,y+5.5*size,y+5.93*size,1.34*size,0.18*size,zinc,20);
      for (const d of [-0.64,0.64]) beam(batch,point(at,xz(p(d,q*size,0))),p(d,q*size,0.58),0.15,0.14,steel);
    }
    pipe(batch,[p(0,-1.65*size,0.68),p(0,1.65*size,0.68),p(2.5*size,1.65*size,0.68)],0.11,zinc,8);
  }
}

export function municipalMesh(ground, scene, { Triangles, collision:all, polygon }, selection = sites) {
  const city = new THREE.Group(),today=new THREE.Group();
  city.name = 'Городские объекты Чусового';
  today.name='Ермак · после благоустройства';
  city.add(today);
  scene.add(city);
  const at=ground.heightAt, details=hallDetails(Triangles,city,worksMaterial,'Детали городских объектов');
  const current=hallDetails(Triangles,today,worksMaterial,'Мельничный пруд');
  const barriers=park=>({insert(rings){rings.park=park;all.insert(rings);}});
  let past,period='1980';
  const visible=tag=>tag==='past'?period!=='today':tag===period;
  for (const source of selection) {
    const site=selection===sites?squareShell(source):source;
    const park=site.id==='park',group=park?today:city,detail=park?current:details,collision=park?barriers('today'):all;
    const fixed=new Triangles(), paving=new Triangles();
    const school=site.category==='Детские сады'||site.category==='Школы';
    const faces=school?schoolFaces(Triangles):null;
    if(school)fixed.flight=collision.flight;
    const step=site.pavingStep??(school?1.7:undefined), campus=educationSites.get(site.id), models=[];
    for (const building of site.buildings) {
      if(site.id==='park' && ['229884006','park-boat'].includes(building.id))continue;
      const model=civicBuilding(fixed,detail,at,polygon,collision,building,faces);
      if(campus) models.push(model);
    }
    for (const { outline, tone, lift } of site.paving ?? []) {
      drapePolygon(paving,at,outline,color(surfaces[tone] ?? tone),lift ?? (tone==='lawn' ? .103 : .074),step);
    }
    for (const { points, width, tone } of site.paths ?? []) road(paving,at,{ points,width },color(surfaces[tone ?? 'path']),step);
    for (const line of site.fences ?? []) civicFence(fixed,detail,at,line,color(line.paint ?? '#606967'),line.tall);
    for (const gate of site.gates ?? []) yardGate(fixed,at,gate);
    const daycare=site.category==='Детские сады'||site.id==='school11';
    for (const [i,item] of (site.shelters??[]).entries()) {
      if(daycare && item.wings)veranda(fixed,detail,at,item,i);
      else shelter(fixed,at,item);
    }
    for (const [i,item] of (site.furniture??[]).entries()) {
      if(daycare && item[0]==='sandbox')sandpit(fixed,detail,at,item,i);
      else furniture(fixed,at,item);
    }
    for (const [i,item] of (site.playgrounds??[]).entries()) {
      if(daycare)playStructure(fixed,detail,at,item,i);
      else playground(fixed,at,item);
    }
    for (const item of site.courts ?? []) court(paving,at,item);
    for (const item of site.parking ?? []) parkingMarks(paving,at,item);
    if(park){
      ermak(fixed,detail,group,at,collision,site,furniture);
      past=historicPark(city,at,site,barriers,Triangles,furniture);
    }
    faces?.finish(group,site);
    if(campus) campus({site,fixed,paving,detail,at,ground,models,collision,polygon});
    cityLandmarks(fixed,detail,ground,polygon,site,group);
    for (const item of site.utility ?? []) utility(fixed,at,item);
    for (const [x,z,course,model,paint] of site.vehicles ?? []) {
      addVehicle(fixed,detail,[x,at(x,z)+.11,z],course,model,{ paint });
    }
    const buildings=fixed.mesh(worksMaterial), paths=paving.mesh(worksMaterial);
    buildings.name=site.name;
    paths.name=`${site.name} · покрытия`;
    buildings.castShadow=true;
    group.add(buildings,paths);
  }
  let lastX=0,lastZ=0;
  const update=(x,z)=>{
    lastX=x;lastZ=z;
    details.update(x,z);
    if(today.visible)current.update(x,z);
  };
  update.selectPark=value=>{
    if(!['1980','1990','today'].includes(value))return;
    period=value;
    today.visible=visible('today');
    past?.select(visible);
    if(today.visible)current.update(lastX,lastZ);
  };
  update.matches=visible;
  update.move=(t,x,z)=>{if(!today.visible&&Math.abs(x-900)<430&&Math.abs(z-3410)<430)past?.move(t);};
  update.selectPark(period);
  return update;
}
