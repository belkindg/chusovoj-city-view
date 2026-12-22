import * as THREE from 'three';
import {forms,TAU,PI,add,mix,sub,unit,cross,mul,norm} from './forms.js';
import {shaft} from './plan.js';
import {pail} from './props.js';

const clamp=t=>Math.min(1,Math.max(0,t));
function smooth(t){const u=clamp(t);return u*u*(3-2*u)}

// Одна непрерывная верёвка. Её свободная часть сходит с мотка, когда ведро
// уходит под воду. Верхний конец лежит на столе и ни к чему не прикреплён.
function rope(parent){
 const n=244,sides=6,p=new Float32Array(n*sides*3),idx=[],geo=new THREE.BufferGeometry();
 const position=new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage);
 geo.setAttribute('position',position);
 for(let i=0;i<n-1;i++)for(let j=0;j<sides;j++){
  let a=i*sides+j,b=i*sides+(j+1)%sides;
  idx.push(a,b,a+sides,b,b+sides,a+sides)
 }
 geo.setIndex(idx);
 const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:0xa58d65,side:THREE.DoubleSide}));
 mesh.name='Верёвка от дужки до стола';mesh.frustumCulled=false;parent.add(mesh);
 return path=>{
  let last=[1,0,0],j=0;
  for(let i=0;i<path.length;i++){
   let t=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(i-1,0)]));
   let u=unit(cross(t,last));
   if(norm(u)<.5)u=unit(cross(t,[0,0,1]));
   const v=unit(cross(u,t));
   for(let k=0;k<sides;k++){
    const a=k*TAU/sides+i*.169,d=add(mul(v,.0055*Math.cos(a)),mul(u,.0055*Math.sin(a)));
    position.setXYZ(j++,...add(path[i],d));
   }
   last=v;
  }
  geo.setDrawRange(0,(path.length-1)*sides*6);position.needsUpdate=true;
  geo.computeVertexNormals()
 }
}

