// Polovinka in the mining period. Building locations follow the old quarter
// outlines, the surviving yards and the older roofs along Parkovaya.
import plan from './peak_pol_plan.json';
import base from './ne_pol_plan.json';
import {villageBatches,refitted} from './ne_pol.js';
import {roads,gardens} from './ne_pol_site.js';
import {faceAt,cottage,label} from './ne_pol_houses.js';
import {school} from './ne_pol_places.js';
import {outline} from './ne_pol_ground.js';
import {house,frameHouse,yardBuilding} from './peak_pol_fronts.js';
import {yards,grovePatch,reservoir} from './peak_pol_yards.js';
export {mapPonds} from './peak_pol_yards.js';
import {localScenes} from './peak_pol_square.js';

export const footprints=plan.homes.map(t=>t[2]).concat(plan.outbuildings.map(t=>t[1]));
export const mapRoads=plan.roads.map(([name,w,k,p])=>[k==='p'?'path':'street',w,name,false,false,p.flat()]);
export const clearings=[
  // The orchard behind the second western lane is kept below the stream.
  outline([-407,218,-239,56,-111,168,-20,230,108,321,154,400,242,542,145,620,66,591,-132,482,-275,425]),
  outline([-145,-266,-64,-295,-8,-288,-9,-190,-146,-181]),
  outline([98,8,293,2,266,315,158,350,101,196]),
  outline([630,-130,970,-164,1280,-172,1307,21,1182,32,1093,197,927,314,728,274,624,64])
];
export const places=[
  {title:'Половинка · площадь у клуба',subtitle:'Предполагаемый облик центра посёлка в 1960-е',
    x:12484,z:-5368,heading:46,pitch:5,fov:62,walk:true,aliases:'школа клуб площадь киноафиша Половинка'},
  {title:'Половинка · у поссовета',subtitle:'Реконструкция площади между школой и Парковой',
    x:12545,z:-5365,heading:309,pitch:5,fov:65,walk:true,aliases:'Половинка Скальнинский поссовет сквер доска почёта'},
  {title:'Половинка · за квасом',subtitle:'Летняя сценка у столовой на Советской',
    x:12549,z:-5496,heading:212,pitch:3,fov:61,walk:true,aliases:'Половинка квас столовая советская улица'},
  {title:'Половинка · за ручьём',subtitle:'Утраченные улицы на западном склоне',
    x:11705,z:-5249,heading:38,pitch:3,fov:62,walk:true,aliases:'Половинка дома западный квартал переулок бараки'},
  {title:'Половинка · за хлебом',subtitle:'Западная окраина · сценка у поселковой лавки',
    x:11705,z:-5114,heading:37,pitch:5,fov:62,walk:true,aliases:'Половинка хлеб магазин лавка'},
  {title:'Половинка · лесной двор',subtitle:'У железной дороги · предполагаемый вид склада',
    x:12703,z:-5542,heading:299,pitch:2,fov:63,walk:true,aliases:'Половинка лес дерево лесозавод грузовик'},
  {title:'Половинка · два берега',subtitle:'Пруд с земляной плотиной за старой дорогой',
    x:12307,z:-4959,heading:138,pitch:-23,fov:60,fly:39,aliases:'Половинка плотина нижний пруд вода'},
  {title:'Половинка · над сквером',subtitle:'Школьный овал, Парковая и западные кварталы',
    x:12591,z:-5232,heading:330,pitch:-32,fov:58,fly:110,aliases:'Половинка стадион школа обзор сверху 1960-е'}
];
export function build(ground,scene,context){
  const {cell,finish}=villageBatches(ground,scene,context,'Половинка · посёлок шахтёров');
  const c=cell(12528,-5396);
  roads(c,plan);
  gardens(cell,plan);
  for(const [id,y,p] of base.main){
    if(id===10)school(c,y,p,true);
    if(id===0){
      const f=faceAt(p,2,y);
      label(c,f,f.length*.836,3.75,.062,'ПОЧТА',2.31,.52,'#274c6d');
      label(c,f,f.length/2-1.44,1.74,.063,'ТЕЛЕГРАФ',1.02,.26,'#794742');
      label(c,f,f.length/2+1.41,1.29,.357,'ПОЧТА',.5,.153,'#235898');
    }
  }
  base.cabins.forEach(([cover,y,room,p],i)=>{
    if(refitted(cover,p))cottage(cell(...p[0]),i,'s',y,room,p,true);
  });
  for(const [kind,,p]of base.other)if(kind==='glass')frameHouse(cell(...p[0]),p);
  plan.homes.forEach((row,i)=>house(cell(...row[2][0]),i,row));
  plan.outbuildings.forEach((row,i)=>yardBuilding(cell(...row[1][0]),i,row));
  yards(cell);
  reservoir(cell(12367,-4870),scene,context);
  const plants=grovePatch(scene,context,localScenes(cell,scene,context)),mesh=finish();
  return (x,z)=>{plants(x,z);mesh(x,z);};
}
