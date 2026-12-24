// Низкое крыльцо, поперечный пандус и две клумбы перед библиотекой.
// Все уровни здесь отсчитываются от фактической поверхности у дверей.
import * as THREE from 'three';
import {beam} from './plant.js';
const paint=c=>new THREE.Color(c);
const rail=paint('#737c8b'),stone=paint('#dddcd6'),earth=paint('#604b3a');
const asphalt=paint('#726e6b');

function handrail(b,p,length,base,start,end){
  // Овальные возвраты поручня. Только торец у стены оставляем прямым.
  const at=(s,h)=>p(s,base(Math.min(length,Math.max(0,s)))+h);
  const rod=(u,v,w=.029)=>beam(b,u,v,w,w,rail);
  for(const t of [start ? .023 : 0,length*.5,length])rod(at(t,0),at(t,.936),.035);
  for(const h of [.236,.552,.936])rod(at(0,h),at(length,h));
  for(const [s,dir]of [[0,-1],[length,1]]){
    if(dir<0 ? !start : !end)continue;
    const point=i=>at(s+dir*.169*Math.sin(i*Math.PI/10),.744+.192*Math.cos(i*Math.PI/10));
    for(let i=0;i<10;i++)rod(point(i),point(i+1));
  }
}

function walk(b,p,y){
  // В плоскости фасада проезд идёт наискось. Дотягиваем асфальт
  // к его ближней кромке по всей ширине, оставляя два места для клумб.
  const near=.52,left=.074,toe=5.81;
  const at=(i,j)=>{
    const right=4.686+(toe-4.686)*Math.max(0,1-j/5);
    const x=left+(right-left)*i/5,far=Math.min(4.18+.463*x,6.29);
    const d=near+(far-near)*j/7;
    return p(x,y(x,d),d);
  };
  for(let j=0;j<7;j++){
    for(let i=0;i<5;i++)b.quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),asphalt);
    for(const i of [0,5])beam(b,at(i,j),at(i,j===6 ? 6.87 : j+1),.092,.079,stone);
  }
  // На поворот к подножию пандуса оставляем 1,18 м асфальта.
  const pt=(x,d)=>p(x,y(x,d),d);
  b.quad(pt(4.54,-.524),pt(4.54,near),pt(toe,near),pt(toe,-.524),asphalt);
  beam(b,pt(4.62,-.524),pt(toe,-.524),.08,.074,stone);
  beam(b,pt(toe,-.524),pt(toe,near),.08,.074,stone);
}

function porch(b,p,plaza){
  const left=.086,right=2.375,wall=-1.735,out=.653,back=-.475,foot=4.632;
  const h=plaza(1.23,out)+.132;
  const toe=Math.max(plaza(foot,back),plaza(foot,out))+.011;
  const slope=x=>h+(toe-h)*(x-right)/(foot-right);
  function tiles(u,v,d,e,n,m,y){
    const at=(x,a,z=0)=>p(x,y(x)+z,a);
    const edge=paint('#ddd9d3'),joint=paint('#716d72');
    b.quad(at(u,d),at(u,e),at(v,e),at(v,d),joint);
    b.quad(at(u,e),at(v,e),at(v,e,-.345),at(u,e,-.345),edge);
    b.quad(at(v,d),at(u,d),at(u,d,-.345),at(v,d,-.345),edge);
    for(const x of [u,v])b.quad(at(x,d),at(x,e),at(x,e,-.345),at(x,d,-.345),edge);
    const colors=['#959091','#a59a95','#a09a97','#a59892','#9e9791'].map(paint);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const l=u+(v-u)*i/n+.0025,r=u+(v-u)*(i+1)/n-.0025;
      const a=d+(e-d)*j/m+.0025,z=d+(e-d)*(j+1)/m-.0025;
      b.quad(at(l,a,.006),at(l,z,.006),at(r,z,.006),at(r,a,.006),colors[(i*13+j*7+i*j)%5]);
    }
  }
  tiles(left,right,wall,out,8,8,()=>h);
  tiles(right,foot,back,out,8,4,slope);
  // Для ходьбы разворачиваем ось площадки и задаём поперечный уклон
  // пандуса тем же шагом, который используется у подъездов дома.
  const count=Math.ceil((foot-right)/.164),run=(foot-right)/count;
  b.flight?.({point:(u,y,d)=>p(right-u,y,wall+d)},0,right-left,out-wall,.25,h+.006,0,1);
  b.flight?.({point:(u,y,d)=>p(right+d,y,back+u)},0,out-back,run,run,h+.006,(h-toe)/count,count);
  handrail(b,(s,y)=>p(left+.037,y,wall+s),out-wall-.046,()=>h,false,true);
  for(const d of [back+.028,out-.028]){
    handrail(b,(s,y)=>p(right+s,y,d),foot-right-.063,s=>slope(right+s),true,true);
    beam(b,p(right,h+.013,d),p(foot,toe+.013,d),.045,.034,stone);
  }
  // У клумбы за пандусом есть ещё невысокое тёмное ограждение.
  const fence=paint('#55505b'),a=2.54,l=2.21,d=-.581;
  const point=(k,v)=>p(a+l*k,v+plaza(a+l*k,d),d);
  for(let i=0;i<=10;i++)beam(b,point(i/10,.005),point(i/10,.581),i%5?.019:.048,i%5?.019:.049,fence);
  for(const v of [.058,.541])beam(b,point(0,v),point(1,v),.036,.049,fence);
  return h+.009;
}

