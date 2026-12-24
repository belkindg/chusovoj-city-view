// Polovinka, Chusovoy district. Coordinates are in the original city projection.
// Surveyed buildings, local streets, the forest edge and the accessible terrain
// are shared by the browser, the 2D index and the DirectX scene export.
import * as THREE from 'three';
import survey from './ne_pol_plan.json';
import historic from './peak_pol_plan.json';
import {finishes} from './old_materials.js';
import {newtownMaterial} from './newtown_faces.js';
import {roadFinishes,yardFinish} from './newtown_streets_surface.js';
import {cottage,shed,schoolEra} from './ne_pol_houses.js';
import {school,schoolAnnex,workers,postOffice,waterTower} from './ne_pol_places.js';
import {circle,tank,outline,schoolWing} from './ne_pol_ground.js';
import {roads,gardens,publicSpaces,power,shore} from './ne_pol_site.js';

export {grades} from './ne_pol_ground.js';
// Two small woodsheds on 8 March Street belong alongside the porch. Keep
// the full distance between the wicket and the stairs clear in both scenes.
const plan={...survey,
  other:survey.other.map(([kind,cover,p])=>{
    const [x,z]=p[0];
    if(kind==='hut'&&x===12826&&(z===-5489||z===-5340)){
      const south=z===-5340;
      p=p.map(([x,z])=>[x-(south?1.8:0),z+(south?11.5:9.6)]);
    }
    return [kind,cover,p];
  }),
  paths:survey.paths.map(([width,p])=>{
    const [x,z]=p[0];
    if((x===12830.43&&z===-5487)||(x===12832.43&&z===-5335.99))p=[[12825.39,z],...p.slice(1)];
    return [width,p];
  })
};
// This list is shared by the two scenes, including after a camera switch.
const removeTrees=new Set(historic.thin);
export const trees=plan.trees.filter((_,i)=>!removeTrees.has(i));
const westernShed=([,,p])=>p[0][0]<12000&&p[0][1]>-5500;
export const refitted=(cover,p)=>cover==='u'||(Math.abs(p[0][0]-12924.85)<.5&&Math.abs(p[0][1]+5326.07)<.5);
const compounds=(_,i)=>i===25||(i>=52&&i<=59);
const steelFence=([k,p])=>k==='mesh'&&p.some(([x,z])=>x>12470&&x<12560&&z>-5510&&z< -5373);
const shared={...plan,roads:plan.roads.filter((r,i)=>!compounds(r,i)),fences:plan.fences.filter(p=>!steelFence(p))};
const recent={roads:plan.roads.filter(compounds),fences:plan.fences.filter(steelFence),plots:[],wickets:[],paths:[]};
export const streamLines=plan.reaches.map(line=>line.map(([x,z])=>[x,z]));
export const clearings=[
  outline([82,-200,174,-306,319,-317,317,-157,563,-126,587,-7,1080,-3,1085,309,838,316,678,478,
    642,591,525,608,270,555,146,396,110,137,250,78,254,-5,94,-18]),
  outline([1097,-103,1165,-104,1167,18,1064,47,1068,-15]),plan.pond
];
export const footprints=[
  ...plan.main.filter(([id])=>id!==9).map(t=>t[2]),...plan.cabins.map(t=>t[3]),
  ...plan.other.filter(t=>!westernShed(t)).map(t=>t[2]),circle(...tank,2.55),schoolWing
];
export const modernFootprints=[plan.main.find(([id])=>id===9)[2],...plan.other.filter(westernShed).map(t=>t[2])];
const mapRoad=([name,width,type,line])=>[
  type==='p'||type==='d'?'path':'street',width,name,false,false,line.flat()
 ];
export const mapRoads=shared.roads.map(mapRoad);
export const modernMapRoads=recent.roads.map(mapRoad);
export function prepare(data){
  data.waterLevels??={};
  data.waterLevels[data.water.length]=plan.level;
  data.water.push([plan.pond.flat()]);
}
export const places=[
  {title:'Половинка · Парковая улица',subtitle:'Почта, библиотека и кирпичная водонапорная башня',
    x:12569.5,z:-5326,heading:26,pitch:8,fov:65,walk:true,aliases:'Парковая 23 почта 618231 отдел досуга Половинка'},
  {title:'Половинка · школа',subtitle:'Кирова, 9 · школьный двор и старый сквер',
    x:12433,z:-5355,heading:355,pitch:7,fov:64,walk:true,aliases:'Кирова 9 Половинская школа'},
  {era:'modern',title:'Половинка · новый дом',subtitle:'Парковая, 22 · дом для работников цементного завода',
    x:12568,z:-5359,heading:320,pitch:8,fov:62,walk:true,aliases:'цемзавод Карьер жильё дом работников Половинка'},
  {era:'modern',title:'Половинка · двор нового дома',subtitle:'Парковая, 22 · детская и спортивная площадки',
    x:12494,z:-5447,heading:129,pitch:8,fov:65,walk:true,aliases:'двор Парковая 22 Половинка'},
  {title:'Половинка · улица Ленина',subtitle:'Поворот к старым двухэтажным домам',
    x:12428.8,z:-5269,heading:180,pitch:3,fov:64,walk:true,aliases:'улица Ленина Половинка центр'},
  {title:'Половинка · Новая улица',subtitle:'Усадьбы между Железнодорожной и улицей 8 Марта',
    x:12744,z:-5382,heading:348,pitch:1,fov:65,walk:true,aliases:'частный сектор Половинка Новая 8 Марта'},
  {title:'Половинка · пруд',subtitle:'Берег за Комсомольской улицей',
    x:12725,z:-4883,heading:52,pitch:-1,fov:64,walk:true,aliases:'Половинка пруд плотина Комсомольская'}
];

