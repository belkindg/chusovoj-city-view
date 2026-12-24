import * as THREE from 'three';
import plan from './newtown_streets.json';
import { roadFinishes } from './newtown_streets_surface.js';
import { streetEdges } from './newtown_streets_edges.js';
import { outsideCrossingMasks } from './earthworks.js';
import {mallLayout} from './komm_boulevard.js';
import { kommPassages } from './komm_entries_roads.js';

// New Town. Road axes and pavement outlines come from the same prepared OSM
// snapshot as city.paving, including the small driveway corrections. The new
// walk strips are clipped against that paving, the park, plaza and lots.
// Kerb and lane profiles use the August 2025 panoramas and the April drive
// west on Sivkova. Weathering, ironwork and incomplete verges are estimates.
const clamp=x=>Math.max(0,Math.min(1,x));
const empty=[];
const tint={
  asphalt:0x92908a,yard:0x96958f,gravel:0xc3b69e,trail:0xcebc9a,
  walk:0xaca99e,curb:0xdedbcf
};
for(const k in tint)tint[k]=new THREE.Color(tint[k]);

// Small, fixed grids avoid searching every entrance on every pavement vertex.
function grid(size){
  const cells=new Map();
  return {
    at:(x,z)=>cells.get(Math.floor(x/size)+8192*Math.floor(z/size))||empty,
    insert(x,z,u,v,r,value){
      const a=Math.floor((Math.min(x,u)-r)/size),b=Math.floor((Math.max(x,u)+r)/size);
      const c=Math.floor((Math.min(z,v)-r)/size),d=Math.floor((Math.max(z,v)+r)/size);
      for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){
        const k=i+8192*j;
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(value);
      }
    }
  };
}
function span(index,x,z,u,v,r,extra) {
  const l=Math.hypot(u-x,v-z);
  index.insert(x,z,u,v,r,{x,z,l,dx:(u-x)/(l||1),dz:(v-z)/(l||1),...extra});
  return l;
}
function distance2(a,x,z){
  const u=x-a.x,v=z-a.z,t=Math.min(a.l,Math.max(0,u*a.dx+v*a.dz));
  return (u-t*a.dx)**2+(v-t*a.dz)**2;
}
function inside(x,z,r){
  let result=false;
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)
    if((r[i+1]>z)!==(r[j+1]>z) && x<r[i]+(r[j]-r[i])*(z-r[i+1])/(r[j+1]-r[i+1]))result=!result;
  return result;
}
function walks(){
  const parts=grid(16);
  for(const [w,f] of plan.walks){
    if(w<0){
      const xs=f.filter((_,i)=>i%2===0),zs=f.filter((_,i)=>i%2);
      parts.insert(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),.18,{ring:f});
    }else for(let i=2;i<f.length;i+=2)span(parts,f[i-2],f[i-1],f[i],f[i+1],w/2+.28,{r:w/2+.28});
  }
  return parts;
}
let paths;
// Build-time replacement of the 7 m strip on Sivkova with the four lanes
// visible opposite Troika. Keep the road IDs and the grading controls in
// data.roads unchanged. Clip the old pavement before inserting the full
// width, so no old raised walk or kerb can reappear on top of a new lane.
export function newtownStreetLayout(data){
  const rows=plan.sivkova;
  if(!rows)return;
  const north=rows.map(([x,z,h])=>[x,z-h]),south=rows.map(([x,z,h])=>[x,z+h]);
  data.sivkovaRoad=north.concat([...south].reverse()).flat();
  const strips=rows.slice(1).map((_,i)=>[north[i],north[i+1],south[i+1],south[i]]);
  const margins=rows.slice(1).map((_,i)=>strips[i].map(([x,z],j)=>[x,z+(j<2?-1.6:1.6)]));
  const encode=points=>Buffer.from(new Float32Array(points).buffer).toString('base64');
  kommPassages(data,encode,outsideCrossingMasks);
  mallLayout(data,encode,outsideCrossingMasks);
  for(const tile of data.paving){
    if(!tile[2])continue;
    // A paving tile fits into 12 x 12 terrain grid cells, i.e. 216 m.
    const start=Buffer.from(tile[2].slice(0,12),'base64');
    if(start.readFloatLE(0)<36||start.readFloatLE(0)>1190||start.readFloatLE(4)<2880||start.readFloatLE(4)>3380)continue;
    const bytes=Buffer.from(tile[2],'base64');
    const a=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    const masks=tile[0]==='curb'||tile[0]==='walk'?margins:strips;
    const out=[];
    let changed=false;
    for(let k=0;k<a.length;k+=6){
      const x0=Math.min(a[k],a[k+2],a[k+4]),x1=Math.max(a[k],a[k+2],a[k+4]);
      const z0=Math.min(a[k+1],a[k+3],a[k+5]),z1=Math.max(a[k+1],a[k+3],a[k+5]);
      if(x1<259||x0>972||z1<3105||z0>3160){out.push(...a.subarray(k,k+6));continue;}
      const face=[[a[k],a[k+1]],[a[k+2],a[k+3]],[a[k+4],a[k+5]]];
      const parts=outsideCrossingMasks(face,masks.filter(m=>m[0][0]<x1&&m[1][0]>x0));
      if(parts.length!==1||parts[0]!==face)changed=true;
      for(const p of parts)for(let j=2;j<p.length;j++)out.push(...p[0],...p[j-1],...p[j]);
    }
    if(changed)tile[2]=encode(out);
  }
  // Follow the dense terrain under all four lanes. Each new tile retains
  // the existing layer height so intersecting roads and zebras still meet it.
  for(const [a,b,c,d] of strips){
    const out=[],n=Math.ceil((b[0]-a[0])/3.2);
    const at=(i,j)=>{
      const t=i/n,v=j/4;
      return [a[0]+t*(b[0]-a[0]),(a[1]+t*(b[1]-a[1]))*(1-v)+(d[1]+t*(c[1]-d[1]))*v];
    };
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const p=at(i,j),q=at(i+1,j),r=at(i+1,j+1),s=at(i,j+1);
      out.push(...p,...q,...s,...s,...q,...r);
    }
    data.paving.push(['asphalt',.052,encode(out)]);
  }
  const posts=[[474.1,3118.67],[511.28,3120.04],[561,3121.98],[590.78,3123.16],[626.77,3124.54],[664.5,3125.97]];
  for(const post of data.streetLamps||[]){
    const [x,z]=post;
    // Keep the span attached, but take its end mast out of the СОК boarding area.
    if(x===-430.85&&z===2240.77)post.splice(0,2,-435.68,2226.54);
    const i=[511.28,547.26,590.78,626.77].indexOf(x);
    if(z>3133&&z<3141&&i!==-1)post.splice(0,3,...posts[i+1],-1.609);
  }
  for(const i of [0,5])data.streetLamps.push([...posts[i],-1.609,'pole']);
}

