// Settlement approaches in the 1960s. Preserve the shared road and level
// crossings, use the surveyed axis also for placing old furniture and stops.
import * as THREE from 'three';
import {beam} from './plant.js';
import {streetPoint} from './ne_roads.js';
import {basis,sketch,tint} from './peak_life_mesh.js';
import {resident,transport,bicycle} from './peak_life_models.js';
import {plan,building,firewood,waitingRoom,line,fence} from './peak_street_wood.js';
import {signs} from './peak_street_signs.js';

const bearing=(u,v)=>Math.atan2(u,-v)*180/Math.PI;
function frame(x,z,yaw) {
  const p=basis([x,0,z],yaw);
  return {x,z,yaw,point(q=0,s=0) {
    const [x,,z]=p(s,q);
    return [x,z];
  }};
}
function axis(name,x,z) {
  return (ds=0)=>{
    const p=streetPoint(name,x,z,ds);
    return frame(p.x,p.z,bearing(p.u,p.v));
  };
}
const westFork=axis('trunk',8010.53,-9357);
const eastFork=axis('trunk',8199.34,-9263.42);
const approach=axis('approach',8010.53,-9357);
const skRoad=frame(8183.15,-9134.28,bearing(391.85,506.28));
const southern=axis('west',9981,-6878);
const pol=axis('west',11959.14,-5630.17);
const eastPol=axis('main',13334,-5519);
const vse=axis('main',15000,-6300);
const siding=axis('main',14984.25,-7200.13);
const station=axis('main',14681,-7532);
const junction=axis('main',15227.52,-6377.11);
const central=axis('central',15485,-3108);

const structures=[
  {x:11777,z:-5709,yaw:128,a:3.95,b:5.02,h:3.35,style:'garage'},
  {x:14340,z:-7491,yaw:34,a:3.1,b:3.35,h:2.91,style:'store'},
  {x:14398,z:-7526,yaw:165,a:3.58,b:4.35,h:2.97,style:'cabin'},
  {x:14405,z:-7498,yaw:348,a:3.25,b:2.83,h:2.56,style:'shed'}
];
const stop=pol(-48),shelter=basis([stop.x,0,stop.z],stop.yaw);
export const footprints=[
  plan(shelter,-2.2,2.2,-11.25,-8.55),
  ...structures.map(({x,z,yaw,a,b})=>plan(basis([x,0,z],yaw),-a,a,-b,b))
];

// Only shave the steepest three yard pads, all away from the public
// road. Keep the shoreline structure and the existing bank unmodified.
export function grades(ground) {
  return structures.filter(o=>o.style!=='store').map(({x,z,yaw,a,b})=>{
    const h=ground.heightAt(x,z),u=Math.sin(yaw*Math.PI/180),v=Math.cos(yaw*Math.PI/180);
    const size=Math.hypot(a,b)+9;
    return {bounds:[x-size,z-size,x+size,z+size],spacing:1.55,gradeGround(X,Z,natural) {
      const dx=X-x,dz=Z-z;
      const d=Math.hypot(Math.max(0,Math.abs(dx*u-dz*v)-a),Math.max(0,Math.abs(dx*v+dz*u)-b));
      if(d>=8.5)return;
      const t=Math.max(0,(d-1.5)/7),weight=.77*(1-t*t*(3-2*t));
      return {y:natural+(h-natural)*weight,distance:d,weight};
    }};
  });
}

