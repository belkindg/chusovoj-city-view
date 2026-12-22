// Ул. Юности, от улицы Металлургов до Лысьвенской.
// Ось и пикетаж общие с тротуарами. Опоры, проводка, площадки и знаки
// сверены по панорамам августа 2025 г. и Google (2013–2019). Положение
// скрытых кронами стоек между видимыми точками интерполировано.
import * as THREE from 'three';
import streets from './newtown_streets.json';
import {beam} from './plant.js';
import {paint} from './newtown_forms.js';
import {roadFrame,turn,ground,steel,iron,light} from './newtown_stops_kit.js';
import {roadPlates} from './newtown_yunosti_lights_signs.js';
import {yunostiCrossing} from './newtown_yunosti_lights_stop.js';
import {miraPipes} from './newtown_yunosti_lights_mira.js';

const concrete=paint('#969587'), weathered=paint('#807e72'), collar=paint('#525950');
const lens=paint('#ecede3'), wire=paint('#343730'), ceramic=paint('#75796a');

function axis(){
  const [,p]=streets.axes.find(([w,f])=>w===8.1 && f[0]===303.3 && f[1]===1379.8);
  const segments=[];
  let s=0;
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,l=Math.hypot(dx,dz);
    segments.push({x,z,dx:dx/l,dz:dz/l,s,to:s+l,h:Math.atan2(dz,dx)*180/Math.PI});
    s+=l;
  }
  return k=>{
    const a=segments.find(e=>e.to>=k)||segments.at(-1);
    return roadFrame(a.x+a.dx*(k-a.s),a.z+a.dz*(k-a.s),a.h);
  };
}

// Circular concrete supports have a slight taper and whitewashed feet.
// Short arms and strapped crossarms face across the road, not along it.
function shaft(b,p,a,z,r,t,color){
  const n=9,ring=(h,d,k)=>p(Math.sin(k*2*Math.PI/n)*d,h,Math.cos(k*2*Math.PI/n)*d);
  for(let k=0;k<n;k++)b.quad(ring(a,r,k),ring(a,r,k+1),ring(z,t,k+1),ring(z,t,k),color);
}
function lamp(c,f,d,h,whiteFoot=true){
  const p=turn(f,0,d,1,ground(c,f,0,d)).point,b=c.b;
  shaft(b,p,-.23,.11,.19,.184,weathered);
  shaft(b,p,.11,1.31,.184,.169,whiteFoot?light:concrete);
  shaft(b,p,1.31,h,.169,.116,concrete);
  shaft(b,p,h-.08,h+.08,.122,.067,collar);
  for(const y of [h-.87,h-.67,h-.33])shaft(b,p,y,y+.038,.133,.131,collar);
  const arm=[p(0,h),p(0,h+.37),p(.09,h+.58),p(.31,h+.73),p(1.29,h+1.28)];
  for(let i=1;i<arm.length;i++)beam(b,arm[i-1],arm[i],.065,.062,steel);
  beam(b,p(1.23,h+1.259),p(1.74,h+1.45),.243,.115,collar);
  beam(b,p(1.69,h+1.435),p(1.84,h+1.463),.182,.087,steel);
  beam(b,p(1.33,h+1.218),p(1.74,h+1.37),.201,.059,lens);
  const y=h-.674;
  beam(b,p(-.482,y),p(.482,y),.061,.063,iron);
  return [-.406,.406].map(u=>{
    beam(b,p(u,y),p(u,y+.175),.045,.045,iron);
    for(const r of [.063,.137])beam(b,p(u,y+r),p(u,y+r+.049),.116,.106,ceramic);
    return p(u,y+.16);
  });
}

function span(c,a,b){
  const l=Math.hypot(a[0]-b[0],a[2]-b[2]),n=Math.ceil(l/5.75);
  const bow=Math.min(.91,l*.018);
  let prev=a;
  for(let i=1;i<=n;i++){
    const t=i/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*t*(1-t)*bow,a[2]+(b[2]-a[2])*t];
    beam(c.b,prev,p,.026,.026,wire);prev=p;
  }
}

