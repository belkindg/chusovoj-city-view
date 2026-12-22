// North-eastern settlements share the same coordinates, terrain and walkable geometry
// in the offline viewer and the DirectX export. The packer runs the prepare hooks once.
import { areas } from './ne_parts.js';
import * as stream from './ne_stream.js';
import { peakAreas } from './peak_parts.js';
import { epochLayer, modern, prepareEpochs } from './peak_layers.js';
const shared=Object.values(areas).filter(a=>a!==areas.cement).concat(stream);
const recent=areas.cement?[areas.cement]:[];
const earlier=Object.values(peakAreas);
const parts = [...Object.values(areas),stream,...earlier];
const rows = key => parts.flatMap(module => module[key] || []);
const pairPoints = line => typeof line[0]==='number'
  ? Array.from({length:line.length/2},(_,i)=>[line[i*2],line[i*2+1]]) : line;
const road = ([kind,width,name,bridge,suspension,line,,grade]) => [
  (['avenue','street','path','rail'].includes(kind) ? kind :
    ['footway','steps','track','pedestrian'].includes(kind) ? 'path' : 'street'),
  width,name,!!bridge,!!suspension,line.flat(),true,grade
];

export function prepareEast(data) {
  for(const item of parts) item.prepare?.(data);
  data.neStreams=stream.streamLines.concat([...(areas.pol?.streamLines??[]),...areas.ridge.streamLines].map(line=>line.flat()));
  const layer=(modules,extra=[])=>({
    ponds:modules.flatMap(m=>m.mapPonds||[]).map(r=>r.flat()),
    footprints:modules.flatMap(m=>m.footprints||[]).concat(extra.flatMap(m=>m.modernFootprints||[])).map(r=>r.flat()),
    roads:modules.flatMap(m=>m.mapRoads||[]).concat(extra.flatMap(m=>m.modernMapRoads||[])).map(road)
  });
  const common=layer(shared);
  data.neFootprints=common.footprints;
  data.neMapRoads=common.roads;
  data.neEpochs={historic:layer(earlier),modern:layer(recent,shared)};
  data.roads.push(...rows('roads').map(road));
  const order=['center','pol','vse','central','mine','cement','station','pit','rail','homes','roads','power','colony'];
  const titles={center:'Скальный',homes:'Скальный',pit:'Скальный шахта Скальная',pol:'Половинка',
    vse:'Всесвятская Всесвятский',station:'Всесвятская Всесвятский',mine:'Половинка угольная шахта Скальная 2',earth:'Половинка шахта',
    central:'Центральный',colony:'Всесвятская Всесвятский колония',cement:'Чусовской цементный завод цемзавод Карьер',rail:'железная дорога жд'};
  const labels={center:'Скальный',pol:'Половинка',vse:'Всесвятская',central:'Центральный',pit:'Шахта «Скальная»',
    mine:'Шахтный двор',cement:'Цемзавод',station:'Вокзал',colony:'ИК-10'};
  const places=order.flatMap(region=>(areas[region]?.places||[]).map((place,index)=>{
    const ik35=region==='central'&&place.title.includes('ИК-35');
    const areaPin=ik35?'ИК-35':index===0?labels[region]:undefined;
    return {...place,region,era:'modern',anchor:index===0,areaPin,chapter:ik35?'ik35':region,
      aliases:[titles[region],place.aliases,'посёлки Чусового'].filter(Boolean).join(' ')};
  }));
  data.nePlaces = places.filter(p=>p.anchor).concat(places.filter(p=>!p.anchor));
  const pins={center:'Скальный',pol:'Половинка',vse:'Всесвятская',central:'Центральный',
    rail:'Станция',pit:'Шахта «Скальная»',colony:'Дорожная',homes:'Жилые улицы',earth:'Шахтный двор'};
  const history=['center','pol','vse','central','pit','homes','rail','colony','activity','street','earth']
    .flatMap(k=>(peakAreas[k]?.places||[]).map((p,i)=>({
      ...p,region:k,era:'historic',chapter:k,anchor:i===0,areaPin:i===0?pins[k]:undefined,
      aliases:[titles[k],p.aliases,'расцвет посёлков 1960 1960-е 1970 1970-е 60-е 70-е СССР история'].filter(Boolean).join(' ')
    })));
  // Start an exact village-name search high enough to see the whole settlement.
  // The named street entries still land the visitor at the original doorway.
  const panoramas=[
    ['center','Скальный','Шахтная, жилые улицы и двор шахты',9260,-6770,534,350,-37,47],
    ['pol','Половинка','Оба склона за ручьём и центр',12521,-4542,483,356,-36,51],
    ['vse','Всесвятская','Посёлок по обе стороны путей',14672,-8200,485,153,-33,48],
    ['central','Центральный','Восточная окраина и центр',15725,-2630,182,311,-32,47]
  ].filter(([key])=>peakAreas[key]).map(([region,title,where,x,z,fly,heading,pitch,fov])=>({
    title,subtitle:'С высоты · '+where,region,x,z,fly,heading,pitch,fov,era:'historic',
    chapter:{center:'scaleSky',pol:'polSky',vse:'vseSky',central:'centralSky'}[region],aliases:'расцвет посёлков с высоты вид сверху СССР история 1960 1970'
  }));
  data.peakPlaces=history.filter(p=>p.anchor).concat(panoramas,history.filter(p=>!p.anchor));
}