// The north lane connects to the old track that still runs west of Спорта.
// Keep cart ruts clear of the thresholds and of the wet bank of the pond.
const lanes=[
  [2.70,[approach(195).point(3.2),approach(195).point(11.5),[8103,-9169],[8093,-9160],[8071,-9156]]],
  [3.23,[pol(-112).point(-3.22),[11842,-5651],[11824,-5664],[11805,-5682],[11789.4,-5698.8],[11784.2,-5705.8]]],
  [3.04,[[14465,-7626.54],[14458,-7609],[14429,-7578],[14414,-7557],[14411,-7534],[14410,-7521],
    [14405,-7514],[14386,-7510],[14355,-7505],[14348,-7503],[14342.6,-7496.7]]],
  [1.26,[[14396.58,-7519.53],[14397.82,-7512.43],[14402,-7508],[14403.68,-7503.76]]],
  [1.14,[[14348,-7503],[14338,-7503.3],[14332,-7500.24],[14324.9,-7490.4],[14321,-7489.72],
    [14316.24,-7494.55],[14313.55,-7495.03]]]
];
export const mapRoads=lanes.map(([w,path])=>['path',w,'',false,false,path.flat()]);
const opening=(x,z,yaw,a,b,l,r)=>plan(basis([x,0,z],yaw),a,b,l,r);
const edge=(f,s,t,q,r)=>opening(f.x,f.z,f.yaw,s,t,q,r);
export const clearings=[
  [[7957,-9197],[8081,-9212],[8141,-9132],[8072,-9087],[7946,-9106]],
  edge(approach(137),-117,142,-11,14),edge(skRoad,-4,625,-18,14),
  edge(westFork(),-70,30,-10,11),edge(eastFork(),-22,91,-11,11),
  edge(southern(90),-41,57,-13,10),edge(pol(-70),-55,88,-11,12),
  edge(eastPol(),-21,46,-12,9),
  [[11747,-5723],[11791,-5733],[11821,-5704],[11806,-5665],[11752,-5680]],
  edge(stop,-20,22,-15.4,-5),
  edge(vse(),-45,46,-11,13),edge(station(),-9,18,-11,11),
  edge(station(182),-28,47,-10,9),edge(central(),-57,35,-11,15),
  [[14314,-7506],[14335,-7516],[14373,-7517],[14390,-7541],[14413,-7544],[14425,-7519],
    [14415,-7475],[14381,-7467],[14332,-7477],[14316,-7482]]
];

// A few rows of the orchard marked on the Soviet plan, the roadside birches,
// and small trees around the buildings. Locations outside the forest mask are
// shared by the two dates, with no overlap with the lanes above.
export const trees=[];
for(let j=0;j<6;j++)for(let i=0;i<8;i++) {
  const x=7990+i*14+(j%2)*1.9,z=-9190+j*14;
  if(x>8068&&j<4)continue;
  const k=j*8+i;
  trees.push([x,z,4.14+k%5*.48,5,k%6]);
}
for(let i=0;i<7;i++)trees.push([...skRoad.point(-12,355+i*40),7.8+(i%4)*.85,2,i%6]);
for(const [x,z,h,k]of [[11753,-5714,10,2],[11757,-5719,8,0],[11769,-5690,6,5],[11766,-5692,2,6],
  [11808,-5701,9,2],[11810,-5697,6,0],[14329,-7482,7,2],[14330,-7486,4.8,0],[14346,-7481,3.8,5],
  [14361,-7490,8,2],[14383,-7503,5.6,5],[14387,-7523,8,2],[14389,-7531,7,0],[14414,-7500,4.2,5],
  [14400,-7488,8.8,2],[14406,-7485,1.7,6],[14409,-7487,5.7,0],[14411,-7488,2.6,5]])
  trees.push([x,z,h,k,trees.length%6]);

function context(ground,scene,{Triangles,texture,collision}) {
  const tiles=new Map();
  const plain=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
  function tile(x,z,material=plain) {
    const key=[Math.floor(x/440),Math.floor(z/440),material.id].join('/');
    if(!tiles.has(key))tiles.set(key,{batch:new Triangles(),material});
    return tiles.get(key).batch;
  }
  const height=(x,z)=>ground.heightAt(x,z);
  const floor=(x,z,h=0)=>[x,height(x,z)+h,z];
  function block(x,z,d) {
    collision.insert([[[x-d,z-d],[x+d,z-d],[x+d,z+d],[x-d,z+d]]]);
  }
  function finish() {
    for(const {batch,material} of tiles.values())if(batch.position.length) {
      const mesh=batch.mesh(material);
      mesh.name='Въезды в посёлки · 1960-е';
      mesh.castShadow=true;
      scene.add(mesh);
    }
  }
  const ctx={tile,texture,collision,height,floor,block,finish};
  ctx.plate=signs(ctx);
  return ctx;
}

