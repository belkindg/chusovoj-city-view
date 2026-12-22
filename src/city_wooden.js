import { blueVeranda, sunHouse } from './city_wooden_houses.js';
import { patternedBrick } from './city_wooden_brick.js';
import { mansard } from './city_wooden_mansard.js';
import { logCabin, koscheeva } from './city_wooden_logs.js';

const houses={
  '402787220':blueVeranda,
  '421620178':patternedBrick,
  '418307766':sunHouse,
  '403031750':mansard,
  '1548832703':logCabin,
  '414755562':koscheeva
};
export const cityWoodenIds=new Set(Object.keys(houses));
export const cityWoodenOpen=new Set(['403031750']);
export function cityWoodenModel(c,key,ring){
  houses[key](c,ring);
}

// Only replace the surveyed portions of four long polylines. Nearby lots can
// share the original polyline, or a shorter part left by another district.
const fronts=[
  [1407.625,1672.771,1411.5,1670.2], [1411.5,1670.2,1428.54,1661.789],
  [1185.75,886.727,1187.181,872.497],
  [2652.381,1183.606,2668.655,1188.165],
  [2279.034,1076.155,2301.148,1082.499]
];
function trimFront(record){
  const [kind,h,tint,line]=record;
  const kept=[];
  let points=line.slice(0,2);
  function emit(){
    if(points.length>=4)kept.push([kind,h,tint,points]);
  }
  for(let i=2;i<line.length;i+=2){
    const x=line[i-2],z=line[i-1],a=line[i],b=line[i+1],dx=a-x,dz=b-z;
    const len=Math.hypot(dx,dz);
    let cut=false;
    if(len>.01)for(const [p,q,r,s] of fronts){
      if(Math.abs((p-x)*dz-(q-z)*dx)>.009*len || Math.abs((r-x)*dz-(s-z)*dx)>.009*len)continue;
      const t=((p-x)*dx+(q-z)*dz)/(len*len),v=((r-x)*dx+(s-z)*dz)/(len*len);
      const lo=Math.max(0,Math.min(t,v)),hi=Math.min(1,Math.max(t,v));
      if((hi-lo)*len<.009)continue;
      if(lo*len>.009)points.push(x+lo*dx,z+lo*dz);
      emit();
      points=(1-hi)*len>.009?[x+hi*dx,z+hi*dz,a,b]:[a,b];
      cut=true;
      break;
    }
    if(!cut)points.push(a,b);
  }
  if(!kept.length&&line.length===points.length&&points.every((x,i)=>x===line[i]))return [record];
  emit();
  return kept;
}
export function cityWoodenPrepare(data){
  data.fences=data.fences.flatMap(trimFront);
  data.trees.push(
    // Small fruit trees and bushes in the front garden of Kirova 159.
    [3144.41,1389.11,2.6,5,3],[3143.42,1393.07,1.93,6,1],[3145.95,1394.05,1.41,6,2],
    [3148.58,1393.86,1.28,6,3],[3148.79,1395.51,1.13,6,0],[3151.31,1396.26,1.28,6,1],
    [3148.91,1390.36,1.52,6,2],[3139.01,1400.5,3.45,5,1],
    // Tall spruce beside the light garage, and the hedge along the lane.
    [1183.58,885.37,12.8,1,3],[1190.13,872.33,3.91,5,2],[1188.22,876.54,2.2,6,4],
    [1188.29,872.86,2.21,6,1],[1189.11,877.55,1.93,6,1],[1187.21,879.65,1.75,6,3],
    [2670.86,1181.77,2.5,6,0],[2671.93,1174.59,4.8,5,2],[2670.99,1185.75,1.8,6,2],
    [2657.46,1185.5,.91,6,0],
    [2283.49,1073.75,1.24,6,1],[2282.73,1069.93,1.76,6,3],[2295.08,1076.47,.95,6,0],
    [2299.51,1079.29,1.71,6,3],[2281.93,1076.95,.92,6,0],[2301.21,1066.5,3.7,5,2],
    [2714.4,1383.07,2.31,6,1],[2713.97,1387.93,1.7,6,3]
  );
}
export function cityWoodenKeepTree(x,z){
  return !(x===1190.2&&z===881.5 || x===2283.4&&z===1078.8 || x===2726.2&&z===1390.3);
}
