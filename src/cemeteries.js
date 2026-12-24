// Paths, occupied sections and clearings follow the summer aerial survey.
// The density and direction of rows are local to each section. Individual
// plots represent the landscape and do not identify people or burial sites.
import * as T from 'three';
import citySites from './cemeteries_plan.json';
import villageSites from './forest_burial.json';
import {trace,ribbon} from './ne_pol_ground.js';
import {beam} from './plant.js';
import {yardFinish} from './newtown_streets_surface.js';
import {materials,colour,paintSet,pattern} from './cemeteries_material.js';
import {blocks,buildRows} from './cemeteries_rows.js';
import {warMemorial,northMemorial,parking} from './cemeteries_court.js';

const pairs=flat=>Array.from({length:flat.length/2},(_,i)=>[flat[2*i],flat[2*i+1]]);
const descriptions={
  52433955:['Тропы под кронами со стороны Космонавтов','старое Космонавтов Новый город'],
  52950557:['Аллеи у улицы Ударника','городское центральное Ударника старое Чусовой'],
  52950559:['Северный въезд и аллеи у площади','новое северное городское кладбище Чусовой'],
  230615564:['У развилки южнее городского кладбища','южное кладбище Ударника'],
  52907805:['Лесные дорожки и открытые ряды','Лямино Ляминское'],
  1524346998:['У дороги к посёлку Скальный','Скальный Скальнинское Скальненское']
};
const survey=citySites.concat(villageSites);
export const cemeteryPlans=survey;
function cemeteryPlace({id,title,gates,subtitle:note,aliases}){
  const [x,z,tx,tz]=gates.find(g=>g[5]===1)??gates[0];
  const [subtitle,names]=descriptions[id]??[note,aliases];
  return {title,subtitle,x:x+tz*2.67,z:z-tx*2.67,heading:Math.atan2(-tz,-tx)*180/Math.PI,
    pitch:-5,fov:66,walk:true,aliases:'кладбища кладбище '+names};
}
// The first seven places match the photographed views in river_guide.
export const cemeteryPlaces=citySites.map(cemeteryPlace);
if(survey.some(c=>c.id==='52950557'))cemeteryPlaces.push({
  title:'Братская могила советских воинов',subtitle:'Городское кладбище · 1941–1945',
  x:1346.95,z:-1699.75,heading:67.66,pitch:5,fov:52,walk:true,
  aliases:'мемориал воинам умершим от ран в чусовских госпиталях Ударника кладбище'
});
cemeteryPlaces.push(...villageSites.map(cemeteryPlace));

export function prepareCemeteries(data){
  // The old continuous wall across the car park included both entrances.
  // Its replacement follows the visible wall ends, leaving the approach open.
  data.fences=data.fences.filter(([,,,p])=>!(p[0]===1290.6&&p[1]===-1682.3&&p[2]===1312.8&&p[3]===-1694.1));
}

const road=colour('#7b7c77'),gravel=colour('#b1a589'),rut=colour('#ac9575'),dust=colour('#ac9c80');
const grit=colour('#a39880'),verge=colour('#948c6f'),sward=colour('#82815f');
const timber=colour('#77624d'),iron=colour('#526568'),zinc=colour('#858b89'),moss=colour('#757967');
const enamel=colour('#425d5a'),stone=colour('#99978d'),cream=colour('#d0cbb9');
const slats=paintSet('8d6545 9a7552 a17b55 986a49');

