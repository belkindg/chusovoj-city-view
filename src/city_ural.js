import {wallFrame} from './architecture.js';
import {clamp} from './newtown_forms.js';
import {domennaya,gertsenOne,laneHouse} from './city_ural_hill.js';
import {greyShell,pinkHouse} from './city_ural_kosma.js';
import {gertsenSlope,metalSquare,pobeda,uralskayaRemains} from './city_ural_slope.js';

const models={
  '1458056650':laneHouse,
  '422903150':domennaya,
  '421625559':gertsenOne,
  '422966469':pobeda,
  '422951512':gertsenSlope,
  '422960731':uralskayaRemains,
  '425800677':metalSquare,
  '421641195':pinkHouse,
  '421641196':greyShell,
};
export const cityUralIds=new Set(Object.keys(models));
export const cityUralOpen=new Set(['422960731']);
export function cityUralModel(c,key,ring){
  models[key](c,ring);
}

// The light dirt road links the two mapped dead ends on the east slope.
// The shorter spur ends at a gravel pull-off, not on the parked vehicles.
const lane=[[2105.5,1821.4],[2112.7,1816.1],[2119.9,1814.2],[2127.1,1814.8],
  [2138,1818.4],[2145,1821.9],[2157,1833.7],[2166,1840.2],[2174.7,1849],
  [2183,1863.3],[2192.4,1886.8],[2198.9,1899.2],[2209.2,1910.6],[2223.8,1925.8],
  [2234.8,1936],[2238.8,1941.8],[2242,1955.8],[2243.1,1958.2],[2246.3,1965],[2251.3,1981.1]];
const spur=[[2243.1,1958.2],[2236.9,1949.9],[2230,1941.4],[2229.4,1941.11]];

// Remove only the frontages replaced by detailed walls, railings or open gates.
// The same fence sometimes continues around several neighbouring plots.
const frontages=[
  [[1617.4,1810.7],[1597.4,1777.8]],[[1597.4,1777.8],[1575.9,1788.6]],
  [[1275.5,1907.9],[1297.1,1892.2]],
  [[1181.43,1746.05],[1193.5,1734.7]],
  [[1202.51,2017.65],[1185.6,2021]],[[1185.6,2021],[1177.79,1989.77]],
];
function replaceFrontages([style,height,tone,line]){
  let chain=line.slice(0,2);
  const result=[];
  const close=()=>{if(chain.length>=4)result.push([style,height,tone,chain]);};
  for(let i=2;i<line.length;i+=2){
    const x=line[i-2],z=line[i-1],dx=line[i]-x,dz=line[i+1]-z,L=Math.hypot(dx,dz);
    if(L<.001)continue;
    const side=([a,b])=>((a-x)*dz-(b-z)*dx)/L;
    const along=([a,b])=>((a-x)*dx+(b-z)*dz)/L;
    for(const [a,b]of frontages){
      if(Math.abs(side(a))>.045||Math.abs(side(b))>.045)continue;
      const l=clamp(Math.min(along(a),along(b)),0,L),r=clamp(Math.max(along(a),along(b)),0,L);
      if(r-l<.045)continue;
      if(l>.045)chain.push(x+dx*l/L,z+dz*l/L);
      close();
      chain=L-r>.045?[x+dx*r/L,z+dz*r/L]:[];
      break;
    }
    chain.push(line[i],line[i+1]);
  }
  close();
  return result;
}
export function cityUralPrepare(data){
  for(const [line,width]of [[lane,3.46],[spur,2.945]])
    data.roads.push(['path',width,'',false,false,line.flat(),true]);
  data.fences=data.fences.flatMap(f=>{
    const p=f[3];
    for(let i=0;i<p.length;i+=2)if(p[i]>=1160&&p[i]<=1620&&p[i+1]>=1729&&p[i+1]<=2022)
      return replaceFrontages(f);
    return [f];
  });
}

export function cityUralKeepTree(x,z){
  if(x>2101&&x<2256&&z>1810&&z<1985){
    if(x>2192&&x<2202&&z>1936&&z<1947||x>2214&&x<2232&&z>1929&&z<1944)return false;
    for(const line of [lane,spur])for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],u=line[i][0]-a,v=line[i][1]-b;
      const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);
      if((x-a-u*t)**2+(z-b-v*t)**2<6.76)return false;
    }
  }
  // Detached garages, the projecting gallery, the approach to the number 1
  // gate and the short green fence on Pobedy.
  if(x>1753.2&&x<1763.8&&z>1891.7&&z<1908.2)return false;
  if(x>1272.4&&x<1280.2&&z>1899.2&&z<1905.9)return false;
  if(x>1176.8&&x<1181&&z>1992&&z<2000)return false;
  if(x>1582&&x<1587&&z>1801&&z<1807)return false;
  return true;
}

// Short aprons within the fence lines. Smooth the crossfall at the roller
// shutter, and retain the raised garden behind the concrete wall on Gertsena.
function terrace(bounds,a,b,grade){
  const f=wallFrame(a,b,0);
  return {bounds,spacing:1.35,gradeGround(x,z,y){
    const u=-(x-a[0])*f.nz+(z-a[1])*f.nx,d=(x-a[0])*f.nx+(z-a[1])*f.nz;
    const result=grade(u,d,y);
    if(!result)return;
    const [target,w]=result,weight=clamp(w,0,1);
    return {distance:0,weight,y:y+(target-y)*weight};
  }};
}
export const cityUralGrade=[
  terrace([1754,1895,1769,1910],[1771.9,1896.3],[1765.2,1900.3],(u,d)=>{
    if(u<8.35||u>15.7||d< -4.15||d>5.214)return;
    return [90.767+(u-11.73)*.041+d*.021,Math.min((u-8.35)/1.55,(15.7-u)/1.971,(d+4.15)/2.4,(5.214-d)/2.979)];
  }),
  terrace([1577,1776,1610,1805],[1595.6,1788.2],[1601,1796.7],(u,d,y)=>{
    const side=u+7.884+d*.088,front=6.84-.019*u-d;
    if(side<0||front<0||u>13.82||d< -14.121)return;
    return [Math.max(y,91.125),Math.min(side/2.763,front/2.573,(13.82-u)/3.588,(d+14.121)/3.937)];
  }),
];
