import { Color, DoubleSide, MeshLambertMaterial } from 'three';
import { beam } from './plant.js';
import { railBed, buffer } from './ne_rail_end.js';
import { route, tracks, walkingSurfaces, nearest, mainBridge, legacyOffset } from './ne_rail_track.js';
import { power, linesideSignals } from './ne_rail_power.js';
import { structures } from './ne_rail_structures.js';

export { mapRoads, grades, prepare, clears, clearings, blocksPole } from './ne_rail_track.js';

const stock=new Color('#625b4e'), blade=new Color('#938e83'), base=new Color('#474943');
const wood=new Color('#685644'), stripe=new Color('#cfcebf'), casePaint=new Color('#6e746b');

// A switch belongs to its diverging leg, never both adjoining through tracks.
// Values name the host tracks at the near and far ends of each alignment.
const turnouts={
  '467964221':['main','289938464'],
  '467964222':['main','main'],
  '289938464':['467964221','main'],
  '289938463':['289938464',null],
  '289938465':['289938463',null],
  '289938468':['289938465','289938463'],
  '467964231':['289938465','289938465'],
  '289938467':['289938465',null],
  '289938466':['289938467',null],
  '467964220':['289938466',null],
  '1028537540':['289938463',null],
  'skalny':['legacy',null],
  'pit':['legacy',null]
};
const buffers=new Set(['skalny','289938465','289938467','1028537540']);

function toHost(host,p){
  let d2=Infinity,near;
  const [x,,z]=p;
  for(const sec of host.sections){
    const v=sec.project(x,z,7);
    if(!v||v.distance>=d2)continue;
    near=host.point(v.s);
    d2=v.distance;
  }
  return near;
}

function switchAt(mesh,g,t,end,host){
  const from=end?t.length:0,k=end?-1:1;
  const point=(d,q=0,h=0)=>t.point(from+k*d,q,h);
  function local(d){
    const [x,,z]=point(d);
    if(host==='legacy'){
      // The two former tracks meet the eastern throat at a shallow angle.
      return legacyOffset(t.id==='pit'?'289940531':'1028580998',point,d)??null;
    }
    const parent=route[host],p=toHost(parent,point(d));
    if(!p)return null;
    const [u,,v]=point(d,1);
    return (p[0]-x)*(u-x)+(p[2]-z)*(v-z);
  }
  let frog=0,limit=0;
  for(let d=.42;d<Math.min(t.length*.52,72);d+=.68){
    const q=local(d);
    if(q===null||Math.abs(q)>2.63)break;
    if(!frog&&Math.abs(q)>1.6)frog=d;
    limit=d;
    if(Math.abs(q)<.51)continue;
    const hand=Math.sign(q);
    // Extended bearers bridge the two diverging rows of sleepers.
    beam(mesh,point(d,-hand*1.34,.171),point(d,q-hand*1.12,.171),.223,.052,wood);
  }
  const shift=frog||Math.min(19,t.length*.38);
  const hand=Math.sign(local(shift)||-1), h= .267;
  beam(mesh,point(1,hand*.742,h),point(8,hand*.622,h),.041,.057,blade);
  beam(mesh,point(2,-hand*.742,h),point(8,-hand*.662,h),.052,.053,stock);
  for(const q of [-.647,.624]){
    beam(mesh,point(shift-2,hand*q,h),point(shift+2,hand*q,h),.066,.061,stock);
    for(const dir of [-1,1]){
      beam(mesh,point(shift+dir*2,hand*q,h),point(shift+dir*2.71,hand*q*.81,h),.063,.066,blade);
    }
  }
  const cross=point(4,-hand*1.82), pos=nearest(cross[0],cross[2],1.66,t);
  if(!pos){
    const height=g.heightAt(cross[0],cross[2])-cross[1];
    beam(mesh,point(4,-hand*.81,.227),point(4,-hand*1.91,.227),.071,.058,stock);
    beam(mesh,point(3.43,-hand*1.82,height-.05),point(4.61,-hand*1.82,height-.05),.66,.13,base);
    beam(mesh,point(3.53,-hand*1.82,.187),point(4.48,-hand*1.82,.187),.49,.317,casePaint);
    beam(mesh,point(3.66,-hand*1.82,.35),point(3.81,-hand*1.82,.35),.49,.012,stripe);
  }
  return end?[t.length-limit,t.length]:[0,limit];
}
function renderLine(mesh,gravel,g,t,i){
  const ranges=[];
  for(const [end,branch] of (turnouts[t.id]??[]).entries()){
    if(branch)ranges.push(switchAt(mesh,g,t,end,branch));
  }
  for(const d of t.decks)ranges.push([d.s-d.half-.68,d.s+d.half+.68]);
  const hidden=v=>ranges.some(([a,b])=>a<=v&&v<=b);
  const offset=t.main||t.old?0:.001*((i%4)+1);
  // Roads cross an already dismantled part of the spur below the warehouse.
  const hideBed=v=>t.bare&&t.decks.some(d=>Math.abs(v-d.s)<4.25);
  const draw=(start,end,detailed)=>{
    const chain=[0,...t.chain.filter(v=>v>start+.002&&v<end-.002).map(v=>v-start),end-start];
    if(t.bare&&t.decks.length){
      for(const {s} of t.decks)chain.push(s-start-4.25,s-start+4.25);
      chain.sort((a,b)=>a-b);
    }
    const point=(s,q,h)=>t.point(s+start,q,h);
    railBed(mesh,g,{point,length:end-start,chain},{
      detailed,offset,old:t.old||t.bare,bare:t.bare,main:t.wired,ballast:gravel,
      span:s=>t.main && s+start>=mainBridge.start-1 && s+start<=mainBridge.end+1,
      hideBed:s=>hideBed(s+start),hideTies:s=>hidden(s+start)
    });
  };
  if(t.main){
    draw(0,3120,false);draw(3120,4580,true);draw(4580,t.length,false);
  }else if(t.id==='pit'){
    draw(0,105,true);draw(105,4915,false);draw(4915,5620,true);
    draw(5620,6560,false);draw(6560,6790,true);draw(6790,t.length-210,false);
    draw(t.length-210,t.length,true);
  }else draw(0,t.length,!t.bare);
  if(buffers.has(t.id))buffer(mesh,t);
}

