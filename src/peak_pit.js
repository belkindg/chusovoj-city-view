import {Group} from 'three';
import {detailedHall} from './plant_halls.js';
import {worksMaterial} from './plant_finish.js';
import {tint} from './peak_life_mesh.js';
import {contacts} from './peak_life_models.js';
import {access,basin,blocks,contour,work} from './peak_pit_site.js';
import {shift} from './peak_pit_shift.js';
import {repair,dispatch,haulage,hoist} from './peak_pit_work.js';
import {woodYard} from './peak_pit_timber.js';

export const footprints=Object.values(blocks).map(contour);
export const clearings=[contour(basin)];
export const mapRoads=access.map(([width,line])=>[
  width<2.8?'path':'street',width,'',false,false,line.flat()
]);

export const places=[
  {title:'Шахта · пересменка',subtitle:'Скальный · ламповая и бытовой комбинат',
    x:9694.5,z:-7723.1,heading:69,pitch:5,fov:58,walk:true,
    aliases:'скальная шахта скальный ламповая лампы шахтёры АБК'},
  {title:'Ремонт вагонеток',subtitle:'Скальный · мастерские и кузница',
    x:9655.04,z:-7734.05,heading:18,pitch:2,fov:58,walk:true,
    aliases:'шахта скальная механическая мастерская кузница промкомбинат'},
  {title:'Рудничная стойка',subtitle:'Скальный · разделка крепёжного леса под навесом',
    x:9577.1,z:-7523.4,heading:137,pitch:2,fov:57,walk:true,
    aliases:'скальная лесосклад лесопилка стойка крепь'},
  {title:'Отгрузка угля',subtitle:'Скальный · маневровый тепловоз у бункеров',
    x:9820,z:-7750.65,heading:111,pitch:2,fov:49,walk:true,
    aliases:'шахта скальная вагоны отгрузка угольный состав'},
  {title:'У подъёмной машины',subtitle:'Скальный · пульт машиниста и барабаны подъёма',
    x:9911.5,z:-7647.23,heading:248,pitch:3,fov:67,walk:true,
    aliases:'шахта скальная подъёмная лебёдка подъёмный механизм'},
  {title:'Шахтный промдвор',subtitle:'Скальный · застройка вдоль подъездной ветки',
    x:9595,z:-7611,heading:46,pitch:-24,fov:53,fly:74,
    aliases:'шахта скальная панорама двор промышленная площадка'}
];

// Mitred, ground-following strips. Surface offsets meet the existing slag
// drive and sit below the planks at the western railway crossing.
function serviceLane(c,[width,points],index) {
  const walk=width<2.8, colors=walk?['#928777','#ab9d87','#ab9d87','#ab9d87','#928777']:
    ['#786e5e','#8e8371','#847963','#908473','#776d5e'];
  const cuts=walk?[-.5,-.39,-.22,.22,.39,.5]:[-.5,-.36,-.18,.18,.36,.5];
  const perpendicular=([a,b],[x,z])=>{
    const r=Math.hypot(x-a,z-b);
    return [(b-z)/r,(x-a)/r];
  };
  const centres=points.map(([x,z],i)=>{
    const a=perpendicular(points[Math.max(0,i-1)],points[Math.max(1,i)]);
    const b=perpendicular(points[Math.min(i,points.length-2)],points[Math.min(i+1,points.length-1)]);
    const scale=width/(1+a[0]*b[0]+a[1]*b[1]);
    return [x,z,(a[0]+b[0])*scale,(a[1]+b[1])*scale];
  });
  let prev;
  for(let i=1;i<points.length;i++){
    const a=centres[i-1],b=centres[i];
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.94);
    for(let k=i===1?0:1;k<=n;k++){
      const mix=(u,v)=>u+(v-u)*k/n;
      const row=cuts.map(t=>{
        const x=mix(a[0]+a[2]*t,b[0]+b[2]*t),z=mix(a[1]+a[3]*t,b[1]+b[3]*t);
        return [x,c.at(x,z)+.048+index*.0035,z];
      });
      if(prev)for(let j=1;j<cuts.length;j++)c.shell.quad(prev[j-1],row[j-1],row[j],prev[j],tint(colors[j-1]));
      prev=row;
    }
  }
}

