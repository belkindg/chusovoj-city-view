// Земля и дороги Кряжа. Правки проходят в общей сетке, по которой
// рендерятся дома, определяется высота при ходьбе и собирается desktop.
import plan from './west_kryazh_plan.json';

const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;

// Из Кряжа на юг идут грунтовки к платформе и в сад «Лесной».
// Номера соответствуют исходным плитам, разбитым по сетке 216 м.
// У 120 км фрагмент, продолжающийся к востоку, переходит в две колеи.
export function prepare(data){
  const road=data.roads?.[2059]?.[5];
  if(!road||road[0]!==-7618.6||road[1]!==2252.1||road.at(-2)!==-8224.7)return;
  for(const i of [469,496,497,516,517,518,519,543,544,545,569,570,571,592]){
    const tile=data.paving?.[i];
    if(tile?.[0]==='asphalt')tile[0]=i>=571?'tracks':'earth';
  }
  // Колея из-под ЛЭП приходит к 2060. Её продолжение в саду,
  // как и проезды 2062–2063 и 2065–2068 между домиками, грунтовое.
  for(const i of [1085,1098,1099,1100,1120,1121,1122,1123,1124,1143,1144,1145,1146,1171]){
    const tile=data.paving?.[i];
    if(tile?.[0]==='yard')tile[0]='earth';
  }
}

const earth={grass:[112,140,79],fallow:[136,103,78],meadow:[141,154,75],green:[83,120,59],
  crops:[132,112,78],dark:[91,121,58]};
const extent=(p,w=0)=>{
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
  return [Math.min(...xs)-w,Math.min(...zs)-w,Math.max(...xs)+w,Math.max(...zs)+w];
};
const fields=plan.fields.map(([key,p])=>[earth[key],p,extent(p)]);
const inField=(x,z,p)=>{
  let yes=false;
  for(let a=p.length-1,b=0;b<p.length;a=b++){
    const [u,v]=p[a],[h,k]=p[b];
    if((v>z)!==(k>z)&&x<u+(z-v)*(h-u)/(k-v))yes=!yes;
  }
  return yes;
};
function soil(tile){
  const {min:[x0,z0],size:[w,h],step,colors}=tile;
  for(const [rgb,p,[left,top,right,bottom]]of fields){
    const a=Math.max(0,Math.ceil((left-x0)/step)),b=Math.min(w-1,Math.floor((right-x0)/step));
    const c=Math.max(0,Math.ceil((top-z0)/step)),d=Math.min(h-1,Math.floor((bottom-z0)/step));
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){
      const x=x0+step*i,z=z0+step*j,k=3*(i+w*j);
      if(!inField(x,z,p))continue;
      const plot=rgb===earth.crops||rgb===earth.fallow;
      const v=Math.sin(.096*x-.06*z)*3.9+Math.cos(.039*x+.019*z)*4.3+
        (plot?Math.sin(.327*x-.055*z)*5:Math.sin(.46*x+.173*z)*2.3);
      for(let r=0;r<3;r++)colors[k+r]=Math.round(mix(colors[k+r],rgb[r]+v,plot?.85:.69));
    }
  }
}
export function tint(ground){
  // Apply only to the surveyed field insets. A generated patch already
  // interpolates the colours from the base grid.
  for(const p of ground.patches){
    if(p.min[0]>-7670||p.min[1]>2271||p.min[0]+p.size[0]*p.step< -9415||
       p.min[1]+p.size[1]*p.step<744||!p.color)continue;
    if(!p.colors)p.colors=Uint8Array.from(atob(p.color),s=>s.charCodeAt(0));
    soil(p);
  }
}

function level(p,at,apr,fade,height){
  const [[x,z],[x1,z1],,[x3,z3]]=p;
  const length=Math.hypot(x1-x,z1-z),depth=Math.hypot(x3-x,z3-z);
  const u=(x1-x)/length,v=(z1-z)/length;
  const y=height??at((x+p[2][0])*.5,(z+p[2][1])*.5);
  return {bounds:extent(p,apr+fade),sample(X,Z){
    const a=(X-x)*u+(Z-z)*v,b=(Z-z)*u-(X-x)*v;
    const d=Math.hypot(Math.max(-a,a-length,0),Math.max(-b,b-depth,0));
    if(d>=apr+fade)return;
    return [y,1-smooth(clamp((d-apr)/fade)),d];
  }};
}

// At each junction combine the two profiles. A porch side cut and a road
// shoulder may overlap, so use a continuous transition between the two.
function section(items,spacing){
  const cells=new Map(),bin=x=>Math.floor(x/24),key=(u,v)=>u*10000+v;
  const bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const item of items){
    const [a,b,c,d]=item.bounds;
    bounds[0]=Math.min(bounds[0],a);bounds[1]=Math.min(bounds[1],b);
    bounds[2]=Math.max(bounds[2],c);bounds[3]=Math.max(bounds[3],d);
    for(let i=bin(a);i<=bin(c);i++)for(let j=bin(b);j<=bin(d);j++){
      const k=key(i,j);
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(item);
    }
  }
  return {bounds,spacing,gradeGround(x,z,y){
    const parts=cells.get(key(bin(x),bin(z)));
    if(!parts)return;
    let weight=0,sum=0,total=0,distance=Infinity;
    for(const part of parts){
      const s=part.sample(x,z);
      if(!s)continue;
      const [h,w,d]=s,t=w/(1.02-w);
      weight=Math.max(weight,w);sum+=h*t;total+=t;distance=Math.min(distance,d);
    }
    if(!weight)return;
    return {weight,distance,y:mix(y,sum/total,weight)};
  }};
}

