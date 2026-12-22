// Forecourt and gardens of the Palace of Culture, Lenina 45.
// August 2025 street panoramas, May 2019 street views, overhead imagery,
// OSM footprints and the tourist centre's photographs of the 2026 works.
// Existing palace and art-school models remain in the architecture layer.
import * as THREE from 'three';
import { block, wallFrame, plane, windowAt, hippedRoof, doorAt } from './architecture.js';
import { beam } from './plant.js';
import { artSchool } from './kdc_school.js';
import { furniture } from './municipal.js';
import { reviewedHouses, fitHouse } from './reviewed_houses.js';
import { pavement } from './east_yards.js';
import { plan, local, rect, kdcReplacements } from './kdc_plan.js';
import { gardens, frontage } from './kdc_gardens.js';
import { memorial, metalGarden, leninSquare } from './kdc_monuments.js';
export { kdcGrade, kdcTrees, kdcReplacements, keepKdcFence } from './kdc_plan.js';

const C=value=>new THREE.Color(value);
const iron=C('#3a4142'),grey=C('#b5b2a8'),cream=C('#f8f3e1'),blue=C('#536975'),glass=C('#42555c');
const toWorld=(p,y)=>[p[0],y,p[1]];
function neighbours({body,trim,base,polygon,collision},buildings){
  for(const [,,rings,id]of buildings){
    if(!kdcReplacements.has(id))continue;
    const flat=rings[0];
    const outline=Array.from({length:flat.length/2},(_,i)=>[flat[2*i],flat[2*i+1]]);
    const rear=id==='229823083',pink=id==='230604697';
    const floor=outline.reduce((a,p)=>a+base(...p),0)/4;
    const top=rear?4.21:pink?3.68:3.09;
    const paint=C(rear?'#e9e4df':pink?'#e69781':'#b8ad99');
    const bands=C(pink?'#9f9188':'#978d7e');
    const roof=pink?C('#778891'):C('#797972');
    collision.insert([outline]);
    const edges=outline.map((a,i)=>wallFrame(a,outline[(i+1)%4],floor));
    for(const [i,f] of edges.entries()){
      const l=f.length, sill=pink?.72:rear?.17:.38;
      plane(body,f,0,l,-1.27,top,0,paint);
      block(body,f,0,l,-1.3,sill,-.025,.018,bands);
      block(body,f,-.044,l+.044,top-.17,top,-.068,.113,cream);
      block(body,f,-.05,l+.05,top,top+.083,-.08,.14,roof);
      if(pink){
        // The one-storey pink school annex has triple casements and
        // a short entrance porch on the drive towards the shop at 44A.
        block(trim,f,-.01,l+.01,sill-.025,sill+.043,-.03,.079,cream);
        const windows=[[.18,.5,.8],[.56],[.22,.5,.78],[.73]][i];
        for(const w of windows)windowAt(trim,f,l*w,1.32,2.01,1.46,.018,cream,glass,{panes:3,sashes:1});
        if(i===3||i===1){
          const u=i===3?l*.25:l*.27;
          doorAt(trim,f,u,.26,1.28,2.21,.034,cream,blue);
          block(trim,f,u-.89,u+.89,-.28,.251,0,1.03,grey);
          block(trim,f,u-1,u+1,2.58,2.68,-.01,1.21,blue);
          for(const q of [-.83,.83])beam(trim,f.point(u+q,.24,1),f.point(u+q,2.63,1),.05,.05,iron);
        }
        beam(trim,f.point(.16,.07,.137),f.point(.16,top,.137),.075,.091,grey);
      }else if(i===2 || i===3&&!rear){
        const n=rear?3:i===2?3:1;
        for(let j=0;j<n;j++){
          const u=(j+.5)*l/n, w=rear?.72:1.29;
          block(trim,f,u-w-.07,u+w+.07,.09,2.61,-.02,.053,iron);
          for(const sign of [-1,1]){
            const a=u+.5*w*sign;
            block(trim,f,a-w*.5+.014,a+w*.5-.014,.12,2.56,.052,.083,
              rear?C(['#4a7b8a','#766783','#8d9a9d'][j]):C('#607575'));
            beam(trim,f.point(u+.125*sign,1.05,.129),f.point(u+.125*sign,1.27,.129),.036,.032,grey);
          }
          if(rear){
            for(let k=0;k<6;k++)block(trim,f,u-.49,u+.49,3.01+.102*k,3.064+.102*k,0,.064,blue);
            block(trim,f,u-.33,u+.33,1.69,1.94,.085,.095,cream);
          }
        }
        if(rear)block(trim,f,-.16,l+.16,2.67,2.78,-.08,.45,blue);
      }
    }
    hippedRoof(body,polygon,outline,floor+top+.08,pink?1.81:rear?.02:.58,roof,'hip',paint);
    if(pink){
      // Low, four-sided standing seam roof. Keep the hips on the measured
      // footprint, including the slight skew of the original walls.
      const at=(a,h)=>toWorld(a,floor+top+.08+h);
      const mid=(a,b,t=.5)=>a.map((v,k)=>v+(b[k]-v)*t);
      const center=mid(mid(outline[0],outline[1]),mid(outline[2],outline[3]));
      const e=outline.map(p=>mid(center,p,1+.31/Math.hypot(p[0]-center[0],p[1]-center[1])));
      const a=mid(e[0],e[3]),b=mid(e[1],e[2]);
      const frac=.41*Math.hypot(e[0][0]-e[3][0],e[0][1]-e[3][1])/Math.hypot(e[0][0]-e[1][0],e[0][1]-e[1][1]);
      const left=at(mid(a,b,frac),1.82),right=at(mid(a,b,1-frac),1.82);
      beam(trim,left,right,.105,.079,grey);
      for(let i=0;i<4;i++)beam(trim,at(e[i],.018),i===0||i===3?left:right,.073,.052,grey);
    }
  }
}

