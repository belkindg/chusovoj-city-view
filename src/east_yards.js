import * as THREE from 'three';
import { beam } from './plant.js';
import { hallDetails } from './plant_halls.js';
import { furniture, playground } from './municipal.js';
import { addVehicle } from './vehicles.js';
import { worksMaterial } from './works.js';
import eastLayout from './east_yards.json';
import {tchaikStreet, tchaikYards} from './tchaik_street.js';
import lowrise from './newtown_lowrise.json';

const layout=tchaikYards(eastLayout);
const tint=hex=>new THREE.Color(hex);
const curb=tint('#bbb9aa'),shade=tint('#858478');
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const between=([x,z],[u,v],f)=>[x+(u-x)*f,z+(v-z)*f];
const lift=(p,at,y)=>[p[0],at(...p)+y,p[1]];

// Subdivide a long pavement along each dimension independently so that a
// narrow strip along a 68 m wall follows the actual ground without sagging.
export function pavement(batch,at,[a,b,c,d],tone,y=.086,raised=false,spacing=1.25){
  const n=Math.max(1,Math.ceil(Math.max(dist(a,b),dist(c,d))/spacing));
  const m=Math.max(1,Math.ceil(Math.max(dist(a,d),dist(b,c))/spacing));
  const row=i=>{
    const A=between(a,b,i/n),B=between(d,c,i/n);
    return Array.from({length:m+1},(_,j)=>lift(between(A,B,j/m),at,y));
  };
  const side=(p,q)=>{
    const bottom=([x,h,z])=>[x,h-y-.05,z];
    batch.quad(p,q,bottom(q),bottom(p),shade);
  };
  let u=row(0);
  for(let i=1;i<=n;i++){
    const v=row(i);
    for(let j=1;j<=m;j++){
      batch.quad(u[j-1],v[j-1],v[j],u[j],tone);
      if(i===1)side(u[j],u[j-1]);
      if(i===n)side(v[j-1],v[j]);
    }
    side(u[0],v[0]);side(u[m],v[m]);
    if(raised) beam(batch,u[m],v[m],.099,.057,curb);
    u=v;
  }
}

// Cut back only the old generated canopy along the shopfronts. The new
// trees already take the survey outlines, door approaches and parking into account.
export function eastPlantings(trees,distanceToEdge,keepPlanting=()=>true){
  const trimmed=[];
  const cleared=new Set((layout.cleared||[]).map(([x,z])=>x+','+z));
  for(const t of trees){
    const [x,z,h,k,v]=t;
    if(x>-974&&x<2026&&z>1140&&z<3480&&cleared.has(x+','+z))continue;
    if((x===485.6&&z===2927.7)||(x===557.4&&z===2978.2))continue;
    if(x>839&&x<885&&z>3306&&z<3317)continue;
    if((x===861&&z===3364)||(x===859.6&&z===3363)||(x===879&&z===3364))continue;
    if(x>138&&x<163&&z>2815&&z<2860 || x>895&&x<951&&z>3186&&z<3229 ||
       x>851&&x<878&&z>3162&&z<3198)continue;
    if(x<337||x>1000||z<2184||z>3140){trimmed.push(t);continue;}
    let height=h;
    for(const [a,b,r] of layout.front){
      if(x<Math.min(a[0],b[0])-r||x>Math.max(a[0],b[0])+r||z<Math.min(a[1],b[1])-r||z>Math.max(a[1],b[1])+r)continue;
      const [d]=distanceToEdge(x,z,a,b);
      if(d<4.5){height=0;break;}
      if(d<r)height=Math.min(height,1.2+v*.15);
    }
    if(height>0)trimmed.push(height===h?t:[x,z,height,6,v]);
  }
  return trimmed.concat(layout.trees.filter(keepPlanting),[
    [446.3,2935.9,11.6,0,4],[572.2,2981.5,12.2,2,4],
    [855.25,3366,3.22,0,2],[872.27,3361.73,6.61,0,3],[864.3,3365.6,1.27,6,4],
    [832.84,3331.75,5.38,0,3],[846.7,3330.03,3.76,0,1],[852.7,3327.69,1.51,6,2],
    [862.51,3328.48,1.67,6,3],[875.65,3329.57,4.62,0,2],[890.4,3329.8,2.36,0,3],
    [840.38,3259.78,4.79,0,2],[868.47,3259.58,6.17,0,4],[879.72,3261.86,8.14,0,1],
    [898.4,3201.2,4.4,0,1],[898.6,3216.5,6.8,0,2],[899.3,3222.1,4.5,0,4],
    [936.7,3221.3,2.6,6,4],[934.1,3220.1,1.8,6,2],[938.7,3201.2,1.8,6,1],
    [813.5,3171.6,10.5,1,2],[817,3168.1,9,0,0],[810.4,3162.8,8.2,0,3],
    [843,3175,6.5,1,4],[847.6,3178,5.7,0,2],[850.4,3171.8,7.4,0,5],
    [148.4,2856.63,1.3,6,1],[148.1,2855.4,.99,6,3],[147.7,2854.21,1.2,6,5]
  ]);
}