function pathPieces(points,halfWidth,feather,crown=0){
  const pieces=[];
  const edge=halfWidth+feather;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;
    if(l2<.04)continue;
    const length=Math.sqrt(l2);
    pieces.push({bounds:extent([a,b],edge),sample(x,z){
      const q=((x-a[0])*dx+(z-a[1])*dz)/l2,t=clamp(q);
      const d=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
      if(d>=edge)return;
      // Short overlap at the joint. Do not flatten turns into terraces.
      const along=1-smooth(clamp(Math.abs(q-t)*length/(halfWidth+.95)));
      if(!along)return;
      const w=along*(1-smooth(clamp((d-halfWidth)/feather)));
      return [mix(a[2],b[2],t)+crown*(1-clamp(d/halfWidth)**2),w,d];
    }});
  }
  return pieces;
}
function centreline(line,at){
  const pts=[];
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6));
    for(let j=0;j<n;j++){
      const x=mix(a[0],b[0],j/n),z=mix(a[1],b[1],j/n);
      pts.push([x,z,at(x,z)]);
    }
  }
  pts.push([...line.at(-1),at(...line.at(-1))]);
  return pts.map(([x,z,y],i)=>{
    if(!i||i===pts.length-1)return [x,z,y];
    const a=pts[i-1][2],b=pts[i+1][2];
    const u=pts[Math.max(i-2,0)][2],v=pts[Math.min(pts.length-1,i+2)][2];
    return [x,z,.36*y+.22*(a+b)+.1*(u+v)];
  });
}
export function grades(ground,data){
  if(ground.colors&&data?.terrain)soil({...data.terrain,colors:ground.colors});
  const at=(x,z)=>ground.heightAt(x,z);
  const village=plan.homes.map(row=>level(row[5],at,1.27,3.95));
  // На косогоре над платформой у сараев свой уровень, ниже проходит
  // тропа. Отдельная сетка оставляет нетронутым поле между ней и Кряжем.
  const uphill=[];
  const pads=new Map(plan.links.map(([i,h])=>{
    const p=plan.homes[h][5];
    return [i,at((p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2)];
  }));
  for(const [i,[k,,p]]of plan.other.entries()){
    if(p[0][1]>2000)uphill.push(level(p,at,1.28,4.03));
    else village.push(level(p,at,k==='b'?.98:.66,2.35,pads.get(i)));
  }
  const [,footWidth,,footpath]=plan.roads[20];
  uphill.push(...pathPieces(centreline(footpath,at),footWidth/2+.29,2.77));
  village.push(level(plan.shop,at,2.54,2.66),level(plan.stop,at,1.11,2.16));
  const base=at(-8014,869);
  for(const p of plan.works)village.push(level(p,at,1.71,7.2,base));
  for(let i=0;i<=14;i++){
    const [,width,,line]=plan.roads[i];
    let points=centreline(line,at);
    if(i===10||i===13){
      // The old farm approaches rose sharply where a historic centreline
      // cut into the 6 m terrain. Use the grades of the neighbouring yards.
      const [x,z,y]=points[0],p=points.find(q=>Math.hypot(q[0]-x,q[1]-z)>25);
      if(p)for(const q of points){
        const t=Math.hypot(q[0]-x,q[1]-z)/Math.hypot(p[0]-x,p[1]-z);
        if(t<1)q[2]=mix(y,p[2],t);
      }
    }
    village.push(...pathPieces(points,width/2+.23,2.94,.043));
  }
  const bridge=[[-8723.9,633.9],[-8708.8,642.1],[-8686.5,653.4],[-8663,665.2],[-8642,675.8]];
  const a=at(...bridge[0]),b=at(...bridge.at(-1));
  const approach=bridge.map(([x,z])=>[x,z,mix(a,b,(x+8723.9)/81.9)]);
  const grade=(index,levels,half,shoulder)=>pathPieces(
    plan.roads[index][3].map(([x,z],i)=>[x,z,levels[i]??at(x,z)]),half,shoulder);
  // Preserve the original rail and water levels. Only the descents from
  // the field and the upper bank are adjusted. Heights are model metres.
  return [section(village,2.0),section(uphill,1.5),section(pathPieces(approach,3.95,4.8,.04),2),
    section([...grade(16,[20.81,19.92,19.12,17.96,11.54,10.76,8.71,7.1,7.21],2.13,4.1),
             // Пологий выход к северному краю платформы, у западного торца навеса.
             ...grade(17,[19.12,16.84,14.22,11.41,10.74,10.03,9.88,9.85,9.84],1.64,2.66)],2),
    // Шаг старой сетки на берегу — 6 м. Выборка на обеих сторонах
    // тропы сохраняет плавный уклон до кромки, в том числе между узлами.
    section(grade(18,[13.55,9.41,6.17,4.91,3.95,3.16],3.1,6.75),1.5),
    // На спуске из-за верхних огородов две колеи полого выходят на просеку.
    section(grade(26,[24.95,26.28,26.6,25.17,23.51,21.49],1.49,4.28),2)];
}