export function newtownStreetTree(x,z) {
  if(x< -1490||x>1840||z<1225||z>3530)return true;
  if(x>258&&x<972&&z>3104&&z<3160&&plan.sivkova){
    for(let i=1;i<plan.sivkova.length;i++){
      const [u,v,h]=plan.sivkova[i-1],[a,b,k]=plan.sivkova[i];
      if(x<u||x>a)continue;
      const t=(x-u)/(a-u);
      if(Math.abs(z-v-t*(b-v))<h+t*(k-h)+.56)return false;
    }
  }
  paths??=walks();
  for(const p of paths.at(x,z))if(p.ring?inside(x,z,p.ring):distance2(p,x,z)<p.r*p.r)return false;
  return true;
}

function streets(){
  const map=grid(20);
  // Side streets retain their original footprint. The axes there orient the
  // stone joints and wheel wear, including the long aisles among garages.
  for(const [w,f] of plan.axes.concat(plan.sideStreets)){
    let s=0;
    for(let i=2;i<f.length;i+=2)s+=span(map,f[i-2],f[i-1],f[i],f[i+1],w/2+.85,{s,half:w/2});
  }
  return (x,z)=>{
    let best,limit=Infinity;
    for(const a of map.at(x,z)){
      const d=distance2(a,x,z);
      if(d<limit&&d<(a.half+.85)**2){best=a;limit=d;}
    }
    return best;
  };
}
function entrances(){
  const map=grid(8);
  for(const [x,z,u,v,r,car] of plan.cuts)span(map,x,z,u,v,r+1.8,{r,car});
  // The edge of a walk falls to the roadway at lane mouths and pedestrian
  // crossings. Parking access asphalt covers the old raised lip completely.
  return (x,z,h,added=false)=>{
    let level=h;
    for(const s of map.at(x,z)){
      // The old straight lip is below the rounded asphalt corner. The new
      // return continues onto the straight edge at its regular height.
      if(s.car===2&&added)continue;
      const a=clamp((Math.sqrt(distance2(s,x,z))-s.r)/(s.car ? .65 : 1.55));
      const low=s.car ? .024 : .065;
      level=Math.min(level,low+(h-low)*a*a*(3-2*a));
    }
    return level;
  };
}

