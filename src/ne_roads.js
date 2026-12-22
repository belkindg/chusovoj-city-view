// Roads east of Скальный. The axes and longitudinal sections are generated
// offline in tools/ne_roads.py. The same stations drive grading, the 2D map,
// verges, lane paint and all roadside furniture in the two viewers.
import * as THREE from 'three';
import plans from './ne_roads.json';
import { beam } from './plant.js';
import { signFactory } from './ne_roads_signs.js';
import { bridgeGrades, buildBridge } from './ne_roads_bridge.js';
export { prepare, trees } from './ne_roads_bridge.js';

const clamp = t => Math.max(0, Math.min(1,t));
const smooth = t => (t = clamp(t), t*t*(3-2*t));
const mix = (a,b,t) => a+(b-a)*t;
const distance = (p,q) => Math.hypot(q[0]-p[0],q[1]-p[1]);

// Positive transverse coordinates are to the right along the centre line.
function alignment(points) {
  const chain = [], nodes = [];
  let length = 0;
  for (let i=1; i<points.length; ++i) {
    const a=points[i-1], b=points[i], d=distance(a,b);
    const u=(b[0]-a[0])/d, v=(b[1]-a[1])/d;
    chain.push({a,b,u,v,d,s:length});
    length+=d;
  }
  for (let i=0; i<points.length; ++i) {
    const a=chain[i-1]??chain[0], b=chain[i]??chain.at(-1);
    const den=1+a.u*b.u+a.v*b.v;
    nodes.push({x:points[i][0],z:points[i][1],s:chain[i]?.s??length,
      nx:-(a.v+b.v)/den,nz:(a.u+b.u)/den});
  }
  function closest(x,z) {
    let best=Infinity, station=0;
    for (const {a,u,v,d,s} of chain) {
      const dx=x-a[0], dz=z-a[1], n=d*clamp((dx*u+dz*v)/d);
      const ds=(dx-u*n)**2+(dz-v*n)**2;
      if(ds<best){best=ds;station=s+n;}
    }
    return station;
  }
  function at(s) {
    let i=0,j=chain.length;
    while (j-i>1) {
      const k=(i+j)>>1;
      if(chain[k].s<=s)i=k; else j=k;
    }
    const g=chain[i],a=nodes[i],b=nodes[i+1],t=(s-g.s)/g.d;
    return {s,x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),h:mix(g.a[2],g.b[2],t),
      nx:mix(a.nx,b.nx,t),nz:mix(a.nz,b.nz,t),u:g.u,v:g.v};
  }
  return {chain,nodes,length,closest,at};
}

const routes = Object.fromEntries(Object.entries(plans).map(([k,v])=>[k,alignment(v)]));
const {trunk, west, main, central, plant, mine, link, utility, cross, loop, north, approach, ramp, spur}=routes;
const vector = (p,q=0,t=0) => [p.x+p.nx*q+p.u*t, p.z+p.nz*q+p.v*t];
const junction = trunk.closest(14348.41,-8997.49);
const zebra = trunk.closest(14368.75,-9005.56);
const stop = trunk.closest(14522,-9087);
const seam = trunk.closest(12050,-8851.7);
const soviet = west.closest(11959.14,-5630.17);
const sports = main.closest(15256.47,-6506.23);
const station = main.closest(15152.95,-7126.69);
const crossing = main.closest(14984.25,-7200.13);
const underpass = link.closest(12339.36,-4922.97);
const channel = link.at(underpass);
const SHELTER = trunk.at(stop);

// Reuse the same surveyed axes for the earlier roadside furniture. Neither
// the centre lines nor the longitudinal grades depend on the selected year.
export function streetPoint(name,x,z,offset=0) {
  const road=routes[name];
  return road.at(road.closest(x,z)+offset);
}

// Texture profile, paved width, shoulder, horizontal grading interval in the
// DEM and width of the blended slope. Village streets have a tighter corridor.
const types = {
  trunk: ['highway',8.35,1.85,4.5,23],
  approach: ['road',7,1.08,3,15],
  ramp: ['road',7,1.04,3,15],
  spur: ['road',4.5,.88,3,12],
  west: ['road',5.5,.85,4.5,15],
  main: ['road',6.2,.85,4.5,16],
  central: ['gravel',5.8,.85,4.5,16],
  plant: ['gravel',6.2,.85,4.5,16],
  mine: ['gravel',5,.85,4.5,15],
  link: ['gravel',5,.85,4.5,15],
  loop: ['earth',3.8,.58,6,17],
  utility: ['earth',4.4,.65,6,16],
  cross: ['earth',3.7,.56,6,15],
  forest: ['track',2.9,.4,6,12],
  creek: ['track',2.9,.4,6,12],
  north: ['track',3.35,.48,6,12]
};
for (const [key,road] of Object.entries(routes)) {
  const [kind,width,verge,grid,extent] = types[key];
  Object.assign(road,{key,kind,width,verge,grid,extent});
}
function radius(road,s) {
  if (road===west)return 2.75+.75*smooth((soviet+18-s)/55);
  if (road===main&&s>sports-5&&s<station+5)
    return 3.1-.10*smooth(Math.min(s-sports+5,station+5-s)*.1);
  if (road===trunk)return 4.175+.575*smooth((seam+32-s)/80);
  return road.width/2;
}
const inTown=(road,s)=>(road===west&&s>soviet-35)||
  (road===main&&s>2100&&s<crossing+60)||
  (road===central&&(s<520||s>road.length-240))||
  (road===link&&s>road.length-150);

