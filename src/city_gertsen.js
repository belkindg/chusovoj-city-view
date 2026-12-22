import { numberThree, numberSeven, numberThirteen, newCottage, greenRoof, formerHouse } from './city_gertsen_houses.js';

const models={
  '421625566':numberThree, '421625614':numberSeven, '421625563':numberThirteen,
  '422951518':newCottage, '422951516':greenRoof, '422951538':formerHouse
};
export const cityGertsenIds=new Set(Object.keys(models));
// Follow the 2025 walls and entrances. On Lunacharskogo 30 the former
// house outline is open ground between the new fence and the outbuildings.
export const cityGertsenOpen=new Set(cityGertsenIds);
export function cityGertsenModel(c,key,ring){models[key](c,ring);}

const clips=[
  [1475.4,1855.1,1459.1739,1869.0937],
  [1575.9,1788.6,1562.6,1795.2],
  [1531.1166,1812.6325,1519.4,1819.3],[1519.4,1819.3,1513.9,1823.5],
  [1384.3,1939.5,1412.6,1912.9],[1412.6,1912.9,1424.4,1925.4],
  [1424.4,1925.4,1422.1,1928.2],[1422.1,1928.2,1461.4,1968.7],
  [1461.4,1968.7,1465.3,1977.1],[1465.3,1977.1,1462.4,1982.8]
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
export function cityGertsenPrepare(data){
  data.fences=data.fences.flatMap(trim);
  data.trees.push(
    [1459.76,1974.57,7.69,1,2],
    [1462.48,1975.17,2.2,6,3],
    [1460.75,1969.2,0.94,6,2],
    [1447.25,1958.43,1.47,6,3],
    [1437.26,1945.64,3.98,5,1],
    [1434.13,1943.31,3.54,6,3],
    [1431.84,1940.72,2.81,5,1],
    [1412.83,1916.58,4.56,5,3],
    [1413.01,1919.82,2.83,6,0],
    [1414.66,1923.84,3.1,5,2],
    [1412.99,1928.54,1.98,6,3],
    [1407.15,1930.1,2.84,5,3],
    [1409.87,1934.65,1.88,6,2],
    [1407.11,1941.08,4.69,5,0],
    [1405.7,1944.78,5.33,2,2],
    [1409.48,1944.22,1.89,6,0],
    [1414.71,1934.35,1.8,5,2],
    [1423.7,1939.51,1.74,6,4],
    [1400.55,1928.72,4.24,5,3],
    [1397.18,1930.84,4.52,5,1],
    [1569.74,1794.66,2.38,5,0],
    [1570.36,1793.24,1.36,6,1],
    [1571.26,1792.54,1.68,6,3],
    [1555.36,1803.06,7.06,2,0],
    [1554.02,1803.47,6.12,5,1],
    [1561.93,1796.57,1.03,6,2],
    [1527.5,1816.24,2.863,5,3],
    [1528.02,1815.95,1.78,6,1],
    [1530.35,1814.77,5.69,5,4],
    [1532.38,1815.94,7.26,2,0],
    [1525.81,1818.29,2.43,5,2],
    [1516.87,1825.53,2.28,6,3],
    [1517.41,1827.88,1.69,6,1],
    [1463.65,1870.71,5.82,5,2],
    [1464.59,1873.2,4.82,5,0],
    [1461.61,1870.0,2.35,6,1],
    [1464.89,1866.2,1.21,6,0],
    [1471.62,1863.6,1.45,6,3],
    [1472.6,1864.03,1.84,5,1],
    [1473.67,1862.68,1.26,6,1],
    [1476.03,1857.18,1.28,6,1]
  );
}
