// Shared geometry for the remaining blocks of the New Town. All dimensions in metres.
// Wall i runs from vertex i to the next one. Keep the numbering of the source ring
// when its orientation changes. This matters for surveyed entrances and end walls.
import * as THREE from 'three';
import { block, plane, wallFrame, renderSign } from './architecture.js';
import { beam } from './plant.js';
import { drapePolygon } from './works.js';

const palette=new Map();
export function paint(hex){
  if(hex?.isColor)return hex;
  if(!palette.has(hex))palette.set(hex,new THREE.Color(hex));
  return palette.get(hex);
}
export const trim=paint('#eee8d9'), metal=paint('#4c595d'), shadow=paint('#343735'), zinc=paint('#989e9b');
export const glass=['#334952','#465b63','#5d6a6b','#405359','#637474','#3f5052','#50666d'].map(paint);
export const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
export const xz=([x,,z])=>[x,z];
export const atHeight=(p,y)=>[p[0],y,p[1]];
export const rect=(p,x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>xz(p(x,z,0)));
export const tone=(color,f)=>paint(color).clone().multiplyScalar(f);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function frames(ring,y){
  const sign=ring.reduce((sum,[x,z],i)=>sum+x*ring[(i+1)%ring.length][1]-z*ring[(i+1)%ring.length][0],0);
  return ring.map((p,i)=>{const q=ring[(i+1)%ring.length];return sign>0?wallFrame(p,q,y):wallFrame(q,p,y);});
}
export function levels(at,ring){
  const h=ring.map(p=>at(...p)),lo=Math.min(...h),hi=Math.max(...h);
  const mean=h.reduce((a,b)=>a+b,0)/h.length;
  return {lo,hi,mean,base:Math.max(hi-.38,mean-.12)};
}
export const pad=(c,points,color,lift=.052)=>drapePolygon(c.paving,c.at,points,paint(color),lift,4.5);
export function surface(b,f,l,r,y,h,q,col,s=2.08,v=1.92) {
  b.quad(f.point(l,y,q),f.point(r,y,q),f.point(r,h,q),f.point(l,h,q),paint(col),
    [[l/s,y/v],[r/s,y/v],[r/s,h/v],[l/s,h/v]]);
}
export function wall(c,f,lo,cap,front,color,material='plaster',base='#82796b',depth=0){
  const n=f.length;
  if(lo<cap)surface(c.stone,f,0,n,lo,cap,depth,base);
  if(cap<front)surface(c[material],f,0,n,cap,front,depth,color);
}
export function solid(c,ring,Y,top,color,mat='plaster',socle=.46,base='#8f8374',bottom){
  const all=frames(ring,Y);
  const low=bottom??(Math.min(...ring.map(p=>c.at(...p)))-Y-.58);
  for(const f of all)wall(c,f,low,Math.max(low,socle),top,color,mat,base);
  return all;
}
export function plaque(c,f,u,y,d,text,w,h,bg='#274c68',ink='#fffdf0'){
  if(!text)return;
  const length=Math.min(w,f.length-.23);
  if(length<.35)return;
  block(c.b,f,u-length/2-.04,u+length/2+.04,y-h/2-.035,y+h/2+.035,d-.06,d,paint(bg));
  renderSign(c.signs,f,u,y,d+.014,text,length,h,bg,ink,'street');
}