function walk(c,width,surface,flat){
  const rows=trace(pairs(flat),1.09),r=width*.5;
  if(rows.length<2)return;
  const paved=surface==='a',trail=surface==='e',firm=surface==='g';
  const draw=(left,right,tint,level)=>{
    const n=Math.max(1,Math.ceil((right-left)/1.09));
    const offsets=Array.from({length:n+1},(_,i)=>left+(right-left)*i/n);
    ribbon(paved?c.street:c.loose,c.at,rows,offsets,level,tint);
  };
  if(paved)draw(-r,r,road,.089);
  else if(trail||width<1.78)draw(-r,r,dust,.052);
  else{
    const t=Math.min(.845,r*.546),a=t-.223,b=t+.23;
    draw(-a,a,firm?gravel:sward,.068);
    draw(-b,-a,firm?grit:rut,.068);draw(a,b,firm?grit:rut,.068);
    draw(b,r,firm?gravel:dust,.068);draw(-r,-b,firm?gravel:dust,.068);
  }
  const out=r+(trail?.091:paved?.234:.156);
  draw(-out,-r,verge,.049);draw(r,out,verge,.049);
}

function footprint(c,x,z,tx,tz,w,d,shift=0){
  const q=(u,v)=>[x+tx*u-tz*(v+shift),z+tz*u+tx*(v+shift)];
  c.collision.insert([[q(-w,-d),q(w,-d),q(w,d),q(-w,d)]]);
}
function panel(c,style,ink,start,end,height,foot=.01){
  const up=(a,h)=>[a[0],a[1]+h,a[2]];
  pattern(c.print,style,up(start,foot),up(end,foot),up(end,height),up(start,height),ink);
}
function fence(c,type,flat){
  if(!type)return;
  const wood=type===3,steel=type===2,metal=type===4;
  const h=metal?1.82:wood?1.03:steel?1.53:1.45;
  const style=metal?19:wood?18:steel?3:16;
  const ink=metal?moss:wood?timber:steel?enamel:iron;
  const line=pairs(flat);
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],length=Math.hypot(a-x,b-z);
    if(length<.06)continue;
    const n=Math.ceil(length/(steel?2.37:2.89)),dx=(a-x)/length,dz=(b-z)/length;
    footprint(c,(a+x)/2,(b+z)/2,dx,dz,length/2,.061);
    let prev;
    for(let j=0;j<=n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n,y=c.at(u,v);
      const p=[u,y,v];
      if(i===1||j)beam(c.b,[u,y-.175,v],[u,y+h+.041,v],.071,.071,ink);
      if(prev){
        panel(c,style,ink,prev,p,h,metal?-.074:-.018);
        if(!metal)beam(c.b,[prev[0],prev[1]+h*.88,prev[2]],[u,y+h*.88,v],.049,.051,ink);
      }
      prev=p;
    }
  }
}

// Tangent follows the fence. Its left normal (-tz, tx) points inwards.
// Park both gate leaves against the returns, preserving the entire opening.
function gate(c,[x,z,tx,tz,w,kind],wood){
  if(kind<0)return;
  const main=kind===1,h=main?2.04:wood?1.12:1.47;
  const size=main?.139:.072,ink=wood?timber:enamel;
  const p=(u,v,y=0)=>{
    const X=x+u*tx-v*tz,Z=z+u*tz+v*tx;
    return [X,c.at(X,Z)+y,Z];
  };
  for(const side of [-1,1]){
    const offset=side*(w*.5+size*.5),[X,y,Z]=p(offset,0);
    footprint(c,X,Z,tx,tz,size+.028,size+.028);
    const post=(u,v,d,tint)=>beam(c.b,[X,y+u,Z],[X,y+v,Z],d,d,tint);
    post(-.174,h,size,ink);post(h,h+.061,size+.038,wood?timber:zinc);
    if(main){
      post(-.13,.235,size+.147,stone);
      post(h+.061,h+.12,size*.726,iron);
      post(h+.12,h+.162,size*.471,cream);
    }
    const len=w*.5-.087;
    const end=offset+side*(main?.18:.08);
    panel(c,wood?17:main?12:2,ink,p(offset,.055),p(end,len),h-.091,.054);
    for(const level of [.155,h-.177])beam(c.b,p(offset,.055,level),p(end,len,level),.047,.055,ink);
    beam(c.b,p(end,len,.121),p(end,len,h-.133),.042,.043,ink);
    const [u,,v]=p((end+offset)/2,.5*len+.021);
    footprint(c,u,v,-tz,tx,len*.5,.074);
  }
}

