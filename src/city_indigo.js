import {shop} from './city_indigo_shop.js';
import {base} from './city_indigo_base.js';
import {station} from './city_indigo_station.js';
import {beds} from './city_indigo_yard.js';
import {garages,river} from './city_indigo_gastello.js';
import {barrack} from './city_indigo_luko.js';

const sites={
  '223371959':shop,
  '232950989':base,
  '232975329':station,
  '418251803':(c,r)=>beds(c,r,false),
  '418251799':(c,r)=>beds(c,r,true),
  '232950996':(c,r)=>barrack(c,r,true),
  '232950993':(c,r)=>barrack(c,r,false),
  '318318073':garages,
  '229835320':river
};
export const cityIndigoIds=new Set(Object.keys(sites));
export const cityIndigoOpen=new Set(['232975329','418251803','418251799','232950996','232950993','318318073']);
export function cityIndigoModel(c,key,ring){
  sites[key](c,ring);
}

export function cityIndigoPrepare(data){
  // The long, continuous picket line at Gastello 39 has a wicket and a
  // driveway. Keep the east return, replace just its roadside segment.
  for(const fence of data.fences){
    if(fence[3].join(',')==='-393.6,1192.9,-384.6,1213.7,-437.6,1236.5')fence[3]=fence[3].slice(0,4);
  }
  // The mature tree mapped against the southeast eave is on the far
  // side of the garden drive. Keep its crown clear of the roof.
  const tree=data.trees.find(t=>Math.abs(t[0]-1160.3)<.04&&Math.abs(t[1]-885.6)<.04);
  if(tree){tree[0]=1160.87;tree[1]=892.43;}
  data.trees.push(
    [1169.72,877.34,6.49,0,2],[1165.82,882.97,1.76,6,3],[1166.92,847.73,5.61,2,4],
    [1165.8,897.29,8.7,0,5],[1158.75,897.43,3.24,2,0],[1113.03,878.8,3.44,2,1],[1126.42,862.71,2.13,6,2],
    [693.97,965.35,2.1,6,1],[700.46,954.01,2.3,6,2],[707.2,942.69,1.4,6,3],
    [712.81,931.59,1.86,6,4],[718.72,921.29,4.48,2,5],[709.65,966.95,2.15,6,0],[703.3,968.47,2.24,6,1],
    [708.5,919.98,2.44,6,1],[703.96,925.28,1.98,6,2],[701.23,932.23,4.47,2,3],
    [696.49,940.75,1.96,6,4],[692.27,946.19,2.05,6,5],[688.74,951.41,3.74,2,0],
    [701.62,919.03,2.36,6,2],[694.07,923.49,2.64,6,3],[692.71,935.54,1.72,6,4],[682.38,942.45,1.6,6,5],
    [-423.98,1223.18,1.67,6,2],[-401.89,1203.64,2.82,6,3]
  );
}
