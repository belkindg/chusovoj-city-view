import * as THREE from 'three';
import { beam, pipe, shell } from './plant.js';
import { frame } from './lyamino.js';
import layout from './skalny_mine.json';

const color=h=>new THREE.Color(h);
const metal=color('#646a65'), iron=color('#393f3c'), old=color('#847a69');
const paint=color('#426482'), white=color('#dedfcd'), timber=color('#78604a');
const black=color('#272b2b'), red=color('#ae4537'), ballast=color('#9b907c');
const plan=([x,,z])=>[x,z];
const lift=([x,y,z],h)=>[x,y+h,z];

// The two centre-lines already supply the running rails. Fit the throw rods,
// tapered blades and check rails to them without another diagonal across
// the through gauge. The moving gear must sit outside the platform face.
function points(batch, straight, branch, frog) {
  const strip=(p,rows,w,h,c)=>{
    for(let i=1;i<rows.length;i++) beam(batch,p(...rows[i-1]),p(...rows[i]),w,h,c);
  };
  const guide=(p,q)=>strip(p,[[frog-3.05,q*.82,-.042],[frog-2.39,q,-.042],
    [frog+2.1,q,-.042],[frog+2.84,q*.82,-.042]],.069,.077,iron);
  guide(straight,-.643);
  guide(branch,.622);
  for(const sign of [-1,1]) {
    const p=sign===1 ? straight : branch;
    strip(p,[[.12,sign*.74,-.043],[1.42,sign*.706,-.038],[4.27,sign*.71,-.043]],.055,.061,metal);
    strip(p,[[frog-1.22,sign*.683,-.048],[frog+.67,sign*.668,-.043],
      [frog+1.74,sign*.53,-.044]],.051,.067,metal);
  }
  for(const s of [.55,1.03,2.53]) {
    beam(batch,straight(s,-1.20,-.201),straight(s,2.7,-.201),.147,.146,timber);
    beam(batch,straight(s,-.65,-.082),straight(s,2.5,-.082),.057,.049,iron);
  }
  for(const q of [1.96,2.61])
    beam(batch,straight(.255,q,-.12),straight(1.454,q,-.12),.106,.117,metal);
  beam(batch,straight(.255,2.29,.025),straight(1.454,2.29,.025),.734,.253,iron);
  beam(batch,straight(.279,2.29,.162),straight(1.432,2.29,.162),.764,.075,old);
  for(const q of [2.055,2.537])
    beam(batch,straight(.71,q,.209),straight(.974,q,.209),.04,.052,black);
}

export function westernPoints(batch, axis) {
  // OSM switch 2934742302. The southern leg is a single straight from
  // x 9506.5 to 9546.1. Its railhead gains 761 mm along that run.
  const along=(s,q,h)=>axis.point(axis.length-s,-q,.30+h);
  const diverge=frame([9506.5,-7757.7],87.253,194.807);
  const leg=(s,q,h)=>diverge(s,q,h+s*.761/39.646);
  points(batch,along,leg,31.27);
}

export function minePoints(batch,near,routes,station) {
  for(const [id,sign] of [['main',1],['timberBroad',-1]]) {
    const branch=routes.find(r=>r.id===id).line, line=station.line;
    const base=line.project(plan(branch.point(0))).s;
    const along=(s,q,h)=>line.point(base+sign*s,q,h);
    const leg=(s,q,h)=>branch.point(s,q*sign,h);
    let frog=0;
    while(frog<24 && line.project(plan(branch.point(frog))).distance<1.56) frog+=.1;
    near.add(branch.point(0),close=>points(close,along,leg,frog));
  }
}

function cabinet(batch,near,p) {
  beam(batch,p(-.678,0,.053),p(.678,0,.053),.662,.34,ballast);
  beam(batch,p(-.547,0,.888),p(.547,0,.888),.491,1.439,metal);
  beam(batch,p(-.603,0,1.639),p(.603,0,1.639),.628,.115,old);
  near.add(p(0,0,0),close=>{
    for(const side of [-1,1]) {
      const s=side*.268;
      beam(close,p(s-.237,.253,.889),p(s+.237,.253,.889),.044,1.316,old);
      for(let i=0;i<6;i++)beam(close,p(s-.185,.283,.374+i*.059),p(s+.185,.283,.374+i*.059),.029,.025,metal);
      beam(close,p(s*.25,.292,.866),p(s*.25,.292,1.015),.042,.041,iron);
    }
  });
}

