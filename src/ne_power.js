// The two high-voltage arrivals are part of the shared network. The traction
// hall, side buildings, levelled yard and fence belong to the village model.
// Rows of equipment use the visible pads in the aerial view of OSM 289938499.
import * as THREE from 'three';
import { beam, shell, disc } from './plant.js';
import { transformer, portal, wire } from './plant_power.js';
import { support } from './power_spans.js';
import east from './ne_power.json';

const front=(u,d)=>{
  const k=Math.hypot(19.9,17.5);
  return [11061.1+(-19.9*u+17.5*d)/k,-5391.4+(17.5*u+19.9*d)/k];
};
export const clearings=[east.pad,[[-1,-10],[39,-10],[39,40],[-1,40]].map(p=>front(...p))];
// Faint wheel ruts under the paired circuits. Short sections end where the
// tracks disappear in the photograph, before the river and railway.
export const trees=east.underbrush;
for(const path of east.traces){
  const edge=sign=>path.map(([x,z])=>[x+sign*.46,z+sign*1.87]);
  clearings.push([...edge(-1),...edge(1).reverse()]);
}
export const places=[
  {title:'Всесвятская · тяговая подстанция',subtitle:'Два ввода 35 кВ у станционных путей',x:15165,z:-7153,heading:315,pitch:-16,fov:45,fly:30,aliases:'Всесвятский ЭЧ тяговая подстанция РЖД ЛЭП Набережная'},
  {title:'ЛЭП у Центрального',subtitle:'Вид вдоль парной просеки',x:14680,z:-4020,heading:46,pitch:-6,fov:44,fly:32,aliases:'Центральный высоковольтная линия ЛЭП 220 500 кВ'},
];
const sin=.186,cos=Math.sqrt(1-sin*sin),bearing=180-Math.asin(sin)*180/Math.PI;
const site=(u,v)=>[15097.4+u*cos+v*sin,-7248.4-u*sin+v*cos];
const rect=(u,v,du,dv)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>site(u+a*du/2,v+b*dv/2));
const banks=[[5.9,1],[21.6,22.9],[41.8,46.1],[64.2,68.6]];
export const footprints=banks.map(([v])=>rect(-22.8,v,5.7,8.2));
const colour=n=>new THREE.Color(n);
const slab=colour('#b7b2a0'),kerb=colour('#938f7d'),chip=colour('#a5a287'),tray=colour('#626964');
const steel=colour('#707975'),dark=colour('#495953'),switchGreen=colour('#577e73');
const porcelain=colour('#735447'),porcelainTop=colour('#966e52'),zinc=colour('#afb5aa');
const ink=colour('#42453e'),ivory=colour('#d4cdb8'),oxide=colour('#89604a'),cover=colour('#b5b8a7');

