import { MeshLambertMaterial, DoubleSide } from 'three';
import { paths, sites } from './peak_rail_plan.js';
import { building } from './peak_rail_houses.js';
import { trail, yard, apron } from './peak_rail_yards.js';
import { rollingStock } from './peak_rail_stock.js';
import { roadFinishes, yardFinish } from './newtown_streets_surface.js';

export { footprints, clearings, mapRoads, grades } from './peak_rail_plan.js';

export const places=[
  {title:'ВЛ22М у перрона',subtitle:'Всесвятская · электровоз Чусовского депо',
    x:14920.26,z:-7624.21,heading:35,pitch:1,fov:43,walk:true,aliases:'вл22м 815 электровоз поезд состав перрон грузовой всесвятская'},
  {title:'Бригада пути',subtitle:'Скальная · у восточной горловины станции',
    x:9827.2,z:-7904.8,heading:61,pitch:2,fov:61,walk:true,aliases:'скальный железная дорога путейцы склад рельсы'},
  {title:'Казарма у лесной платформы',subtitle:'159-й километр · предположительное место',
    x:11953.2,z:-7222.6,heading:43,pitch:14,fov:57,walk:true,aliases:'казарма путейцев дома железнодорожников 159 км перегон'},
  {title:'Уголок путейцев',subtitle:'Половинка · над переездом улицы Кирова',
    x:12625,z:-5385.5,heading:19,pitch:1,fov:61,walk:true,aliases:'половинка сторожка путь шахта скальная 2 кирова'},
  {title:'На товарном дворе',subtitle:'Всесвятская · рампа у склада',
    x:15008,z:-7442,heading:139,pitch:0,fov:61,walk:true,aliases:'товарная склад железная дорога всесвятская грузовик'},
  {title:'Лес на вагонах',subtitle:'Всесвятская · промышленная ветка',
    x:15369.44,z:-6611.6,heading:350,pitch:2,fov:61,walk:true,aliases:'всесвятская лесосклад подъездной путь лес погрузка'},
  {title:'Уголь к станции',subtitle:'Скальная · полувагоны на шахтном ходе',
    x:9921,z:-7881,heading:302,pitch:-24,fov:54,fly:48,aliases:'скальный шахтный путь полувагоны состав'},
];

export function build(ground,scene,{Triangles,collision,texture}){
  // Split the long corridor at geographical cell boundaries, so that a
  // cottage does not force all rolling stock to stay in the camera frustum.
  const material=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
  const sectors=new Map(), lanes=new Map();
  function laneAt(x){
    const k=x<11500?0:x<14000?1:2;
    if(!lanes.has(k))lanes.set(k,new Triangles());
    return lanes.get(k);
  }
  function batchAt(x,z){
    const key=Math.floor(x/365)*128+Math.floor(z/365);
    let batch=sectors.get(key);
    if(!batch)sectors.set(key,batch=new Triangles());
    return batch;
  }
  for(const site of sites){
    const c=building(batchAt(site.x,site.z),ground,site);
    collision.insert([site.ring]);
    yard(c,collision);
    apron(c,laneAt(site.x));
  }
  for(const path of paths)trail(laneAt(path.line[0][0]),ground,path);
  for(const lane of lanes.values()){
    if(texture)yardFinish(lane,'sand');
    const mesh=lane.mesh(texture?roadFinishes(texture).loose:material);
    mesh.name='Железная дорога · дорожки и погрузочные дворы';
    scene.add(mesh);
  }
  rollingStock(batchAt,collision);
  for(const batch of sectors.values()){
    const mesh=batch.mesh(material);
    mesh.name='Железная дорога · путевые дворы и составы';
    mesh.castShadow=true;
    scene.add(mesh);
  }
}

