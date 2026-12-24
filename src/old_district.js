import { cornerHouse,cornerId } from './newtown_yunosti_corner.js';
import valley from './arkhipovka.json';
import estates from './city_estates.json';
import * as THREE from 'three';
import entries from './old_district.json';
import { finishes } from './old_materials.js';
import { drawHouse, measureHouse } from './old_buildings.js';
import { kamgesEstate } from './city_kamges_estates.js';
import { drawGarden } from './old_yards.js';
import { distribution } from './city_drops.js';
import { allotment } from './city_gardens.js';
import { oldYardLife } from './old_yard_life.js';

export const oldOpenPlan=id=>(entries[id]??estates[id])?.[8].split(',').some(t=>t==='base'||t==='open');

// Primary wall, roof and glazing surfaces stay in the distant view.
// Street-level trim is local to the observer, with a bounded cache so a
// flight across the whole town doesn't accumulate every porch and fence.
export function oldDistrict(scene,ground,{Triangles,collision}){
  const town=new THREE.Group();
  town.name='Чусовой · улицы и дворы';
  scene.add(town);
  const materials=finishes(),cells=new Map(),near=new Map(),size=104;
  const key=(x,z,h)=>Math.floor(x/h)+','+Math.floor(z/h);
  function add(id,ring){
    const spec=valley.properties[id]??entries[id]??estates[id];
    if(!spec)return false;
    const [x,z]=ring[0];
    const a=key(x,z,340),b=key(x,z,size);
    if(!cells.has(a))cells.set(a,[]);
    if(!near.has(b))near.set(b,{
      x:(Math.floor(x/size)+.5)*size,z:(Math.floor(z/size)+.5)*size,draw:[]
    });
    cells.get(a).push({id,ring,spec,cell:near.get(b)});
    return true;
  }
  function flush(group,batches,label){
    for(const [k,b]of Object.entries(batches)){
      if(!b.position.length)continue;
      const mesh=b.mesh(materials[k]);
      mesh.name=label+' · '+k;
      mesh.castShadow=k!=='letters'&&group===town;
      group.add(mesh);
      // Callbacks kept for the mouldings must not pin the JS staging arrays.
      b.position=[];b.colors=[];b.uv=[];
    }
  }
  function finish(){
    for(const [key,list]of cells){
      const batches={};
      for(const k in materials)if(k!=='letters')batches[k]=new Triangles();
      for(const {id,spec,ring,cell}of list){
        const c={...batches,at:ground.heightAt,collision,detail:f=>cell.draw.push(f)};
        if(id===cornerId){cornerHouse(c);continue;}
        const s=measureHouse(spec,ring,c.at);
        const draw=s.id>=3001&&s.id<=3071?kamgesEstate:drawHouse;
        if(draw(c,s)!==false)drawGarden(c,s,id);
        if(!valley.clear.includes(id))distribution(c,id);
        allotment(c,id);
        oldYardLife(c,s,id);
      }
      flush(town,batches,'Чусовой · '+key);
    }
    cells.clear();
  }
  function update(x,z){
    for(const cell of near.values()){
      const distance=(x-cell.x)**2+(z-cell.z)**2;
      if(distance>426**2&&cell.group){
        town.remove(cell.group);
        for(const m of cell.group.children)m.geometry.dispose();
        cell.group=null;
      }
      const visible=distance<(cell.group?.visible?257:227)**2;
      if(visible&&!cell.group){
        const b=new Triangles(),letters=new Triangles();
        for(const draw of cell.draw)draw(b,letters);
        cell.group=new THREE.Group();
        flush(cell.group,{b,letters},'Дворы и наличники');
        town.add(cell.group);
      }
      if(cell.group)cell.group.visible=visible;
    }
  }
  return {add,finish,update};
}