export function build(ground,scene,{Triangles,collision}){
  const batch=new Triangles(),at=ground.heightAt;
  function point(u,v,h=0){
    const [x,z]=site(u,v);
    return [x,at(x,z)+h,z];
  }
  const block=(u,v,width,length,low,high,col)=>beam(batch,
    point(u-width/2,v,(low+high)/2),point(u+width/2,v,(low+high)/2),length,high-low,col);
  function patch(u,v,width,length,h,col){
    const pts=rect(u,v,width,length).map(([x,z])=>[x,at(x,z)+h,z]);
    batch.quad(...pts,col);
  }
  const solid=(u,v,width,length)=>collision.insert([rect(u,v,width,length)]);
  function bushing(u,v,h,n=6){
    const [x,y,z]=point(u,v,h);
    shell(batch,x,z,y,y+n*.14+.12,.11,.093,porcelain,7);
    for(let k=0;k<n;k++)shell(batch,x,z,y+.06+k*.14,y+.135+k*.14,.17,.106,porcelainTop,7);
    shell(batch,x,z,y+n*.14+.1,y+n*.14+.22,.146,.115,zinc,7);
    return point(u,v,h+n*.14+.2);
  }

  // Access from the end of the red-roofed hall, concrete cable trenches,
  // paired switch rows and individual oil catch basins under the machines.
  patch(-29,31,3.5,82,.066,chip);
  for(const v of [-9.6,72.3]){
    patch(-10.48,v,40.36,2.06,.073,chip);
    for(let j=0;j<17;j++)patch(-29.67+2.37*j,v,2.32,1.93,.082,j%5===1?kerb:slab);
  }
  for(const v of [14.6,33.5,47,71.2])patch(-26.7,v,3.1,1.4,.08,slab);
  for(const v of [3.8,19.1,36.2,59.4])patch(-28.5,v,6.76,2.31,.078,slab);
  patch(-21,55.9,14,2.7,.075,chip);
  patch(-15.3,33.7,2.94,80.9,.088,chip);
  patch(9.35,31.8,1.4,80,.06,chip);
  for(let j=0;j<31;j++){
    patch(9.35,-6.8+2.58*j,1.37,2.5,.082,j%7===0?kerb:slab);
    patch(-15.3,-5.8+2.58*j,2.86,2.51,.094,j%4===0?kerb:slab);
  }
  for(const u of [-12.35,-.35]){
    block(u,34.2,.99,77,-.05,.128,kerb);
    for(let t=-4;t<72.5;t+=2.14)block(u,t+1,.96,2.084,.125,.165,slab);
  }
  for(const [machineV,rowV] of banks){
    // The long edges follow the traction hall, 10.7 degrees off north.
    const machine=-22.8;
    block(machine,machineV,5.7,8.2,-.05,.11,kerb);
    patch(machine,machineV,5.2,7.7,.125,tray);
    const p=transformer(batch,at,site(machine,machineV),bearing);
    solid(machine,machineV,5.7,8.2);
    const pins=portal(batch,at,site(-9.65,rowV),7.35,bearing,4.15);
    for(const s of [-1,1])solid(-9.65,rowV+s*4.15,1.25,1.25);
    for(const k of [-1,0,1]){
      wire(batch,pins[k+1],p(k*1.47,-.45,5.68),.47,.052);
      beam(batch,p(k*1.67,1.66,.77),p(k*1.67,1.66,3),.108,.144,steel);
    }
    block(-17.35,machineV,1.42,2.22,-.07,.22,slab);
    block(-17.35,machineV,1.26,2.1,.22,2.05,switchGreen);
    block(-17.35,machineV,1.44,2.18,2.05,2.16,dark);
    for(const side of [-.47,.47]){
      block(-16.7,machineV+side,.044,.87,.35,1.94,cover);
      block(-16.66,machineV+side,.06,.44,1.24,1.38,ink);
    }
    solid(-17.35,machineV,1.42,2.22);
    for(const side of [-1,1]){
      const u=side<0?-4.95:4.1;
      patch(u,rowV,5.86,7.14,.103,chip);
      for(const end of [-1,1]){
        const q=u+end*1.72;
        for(const d of [-2.35,2.35]){
          block(q,rowV+d,.68,.66,-.22,.34,slab);
          block(q,rowV+d,.19,.21,.3,2.06,dark);
        }
        block(q,rowV,.27,5.87,2.04,2.27,switchGreen);
        beam(batch,point(q,rowV-2.35,.5),point(q,rowV-.82,2.09),.109,.089,steel);
        beam(batch,point(q,rowV+2.35,.5),point(q,rowV+.82,2.09),.109,.089,steel);
      }
      solid(u,rowV,4.15,5.4);
      for(const k of [-1,0,1]){
        const v=rowV+k*1.98;
        const a=bushing(u-1.72,v,2.27),b=bushing(u+1.72,v,2.27);
        beam(batch,a,b,.068,.092,zinc);
        beam(batch,point(u-.55,v,3.37),point(u+.55,v,3.37),.14,.166,switchGreen);
        if(side<0)wire(batch,pins[k+1],a,.26,.057);
      }
    }
  }

  // Main frames running along the central trench. Wire ends share the exact
  // sockets of both incoming line gantries, which power_lines.js renders.
  const heads=[];
  for(const v of [-6.4,12,34.5,56,76]){
    for(const side of [-1,1]){
      const u=side*4.95-.35;
      block(u,v,1,1.04,-.24,.51,slab);solid(u,v,1,1.04);
      block(u,v,.34,.36,.45,7.96,steel);
      for(const z of [-.28,.28])block(u,v+z,.13,.12,.56,7.91,switchGreen);
      beam(batch,point(u,v,6),point(u-side*1.74,v,7.92),.12,.12,dark);
    }
    block(-.35,v,10.47,.35,7.88,8.17,dark);
    block(-.35,v,10.47,.21,8.62,8.78,switchGreen);
    for(let k=0;k<10;k++){
      const x=-5.4+k;
      beam(batch,point(x,v,k%2?8.68:8.14),point(x+1,v,k%2?8.14:8.68),.084,.086,steel);
    }
    const row=[];
    for(const u of [-2.96,-.35,2.26]){
      bushing(u,v,6.84,6);
      row.push(point(u,v,6.86));
    }
    const previous=heads.at(-1);
    if(previous)row.forEach((p,i)=>wire(batch,previous[i],p,.32,.052));
    heads.push(row);
  }
  for(const [index,id] of east.traction.entries()){
    const inlet=support(east.nodes[id],at);
    const row=heads[1+index*2];
    const sockets=inlet.heads.map(([u,h])=>inlet.p(u,h)).sort((a,b)=>a[2]-b[2]);
    for(let k=0;k<3;k++){
      const v=(index===0?12:56)+(k-1)*2.3;
      const u=7.42;
      block(u,v,1.07,1.06,-.24,.35,kerb);
      block(u,v,.45,.44,.34,2.51,steel);
      block(u,v,.78,.77,2.4,3.94,switchGreen);
      const pin=bushing(u,v,3.94,8);
      solid(u,v,1.16,1.21);
      wire(batch,sockets[k],pin,.15,.06);
      wire(batch,row[k],pin,.24,.06);
    }
  }
  // Round cover, cabinets and short concrete walk along the outer side.
  const [x,y,z]=point(-24.75,-2.45);
  shell(batch,x,z,y-.08,y+.28,1.82,1.82,cover,16);
  shell(batch,x,z,y+.28,y+.36,1.21,1.21,kerb,16);
  shell(batch,x,z,y+.36,y+.41,.51,.51,dark,12);
  disc(batch,x,z,y+.28,1.82,cover,16);
  disc(batch,x,z,y+.36,1.21,kerb,16);
  disc(batch,x,z,y+.41,.51,dark,12);
  solid(-24.75,-2.45,3.42,3.42);
  for(const v of [14.6,33.5,47,71.2]){
    block(-25.46,v,1.65,2.72,-.04,.24,kerb);
    block(-25.46,v,1.43,2.38,.24,2.26,ivory);
    block(-25.46,v,1.62,2.54,2.24,2.41,oxide);
    for(const side of [-1,1]){
      block(-25.46+.732*side,v,.054,2.17,.42,2.11,zinc);
      block(-25.46+.77*side,v,.08,.066,.43,2.14,dark);
      block(-25.46+.79*side,v+.16,.074,.13,1.19,1.34,ink);
      for(let k=0;k<5;k++)block(-25.46+.765*side,v,.046,1.77,.66+k*.082,.69+k*.082,steel);
    }
    solid(-25.46,v,1.65,2.72);
  }
  const material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
  const mesh=batch.mesh(material);
  mesh.name='Всесвятская · тяговая подстанция';
  mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
  skalny(scene,at,Triangles,collision,material);
  const earth=colour('#91815d'),straw=colour('#989064'),grass=colour('#818857');
  for(const path of east.traces){
    const rut=new Triangles();
    let last=null;
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i];
      const length=Math.hypot(c-a,d-b),count=Math.ceil(length/1.8);
      for(let k=i===1?0:1;k<=count;k++){
        const t=k/count,x=a+(c-a)*t,z=b+(d-b)*t;
        const taper=Math.min(1,i===1?t*length/7:1,i===path.length-1?(1-t)*length/7:1);
        const width=(.94+.045*Math.sin(x*.49)+.06*Math.cos(z*.67))*Math.max(.025,taper);
        const current=[-1.19,-.99,-.61,.62,.99,1.19].map(q=>{
          const u=x+q*.246*width,v=z+q*.969*width;
          return [u,at(u,v)+.047,v];
        });
        if(last)for(let n=0;n<5;n++)rut.quad(last[n],last[n+1],current[n+1],current[n],
          n%2?earth:n===2?grass:straw);
        last=current;
      }
    }
    const track=rut.mesh(material);
    track.name='Колея в просеке у Половинки';
    track.receiveShadow=true;
    scene.add(track);
  }
}

