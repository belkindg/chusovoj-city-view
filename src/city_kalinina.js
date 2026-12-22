// Лямино, август 2025 года. Номера и форма раннего контура остаются
// в адресной книге. Проходы и препятствия привязаны к видимым постройкам.
import {wallFrame} from './architecture.js';
import {point} from './fox_base_forms.js';
import {garden, embankment} from './city_kalinina_garden.js';
import {pushkin} from './city_kalinina_pushkin.js';
import {planks} from './city_kalinina_timber.js';
import {brickStreet} from './city_kalinina_brick.js';

const sites={
 '428461411':[1,garden],
 '429765563':[0,pushkin],
 '429881529':[4,embankment],
 '428760710':[0,planks],
 '428482273':[6,brickStreet]
};
export const cityKalininaIds=new Set(Object.keys(sites));
export const cityKalininaOpen=new Set(cityKalininaIds);

export function cityKalininaModel(c,key,ring){
  const [i,draw]=sites[key],a=ring[i],b=ring[(i+1)%ring.length];
  draw(c,wallFrame(a,b,c.at((a[0]+b[0])*.5,(a[1]+b[1])*.5)));
}

// Убираем только попавшую в границы участка часть прежнего фасадного
// забора. Пролёты уже могут быть подрезаны в местах соседних калиток.
const parcels=[
 [[-4066.8,1677.8],[-4069.9,1685.6],[-3.08,17.06,3.612,.0655],[-2.44,17.54,-32.6,9.72],
  [[-.88,1.23,2.16,6],[1.87,2.09,1.29,6],[1.59,5.02,1.16,6],[2.46,5.74,1.67,6],
   [2.13,6.59,2.37,6],[3.45,6.98,1.68,6],[-1.05,-3.13,1.01,6],[15.06,-7.04,1.18,6],[13.21,-15.73,1.46,6]]],
 [[-4640.9,1061.9],[-4635.2,1065.9],[-16.16,24.46,.99,.021],[-15.88,23.2,-20.09,7.47],
  [[-1.09,.45,1.29,6],[.91,1.86,1.27,6],[3.28,1.64,1.2,6],[12.77,.47,1.52,6],[13.01,2.16,1.23,6],
   [14.61,.66,2.19,6],[16.97,-1.03,2.25,6],[18.25,-2.31,3.13,4],[19.66,-.47,1.41,6],[20.09,-9.58,6.74,0],
   [.16,-13.44,5.65,0],[13.54,-15.36,2.64,5],[-4.14,-16.73,1.42,6]]],
 [[-4678.9,673.2],[-4676.8,666.9],[-8.1,19.94,2.364,.051],[-5.83,18.45,-22.35,3.49],
  [[11.67,-12.66,7.81,1],[12.95,-10.59,5.24,4],[7.39,-2.53,3.64,4],[8.82,-2.18,2.95,6],
   [9.88,1.33,3.41,4],[13.46,-.69,7.09,1],[14.81,-.54,4.27,4],[15.49,-1.91,1.61,6],
   [9.44,-5.44,1.71,6],[7.71,-8.91,1.12,6],[-1.37,-8.87,.93,6],[-2.41,-7.79,1.13,6]]],
 [[-3945.2,1493.3],[-3955,1507.3],[-2.66,20.37,3.47,-.0582],[-3.21,20.44,-10.06,15.57],
  [[-2.39,3.57,2.85,6],[-2.58,4.78,2.75,6],[-1.39,5.42,1.77,6],[5.93,1.45,1.08,6],
   [18.96,-2.47,1.36,6],[19.53,-3.77,1.5,6],[2.56,-9.89,1.12,6]]],
 [[-4205.2,1408.6],[-4214.4,1402.3],[-8.1,12.84,4.627,-.015],[-7.97,12.69,-17.12,12.4],
  [[-6.69,-2.81,2.54,4],[-6.66,3.64,1.33,6],[-4.92,3.57,1.22,6],[11.87,.31,1.17,6],[11.75,2.11,1.65,6],
   [8.77,2.54,.92,6],[11.85,-11.89,5.92,0],[8.52,-13.45,1.59,6],[2.13,-12.36,1.92,6]]]
];
function clipped(line,plans){
  const [kind,h,color,p]=line;
  if(!p.some((x,i)=>i%2===0&&x< -3890&&x> -4740&&p[i+1]>595&&p[i+1]<1760))return [line];
  const out=[];
  let part=p.slice(0,2);
  const flush=()=>{if(part.length>2)out.push([kind,h,color,part]);};
  let edited=false;
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z;
    let cut=false;
    for(const {a,f,gate:[l,r,y,s]}of plans){
      if(Math.abs(x-a[0])>140||Math.abs(z-a[1])>140)continue;
      const u=(z-a[1])*f.nx-(x-a[0])*f.nz,v=u+dz*f.nx-dx*f.nz;
      const d=(x-a[0])*f.nx+(z-a[1])*f.nz;
      if(Math.abs(d-y-u*s)>.14||Math.abs(d+dx*f.nx+dz*f.nz-y-v*s)>.14||Math.abs(v-u)<.03)continue;
      const start=Math.max(0,((v>u?l:r)-u)/(v-u)),end=Math.min(1,((v>u?r:l)-u)/(v-u));
      if(end<=start)continue;
      const len=Math.hypot(dx,dz);
      if(start*len>.08)part.push(x+dx*start,z+dz*start);
      flush();
      part=(1-end)*len>.08?[x+dx*end,z+dz*end,x+dx,z+dz]:[x+dx,z+dz];
      cut=true;edited=true;break;
    }
    if(!cut)part.push(p[i],p[i+1]);
  }
  if(!edited)return [line];
  flush();return out;
}

export function cityKalininaPrepare(data){
  const plans=parcels.map(([a,b,gate,area,plants])=>({a,f:wallFrame(a,b,0),gate,area,plants}));
  data.fences=data.fences.flatMap(row=>clipped(row,plans));
  data.trees=data.trees.filter(([x,z])=>{
    if(x> -3890||x< -4740||z<595||z>1760)return true;
    return !plans.some(({a,f,area:[l,r,t,b]})=>{
      const dx=x-a[0],dz=z-a[1];
      const u=dz*f.nx-dx*f.nz,v=dx*f.nx+dz*f.nz;
      return u>=l&&u<=r&&v>=t&&v<=b;
    });
  });
  for(const {f,plants} of plans)for(const [i,[u,v,h,kind]]of plants.entries()){
    const [x,z]=point(f,u,v);
    data.trees.push([Math.round(x*100)/100,Math.round(z*100)/100,h,kind,i%6]);
  }
}
