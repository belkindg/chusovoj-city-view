import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, trim, metal, zinc, shadow, pad, xz, frames, solid, flat, entry, drain, light } from './newtown_forms.js';
import { works as p, abandoned } from './city_clinic_plan.js';
import { pale, point, walk, gate, baseOf, roofVent, box } from './city_clinic_forms.js';

// Уральская, 26. OSM 290464057 identifies a treatment pond. The outlines,
// eaves, sizes of the roof cowls, concrete channels and vestiges of the old
// circular basins follow the aerials. No street imagery reaches this site.
// Door positions, windows and rear elevations are an architectural estimate.
const lime='#d6d4c8',base='#77766f',iron=paint('#566363'),track='#a6a090';
function panel(c,f,lo,top,n){
  for(let i=1;i<n;i++){
    const u=f.length*i/n;
    block(c.b,f,u-.094,u+.094,lo,top,-.027,.11,paint('#bdbdb7'));
  }
  for(let y=lo+1.39;y<top-.27;y+=1.44)
    plane(c.b,f,0,f.length,y,y+.025,.017,paint('#999994'));
}

function rooftop(c,f,big=false){
  const p=f.point;
  const positions=big?[[7,4.8],[14,20.6],[22.1,7.4],[27.1,24.4],[32,3.9],[38.6,19.3],[43.2,8.1]]:
    [[6.3,3.3],[11.7,7.8],[17.3,5.4],[23.2,6.2]];
  for(const [u,v]of positions){
    if(big){
      block(c.b,f,u-.34,u+.34,0,.81,-v-.32,-v+.32,metal);
      block(c.b,f,u-.54,u+.54,.79,.93,-v-.51,-v+.51,zinc);
    }else roofVent(c,f,u,0,-v);
  }
  if(big){
    // Dark repair patch and the two roof joins visible on the aerial.
    c.b.quad(p(16,.021,-19.8),p(22,.021,-18.6),p(22.6,.021,-24.2),p(17.4,.021,-25.3),paint('#383940'));
    for(let u=2;u<47;u+=3.86)beam(c.b,p(u,.023,-.14),p(u,.023,-35.39),.04,.027,metal);
    roofVent(c,f,19.67,0,-22.14);
  }
}
function wallLadder(c,f,u,h) {
  c.detail(b=>{
    for(const x of [u-.31,u+.31]){
      beam(b,f.point(x,.54,.29),f.point(x,h+1.08,.29),.059,.062,iron);
      beam(b,f.point(x,h+1.08,.29),f.point(x,h+1.08,-.65),.059,.062,iron);
      beam(b,f.point(x,h+1.08,-.65),f.point(x,h,-.65),.059,.062,iron);
      for(let j=1;j<h;j+=1.45)beam(b,f.point(x,j,0),f.point(x,j,.29),.044,.047,iron);
    }
    for(let j=.59;j<h+.19;j+=.321)beam(b,f.point(u-.31,j,.29),f.point(u+.31,j,.29),.045,.044,iron);
  });
}

function hall(c,ring){
  const Y=4.91,h=9.43;
  const f=solid(c,ring,Y,h,lime,'plaster',.58,base);
  flat(c,ring,Y,h,'#5f646a','#b9b9b0',.18);
  for(const [i,w]of f.entries()){
    const bays=i%2?8:6;
    panel(c,w,.6,h-.5,bays);
    block(c.b,w,-.05,w.length+.05,h-.36,h-.08,-.13,.203,trim);
    for(let j=0;j<bays;j++){
      const u=w.length*(j+.5)/bays;
      if((i===1&&(j===2||j===5))||(i===0&&j!==1&&j!==3)||i===3&&j%2===1){
        light(c,w,u,4.88,3.69,2.5,5,i+j,zinc,0,true);
        block(c.b,w,u-1.93,u+1.93,7.45,7.57,-.05,.21,pale);
      }
    }
    for(const u of [.47,w.length-.5])drain(c,w,u,.06,h);
  }
  gate(c,f[0],8.87,4.31,4.64,'#586a71');
  gate(c,f[2],14.96,3.91,4.28,'#697275');
  entry(c,f[0],20.78,.31,1.38,2.32,'#586d76');
  entry(c,f[1],9.11,.365,1.46,2.46,'#4d656b');
  for(const x of [15.11,33.32])light(c,f[1],x,1.66,3.69,1.91,5,2,zinc);
  wallLadder(c,f[0],31.19,h);
  rooftop(c,frames(ring,h+Y)[3],true);
  // Concrete apron below the two banks of south-facing windows.
  const w=f[1];
  for(const u of [15.11,33.32]){
    block(c.b,w,u-3.17,u+3.17,-.13,.115,-.09,1.94,pale);
    for(let j=-2;j<=2;j++)block(c.b,w,u+j*1.11,u+j*1.11+.035,.112,.123,.05,1.91,metal);
  }
  pad(c,box(w,1.4,38.2,.01,3.52),'#a49e95',.084);
}