function lighting(c,line,data){
  // Reuse the actual poles on the approach to the filling station. The span
  // between the two is already in newtown_stops_lines.js.
  function oldLamp(x,z,clips=false){
    const row=data.streetLamps?.find(([u,v])=>Math.abs(x-u)<.03 && Math.abs(z-v)<.03);
    if(!row)return null;
    const a=row[2],p=(u,y)=>[x+Math.cos(a)*u,c.at(x,z)+.075+y,z-Math.sin(a)*u];
    if(clips){
      beam(c.b,p(-.268,5.284),p(.268,5.284),.065,.066,steel);
      for(const u of [-.205,.205])beam(c.b,p(u,5.295),p(u,5.445),.082,.082,ceramic);
    }
    return [-.205,.205].map(u=>p(u,5.414));
  }
  function chain(first,posts,last){
    for(const row of posts){
      const [s,d=5.84,h=7.79]=row;
      const next=lamp(c,line(s),d,h,s>405);
      if(first)first.forEach((a,i)=>span(c,a,next[i]));
      first=next;
    }
    if(last&&first)last.forEach((p,i)=>span(c,first[i],p));
  }
  chain(oldLamp(318.02,1458.26,true),[[124],[166],[209],[242],[275],[308],[348],[391],[426],
    [455],[483],[518],[557]],oldLamp(457.23,1980.28));
  // Longer poles at both pipe bridges leave the conductors above the cladding.
  chain(oldLamp(471.17,2033.35),[[731],[767,5.87,9.64],[815,5.88,9.56],[849],
    [895],[923],[951],[991]],oldLamp(576.77,2342.33,true));
  chain(oldLamp(576.77,2342.33),[[1045]],oldLamp(634.17,2395.03,true));
  chain(oldLamp(634.17,2395.03),[[1115],[1146.85,6.19],[1179],[1220],[1257],
    [1296,5.92,9.77],[1363,5.92,9.75]],oldLamp(862.68,2607.52,true));
}

function signs(c,line,{plate,stake}){
  // Right hand traffic. Positive lateral offsets point to the odd-numbered
  // side. A plate on that verge faces the cars approaching from Lysvenskaya.
  function post(s,q,face,keys){
    const f=line(s),h=keys.length===1?2.314:keys.length===2?2.858:3.497;
    stake(f,0,q,h+.11);
    keys.forEach((k,i)=>plate(f,0,q,face,k,h-i*.775,k==='priority'?.817:.693));
  }
  post(212,6.23,1,['passing','40']);
  post(211,-5.46,-1,['priority']);
  post(244,-5.47,-1,['passing','40']);
  post(766,5.04,1,['priority']);
  post(832,5.77,-1,['passing']);
  post(832,-5.66,-1,['passing','40']);
  post(1116.6,5.43,1,['curve','passing']);
  post(1116.6,-5.51,1,['passing']);
  post(1424,-5.82,-1,['priority','direction','hazard']);

  // Синий указатель с панорамы июля 2013 г., перед трубами со стороны Лысьвенской.
  const f=line(1411.3),d=5.87,y=2.982;
  const a=turn(f,0,d,1,ground(c,f,0,d));
  for(const u of [-.733,.733]){
    const p=a.point(u,0);
    beam(c.b,[p[0],c.at(p[0],p[2])-.135,p[2]],a.point(u,y+.225),.066,.063,steel);
  }
  plate(f,0,d,1,'perm',y,2.798,.877);
}

export function yunostiLights(terrain, scene, {Triangles, data, collision}){
  const line=axis();
  const c={scene,Triangles,collision,at:terrain.heightAt,b:new Triangles()};
  const boards=roadPlates(c);
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  function flush(name){
    const mesh=c.b.mesh(mat);
    mesh.name=name;mesh.castShadow=true;scene.add(mesh);c.b=new Triangles();
  }
  lighting(c,line,data);
  signs(c,line,boards);
  flush('Юности · линии освещения и опоры');
  yunostiCrossing(c,line,boards);
  flush('Юности · остановка у гаражей, переход');
  miraPipes(c,line);
  flush('Юности · теплотрасса на перекрёстке с Мира');
  boards.finish();
}
