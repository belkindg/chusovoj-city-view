import {wallFrame} from './architecture.js';
import {point} from './city_kirshops_forms.js';
import {kirova139,metrostroevskaya84} from './city_kirshops_salto.js';
import {chunzhinsky,derevenka} from './city_kirshops_kirova.js';
import {lunacharskogo} from './city_kirshops_corner.js';
import {beregovaya} from './city_kirshops_logs.js';
import {tp738} from './city_kirshops_tp.js';
import {continent,backWing} from './city_kirshops_pobedy.js';

const models={
  '403018367':kirova139,
  '403020954':metrostroevskaya84,
  '403031785':beregovaya,
  '403045078':chunzhinsky,
  '403048546':derevenka,
  '403235672':lunacharskogo,
  '231498092':continent,
  '418251852':tp738,
  '420010888':backWing
};

export const cityKirshopsIds=new Set(Object.keys(models));
// Утопленное крыльцо и дуга на углу требуют собственных границ прохода.
export const cityKirshopsOpen=new Set(['403045078','403235672']);
export function cityKirshopsModel(c,key,ring){
  models[key](c,ring);
}
export function cityKirshopsPrepare(data){
  // Заменяем только участки исходной ограды, которые фактически заняты
  // штакетником, воротами и входом. Другие стороны тех же дворов сохранены.
  const additions=[];
  for(const row of data.fences){
    const v=row[3];
    if(v[2]===2403.5&&v[3]===1004&&v[4]===2424.3&&v[5]===1009.5)v.splice(4,2);
    if(v[6]===1062.1&&v[7]===1481&&v[8]===1059.5&&v[9]===1482.6){
      additions.push([1,1.818,5,v.slice(6)],[1,1.854,0,[...v.slice(2,6),1064.23,1474.08]]);
      v.splice(4);
    }
    if(v[4]===1172.3&&v[5]===982.6&&v[6]===1168.7&&v[7]===1010.7){
      const back=v.splice(6);
      additions.push([1,1.613,2,[1172.3,982.6,1172.17,995.28,1173,995.4]]);
      additions.push([1,1.705,5,[1172.3,1000.5,1170.56,1002.3,...back.slice(0,2)]]);
      additions.push([row[0],row[1],row[2],back]);
    }
  }
  data.fences.push(...additions);
  // В открытом проезде между решётчатыми воротами и погрузочной площадкой.
  data.trees=data.trees.filter(([x,z])=>x!==1061.2||z!==1469.3);
  // Деревья и кустарник за оградой гостевого дома, у магазинов и вдоль
  // бетонных секций на Победы. Используют сезонную листву всего города.
  const plant=(a,b,items)=>{
    const f=wallFrame(a,b,0);
    items.forEach(([u,d,h,kind=6],i)=>data.trees.push([...point(f,u,d),h,kind,i%6]));
  };
  plant([2404.4,1009.8],[2412.4,1011.7],[[12.4,1.2,4.1],[14.2,2,5.7,0],[15.4,2.7,3],[16.8,1.6,3.7]]);
  plant([2336.6,1193.8],[2325.8,1192.6],[[8.65,13.45,6.8,2],[3.49,13.78,6.4,2],[6.92,13.5,2.49,0]]);
  plant([1042.4,1472.9],[1038.9,1462.1],[
    [-14.157,5.839,3.23],[-11.744,5.329,4.52,0],[-10.28,5.415,2.43],[-8.418,5.849,1.66],
    [-5.393,5.712,3.47],[-3.919,5.51,2.67],[-1.452,5.285,5.1,0],[.37,5.628,2.467],[2.54,5.24,1.311],
    [8.792,5.567,1.612],[10.059,5.72,2.011]
  ]);
  plant([1059.4,820.9],[1069.4,822.4],[[11.739,-.364,3.54],[13.394,-1.355,5.362,0]]);
}

