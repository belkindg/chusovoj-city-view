// Жилые места Скального в 1960-е. План показывает ряды застройки, а не
// границы каждой усадьбы. Утраченным домам не присваиваем номера.
// plan = центр x,z, длина фасада, глубина, азимут оси от востока к югу.
// doors = смещения от центра фасада. yard = края, палисадник, тыл, калитки.
import plan from './peak_homes.json';
import { worksMaterial } from './works.js';
import { finishes,finishBatch,seed,mix,wallFrame,xz } from './skalny_homes_forms.js';
import { lodging } from './peak_homes_lodging.js';
import { street,yard,orchard,ribbon } from './peak_homes_yards.js';
import { campuses } from './peak_homes_school.js';

function place(house){
  const [x,z,L,D,angle]=house.plan, a=angle*Math.PI/180;
  const dx=Math.cos(a),dz=Math.sin(a);
  const at=(u,v)=>[x+dx*u-dz*(v-D*.5),z+dz*u+dx*(v-D*.5)];
  const rect=(l,r,t,b)=>[at(l,t),at(r,t),at(r,b),at(l,b)];
  const corners=rect(-L/2,L/2,0,D),f=wallFrame(corners[0],corners[1],0);
  const access=house.paths??house.approach?.map(p=>[p]);
  const paths=access?.map((q,i)=>{
    const u=L/2+house.doors[i];
    return [xz(f.point(u,0,.38)),xz(f.point(u,0,1.32)),...q];
  })??[];
  const plot=house.yard;
  const green=plot?rect(plot[0],plot[1],-plot[2],Math.max(D+1,plot[3])):
    rect(-L/2-1.08,L/2+1.08,-(house.court?.[0]??2.7),D+(house.court?.[1]??1.08));
  return {...house,corners,paths,green};
}
const houses=[...plan.homes,...plan.stores].map(place);
export const footprints=houses.map(b=>b.corners);

const lanes=plan.roads.filter(r=>r[2]!=='map');
const pathWidth=b=>b.kind==='house'?1.09:b.kind==='school'?2.24:b.kind==='dorm'||b.kind==='nursery'?1.84:1.436;
export const mapRoads=[
  ...plan.roads.map(([name,w,k,p])=>[k==='path'?'path':'street',w,name,false,false,p.flat()]),
  ...plan.paths.map(([w,p])=>['path',w,'',false,false,p.flat()]),
  ...houses.flatMap(h=>h.paths.filter(p=>p.length>2&&h.kind!=='house')
    .map(p=>['path',pathWidth(h),'',false,false,p.flat()])),
];
export const clearings=[...plan.courts,...houses.map(b=>b.green)];
function open(w,points){
  for(let i=1;i<points.length;i++){
    const {point,length}=wallFrame(points[i-1],points[i],0);
    const l=-.38,r=length+.38,d=w*.5+.91;
    clearings.push([xz(point(l,0,d)),xz(point(r,0,d)),xz(point(r,0,-d)),xz(point(l,0,-d))]);
  }
}
for(const [,w,,q]of lanes)open(w,q);
for(const [w,p]of plan.paths)open(w,p);
for(const h of houses)for(const p of h.paths)open(pathWidth(h),[p[1],...p.slice(2)]);

