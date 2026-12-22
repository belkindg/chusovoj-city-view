// Чкалова, 39. Two intersecting ridges by the road to Gastello.
// Aug 2025 from the three arms of the junction. Position of rear doors,
// small windows and cars is approximate. Keep the original OSM identity.
import * as THREE from 'three';
import {block,plane,wallFrame,windowAt} from './architecture.js';
import {beam} from './plant.js';
import {parkedCar} from './newtown_parking_cars.js';

export const cornerId='232950994';
export const cornerWall=[[202.9,861.2],[212.9,861.2],[212.9,874.2],[219.5,874.2],
  [219.5,884.2],[197.75,884.2],[197.75,874.2],[202.9,874.2]];
const paint=v=>new THREE.Color(v);
const brick=paint(0xcfaf8c),eave=paint(0x76382e),roof=paint(0xc13f2c);
const zinc=paint(0x898883),pale=paint(0xede4cd),slate=paint(0x6a625a);
const panes=paint(0x435259),glass=paint(0x9ba197),red=paint(0xa43730),leaf=paint(0x564135);

export function cornerHouse(c){
  const {b,at}=c,base=5.34,wall=4.08,H=9.47;
  const frames=cornerWall.map((a,i)=>wallFrame(a,cornerWall[(i+1)%cornerWall.length],base));
  function surface(f,l,r,low,high,col=brick,d=0){
    const uv=(u,y)=>[u/2.21,y/1.81],p=f.point;
    c.brick.quad(p(l,low,d),p(r,low,d),p(r,high,d),p(l,high,d),col,
      [uv(l,low),uv(r,low),uv(r,high),uv(l,high)]);
  }
  function sash(f,u,a=1.14,w=1.15,h=1.63){
    windowAt(b,f,u,a,w,h,.015,pale,panes,{panes:2,sashes:1});
    plane(b,f,u-w/2,u+w/2,a+h*.72,a+h*.72+.049,.083,pale);
  }
  function triangular(f,u,low,w,h){
    const p=(a,k,d)=>f.point(u+a,low+k,d);
    b.face(p(-w,0,.028),p(w,0,.028),p(0,h,.028),glass);
    for(const v of [-w,w]){
      beam(b,p(0,h,.065),p(v,0,.065),.089,.084,pale);
      beam(b,p(v,0,.065),p(0,0,.065),.096,.09,pale);
      beam(b,p(v*.43,0,.059),p(v*.43,h*.57,.059),.044,.046,pale);
    }
    beam(b,p(0,0,.075),p(0,h,.075),.096,.09,pale);
  }
  // The front and rear windows sit within the high gable, below its vent.
  function gable(f,u,lo,half,hi,light){
    const p=f.point;
    c.brick.face(p(u-half,lo),p(u+half,lo),p(u,hi),brick,
      [[(u-half)/2.21,lo/1.81],[(u+half)/2.21,lo/1.81],[u/2.21,hi/1.81]]);
    if(light){
      triangular(f,u,lo+.74,half*.292,2.12);
      plane(b,f,u-.156,u+.156,hi-1.31,hi-1.07,.045,leaf);
    }
  }
  for(const [i,f]of frames.entries()){
    block(b,f,0,f.length,-.83,.19,-.17,.031,slate);
    surface(f,0,f.length,.19,wall);
    if(i===0||i===3||i===5)gable(f,5,wall,5,H,i===0);
    if(i===7||i===1)for(const x of [1.42,4.63,7.84,11.05])sash(f,x);
    if(i===3)for(const x of [1.9,5.05,8.2])sash(f,x);
    if(i===4){
      gable(f,11.6,wall,5,H,true);
      for(const x of [2,5.1,8.45,11.6,14.7,18,20.3])sash(f,x,1,x<7||x>17?1.29:1.89);
    }
    if(i===0){sash(f,1.43);sash(f,8.55);}
  }
  // The ridges meet at the same elevation. Continue the short rear ridge
  // down to its separate gable, leaving no open triangles in the valleys.
  function pitched(f,start,end,half,hi,lo){
    const p=(u,q,y)=>f.point(u,y,q);
    for(const d of [-1,1]){
      const a=d*(half+.38),v=lo-(hi-lo)*.38/half;
      const len=Math.hypot(a,hi-v)/2.8;
      c.slate.quad(p(a,start,v),p(a,end,v),p(0,end,hi),p(0,start,hi),roof,
        [[start/2.9,0],[end/2.9,0],[end/2.9,len],[start/2.9,len]]);
      for(const q of [start,end])beam(b,p(a,q,v),p(0,q,hi),.14,.15,eave);
      beam(b,p(a,start,v),p(a,end,v),.13,.15,eave);
      beam(b,p(a,start,v-.11),p(a,end,v-.11),.105,.104,zinc);
    }
    beam(b,p(0,start,hi),p(0,end,hi),.16,.15,roof);
  }
  const long=wallFrame([207.9,861.2],[208.9,861.2],base);
  pitched(long,-23.48,.42,5,H,wall);
  pitched(wallFrame([197.75,879.2],[197.75,878.2],base),-22.14,.42,5,H,wall);
  for(const q of [6.47,10.08]){
    const light=(u,k,d)=>long.point(-u,H-(H-wall)*u/5+d,-q+k);
    b.quad(light(2.32,-.39,.065),light(2.32,.39,.065),light(3.14,.39,.065),light(3.14,-.39,.065),eave);
    b.quad(light(2.4,-.3,.08),light(2.4,.3,.08),light(3.07,.3,.08),light(3.07,-.3,.08),panes);
  }
  for(const [i,u]of [[1,.32],[7,12.66],[4,.41],[4,21.3]]){
    const f=frames[i];
    beam(b,f.point(u,-.19,.15),f.point(u,3.71,.15),.093,.089,zinc);
    beam(b,f.point(u,3.71,.15),f.point(u,3.64,.42),.106,.104,zinc);
  }
  // North porch and door facing the gravel parking apron.
  const porch=[[205.66,858.54],[210.14,858.54],[210.14,861.23],[205.66,861.23]];
  c.collision.insert([porch]);
  for(let i=0;i<4;i++){
    if(i===2)continue;
    const f=wallFrame(porch[i],porch[(i+1)%4],base);
    surface(f,0,f.length,-.54,2.83);
    if(i){sash(f,f.length*.5,1.1,1.15,1.28);continue;}
    gable(f,2.24,2.83,2.24,5.18,false);
    block(b,f,.98,3.5,-.09,2.35,.006,.07,pale);
    for(const u of [1.11,2.285]){
      plane(b,f,u,u+1.085,.17,2.21,.079,panes);
      plane(b,f,u,u+1.085,.64,.71,.086,pale);
    }
    block(b,f,2.11,2.18,.84,1.27,.08,.145,zinc);
    for(let j=0;j<3;j++)block(b,f,.64,3.84,-.49,.075-j*.138,.38*j,.38*(j+1),slate);
  }
  pitched(wallFrame([207.9,858.54],[208.9,858.54],base),-2.69,.27,2.24,5.18,2.83);
  // Brick piers and stepped sheet panels. The driveway stays open.
  function fence(a,v){
    const f=wallFrame(a,v,base),n=Math.ceil(f.length/3.46),step=f.length/n;
    const foot=u=>{const [x,,z]=f.point(u,0);return at(x,z)-base;};
    for(let i=0;i<=n;i++){
      const u=i*step,h=foot(u);
      block(c.brick,f,u-.185,u+.185,h-.13,h+1.99,-.185,.185,brick);
      block(b,f,u-.22,u+.22,h+1.99,h+2.08,-.22,.22,red);
      if(i===n)break;
      const top=Math.max(h,foot(u+step));
      block(b,f,u+.14,u+step-.14,Math.min(h,foot(u+step))-.09,top+.18,-.088,.088,slate);
      for(const d of [-.042,.042])c.metal.quad(f.point(u,h+.112,d),f.point(u+step,foot(u+step)+.112,d),
        f.point(u+step,top+1.83,d),f.point(u,top+1.83,d),red,[[0,0],[4,0],[4,1],[0,1]]);
      block(b,f,u,u+step,top+1.8,top+1.85,-.062,.062,eave);
    }
    c.collision.insert([[-.079,.079].flatMap((d,i)=>(i?[f.length,0]:[0,f.length]).map(u=>{
      const [x,,z]=f.point(u,0,d);return [x,z];
    }))]);
  }
  fence([203.7,860.6],[196.1,864.2]);
  fence([196.1,864.2],[194,876.2]);fence([194,876.2],[196.9,902]);
  fence([196.9,902],[220,902]);
  const ground=(x,z)=>at(x,z)+.049;
  for(const car of [[202.4,857.2,14,'vaz2109',0xd1d2cb],[213.95,856.83,175,'niva',0xaaa391],
    [217.26,856.9,177,'vaz2107',0x65727a]])parkedCar(c,car,ground);
}
