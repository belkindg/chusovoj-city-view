// Дома, у которых состояние изменилось после старых уличных панорам.
// Центр и размер основной части, азимут к улице, верх и отметка грунта.
// Координаты привязаны к осям проездов и соседним участкам. Скаты на
// ортофото местами накрывают часть дороги из-за параллакса.
import { bend, kalinina, kirova46, kirova175, sadovaya, kirova111, metrostroy } from './city_renew_houses.js';

const homes=[
  ['232950791',-2069.75,466.35,10.8,6.55,225,5.25,.47,bend],
  ['421615619',1429.35,1632.25,16.2,12.4,152.2,9.52,75.93,kalinina],
  ['427241801',-3972.75,2919.25,10.3,7.65,349,5.92,44.43,kirova46],
  ['402787240',3315.65,1483.5,7.35,12.25,22.6,6.62,7.46,kirova175],
  ['427382673',-4162.05,1599.55,14.6,10.55,108.7,6.93,4.23,sadovaya],
  ['414759957',2622.35,1196.35,12.65,9.4,16.8,7.18,6.8,kirova111],
  ['414759959',2621.14,1279.85,6.57,10.1,198.4,5.14,7.09,metrostroy],
].map(([id,x,z,w,d,az,h,y,shape])=>{
  const a=az*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
  // u растёт влево от зрителя, v от передней стены в глубину двора.
  const p=(u,v)=>[x+cs*(u-w/2)-sn*(v-d/2),z+sn*(u-w/2)+cs*(v-d/2)];
  p.rect=(a,b,l,r)=>[p(a,b),p(l,b),p(l,r),p(a,r)];
  const ring=p.rect(0,0,w,d);
  // На миникарте и для столкновений нужен общий контур с пристроенной
  // частью. Отдельные надворные постройки добавляются в своей модели.
  const rear=(a,b,len)=>[...ring.slice(0,3),p(b,d),p(b,d+len),p(a,d+len),p(a,d),ring[3]];
  let plan=ring;
  if(shape===kalinina)plan=[ring[0],p(.46,0),p(.46,-.94),p(9.22,-.94),p(9.22,0),...ring.slice(1)];
  if(shape===kirova46)plan=rear(.37,9.22,3.45);
  if(shape===sadovaya)plan=rear(11.13,16.44,3.8);
  if(shape===kirova111)plan=rear(3.36,10.1,12.8);
  if(shape===metrostroy)plan=[ring[0],ring[1],p(w,4.29),p(12.15,4.29),p(12.15,d),
    p(10.32,d),p(10.32,d+4.22),p(3.8,d+4.22),p(3.8,d),ring[3]];
  return {id,x,z,w,d,h,y,shape,p,cs,sn,ring,plan};
});
const byId=new Map(homes.map(l=>[l.id,l]));
export const cityRenewIds=new Set(byId.keys());

