import { metro130, shiban19, shiban14, kalinin22, metro100, seva11 } from './city_change_houses.js';

// Центры основных крыш, ширина фасада, глубина, направление на улицу,
// верх и отметка площадки. Отдельные постройки стоят на своих отметках.
const plots=[
  ['414753781',2771.45,1324.3,8.34,6.48,201.7,3.71,7.25,metro130],
  ['401515607',-1585.25,1332.8,6.33,8.55,4.2,3.74,4.39,shiban19],
  ['401716800',-1571.65,1291.85,8.35,8.82,186.5,7.08,4.59,shiban14],
  ['427347088',-4103.1,2003.55,12.25,7.54,286,4.79,3.39,kalinin22],
  ['416500658',2558.35,1256.02,7.21,4.9,197.25,4.26,6.94,metro100],
  ['402825812',1554.4,1919.28,10.27,10.24,315.5,6.63,100.01,seva11],
].map(([id,x,z,w,d,az,h,y,draw])=>{
  const a=az*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
  const p=(u,v)=>[x+cs*(u-w/2)-sn*(v-d/2),z+sn*(u-w/2)+cs*(v-d/2)];
  p.rect=(a,b,l,r)=>[p(a,b),p(l,b),p(l,r),p(a,r)];
  const ring=p.rect(0,0,w,d);
  return {id,x,z,w,d,h,y,p,draw,cs,sn,ring};
});
const byId=new Map(plots.map(t=>[t.id,t]));
export const cityChangeIds=new Set(byId.keys());

export function cityChangePrepare(data){
  for(const b of data.buildings){
    const l=byId.get(String(b[3]));
    if(!l)continue;
    b[1]=l.h;
    b[2]=[l.ring.flat().map(v=>Math.round(v*100)/100)];
  }
  yards(data);
}

export function cityChangeModel(c,key,ring){
  const l=byId.get(key);
  l.draw(c,l);
}

// Две отметки на склоне между улицами. К сараю на Солнечной двор плавно поднимается.
export const cityChangeGrade=plots.filter(t=>t.draw===seva11).map(l=>{
  const {x,z,w,d,cs,sn,y}=l;
  return {bounds:[x-15,z-15,x+20,z+20],spacing:1.08,
    gradeGround(px,pz,old){
      const u=(px-x)*cs+(pz-z)*sn,v=(pz-z)*cs-(px-x)*sn;
      const house=Math.hypot(Math.max(0,Math.abs(u)-w/2),Math.max(0,Math.abs(v)-d/2));
      const shed=Math.hypot(Math.max(0,Math.abs(px-1561.53)-5.21),Math.max(0,Math.abs(pz-1929.98)-2.49));
      const gap=Math.min(house,shed);
      if(gap>=4.4)return;
      const t=Math.max(0,(gap-1.45)/2.95),weight=1-t*t*(3-2*t);
      const k=Math.max(0,Math.min(1,(house-shed+1.3)/2.6));
      const level=y+(100.82-y)*k*k*(3-2*k);
      return {distance:gap,weight,y:old+(level-old)*weight};
    }};
});

// На одну линию общей ограды приходится несколько адресов. Точки
// начала и конца замены относятся только к фасадной части нужного двора.
const cuts=[
  [2829.8,1365.2,2759.9,1340,.858,1],
  [-1618.3,1320.2,-1565.3,1323.9,.444,.836],
  [-1564.4,1311.4,-1585,1310.1,0,1],
  null,
  [2585.2,1279.7,2503.2,1253.3,.228,.537],
  [1532.3,1926.3,1572.8,1894.8,.163,.584]
];
for(const [i,a] of cuts.entries())if(a){
  const [x,z,X,Z,m,n]=a;
  plots[i].edge=t=>[x+(X-x)*(m+(n-m)*t),z+(Z-z)*(m+(n-m)*t)];
}
function splitFence(row){
  const r=row[3];
  for(let j=0;j+3<r.length;j+=2){
    const i=cuts.findIndex(a=>a&&a[0]===r[j]&&a[1]===r[j+1]&&a[2]===r[j+2]&&a[3]===r[j+3]);
    if(i<0)continue;
    const a=cuts[i],F=plots[i].edge;
    const p=a[4]?[...r.slice(0,j+2),...F(0)]:r.slice(0,j+2);
    const q=a[5]<1?[...F(1),...r.slice(j+2)]:r.slice(j+2);
    return [p,q].filter(x=>x.length>=4).map(x=>[row[0],row[1],row[2],x]);
  }
  return [row];
}
function yards(data){
  data.fences=data.fences.flatMap(splitFence);
  data.trees=data.trees.filter(([x,z])=>!plots.some(l=>{
    if(Math.abs(x-l.x)>24||Math.abs(z-l.z)>25)return false;
    const u=(x-l.x)*l.cs+(z-l.z)*l.sn+l.w/2,v=(z-l.z)*l.cs-(x-l.x)*l.sn+l.d/2;
    if(u>-.68&&u<l.w+.68&&v>-1.8&&v<l.d+1.31)return true;
    if(l.draw===shiban19)return u>7.94&&u<17&&v>12.77&&v<23.72;
    if(l.draw===kalinin22)return u>1.68&&u<7.35&&v>12.13&&v<22.5;
    if(l.draw===seva11)return x>1552.7&&x<1568.9&&z>1923&&z<1938;
    return false;
  }));
  for(const l of plots){
    const T=(u,v,h,t=5,n=3)=>data.trees.push([...l.p(u,v),h,t,n]);
    if(l.draw===metro130){T(8.41,-5.45,1.4,6);T(-3.85,4.28,3.5);}
    if(l.draw===shiban19){
      T(7.45,-2.19,4.87);T(9.69,-2.52,5.17,2);T(-1.71,-1.72,6.37,2);T(-3.25,1.36,4.65);
      T(13.77,2.44,5.51,5,4);T(10.93,-4.07,1.92,6);T(7.18,7.26,2.52,6);
      T(1.32,-2.3,2.44,5,0);T(3.49,-3.28,1.95,6,2);T(6.43,-3.42,2.66,5,2);
      T(11.42,-.87,4.3,5,1);T(-2.11,8.44,4.54);T(7.14,11.94,4.95,2,1);
    }
    if(l.draw===shiban14){T(12.01,-1.27,1.63,6);T(12.46,11.82,3.52);}
    if(l.draw===kalinin22){T(8.35,-2.21,3.16);T(10.34,-2.76,1.65,6);T(8.01,-3.39,1.93,6,4);T(-2.09,5.83,3.42);}
    if(l.draw===metro100){T(-3.66,-4.6,3.31);T(6.76,10.01,3.89);T(9.11,-6.65,1.72,6);T(-4.73,-8.46,1.87,6,0);T(4.03,10.72,3.91);}
    if(l.draw===seva11){
      T(-1.52,-1.33,5.95,2,1);T(10.91,-1.08,3.19);T(14.6,4.66,4.35);
      data.trees.push([1551.68,1934.09,6.68,2,0],[1554.06,1937.32,2.5,5,3],[1568.91,1932.98,3.61,5,4],[1566.4,1937.6,2.08,6,5]);
    }
  }
}
