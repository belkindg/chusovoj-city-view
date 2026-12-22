import { yellowBay, twinGables } from './city_oaks_brick.js';
import { logGallery, oldVeranda } from './city_oaks_lyamino.js';
import { carvedHouse, archPorch } from './city_oaks_timber.js';
import { shakhtyGrade, hillside } from './city_oaks_hill.js';

const models={
  '401709773':yellowBay, '232948680':twinGables,
  '427347114':logGallery, '427347117':oldVeranda,
  '401319277':archPorch, '318318026':hillside, '401510196':carvedHouse
};
export const cityOaksIds=new Set(Object.keys(models));
// A recessed porch and two outlines that also include the paved front yards.
export const cityOaksOpen=new Set(['232948680','427347114','427347117']);
export const cityOaksGrade=[shakhtyGrade];
export function cityOaksModel(c,key,ring){
  models[key](c,ring);
}

// Cut just these stretches of the old runs. Sections can already have been
// shortened when several neighbouring lots are included in the same bake.
const clips=[
  [-1845.4,918.3,-1836.7589,924.3783],
  [-2721.4,2774.3,-2747.8277,2764.6313],
  [-4221.3,2065.4,-4209.5,2042],
  [-1026.0137,1694.6497,-1008.4191,1678.2066],
  [-4203.2204,2285.7777,-4197.2667,2268.8226],
  [-2098.0978,1093.1494,-2096,1090.2],
  [743.8,1311.8,743.7,1314.1],[743.7,1314.1,756.7454,1314.4248]
];
function trim(line){
  const [style,h,tint,pts]=line,out=[];
  let start=0,begin=null;
  for(let i=2;i<pts.length;i+=2){
    const x=pts[i-2],z=pts[i-1],u=pts[i]-x,v=pts[i+1]-z,s=u*u+v*v;
    if(s<.0001)continue;
    for(const [a,b,p,q] of clips){
      if(((a-x)*v-(b-z)*u)**2>.0001*s || ((p-x)*v-(q-z)*u)**2>.0001*s)continue;
      const t=((a-x)*u+(b-z)*v)/s,r=((p-x)*u+(q-z)*v)/s;
      const left=Math.max(0,Math.min(t,r)),right=Math.min(1,Math.max(t,r));
      if(right<=left||(right-left)**2*s<.0001)continue;
      const keep=(begin||[]).concat(pts.slice(start,i));
      if(left*left*s>.0001)keep.push(x+u*left,z+v*left);
      if(keep.length>=4)out.push([style,h,tint,keep]);
      start=i;
      begin=(1-right)**2*s>.0001?[x+u*right,z+v*right]:null;
      break;
    }
  }
  if(!start)return [line];
  const rest=(begin||[]).concat(pts.slice(start));
  if(rest.length>=4)out.push([style,h,tint,rest]);
  return out;
}
export function cityOaksPrepare(data){
  data.fences=data.fences.flatMap(trim);
  data.trees.push(
    [-1837.22,922.59,1.3,6,3],[-1839.71,906.98,1.08,6,1],
    [-2745.1,2763.82,1.34,6,3],[-2743.62,2756.98,3.41,5,2],
    [-4214.17,2040.78,5.54,2,2],[-4221.29,2042.71,.93,6,0],[-4215.55,2046.5,1.09,6,2],
    [-4221.57,2048.99,1.31,6,4],[-4200.58,2286.73,2.49,6,0],[-4199.37,2279.46,1.36,6,4],
    [-2094.95,1084.09,9.71,2,3],[-2092.1,1081.18,1.82,6,2],[-2092.11,1080.42,2.58,5,3],[-2091.25,1098.52,1.34,6,4],
    [-2088.68,1100.27,1.54,6,4],[-2093.11,1097.19,1.18,6,2],
    [751.69,1318.21,7.65,2,1],[750.14,1319.94,6.29,2,4],[749.09,1317.56,2.87,6,3],[747.64,1299.41,3.07,5,2],[749.48,1299.62,1.67,6,0],
    [745.38,1299.58,3.82,5,3],[750.49,1299.01,1.96,6,1],[753.39,1299.44,1.87,6,0],
    [-1000.54,1689.36,1.62,6,2],[-1005.95,1681.7,3.32,5,3],[-1009,1683.22,1.62,6,1],[-1005.38,1686.72,.74,6,5],
    [-1003.65,1687.8,1.49,6,4],[-1005.52,1685.44,1.28,6,5],[-1000.68,1691.05,3.24,5,2],
    [-1006.92,1681.71,2.25,6,2],[-1014.51,1694.9,.83,6,3]
  );
}
export function cityOaksKeepTree(x,z){
  // A generated 19 m crown stood directly in front of the windows on Bolotnaya.
  return !(x===-1009.5&&z===1690.7);
}
