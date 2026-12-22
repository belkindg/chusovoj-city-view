// Street furniture and planting within the works. Positions reconstructed in
// .build/plant/lanes15/edges.py, with cut-outs for tracks and intersecting paths.
// Only lamp silhouettes are needed at distance. The rest shares the site cells.
import * as THREE from 'three';
import { beam, disc, shell } from './plant.js';
import { bench, bin, heading, sphere } from './plant_square.js';

const color = s => new THREE.Color(s);
const dark = color('#353939'), zinc = color('#7d837f'), enamel = color('#355b51');
const milk = color('#ede6ce'), base = color('#ddd8c6'), post = color('#a49f93');
const slab = color('#a49e92'), paint = color('#315c89'), rust = color('#57473a');
const stone = ['#bab8aa','#c8c4b5','#b4b1a3','#b6b5ad','#d2ccbb'].map(color);

function lamp(mesh, at, [x,z,course,park]) {
  const y = at(x,z), align = heading(x,z,course);
  const p = (f,h,l) => align(f,y+h,l);
  const shaft = (b,lo,hi,r0,r1,c) => shell(b,x,z,y+lo,y+hi,r0,r1,c,7);
  mesh.far([x,z], b => {
    if (park) {
      shaft(b,-.15,.48,.15,.103,dark);
      shaft(b,.48,3.93,.068,.042,dark);
      sphere(b,x,y+4.15,z,.245,milk,7);
    } else {
      shaft(b,-.18,1.28,.18,.152,base);
      shaft(b,1.28,7.81,.152,.092,post);
      const arm = [[0,7.45],[.47,8.16],[.82,8.42],[1.15,8.5],[2.13,8.48]];
      for (let i=1;i<arm.length;i++) beam(b,p(...arm[i-1]),p(...arm[i]),.078,.078,dark);
      beam(b,p(1.72,8.4),p(2.41,8.42),.39,.149,zinc);
      beam(b,p(1.78,8.27),p(2.37,8.29),.324,.125,milk);
    }
  });
  mesh.near([x,z], b => {
    if (park) {
      for (const [h,r] of [[.13,.16],[.48,.112],[.59,.094],[3.58,.077],[3.82,.105]]) {
        shaft(b,h-.055,h,r*.68,r,dark);
        shaft(b,h,h+.044,r,r*.66,dark);
      }
      shaft(b,3.83,4,.06,.18,dark);
      for (const side of [-1,1]) {
        beam(b,p(0,3.53),p(0,3.79,side*.22),.032,.03,dark);
        beam(b,p(0,3.79,side*.22),p(0,3.94,side*.118),.032,.03,dark);
      }
    } else {
      for (const h of [7.13,7.63]) shaft(b,h,h+.085,.115,.115,dark);
      beam(b,p(0,7.16),p(.77,8.38),.042,.042,zinc);
      beam(b,p(1.68,8.319),p(2.45,8.339),.413,.029,dark);
      beam(b,p(2.12,8.5),p(2.12,8.69),.12,.11,zinc);
      beam(b,p(.132,1.62),p(.132,2.02),.16,.104,dark);
      beam(b,p(.197,1.65),p(.197,1.99),.128,.03,zinc);
      shaft(b,.02,.15,.213,.211,rust);
    }
  });
}

// Keep the tops of kerbstones level with the raised approach to a crossing.
function kerb(mesh, at, profile, points) {
  const level = (x,z) => {
    for (const section of profile?.sections ?? []) {
      const y = section.heightAt(x,z);
      if (y !== undefined) return y;
    }
    return at(x,z)+.135;
  };
  for (let i=1;i<points.length;i++) {
    const [x,z]=points[i-1], dx=points[i][0]-x, dz=points[i][1]-z;
    const length=Math.hypot(dx,dz), count=Math.max(1,Math.round(length/1.03));
    if (length<.05) continue;
    const p=(s,h)=>[x+dx*s,level(x+dx*s,z+dz*s)+h,z+dz*s];
    for (let k=0;k<count;k+=24) {
      const t=k/count;
      mesh.near([x+dx*t,z+dz*t],b=>{
        for (let j=k;j<Math.min(count,k+24);j++) {
          const start=(j+.008)/count, end=(j+.992)/count;
          const height=((j===0 && i===1)||(j===count-1 && i===points.length-1)) ? -.041 : -.026;
          const shade=stone[(j*7+i)%stone.length];
          beam(b,p(start,height),p(end,height),.159,.155,shade);
        }
      });
    }
  }
}