// Only add the missing parts to the map. The old tile already includes the
// western approach and the first hundred metres of Советская.
export const mapRoads=[];
function outline(road,from,to,kind,width,name='') {
  const points=[road.at(from),...road.nodes.filter(p=>p.s>from+.1&&p.s<to-.1),road.at(to)];
  const line=[];
  for (let i=0; i<points.length; i++) {
    const a=points[i-1],b=points[i],c=points[i+1];
    if (a&&c&&Math.abs((b.x-a.x)*(c.z-b.z)-(c.x-b.x)*(b.z-a.z))<.03*(c.s-a.s))continue;
    line.push(+b.x.toFixed(2),+b.z.toFixed(2));
  }
  mapRoads.push([kind,width,name,false,false,line]);
}
outline(trunk,seam,trunk.length,'avenue',9.5,'57К-0010');
outline(west,west.closest(12050,-5576.8),west.length,'street',5.5,'Советская улица');
outline(main,0,sports,'street',6.2);
outline(main,sports,station,'street',6,'улица Спорта');
outline(main,station,main.length,'street',6.2);
for (const road of Object.values(routes))if(![west,main,trunk,approach,ramp,spur].includes(road))
  outline(road,0,road.length,road.kind==='gravel'?'street':'path',road.width);

// Use local ribbons so the forest index never queries an entire winding road.
export const clearings=[];
for(const road of Object.values(routes)){
  const pad=road===trunk?12.5:road.kind==='track'?4.1:road.kind==='earth'?5.4:7.7;
  for (let i=0;i<road.nodes.length-1;i+=8) {
    const span=road.nodes.slice(i,i+9);
    clearings.push([...span.map(p=>vector(p,-pad)),...span.reverse().map(p=>vector(p,pad))]);
  }
}
function cut(road,s,a,b,c,d) {
  const p=road.at(s);
  clearings.push([vector(p,c,a),vector(p,c,b),vector(p,d,b),vector(p,d,a)]);
}
cut(trunk,stop,-60,60,-19,-2);
cut(trunk,junction,-48,48,-21,22);
cut(main,main.closest(14606.67,-6205.04),-33,31,0,24);
cut(main,main.closest(15227.52,-6377.11),-24,21,0,20);

// Preserve a circular culvert under the forest road south of Половинка. Water
// arrives from the SE. This local section also covers both concrete headwalls.
const culvert = {
  bounds:[channel.x-17,channel.z-17,channel.x+17,channel.z+17],spacing:1.5,
  gradeGround(x,z,y) {
    const dx=x-channel.x,dz=z-channel.z;
    const a=dx*channel.u+dz*channel.v,q=dx*channel.nx+dz*channel.nz;
    const side=Math.abs(q), along=Math.abs(a);
    if (side>10||along>11)return;
    const strip=smooth((11-along)/7);
    const channelDistance=Math.abs(a+.118*q);
    const bed=168.19+q*.015+Math.min(0,q+4.6)*.027;
    const height=mix(170.1,bed,smooth((side-2.5)/2))
              +smooth((channelDistance-1.05)/2.7)*1.3*smooth((side-2.5)/2);
    const normal=link.at(underpass+a).h;
    return {y:mix(mix(y,normal,smooth((10-side)/4)),height,strip),weight:1,distance:-.95};
  }
};

export function grades() {
  const sections=[culvert,...bridgeGrades()];
  for (const road of Object.values(routes)) {
    const {chain,grid,extent}=road;
    for (let i=0;i<chain.length;i+=5) {
      const seg=chain.slice(i,i+5),first=seg[0],last=seg.at(-1);
      const town=inTown(road,(first.s+last.s+last.d)/2);
      const bay=road===trunk&&first.s<stop+80&&last.s+last.d>stop-80;
      const r=bay?32:town?12:extent;
      const points=[first.a,...seg.map(p=>p.b)],xx=points.map(p=>p[0]),zz=points.map(p=>p[1]);
      const bounds=[Math.min(...xx)-r,Math.min(...zz)-r,Math.max(...xx)+r,Math.max(...zz)+r];
      sections.push({bounds,spacing:town||bay?3:grid,gradeGround(x,z,y){
        if(x<bounds[0]||z<bounds[1]||x>bounds[2]||z>bounds[3])return;
        let best=r*r,h,s,offset;
        for (const e of seg) {
          const dx=x-e.a[0],dz=z-e.a[1],t=clamp((dx*e.u+dz*e.v)/e.d);
          const d=(dx-e.u*t*e.d)**2+(dz-e.v*t*e.d)**2;
          if(d>=best)continue;
          best=d;h=mix(e.a[2],e.b[2],t);s=e.s+t*e.d;offset=dz*e.u-dx*e.v;
        }
        if(h===undefined)return;
        const distance=Math.sqrt(best);
        const flat=radius(road,s)+(town?3.2:grid===6?5.5:4.6);
        const extra=bay&&offset<0?10*smooth((73-Math.abs(s-stop))/37):0;
        const edge=town?12:extent;
        if(distance>=edge+extra)return;
        const weight=smooth((edge+extra-distance)/(edge-flat));
        // Shallow grass drains along the highway except in the approach
        // aprons. Their rounded profile is carried by the same terrain mesh.
        if(road===trunk&&!bay&&Math.abs(s-junction)>42&&Math.abs(s-railTurn)>32&&
            (s<leftTurn-48||s>eastTurn+52)) {
          const drain=(distance-flat-1.65)/2.35;
          h-=.54*Math.exp(-drain*drain);
        }
        // Signed centre-line priority keeps the deck continuous across nearby
        // house terraces. Rail pads retain precedence in their own corridor.
        return {y:mix(y,h,weight),weight,distance:distance<flat ?
          .85*(distance/flat-1) : Math.max(0,distance-flat-extra)};
      }});
    }
  }
  return sections;
}