export function worksBlock(c,key,ring){
  if(key==='1275924886')return hall(c,ring);
  const west=key==='290464016',small=key==='290464040';
  const Y=baseOf(c,ring),h=west?6.67:small?3.76:4.67;
  const walls=solid(c,ring,Y,h,west?'#b6aea2':lime,west?'brick':'plaster',.46,base);
  flat(c,ring,Y,h,west?'#555254':'#63696b',zinc,.12);
  const south=walls[small?0:1],main=walls[west?1:small?0:3];
  for(const w of walls)block(c.b,w,0,w.length,h-.19,h-.012,-.11,.13,pale);
  gate(c,main,small?4.31:4.03,small?3.15:3.71,h*.77,west?'#755849':'#576870');
  entry(c,main,small?10.3:8.09,.34,1.27,2.16,iron);
  if(!small){
    const n=west?7:5;
    panel(c,main,.48,h-.2,n);
    for(let i=2;i<n;i++)light(c,main,(i+.5)*main.length/n,west?1.97:1.5,3.51,west?2.77:1.9,4,i,zinc,0,true);
    const side=walls[west?0:1];
    for(const x of [.28,.68])light(c,side,x*side.length,1.84,2.75,1.72,3,2);
    if(west){
      // Dark roofing and a section of missing sheeting at the western block.
      const f=frames(ring,Y+h)[1];
      for(let u=1;u<41;u+=1.55)beam(c.b,f.point(u,.054,-.15),f.point(u,.054,-17.7),.12,.095,metal);
      for(const [u,v]of [[7,12],[18,5],[24,6],[25,11],[31,5]])
        block(c.b,f,u-1.48,u+1.47,.049,.133,-v-1.8,-v+.8,paint('#3a3c3b'));
      for(const u of [28.8,31.2,33.7])plane(c.b,main,u-1.04,u+1.04,2.41,4.14,.117,shadow);
    }
    rooftop(c,frames(ring,Y+h)[west?1:3]);
    wallLadder(c,walls[2],3.6,h);
  }else{
    for(const u of [3.83,8.46])light(c,walls[1],u,1.16,2.51,1.39,3,1);
    roofVent(c,frames(ring,Y+h)[1],8.75,0,-4.78);
  }
  for(const u of [.49,south.length-.37])drain(c,south,u,.11,h);
}

function basin(c){
  const w=54.48,d=71.24,level=3.81,r=p.rect(0,0,w,d);
  const q=(u,v,h=0)=>[p(u,v)[0],level+h,p(u,v)[1]];
  c.polygon(c.b,[r],level+.134,paint('#476e69'));
  c.collision.insert([r]);
  const walls=frames(r,level);
  for(const [i,f] of walls.entries()){
    const n=f.length;
    block(c.b,f,0,n,-.22,.49,-.184,.25,pale);
    block(c.b,f,0,n,.475,.56,-.296,.39,trim);
    if(i===2||i===1){
      for(const y of [1.02,1.58])beam(c.b,f.point(0,y,.1),f.point(n,y,.1),.058,.053,metal);
      const m=Math.ceil(n/3.2);
      for(let j=0;j<=m;j++){
        const s=j*n/m;
        beam(c.b,f.point(s,.51,.1),f.point(s,1.58,.1),.066,.064,metal);
      }
    }
  }
  // The older Esri and Yandex frames show long partitions. In the later
  // imagery only short concrete returns are visible through the water.
  for(let j=1;j<12;j++){
    const v=d*j/12,a=j%2?0:w;
    const len=(j%2?1:-1)*(j%4===0?5.6:2.76);
    beam(c.b,q(a,v,.17),q(a+len,v,.17),.32,.47,pale);
    beam(c.b,q(a+len,v,.149),q(a+len*1.55,v,.149),.232,.023,paint('#60878a'));
  }
  c.detail(b=>{
    for(let j=0;j<172;j++){
      const u=2.7+(j*23.7)%46,v=1+(j*7.91)%68;
      beam(b,q(u,v,.151),q(u+1+j%3,v-.26,.151),.09,.012,paint(j%2?'#669295':'#3e7376'));
    }
  });
}