export function eastGrades(ground,data,inside,distanceToEdge) {
  const terrain=parts.flatMap(part=>part.grades?.(ground,data)||[]);
  for(const [,level,ring] of data.nePonds||[]) {
    const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
    const bounds=[Math.min(...x)-21,Math.min(...z)-21,Math.max(...x)+21,Math.max(...z)+21];
    terrain.push({bounds,spacing:3,gradeGround(x,z,y) {
      if(x<bounds[0]||z<bounds[1]||x>bounds[2]||z>bounds[3])return;
      let d=Infinity;
      for(let i=0,j=ring.length-1;i<ring.length;j=i++)d=Math.min(d,distanceToEdge(x,z,ring[i],ring[j])[0]);
      if(inside(x,z,ring))return {y:level-.05-Math.min(1.8,.2*d),distance:0,weight:1};
      if(d>21)return;
      const t=Math.max(0,(d-2)/19),weight=1-t*t*(3-2*t);
      const bank=level-.05+.125*Math.min(d,2)+.058*Math.max(d-2,0);
      return {y:y+(bank-y)*weight,distance:d,weight};
    }});
  }
  // A cell shared by a coarse highway and a finely graded building needs the finer grid.
  return terrain.sort((a,b)=>(a.spacing??3)-(b.spacing??3));
}

export function tintEast(ground) {
  for(const area of parts)area.tint?.(ground);
}

export function blocksPole(x,z) {
  return x>8000 && parts.some(p=>p.blocksPole?.(x,z));
}

export function buildEast(ground,scene,context) {
  const updates=[];
  context.modern=modern;
  for(const area of parts) {
    const era=recent.includes(area)?'modern':earlier.includes(area)?'historic':null;
    let parent=scene,ctx=context;
    if(era){
      const side=epochLayer(scene,context.collision,era);
      parent=side.scene;
      ctx={...context,collision:side.collision,bridges:[]};
    }
    const update=area.build?.(ground,parent,ctx);
    if(era)for(const b of ctx.bridges){
      const active=b.active;
      context.bridges.push({...b,active:()=>context.collision.era===era&&(!active||active())});
    }
    if(typeof update==='function')updates.push({update,parent});
  }
  const update=(x,z,y)=>{for(const item of updates)if(item.parent.visible)item.update(x,z,y);};
  update.select=prepareEpochs(scene,context.collision);
  return update;
}