const vehicles=['vaz2109','niva','vaz2107','vaz2109','vaz2107'];
const paints=['#52616d','#bcbdbb','#f4efe2','#804637','#334755','#a3a8ae','#575c50','#9a3730','#405677'];
export function eastYards(ground,scene,Triangles){
  const at=ground.heightAt;
  const details=hallDetails(Triangles,scene,worksMaterial,'Дворы Чайковского и Лысьвенской',true);
  const shades=['#918d80','#a6a297','#b6afa0','#a49b85'].map(tint);
  const surface=new Triangles(),asphalt=tint('#797a76');
  // Parkovaya and Shlyapina have new access strips following the actual
  // end garages. Match the previous strips by all four corners.
  const retired=new Set(lowrise.retired.map(p=>p.join(',')));
  for(const [poly,k] of layout.walk){
    if(retired.has(poly.join(',')))continue;
    pavement(surface,at,poly,shades[k],k===3?.041:.066+k*.018,k===2&&dist(...poly)>6);
  }
  for(const p of layout.pads)pavement(surface,at,p,asphalt,.081);
  for(const [x,z,theta] of layout.activity){
    const b=new THREE.Vector2(Math.sin(theta*Math.PI/180),-Math.cos(theta*Math.PI/180));
    const place=(s,q)=>[x+s*b.x-q*b.y,z+s*b.y+q*b.x];
    pavement(surface,at,[place(-4,-2.7),place(4,-2.7),place(4,4.6),place(-4,4.6)],tint('#c0a879'),.076);
    details.add([x,0,z],batch=>{
      playground(batch,at,{at:[x,z],angle:theta});
      furniture(batch,at,['bench',...place(-3.1,.55),theta-90]);
      furniture(batch,at,['sandbox',...place(2.94,2.88),theta]);
    });
  }
  for(const item of layout.seats)details.add([item[1],0,item[2]],b=>furniture(b,at,item));
  for(const [j,[x,z,course]] of layout.cars.entries()){
    details.add([x,0,z],batch=>{
      // The sloped parking edge is sampled under both axles.
      const a=course*Math.PI/180;
      const delta=(x1,z1)=>at(x+x1,z+z1)-at(x-x1,z-z1);
      const sx=delta(Math.sin(a)*1.26,-Math.cos(a)*1.26)/2.52;
      const sz=delta(Math.cos(a)*.72,Math.sin(a)*.72)/1.44;
      const start=batch.position.length;
      addVehicle(batch,{add:(_,render)=>render(batch)},[x,at(x,z)+.09,z],course,vehicles[j%5],{paint:paints[j%9]});
      for(let i=start;i<batch.position.length;i+=3){
        const u=batch.position[i]-x,v=batch.position[i+2]-z;
        batch.position[i+1]+=sx*(u*Math.sin(a)-v*Math.cos(a))+sz*(u*Math.cos(a)+v*Math.sin(a));
      }
    });
  }
  tchaikStreet({surface,at,details,pavement});
  const mesh=surface.mesh(worksMaterial);
  mesh.name='Чайковского и Лысьвенская · тротуары, дворы и парковка';
  scene.add(mesh);
  return details.update;
}