function signal(batch,near,at,x,z,course,high) {
  const y=at(x,z),p=frame([x,z],course,y);
  const h=high?4.83:1.335;
  beam(batch,p(-.412,0,.034),p(.412,0,.034),.817,.442,ballast);
  shell(batch,x,z,y+.24,y+h,.115,.082,white,7);
  shell(batch,x,z,y+.24,y+.742,.129,.122,iron,7);
  beam(batch,p(0,0,h-.352),p(.279,0,h-.352),.09,.064,iron);
  beam(batch,p(0,0,h+.108),p(.279,0,h+.108),.09,.064,iron);
  beam(batch,p(.254,0,h-.596),p(.254,0,h+.398),.463,.137,iron);
  for(const dz of [-.599,-.287,.027,.339]) {
    const a=p(.3,0,h+dz);
    pipe(batch,[a,p(.408,0,h+dz)],.126,black,10,true);
    pipe(batch,[p(.406,0,h+dz),p(.422,0,h+dz)],.087,dz===.027?red:metal,10,true);
    beam(batch,p(.329,0,h+dz+.143),p(.581,0,h+dz+.132),.277,.029,black);
  }
  if(!high)return;
  near.add(p(0,0,h),close=>{
    for(const q of [-.185,.185])
      beam(close,p(-.318,q,.407),p(-.318,q,h+.479),.032,.031,iron);
    for(let k=.51;k<h+.311;k+=.322)
      beam(close,p(-.318,-.191,k),p(-.318,.191,k),.033,.032,iron);
    for(const level of [.467,h-1.006,h+.111])
      beam(close,p(-.329,0,level),p(.023,0,level),.066,.055,iron);
  });
}

export function crossingHut(batch,near,at,collision) {
  // OSM 1028592637 at the level crossing. The building used to be
  // suppressed by the mine replacement polygon without its own mesh.
  const h=layout.buildings.crossing, floor=at(...h.at), p=frame(h.at,h.angle,floor);
  const s=-h.length/2, edge=h.width/2;
  for(const side of [-1,1]){
    const q=side*edge;
    beam(batch,p(s-.17,q,3.151),p(-s+.17,q,3.151),.23,.143,white);
    for(const x of [s,-s]) {
      beam(batch,p(x,q,.643),p(x,q,3.164),.123,.128,white);
      beam(batch,p(x,q,3.129),p(x,0,4.217),.16,.137,paint);
    }
  }
  const door=(.5-h.gates[0].at)*h.width;
  beam(batch,p(s-.43,door,.039),p(s+.03,door,.039),1.47,.15,ballast);
  // The level crossing is on a built-up shoulder about 45 cm above the
  // hut yard. Carry the landing to the foot of the shoulder. A straight
  // terrain ribbon would disappear into it and leave a step off the road.
  const start=-6.53, landing=.658, run=.376, half=.64;
  const high=194.063-floor, low=.116, rise=(high-low)/3;
  const walk=(u,v,y)=>p(start+u,door+v,y);
  for(let i=0;i<4;i++){
    const a=i===0?0:landing+(i-1)*run,b=i===3?s-start-.443:landing+i*run;
    const y=high-i*rise;
    beam(batch,walk(a,0,y-.277),walk(b,0,y-.277),2*half,.554,ballast);
    if(i<3)beam(batch,walk(b-.034,-half,y+.006),walk(b-.034,half,y+.006),.062,.013,white);
  }
  const step=(u,y,d)=>walk(d,u,y);
  collision.flight({point:step},-half,half,landing,run,high,rise,4);
  const rest=landing+run*3;
  collision.flight({point:(u,y,d)=>step(u,y,d+rest)},-half,half,s-start-rest,.34,low,0,1);
  const foot=(x,q)=>{
    const [u,,v]=p(x,q,0); return [u,at(u,v)+.057,v];
  };
  const fence=(u,v,w,t)=>{
    const n=Math.ceil(Math.hypot(w-u,t-v)/1.92);
    let last;
    for(let i=0;i<=n;i++) {
      const a=foot(THREE.MathUtils.lerp(u,w,i/n),THREE.MathUtils.lerp(v,t,i/n));
      beam(batch,lift(a,-.178),lift(a,1.051),.122,.121,white);
      if(last)for(const y of [.31,.758])beam(batch,lift(last,y),lift(a,y),.074,.107,paint);
      last=a;
    }
  };
  fence(-3.926,4.338,3.786,4.338);
  fence(-3.926,door+1.129,-3.926,4.338);
  for(const x of [9518.07,9520.024]){
    const z=-7755.027;
    const point=frame([x,z],87.25,at(x,z));
    cabinet(batch,near,point);
    collision.insert([[[-.57,-.25],[.57,-.25],[.57,.25],[-.57,.25]].map(([s,q])=>plan(point(s,q,0)))]);
  }
  signal(batch,near,at,9561.52,-7768.18,78,true);
  signal(batch,near,at,9560.21,-7756.735,87,false);
}