// Main lights, frames and doorways remain on the distant model too.
// Small mullions, ledges, weather hoods and hardware are batched locally.
export function light(c,f,u,y,w,h,panes=2,k=0,col=trim,d=0,cross=false){
  const a=u-w/2,r=u+w/2,t=y+h,b=c.b,edge=Math.min(.088,w*.089),casing=paint(col);
  plane(b,f,a-.051,r+.051,y-.049,t+.049,d+.033,shadow);
  plane(b,f,a,r,y,t,d+.052,casing);
  plane(b,f,a+edge,r-edge,y+edge,t-edge,d+.073,glass[Math.abs(k|0)%glass.length]);
  c.detail(n=>{
    for(let i=1;i<panes;i++){
      const x=a+i*w/panes;
      plane(n,f,x-.026,x+.026,y+edge,t-edge,d+.093,casing);
    }
    if(cross)plane(n,f,a+edge,r-edge,t-h*.31-.026,t-h*.31+.026,d+.095,casing);
    if(h>1.1 && w>1.1 && k%4===1)plane(n,f,a+edge,a+edge+w*.172,y+edge,t-edge,d+.081,paint('#a39b86'));
    block(n,f,a-.086,r+.086,y-.078,y+.017,d+.014,d+.202,casing);
    plane(n,f,a-.048,r+.048,t+.035,t+.11,d+.035,tone(casing,.68));
  });
}
export function steps(c,f,u,bottom,width,depth=0,run=.72,rails=false){
  const ground=(offset)=>{const [x,y,z]=f.point(u,0,offset);return c.at(x,z)-y;};
  const a=u-width/2,r=u+width/2;
  const rise=bottom-ground(depth+run);
  const n=clamp(Math.ceil(rise/.17),1,16);
  const step=clamp(.19+1.75/Math.max(n,1),.25,.33);
  const low=ground(depth+run+step*(n-1))-.012;
  let delta=Math.max(.096,(bottom-low)/n);
  for(const edge of [a,r])for(let i=0;i<n;i++)for(const end of [0,1]){
    const [x,y,z]=f.point(edge,0,i?depth+run+step*(i-1+end):depth+run*end);
    const clear=c.at(x,z)-y+.035;
    if(!i)bottom=Math.max(bottom,clear);
    else delta=Math.min(delta,Math.max(.06,(bottom-clear)/i));
  }
  block(c.b,f,a,r,Math.min(low-.48,bottom-.6),bottom,depth-.06,depth+run,paint('#918982'));
  c.collision?.flight?.(f,a,r,depth+run,step,bottom,delta,n);
  for(let i=1;i<n;i++){
    const y=bottom-i*delta;
    block(c.b,f,a,r,Math.min(low-.36,y-.22),y,depth+run+(i-1)*step,depth+run+i*step,paint(i%2?'#aaa397':'#a59c8e'));
  }
  if(rails||n>=5)c.detail(b=>{
    for(const x of [a+.06,r-.06]){
      const p=(j,h)=>f.point(x,bottom+h-Math.max(j,0)*delta,depth+run+step*j);
      for(const j of [0,n-1])beam(b,p(j,-.036),p(j,.91),.047,.047,metal);
      for(const y of [.46,.9])beam(b,p(0,y),p(n-1,y),.048,.055,metal);
    }
  });
}
export function entry(c,f,u,y,w=1.31,h=2.15,color='#4c605e',d=0,hood=true,glazed=false){
  // A shared floor is not by itself a safe threshold for a side entrance.
  // Check both jambs, with a small allowance for the paving outside.
  for(const edge of [u-w/2,u,u+w/2]){
    const [x,base,z]=f.point(edge,0,d+.145);
    y=Math.max(y,c.at(x,z)-base+.113);
  }
  for(const edge of [u-w/2-.375,u+w/2+.375]){
    const [x,base,z]=f.point(edge,0,d+.787);
    y=Math.max(y,c.at(x,z)-base+.035);
  }
  const b=c.b,a=u-w/2,r=u+w/2,top=y+h;
  block(b,f,a-.125,r+.125,y,top+.12,d-.012,d+.124,shadow);
  plane(b,f,a,r,y,top,d+.145,paint(color));
  if(glazed)plane(b,f,a+.092,r-.092,y+.41,top-.092,d+.16,glass[1]);
  if(w>1.23)plane(b,f,u-.025,u+.025,y,top,d+.18,glazed?trim:shadow);
  steps(c,f,u,y,w+.75,d,.787,glazed);
  if(hood)block(b,f,a-.39,r+.39,top+.16,top+.316,d-.027,d+1.4,paint(color));
  c.detail(n=>{
    const pos=w>1.23?u+.13:a+.17;
    block(n,f,pos-.023,pos+.023,y+.86,y+1.19,d+.192,d+.233,trim);
    if(!glazed)for(const x of [a+.12,r-.46])plane(n,f,x,x+.34,y+.22,y+.28,d+.165,metal);
    if(hood)for(const x of [a-.19,r+.19])beam(n,f.point(x,top-.29,d+.033),f.point(x,top+.159,d+1.23),.047,.046,metal);
  });
}
export function drain(c,f,u,y,roof,fill=zinc,d=.154){
  c.detail(b=>{
    const top=f.point(u,roof-.176,d),end=f.point(u,y+.32,d);
    beam(b,f.point(u,roof,d+.24),top,.112,.112,fill);
    beam(b,top,end,.108,.108,fill);
    beam(b,end,f.point(u,y+.16,d+.2),.113,.115,fill);
    for(let t=y+.73;t<roof-.24;t+=2.64)block(b,f,u-.08,u+.08,t,t+.046,d-.1,d+.072,metal);
  });
}
export function shaft(c,f,u,y,w=1.1,h=1.25,d=-1.8,color='#b49880'){
  block(c.b,f,u-w/2,u+w/2,y,y+h,d-.68,d,paint(color));
  block(c.b,f,u-w/2-.084,u+w/2+.084,y+h,y+h+.123,d-.75,d+.07,metal);
  plane(c.b,f,u-w*.38,u+w*.38,y+h-.34,y+h-.08,d+.021,shadow);
}
export function gable(c,ring,Y,eave,rise,color,end,side=0,hip=0,over=.29){
  // Rotate the corners, retaining the measured angle and width of both gables.
  const [a,b,d,e]=ring.slice(side).concat(ring.slice(0,side));
  const low=Y+eave,high=low+rise,r0=mix(a,e,.5),r1=mix(b,d,.5);
  const centre=mix(r0,r1,.5),L=Math.hypot(r1[0]-r0[0],r1[1]-r0[1]);
  const extend=(p,t)=>{const k=Math.hypot(...p.map((x,i)=>x-t[i]));return mix(p,t,-over/Math.max(.75,k));};
  const tip=(p,q)=>atHeight(hip?mix(p,q,Math.min(.46,hip/L)):extend(p,q),high);
  const A=tip(r0,r1),B=tip(r1,r0),b0=c.b;
  const outs=[a,b,d,e].map((p,i)=>atHeight(extend(extend(p,[r0,r1,r1,r0][i]),[b,a,e,d][i]),low-.057));
  for(const [a0,b1,g,tip0,t0,t1]of [[e,a,r0,A,3,0],[b,d,r1,B,1,2]]){
    if(hip)b0.face(outs[t0],outs[t1],tip0,paint(color));
    else{
      b0.face(atHeight(a0,low-.01),atHeight(b1,low-.01),atHeight(g,high),paint(end));
      for(const t of [t0,t1])beam(b0,outs[t],tip0,.115,.154,trim);
    }
  }
  for(const [s,t]of [[0,1],[3,2]]){
    const u=outs[s],v=outs[t];
    b0.quad(u,v,B,A,paint(color));
    beam(b0,u,v,.124,.15,tone(end,.78));
    if(L>4.5)c.detail(n=>{
      const l=hip?Math.min(.46,hip/L):0;
      for(let i=.48;i<L;i+=.82){
        const portion=i/L,mid=mix(A,B,clamp((portion-l)/(1-2*l),0,1));
        beam(n,mix(u,v,portion),mid,.035,.052,tone(color,.74));
      }
    });
  }
  beam(b0,A,B,.187,.129,tone(color,1.14));
}
export function flat(c,ring,Y,top,roof,cap=metal,lip=.19){
  c.polygon(c.b,[ring],Y+top,paint(roof));
  for(const f of frames(ring,Y)){
    if(f.length<.06)continue;
    block(c.b,f,-.045,f.length+.045,top-.088,top+lip,-.22,.117,paint(cap));
  }
}