// Registration uses the existing surveyed footprints, elevations and
// staircase dimensions. Only fittings are added to the existing portico.
function entranceFittings(env){
  const {trim,base}=env;
  const edge=(id,i)=>{
    const {outline,profile}=reviewedHouses.find(h=>h.id===id).wings[0];
    return wallFrame(outline[i],outline[(i+1)%outline.length],fitHouse(outline,profile,{heightAt:base}).base);
  };
  const f=edge('54947335',17),l=f.length,dark=C('#423b39'),face=C('#554946');
  for(let i=0;i<6;i++){
    const h=.94*(1-i/6),d=.59+i*.33;
    block(trim,f,1.31,l-1.31,h-.013,h+.012,d,d+.337,dark);
    block(trim,f,1.309,l-1.309,h-.16,h,d+.328,d+.341,face);
  }
  for(const u of [1.46,l-1.46,l/2-2.07,l/2+2.07]){
    for(const j of [0,2,4,5]){
      const d=.74+.33*j,h=.94*(1-j/6);
      beam(trim,f.point(u,h,d),f.point(u,h+.844,d),.044,.044,iron);
    }
    beam(trim,f.point(u,1.847,.61),f.point(u,.945,2.497),.054,.061,iron);
  }
  const wood=C('#8b6442'),carved=C('#573925');
  for(let j=2;j<=4;j++){
    const u=.79+(l-1.58)*(j+.5)/7;
    for(const sign of [-1,1]){
      const a=u+.41*sign;
      block(trim,f,a-.376,a+.376,.988,3.614,-2.485,-2.448,wood);
      for(let k=0;k<4;k++){
        const radius=.226,h=1.315+k*.646;
        const panel=i=>f.point(a+radius*Math.cos(Math.PI*i/4),h+radius*Math.sin(Math.PI*i/4),-2.431);
        for(let t=0;t<8;t++){
          trim.face(panel(t),panel(t+1),f.point(a,h,-2.439),carved);
          beam(trim,panel(t),panel(t+1),.027,.03,wood);
        }
      }
      beam(trim,f.point(u+sign*.103,1.87,-2.378),f.point(u+sign*.103,2.19,-2.378),.031,.041,cream);
    }
  }
  // Slender rain pipes and returns at the exposed corners.
  const vermilion=C('#a2392b');
  for(const i of [15,19]){
    const g=edge('54947335',i);
    const a=i===15?1.29:g.length-1.29;
    beam(trim,g.point(a,.67,.164),g.point(a,14.97,.164),.105,.106,grey);
    for(let j=0;j<6;j++){
      const u=i===15?g.length-.72:.72;
      block(trim,g,u-.51,u+.51,.94+.53*j,1.429+.53*j,0,.091,vermilion);
    }
    for(const u of [.27,g.length-.27])block(trim,g,u-.19,u+.19,.726,14.96,.006,.149,vermilion);
  }
  artSchool(env,edge('230604700',3));
}

