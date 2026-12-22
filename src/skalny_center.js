// Скальный. Градостроительные точки встроены в существующие кварталы.
// Та же геометрия и планировки загружаются в браузер и настольную сцену.
import { finishCenter } from './skalny_center_finish.js';
import { culture } from './skalny_center_club.js';
import { remembrance } from './skalny_center_memorial.js';
import { railStation, waterTower } from './skalny_center_station.js';
import { tatiana } from './skalny_center_church.js';
import { serviceKinds } from './skalny_center_plan.js';
import { boiler, serviceBuilding } from './skalny_center_service.js';
import { market } from './skalny_center_market.js';
export { centerPlan, prepare, grades, clearings, footprints, modernFootprints } from './skalny_center_plan.js';
export { trees } from './skalny_center_memorial.js';

export function centerBuilding(spec,ctx) {
  switch(spec.id){
    case 'club': culture(ctx);break;
    case 'memorial': remembrance(ctx);break;
    case 'station': railStation(ctx);break;
    case 'rail-water-tower': waterTower(spec,ctx);break;
    case 'church': tatiana(spec,ctx);break;
    case 'smirnova-shop': market(ctx);break;
    case 'a1-29': boiler(spec,ctx);break;
    default:
      if(!serviceKinds.has(spec.kind))return false;
      serviceBuilding(spec,ctx);
  }
  return true;
}
export function centerCourt(ctx) { finishCenter(ctx); }
export const places=[
  {era:'modern',title:'Дом культуры Скального',subtitle:'Ленина, 8 · клуб и площадь',x:9108.70,z:-7615.98,heading:333.1,pitch:5.9,fov:38,walk:true,aliases:'Скальный ДК отдел досуга'},
  {era:'modern',title:'Памятник землякам',subtitle:'Скальный · улица Смирнова',x:9389.19,z:-7633.84,heading:344.47,pitch:3.95,fov:48,walk:true,aliases:'Скальный мемориал обелиск'},
  {title:'Вокзал станции Скальный',subtitle:'Свердловская железная дорога',x:9604.48,z:-7792.27,heading:322.86,pitch:6.85,fov:35,walk:true,aliases:'Скальный ж/д Новая'},
  {era:'modern',title:'Храм святой Татианы',subtitle:'Скальный · улица Ленина',x:8774.18,z:-7390.48,heading:279.71,pitch:9.2,fov:40,walk:true,aliases:'Скальный церковь святой Татьяны'},
  {era:'modern',title:'Пятёрочка на Смирнова',subtitle:'Скальный · у Пушкина',x:9328.38,z:-7573,heading:338.61,pitch:3.2,fov:49,walk:true,aliases:'Скальный магазин Смирнова 8'},
];
