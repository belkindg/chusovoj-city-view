// Keep the shared compound plan in world coordinates. Only active rural
// blocks are materialised in the browser. The desktop exporter visits all
// blocks, one at a time, with the very same clipping and joinery.
import * as THREE from 'three';
import {villageBatches,villageMaterials} from './ne_pol.js';
import {yardFinish} from './newtown_streets_surface.js';
import {build as roads} from './west_roads.js';
import network from './west_roads.json';

// Allow pedestrians on the actual road above a pipe or a ford. The stream
// polygon continues under the embankment. See also desktop/catalogue.py.
export function westWaterCrossing(x,z){
  return network.drains.some(([,a,b,width,angle])=>{
    const dx=x-a,dz=z-b;
    if(Math.abs(dx)>10||Math.abs(dz)>10)return false;
    const c=Math.cos(angle),s=Math.sin(angle);
    return Math.abs(dx*c+dz*s)<=6 && Math.abs(dx*s-dz*c)<=width*.5;
  });
}
import {middle,house} from './west_houses.js';
import {yardMaterials,plot,path,fence,lamp} from './west_yards.js';
import kalino from './west_kalino_plan.json';
import museum from './west_museum_plan.json';
import villages1 from './west_villages1_plan.json';
import villages2 from './west_villages2_plan.json';
import villages3 from './west_villages3_plan.json';
import {detail as station} from './west_kalino.js';
import {detail as memorial} from './west_museum.js';
import {detail as southwest,timberEnds} from './west_villages1.js';
import {detail as riverside} from './west_villages2.js';
import {detail as district} from './west_villages3.js';

import {gorodkiHouse} from './west_gorodki_homes.js';
import {streetLamp} from './west_gorodki_streets.js';
import gorodki from './west_gorodki_plan.json';
import {detail as gorodkiDetail} from './west_gorodki.js';
import uspen from './west_uspen_plan.json';
import {detail as uspenDetail} from './west_uspen.js';
import nikif from './west_nikif_plan.json';
import {detail as nikifDetail} from './west_nikif.js';
import zagor from './west_zagor_plan.json';
import {detail as zagorDetail} from './west_zagor.js';
import komar from './west_komar_plan.json';
import {detail as komarDetail} from './west_komar.js';
import sela from './west_sela_plan.json';
import {detail as selaDetail} from './west_sela.js';
import plyos from './west_plyos_plan.json';
import {detail as plyosDetail} from './west_plyos.js';
import kulik from './west_kulik_plan.json';
import {detail as kulikDetail} from './west_kulik.js';
import rail from './west_rail_plan.json';
import {detail as railDetail} from './west_rail.js';
import southroads from './west_southroads_plan.json';
import {detail as southroadsDetail} from './west_southroads.js';

import vereino from './west_vereino_plan.json';
import {detail as vereinoDetail} from './west_vereino.js';

import sites from './west_sites_plan.json';
import {detail as sitesDetail} from './west_sites.js';
import utility from './west_utility_plan.json';
import {detail as utilityDetail} from './west_utility.js';
import burial from './west_burial_plan.json';
import {detail as burialDetail} from './west_burial.js';
import maydan from './west_maydan_plan.json';
import {detail as maydanDetail} from './west_maydan.js';
import oldgardens from './west_oldgardens_plan.json';
import {detail as oldgardensDetail} from './west_oldgardens.js';
import camp from './west_camp_plan.json';
import {detail as campDetail} from './west_camp.js';

import tracts from './west_tracts_plan.json';
import {detail as tractsDetail} from './west_tracts.js';

