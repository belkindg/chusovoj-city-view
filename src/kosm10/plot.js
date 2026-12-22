import place from './place.json';

export const datum=36, floor=.173;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
function smooth(t) { t=clamp(t,0,1);return t*t*(3-2*t); }
export function terrain(x,z) {
  const u=clamp((x-place.base[0])/place.step,0,23.99),v=clamp((z-place.base[1])/place.step,0,23.99);
  const i=u|0,j=v|0,h=place.elev;
  return mix(mix(h[j][i],h[j][i+1],u-i),mix(h[j+1][i],h[j+1][i+1],u-i),v-j)*.1-datum;
}
// Плавные площадки под домами, сохранён уклон к Космонавтов.
export function ground(x,z){
  const raw=terrain(x,z);
  const d=Math.hypot(x+234,z-1540);
  const f=smooth((d-22)/42);
  return mix(.007*(x+234)+.012*(z-1540),raw,f);
}


// Выпуклая граница вдоль двух уличных бордюров и за дворовыми проездами.
// Одно кольцо для выреза старого мощения, травы, машин и нового покрытия.
export const boundary=[[-319,1518.5],[-235,1490.8],[-197.1,1480.2],[-157.1,1623.2],
  [-197,1633],[-304,1620],[-321,1568]];
const edges=boundary.map(([x,z],i)=>{
  const [u,v]=boundary[(i+1)%boundary.length],l=Math.hypot(u-x,v-z);
  return [x,z,(z-v)/l,(u-x)/l];
});
function inset(x,z) {
  let d=Infinity;
  for(const [a,b,dx,dz] of edges)d=Math.min(d,(x-a)*dx+(z-b)*dz);
  return d;
}
export function inYard(x,z) {
  return x>=-321 && x<=-157 && z>=1480 && z<=1633 && inset(x,z)>=0;
}
// Совмещаем отметки макета и городского рельефа. По внешнему краю
// сохраняем высоту проходящих за участком дорог и тротуаров.
export const yardGrade={
  bounds:[-327,1474,-151,1639], spacing:1.5,
  gradeGround(x,z,y){
    const d=inset(x,z);
    if(d<=-6)return;
    const weight=smooth(1+d/6);
    return {distance:Math.max(0,-d),weight,y:mix(y,datum+ground(x,z),weight)};
  }
};
export const houseId='224479937';
export const shops={
  '224365074':[-205.38,1581.39,.293,16.361,9.598],
  '223371959':[-197.34,1613.82,.295,29.45,16.29],
  '1386031960':[-183.55,1582.72,.275,6.79,4.83],
};
export const doorways=[[.07,.14,3.28],[.396,.258,3.458]];
export const porch={offset:-2.673,out:1.306,top:.795,width:3.852,depth:1.488,foot:-6.639};

// Те же локальные оси, что у фасадов towers() и площадок lower.js.
function facade(id,end){
  const [a,b,c,d]=place.blocks[id],dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
  const X=(a[0]+c[0])/2,Z=(a[1]+c[1])/2,l=Math.hypot(d[0]-a[0],d[1]-a[1]);
  const u=dx/w,v=dz/w;
  const [dx1,dz1]=end?[v,-u]:[u,v];
  const x0=end?X+u*(w/2+porch.out)+v*porch.offset:X-v*l/2;
  const z0=end?Z+v*(w/2+porch.out)-u*porch.offset:Z+u*l/2;
  return {
    local:(x,z)=>[(x-x0)*dx1+(z-z0)*dz1,(z-z0)*dx1-(x-x0)*dz1],
    world:(a,b)=>[x0+a*dx1-b*dz1,z0+a*dz1+b*dx1]
  };
}
const landings=[facade(houseId,false),facade('224479954',false)];
const endFace=facade('224479954',true);
const rampBase=ground(...endFace.world(porch.foot,.584))+.063;
const vestibule=[[-2.54,-porch.out],[2.56,-porch.out],[2.56,0],[-2.54,0]]
  .map(p=>endFace.world(...p));
export function stepsAt(x,z) {
  if(x< -251||x> -205||z<1536||z>1560)return;
  for(let i=0;i<2;i++){
    const [u,v]=landings[i].local(x,z),[offset,h,width]=doorways[i];
    if(v>0 && v<2.96 && Math.abs(u-offset)<width/2)
      return datum+floor+h-(v>2.59?.016:0);
  }
  const [u,v]=endFace.local(x,z),{width,depth,top,foot}=porch;
  const half=width/2;
  if(v>=0 && v<depth && Math.abs(u)<=half)return datum+floor+top+.015;
  if(u< -half && u>=foot && v>=.06 && v<=1.11){
    const t=(u-foot)/(-half-foot);
    return datum+mix(rampBase,floor+top,t)+.01;
  }
  if(v>0 && (u>0||v>depth-.375)){
    const n=Math.ceil(Math.max((v-depth)/.318,(Math.abs(u)-half)/.293));
    if(n>0 && n<=3)return datum+floor+top-.178*n+.01;
  }
}

// Выступы стальных дверей и раскрытые створки. Оставляем подход по
// центру площадки и не пропускаем камеру за край дверной коробки.
export const entryWalls=[vestibule];
for(const [i,face] of landings.entries()){
  const [offset]=doorways[i];
  entryWalls.push([[-3,-.05],[offset+.7,-.05],[offset+.7,.24],[-3,.24]].map(p=>face.world(...p)));
  const leaf=offset+1.157/2;
  entryWalls.push([[leaf-.04,.22],[leaf+.04,.22],[leaf-.28,1.34],[leaf-.36,1.34]].map(p=>face.world(...p)));
}