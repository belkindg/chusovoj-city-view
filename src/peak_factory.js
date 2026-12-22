// ГГЦ, О-40-69 и Landsat MSS, 17.05.1973. На склоне высоты 367,0
// виден лес. В 3D возвращаем его в вырубки нынешней промплощадки.
import { Group } from 'three';
import { clearings, local } from './ne_cement_site.js';
import { places as pit } from './ne_mine.js';

export const places=[
  ...pit,
  {title:'Половинка · лес над шахтой',subtitle:'Склон высоты 367,0 до строительства цементного завода',
    x:13072,z:-4110,heading:83,pitch:-20,fov:42,fly:187,aliases:'просека склон Половинка лес 1973'}
];

function inside(line,x,z) {
  let hit=false;
  for(let i=0,j=line.length-1;i<line.length;j=i++){
    const [a,b]=line[i],[c,d]=line[j];
    if((b>z)!==(d>z) && x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
  }
  return hit;
}

// Цвет грунта под отдельными сетками промышленной отсыпки и подъездов.
export function tint({patches}) {
  for(const {min:[left,top],size:[w,h],step,colors} of patches){
    if(!colors||left>14180||top> -3780||left+w*step<13010||top+h*step< -4760)continue;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=left+i*step,z=top+j*step;
      if(!clearings.some(p=>inside(p,x,z))||local(x,z)[0]< -495)continue;
      const grain=7*Math.sin(x*.03+z*.01)+4*Math.sin(z*.067-x*.10);
      const k=(w*j+i)*3;
      colors[k]=Math.round(106+grain);
      colors[k+1]=Math.round(133+grain);
      colors[k+2]=Math.round(79+grain);
    }
  }
}

export function build(ground,scene,{grove,collision}){
  let seed=19730517;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const patches=new Map();
  for(let i=13010;i<=14180;i+=9)for(let j=-4760;j<=-3780;j+=8.6){
    const x=i+random()*7.9,z=j+random()*7.6;
    if(!clearings.some(ring=>inside(ring,x,z)))continue;
    // Оставляем свободными дорогу с обочинами и просеку южнее высоты.
    const [u]=local(x,z);
    if(u< -495||Math.abs(z+3970-(x-13070)*.37)<8||Math.abs(x-14100)<5)continue;
    const k=Math.floor(x/145)*512+Math.floor(z/145);
    if(!patches.has(k))patches.set(k,[]);
    const patch=patches.get(k);
    const light=Math.sin(x*.026+z*.011)+.46*Math.cos(z*.044-x*.014);
    const kind=random()<.49+light*.23?1:random()<.46?2:random()<.57?3:0;
    const h=(kind===1?14:11.8)+random()*7+1.7*light;
    patch.push([x,z,h,kind,Math.floor(random()*6)]);
    if(random()<.15)patch.push([x+2,z+1.8,1.3+random()*1.9,6,Math.floor(random()*6)]);
    const r=h*(kind===2 ? .008 : .012);
    collision.insert([[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]]);
  }
  const tiles=[];
  for(const list of patches.values()){
    const group=new Group();
    group.name='Половинка · смешанный лес над шахтой';
    grove(group,list);
    for(const mesh of group.children){mesh.castShadow=true;mesh.receiveShadow=true;}
    scene.add(group);
    tiles.push([group,list[0][0],list[0][1]]);
  }
  return (x,z)=>{
    for(const [group,a,b] of tiles)group.visible=(a-x)**2+(b-z)**2<2900**2;
  };
}