export function libraryPorch(b,p,ground){
  const grade=(x,d)=>{
    const [a,y,z]=p(x,0,d);
    return ground.heightAt(a,z)-y;
  };
  const plaza=(x,d)=>grade(x,d)+.054;
  walk(b,p,plaza);
  const threshold=porch(b,p,plaza);
  garden(b,p,grade);
  return threshold;
}



function garden(b,p,grade){
  let state=605;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const at=(x,d,h)=>p(x,grade(x,d)+h,d);
  const leaves=['#364524','#536933','#47622e','#758736','#6e8443'].map(paint);
  const stones=['#a59a87','#cfc2ac','#918578','#cdc8c1','#817969'].map(paint);
  const colors=['#df6840','#b84337','#e1a538','#efc344','#775b9f','#f5f0db'].map(paint);
  const bud=paint('#f4b23e');
  function planting(x,z,height,tint){
    const y=grade(x,z)+.045,base=p(x,y,z);
    const q=(a,r,h)=>p(x+Math.cos(a)*r,y+h,z+Math.sin(a)*r);
    for(let i=0;i<16;i++){
      const a=i*2.38+random()*.18,g=height*(.48+random()*.63);
      const d=.13+random()*.123,spread=.24+random()*.30;
      const l=q(a-spread,d*.7,g*.59),r=q(a+spread,d*.7,g*.59);
      const fill=leaves[(i+Math.floor(x*x*23))%leaves.length];
      b.face(base,l,r,fill);
      b.face(r,l,q(a,d,i<10?g:g*.32),fill);
    }
    if(tint<0)return;
    for(let i=0;i<4;i++){
      const a=i*2.8,height1=height*(.76+random()*.45);
      const x1=x+Math.cos(a)*.076,d1=z+Math.sin(a)*.076,y1=y+height1;
      const c=p(x1,y1,d1);
      b.quad(base,p(x+.009,y,z+.007),p(x1+.009,y1,d1+.007),c,leaves[i]);
      b.face(p(x1,y1-.104,d1),p(x1-.062,y1-.019,d1+.055),p(x1-.028,y1-.055,d1+.017),leaves[i]);
      const size=tint<2?.065:.046;
      for(let j=0;j<6;j++){
        const petal=(v,h)=>p(x1+Math.cos(v)*size,y1+h*size,d1+Math.sin(v)*size);
        b.face(c,petal(a+j*1.047,.63),petal(a+j*1.047+.68,.73),colors[(tint+(i&1))%6]);
      }
      b.face(p(x1-.014,y1+.013,d1),p(x1+.014,y1+.013,d1),p(x1,y1+.047,d1+.012),bud);
    }
  }
  function stoneRow(x,z,r,d,n){
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x0=x+(r-x)*t,z0=z+(d-z)*t;
      const fill=stones[Math.floor(random()*stones.length)];
      const w=.125+random()*.108,h=.106+random()*.132;
      const point=(a,v,height)=>at(x0+w*Math.cos(a)*v,z0+w*Math.sin(a)*v,height);
      const peak=point(.25,.29,h+.061);
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3,e=(k+1)*Math.PI/3;
        const l=point(a,.77,h*.59),t=point(e,.77,h*.59);
        b.quad(point(a,1,.008),point(e,1,.008),t,l,fill);
        b.face(l,t,peak,fill);
      }
    }
  }
  function bed(corners){
    const center=corners.reduce(([x,z],[u,v])=>[x+u/corners.length,z+v/corners.length],[0,0]);
    const atEdge=i=>at(...corners[i%corners.length],.045);
    for(let i=0;i<corners.length;i++)b.face(at(...center,.11),atEdge(i),atEdge(i+1),earth);
  }
  bed([[-3.19,-.81],[-.36,-1.24],[-.02,1.86],[-1.94,1.64],[-3.22,.64]]);
  bed([[2.72,-.67],[6.51,-2.25],[6.59,-1.28],[5.01,-.65]]);
  stoneRow(-3.12,.59,-1.94,1.59,6);stoneRow(-1.94,1.59,-.126,1.83,6);
  stoneRow(3,-.676,5,-.659,7);stoneRow(5,-.659,6.548,-1.349,6);
  for(const [x,d,h,tint]of [
    [-2.77,-.39,.42,-1],[-2.33,-.56,.79,-1],[-2.46,.06,.61,2],[-2.13,.35,.5,-1],
    [-1.87,-.41,.43,-1],[-1.74,.11,.68,0],[-1.39,-.34,.51,-1],[-1.29,.23,.77,-1],
    [-.91,-.51,.36,2],[-.69,-.11,.34,-1],[-.54,.34,.52,0],[-.39,.96,.29,4],
    [-2.78,.42,.22,-1],[-2.54,.83,.32,4],[-1.74,.71,.36,2],[-1.49,1.4,.25,-1],
    [-2.06,-.92,.32,-1],[-1.49,-.92,.27,-1],[-.71,.53,.28,-1],[-.44,1.42,.24,4],
    [-1.92,1.17,.17,4],[-1.48,.87,.33,-1],[-1.13,1.21,.28,2],[-.86,.92,.24,-1],
    [3.58,-.851,.36,4],[3.95,-.99,.69,0],[4.25,-1.14,.78,0],[4.52,-1.253,.88,-1],
    [4.76,-1.22,.92,-1],[4.84,-1.53,.77,-1],[4.61,-.93,.41,4],[5.17,-.996,.5,0],
    [5.13,-1.37,.57,2],[5.47,-1.59,.67,2],[5.74,-1.78,.58,2],[5.94,-1.424,.46,4],
    [4.26,-.83,.29,4],[4.88,-.87,.38,2],[5.69,-1.22,.27,4],
    [6.06,-1.83,.62,-1],[6.33,-1.64,.33,4]
  ])planting(x,d,h,tint);
}