// A single map of batches keeps the long approaches out of the frustum when
// the camera is at a station. All meshes are visible at export to DirectX.
function railwayBatches(Triangles) {
  const bins=new Map();
  function at(v){
    const key=Math.floor(v[0]/406)*65536+Math.floor(v[2]/406);
    if(!bins.has(key))bins.set(key,new Triangles());
    return bins.get(key);
  }
  return {
    bins,
    quad(a,b,c,d,t,uv){at(a).quad(a,b,c,d,t,uv);},
    face(a,b,c,t){at(a).face(a,b,c,t);}
  };
}

// Shared repeating grain. A 3.5 m tile keeps individual stones to a few cm.
function railBallast(ctx,size){
  let seed=708734;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const px=ctx.createImageData(size,size);
  const chips=Float32Array.from({length:96*96},()=>random());
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const a=((x/4+y/12+random()*.62)|0)%96,b=((y/4+random()*.54)|0)%96;
    const val=173+chips[b*96+a]*70+random()*24;
    const i=(y*size+x)*4;
    px.data[i]=val+3;px.data[i+1]=val+2;px.data[i+2]=val;px.data[i+3]=255;
  }
  ctx.putImageData(px,0,0);
}

export function build(ground,scene,{Triangles,bridges,texture}){
  const mesh=railwayBatches(Triangles),gravel=railwayBatches(Triangles);
  tracks.forEach((t,i)=>renderLine(mesh,gravel,ground,t,i));
  structures(mesh,ground);
  power(mesh,ground);
  linesideSignals(mesh,ground);
  if(bridges)walkingSurfaces(bridges,ground);
  const material=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
  const stone=texture?new MeshLambertMaterial({vertexColors:true,side:DoubleSide,
                            map:texture(railBallast,384)}):material;
  for(const layer of [gravel,mesh])for(const batch of layer.bins.values()){
    const part=batch.mesh(layer===mesh?material:stone);
    part.name='Скальный, Половинка, Всесвятская · железная дорога';
    part.receiveShadow=true;
    scene.add(part);
  }
}

export const places=[
  {title:'Лесная платформа «159 км»',subtitle:'Остановочный пункт между Скальным и Всесвятской',
   x:11952.15,z:-7196.9,heading:330,pitch:-4,fov:67,walk:true,aliases:'159 км пригородная платформа'},
  {title:'Переезд у Всесвятской',subtitle:'Подъезд к станции и горнозаводская линия',
   x:14964,z:-7203,heading:94,pitch:-2,fov:68,walk:true,aliases:'жд светофор переезд всесвятская'},
  {title:'На шахту через Половинку',subtitle:'Путь к «Скальной-2» в 1960-е годы',
   x:12590.1,z:-5508.2,heading:92,pitch:-2,fov:66,walk:true,aliases:'Советская историческая ветка шахта Центральный'},
  {title:'Промышленные пути Всесвятской',subtitle:'Стрелки и подъезды к грузовому двору',
   x:15346,z:-6762,heading:156,pitch:-8,fov:67,walk:true,aliases:'жд пакгауз склад грузовой'}
];
