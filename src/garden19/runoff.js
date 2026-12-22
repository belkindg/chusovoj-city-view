import * as THREE from 'three';
import {drain19,troughBed} from './plan.js';

// Уголок бака просел. Начало струи вычисляется из положения носика,
// а свободная поверхность в полутрубе следует её реальному уклону.
export function runningWater(g,nav,moving,wheel,tip){
 const [X,Y,Z]=tip,lip=drain19.end[0],R=drain19.radius;
 const entry=troughBed(X),exit=troughBed(lip);
 const acceleration=9.81, initial=.74;
 const fall=(Math.sqrt(initial*initial+2*acceleration*(Y-entry[1]))-initial)/acceleration;
 const run=1.54,drop=.25,travel=fall+run+drop;
 const slices=113,sides=8,face=[],width=sides+1,N=(slices+1)*width;
 const xyz=new Float32Array(N*3),light=new Float32Array(N*3);
 for(let j=1;j<=slices;j++)for(let k=0;k<sides;k++){
  const i=(j-1)*width+k;
  face.push(i,i+width,i+width+1,i,i+width+1,i+1)
 }
 const geo=new THREE.BufferGeometry(),attr=a=>new THREE.BufferAttribute(a,3).setUsage(THREE.DynamicDrawUsage);
 geo.setAttribute('position',attr(xyz));geo.setAttribute('color',attr(light));geo.setIndex(face);
 const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,opacity:.71,depthWrite:false,forceSinglePass:true});
 const water=new THREE.Mesh(geo,mat);
 water.name='Вода из крана в жёлоб';water.frustumCulled=false;water.renderOrder=5;water.visible=false;
 g.target.add(water);
 const n=48,bits=new Float32Array(n*3),points=new THREE.BufferGeometry();
 points.setAttribute('position',attr(bits));
 const spray=new THREE.Points(points,new THREE.PointsMaterial({color:0xddeaf1,size:.0094,transparent:true,opacity:.8,depthWrite:false}));
 spray.name='Брызги под краном и у борта канавы';spray.frustumCulled=false;water.add(spray);
 const clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t));
 let now=0,last=-10,open=false;
 const steps=[];
 function set(value){
  if(value===open)return;
  open=value;steps.push([now,value?1:-1]);last=now
 }
 function flow(t){
  let q=0;
  for(const [at,dir]of steps)q+=dir*smooth((now-at-t)/.339);
  return clamp(q)
 }
 function draw(){
  const valve=flow(0);
  wheel.rotation.y=valve*4.03;wheel.position.y=.84+.083+.103+valve*.006;
  water.visible=open||now-last<travel+.38;
  if(!water.visible){steps.length=0;return}
  for(let j=0;j<=slices;j++){
   const jet=j<=14,out=j>=100;
   const t=jet?j/14:out?(j-100)/13:(j-15)/84;
   const dt=jet?fall*t:out?fall+run+drop*t:fall+run*t;
   const q=flow(dt),ripple=Math.sin(33*dt-31*now)+.42*Math.sin(73*dt-47*now);
   const floor=jet?entry:out?exit:troughBed(X+(lip-X)*(.84*t+.16*t*t));
   const h=q*(.0109+.0017*ripple+.006*Math.exp(-20*t));
   const w=Math.sqrt(Math.max(0,2*R*h-h*h));
   const radius=q*(jet?.0127/Math.sqrt(1+t*1.91):.0118/(1+.6*t))*(1+.044*ripple);
   for(let k=0;k<=sides;k++){
    const u=k/sides,v=2*u-1,a=u*2*Math.PI,idx=(j*width+k)*3;
    let shine;
    if(jet||out){
     const seconds=t*(jet?fall:drop);
     xyz[idx]=(jet?X:exit[0]+.525*seconds)+Math.cos(a)*radius;
     xyz[idx+1]=(jet?Y-initial*seconds:exit[1]+q*.011-.728*seconds)-acceleration*seconds*seconds*.5;
     xyz[idx+2]=(jet?Z:exit[2])+Math.sin(a)*radius+.001*t*ripple;
     shine=.348+.41*Math.pow(Math.sin(a+.24*ripple),6)+.048*ripple
    }else{
     xyz[idx]=floor[0];xyz[idx+1]=floor[1]+h+.0011*q*Math.cos(11*v+4*ripple);
     xyz[idx+2]=floor[2]+v*w;
     shine=.15+.31*Math.pow(Math.cos(4*v+1.8*ripple+now*6.7),8)+.15*Math.abs(v)+.028*ripple
    }
    light[idx]=shine*.79;light[idx+1]=shine+.067;light[idx+2]=shine+.083
   }
  }
  for(let i=0;i<n;i++){
   const near=i<n*.65,t=(now*(near?6.4:4.4)+i*.619)%1,a=i*2.39996;
   const q=flow(near?fall:travel),k=q*Math.sin(Math.PI*t);
   const p=near?entry:exit;
   bits[3*i]=p[0]+(near?0:.119)+Math.cos(a)*k*.046;
   bits[3*i+1]=p[1]+(near?0:-.473)-.09*(1-q)+k*(.021+.019*Math.cos(i*.866)**2);
   bits[3*i+2]=p[2]+Math.sin(a)*k*.078
  }
  geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;
  points.attributes.position.needsUpdate=true
 }
 const control={
  get open(){return open},
  available:false,tip,outlet:exit,
  toggle(){if(this.available)set(!open)},
  set,
  update(x,y,z,dt){
   this.available=y>.75&&y<2.13&&x>4.081&&x<5.07&&z>-.045&&z<1.82 ||
     y>2.24&&y<3.55&&Math.hypot(x-7.72,z+1.47)<1.021;
   if(Math.hypot(x-X,z-Z,y-Y)>6.1)set(false);
   if(!steps.length)return false;
   now+=dt;draw();
   return false
  }
 };
 nav.runoff=control;moving.push(control)
}
