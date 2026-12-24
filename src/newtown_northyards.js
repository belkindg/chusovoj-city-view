import data from './newtown_northyards.json';
import {align6Yard} from './komm_6_yard.js';
import {alignKosmoYards,kosmoSteps} from './kosmo_yards.js';
export {kosmoGrades} from './kosmo_yards.js';
import {sportsCourt,openPitch} from './newtown_northyards_sport.js';
import {playForm} from './newtown_northyards_play.js';
import {smallForms,border} from './newtown_northyards_yard.js';
import {parkedCar,yardGround} from './newtown_northyards_ground.js';

// Северные дворы от Космонавтов до Мира. Метры, угол от оси X в сторону Z.
// Геометрия дорожек и расположение площадок уточнялись по ортофото
// Google и Esri и по панорамам дворов 224329012, 224365059, 230723016.
// Дополнительные ориентиры OSM: 224329030, 224479963 (стоянки Мира),
// 224884410 (поле №17), 447024911 (двор №12/14 по 50 лет ВЛКСМ).
// Внутреннее оборудование и растения воспроизводят характер дворов,
// расстановка отдельных скамеек, снарядов и машин приблизительная.
// Спортивная площадка у 50 лет ВЛКСМ, 29В. Контур OSM 1118642679,
// уточнён вдоль осей двух проездов. На базовой сетке перепад был 3,47 м.
// Поперёк оставлены неизменными узлы, от которых зависит высота проездов.
const court = [57.3,1562,72.84];
const ca = Math.cos(court[2]*Math.PI/180), sa = Math.sin(court[2]*Math.PI/180);
const courtHeight = u => 40.36 + .007*u;
export const northYardGrade = {
  bounds:[41,1534,74,1590], spacing:1,
  gradeGround(x,z,y) {
    const dx=x-court[0], dz=z-court[1];
    const u=dx*ca+dz*sa, v=dz*ca-dx*sa;
    if (v < -6.97 || v > 8.06 || Math.abs(u)>24) return;
    const distance=Math.max(0,Math.abs(u)-16.5);
    const w=1-distance/7.5, weight=w*w*(3-2*w);
    return {distance, weight, y:y+(courtHeight(u)-y)*weight};
  }
};

align6Yard(data);
alignKosmoYards(data);
// У 6/5 здесь пешеходный подход к библиотеке Чехова с клумбой и пандусом.
// Удаляем из схемы двора и сам карман, и его бордюр.
data.groups=data.groups.filter(([type,x,z])=>!(type==='car'&&x===-385.32&&z===1867.43));
data.patches=data.patches.filter(([type,xy])=>!(type==='bay'&&xy[0]===-381.62&&xy[1]===1868.11));
data.rim=data.rim.filter(([x,z])=>!(x===-381.62&&z===1868.12));
export const northTrees=data.trees;
const cleared=new Set(data.cleared.map(([x,z])=>x+','+z));
export function northKeepTree(x,z){
  return z>=2150 || z<1400 || x< -1150 || x>550 || !cleared.has(x+','+z);
}

const playKinds=new Set(['tube','tower','truck','swing','ladder','bar','circle','boat','sandbox','board']);
export function northYards(cellAt){
  yardGround(cellAt,data);
  kosmoSteps(cellAt);
  sportsCourt(cellAt,court,courtHeight);
  openPitch(cellAt);
  for(const [type,p,q,n] of data.rows)border(cellAt(...p),type,p,q,n);
  for(const [type,x,z,angle,n] of data.groups){
    const cell=cellAt(x,z);
    if(type==='car')parkedCar(cell,x,z,angle,n);
    else if(playKinds.has(type))playForm(cell,type,x,z,angle,n);
    else smallForms(cell,type,x,z,angle,n);
  }
}