// Keep the exact drawn surface under paint and drain covers. The 18 m DEM
// interpolation and the denser pavement mesh can differ on curved banks.
function pavementLevels(at){
  const index=grid(4);
  function record(a,b,c){
    index.insert(Math.min(a[0],b[0],c[0]),Math.min(a[2],b[2],c[2]),
      Math.max(a[0],b[0],c[0]),Math.max(a[2],b[2],c[2]),0,[a,b,c]);
  }
  function height(x,z){
    for(const [a,b,c] of index.at(x,z)){
      const i=b[0]-a[0],j=b[2]-a[2],k=c[0]-a[0],l=c[2]-a[2],det=i*l-j*k;
      if(Math.abs(det)<1e-8)continue;
      const u=((x-a[0])*l-(z-a[2])*k)/det;
      if(u<-.0001||u>1.0001)continue;
      const v=((z-a[2])*i-(x-a[0])*j)/det;
      if(v>=-.0001&&u+v<1.0001)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
    }
    return at(x,z)+.052;
  }
  return {record,height};
}
const station=(a,x,z)=>a?(a.s+(x-a.x)*a.dx+(z-a.z)*a.dz)/4:(x*.77+z*.64)/4;
const side=(a,x,z)=>(z-a.z)*a.dx-(x-a.x)*a.dz;

export function newtownStreets(scene,at,Triangles,texture){
  const axis=streets(),ease=entrances(),paved=pavementLevels(at);
  const finish=roadFinishes(texture);
  function inTown(flat){
    if(axis(flat[0],flat[1])||axis(flat.at(-2),flat.at(-1)))return true;
    for(let i=0;i<flat.length;i+=2){
      for(const ring of plan.zones)if(inside(flat[i],flat[i+1],ring))return true;
    }
    return false;
  }
  function select(kind,flat,lift){
    if(!tint[kind])return;
    const x=flat[0],z=flat[1];
    if(x< -1700||z<1000||x>2100||z>3750)return;
    // Boundary tiles may begin outside their neighbourhood.
    if(!inTown(flat))return;
    const stone=kind==='curb',road=kind==='asphalt',walk=kind==='walk';
    const loose=kind==='trail'||kind==='gravel',drive=road||kind==='yard'||kind==='gravel';
    const material=stone?finish.kerb:loose?finish.loose:finish.street;
    const scale=loose ? .19 : walk ? .128 : .091;
    const grain=([a,,b])=>[a*scale,b*scale];
    const color=tint[kind],shade=color.clone().multiplyScalar(.65);
    const level=stone||walk?(a,b)=>at(a,b)+ease(a,b,lift):null;
    // Compacted wheel runs and a darker gutter belong to the actual road,
    // not to an independent parallel plane.
    function wear(surface,f,a){
      const channels=surface.colors,k=channels.length-9;
      for(let j=0;j<3;j++){
        const [x,,z]=f[j],q=Math.abs(side(a,x,z)),h=a.half;
        const lane=h>5.75?h/2:h,offset=h>5.75?q%lane:q;
        const wheel=h<2.95?Math.abs(q-.83):Math.min(Math.abs(offset-.25*lane),Math.abs(offset-.73*lane));
        const track=clamp(1-wheel/(loose ? .67 : .49));
        const edge=clamp(1-Math.abs(h-q)/.46);
        const light=1-.113*track-.235*edge+.027*Math.cos(.33*x+.25*z);
        channels[k+j*3]*=light;channels[k+j*3+1]*=light;channels[k+j*3+2]*=light;
      }
    }
    function top(surface,f){
      const a=stone||drive?axis(f[0][0],f[0][2]):null;
      if(road)paved.record(...f);
      if(stone){
        surface.face(...f,color,f.map(([x,,z])=>[station(a,x,z),
          a ? .52+.42*clamp((Math.abs(side(a,x,z))-a.half)/.185) : .74]));
      }else surface.face(...f,color,f.map(grain));
      if(drive&&a)wear(surface,f,a);
    }
    function edge(surface,p,q){
      const a=axis(p[0],p[2]),u=station(a,p[0],p[2]),v=station(a,q[0],q[2]);
      const toe=([x,y,z])=>[x,y-lift-.032,z];
      surface.quad(p,q,toe(q),toe(p),stone?color:shade,[[u,.50],[v,.50],[v,.045],[u,.045]]);
    }
    return {material,level,top,edge};
  }
  return {select,finish:()=>streetEdges(plan,scene,at,paved.height,ease,Triangles,finish)};
}