function guard(b, at, line) {
  for (let i=0;i<line.length;i++) {
    const [x,z]=line[i], y=at(x,z);
    shell(b,x,z,y-.12,y+.145,.115,.097,post,6);
    beam(b,[x,y+.12,z],[x,y+1.02,z],.069,.069,enamel);
    beam(b,[x,y+.89,z],[x,y+.987,z],.079,.079,base);
    if (!i) continue;
    const [a,c]=line[i-1], from=at(a,c);
    const f=(t,h)=>[a+(x-a)*t,from+t*(y-from)+h,c+(z-c)*t];
    for (const h of [.26,1.015]) beam(b,f(0,h),f(1,h),.054,.058,enamel);
    for (const t of [.09,.91]) beam(b,f(t,.26),f(t,1),.038,.033,enamel);
    beam(b,f(.09,.26),f(.91,1),.029,.029,enamel);
    beam(b,f(.91,.26),f(.09,1),.029,.029,enamel);
  }
}

function rest(b, at, [x,z,course]) {
  const y=at(x,z), p=heading(x,z,course);
  for (let j=0;j<3;j++) {
    const l=-.71+j*1.07;
    beam(b,p(-.56,y+.024,l),p(1.15,y+.024,l),1.055,.16,slab);
  }
  const [u,,v]=p(0,y,1.55);
  bench(b,at,[x,z,course],.105);
  bin(b,at,[u,v],paint,y+.105-at(u,v));
  shell(b,u,v,y+.658,y+.747,.25,.25,dark,8);
  shell(b,u,v,y+.74,y+.75,.247,.18,paint,8);
  disc(b,u,v,y+.743,.184,dark,8);
  for (const l of [-.75,.75]) {
    beam(b,p(-.21,y+.48,l),p(.23,y+.48,l),.063,.073,dark);
    beam(b,p(-.22,y+.785,l),p(.2,y+.785,l),.054,.063,dark);
    beam(b,p(.186,y+.53,l),p(.186,y+.788,l),.045,.045,dark);
  }
}

const soil=color('#675943'), bark=color('#544c3e');
const greens=['#777e42','#656c34','#9e9c59','#535f36','#817f3f'].map(color);
function treeFoot(batch,at,[x,z,h,kind]) {
  const y=at(x,z), theta=x*.37+z*.61;
  let seed=Math.floor((x*23-z*41)*1000);
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const ground=(a,r,dy)=> {
    const u=x+Math.cos(a)*r, v=z+Math.sin(a)*r;
    return [u,at(u,v)+dy,v];
  };
  const rim=Array.from({length:10},(_,i)=>ground(theta+i*Math.PI/5,.35+rand()*.29,.028));
  for(let i=0;i<10;i++) {
    batch.face(rim[i],rim[(i+1)%10],[x,y+.036,z],soil);
    const a=theta+i*2.4, d=.39+rand()*.35, c=greens[Math.floor(rand()*5)];
    for(let k=0;k<4;k++) {
      const t=a+rand()*.22, r=d+rand()*.085;
      batch.face(ground(t,r,.008),ground(t+.081,r,.008),ground(t+.12,r+.083,.095+rand()*.2),c);
    }
  }
  // Match the tapered five-sided instanced birch trunk in world.js.
  if (kind===2) {
    for(let i=0;i<29;i++) {
      const t=theta+2*Math.PI*(i+.5)/5, dy=(.025+.34*rand())*h;
      const r=h*.15*(.085-.045*dy/(h*.84)), d=r*.81+.002;
      const f=(u,v)=>[x+Math.sin(t)*d+Math.cos(t)*u,y+dy+v,z+Math.cos(t)*d-Math.sin(t)*u];
      const w=r*(.19+.32*rand()), hh=.008+.026*rand();
      batch.quad(f(-w,-hh),f(.6*w,0),f(w,hh),f(-.9*w,.6*hh),bark);
    }
  }
}

export function drawVerge(mesh, site, at, profiles) {
  const street=site.street;
  if (!street) return;
  // Landing is flush with the workshop threshold. Stop at the edge of the sidewalk.
  mesh.far(street.porch[0],b=>{
    const [a,c,d,e]=street.porch;
    const p=(s,t)=>{
      const x=(a[0]*(1-t)+c[0]*t)*(1-s)+(e[0]*(1-t)+d[0]*t)*s;
      const z=(a[1]*(1-t)+c[1]*t)*(1-s)+(e[1]*(1-t)+d[1]*t)*s;
      return [x,at(x,z)+.146,z];
    };
    for(let i=0;i<3;i++) for(let j=0;j<2;j++) {
      const left=i/3, right=left+.33, q=j/2;
      b.quad(p(left,q),p(left,q+.494),p(right,q+.494),p(right,q),stone[1+(i+j)%3]);
    }
  },true);
  for(const l of street.lamps) lamp(mesh,at,l);
  for(const [id,points] of street.curbs) kerb(mesh,at,profiles.get(id),points);
  for(const row of street.rails) mesh.near(row[0],b=>guard(b,at,row));
  for(const s of street.seats) mesh.near(s,b=>rest(b,at,s));
  for(const t of street.trees) mesh.near(t,b=>treeFoot(b,at,t));
}