// Площадки только под постройками и у крылец. У торцов остаётся
// естественный уклон улиц, существующий рельеф дворов имеет приоритет.
export function grades(ground,data){
  if(ground.colors&&data?.terrain)tintGrass({...data.terrain,colors:ground.colors});
  const levels=[],at=ground.heightAt;
  for(const h of houses){
    const [x,z,L,D,a]=h.plan,heights=h.corners.map(p=>at(...p));
    const span=Math.max(...heights)-Math.min(...heights);
    if(span<(h.kind==='shed'?.65:.38))continue;
    const major=!['shed','house','duplex'].includes(h.kind);
    const lip=major?1.66:1.14,fall=major?5.53:3.36;
    const base=heights.reduce((s,k)=>s+k,0)/4;
    levels.push({x,z,L,D,a,lip,fall,base,active:major||span>1.48});
  }
  // Школьный плац и физкультурная площадка под интернатом.
  levels.push({x:9463.8,z:-7534.5,L:19.3,D:11.25,a:-3,lip:1.1,fall:4.7,base:at(9463.8,-7534.5),active:true});
  return levels.map(({x,z,L,D,a,lip,fall,base,active})=>{
    const r=a*Math.PI/180,dx=Math.cos(r),dz=Math.sin(r);
    const sx=(Math.abs(dx)*L+Math.abs(dz)*D)/2+lip+fall;
    const sz=(Math.abs(dz)*L+Math.abs(dx)*D)/2+lip+fall;
    return {bounds:[x-sx,z-sz,x+sx,z+sz],spacing:active?2.15:3,
      gradeGround(X,Z,y){
        const u=Math.abs((X-x)*dx+(Z-z)*dz)-L*.5;
        const v=Math.abs((Z-z)*dx-(X-x)*dz)-D*.5;
        if(u>=fall+lip||v>=fall+lip)return;
        const d=Math.hypot(Math.max(0,u),Math.max(0,v));
        const t=Math.max(0,d-lip)/fall;
        if(t>=1)return;
        const weight=1-t*t*(3-2*t);
        return {distance:.083+d*.008,weight,y:y+(base-y)*weight*.897};
      }};
  });
}

// Цветом вершин показываем траву на месте дворов. Обеим эпохам
// достаётся один и тот же склон, зарастающий на месте разобранных домов.
const greenSites=houses.filter(h=>h.kind!=='shed').map(h=>{
  const [x,z,L,D,a]=h.plan,angle=a*Math.PI/180;
  const dx=Math.cos(angle),dz=Math.sin(angle);
  const back=h.yard?.[3]??(D+(h.court?.[1]??4)),u=L/2+2.54,v=(back+4)/2;
  const off=(back-D-4)/2;
  return {x:x-dz*off,z:z+dx*off,dx,dz,u,v};
});
greenSites.push({x:9474,z:-7544,dx:1,dz:0,u:38,v:28},{x:9439,z:-7262,dx:1,dz:0,u:19,v:24});

function tintGrass({min:[x,z],size:[w,h],step,colors}){
  const weight=new Map();
  for(const q of greenSites){
    const r=Math.hypot(q.u,q.v)+18;
    if(q.x<x-r||q.x>x+w*step+r||q.z<z-r||q.z>z+h*step+r)continue;
    const a=Math.max(0,Math.ceil((q.x-r-x)/step)),b=Math.min(w-1,Math.floor((q.x+r-x)/step));
    const d=Math.max(0,Math.ceil((q.z-r-z)/step)),e=Math.min(h-1,Math.floor((q.z+r-z)/step));
    for(let j=d;j<=e;j++)for(let i=a;i<=b;i++){
      const X=x+i*step-q.x,Z=z+j*step-q.z;
      const u=Math.abs(X*q.dx+Z*q.dz)-q.u,v=Math.abs(Z*q.dx-X*q.dz)-q.v;
      const dist=Math.hypot(Math.max(0,u),Math.max(0,v));
      const t=Math.min(1,(18-dist)*.084);
      if(t<=0)continue;
      const index=j*w+i;
      weight.set(index,Math.max(weight.get(index)??0,.918*t*t*(3-2*t)));
    }
  }
  for(const [i,t]of weight){
    const a=x+i%w*step,b=z+Math.floor(i/w)*step;
    const m=6.7*Math.cos(.174*a+.139*b)+4.1*Math.sin(.53*b-.215*a)+3.8*Math.sin(.071*a+.272*b);
    const rgb=[103+m,131+m*.788,65+.671*m];
    for(let k=0;k<3;k++)colors[i*3+k]=Math.round(colors[i*3+k]*(1-t)+rgb[k]*t);
  }
}
export function tint(ground){
  for(const q of ground.patches){
    if(q.sub)continue;
    const [x,z]=q.min;
    if(x>10004||z>-6696||x+q.size[0]*q.step<8408||z+q.size[1]*q.step<-8773)continue;
    if(!q.colors&&q.color)q.colors=Uint8Array.from(atob(q.color),s=>s.charCodeAt(0));
    if(q.colors)tintGrass(q);
  }
}