function path(ctx,w,points) {
  // One shared cross-section at each bend. Draw compacted earth only
  // slightly above the final terrain, with darker strips at wheel spacing.
  const route=[];
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z;
    const n=Math.ceil(Math.hypot(dx,dz)/1.08);
    for(let j=0;j<n;j++)route.push([x+j*dx/n,z+j*dz/n]);
  }
  route.push(points.at(-1));
  const rows=w>1.7?[-.5,-.419,-.342,-.201,.201,.342,.419,.5]:[-.5,-.38,.38,.5];
  const bank='#857756',sand='#ad9b7a',wheel='#88765c',grass='#929064';
  const colours=w>1.7?[bank,sand,wheel,grass,wheel,sand,bank]:[bank,sand,bank];
  let prev;
  for(let i=0;i<route.length;i++) {
    const [x,z]=route[i],a=route[Math.max(0,i-1)],b=route[Math.min(route.length-1,i+1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
    const section=rows.map((q,j)=>{
      const d=q*w+(j===0||j===rows.length-1?.034*Math.sin(i*2.8+j):0);
      return ctx.floor(x-d*dz/n,z+d*dx/n,Math.abs(q)===.5?.009:.047);
    });
    if(prev) {
      const batch=ctx.tile(x,z);
      for(let k=0;k<rows.length-1;k++)
        batch.quad(prev[k],prev[k+1],section[k+1],section[k],tint(colours[k]));
    }
    prev=section;
  }
}

// A positive q is the right shoulder on the outward leg. Drivers on the
// opposite carriageway read signs facing the reverse direction.
function board(c,f,key,q,width,h=1.80,angle=0) {
  const [x,z]=f.point(q);
  c.plate(key,c.floor(x,z,h),f.yaw+(q<0?180:0)+angle,width);
}
function post(c,f,q) {
  const [x,z]=f.point(q),batch=c.tile(x,z);
  const {box,loft}=sketch(batch,c.floor(x,z),f.yaw);
  box(-.076,.076,-.076,.076,-.16,.82,'#d8d3b9');
  box(-.077,.077,-.077,.077,.57,.74,'#3c3930');
  loft([[.076,.82],[.053,.924]].map(([a,h])=>[[-a,-a,h],[a,-a,h],[a,a,h],[-a,a,h]]),'#d8d3b9');
  c.block(x,z,.08);
}
function person(c,at,yaw,type,seed,h=0) {
  resident(c.tile(...at),c.floor(...at,h),yaw,type,seed);
}
function vehicle(c,at,yaw,type,seed,h) {
  const floor=(x,z)=>c.height(x,z)+h;
  const ring=transport(c.tile(...at),c.floor(...at,h),yaw,type,seed,floor);
  c.collision.insert([ring]);
}
const pole=(f,q,lamp=0)=>[...f.point(q),f.yaw,lamp];
const stake=(f,q,s,lamp=0)=>[...f.point(q,s),f.yaw,lamp];

function skalny(c) {
  // The old NW road continued into Скальный. No period bus route is
  // assigned to the present-day bypass through the forest to the east.
  board(c,westFork(-48),'skalR',7.46,3.31);
  board(c,eastFork(31),'skalL',-7.72,3.31);
  for(const s of [-21,0,19,39])post(c,approach(s+44),5.21);
  for(const s of [62,79,102,139])post(c,approach(s),-5.02);
  const before=frame(...skRoad.point(0,564),skRoad.yaw);
  board(c,before,'skal',5.93,3.46,1.76);
  for(const s of [-28,-14,16,31])for(const q of [-5.1,5.1])
    post(c,frame(...before.point(0,s),before.yaw),q);
  // Field road and fruit trees by the western fork.
  fence(c,[[7958,-9198],[8079,-9207],[8101,-9173]],1.02);
  fence(c,[[8106,-9165],[8131,-9133],[8094,-9101]],1.02);
  line(c,[...[40,83,129,171,218,263].map(d=>pole(approach(d),9.7)),
    ...Array.from({length:15},(_,i)=>stake(skRoad,9.7,22+40*i,i===14?-1:0))]);
  person(c,approach(195).point(15.9),51,'rider',2,.045);
  person(c,before.point(-4.55,-11.7),141,'woman',1,.025);
  person(c,before.point(-4.6,-10.6),141,'schoolboy',3,.026);
  // The southeast road is the older through route via Половинка.
  board(c,southern(94),'skal',-6.05,3.19,1.66);
  for(const s of [57,72,110,128])post(c,southern(s),-4.86);
  line(c,[61,102,146,189,228,269].map(s=>pole(southern(s),-10.37,s===61?1:0)));
}

function busStop(c,bridges) {
  const batch=c.tile(stop.x,stop.z),near=(s,q,h)=>c.floor(...stop.point(q,s),h);
  const xz=stop.point(-9.9);
  const dx=(x,z)=>(x-stop.x)*Math.sin(stop.yaw*Math.PI/180)-(z-stop.z)*Math.cos(stop.yaw*Math.PI/180);
  const dz=(x,z)=>(x-stop.x)*Math.cos(stop.yaw*Math.PI/180)+(z-stop.z)*Math.sin(stop.yaw*Math.PI/180);
  const pad=plan(shelter,-2.75,2.75,-11.66,-8.03);
  const y=Math.max(...pad.map(p=>c.height(...p)))+.066;
  // A short compacted pull-in and a timber platform, not a second traffic
  // lane. The old alignment and its grade are kept under the whole stop.
  for(let k=-17;k<20;k++) {
    const q=s=>-4.22-3.38*Math.max(0,Math.min(1,(s+17)/8,(20-s)/8));
    const r=s=>-4.22+.74*(q(s)+4.22);
    const a=near(k,-3.73,.093),b=near(k+1,-3.73,.093);
    const d=near(k,q(k),.068),e=near(k+1,q(k+1),.068);
    batch.quad(a,b,e,d,tint('#a69a80'));
    const p=near(k,r(k),.076),t=near(k+1,r(k+1),.076);
    const delta=s=>Math.min(1,(-q(s)-4.22)/3.4);
    batch.quad(p,t,near(k+1,r(k+1)+.39*delta(k+1),.084),near(k,r(k)+.39*delta(k),.084),tint('#897e69'));
    if(k>=-10&&k<12) {
      const a=near(k,-7.44,.089),b=near(k+1,-7.44,.089);
      const l=s=>-8.98-2.91*Math.max(0,Math.min(1,(6.2-Math.abs(s))/3.4));
      batch.quad(a,b,near(k+1,l(k+1),.095),near(k,l(k),.095),tint('#ad9f86'));
      beam(batch,near(k,-7.55,.072),near(k+1,-7.55,.072),.13,.152,tint('#514030'));
    }
  }
  const {box}=sketch(batch,[stop.x,y,stop.z],stop.yaw);
  const back=-11.66,front=-8.55,toe=-7.65;
  const fall=y-near(0,toe,.108)[1],count=Math.max(1,Math.ceil(fall/.16));
  const riser=fall/count,tread=(toe-front)/count;
  box(-2.76,2.76,back,front,-.65,-.048,'#574737');
  for(let k=0;k<17;k++) {
    const q=back+k*(front-back)/17;
    box(-2.76,2.76,q,q+(front-back)/17-.004,-.076,0,k%2?'#9f8866':'#96815f');
  }
  // Rise to the bench in shallow steps on the downhill side of the bay.
  for(let k=0;k<count;k++) {
    const q=front+k*tread,h=-riser*(k+1);
    box(-2.75,2.75,q,q+tread-.002,-.65,h-.05,'#655342');
    box(-2.79,2.79,q,q+tread+.015,h-.05,h,'#a18a68');
  }
  bridges.push({lift:0,contains:(x,z)=>Math.abs(x-stop.x)<4.25&&Math.abs(dx(x,z))<2.76&&
    dz(x,z)<toe&&dz(x,z)>back,heightAt:(x,z)=>y-riser*Math.max(0,Math.ceil((dz(x,z)-front)/tread))});
  waitingRoom(c,...xz,stop.yaw+90,y);
  const dot=t=>frame(...stop.point(0,t),stop.yaw);
  board(c,dot(4.16),'bus',-8.12,.546,2.17);
  board(c,dot(-7.5),'bus',5.31,.514,2.09);
  vehicle(c,stop.point(-5.77,8.4),stop.yaw+180,'bus',1,.082);
  person(c,stop.point(-8.01,6.51),156,'dame',1,.096);
  person(c,stop.point(-8.17,5.73),159,'passenger',6,.096);
  person(c,stop.point(-8.44,-4),116,'miner',2,.08);
  person(c,stop.point(-8.4,-4.97),100,'miner',5,.077);
  person(c,stop.point(5.21,-6.24),276,'shopper',1);
}

function polovinka(c,bridges) {
  board(c,pol(-17),'pol',6.27,3.39,1.73);
  board(c,eastPol(13),'pol',-5.92,3.36,1.74);
  for(const s of [-61,-47,-33,-8])post(c,pol(s),4.88);
  for(const d of [-20,-9,32,48])post(c,eastPol(d),-4.64);
  busStop(c,bridges);
  // The small detached square marked «гар.» stands west of the first row.
  fence(c,[[11808,-5684],[11802,-5702],[11783,-5723],[11763,-5721],[11758,-5697],[11781,-5685],[11795,-5680]],1.03);
  firewood(c,11775.2,-5699.1,123,2.74);
  vehicle(c,[11792.06,-5698.93],128,'truck',1,.047);
  person(c,[11790.19,-5696.32],24,'man',2,.03);
  person(c,[11788.85,-5696.49],70,'miner',6,.02);
  bicycle(c.tile(11772,-5700),c.floor(11772,-5700),117,2);
  const m=sketch(c.tile(11789,-5705),c.floor(11789,-5705),128);
  for(const q of [-.39,.39]) {
    m.rod([0,q,-.054],[0,q,.89],.297,q>0?'#815d47':'#59605d',10);
    for(const h of [.04,.279,.595,.864])m.rod([0,q,h],[0,q,h+.028],.311,'#453f3a',10);
  }
  c.collision.insert([plan(m.p,-.31,.31,-.72,.72)]);
  line(c,[-206,-161,-118,-76,-34].map(s=>pole(pol(s),9.66,s===-34?-1:0)));
}

function shore(c,bridges,water) {
  // The GGC symbols are on the clearing east of the water, with the first
  // structure kept on firm ground outside the shore grading strip.
  firewood(c,14391.54,-7525.9,75);
  firewood(c,14400.26,-7497.85,78,2.38);
  fence(c,[[14391.4,-7513.1],[14386.9,-7534.4],[14404,-7538],[14406.77,-7520.73]],1.01);
  fence(c,[[14391.4,-7513.1],[14396.14,-7514.46]],1.1,'#b09a79',true);
  fence(c,[[14399.05,-7515.23],[14406.77,-7520.73]],1.1,'#b09a79',true);
  fence(c,[[14349.1,-7499],[14346.51,-7483.72],[14334.14,-7484.25]],.91);
  line(c,[[14416,-7548,209],[14404.12,-7520.24,246,-1],[14372,-7501.7,251],[14332,-7495,259]]);
  person(c,[14398.04,-7515.38],134,'shopper',2,.044);
  person(c,[14346.08,-7499.24],241,'man',4,.043);
  bicycle(c.tile(14345,-7491),c.floor(14345.21,-7491.54),94,5);

  // Low boards for fetching water, carried on posts below the waterline.
  const x=14315.56,z=-7494.68,y=water+.373;
  const a=[x,z],b=[x-5.15,z],batch=c.tile(x,z);
  const {box,rod,p}=sketch(batch,[x,y,z],270);
  for(const q of [-.692,.692]) {
    box(-.011,5.152,q-.083,q+.083,-.25,-.063,'#523f2f');
    for(const s of [.24,2.47,4.96])rod([s,q,-1.84],[s,q,-.083],.098,'#67513a');
  }
  for(let i=0;i<25;i++)
    box(i*.206,i*.206+.197,-.912,.912,-.069,0,['#937a5b','#99836a','#9d886c','#907c5c'][i%4]);
  bridges.push({a,b,width:1.82,lift:0,contains:(x0,z0)=>x0<=x&&x0>=x-5.15&&Math.abs(z-z0)<.91,heightAt:()=>y});
  resident(batch,p(4.07,-.50),276,'woman',6);
  for(const s of [4.03,4.58]) {
    rod([s,.48,0],[s,.48,.257],.108,'#878679',9,.142);
    rod([s,.48,.257],[s,.48,.26],.132,'#333c3b',9);
    for(const q of [.345,.615])rod([s,q,.221],[s,.48,.394],.009,'#302e27',5);
  }
}

function vseEntrance(c) {
  board(c,vse(),'vse',5.90,3.62,1.76);
  for(const d of [-31,-19,14,28])post(c,vse(d),4.79);
  // The actual crossing gates and railway signal lamps are in ne_rail.
  board(c,siding(-70),'rail',4.75,.93,1.88);
  board(c,siding(180),'rail',-5.22,.94,1.86);
  board(c,station(-11.42),'station',5.14,2.62,1.87,-8);
  board(c,station(181),'vse',-6.12,3.65,1.76);
  for(const d of [143,158,195,211])post(c,station(d),-4.64);
  person(c,station(-8.24).point(4.1),31,'passenger',1,.037);
  person(c,station(-7.19).point(4.47),55,'dame',2,.026);
}
function centralEntrance(c) {
  board(c,junction(-23),'centralR',6.09,3.40,1.77);
  board(c,axis('central',15245,-6387)(2),'give',-4.6,.88,1.81);
  board(c,central(),'central',7.54,3.57,1.77);
  for(const s of [-31,-19,-9,13,24])post(c,central(s),4.35);
  // Continue the two existing wires at the first street lamp.
  const next=[15462,-3085.4,216];
  line(c,[...[-250,-210,-170,-130,-90,-50,-11].map(s=>pole(central(s),9.11,s===-11?-1:0)),next],
    [[15462+.37*.4,-3085.4-.92*.4,7.56],[15462-.37*.4,-3085.4+.92*.4,7.56]]);
  person(c,central(-7.3).point(3.58),214,'rider',6,.066);
  person(c,central(13.26).point(-4.23),225,'man',2,.02);
  vehicle(c,central(16.37).point(-5.60),central(16.37).yaw+183,'car',2,.012);
}

export function build(ground,scene,contextData) {
  const c=context(ground,scene,contextData),{bridges,data}=contextData;
  for(const [width,points]of lanes)path(c,width,points);
  for(const o of structures)building(c,o);
  skalny(c);
  polovinka(c,bridges);
  shore(c,bridges,data.nePonds?.find(p=>String(p[0])==='289938500')?.[1]??213.96);
  vseEntrance(c);
  centralEntrance(c);
  c.finish();
}

export const places=[
  {title:'Автобус у Половинки',subtitle:'Старая дорога · остановка по образцам 1960-х',
    x:11908.94,z:-5630.48,heading:27.6,pitch:-1.1,fov:55,walk:true,
    aliases:'Половинка ПАЗ 652 автобус деревянный навес Советская Скальный рейсовый'},
  {title:'Указатель на Скальный',subtitle:'Северный въезд · ряд берёз',
    x:8515.04,z:-8705.91,heading:151.1,pitch:.1,fov:52,walk:true,
    aliases:'Скальный въезд старая дорога указатель'},
  {title:'К старому гаражу',subtitle:'Половинка · двор на западной окраине',
    x:11797.62,z:-5686.31,heading:317,pitch:.7,fov:53,walk:true,
    aliases:'Половинка гараж деревянные ворота грузовик ГАЗ 51'},
  {title:'К станции от переезда',subtitle:'Всесвятская · поворот к вокзалу',
    x:14686.72,z:-7507.05,heading:11,pitch:-1,fov:55,walk:true,
    aliases:'Вокзал переезд Всесвятская Всесвятский улица Спорта железная дорога станция'},
  {title:'Поляна за прудом',subtitle:'Всесвятская · три дворовые постройки по топографической карте',
    x:14323.4,z:-7449.85,heading:30,pitch:-29,fov:56,fly:34,
    aliases:'Всесвятская Всесвятский пруд дом мостки сарай восточный берег'},
  {title:'Въезд в Центральный',subtitle:'Указатель у просёлка со стороны Всесвятской',
    x:15496.71,z:-3125.57,heading:214,pitch:-1,fov:53,walk:true,
    aliases:'Центральный подъезд к посёлку грунтовка указатель лес мастерские'}
];