export function villageMaterials(texture){
  const m=finishes(),paving=texture?roadFinishes(texture):{loose:m.b,rubber:m.b,street:m.b};
  return {...m,...paving,glass:newtownMaterial(),fence:m.boards,detail:m.b,fine:m.b};
}

// The permanent, later and reconstructed streets use the same material and
// visibility scheme. Collision instances belong to the caller's layer.
export function villageBatches(ground,scene,{Triangles,polygon,collision,texture},name='Половинка',materials=villageMaterials(texture)){
  const at=(x,z)=>ground.heightAt(x,z);
  const group=new THREE.Group();
  group.name=name;
  scene.add(group);
  const base={at,polygon,collision},far={},cells=new Map(),visible=[];
  for(const key of ['b','log','brick','plaster','boards','letters','fence','slate','street','loose','rubber'])far[key]=new Triangles();
  if(materials.metal)far.metal=new Triangles();
  if(materials.cuts)far.cuts=new Triangles();
  function cell(x,z){
    const i=Math.floor((x-12000)/220),j=Math.floor((z+5500)/220),id=65536*i+j;
    let target=cells.get(id);
    if(!target){
      target={...base,...far,x:12110+i*220,z:-5390+j*220,
        detail:new Triangles(),fine:new Triangles(),glass:new Triangles()};
      cells.set(id,target);
    }
    return target;
  }
  function emit(data,key,distance=0){
    if(!data[key].position.length)return;
    const mesh=data[key].mesh(materials[key]);
    mesh.name=name+' · '+key;
    mesh.castShadow=!['glass','letters','fine','street','loose','rubber'].includes(key);
    group.add(mesh);
    if(distance)visible.push([mesh,data.x,data.z,distance*distance]);
  }
  function finish(){
    yardFinish(far.street,'asphalt');yardFinish(far.loose,'sand');yardFinish(far.rubber,'rubber');
    for(const key of Object.keys(far))emit(far,key);
    for(const c of cells.values()){
      // The export pass visits all meshes before the first camera update.
      emit(c,'detail',790);emit(c,'glass',790);emit(c,'fine',448);
    }
    return (x,z)=>{
      for(const [mesh,cx,cz,cut] of visible)mesh.visible=(x-cx)**2+(z-cz)**2<=cut;
    };
  }
  return {cell,finish};
}
export function build(ground,scene,context){
  const {modern,collision,texture}=context;
  const layer=modern?.(scene,collision)??{scene,collision};
  const materials=villageMaterials(texture);
  const {cell,finish}=villageBatches(ground,scene,context,'Половинка',materials);
  const now=villageBatches(ground,layer.scene,{...context,collision:layer.collision},'Половинка · новый дом',materials);
  const centre=cell(12500,-5400),current=now.cell(12500,-5400);
  roads(centre,shared);
  roads(current,recent);
  shore(cell(12754,-4933));
  for(const [id,y,p] of plan.main){
    const c=cell(...p[0]);
    if(id===0)postOffice(c,y,p,current);
    else if(id===9)workers(current,y,p);
    else if(id===10)school(current,y,p);
    else schoolEra(c,id,y,p);
  }
  waterTower(centre);
  schoolAnnex(centre,schoolWing);
  for(let j=0;j<plan.cabins.length;j++){
    const [cover,y,room,p]=plan.cabins[j];
    cottage((refitted(cover,p)?now.cell:cell)(...p[0]),j,cover,y,room,p);
  }
  for(let j=0;j<plan.other.length;j++){
    const row=plan.other[j],[kind,cover,p]=row;
    shed((westernShed(row)||kind==='glass'?now.cell:cell)(...p[0]),j,kind,cover,p);
  }
  gardens(cell,shared);
  gardens(now.cell,recent);
  power(cell);
  publicSpaces(centre,current);
  const always=finish(),present=now.finish();
  return (x,z)=>{always(x,z);if(layer.scene.visible)present(x,z);};
}