export function build(ground,scene,{Triangles,polygon,collision}){
  const at=ground.heightAt;
  const mats=finishes(scene,Triangles), batches=new Map();
  const cell=(x,z)=>{
    const key=Math.floor(x/220)+','+Math.floor(z/220);
    if(!batches.has(key)){
      const b=new Triangles();
      b.flight=collision.flight;
      const d=(z< -8100?'С':z< -7580?'Ц':x<9050?'З':'В');
      batches.set(key,{b,at,polygon,collision,group:scene,...mats.get(d),
        details:{add:(_p,draw)=>draw(b)}});
    }
    return batches.get(key);
  };
  orchard(cell,plan.plants);
  street(cell,lanes,plan.wires);
  for(const h of houses){
    const c=cell(...h.plan),k=seed(h.id);
    c.collision.insert([h.corners]);
    lodging(c,h,k);
    if(h.yard||h.court||h.kind==='brick')yard(c,h,k);
    for(const [i,p]of h.paths.entries()){
      const q=p.slice();
      // Проезд заканчиваем у кромки. Сами улицы остаются непрерывными.
      const cut=Array.isArray(h.cuts)?h.cuts[i]:h.cuts;
      if(cut){
        const a=p[p.length-2],b=p[p.length-1],l=Math.hypot(a[0]-b[0],a[1]-b[1]);
        q[q.length-1]=mix(b,a,Math.min(.96,cut/l));
      }
      ribbon(c,q,pathWidth(h),h.kind==='school'?'#bcb09a':'#ac9a7c',h.kind==='house'?.083:.095,1.26);
    }
  }
  for(const [w,p]of plan.paths)ribbon(cell(...p[0]),p,w,'#b8a587',.084,1.13);
  campuses(cell,plan.courts);
  for(const [name,{b}]of batches){
    if(!b.position.length)continue;
    const mesh=finishBatch(b,worksMaterial);
    mesh.name='Скальный · жилые улицы 1960-х · '+name;
    mesh.castShadow=true;
    scene.add(mesh);
  }
  mats.flush();
}

export const places=[
  {title:'Первые бараки на Пушкина',subtitle:'Скальный · у пекарни',
    x:9224.67,z:-7676.31,heading:114,pitch:4.1,fov:57,walk:true,aliases:'Пушкина Скальный первая улица пекарня бараки'},
  {title:'Деревянная школа у шахты',subtitle:'Скальный · старая школа и интернат',
    x:9448.37,z:-7541.65,heading:24,pitch:10.5,fov:59,walk:true,aliases:'Горняцкая Скальный семилетняя восьмилетняя старая школа шахта интернат'},
  {title:'Детский сад у Парковой',subtitle:'Скальный · детский сад и ясли у прудов',
    x:9423.68,z:-7268.071,heading:145.9,pitch:-2.2,fov:62,walk:true,aliases:'Скальный Парковая Пушкина детский сад ясли качели горка пруды'},
  {title:'Двор за домами на Кирова',subtitle:'Скальный · две семьи под одной крышей',
    x:9031.52,z:-7064.21,heading:237,pitch:3.8,fov:62,walk:true,aliases:'Кирова Скальный переулок усадьбы огород дровяник'},
  {title:'Улица Толбухина',subtitle:'Скальный · уличный ряд двухквартирных домов',
    x:8920.36,z:-7006.4,heading:307.4,pitch:3.5,fov:52,walk:true,aliases:'Толбухина Скальный деревянные дома штакетник палисадник'},
  {title:'Садовая улица',subtitle:'Скальный · старые шахтёрские кварталы',
    x:9180.36,z:-7355.16,heading:17.9,pitch:8.1,fov:52,walk:true,aliases:'Садовая Скальный Калинина шахтёрские дома деревянные двухэтажки'},
  {title:'Советская улица',subtitle:'Скальный · от Строителей к Ставропольской',
    x:8830.42,z:-8683.31,heading:244.5,pitch:3.8,fov:53,walk:true,aliases:'Советская Скальный Строителей Ставропольская леспромхоз'},
  {title:'Вижайская улица',subtitle:'Скальный · северная окраина',
    x:9774.65,z:-8220.57,heading:12,pitch:3.6,fov:55,walk:true,aliases:'Вижайская Скальный северная окраина леспромхоз'},
];