// Fill the two gaps between the existing terminal frames and transformer
// banks in city_outskirts.js. The frame and building remain single instances.
function skalny(scene,at,Triangles,collision,material){
  const t=new Triangles(),floor=(u,d)=>at(...front(u,d));
  const p=(u,d,h)=>{const [x,z]=front(u,d);return [x,at(x,z)+h,z];};
  const pad=new Triangles(),terrace=colour('#74836d');
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
    const a=1.35+i*1.93,b=13.9+j*1.86;
    pad.quad(p(a,b,.064),p(a,b+1.86,.064),p(a+1.93,b+1.86,.064),p(a+1.93,b,.064),terrace);
  }
  const basePad=pad.mesh(material);
  basePad.name='Скальная · площадка у порталов';
  basePad.receiveShadow=true;
  scene.add(basePad);
  for(const u of [7.18,19.28]){
    const base=Math.max(floor(u-3.3,5.71),floor(u+3.3,5.71))+.22;
    const y=Math.max(floor(u-3.4,17),floor(u+3.4,17))+.31;
    const level=(x,d,h)=>{const [a,b]=front(x,d);return [a,h,b];};
    beam(t,level(u-3.42,17,y-.44),level(u+3.42,17,y-.44),1.66,.86,slab);
    for(const side of [-1,1]){
      const x=u+2.75*side;
      beam(t,level(x,17,y-.07),level(x,17,y+2.11),.18,.18,steel);
      beam(t,level(x,17,y+1.33),level(x-side*1.2,17,y+2.11),.108,.107,steel);
    }
    beam(t,level(u-3.32,17,y+2.12),level(u+3.32,17,y+2.12),.42,.24,steel);
    for(const n of [-1,0,1]){
      const x=u+n*2.47;
      const [a,,b]=level(x,17,y);
      shell(t,a,b,y+2.22,y+3.76,.175,.118,porcelain,8);
      for(let k=0;k<8;k++)shell(t,a,b,y+2.31+k*.176,y+2.39+k*.176,.218,.15,porcelainTop,8);
      const tip=level(x,17,y+3.79);
      beam(t,level(x,16.56,y+3.79),level(x,17.44,y+3.79),.13,.109,zinc);
      wire(t,p(u+n*9.15*.308,23.1,3.6),tip,.22,.058);
      wire(t,tip,level(u+n*1.25,9.3,base+4.48),.26,.058);
    }
    collision.insert([[[u-3.42,16.17],[u+3.42,16.17],[u+3.42,17.83],[u-3.42,17.83]].map(q=>front(...q))]);
  }
  const mesh=t.mesh(material);
  mesh.name='Скальная · подвод к трансформаторам';
  mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
}
