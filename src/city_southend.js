// Малоэтажные участки Шибаново и южной окраины. Каждый объект
// получает собственное препятствие по видимым строениям или стенам.
import {wallFrame} from './architecture.js';
import {point} from './fox_base_forms.js';
import {rosa, lane} from './city_southend_lane.js';
import {izhevsk, rowan, sport43, openHouse} from './city_southend_sites.js';

const plots={
  '401120659':[0,rosa],
  '232838137':[2,lane],
  '1030429833':[0,izhevsk],
  '402009635':[1,rowan],
  '402003101':[3,sport43],
  '402003096':[3,openHouse]
};

export const citySouthendIds=new Set(Object.keys(plots));
export const citySouthendOpen=new Set(citySouthendIds);

export function citySouthendModel(c,key,ring){
  const [i,draw]=plots[key],a=ring[i],b=ring[(i+1)%ring.length];
  const y=c.at((a[0]+b[0])*.5,(a[1]+b[1])*.5);
  draw(c,wallFrame(a,b,y));
}

// Разрываем только участок перед подъездом. На Рябиновой линия ограды
// прежде доходила до углов старой постройки, а новая кладка стоит южнее.
function gate(line){
  const [kind,h,tint,p]=line;
  if(p[0]===983.5&&p[1]===4904&&p[2]===990.6&&p[3]===4904.5){
    return [
      [kind,h,tint,[974.8,4903.3,...p.slice(0,4),989.87,4914.22]],
      [kind,h,tint,[989.51,4918.87,...p.slice(4)]]
    ];
  }
  if(p[0]===818.3&&p[1]===4789.5&&p[2]===861.5&&p[3]===4794){
    return [[kind,h,tint,[816.86,4803.37,...p.slice(0,-2),816.39,4807.87]]];
  }
  return [line];
}

const greens=[
  [[-2105.1,1279.6],[-2112.3,1291.5],[-.6,19.82,-17,2.86],
    [[1.14,-1.86,6.78,0],[.36,-.93,1.68,6],[1.68,-.59,1.26,6],[10.64,-1.46,1.4,6],
     [12.43,-2.84,1.93,6],[9.31,-14.98,9.1,1],[12.01,-15.23,7.5,1],[8.83,-12.45,1.64,6]]],
  [[1421,5061.6],[1415.2,5060.1],[-2.46,11,-11.65,5.11],
    [[-1.57,-8.83,2.26,6],[-1.39,-2.81,1.26,6],[8.12,-9.41,3.8,5],[10.28,-.45,1.43,6]]],
  [[286.3,4059.6],[285.9,4068.8],[-4.4,17,-14.01,17.8],
    [[-3.65,-7.34,1.17,6],[9.84,2.21,.94,6],[7.69,-13.28,1.12,6]]],
  [[983.3,4903.9],[982.1,4919.6],[-.84,22.15,-22.62,12.7],
    [[1.91,-12.67,1.49,6],[16.15,-1.37,1.77,6],[20.87,-.19,2.13,5],[7.59,-12.14,.84,6]]],
  [[836.7,4703.1],[837.8,4689.3],[-4.8,20,-14.3,13.9],
    [[15.38,4.27,6.03,2],[11.38,4.94,1.2,6],[15.81,.19,2.11,6],[17.71,-8.77,4.69,2],
     [10.45,-12.79,6.93,0],[3.34,-12.79,4.22,2],[-2.74,-6.37,2.57,5],[-1.09,8.32,1.37,6]]],
  [[824.2,4812.4],[825.2,4799.7],[-5.7,18.35,-30.1,11],
    [[-3.42,-5.08,4.45,0],[-2.23,-11.27,2.13,6],[16.49,-2.41,1.23,6],[14.87,6.82,1.76,6]]]
];

export function citySouthendPrepare(data){
  data.fences=data.fences.flatMap(gate);
  const plan=greens.map(([a,b,bounds,trees])=>({a,f:wallFrame(a,b,0),bounds,trees}));
  data.trees=data.trees.filter(([x,z])=>{
    if(z<1250||x< -2170||x>1470||(z<4020&&x> -2040))return true;
    return !plan.some(({a,f,bounds:[l,r,t,b]})=>{
      const dx=x-a[0],dz=z-a[1];
      if(Math.abs(dx)>40||Math.abs(dz)>40)return false;
      const u=dz*f.nx-dx*f.nz,d=dx*f.nx+dz*f.nz;
      return u>=l&&u<=r&&d>=t&&d<=b;
    });
  });
  for(const {f,trees}of plan)for(const [i,[u,d,h,kind]]of trees.entries()){
    const [x,z]=point(f,u,d);
    data.trees.push([Math.round(x*100)/100,Math.round(z*100)/100,h,kind,i%6]);
  }
}