const tint = value=>new THREE.Color(value);
const paints = {
  highway:tint(0x838383), road:tint(0x727575), gravel:tint(0xb3a890),
  earth:tint(0xaaa189), track:tint(0xafa384),
  verge:tint(0xaaa28d), bank:tint(0x93896d), stripe:tint(0xe3dfcd)
};
const plain = new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});

// The transverse shading models the polished tracks on the highway, loose
// aggregate between wheel paths on the haul roads and grassy forest tracks.
function roadMaterial(texture,kind) {
  const asphalt=kind==='highway'||kind==='road';
  const pairs=kind==='highway'||kind==='road'||kind==='gravel';
  const map=texture((ctx,size)=>{
    let seed=2723;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const pixels=ctx.createImageData(size,size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const t=y/size*Math.PI*2;
      const p=x/size+.007*Math.sin(t)+.004*Math.cos(3*t);
      const line=Math.min(...(pairs?[.13,.36,.64,.87]:[.25,.75]).map(k=>Math.abs(p-k)));
      const tread=Math.exp(-(line*line)*(pairs?320:120));
      const grass=kind==='track'?Math.max(0,1-5*Math.abs(p-.5)):0;
      const shade=(asphalt?241-9*tread:223+26*tread)+(random()-.5)*(asphalt?34:56)
        +4*Math.sin(p*127+t)+3*Math.cos(p*45-2*t);
      const i=4*(y*size+x);
      pixels.data[i]=shade-57*grass;
      pixels.data[i+1]=shade-36*grass;
      pixels.data[i+2]=shade-72*grass;
      pixels.data[i+3]=255;
    }
    ctx.putImageData(pixels,0,0);
  },256);
  return new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map});
}

function batches(scene,Triangles) {
  const tiles=new Map();
  return {
    at(point,mat=plain) {
      const key=mat.id+'_'+Math.floor(point.x/480)+'_'+Math.floor(point.z/480);
      if (!tiles.has(key)) tiles.set(key,{mat,batch:new Triangles()});
      return tiles.get(key).batch;
    },
    finish() {
      for(const {batch,mat} of tiles.values())if(batch.position.length) {
        const mesh=batch.mesh(mat);
        mesh.name='Скальный — Всесвятская • дороги';
        scene.add(mesh);
      }
    }
  };
}