// Проходы в оградах на Садовой, Кирова и Метростроевской. Длинные
// общие цепочки разделяем на месте, сохраняя все соседние участки.
const fronts=[
  [-4143.8,1596.8,-4150.2,1616.3],
  [2616.5,1188.8,2648.6,1198.5],
  [2608.8,1287.8,2625.8,1293.37],
  [3310.82,1473.36,3327.81,1481.18],
  [-2067.7,473.8,-2070.7,473.6],
  [-2070.7,473.6,-2072.1,474.7],
];
function gateCuts(f){
  const [type,h,col,line]=f;
  let r=line;
  // Только участок № 175. У общего пролёта 86 м нет узлов по границам двора.
  // У № 110 оставляем стык с соседним пролётом за границей новой сетки.
  if(type===0||type===1)for(let i=0;i+3<line.length;i+=2){
    if(line[i]!==3289&&line[i]!==2626.2)continue;
    const [x,z,a,b]=line.slice(i,i+4);
    if(x===3289&&z===1463.3&&a===3366.9&&b===1499.2){
      r=[...line.slice(0,i+2),3310.82,1473.36,3327.81,1481.18,...line.slice(i+2)];break;
    }
    if(x===2626.2&&z===1293.5&&a===2608.8&&b===1287.8){
      r=[...line.slice(0,i+2),2625.8,1293.37,...line.slice(i+2)];break;
    }
  }
  const parts=[];
  let start=0;
  for(let i=0;i+3<r.length;i+=2){
    if(!fronts.some(([x,z,a,b])=>x===r[i]&&z===r[i+1]&&a===r[i+2]&&b===r[i+3]||
                                  a===r[i]&&b===r[i+1]&&x===r[i+2]&&z===r[i+3]))continue;
    if(i>start)parts.push([type,h,col,r.slice(start,i+2)]);
    start=i+2;
  }
  if(!start)return [f];
  if(start+2<r.length)parts.push([type,h,col,r.slice(start)]);
  return parts;
}
export function cityRenewPrepare(data){
  for(const b of data.buildings){
    const l=byId.get(String(b[3]));
    if(!l)continue;
    b[1]=l.h;
    b[2]=[l.plan.flat().map(v=>Math.round(v*100)/100)];
  }
  data.fences=data.fences.flatMap(gateCuts);
  data.trees=data.trees.filter(([x,z])=>!homes.some(l=>{
    if(Math.abs(x-l.x)>22||Math.abs(z-l.z)>23)return false;
    const u=(x-l.x)*l.cs+(z-l.z)*l.sn+l.w/2,v=(z-l.z)*l.cs-(x-l.x)*l.sn+l.d/2;
    if(u>-1.4&&u<l.w+1.4&&v>-2&&v<l.d+1.25)return true;
    if(l.shape===bend)return x>=-2073&&x< -2063&&z>454&&z<461;
    if(l.shape===kirova175)return Math.hypot(x-3317.7,z-1495.3)<4.93;
    if(l.shape===kirova111)return u>2&&u<11&&v>9&&v<23;
    if(l.shape===sadovaya)return u>8&&u<15&&v>-13&&v<0;
    return false;
  }));
  data.trees.push(
    [-2075.1,473.9,1.46,6,2],[-2055.7,469.4,3.9,5,4],
    [1439.9,1635.4,1.45,6,4],[1421.7,1639.5,1.2,6,1],
    [-3963.9,2927.8,4.7,5,2],
    [3307.8,1477.4,5.25,5,3],[3325.44,1483.1,2,6,0],
    [-4151.8,1596.6,1.47,6,1],[-4154.5,1611.2,4.44,5,3],
    [2616.26,1187.19,5.5,2,1],[2615.2,1194.1,2.1,6,2],[2632.7,1196.6,4.55,5,2],
    [2614.38,1190.1,6.55,2,3],[2633.32,1191.6,5.45,2,1],[2636.08,1195.92,3.47,5,4],
    [2636.4,1192.76,4.95,2,2],[2639.92,1194.49,6.3,2,4],[2618.59,1188.24,1.76,6,3],
    [2617.85,1288.6,3.67,5,1],[2622.5,1290.05,3.1,5,0],[2624.5,1288.1,4.45,5,4],
    [2620.35,1289.8,1.5,6,0],[2616.05,1288.8,1.7,6,2],[2619.1,1289.8,1.3,6,0],[2622.8,1288.4,1.57,6,4]);
}

// Две площадки на выраженном склоне и две рядом с узкими улицами.
// На Кирова, 46 сохраняется уклон перед самым краем проезжей части.
export const cityRenewGrade=homes.slice(0,4).map(l=>{
  const {x,z,y,w,d,cs,sn,shape}=l;
  const lead=shape===kalinina?3.9:0;
  const margin=shape===kalinina?1.72:shape===kirova175?1.45:.66;
  const fade=shape===kalinina?4.15:shape===kirova175?2.77:1.5;
  return {bounds:[x-20,z-20,x+20,z+20],spacing:1.28,
    gradeGround(px,pz,old){
      const a=(px-x)*cs+(pz-z)*sn,b=(pz-z)*cs-(px-x)*sn;
      const gap=Math.hypot(Math.max(0,Math.abs(a)-w/2),Math.max(0,b-d/2,-b-d/2-lead));
      if(gap>=margin+fade)return;
      const t=Math.max(0,(gap-margin)/fade),weight=1-t*t*(3-2*t);
      return {distance:gap,weight,y:old+(y-old)*weight};
    }};
});

export function cityRenewModel(c,key,ring){
  const l=byId.get(key);
  l.shape(c,l);
}