// Cut corridors in both the old tree cells at the seam and the WorldCover mask.
// This index and the forest mask are discarded after packing.
export function eastVegetation(data,inside,distanceToEdge) {
  const buckets=new Map(),key=(x,z)=>Math.floor(x/64)*2048+Math.floor(z/64);
  function add(points,pad,line) {
    const xx=points.map(p=>p[0]),zz=points.map(p=>p[1]);
    const left=Math.min(...xx)-pad,right=Math.max(...xx)+pad,top=Math.min(...zz)-pad,bottom=Math.max(...zz)+pad;
    if(right<7850 || top>0)return;
    const rec={left,right,top,bottom,points,pad,line};
    for(let i=Math.floor(left/64);i<=Math.floor(right/64);i++)for(let j=Math.floor(top/64);j<=Math.floor(bottom/64);j++){
      const k=i*2048+j;
      if(!buckets.has(k))buckets.set(k,[]);
      buckets.get(k).push(rec);
    }
  }
  for(const p of rows('clearings'))if(p.length)add(pairPoints(p),0,false);
  for(const p of [...data.neFootprints,...data.neEpochs.historic.footprints,...data.neEpochs.modern.footprints])
    if(p.length)add(pairPoints(p),2.4,false);
  for(const [,level,p] of data.nePonds||[])add(p,1.2,false);
  for(const p of rows('mapPonds'))if(p.length)add(pairPoints(p),1.2,false);
  for(const [kind,width,,,,line] of [...data.roads,...data.neMapRoads,...data.neEpochs.historic.roads,...data.neEpochs.modern.roads]) {
    if(!line.some((n,i)=>!(i%2)&&n>7850))continue;
    const points=pairPoints(line),pad=kind==='rail'?Math.max(width/2+3,5.7):width/2+(kind==='path'?1.2:2.8);
    for(let i=1;i<points.length;i++)add([points[i-1],points[i]],pad,true);
  }
  const extra=parts.filter(part=>part.clears);
  function free(x,z) {
    if(x<7850||z>0)return true;
    const nearby=buckets.get(key(x,z));
    if(nearby)for(const {left,top,right,bottom,pad,points:p,line}of nearby) {
      if(x<left||x>right||z<top||z>bottom)continue;
      if(!line && inside(x,z,p))return false;
      if(pad)for(let i=line?1:0,j=line?0:p.length-1;i<p.length;j=i++) {
        if(distanceToEdge(x,z,p[j],p[i])[0]<pad)return false;
      }
    }
    for(const item of extra)if(item.clears(x,z))return false;
    return true;
  }
  // The former background has sparse trees along the last kilometre. Leave a gap
  // around each of them when restoring the roadside canopy.
  const oldTrees=new Map();
  for(const [x,z] of data.trees) {
    if(x<9890 || x>12080 || z> -4980 || (x<11190 && z< -6060))continue;
    const k=Math.floor(x/5)*4096+Math.floor(z/5);
    if(!oldTrees.has(k))oldTrees.set(k,[]);
    oldTrees.get(k).push([x,z]);
  }
  function closeToOld(x,z) {
    if(x<9880 || x>12090 || z> -4970 || (x<11180 && z< -6070))return false;
    const key=Math.floor(x/5)*4096+Math.floor(z/5);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const row=oldTrees.get(key+i*4096+j);
      if(row?.some(([a,b])=>(a-x)**2+(b-z)**2<3.8**2))return true;
    }
    return false;
  }
  function plant(insert,verge) {
    const forest=data.neForest;
    if(forest) {
      const {size:[w,h],step,left,top}=forest,mask=atob(forest.bits);
      let seed=59302;
      const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const metre=v=>Math.round(v*10)/10;
      for(let k=0;k<w*h;k++) {
        if(!(mask.charCodeAt(k>>3)&(1<<(k&7))))continue;
        const x=metre(left+(k%w+rnd()*.95-.475)*step),z=metre(top+(Math.floor(k/w)+rnd()*.95-.475)*step);
        const mix=Math.sin(.009*x+.005*z)+.55*Math.cos(.021*z-.011*x);
        const r=rnd(),kind=r<.38+mix*.16?1:r<.61?2:r<.81?3:0;
        const height=metre((kind===1?11:9)+rnd()*8+2*Math.cos(x*.028+z*.035));
        const variant=Math.floor(rnd()*6);
        if(!free(x,z)||closeToOld(x,z))continue;
        const tree=verge([x,z,height,kind,variant]);
        if(tree)insert(tree);
      }
      delete data.neForest;
    }
    for(const [x,z,h,k=0,v=0] of rows('trees')) {
      const tree=verge([x,z,h,k,v]);
      if(tree)insert(tree);
    }
  }
  return {free,plant};
}
