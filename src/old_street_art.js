// Printed shop fronts, street plates, the mural and the road signs share
// texture sheets by neighbourhood. All lettering is generated offline.
import * as THREE from 'three';
import { block, wallFrame, plane } from './architecture.js';
import { paint, tone } from './newtown_forms.js';
import { beam } from './plant.js';

const groups=new Map();
const edge=2;
const limit=2048;
function sheet(){
  const image=document.createElement('canvas');
  image.width=image.height=limit;
  return {image,g:image.getContext('2d',{alpha:false}),x:0,y:0,h:0,xyz:[],uv:[]};
}
export function flushPrints(){
  for(const [group,s] of groups)closePage(group,s);
  groups.clear();
}
function closePage(group,s){
  if(!s.xyz.length)return;
  const src=s.image;
  const page=document.createElement('canvas');
  page.width=limit;page.height=Math.ceil((s.y+s.h)/4)*4;
  page.getContext('2d',{alpha:false}).drawImage(src,0,0);
  const geo=new THREE.BufferGeometry();
  for(let i=0;i<s.uv.length;i+=2){s.uv[i]/=limit;s.uv[i+1]=1-s.uv[i+1]/page.height;}
  geo.setAttribute('position',new THREE.Float32BufferAttribute(s.xyz,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(s.uv,2));
  geo.computeVertexNormals();
  const map=new THREE.CanvasTexture(page);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide}));
  mesh.name='Старый город · вывески и роспись';
  group.add(mesh);
}