// A single local batch for the survey, with small fittings culled beyond
// the adjacent blocks. Pavement vertices follow the same terrain as walking.
export function kdcSquare(ground,world,{Triangles,collision,polygon},buildings){
  const body=new Triangles(),trim=new Triangles(),paving=new Triangles();
  const scene=new THREE.Group(), nearby=new THREE.Group();
  const base=ground.heightAt, at=(s,q)=>base(...plan(s,q));
  const stop=(a,b,l,r)=>collision.insert([rect(a,b,l,r)]);
  const paths=[];
  const pad=(a,b,l,r,tone,y=.114)=>pavement(paving,base,rect(a,b,l,r),tone,y);
  const deck=(a,b,l,r,low,high,tone,batch=body)=>{
    block(batch,wallFrame(plan(a,r),plan(b,r),0),0,b-a,low,high,0,r-l,tone);
  };
  function path(a,b,l,r,height){
    paths.push({lift:0,contains(x,z){
      if(x< -148||x>147||z< -1520||z> -1300)return false;
      const [s,q]=local(x,z);
      return s>=a&&s<=b&&q>=l&&q<=r;
    },heightAt:(x,z)=>typeof height==='number'?height:height(...local(x,z))});
  }
  function lane(a,l,b,r,width,tone,y=.112){
    const len=Math.hypot(b-a,r-l),u=(r-l)*width/(2*len),v=(a-b)*width/(2*len);
    pavement(paving,base,[plan(a-u,l-v),plan(b-u,r-v),plan(b+u,r+v),plan(a+u,l+v)],tone,y);
  }
  function bench(s,q,angle=69,level=.135){
    const rad=(angle-69)*Math.PI/180,a=Math.cos(rad),b=Math.sin(rad);
    const y=at(s,q)+level;
    furniture(trim,()=>y,['plaza-bench',...plan(s,q),angle]);
    furniture(trim,()=>y,['plaza-bin',...plan(s+1.46*a,q+1.46*b)]);
    const f=wallFrame(plan(s-1.05*a,q-1.05*b),plan(s+1.54*a,q+1.54*b),y);
    collision.insert([[f.point(0,0,-.24),f.point(f.length,0,-.24),f.point(f.length,0,.24),f.point(0,0,.24)].map(([x,,z])=>[x,z])]);
  }
  const env={body,trim,paving,base,at,Triangles,scene:nearby,polygon,collision,stop,path,paths,pad,deck,lane,bench};
  neighbours(env,buildings);
  entranceFittings(env);
  gardens(env);
  frontage(env);
  memorial(env);
  metalGarden(env);
  leninSquare(env);
  const material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
  const volume=body.mesh(material),small=trim.mesh(material);
  volume.castShadow=small.castShadow=true;
  scene.add(paving.mesh(material),volume,nearby);
  nearby.add(small);
  world.add(scene);
  const update=(x,z)=>{
    const distance=Math.hypot(x,z+1414);
    scene.visible=distance<1160;
    nearby.visible=distance<398;
  };
  update.paths=paths;
  return update;
}

