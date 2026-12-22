// Южная часть Всесвятской. Облик конца 1960-х, до перестройки в 1970-х.
import {wallFrame,plane} from './architecture.js';
import {axes,corners,district,clamp,fade,paint,paints,post,roof,skin,tar} from './ne_vse_geometry.js';
import {gradeBuilding} from './ne_vse_layout.js';
import {building} from './peak_colony_buildings.js';
import {street} from './peak_colony_street.js';
import plan from './peak_colony.json';
import site from './ne_colony.json';

const {buildings,roads}=plan,original=site.front.box;
const {xy,uv}=axes(original);
const place=(title,subtitle,x,z,heading,pitch,fov,aliases)=>({
  title,subtitle,x,z,heading,pitch,fov,aliases:'Всесвятская Дорожная улица '+aliases,walk:true
});
export const places=[
  place('Всесвятская · у ИТК-10','Дощатая ограда и белёный корпус у дороги',
    15356.96,-6157.42,60.5,4,61,'колонии колония Десятка ИТК 10 ИТК-10 ИК-10 ИК10 УТ-389/10'),
  place('Жилой переулок','Всесвятская · дома над спуском к пруду',
    15301.1,-6106.5,53,2,64,'деревянные дома палисадники'),
  place('Двор мастерских','Всесвятская · дощатые ворота и штабеля',
    15244.81,-6162.06,352,5,62,'мастерская пиломатериалы хоздвор'),
  place('Тропа к пруду','Всесвятская · сараи у северного берега',
    15409.3,-5965.7,254,-2,62,'сараи пруд плотина тропинка')
];

// За оградой оставлены низкие крыши и белёные стены. У крупных более поздних
// цехов использована только часть площадки, без современной деталировки.
const skyline=site.blocks.filter(s=>s.box[2]>19).map(({box},i)=>{
  const [x,z,l,w,angle]=box;
  return [x,z,Math.min(l*.9,42+3*(i%5)),Math.min(w*.89,11+i%4),angle];
});
export const footprints=buildings.map(s=>corners(s.box)).concat(skyline.map(corners));
export const mapRoads=roads.map(([kind,width,line])=>[
  kind==='lane'?'service':'path',width,'',false,false,line.flat()
]);
export const clearings=[
  [[15209,-6233],[15246,-6237],[15282,-6166],[15241,-6130],[15208,-6141],[15191,-6193]],
  [[15309,-6171],[15344,-6162],[15369,-6130],[15320,-6073],[15259,-6090],[15282,-6144]],
  [[15383,-5984],[15425,-5994],[15433,-5977],[15340,-5942],[15337,-5970]],
];

// У окончания старого проезда грунт на 4 м выше воды. На узкой полосе
// между проездом и прудом спуск непрерывен вплоть до берега.
function pondSlope(data){
  const water=data?.nePonds?.find(p=>p[0]==='289938531');
  if(!water)return;
  const [,level,ring]=water;
  return {
    bounds:[15340,-5970,15397,-5926],spacing:.96,
    gradeGround(x,z,natural){
      if(x<15341||x>15396||z< -5970||z> -5926)return;
      const roadZ=-5958.5-(Math.max(0,x-15370.65)*.137);
      if(x>=15370.65&&z<roadZ+1.66)return;
      let d2=441,inside=false;
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,c]=ring[j],[b,e]=ring[i],dx=b-a,dz=e-c;
        if((z>c)!==(z>e)&&x<a+(z-c)*dx/dz)inside=!inside;
        const u=clamp(((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1));
        d2=Math.min(d2,(a+u*dx-x)**2+(c+u*dz-z)**2);
      }
      const d=Math.sqrt(d2);
      if(inside||d<1||d>=21)return;
      const w=fade((x-15341)/27)*fade((15396-x)/13)*fade((z+5970)/5)*fade((d-1)/1.4);
      const roadEdge=Math.max(0,z-roadZ-2.22);
      const slope=fade((d-1)/(d-1+roadEdge));
      const top=level+.11+slope*(natural-level-.11);
      const bank=level-.05+.125*Math.min(d,2)+.058*Math.max(d-2,0);
      const shore=bank+(natural-bank)*fade((d-2)/19);
      return {distance:-.12,weight:1,y:shore+(top-shore)*w};
    }
  };
}

export function grades(ground,data){
  // Под существующими контурами уже есть общие террасы ne_vse и ne_colony.
  return buildings.filter(s=>!s.id&&s.code!=='office'&&s.code!=='wing')
    .map(s=>gradeBuilding(ground,{box:s.box,kind:s.doors?'house':s.kind==='shed'?'shed':'hall'}))
    .concat(pondSlope(data)).filter(Boolean);
}

const boards=paints('#91806b #8e7b66 #8d7c65 #96846a #8e7e69');
const rail=paint('#79644e'),cap=paint('#ad987d');
function wallRun(region,a,c){
  const f=wallFrame(a,c,0),p=f.point,n=Math.ceil(f.length/4.42);
  let y=region.at(...a);
  for(let i=0;i<n;i++){
    const from=i*f.length/n,to=(i+1)*f.length/n;
    const [x,,z]=p(from,0),[X,,Z]=p(to,0),b=region.cell(x,z),Y=b.at(X,Z);
    const low=Math.min(y,Y)-.36,top=Math.round(5*(y+Y))*.1+3.06;
    skin(b.board,f,from,to,low,top,0,boards[(i*3+n)%boards.length],2.83);
    post(b.solid,x,z,low,Math.max(top,y+3.08),.176,rail,true);
    for(const k of [.04,2.51]){
      const h=top-k;
      plane(b.solid,f,from,to,h-.115,h,.061,k?rail:cap);
    }
    if(i===n-1)post(b.solid,X,Z,low,top,.177,rail,true);
    y=Y;
  }
}
function silhouette(b,box,id){
  const [x,z,l,w]=box,y=b.at(x,z),h=y+3.55+id%3*.28;
  const r=corners(box);
  for(let i=0;i<4;i++){
    const a=r[i],c=r[(i+1)%4],f=wallFrame(a,c,0);
    const low=Math.min(y,b.at(...a),b.at(...c))-.74;
    skin(b.board,f,0,f.length,low,h,.006,id%3?paint('#c4bdab'):paint('#9d8c75'),3.12,true);
    plane(b.solid,f,0,f.length,h-.25,h,.022,tar);
  }
  roof(b,box,h,Math.min(w*.18,2.18),id%5===3?paint('#8c5643'):paint('#767976'),
    {small:true,gable:boards[id%boards.length],over:.31});
}
function enclosure(region){
  const outline=site.ring;
  // Вдоль Дорожной два деревянных объёма выходят прямо на линию ограды.
  // Никаких панелей поверх окон и входа.
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    const [x,d]=uv(...a),[X,D]=uv(...b);
    if(Math.abs(d-7.7)<.08&&Math.abs(D-7.7)<.08){
      for(const [left,right] of [[x,-17.8],[11.8,13],[20.4,X]])wallRun(region,xy(right,d),xy(left,d));
    }else wallRun(region,b,a);
  }
  skyline.forEach((box,i)=>silhouette(region.cell(box[0],box[1]),box,i));
}

export function build(ground,scene,{Triangles,collision}){
  const region=district(scene,Triangles,ground);
  enclosure(region);
  for(const [i,s] of buildings.entries()){
    collision.insert([footprints[i]]);
    building(region.cell(s.box[0],s.box[1]),s,collision);
  }
  street(region,plan,collision);
  return region.finishCells();
}