// Canvas space is specified in nominal pixels, allowing separate small
// letters and broad backdrop panels on the same rigid facade. The top
// edge can follow a pediment, without a transparent rectangle over the sky.
export function printPanel(c,f,l,r,b,t,z,w,h,draw,ridge=null){
  const group=c.signs;
  let s=groups.get(group);
  if(!s)groups.set(group,s=sheet());
  const outer=w+2*edge,wide=h+2*edge;
  if(s.x+outer>limit){s.y+=s.h;s.h=0;s.x=0;}
  if(s.y+wide>limit){closePage(group,s);groups.set(group,s=sheet());}
  const {g}=s,x=s.x+edge,y=s.y+edge;
  g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
  draw(g,w,h);g.restore();
  // Extend the edge pixels out into the gutter before mip generation.
  for(const [p,q]of [[x,x-edge],[x+w-1,x+w]])g.drawImage(s.image,p,y,1,h,q,y,edge,h);
  for(const [p,q]of [[y,y-edge],[y+h-1,y+h]])g.drawImage(s.image,x-edge,p,outer,1,x-edge,q,outer,edge);
  s.x+=outer;s.h=Math.max(s.h,wide);
  const a=ridge?[[l,b],[l,ridge[0]],[ridge[1],t],[r,ridge[2]],[r,b]]:[[l,b],[l,t],[r,t],[r,b]];
  for(let j=2;j<a.length;j++)for(const [u,v] of [a[0],a[j-1],a[j]]){
    s.xyz.push(...f.point(u,v,z));
    s.uv.push(x+.52+(w-1.04)*(r-u)/(r-l),y+.52+(h-1.04)*(t-v)/(t-b));
  }
}
export function fill(g,c,w,h){g.fillStyle=c;g.fillRect(0,0,w,h);}
export function poly(g,c,points){
  g.beginPath();
  for(const [x,y]of points)g.lineTo(x,y);
  g.closePath();g.fillStyle=c;g.fill();
}
export function word(g,s,x,y,w,h,ink,font='bold',face='Arial'){
  g.save();g.translate(x,y);g.fillStyle=ink;g.font=font+' '+h+'px '+face;
  g.textBaseline='middle';g.textAlign='center';g.fillText(s,0,0,w);g.restore();
}
export function sign(c,f,u,y,d,text,w,h,bg='#164870',ink='#fff9df',line=false){
  const l=u-w/2,r=u+w/2,b=y-h/2,t=y+h/2;
  block(c.b,f,l-.028,r+.028,b-.026,t+.026,d-.061,d,paint(line?'#dde2df':bg));
  const len=Math.max(80,Math.min(880,Math.round(w*74/h)));
  printPanel(c,f,l,r,b,t,d+.012,len,80,(g,W,H)=>{
    fill(g,bg,W,H);
    if(line){g.lineWidth=2;g.strokeStyle=ink;g.strokeRect(3,3,W-6,H-6);}
    word(g,text,W/2,42,W-10,58,ink);
  });
}
export function enamel(c,f,u,y,street,n,d=.144){
  const w=Math.max(1.45,Math.min(2.7,street.length*.161)),h=.39;
  block(c.b,f,u-w/2-.04,u+w/2+.04,y-h/2-.046,y+h/2+.046,d-.07,d,paint('#d4dbd4'));
  printPanel(c,f,u-w/2,u+w/2,y-h/2,y+h/2,d+.012,384,80,(g,W,H)=>{
    fill(g,'#1d4297',W,H);g.fillStyle='#efefe5';g.fillRect(310,3,2,74);
    word(g,street,155,44,298,41,'#ffffff');word(g,n,346,44,62,58,'#fff');
  });
}
export function guard(c,path,top=.92,col='#636d6c',base=.11,spacing=2.06,rails=[.26,.59,1],blocking=false){
  const b=c.b,iron=paint(col),cap=tone(iron,1.32);
  for(let i=1;i<path.length;i++){
    const a=path[i-1],v=path[i],n=Math.max(1,Math.round(Math.hypot(v[0]-a[0],v[1]-a[1])/spacing));
    let previous;
    for(let k=0;k<=n;k++){
      const t=k/n,x=a[0]+(v[0]-a[0])*t,z=a[1]+(v[1]-a[1])*t;
      const floor=(a[2]!==undefined&&v[2]!==undefined)?a[2]+(v[2]-a[2])*t:c.at(x,z)+base;
      const p=h=>[x,floor+top*h,z];
      if(i===1||k)beam(b,p(-.085),p(1.035),.061,.061,iron);
      if(previous)for(const h of rails)beam(b,previous(h),p(h),h===1?.061:.034,h===1?.047:.034,h===1?cap:iron);
      previous=p;
    }
    if(blocking)barrier(c,a,v,.058);
  }
}
export function barrier(c,a,b,r=.075){
  const f=wallFrame(a,b,0);
  if(f.length<.02)return;
  c.collision.insert([[[0,r],[f.length,r],[f.length,-r],[0,-r]].map(([u,v])=>{
    const [x,,z]=f.point(u,0,v);return [x,z];
  })]);
}
export function drainpipe(c,f,u,y,top,col='#636865',d=.152){
  const z=paint(col),a=f.point(u,y,d);
  beam(c.b,a,f.point(u,top,d),.119,.121,z);
  beam(c.b,a,f.point(u,y-.23,d+.29),.116,.134,z);
  c.detail(b=>{
    for(let t=y+.21;t<top;t+=1.84)block(b,f,u-.079,u+.079,t,t+.061,.01,d+.086,tone(z,.76));
  });
}
export function ledgedGlass(c,f,u,y,w,h,seed=0,depth=.077){
  const b=c.b,l=u-w/2,r=u+w/2,t=y+h;
  const rim=paint('#403932'),light=paint('#7b7570');
  const glass=['#374b52','#485454','#333f42','#445155','#505757','#485053'][Math.abs(seed%6)];
  plane(b,f,l-.067,r+.067,y-.067,t+.07,depth-.026,paint('#344245'));
  plane(b,f,l,r,y,t,depth,rim);
  for(let k=0;k<3;k++){
    const a=y+.082+(h-.092)*k/3,hi=y+(h-.092)*(k+1)/3+.012;
    plane(b,f,l+.064,r-.064,a,hi,depth+.017,tone(glass,[1.11,.79,.94][k]));
    if(k===0&&seed%5===0)plane(b,f,l+.068,r-.068,a+.07,hi,depth+.026,paint('#908577'));
  }
  c.detail(m=>{
    block(m,f,l-.092,r+.095,y-.081,y-.008,depth-.064,depth+.135,light);
    for(let k=1;k<=2;k++){
      const q=y+.054+(h-.092)*k/3;
      block(m,f,l-.022,r+.022,q-.041,q+.036,depth,depth+.046,rim);
    }
    if(seed%3===2)plane(m,f,l+.174,l+.193,y+.084,t-.1,depth+.036,light);
  });
}