function collapsed(c){
  // These three roof polygons have become exposed foundations on the
  // newer imagery. Leave the grass between the remaining pieces visible.
  for(const [key,ring] of Object.entries(abandoned)){
    const large=key==='290464017';
    const f=frames(ring,0);
    for(const [i,w] of f.entries()){
      const n=Math.max(2,Math.round(w.length/3.4));
      for(let j=0;j<n;j++){
        if((j+i)%4===2)continue;
        const h=(large?.64:.28)+.17*Math.cos(i+2*j);
        const a=xz(w.point(w.length*j/n,0)),b=xz(w.point(w.length*(j+.95)/n,0));
        const P=point(c,a,h*.5),Q=point(c,b,h*.5);
        beam(c.b,P,Q,.4,h+.17,paint(j%2?'#afa79a':'#948f81'));
        if(h>.32)c.collision.insert([box(w,w.length*j/n,w.length*(j+.95)/n,-.21,.21)]);
      }
    }
    const w=large?f[0]:f[f.length-1];
    if(large){
      for(const t of [5,9,18,25]){
        const a=xz(w.point(t,0,-.28)),b=xz(w.point(t,0,-11.61));
        beam(c.b,point(c,a,.33),point(c,b,.33),.48,1.04,pale);
        c.collision.insert([box(w,t-.23,t+.23,-.3,-11.7)]);
      }
      walk(c,[xz(w.point(3.4,0,-5.6)),xz(w.point(w.length-4.2,0,-5.6))],4.6,'#868576');
    }
    for(let i=0;i<13;i++){
      const s=w.length*.5*(1+Math.sin(i*5.8)),q=-1-Math.abs(Math.cos(i*.89))*4.36;
      const [x,z]=xz(w.point(s,0,q)),y=c.at(x,z);
      beam(c.b,[x,y+.086,z],[x+.58,y+.152,z+.51*Math.cos(i)],.31,.268,paint(i%2?'#ada397':'#d0c0a9'));
    }
  }
}

function oldTank(c,u,v,radius,h,water=false){
  const at=phi=>p(u+radius*Math.cos(phi),v+radius*Math.sin(phi));
  const pts=Array.from({length:28},(_,i)=>at(Math.PI*i/14));
  const y=baseOf(c,pts);
  for(let i=0;i<28;i++){
    const a=pts[i],b=pts[(i+1)%28];
    if(!water&&i%7===1)continue;
    const f=wallFrame(a,b,water?y:c.at(...a));
    block(c.b,f,-.04,f.length+.04,-.5,h,-.18,.22,paint(i%4?'#999486':'#a2a49a'));
  }
  if(water){
    c.polygon(c.b,[pts],y+h-.17,paint('#384f55'));
    c.collision.insert([pts]);
  }
}

export function worksYard(c){
  basin(c);
  collapsed(c);
  // Landings and the service loop from the end of the mapped drive.
  const lane=(w,...pts)=>walk(c,pts.map(([x,z])=>p(x,z)),w,track,.065);
  lane(4.09,[79,136.55],[78.2,108],[75.9,104.6],[41.41,104.6],[39.85,102.96]);
  lane(4.4,[-19,124.54],[36.7,124.54],[39.8,121.58],[39.8,82],[35.7,78.1],[-15.7,78.1],[-19.24,81.8],[-19.24,124.94]);
  lane(2.8,[47,99.6],[57,99.6],[62.3,104.7]);
  lane(3.92,[-15,77],[-15,1],[-19,-3],[-65,-3],[-68,0],[-68,47]);
  lane(2.96,[55.96,29],[55.96,75.5],[60.8,81.1],[60.8,97],[58.7,99.6]);
  lane(3.75,[-59.4,26],[-20.4,26],[-15,25.6]);
  for(const r of [[34.28,84,38.3,112.32],[45.1,96.6,59.9,99.07],[54.44,110,57.74,141],
    [-59.96,22.74,-48.8,25.45]]){
    pad(c,p.rect(...r),'#aaa79f',.064);
  }
  oldTank(c,64.2,61.9,4.06,.86,true);
  for(const [u,v]of [[81.9,49.6],[80.7,74.5],[-38,58.2],[-37.9,81.6]])oldTank(c,u,v,9.41,.136);
  // The three services are linked by a short elevated run visible from above.
  const A=point(c,p(34.1,94),3.58),B=point(c,p(45.86,94),3.55),D=point(c,p(65.31,94),3.42);
  const E=point(c,p(65.31,112.45),3.59);
  beam(c.b,A,B,.267,.267,metal);
  beam(c.b,point(c,p(59.3,94),3.51),D,.267,.267,metal);
  beam(c.b,D,E,.267,.267,metal);
  beam(c.b,point(c,p(65.31,94)),D,.18,.18,metal);
}
