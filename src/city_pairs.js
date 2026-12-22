// В исходных панорамах дом с одной улицы иногда заслоняет соседний
// участок. Оси заданы по каждому контуру отдельно, пары не тиражируются.
import {wallFrame} from './architecture.js';
import {at} from './city_pairs_forms.js';
import {soviet,glinka,bessemer} from './city_pairs_rail.js';
import {shakhty,zhukovsky} from './city_pairs_slope.js';
import {pobeda,turgenev} from './city_pairs_brick.js';
import {metro126,metro128} from './city_pairs_metro.js';

const sites={
  '400868844':[soviet,2],
  '400868860':[glinka,3],
  '416512149':[shakhty,1],
  '416512146':[zhukovsky,0],
  '420006458':[pobeda,2],
  '420006440':[turgenev,2],
  '414759973':[metro126,3],
  '414759953':[metro128,3],
  '425755209':[bessemer,2]
};
export const cityPairsIds=new Set(Object.keys(sites));
export const cityPairsOpen=new Set(['420006458','414759953']);
export function cityPairsModel(c,key,ring){
  const [fn,side]=sites[key];
  const a=ring[side],b=ring[(side+1)%ring.length];
  fn(c,ring,wallFrame(a,b,Math.max(c.at(...a),c.at(...b))));
}
export function cityPairsPrepare(data){
  const row=(a,b)=>wallFrame(a,b,0);
  const sov=row([379,1261],[371.8,1261.4]),gl=row([378.9,1206.2],[386,1204.9]);
  const sha=row([739.6,1254.3],[736.6,1265.3]),zh=row([706.8,1244.9],[712.6,1250.1]);
  const pob=row([998.1,1333.2],[987.9,1324.4]),tur=row([1017.7,1296.9],[1009.6,1292.7]);
  const m126=row([2746.2,1332.1],[2740.3,1329.7]),m128=row([2763.7,1297.4],[2760.4,1305]);
  const bes=row([964.8,2048.8],[957.1,2051]);
  const add=[];
  function split(edge,a,b,start=0){
    const v=edge[3],cut=2*(start+1);
    add.push([...edge.slice(0,3),[...v.slice(0,cut),...a]]);
    v.splice(0,cut,...b);
  }
  for(const line of data.fences){
    const v=line[3];
    if(v[0]===328.4&&v[1]===1269.1&&v[2]===383.9)
      split(line,at(sov,14.233,8.388),at(sov,-3.467,9.887));
    if(v[0]===2754&&v[1]===1330.9&&v[2]===2751.8)
      v.splice(0,4,...at(m126,14.759,3.455));
    if(v[0]===2758.4&&v[1]===1319.7&&v[2]===2763.5){
      // Сохраняем две соседние части по обе стороны от ворот дома 128.
      add.push([...line.slice(0,3),v.slice(0,4)]);
      v.splice(0,4);
    }
    if(v[0]===942.6&&v[1]===2055.6&&v[2]===1032.3)
      split(line,at(bes,12.517,.619),at(bes,-6.034,.939));
  }
  data.fences.push(...add);
  data.trees=data.trees.filter(([x,z])=>x!==989.4||z!==1330.7);
  const plant=(f,items)=>items.forEach(([u,d,h,k=6],i)=>data.trees.push([...at(f,u,d),h,k,(i+1)%6]));
  plant(sov,[[-2.339,4.897,4.947,5],[.494,4.417,2.131],[1.872,6.313,3.511],
    [4.674,4.388,1.941],[5.228,7.21,1.734],[11.61,5.361,4.541,5],[13.36,1.38,2.71]]);
  plant(gl,[[10.824,-.347,2.31],[12.348,1.888,1.943],[14.184,3.463,2.163],[-2.377,-1.213,2.433]]);
  plant(sha,[[10.556,3.785,4.183,5],[11.337,1.622,2.417],[8.912,2.628,3.174],
    [6.908,2.201,1.941],[14.785,2.887,5.744,0],[-2.603,1.618,1.703],[-4.52,-.539,2.422],
    [-5.632,-6.95,4.127,5],[2.464,-10.286,2.398]]);
  plant(zh,[[-3.862,1.966,4.837,5],[1.211,5.954,1.861],[3.701,5.212,2.399],[8.648,4.725,1.529]]);
  plant(pob,[[.664,2.732,12.724,2],[-1.441,5.756,2.87],[1.578,4.806,2.298],
    [-.414,3.822,4.921,5],[-8.962,7.334,2.74],[14.762,-5.747,1.508],[14.157,-10.83,1.366]]);
  plant(tur,[[1.715,4.751,2.543],[4.732,5.267,2.664],[18.937,2.03,5.636,5]]);
  plant(m126,[[1.181,1.32,2.19],[4.701,1.374,2.581],[-1.713,.771,2.427],
    [-3.147,-.576,1.482],[11.861,-3.065,2.098]]);
  plant(m128,[[6.418,1.59,2.329],[-2.946,1.363,2.655],[10.264,-5.962,1.627]]);
  plant(bes,[[-1.536,-1.6,1.728],[-4.492,-3.265,1.604],[11.973,-5.935,2.192]]);
}