function bench(c,[x,z,tx,tz]){
  const pt=(u,v)=>[x+tx*u-tz*v,z+tz*u+tx*v];
  const y=Math.max(c.at(...pt(-.72,0)),c.at(...pt(.72,0)),c.at(x,z))+.424;
  const seat=(u,d,h=0)=>{const [x,z]=pt(u,d);return[x,y+h,z]};
  for(const s of [-.687,.687]){
    for(const d of [-.165,.165]){
      const [a,v]=pt(s,d);
      beam(c.b,[a,c.at(a,v)-.16,v],seat(s,d),.055,.058,iron);
    }
    beam(c.b,seat(s,-.216,-.062),seat(s,.216,-.062),.067,.052,iron);
    beam(c.b,seat(s,-.187),seat(s,-.275,.459),.05,.046,iron);
  }
  for(let i=0;i<4;i++){
    const d=i*.106-.159;
    beam(c.b,seat(-.89,d),seat(.89,d),.094,.048,slats[i]);
  }
  for(let i=0;i<2;i++){
    const h=.245+i*.137,d=-.168-.23*h;
    beam(c.b,seat(-.89,d,h),seat(.89,d,h),.043,.114,slats[3-i]);
  }
  footprint(c,x,z,tx,tz,.881,.247,-.032);
}

export function cemeteries(ground,scene,{Triangles,collision,texture}){
  const at=(x,z)=>ground.heightAt(x,z),m=materials(texture);
  const layer=new T.Group();layer.name='Кладбища и братская могила';scene.add(layer);
  const batch=()=>({b:new Triangles(),print:new Triangles()});
  function assemble(buffers,label){
    const group=new T.Group();group.name=label;
    for(const k of Object.keys(m)){
      const b=buffers[k];
      if(!b?.position.length)continue;
      const mesh=b.mesh(m[k]);mesh.name=label+' · '+k;mesh.castShadow=k==='b';
      group.add(mesh);
    }
    return group;
  }
  for(const site of survey){
    const c={...batch(),street:new Triangles(),loose:new Triangles(),at,collision};
    for(const path of site.paths)walk(c,...path);
    for(const run of site.fences)fence(c,...run);
    for(const g of site.gates)gate(c,g,site.wooded);
    for(const point of site.benches)bench(c,point);
    if(site.id==='52950557'){warMemorial(c);parking(c)}
    if(site.id==='52950559')northMemorial(c);
    yardFinish(c.street,'asphalt');yardFinish(c.loose,'sand');
    layer.add(assemble(c,site.title));
  }
  const cells=blocks(survey,collision);
  function make(cell,level){
    const buffers=batch();
    buildRows(cell,buffers,at,level);
    return assemble(buffers,'Участки кладбища');
  }
  // Native packing already selects triangles by distance. Stream one
  // complete cell at a time and let the export release each group.
  if(globalThis.bakeMode&&globalThis.jobs){
    globalThis.jobs.push(function* burialPlots(){
      for(const cell of cells)yield make(cell,2);
    });
    return ()=>{};
  }
  return (x,z,y=at(x,z))=>{
    const lift=Math.max(0,y-at(x,z));
    for(const cell of cells){
      const d=(x-cell.x)**2+(z-cell.z)**2+lift*lift;
      const level=d<(cell.level===2?111:95)**2?2:d<(cell.level===1?250:223)**2?1:d<917**2?0:-1;
      if(level===cell.level)continue;
      if(cell.group){
        for(const mesh of cell.group.children)mesh.geometry.dispose();
        layer.remove(cell.group);cell.group=null;
      }
      cell.level=level;
      if(level>=0){
        cell.group=make(cell,level);layer.add(cell.group);
      }
    }
  };
}
