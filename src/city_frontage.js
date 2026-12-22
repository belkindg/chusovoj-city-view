// Четыре одноэтажных дома. Стены и пристройки привязаны к ближайшему
// уличному фасаду. Посадка уточнена по панорамам и кровлям со спутника.
import {wallFrame} from './architecture.js';
import {at} from './city_pairs_forms.js';
import {glinka13} from './city_frontage_glinka.js';
import {pobeda24} from './city_frontage_pobeda.js';
import {bessemer3} from './city_frontage_bessemer.js';
import {kamges} from './city_frontage_kamges.js';

const places={
  '400868915':[3,glinka13],
  '425800669':[0,pobeda24],
  '425756642':[0,bessemer3],
  '401903421':[1,kamges]
};
export const cityFrontageIds=new Set(Object.keys(places));
export const cityFrontageOpen=new Set(Object.keys(places));
export function cityFrontageModel(c,key,ring){
  const [i,draw]=places[key],a=ring[i],b=ring[(i+1)%ring.length];
  draw(c,ring,wallFrame(a,b,Math.max(c.at(...a),c.at(...b))));
}
export function cityFrontagePrepare(data){
  const gl=wallFrame([401.7,1213.2],[398,1200.4],0);
  const po=wallFrame([1041.9,1579.1],[1045.6,1593.5],0);
  const be=wallFrame([909,1894.9],[921.2,1904.7],0);
  const kg=wallFrame([2682.4,1841.9],[2670.6,1859.7],0);
  // Открываем проезд к деревянным воротам дома 3. Соседние пролёты
  // в той же ломаной сохраняются на обоих концах.
  for(const line of data.fences){
    const v=line[3];
    const i=v.findIndex((x,k)=>x===899.1&&v[k+1]===1881.3&&v[k+2]===923.5&&v[k+3]===1901.7);
    if(i<0)continue;
    data.fences.push([...line.slice(0,3),[...v.slice(0,i+2),...at(be,-7.413,4.228)]]);
    v.splice(0,i+2,...at(be,12.49,3.842));
    break;
  }
  // На Глинки сохраняется диагональная сетка у торца гаража и его три куста.
  data.trees=data.trees.filter(([x,z])=>x!==394.7||z!==1204.6);
  const plant=(f,list)=>list.forEach(([u,d,h,k=6],i)=>data.trees.push([...at(f,u,d),h,k,(i+2)%6]));
  plant(gl,[[.061,6.324,1.497],[2.137,4.754,1.815],[7.272,4.571,1.41],
    [9.855,5.627,1.762],[10.842,6.877,1.501],[8.611,8.286,2.317],
    [17.748,4.098,1.632],[19.964,1.636,6.735,5],[19.421,6.286,1.654],
    [17.612,6.234,1.147],[-1.34,-7.834,7.523,0]]);
  plant(po,[[-4.872,3.882,3.285,5],[-2.813,3.195,1.721],[.332,2.239,1.787],
    [2.892,4.612,1.366],[-2.386,6.124,3.196,5],[17.412,3.716,6.492,5],
    [17.82,1.774,2.763],[15.551,1.557,1.904],[-4.314,6.418,1.999]]);
  plant(be,[[-7.85,-1.412,7.942,5],[-5.694,2.333,2.172],[-3.876,2.619,1.434],
    [.263,2.232,1.201],[2.628,3.952,1.127],[12.99,3.372,1.953]]);
  plant(kg,[[.973,-2.032,1.234],[2.964,-3.671,1.116],[5.676,-2.972,1.491],
    [8.936,-2.513,1.826],[11.257,-3.636,1.421],[12.587,-2.577,1.512],[14.227,-2.576,1.842],
    [16.831,-2.994,1.529],[18.063,-2.171,1.941],[-7.114,-2.795,2.587],
    [-6.539,-5.618,5.819,5],[30.691,-6.024,5.786,0]]);
}