const deck = (ground,x,z,h) => [x,ground.heightAt(x,z)+h,z];
const surface = (ground,p,q,h,t=0) => deck(ground,...vector(p,q,t),h);
const shifted = (a,dy) => [a[0],a[1]+dy,a[2]];
const between = (a,b,t) => [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const leftTurn=trunk.closest(8010.5,-9357), eastTurn=trunk.closest(8199,-9263);
const railTurn=trunk.closest(9065.03,-9170.73);
const opposite=trunk.closest(14340.67,-8994.41);
const turnPlant=main.closest(14606.67,-6205.04);
const turnCentral=main.closest(15227.52,-6377.11);
const turnUtility=central.closest(16464.9,-3735.6);
const turnCross=central.closest(16046.1,-4850.32);
const branchCross=utility.closest(15157.53,-3885.60);


// Additional width on the north side of 57К-0010 for the one-sided bus bay.
// The opposing stop has only a sign and a short gravel pull-off.
function bay(s) {return 3.55*clamp((s-stop+48)/29)*clamp((stop+45-s)/26);}
function section(road,p,ground) {
  const {s}=p,r=radius(road,s), high=road===trunk;
  const minor=road.kind==='track'||road.kind==='earth';
  const end=road===west||high?smooth(s/24):(road===approach||road===spur)?smooth((road.length-s)/18):1;
  const raised=minor?.106:.155;
  const start=road===approach?.108+.047*smooth((s-15)/30):raised;
  const lift=mix(.064,start,end);
  const roll=minor?.024:high?.051:.035;
  const mid=surface(ground,p,0,lift);
  const support=road===link?smooth((8-Math.abs(s-underpass))/3):0;
  if(support)mid[1]=mix(mid[1],p.h+lift,support);
  const sides=[];
  for(const sign of [-1,1]) {
    const q=r*sign, widen=high&&sign<0?bay(s):0;
    const edge=surface(ground,p,q,lift-roll);
    const foot=widen?surface(ground,p,q-widen,lift-roll-.026):edge;
    const margin=high&&sign>0?1.9*smooth((47-Math.abs(s-stop))/25):0;
    let taper=1;
    if(high&&sign>0) {
      const fork=s-leftTurn;
      if(fork>-6&&fork<53)taper=smooth(Math.max(-fork/6,(fork-36)/17));
      if(s>eastTurn-15&&s<eastTurn+4||Math.abs(s-railTurn)<4)taper=0;
    }else if(road===approach&&sign<0)taper=smooth((s-38)/13);
    const width=Math.max(.01,road.verge*taper)+margin+(minor?.16*Math.sin(s*.22):0);
    const verge=surface(ground,p,(r+widen+width)*sign,minor?.038:.066);
    const rim=surface(ground,p,(r+widen+width+.28)*sign,-.07);
    if(support) {
      edge[1]=mix(edge[1],p.h+lift-roll,support);
      verge[1]=mix(verge[1],p.h+.052,support);
      rim[1]=mix(rim[1],p.h+.012,support);
    }
    sides.push({edge,foot,verge,rim,widen});
  }
  return {p,s,r,mid,sides};
}

function onDeck({sides,mid,r},q,h=.013) {
  return shifted(between(mid,sides[q<0?0:1].edge,Math.abs(q)/r),h);
}
function lineMark(batch,a,b,q,width,a0=0,b0=1) {
  const f=(side,t)=>between(onDeck(a,q+side*width),onDeck(b,q+side*width),t);
  batch.quad(f(-.5,a0),f(.5,a0),f(.5,b0),f(-.5,b0),paints.stripe);
}
function dashed(batch,a,b,q,width,length,period) {
  for(let k=Math.floor(a.s/period)*period;k<b.s;k+=period) {
    const from=clamp((k-a.s)/(b.s-a.s)), to=clamp((k+length-a.s)/(b.s-a.s));
    if(to>from)lineMark(batch,a,b,q,width,from,to);
  }
}
function markings(batch,a,b) {
  const s=(a.s+b.s)/2;
  const right=(s>leftTurn-6&&s<leftTurn+53)||Math.abs(s-eastTurn)<17||
    Math.abs(s-railTurn)<17||Math.abs(s-junction)<18;
  const left=Math.abs(s-opposite)<12;
  if(Math.abs(s-zebra)<2.1) {
    for(let n=0;n<8;n++)lineMark(batch,a,b,(n-3.5)*.94,.50);
    return;
  }
  if (s<22)return;
  if(right)dashed(batch,a,b,3.70,.12,.58,1.14);else lineMark(batch,a,b,3.70,.12);
  if(left)dashed(batch,a,b,-3.70,.12,.58,1.14);else lineMark(batch,a,b,-3.70,.12);
  if(Math.abs(s-stop)<48)dashed(batch,a,b,-3.96,.105,3.2,4.2);
  if(right||left)dashed(batch,a,b,0,.124,.60,1.20);
  else if(Math.abs(s-junction)<308 || Math.abs(s-railTurn)<150 ||
      (s>leftTurn-165 && s<eastTurn+140) || (s>5650&&s<6500))
    lineMark(batch,a,b,0,.126);
  else dashed(batch,a,b,0,.119,3.25,12);
}

function renderRoad(road,ground,tile,material,paintTile) {
  const high=road===trunk;
  const minor=road.kind==='earth'||road.kind==='track';
  const marks=high?[zebra-2.1,zebra+2.1,stop-48,stop-19,stop+19,stop+45]:[];
  const step=minor?5.3:high?4.45:3.9;
  let a;
  function sample(s) {
    const p=road.at(s);
    // Round the original sparse OSM chords at the fast junction. Average
    // only the bend itself. The straight legs keep the surveyed control points.
    if(high&&s>leftTurn-45&&s<eastTurn+50) {
      let x=0,z=0,dx=0,dz=0;
      for(let i=-5;i<=5;i++) {
        const q=road.at(s+i*2.25);
        x+=q.x;z+=q.z;dx+=q.u;dz+=q.v;
      }
      const n=Math.hypot(dx,dz);
      p.x=x/11;p.z=z/11;p.nx=-dz/n;p.nz=dx/n;
    }
    const b=section(road,p,ground);
    if(a&&s>a.s+.01) {
      const top=tile.at(a.p,material),side=tile.at(a.p);
      const textureCoord=(u,v)=>[u,v/9];
      for(let i=0;i<2;++i) {
        const l=a.sides[i], r=b.sides[i];
        const start=i===0?l.edge:a.mid,end=i===0?a.mid:l.edge;
        const start2=i===0?r.edge:b.mid,end2=i===0?b.mid:r.edge;
        top.quad(start,end,end2,start2,paints[road.kind],
          [textureCoord(i*.5,a.s),textureCoord((i+1)*.5,a.s),
           textureCoord((i+1)*.5,b.s),textureCoord(i*.5,b.s)]);
        if(l.widen||r.widen)
          side.quad(l.foot,l.edge,r.edge,r.foot,paints.road);
        const shoulder=minor?paints.bank:paints.verge;
        const uv=[textureCoord(.01,a.s),textureCoord(.23,a.s),textureCoord(.23,b.s),textureCoord(.01,b.s)];
        if(i)top.quad(l.foot,l.verge,r.verge,r.foot,shoulder,uv);
        else top.quad(l.verge,l.foot,r.foot,r.verge,shoulder,uv);
        if(!minor) {
          if(i)side.quad(l.verge,l.rim,r.rim,r.verge,paints.bank);
          else side.quad(l.rim,l.verge,r.verge,r.rim,paints.bank);
        }
      }
      if(high)markings(paintTile.at(a.p),a,b);
    }
    a=b;
  }
  sample(0);
  for(const e of road.chain) {
    const n=Math.ceil(e.d/step);
    for(let i=1;i<=n;i++) {
      const s=e.s+e.d*i/n;
      for(const cut of marks)if(cut>a.s+.01&&cut<s-.01)sample(cut);
      sample(s);
    }
  }
}

// Round off each corner of a turnout independently. Both tangent points are
// found from its actual road bearings, including the skew forest crossings.
function fillet(ground,tile,p,a,b,r1,r2,r,tone) {
  const det=a.u*b.v-a.v*b.u;
  if(Math.abs(det)<.18)return;
  const side=Math.sign(det);
  const q1=[-a.v*r1*side,a.u*r1*side],q2=[b.v*r2*side,-b.u*r2*side];
  const t=((q2[0]-q1[0])*b.v-(q2[1]-q1[1])*b.u)/det;
  const cx=p.x+q1[0]+t*a.u,cz=p.z+q1[1]+t*a.v;
  const x0=cx+a.u*r,z0=cz+a.v*r,x1=cx+b.u*r,z1=cz+b.v*r;
  const batch=tile.at(p);
  const inner=[cx-.42*(a.u+b.u),cz-.42*(a.v+b.v)];
  const arc=(k,m)=>{
    const x=inner[0]+m*((1-k)**2*x0+2*k*(1-k)*cx+k*k*x1-inner[0]);
    const z=inner[1]+m*((1-k)**2*z0+2*k*(1-k)*cz+k*k*z1-inner[1]);
    return deck(ground,x,z,m>1?-.07:.105);
  };
  const count=Math.ceil(r/2.8);
  for(let j=0;j<10;j++){
    const k=j/10,k1=(j+1)/10;
    batch.face(arc(0,0),arc(k,1/count),arc(k1,1/count),tone);
    for(let n=1;n<=count;n++) {
      const d=n===count?1.06:(n+1)/count;
      batch.quad(arc(k,n/count),arc(k,d),arc(k1,d),arc(k1,n/count),n===count?paints.bank:tone);
    }
  }
}
function intersections(ground,tile) {
  const mouth=(road,s,branch,start,r,all=false)=>{
    const p=road.at(s), q=branch.at(start);
    const ray=(pos,t)=>({u:pos.u*t,v:pos.v*t});
    const tone=branch.kind==='road'?paints.road:branch.kind==='gravel'?paints.gravel:paints.bank;
    for(const a of [-1,1])for(const b of (all?[-1,1]:[start<branch.length*.5?1:-1]))
      fillet(ground,tile,p,ray(p,a),ray(q,b),radius(road,s),radius(branch,start),r,tone);
  };
  mouth(trunk,eastTurn,ramp,0,10);
  mouth(approach,approach.closest(8138.6,-9192.4),ramp,ramp.length,9);
  mouth(trunk,railTurn,spur,0,9);
  mouth(trunk,junction,main,main.length,17);
  mouth(trunk,opposite,north,0,10);
  mouth(main,turnPlant,plant,0,14);
  mouth(main,turnCentral,central,0,9);
  mouth(central,turnUtility,utility,utility.closest(16464.9,-3735.6),6,true);
  mouth(central,turnCross,cross,cross.closest(16046.1,-4850.32),6,true);
  mouth(utility,branchCross,cross,0,5);
  // The haul road ends at a four-way junction. Only its incoming ray is
  // present here, unlike the two through-roads above.
  const hub=plant.at(plant.length),back={u:-hub.u,v:-hub.v};
  for(const side of [mine,link]) {
    fillet(ground,tile,hub,back,side.at(0),3.1,2.5,8,paints.gravel);
    fillet(ground,tile,hub,loop.at(0),side.at(0),1.9,2.5,5,paints.bank);
  }
  mouth(link,link.closest(12280.4,-4855.7),loop,loop.length,6);
}


export function build(ground,scene,{Triangles,texture,collision,bridges,modern}) {
  const m=modern?.(scene,collision)??{scene,collision};
  const current=batches(m.scene,Triangles);
  const tile=batches(scene,Triangles);
  const mats=new Map();
  for(const road of Object.values(routes)){
    if (!mats.has(road.kind))mats.set(road.kind,roadMaterial(texture,road.kind));
    renderRoad(road,ground,tile,mats.get(road.kind),current);
  }
  intersections(ground,tile);
  signsAndMarkers(ground,current,texture,m.collision);
  shelter(ground,current,m.collision,bridges,modern?()=>m.scene.visible:undefined);
  current.finish();
  waterPassage(ground,tile,collision);
  walkingSurface(ground,bridges);
  buildBridge(ground,tile,mats.get('gravel'),collision,bridges);
  tile.finish();
}


const black=tint(0x343535),white=tint(0xe3e0d2),metal=tint(0x8c9392);
const concrete=tint(0x99958a),dark=tint(0x444543);
function reflector(ground,tile,road,s,q,face=1) {
  const p=road.at(s),b=tile.at(p);
  const root=surface(ground,p,q,0),at=h=>shifted(root,h);
  beam(b,at(-.12),at(.93),.119,.119,white);
  beam(b,at(.63),at(.88),.126,.126,black);
  const cap=a=>[root[0]+a*p.u,root[1]+.758,root[2]+a*p.v];
  beam(b,cap(-.063*face),cap(-.075*face),.079,.077,tint(0xb43121));
}
function signsAndMarkers(ground,tile,texture,collision) {
  const put=signFactory(ground,tile,texture,collision);
  const highway=(s,q,panels)=>put(trunk,s,q,Math.sign(q),panels);
  highway(junction-58,7.05,[['east',1.76,3.38]]);
  highway(zebra+13,-7.38,[['west',1.73,3.38]]);
  highway(zebra-2.9,6.73,[['walk',2.04,.82],['pass',2.98,.83]]);
  highway(zebra+2.9,-6.65,[['walk',2.04,.82]]);
  highway(trunk.closest(14091,-8907),6.63,[['grade70',1.89],['peds',2.86,.92]]);
  highway(trunk.closest(14177,-8935),6.66,[['grade50',1.90]]);
  highway(trunk.closest(14629,-9120),-6.68,[['grade70',1.90],['peds',2.86,.92]]);
  highway(trunk.closest(14503,-9063),-10.3,[['grade50',1.90]]);
  highway(stop+12.2,6.74,[['bus',2.1,.59]]);
  // The north-side bus plate faces vehicles approaching from the east.
  put(trunk,stop+10.8,-8.72,-1,[['bus',2.18,.59]]);
  put(main,main.length-16,5.12,1,[['yield',2.02,.92]]);
  put(main,turnCentral+166,4.93,1,[['vse',1.79,3.17]]);
  put(main,crossing+327,-5.1,-1,[['vse',1.79,3.17]]);
  put(west,soviet+18,4.97,1,[['pol',1.75,2.68]]);
  put(main,112,-5.25,-1,[['pol',1.75,2.68]]);
  put(plant,24,-5.15,-1,[['yield',1.93,.87]]);
  put(central,20,-5.11,-1,[['yield',1.93,.87]]);
  // Railway signals, crossbucks and deck slabs belong to ne_rail.
  put(main,crossing-68,4.71,1,[['rail',2.05,.90]]);
  put(main,crossing+150,-4.86,-1,[['three',1.23,.32],['rail',2.2,.90]]);
  put(main,crossing+101,-4.86,-1,[['two',1.33,.32]]);
  put(main,crossing+52,-4.86,-1,[['one',1.23,.32],['rail',2.2,.90]]);

  // The two fork mouths at Скальный and the descent by Железнодорожная.
  highway(leftTurn-23,-7.55,[['dist',2.02,3.06]]);
  highway(leftTurn-20,7.30,[['left',1.31,.71]]);
  highway(leftTurn+64,7.78,[['left',1.36,.72]]);
  highway(leftTurn+122,7.91,[['bend',1.62,2.67]]);
  highway(leftTurn+161,7.33,[['left',1.35,.70]]);
  highway(eastTurn+27,7.05,[['left',1.35,.70]]);
  highway(eastTurn+50,-6.86,[['right',1.35,.73]]);
  highway(eastTurn-46,-7.03,[['right',1.35,.73]]);
  highway(railTurn-61,6.97,[['length',1.54,.79],['slope',2.24,.86]]);
  highway(railTurn+19,6.94,[['pass',1.85],['slope',2.79,.86]]);
  highway(railTurn-13,-6.9,[['pass',1.96]]);
  for(const [road,end,direction] of [[main,main.length,-1],[north,0,1]]) {
    for(const side of [-1,1]) {
      for(const [ds,q] of [[15,7.4],[20,5.6],[27,4.9],[37,4.78]]) {
        reflector(ground,tile,road,end+direction*ds,side*q,side);
      }
    }
  }
  for(const s of [railTurn-19,railTurn-13,railTurn+14,railTurn+23])
    reflector(ground,tile,trunk,s,6.38);
  for(const a of [turnPlant,turnCentral])for(const d of [-30,-21,23,31])
    reflector(ground,tile,main,a+d,4.71);
  for(const d of [-56,-39,-21,19,37,54])
    reflector(ground,tile,trunk,stop+d,8.25);
  for(const d of [-3,2.6,8.8,15.2])reflector(ground,tile,trunk,eastTurn+25+d,6.95);
  for(const ds of [56,63,74,90])reflector(ground,tile,approach,ds,-4.54,-1);
  // Black/white guide posts on the two legs of the south exit.
  const leg=alignment([[9065,-9170.7,0],[9064.3,-9114.7,0],[9069.9,-9092.2,0]]);
  for(const side of [-1,1])for(const d of [10,16,25,39,58])
    reflector(ground,tile,leg,d,side*(d===10?5.8:3.75),side);
}

function rectangle(frame,a,b,c,d) {
  return [vector(frame,c,a),vector(frame,c,b),vector(frame,d,b),vector(frame,d,a)];
}
export const modernFootprints=[rectangle(SHELTER,-2.1,2.1,-14.84,-11.98)];
function shelter(ground,current,collision,bridges,active) {
  // The intercity stop and its boarding surface belong to the later highway.
  const p=SHELTER,b=current.at(p);
  const blue=tint(0x5fabc9),weathered=tint(0x528e9f),yellow=tint(0xe7c675);
  const y=ground.heightAt(...vector(p,-13.45))+.232;
  const finish=tint(0x84807a),base=tint(0x403936);
  const local=(s,q,h=0)=>{const [x,z]=vector(p,q,s);return [x,y+h,z];};
  const paving=(s,q)=>{
    const a=surface(ground,p,q,.235,s);
    a[1]=mix(a[1],y,smooth((4-Math.abs(s))/1.5)*smooth((-q-8.9)/2));
    return a;
  };
  function slab(a,c,q0,q1,h1,h2,colour) {
    beam(b,local(a,(q0+q1)/2,(h1+h2)/2),local(c,(q0+q1)/2,(h1+h2)/2),q1-q0,h2-h1,colour);
  }
  for(let i=-20;i<20;i++) {
    const q=n=>-10.78-5.05*smooth((9-Math.abs(n))/5.5);
    const outer=paving(i,q(i)),next=paving(i+1,q(i+1));
    const edge=paving(i,-7.93),edge2=paving(i+1,-7.93);
    const back=paving(i,-10.69),back2=paving(i+1,-10.69);
    b.quad(outer,back,back2,next,finish);
    b.quad(back,edge,edge2,back2,finish);
    b.quad(outer,next,shifted(next,-.36),shifted(outer,-.36),concrete);
    if(i===-20)b.quad(outer,edge,shifted(edge,-.35),shifted(outer,-.35),concrete);
    beam(b,shifted(paving(i,-7.85),-.091),shifted(paving(i+.995,-7.85),-.091),.198,.216,i%2?black:white);
  }
  const far=paving(20,-7.93),near=paving(20,-10.78);
  b.quad(far,near,shifted(near,-.37),shifted(far,-.37),concrete);
  for(const [l,r,d0,d1] of [[-2.10,2.10,-14.84,-14.57],[-2.10,-1.63,-14.57,-11.98],
    [1.63,2.10,-14.57,-11.98],[-.12,.12,-14.57,-14.19]]) {
    slab(l,r,d0,d1,-.08,2.62,blue);
    slab(l-.007,r+.007,d0-.008,d1+.008,-.03,.238,base);
    if(d1>-13)slab(l-.012,r+.012,d0-.012,d1+.012,1.02,1.57,yellow);
    collision.insert([rectangle(p,l,r,d0,d1)]);
  }
  // The roof and projecting side walls shelter the opening. Bake only the
  // contact shade on the inside surfaces, keeping the exterior mural bright.
  const shade=tint(0x35667d), deep=tint(0x294c60);
  for(const [bottom,top,fill] of [[.246,2.21,shade],[2.21,2.62,deep]]){
    for(const side of [-1,1]){
      const wall=(s,h)=>local(side*1.61,s,h);
      b.quad(wall(-14.56,bottom),wall(-11.97,bottom),wall(-11.97,top),wall(-14.56,top),fill);
    }
    const wall=(s,h)=>local(s,-14.553,h);
    b.quad(wall(-1.63,bottom),wall(1.63,bottom),wall(1.63,top),wall(-1.63,top),fill);
  }
  b.quad(local(-1.64,-14.58,.018),local(1.64,-14.58,.018),
     local(1.64,-12.37,.018),local(-1.64,-12.37,.018),tint(0x525151));
  slab(-2.54,2.54,-15.14,-11.54,2.62,2.77,weathered);
  slab(-2.52,2.52,-15.12,-11.55,2.77,2.80,dark);
  slab(-2.51,2.51,-11.57,-11.53,2.58,2.675,blue);
  for(const side of [-1,1]) {
    const x=side*1.82;
    slab(x-.025,x+.025,-15.18,-11.53,2.74,2.815,metal);
    slab(x-.035,x+.035,-11.595,-11.52,2.65,2.799,tint(0x466e74));
  }
  // Painted diamond and green square with a yellow disc on each gable end.
  for(const side of [-1,1]) {
    const motif=(q,h,depth=0)=>local((2.12+depth)*side,-13.43+q,h);
    b.quad(motif(-1.28,1.33),motif(0,2.32),motif(1.28,1.33),motif(0,.35),yellow);
    b.quad(motif(-.61,.49,.008),motif(-.61,1.95,.008),motif(.61,1.95,.008),
      motif(.61,.49,.008),tint(0x549659));
    const circle=t=>motif(.237*Math.cos(t),1.24+.237*Math.sin(t),.015);
    for(let i=0;i<24;i++)b.face(motif(0,1.24,.015),circle(i*Math.PI/12),circle((i+1)*Math.PI/12),yellow);
  }
  // Follow the short ramp onto the platform rather than teleporting between
  // the natural slope and the shelter floor.
  const localS=(x,z)=>(x-p.x)*p.u+(z-p.z)*p.v;
  const localQ=(x,z)=>(x-p.x)*p.nx+(z-p.z)*p.nz;
  bridges.push({lift:0,active,contains(x,z) {
    if(Math.abs(x-p.x)>32||Math.abs(z-p.z)>32)return false;
    const s=localS(x,z),q=localQ(x,z);
    return Math.abs(s)<=20&&q<=-7.71&&q>=-10.78-5.05*smooth((9-Math.abs(s))/5.5);
  },heightAt:(x,z)=>paving(localS(x,z),localQ(x,z))[1]});
}


function waterPassage(ground,tile,collision) {
  const b=tile.at(channel);
  const pos=(a,q,h)=>{
    const [x,z]=vector(channel,q,a);
    return [x,h,z];
  };
  const water=tint(0x66887b), lining=tint(0x74716a), inner=tint(0x393932);
  for(const side of [-1,1]) {
    // Headwall, recessed tunnel and projecting lip. The water level is shared
    // with the open reach on either side drawn in ne_pol.
    const q=side*4.6,h=168.43+side*.07,cz=h+.55;
    const rim=(i,r,d)=>{
      const a=i*Math.PI/16;
      return pos(Math.cos(a)*r, q+side*d,cz+Math.sin(a)*r);
    };
    const corner=i=>{
      const u=Math.cos(i*Math.PI/16),v=Math.sin(i*Math.PI/16);
      const r=Math.min(1.78/Math.abs(u),.94/Math.abs(v));
      return pos(r*u,q,cz+r*v);
    };
    for(let i=0;i<32;i++){
      b.quad(corner(i),corner(i+1),rim(i+1,.824,0),rim(i,.824,0),concrete);
      b.quad(rim(i,.824,0),rim(i+1,.824,0),rim(i+1,.824,.32),rim(i,.824,.32),lining);
      b.quad(rim(i,.824,.32),rim(i+1,.824,.32),rim(i+1,.68,.32),rim(i,.68,.32),concrete);
      b.quad(rim(i,.68,.32),rim(i+1,.68,.32),rim(i+1,.68,.005),rim(i,.68,.005),inner);
      b.face(pos(0,q+side*.005,cz),rim(i,.68,.005),rim(i+1,.68,.005),tint(0x1e211d));
    }
    b.quad(pos(-.58,q-side*.02,h+.018),pos(.58,q-side*.02,h+.018),pos(.58,q+side*.4,h+.025),
      pos(-.58,q+side*.4,h+.025),water);
    b.quad(pos(-.58,q+side*.4,h+.025),pos(.58,q+side*.4,h+.025),pos(.66-side*.64,q+side*1.4,h+.028),
      pos(-.66-side*.64,q+side*1.4,h+.028),water);
    beam(b,pos(-1.9,q-side*.25,cz+.937),pos(1.9,q-side*.25,cz+.937),.55,.178,concrete);
    for(const sign of [-1,1]) {
      beam(b,pos(1.75*sign,q-side*.30,cz),pos(2.65*sign,q+side*.86,cz-.17),.20,1.77,lining);
    }
    // The cut in the DEM drops sharply into the stream. Carry the rolled
    // shoulders to the concrete cap, then return to grass at each wing wall.
    const lip=(s,inner)=>{
      const height=link.at(underpass+s).h;
      const width=inner?3.18:4.45;
      const grade=ground.heightAt(...vector(channel,side*width,s));
      const cover=inner?height+.047:mix(cz+1.01,height-.57,smooth((Math.abs(s)-1.8)/1.6));
      return pos(s,side*width,mix(grade-.16,cover,smooth((8-Math.abs(s))/3)));
    };
    const bank=tint(0x8b8665),grass=tint(0x78804b);
    for(let k=-8;k<8;k++) {
      b.quad(lip(k,1),lip(k,0),lip(k+1,0),lip(k+1,1),bank);
      if(k< -2||k>=2) {
        const toe=t=>pos(t,side*5.42,ground.heightAt(...vector(channel,side*5.42,t))-.14);
        b.quad(lip(k,0),toe(k),toe(k+1),lip(k+1,0),grass);
      }
    }
    // Coarse stone apron protects the stream banks at the wing walls.
    const stones=[tint(0x948f81),tint(0x767462),tint(0x716d5c),tint(0x858176)];
    for(const direction of [-1,1])for(let i=0;i<14;i++) {
      const x=direction*(.9+(i%5)*.39)-side*.18;
      const z=q+side*(.59+Math.floor(i/5)*.35+(i%2)*.07);
      const level=ground.heightAt(...vector(channel,z,x));
      const radius=.21+.068*Math.sin(i*31+side*direction);
      const cap=pos(x,z,level+radius*.8);
      const rim=j=>pos(x+radius*Math.cos(j*1.257+i),z+radius*.86*Math.sin(j*1.257+i),level+.03);
      const bottom=pos(x,z,level-.41);
      for(let j=0;j<5;++j){
        b.face(cap,rim(j),rim(j+1),stones[i%4]);
        b.face(bottom,rim(j+1),rim(j),stones[i%4]);
      }
    }
    // Steel guard beam on the two shoulders and angled terminal noses.
    const a=side*2.66;
    const above=(s,y,q=a)=>{
      const p=link.at(underpass+s);
      return [p.x+p.nx*q,p.h+y,p.z+p.nz*q];
    };
    for(let k=-3;k<=3;k++)beam(b,above(2*k,-.65),above(2*k,.84),.105,.115,metal);
    for(let i=-4;i<4;i++){
      const p=(k,h)=>above(2*k,h-(Math.abs(k)>3?.79:0),a+(Math.abs(k)>3?side*.64:0));
      beam(b,p(i,.765),p(i+1,.765),.077,.258,metal);
      for(const h of [.684,.834])beam(b,p(i,h),p(i+1,h),.101,.045,concrete);
    }
    collision.insert([rectangle(channel,-6.3,6.3,a-.065,a+.065)]);
  }
}

// One sparse lookup for the browser walking surface. The desktop obtains
// contact heights from the actual triangles. Do not eclipse the rail decks.
function walkingSurface(ground,bridges) {
  const bins=new Map(),key=(i,j)=>i*2048+j;
  for(const road of Object.values(routes)) {
    for(const e of road.chain) {
      const reach=road===trunk?8:4;
      for(let i=Math.floor((Math.min(e.a[0],e.b[0])-reach)/40);
          i<=Math.floor((Math.max(e.a[0],e.b[0])+reach)/40);i++){
        for(let j=Math.floor((Math.min(e.a[1],e.b[1])-reach)/40);
            j<=Math.floor((Math.max(e.a[1],e.b[1])+reach)/40);j++){
          const k=key(i,j);
          if(!bins.has(k))bins.set(k,[]);
          bins.get(k).push({road,e});
        }
      }
    }
  }
  let lastX,lastZ,lift;
  function lookup(x,z) {
    if(x===lastX&&z===lastZ)return lift;
    lastX=x;lastZ=z;lift=0;
    if(x<7700||z>-1510)return 0;
    const list=bins.get(key(Math.floor(x/40),Math.floor(z/40)));
    if(!list)return 0;
    for(const {road,e} of list) {
      const dx=x-e.a[0],dz=z-e.a[1],t=clamp((dx*e.u+dz*e.v)/e.d);
      const d=Math.hypot(dx-e.u*t*e.d,dz-e.v*t*e.d);
      const s=e.s+t*e.d,r=radius(road,s);
      if(d>r+(road===trunk&&dz*e.u<dx*e.v?bay(s):0))continue;
      if(road===main&&Math.abs(s-crossing)<3||
        road===west&&Math.abs(x-12607)<3||
        road===plant&&Math.abs(x-13058)<5)continue;
      const minor=road.kind==='track'||road.kind==='earth';
      lift=Math.max(lift,(minor?.106:.155)-d/r*(minor?.024:road===trunk?.051:.035));
    }
    return lift;
  }
  bridges.push({lift:0,contains:(x,z)=>lookup(x,z)>0,heightAt:(x,z)=>ground.heightAt(x,z)+lookup(x,z)});
}


export const places=[
  {title:'Съезд в Скальный',subtitle:'Развилка у дороги в посёлок',
    x:8028.74,z:-9338.34,heading:133.8,pitch:-1.5,fov:62,walk:true,
    aliases:'57К-0010 Скальный развилка Губаха Чусовой'},
  {title:'Поворот на Всесвятскую',era:'modern',subtitle:'Указатель «Всесвятский 2» и переход',
    x:14277.96,z:-8968.91,heading:79.3,pitch:1.3,fov:54,walk:true,
    aliases:'Всесвятский Всесвятская трасса дорожный указатель переход'},
  {title:'Остановка у Всесвятской',era:'modern',subtitle:'Голубой павильон на трассе',
    x:14521.82,z:-9070.37,heading:1.82,pitch:-1.5,fov:52,walk:true,
    aliases:'Всесвятский Всесвятская остановка автобуса 57К-0010 павильон'},
  {title:'Развилка у Центрального',subtitle:'Лесная дорога к посёлку',
    x:16448.4,z:-3769.99,heading:155.1,pitch:-15,fov:60,fly:17,
    aliases:'Центральный лесная дорога Всесвятская'}
];

