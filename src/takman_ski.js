import * as THREE from 'three';
import { wallFrame, block } from './architecture.js';
import { beam, pipe, shell } from './plant.js';

const C=t=>new THREE.Color(t);
const grey=C('#606865'), steel=C('#9aaba9'), tyre=C('#34383a'), yellow=C('#ecac25');
const red=C('#bc392c'),snow=C('#edf5f6'), blue=C('#236188'),wood=C('#8e5b37');
const {PI,cos,sin,hypot}=Math, lerp=THREE.MathUtils.lerp;
const gauge=1.5,height=5.9;
const square=(x,z,r)=>[[x-r,z+r],[x+r,z+r],[x+r,z-r],[x-r,z-r]];
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);

function liftAxis(lift) {
  const [a,b]=lift.line,L=distance(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const xy=(s,q=0)=>[a[0]+s*dx-q*dz,a[1]+s*dz+q*dx];
  return {xy,L,dx,dz};
}

export function mountSites(plan,collision) {
  for(const lift of plan.lifts){
    const {xy,L}=liftAxis(lift);
    for(const s of lift.supports)collision.insert([square(...xy(s),s<1||s>L-1?.62:.47)]);
  }
}

function station(site,P,facing,drive,index){
  const {b,trim,roof,write}=site;
  const y=height;
  // Return sheave and a suspended motor housing. The gondola-free cable
  // path is tangent to both sides of each horizontal bullwheel.
  const ring=Array.from({length:25},(_,i)=>P(gauge*cos(i*PI/12),y,gauge*sin(i*PI/12)));
  pipe(trim,ring,.116,tyre,7);
  for(let j=0;j<8;j++){
    const t=j*PI/4;
    beam(b,P(0,y,0),P(1.5*cos(t),y,1.5*sin(t)),.104,.13,red);
  }
  beam(b,P(0,-.4,0),P(0,y+.67,0),.82,.88,steel);
  for(const q of [-1.25,1.25])beam(b,P(0,3.51,0),P(.13,y-.45,q),.18,.22,grey);
  for(const s of [-1.66,1.68])beam(b,P(s,y+.24,-1.91),P(s,y+.24,1.91),.23,.27,grey);
  const W=drive?3.73:3.18;
  beam(b,P(-2.12,y+.8,0),P(2.12,y+.8,0),W,1.03,yellow);
  beam(roof,P(-2.27,y+1.42,0),P(2.27,y+1.42,0),W+.34,.21,grey);
  for(const q of [-1,1]){
    beam(b,P(-2.09,y+.52,q*W*.504),P(2.09,y+.52,q*W*.504),.05,.12,red);
    for(let n=0;n<7;n++){
      const u=(n-3)*.235;
      beam(trim,P(u,y+.72,q*W*.504),P(u,y+1.17,q*W*.504),.053,.089,grey);
    }
  }
  write(facing,2,y+.38,.019,3.68,.855,'ТАКМАН','#edac29','#34383a');
  if(!drive)return;
  const {at}=site;
  for(const q of [-2.69,-.16,2.69]){
    let prev;
    for(let k=0;k<4;k++){
      const [x,,z]=P(-2-k*2.18,0,q),v=at(x,z);
      shell(b,x,z,v-.12,v+1.13,.051,.051,red,7);
      if(prev)beam(b,prev,[x,v+.82,z],.061,.082,yellow);
      prev=[x,v+.82,z];
    }
  }
  for(const q of [-2.03,2.03]){
    const [x,,z]=P(-2.67,0,q);
    shell(b,x,z,at(x,z)-.09,at(x,z)+1.27,.195,.189,grey,8);
    const [a,,d]=P(-2.67,0,q+(q<0?.95:-.95));
    beam(b,[x,at(x,z)+.83,z],[a,at(x,z)+.83,d],.072,.061,steel);
  }
}

function tower(site,P){
  const {b,trim}=site;
  const [x,y,z]=P(0,0,0);
  shell(b,x,z,y-.65,y+.33,.53,.52,grey,8);
  shell(b,x,z,y+.22,y+height-.35,.23,.151,steel,10);
  shell(b,x,z,y+.33,y+1.92,.331,.33,red,8);
  shell(b,x,z,y+1.65,y+1.79,.345,.345,yellow,8);
  beam(b,P(0,height-.44,-1.91),P(0,height-.44,1.91),.29,.24,grey);
  for(const q of [-gauge,gauge]){
    beam(b,P(0,height-1.8,0),P(0,height-.5,q),.096,.105,grey);
    beam(b,P(-1.21,height-.31,q),P(1.21,height-.31,q),.17,.22,grey);
    for(let k=-1;k<=1;k++){
      const s=k*.82;
      pipe(trim,[P(s,height-.216,q-.147),P(s,height-.216,q+.147)],.207,tyre,9,true);
      pipe(trim,[P(s,height-.216,q-.161),P(s,height-.216,q+.161)],.102,steel,7,true);
    }
  }
  for(const q of [-.205,.205])beam(trim,P(-.32,.27,q),P(-.32,5.4,q),.046,.046,grey);
  for(let k=0;k<15;k++)beam(trim,P(-.32,.55+k*.33,-.21),P(-.32,.55+k*.33,.21),.027,.032,grey);
}

function skiLift(site,lift,index){
  const {xy,L,dx,dz}=liftAxis(lift),{b,at,root,Triangles}=site;
  const stops=lift.supports, levels=stops.map(s=>at(...xy(s)));
  function level(i,s) {
    const length=stops[i+1]-stops[i],t=(s-stops[i])/length;
    return lerp(levels[i],levels[i+1],t)+height-.0003*length*length*t*(1-t);
  }
  for(const [i,s] of stops.entries()){
    const y=levels[i],P=(u,h,q)=>{const [x,z]=xy(s+u,q);return [x,y+h,z];};
    if(!i||i===stops.length-1){
      const k=!i?-1:1;
      const f=wallFrame(xy(s+2.13*k,-2*k),xy(s+2.13*k,2*k),y);
      station(site,P,f,!i,index);
    }else tower(site,P);
    if(i===0)continue;
    const start=stops[i-1], n=Math.ceil((s-start)/6);
    for(const q of [-gauge,gauge]){
      const points=[];
      for(let k=0;k<=n;k++){
        const d=lerp(start,s,k/n),[x,z]=xy(d,q);
        points.push([x,level(i-1,d),z]);
      }
      pipe(b,points,.044,tyre,5);
    }
  }
  // The full loop, including both semicircles. T-bars are instanced and
  // follow the sag of the same two spans drawn above.
  const unit=new Triangles(),arc=PI*gauge,perimeter=2*(L+arc);
  const count=Math.ceil(perimeter/27);
  beam(unit,[0,0,0],[0,-.45,0],.11,.1,grey);
  pipe(unit,[[0,-.49,-.22],[0,-.49,.22]],.237,yellow,8,true);
  beam(unit,[0,-.61,0],[-.21,-1.94,0],.079,.074,red);
  beam(unit,[-.21,-1.94,-.58],[-.21,-1.94,.58],.128,.13,tyre);
  const geo=unit.mesh().geometry;
  const mesh=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),count);
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(mesh);
  const dummy=new THREE.Object3D();
  return (x,z,time,on)=>{
    const d=(x-xy(0)[0])*dx+(z-xy(0)[1])*dz;
    mesh.visible=on&&distance(xy(THREE.MathUtils.clamp(d,0,L)),[x,z])<990;
    if(!mesh.visible)return;
    for(let j=0;j<count;j++){
      const t=(j*perimeter/count+time*2.83)%perimeter;
      let s,q,y,a=0;
      if(t<L){s=t;q=gauge;}
      else if(t<L+arc){
        a=(t-L)/gauge;s=L+gauge*sin(a);q=gauge*cos(a);y=levels.at(-1)+height;
      }else if(t<2*L+arc){s=2*L+arc-t;q=-gauge;a=PI;}
      else{
        a=PI+(t-2*L-arc)/gauge;s=gauge*sin(a);q=gauge*cos(a);y=levels[0]+height;
      }
      if(y===undefined){
        let k=0;
        while(k<stops.length-2&&s>stops[k+1])k++;
        y=level(k,s);
      }
      const [u,v]=xy(s,q);
      dummy.position.set(u,y,v);dummy.rotation.y=-Math.atan2(dz,dx)+a;
      dummy.updateMatrix();mesh.setMatrixAt(j,dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
}

function pointAlong(p,d){
  for(let i=1;i<p.length;i++){
    const a=p[i-1],q=p[i],l=distance(a,q);
    if(d<l||i===p.length-1){
      const dx=(q[0]-a[0])/l,dz=(q[1]-a[1])/l;
      return (s,r)=>[a[0]+dx*(d+s)-dz*r,a[1]+dz*(d+s)+dx*r];
    }
    d-=l;
  }
}

function slopes(site,run) {
  const {b,at,write,shades,winter}=site,{points,number,name,width,level}=run;
  const L=points.slice(1).reduce((s,p,i)=>s+distance(p,points[i]),0);
  const paint=shades[level], tone=C(paint);
  for(let d=18;d<L-19;d+=46){
    const loc=pointAlong(points,d);
    for(const side of [-1,1]){
      const [x,z]=loc(0,(width*.5-.8)*side),y=at(x,z);
      shell(winter,x,z,y-.13,y+1.43,.05,.043,red,5);
      shell(winter,x,z,y+1.03,y+1.31,.061,.057,snow,5);
    }
  }
  for(const d of [Math.min(63,L*.18),L*.63]) {
    const loc=pointAlong(points,d),side=(width*.5-2.9)*(number==='3'||number==='9'?-1:1);
    const [x,z]=loc(0,side),y=at(x,z);
    const f=wallFrame(loc(0,side+1.5),loc(0,side-1.5),y);
    block(b,f,1.41,1.59,-.4,2.6,-.08,.08,grey);
    block(b,f,0,3,1.52,2.72,-.12,.12,tone);
    write(f,1.5,1.58,.13,2.9,1.08,number+'|'+name.toUpperCase(),paint);
  }
  if(number==='S'){
    for(const [d,w,h] of [[36,5,1.35],[82,6,1.8],[138,7,2.02],[198,6,1.44]]){
      const loc=pointAlong(points,d);
      const P=(s,q,h)=>{const [x,z]=loc(s,q);return [x,at(x,z)+h,z];};
      for(let i=0;i<14;i++){
        const H=k=>k<=9?h*(k/9)**1.48:h*(14-k)/5;
        const u=i-9,v=u+1;
        for(const r of [-w,0]){
          winter.quad(P(u,r,H(i)+.041),P(v,r,H(i+1)+.041),P(v,r+w,H(i+1)+.041),P(u,r+w,H(i)+.041),snow);
        }
        for(const s of [-1,1])winter.quad(P(u,s*w,H(i)+.04),P(v,s*w,H(i+1)+.04),P(v,s*(w+2),-.26),P(u,s*(w+2),-.26),snow);
      }
      beam(winter,P(-4,-w-4,1),P(4,-w-4,1),.32,.2,blue);
      for(const v of [-3,0,3])beam(winter,P(v,-w-4,-.14),P(v,-w-4,.97),.15,.15,red);
      beam(winter,P(0,-w,h+.048),P(0,w,h+.048),.11,.04,blue);
    }
  }else if(number==='S2'){
    for(const q of [-5.4,0,5.4]){
      const arm=(s,h)=>{const [x,z]=pointAlong(points,s)(0,q);return [x,at(x,z)+h,z];};
      for(let i=1;i<L-2;i+=2)beam(winter,arm(i,.14),arm(i+2,.14),.6,.34,snow);
    }
    for(let i=0;i<6;i++){
      const [x,z]=pointAlong(points,3+i*1.85)(0,i%2?2.1:-2.1);
      const ring=Array.from({length:15},(_,k)=>[x+.465*cos(k*PI/7),at(x,z)+.21,z+.465*sin(k*PI/7)]);
      pipe(winter,ring,.229,[red,blue,yellow][i%3],7);
    }
  }
}
export function skiArea(site,plan){
  const lines=plan.lifts.map((lift,i)=>skiLift(site,lift,i));
  for(const run of plan.slopes)slopes(site,run);
  return (x,z,t,on)=>{for(const fn of lines)fn(x,z,t,on);};
}