// Open-sided canopies have collision only on their feet and machinery.
function canopy(c,spec,stockyard) {
  const {far,n,floor,block,bar}=work(c,spec);
  const l=spec.length/2,w=spec.width/2,h=spec.height,r=spec.rise;
  const post=stockyard?'#475a51':'#534f45', brace=stockyard?'#63756c':'#695749';
  const roof=stockyard?'#716862':'#625956',step=Math.max(2,Math.round(l*2/4.25));
  for(let i=0;i<=step;i++){
    const s=(l-.21)*(2*i/step-1);
    for(const d of [-1,1]){
      const q=d*(w-.21),base=floor(s,q);
      far.box(s-.21,s+.21,q-.21,q+.21,base-.19,base+.33,'#948775');
      far.box(s-.105,s+.105,q-.112,q+.112,base+.27,h,post);
      block(s-.18,s+.18,q-.18,q+.18);
      bar([s,q,h-.96],[s,q*.66,h-.13],.114,.107,brace);
      bar([s,q,h-.06],[s,0,h+r-.09],.139,.165,brace);
      if(i<step)bar([s,q,h-1.14],[s+1,q,h-.21],.105,.135,brace);
      if(i)bar([s,q,h-1.14],[s-1,q,h-.21],.105,.135,brace);
    }
    far.box(s-.073,s+.073,-w,w,h-.24,h-.082,post);
    n.box(s-.056,s+.056,-.057,.057,h-.13,h+r,brace);
  }
  for(const d of [-1,1]){
    const q=d*w;
    far.box(-l,l,q-.11,q+.11,h-.23,h+.02,post);
    const outer=q+d*.41, span=l+.44;
    far.quad([-span,0,h+r],[span,0,h+r],[span,outer,h],[-span,outer,h],roof);
    far.box(-span,span,outer-.06,outer+.06,h-.115,h+.04,brace);
    for(const s of [-span,span])bar([s,0,h+r],[s,outer,h],.09,.13,post);
    for(let s=-span+.72;s<span;s+=1.06)bar([s,0,h+r+.007],[s,outer,h+.007],.026,.034,'#847c6e');
  }
  far.box(-l-.45,l+.45,-.104,.104,h+r-.068,h+r+.073,'#706a5e');
}

export function build(ground,scene,{Triangles,collision,texture}) {
  const group=new Group();
  group.name='Скальная · производство и пересменка';
  scene.add(group);
  const material=worksMaterial(),cells=new Map(),lod=[];
  const shade=contacts(Triangles,texture);
  function cell(x,z){
    const zone=z>-7645&&x<9730?'Лесной склад':x<9610?'Хозяйственный двор':
      x<9680?'Механическая мастерская':x<9778?'Бытовой комбинат':x<9890?'Погрузка':'Подъёмная';
    if(!cells.has(zone)){
      const near=new Triangles();
      cells.set(zone,{x,z,zone,at:ground.heightAt,collision,shade,shell:new Triangles(),near,detail:{add:(_,draw)=>draw(near)}});
    }
    return cells.get(zone);
  }
  for(const [id,spec] of Object.entries(blocks)){
    const c=cell(spec.x,spec.z);
    if(spec.open)canopy(c,spec,id!=='gantry');
    else{
      collision.insert([contour(spec)]);
      if(!spec.kiosk)detailedHall(c.shell,c.shell,{id:'peak-pit-'+id,...spec},c.at(spec.x,spec.z),c.at,c.detail);
    }
  }
  access.forEach((lane,i)=>serviceLane(cell(...lane[1].at(-1)),lane,i));
  shift(cell(9709,-7735));
  repair(cell(9654,-7744));
  dispatch(cell(9552,-7737));
  woodYard(cell(9588,-7535));
  haulage(cell(9820,-7729));
  hoist(cell(9905,-7648));
  for(const {x,z,zone,shell,near} of cells.values()){
    for(const b of [shell,near]){
      if(!b.position.length)continue;
      const mesh=b.mesh(material);
      mesh.castShadow=true;
      mesh.name='Скальная · '+zone+(b===near?' · детали':'');
      group.add(mesh);
      if(b===near)lod.push({x,z,mesh});
    }
  }
  const shadows=shade.mesh();
  if(shadows)group.add(shadows);
  return (x,z)=>{
    if(shadows)shadows.visible=(x-9710)**2+(z+7653)**2<360**2;
    for(const it of lod)it.mesh.visible=(x-it.x)**2+(z-it.z)**2<345**2;
  };
}
