import { streetHomes, mayaBoundary } from './city_westwood_homes.js';
import { kalininaRuin, collapsedWing, crossingThicket } from './city_westwood_timbers.js';
import { sadovaya, kalininaGarden, lomonosovaGarage, lomonosovaClearing, oldPostSite } from './city_westwood_lots.js';

// South Lyamino. The 2013 street views identify the original structures.
// World Imagery (30 July 2023), Google overhead and the Kalinina panoramas
// (15 August 2025) distinguish surviving ends from the now open plots.
const sites={
  '427347043':sadovaya,
  '427347085':kalininaGarden,
  '428461404':kalininaRuin,
  '428461389':collapsedWing,
  '427347055':crossingThicket,
  '427241798':lomonosovaGarage,
  '427241930':lomonosovaClearing,
  '427241920':oldPostSite,
  '232948598':streetHomes,
  '232948556':streetHomes
};
export const cityWestwoodIds=new Set(Object.keys(sites));
// Obsolete shells do not block a walk across the site. Replacement buildings
// and the surviving piece of plank wall get their own collision outlines.
export const cityWestwoodOpen=new Set([
  '427347043','427347085','428461389','427347055','427241798','427241930','427241920'
]);

export function cityWestwoodModel(c,key,ring){
  const draw=sites[key];
  if(draw===streetHomes)streetHomes(c,key,ring);
  else draw(c,ring);
}

// One shared sheet fence spans several addresses. Clip only the three
// street-facing runs of no. 2, including the partial segment along Gorkogo.
function trimStreetSide(row){
  const flat=row[3];
  if(!flat.some((x,j)=>!(j%2)&&x>=-4398.9&&x<=-4363.7&&flat[j+1]>=2794.2&&flat[j+1]<=2839.9))return [row];
  const parts=[];
  const emit=points=>{if(points.length>=4)parts.push([...row.slice(0,3),points,...row.slice(4)]);};
  let part=flat.slice(0,2);
  for(let i=0;i<flat.length-2;i+=2){
    const x=flat[i],z=flat[i+1],dx=flat[i+2]-x,dz=flat[i+3]-z;
    const len=Math.hypot(dx,dz);
    if(len<.001)continue;
    const off=([u,v])=>Math.abs((u-x)*dz-(v-z)*dx)/len;
    const t=([u,v])=>((u-x)*dx+(v-z)*dz)/(len*len);
    for(let j=1;j<mayaBoundary.length;j++){
      const a=mayaBoundary[j-1],b=mayaBoundary[j];
      if(off(a)>.036||off(b)>.036)continue;
      const l=Math.max(0,Math.min(t(a),t(b))),r=Math.min(1,Math.max(t(a),t(b)));
      if((r-l)*len<.015)continue;
      if(l*len>.015)part.push(x+l*dx,z+l*dz);
      emit(part);
      part=(1-r)*len>.015?[x+dx*r,z+dz*r]:[];
      break;
    }
    part.push(flat[i+2],flat[i+3]);
  }
  emit(part);
  return parts;
}

// Replace only the individual generated trees in the cleared yards and
// beside the surviving gable. The woodland beyond these lots is untouched.
const removed=new Set([
  '-4197.4,1844.1','-4174.8,1844.8','-4144,1995.6','-4144.6,1989','-4147.5,1993','-4148.3,1990.6','-4126.2,1994.8',
  '-4126.2,1829.2','-4128.8,1828','-4192.8,2890.3','-4190.5,2889','-4201.1,2879.5','-4201,2893',
  '-4206.1,2903','-4205.3,2904.7','-4208.8,2906.9','-4353.2,2785.6'
]);
const planting=[
  [-4196.92,1838.42,1.52,6,0],[-4183.29,1845.03,3.17,5,3],[-4170.91,1864.54,1.78,6,1],
  [-4125.37,1994.08,8.72,5,2],[-4135.31,1992.64,4.66,5,1],[-4140.67,1991.77,1.74,6,4],
  [-4124.86,1982.37,5.91,5,4],[-4128.53,1981.31,6.29,0,3],[-4121.846,1985.65,2.18,6,1],
  [-4145.12,2006.316,3.71,5,4],[-4148.418,1981.317,5.917,5,2],
  [-4124.85,1835.95,8.91,4,4],[-4120.3,1838.79,4.2,5,5],[-4119.32,1841.16,2.47,6,4],[-4118.13,1843.64,3.122,5,2],[-4116.412,1840.831,2.35,6,2],[-4113.861,1842.41,2.322,6,4],[-4112.372,1840.3,2.403,6,3],[-4114.91,1841.17,2.56,6,0],
  [-4111.037,1838.65,2.965,5,4],[-4110.819,1840.222,1.863,6,3],[-4110.773,1834.37,2.71,6,5],
  [-4109.17,1829.67,8.18,1,0],[-4107.17,1829.63,8.91,1,1],[-4108.682,1835.64,5.96,1,3],
  [-4105.648,1837.184,2.386,6,1],[-4105.793,1832.299,2.518,6,0],[-4105.673,1827.314,1.913,6,5],
  [-4115.95,1845.57,2.012,6,2],[-4125.537,1841.599,3.63,5,4],[-4124.047,1844.102,2.471,6,1],
  [-4127.067,1839.661,2.891,6,2],[-4130.155,1838.125,4.17,5,4],
  [-4197.881,2193.669,7.019,4,1],[-4193.517,2196.611,8.119,0,2],[-4192.247,2200.731,4.827,5,2],
  [-4190.653,2197.672,2.347,6,0],[-4192.17,2192.56,3.07,5,3],[-4196.013,2201.879,6.312,5,3],
  [-4198.714,2196.352,2.894,6,4],[-4199.442,2203.59,4.897,5,5],[-4196.848,2206.372,3.268,5,1],
  [-4198.22,2209.042,1.831,6,3],[-4193.697,2204.108,1.936,6,5],[-4201.16,2198.382,3.613,5,1],
  [-4201.536,2193.614,2.513,6,2],[-4204.65,2193.791,2.215,6,1],[-4193.52,2189.49,2.391,6,4],
  [-4209.97,2907.192,2.512,6,3],[-4180.372,2893.812,3.972,5,4],
  [-4359.617,2791.614,10.391,0,1],[-4358.965,2796.162,6.978,5,4],[-4352.19,2811.36,10.473,2,3],
  [-4407.937,2854.758,2.019,6,0],[-4411.16,2855.648,1.682,6,3],
  [-4389.413,2817.468,3.347,5,4],[-4372.517,2820.718,1.967,6,1]
];
export function cityWestwoodPrepare(data){
  data.fences=data.fences.flatMap(trimStreetSide);
  data.trees=data.trees.filter(([x,z])=>x>=-4101||x<=-4360||z<1826||z>2908||!removed.has(x+','+z));
  data.trees.push(...planting);
}