const places=[
  [kalino,station],
  [museum,memorial],
  [villages1,southwest],
  [villages2,riverside],
  [villages3,district],
  [gorodki,gorodkiDetail],
  [uspen,uspenDetail],
  [nikif,nikifDetail],
  [zagor,zagorDetail],
  [komar,komarDetail],
  [sela,selaDetail],
  [plyos,plyosDetail],
  [kulik,kulikDetail],
  [rail,railDetail],
  [southroads,southroadsDetail],
  [vereino,vereinoDetail],
  [sites,sitesDetail],
  [utility,utilityDetail],
  [burial,burialDetail],
  [maydan,maydanDetail],
  [oldgardens,oldgardensDetail],
  [camp,campDetail],
  [tracts,tractsDetail]
];
const square=(a,b)=>a*a+b*b;
function towardsRoad(p,near){
  let best=-Infinity,front=0;
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    if(len<.01)continue;
    let score=Math.min(9,len)*.30;
    for(const [u,v,w,owner] of near){
      if(owner)continue;
      const ex=v[0]-u[0],ez=v[1]-u[1],l2=square(ex,ez);
      if(l2<.01)continue;
      const t=Math.min(1,Math.max(0,((x-u[0])*ex+(z-u[1])*ez)/l2));
      const nx=u[0]+ex*t-x,nz=u[1]+ez*t-z,d=Math.hypot(nx,nz);
      const dot=(dz*nx-dx*nz)/(len*Math.max(.001,d));
      if(dot>.12&&d>1&&len>1.77)score=Math.max(score,3+dot*(w<.1?58:94)/(d+3)+Math.min(len,8)*.19);
    }
    if(score>best){front=i;best=score}
  }
  return front;
}
function winding(p){
  let area=0;
  for(let k=0;k<p.length;k++){
    const a=p[k],b=p[(k+1)%p.length];area+=a[0]*b[1]-a[1]*b[0];
  }
  return area;
}
function obstacle(collision,a,b,half){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  if(len<.04)return;
  const u=dz*half/len,v=-dx*half/len;
  collision.insert([[[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]]]);
}
function indexStreets(list){
  const grid=new Map();
  const key=(i,j)=>4096*i+j;
  function put(a,b,w,owner,margin){
    const pad=margin+w;
    const x=Math.floor((Math.min(a[0],b[0])-pad)/48),z=Math.floor((Math.min(a[1],b[1])-pad)/48);
    const right=(Math.max(a[0],b[0])+pad)/48,bottom=(Math.max(a[1],b[1])+pad)/48;
    const row=[a,b,w,owner];
    for(let i=x;i<=right;i++)for(let j=z;j<=bottom;j++){
      const id=key(i,j);if(!grid.has(id))grid.set(id,[]);
      grid.get(id).push(row);
    }
  }
  for(const [,w,,p] of list)for(let i=1;i<p.length;i++)put(p[i-1],p[i],w/2,null,40);
  for(const [plan] of places){
    for(const b of plan.buildings??[]){
      const p=b.p;
      for(let i=0;i<p.length;i++)put(p[i],p[(i+1)%p.length],.07,b,22);
    }
    for(const [,p] of plan.fences??[])for(let i=1;i<p.length;i++)put(p[i-1],p[i],.085,true,20);
    for(const [,p] of plan.paths??[])for(let i=1;i<p.length;i++)put(p[i-1],p[i],.04,null,16);
  }
  return (x,z)=>grid.get(key(Math.floor(x/48),Math.floor(z/48)))??[];
}
export function buildWest(ground,scene,context){
  const {Triangles,polygon,collision,texture}=context;
  const extra=places.flatMap(([p])=>p.roads??[]);
  const query=indexStreets([...network.roads,...extra]);
  const materials={...villageMaterials(texture),...yardMaterials(texture),cuts:timberEnds(texture)};
  const {cell,finish}=villageBatches(ground,scene,context,'Запад · ориентиры',materials);
  const streetLights=new Set(gorodki.lamps);
  const batches=new Map(),step=162;
  function zone(x,z){
    const i=Math.floor(x/step),j=Math.floor(z/step),key=4096*i+j;
    if(!batches.has(key))batches.set(key,{x:(i+.5)*step,z:(j+.5)*step,houses:[],plots:[],paths:[],poles:[],walls:[],registered:false});
    return batches.get(key);
  }
  for(const [plan,detail] of places){
    for(const b of plan.buildings??[]){
      const p=b.p;
      if(p.length<3)throw Error('Контур дома '+b.id);
      collision.insert([p]);
      if(b.custom)continue;
      const [x,z]=middle(p);
      if(winding(p)<0){
        p.reverse();
        const other=i=>(p.length*2-2-i)%p.length;
        if(b.front!=null)b.front=other(b.front);
        if(b.streetSide!=null)b.streetSide=other(b.streetSide);
        if(b.windows)b.windows=p.map((_,idx)=>b.windows[other(idx)]??null);
        if(Array.isArray(b.entries))b.entries=b.entries.map(x=>1-x).reverse();
        // Reversing a four-corner plan sends the first edge to the opposite
        // eave. Only a ridge along the second edge changes direction.
        if(b.roofSections&&p.length===4&&b.ridge%2===1)b.roofSections.reverse();
      }
      if(b.streetSide==null)b.streetSide=towardsRoad(p,query(x,z));
      if(b.front==null)b.front=b.streetSide;
      if(!(b.front>=0&&b.front<p.length))throw Error('Сторона входа '+b.id);
      zone(x,z).houses.push(b);
    }
    for(const ring of plan.solids??[])collision.insert([ring]);
    for(const q of plan.fences??[]){
      const [kind,p]=q;
      if(p.length<2)continue;
      if(kind!=='custom'||q[4]!==false)for(let i=1;i<p.length;i++)
        obstacle(collision,p[i-1],p[i],kind==='hedge'?.17:.048);
      if(kind!=='custom')zone(...p[0]).walls.push([q,false]);
    }
    for(const q of plan.wickets??[])if(q[0]!=='custom')zone(...q[1][0]).walls.push([q,true]);
    for(const p of plan.plots??[])if(p[1]?.length>=3)zone(...middle(p[1])).plots.push(p);
    for(const a of plan.paths??[])if(a[1]?.length>=2)zone(...a[1][0]).paths.push(a);
    for(const a of plan.lamps??[])zone(a[0],a[1]).poles.push(a);
    detail(cell,ground,context,plan);
  }
  const custom=finish();
  const lanes=roads(ground,scene,context,extra);
  const names=['b','log','brick','boards','plaster','metal','slate','letters','street','loose',
    'detail','fine','glass','slats','picket','chain','furrows'];
  const at=(x,z)=>ground.heightAt(x,z);
  function generate(tile){
    const c={at,polygon,collision:tile.registered?{flight(){}}:collision};
    for(const k of names)c[k]=new Triangles();
    for(const b of tile.houses){
      const near=query(...middle(b.p));
      if(!gorodkiHouse(c,b,near))house(c,b,near);
    }
    tile.registered=true;
    for(const [q,gates] of tile.walls)fence(c,q,gates);
    for(const [type,p] of tile.plots)plot(c,ground.west,type,p);
    for(const [w,p,k] of tile.paths)path(c,ground.west,w,p,k);
    for(const a of tile.poles){
      if(streetLights.has(a))streetLamp(c,a);
      else lamp(c,a);
    }
    yardFinish(c.street,'asphalt');yardFinish(c.loose,'sand');
    const group=new THREE.Group();group.name='Запад · дворы';
    for(const k of names){
      if(!c[k].position.length)continue;
      const mesh=c[k].mesh(materials[k]);
      mesh.name='Запад · '+k;
      mesh.castShadow=!['street','loose','fine','glass','letters','furrows','chain'].includes(k);
      mesh.userData.cut=k==='fine'?500:k==='detail'||k==='glass'||k==='letters'||k==='chain'||k==='furrows'?1020:0;
      group.add(mesh);
    }
    return group;
  }
  if(globalThis.bakeMode){
    globalThis.jobs.push(function* westBuildings(){
      for(const tile of batches.values())yield generate(tile);
    });
    return ()=>{};
  }
  return (x,z,y)=>{
    custom(x,z,y);lanes(x,z,y);
    for(const tile of batches.values()){
      const d=square(tile.x-x,tile.z-z);
      if(d<3550**2&&!tile.mesh){
        tile.mesh=generate(tile);
        scene.add(tile.mesh);
      }else if(d>3980**2&&tile.mesh){
        scene.remove(tile.mesh);
        for(const m of tile.mesh.children)m.geometry.dispose();
        tile.mesh=null;
      }
      if(tile.mesh)for(const m of tile.mesh.children){
        const r=m.userData.cut;m.visible=!r||d<r*r;
      }
    }
  };
}
