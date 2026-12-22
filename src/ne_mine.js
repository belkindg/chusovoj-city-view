// Шахта у Половинки. Самостоятельная реконструкция периода до объединения
// шахт в 1966 году. Привязка по ГГЦ 1:25 000 и OSM. Источники и границы
// точности в .build/dec21-settlements/mine/sources.md.
import { Group, Float32BufferAttribute } from 'three';
import { worksMaterial } from './plant_finish.js';
import { boundary, drives, footprints, halls, plan, rail, xz } from './ne_mine_layout.js';
import { hardscape } from './ne_mine_ground.js';
import { pit } from './ne_mine_pit.js';
import { yard } from './ne_mine_yard.js';

export { grades, tint } from './ne_mine_ground.js';
export { footprints };
export const clearings = [boundary];
export const mapRoads = [
  ['rail',2.5,'',false,false,rail.flat(),false,.03],
  ...drives.map(([w,p])=>['service',w,'',false,false,plan(p).flat()]),
];

export const trees = [
  [49,-179,7,2],[51,-169,5.8,2],[101,-174,5.6,2],[106,-170,6.5,0],
  [110,-180,4.9,0],[135,-179,4.5,0],[87,-188,3.3,4],[69,-189,3.9,0],
  [51,-182,2.4,6],[43,-192,6.6,2],[138,-211,7.3,2],[161,-206,9.5,2],
  [40,7,6.7,2],[52,12,8.5,2],[59,9,6.5,1],[69,34,6.9,2],[78,44,7.4,0],
  [87,45,6.4,1],[109,45,5.2,0],[144,42,6,2],[154,43,4.3,0],[156,41,3.2,6],
  [212,55,7.7,1],[223,61,6.1,1],[225,55,6.9,2],[271,60,7.9,1],
  [304,48,5.1,2],[297,52,4.2,0],[285,109,7.6,1],[240,156,6.8,2],[244,161,4.5,0],[237,184,8.5,1],
  [260,193,4.6,2],[317,51,6.1,1],[322,45,3.7,6],
  [335,-99,7.5,2],[339,-95,6.1,0],[349,-96,8,1],[350,-83,4.2,0],
].map(([u,v,h,kind],i)=>[...xz(u,v),h,kind,i%5]);

function lookout(title,subtitle,u,v,a,b,pitch,fov,aliases,fly) {
  const [x,z]=xz(u,v), [X,Z]=xz(a,b);
  const heading=(360+Math.atan2(X-x,z-Z)*180/Math.PI)%360;
  return {title,subtitle,x,z,heading,pitch,fov,aliases,...(fly ? {fly} : {walk:true})};
}
export const places = [
  lookout('Шахта у Половинки · 1960-е','Вероятно, «Скальная-2». Реконструкция шахтного двора',
    79,-115,141,1,-29,51,'Скальная Скальная-2 Скальная 2 шахта Половинка Центральный',82),
  lookout('Скиповый копёр · Половинка','Реконструкция 1960-х. Скип, шкивы и наклонная галерея',
    168,-35.5,139,20,9,42,'угольная шахта Скальная-2 горняки копер Половинка'),
  lookout('Шахтная погрузка · Половинка','Реконструкция 1960-х. Железнодорожный тупик под бункером',
    242,-8,204,0,10,49,'вагоны шахта Скальная-2 Половинка ветка'),
  lookout('Машинный зал · Половинка','Реконструкция 1960-х. Барабаны скипового подъёма',
    90.3,26.1,97.7,20.6,5,56,'Скальная-2 подъёмная машина шахта Половинка'),
];

export function build(ground,scene,{Triangles,collision}) {
  const group=new Group(), material=worksMaterial();
  group.name='Шахта у Половинки · реконструкция 1960-х';
  scene.add(group);
  const draw=(batch,name,shadows)=>{
    const m=batch.mesh(material);
    // worksMaterial использует собственный шейдер без material.map.
    if(batch.uv && !m.geometry.hasAttribute('uv'))
      m.geometry.setAttribute('uv',new Float32BufferAttribute(batch.uv,2));
    m.name=name;
    m.castShadow=shadows;
    group.add(m);
    return m;
  };
  const base=new Triangles(), works=new Triangles(), close=new Triangles();
  // Отдельные стены у машинного зала позволяют зайти внутрь. У погрузки
  // проезд под бункером открыт, в коллизии входят только опоры и вагоны.
  for(let i=0;i<halls.length;i++) collision.insert([footprints[i]]);
  hardscape(base,ground.heightAt);
  pit(works,close,collision);
  yard(works,close,{add(_,write){write(close);}},ground,collision);
  draw(base,'Породный отвал и грунтовые проезды',false);
  draw(works,'Копёр, подъёмная машина и погрузка',true);
  const details=draw(close,'Полуоси, переплёты окон, тросы и крепёжный лес',false);
  const [x0,z0]=xz(140,-48);
  return (x,z)=>{ details.visible=(x-x0)**2+(z-z0)**2<530**2; };
}