export function wellBucket(g,nav,moving,x,Y,z){
 const parent=g.target,hatch=moving.find(m=>m.hatch);
 const origin=[x+.059,Y,z+.289],R=.151,H=.278,cord=0xa58d65,K=[0,H-.046+R*.985,R*.39];
 const well=[shaft.x-.119,0,shaft.z-.031],water=shaft.water;
 const group=(name,root=parent)=>{
  let o=new THREE.Group();o.name=name;root.add(o);return o
 };
 const body=group('Оцинкованное ведро'),b=forms(body,g.materials,198);
 pail(b,0,0,0,R,H,0xbcc1be,false,'iron');
 for(const h of [.044,.056,.196,.26,.28])b.loop(0,h,0,R*(.77+.23*h/H)+.0035,.0042,h>.26?0xd1d3ce:0x8d9593,'y',28,1,'painted');
 for(const s of [-1,1]){
  b.box(s*.146,.206,0,.006,.046,.043,0x757670,'iron');
  b.pole([s*.147,.233,0],[s*.161,.233,0],.009,0x727169,8);
 }
 b.cyl(0,.012,0,.111,.003,0x8a8a80,21,.111,'iron');
 for(let i=-2;i<=2;i++)b.loop(i*.007,K[1],K[2],.012,.0043,cord,'x',10,.967);
 b.flush(body.name);
 const contact=group('Тень ведра'),shadow=forms(contact,g.materials);
 shadow.shadow(origin[0],origin[2],.46,.468,Y);shadow.flush(contact.name);
 const full=group('Набранная вода',body),fill=forms(full,g.materials);
 fill.cyl(0,.213,0,.141,.004,0x526460,28,.139,'painted');
 fill.cyl(0,.217,0,.139,.002,0x8da8ac,28,.139,'haze');
 fill.flush(full.name);
 const rings=group('Круги на воде'),wave=forms(rings,g.materials);
 rings.position.set(well[0],water+.012,well[2]);
 for(const r of [.218,.251,.356])wave.loop(0,.003,0,r,.004,0x87aeb1,'y',32,.952,'haze');
 wave.flush(rings.name);
 const pile=[];
 for(let i=0;i<=186;i++){
  const u=i/186,a=TAU*(6.86*u+.234),w=.114+u*.037+.007*Math.sin(a*3+u*12);
  pile.push([x-.071+w*Math.cos(a)-u*.023,Y+.009+.046*u,z-.147+w*Math.sin(a)*1.17+u*.017])
 }
 pile.push(add(pile.at(-1),[-.027,-.018,-.079]),add(pile.at(-1),[-.014,-.042,-.116]));
 const drawRope=rope(parent);
 const knot=new THREE.Vector3(),rest=add(origin,K),drop=1.092;
 const start=1.89,hit=start+Math.sqrt(2*(drop-water)/9.81),lift=hit+1.011,up=lift+4.974,end=up+1.942;
 function draw(t,hasWater){
  const transfer=smooth((t-.269)/(start-.269))*(1-smooth((t-up)/(end-up)));
  const take=smooth(t/.625)*(1-smooth((t-end+.465)/.465));
  const v=clamp((t-lift)/(up-lift));
  let [a,y,c]=mix(origin,well,transfer);
  y=Y+(drop-Y)*take+.096*Math.sin(transfer*PI);
  if(t>=start&&t<hit)y=drop-4.905*(t-start)**2;
  if(t>=hit&&t<lift)y=water-.341*smooth((t-hit)/.481);
  if(t>=lift&&t<up){
   const step=v-.031*Math.sin(10*PI*v)*Math.sin(PI*v)*.42;
   y=water-.341+(drop-water+.341)*(.61*step+.39*smooth(step));
  }
  const kink=smooth((t-hit+.103)/.291)*(1-smooth((t-lift+.244)/.366));
  const motion=take*Math.sin((t-start)*5.456)*(.014+.046*Math.sin(transfer*PI));
  body.position.set(a+motion,y+.124*kink,c-.052*kink);
  body.rotation.set(.044*take*Math.sin(t*4.625)+.474*kink,transfer*.166,motion*1.42-.951*kink);
  full.visible=hasWater||t>lift-.216;
  contact.visible=t<.245||t>end-.193;
  let u=(t-hit)/1.26;
  if(t>lift+.314)u=(t-lift-.314)/.94;
  rings.visible=u>0&&u<1;rings.scale.setScalar(.327+.768*clamp(u));
  const anchor=knot.set(...K).applyQuaternion(body.quaternion).add(body.position).toArray();
  const grip=mix([x-.111,Y+.707,z+.277],[well[0]-.257,1.553,well[2]-.171],transfer);
  grip[1]+=.048*Math.sin(PI*v)*Math.sin(10*PI*v);
  const lead=[rest,add(rest,[.026,-.024,-.033]),add(origin,[.035,.297,-.146]),add(origin,[.029,.238,-.187]),add(origin,[.028,.063,-.196]),add(origin,[.007,.022,-.211]),add(origin,[-.154,.015,-.262])];
  const path=[];
  for(let i=0;i<=6;i++){
   const p=i/6,pt=mix(anchor,grip,p);
   pt[0]-=.013*Math.sin(PI*p);pt[2]+=.019*Math.sin(PI*p);
   path.push(mix(lead[i],pt,take))
  }
  const paid=Math.min(164,Math.round((norm(sub(grip,anchor))+.497*transfer)*take/.031));
  if(take>.001){
   const last=path.at(-1);
   for(let i=1;i<17;i++){
    const p=i/17,P=mix(last,pile[paid],p);
    P[0]-=.055*take*Math.sin(PI*p);
    P[1]-=.092*take*Math.sin(PI*p);
    path.push(P)
   }
  }
  drawRope(path.concat(pile.slice(paid)))
 }
 let time=0,filled=false,running=false;
 const state={
  get busy(){return running},
  get filled(){return filled},
  available:false,
  start(){if(!state.available||running||filled)return false;running=true;time=0;return true},
  duration:end,
  update(x,y,z,dt){
   // Обычный подход с дорожки и ракурс «Заглянуть в колодец» с наклоном над крышкой.
   const d=Math.hypot((x-5.31)*.601,z-shaft.z);
   this.available=d<.43&&y>.82&&y<2.163&&hatch.amount>.97;
   if(d>1.24||y>2.46||hatch.amount<.89){
    if(!running&&!filled)return false;
    time=0;running=filled=false;draw(0,false);return true
   }
   if(!running)return false;
   time+=dt;
   if(time>=end){running=false;filled=true;time=0}
   draw(time,filled);
   return true
  }
 };
 nav.well=state;moving.push(state);draw(0,false)
}
