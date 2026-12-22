// Shared site work on the southern edge of Chusovoy, metres on the city grid.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {drawVehicle,groundedVehicleFrame} from './vehicles.js';
import {paint,tone,mix,xz,atHeight,metal,shadow} from './newtown_forms.js';

export const point=(f,u,d=0)=>xz(f.point(u,0,d));
export const rel=(c,f,u,d=0)=>c.at(...point(f,u,d))-f.point(0,0)[1];
export const rect=(f,a,b,back,d)=>[point(f,a,d),point(f,b,d),point(f,b,back),point(f,a,back)];
export const slab=(c,f,a,b,y,h,back,d,col)=>block(c.b,f,a,b,y,h,back,d,paint(col));
export const face=(c,f,a,b,y,h,d,col)=>plane(c.b,f,a,b,y,h,d,paint(col));
export const occupy=(c,ring)=>c.collision.insert([ring]);
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Sample both sides of the approach. Long paths and broad yards follow the same
// terrain as the walker, including the fall towards the ravine on Energetikov.
export function mat(c,[a,b,d,e],color,lift=.085,step=2.65){
  const n=Math.ceil(Math.max(dist(a,b),dist(e,d))/step),m=Math.ceil(Math.max(dist(a,e),dist(b,d))/step);
  const ink=paint(color),uv=([x,,z])=>[x/5.5,z/5.5];
  const row=j=>Array.from({length:n+1},(_,i)=>{
    const p=mix(mix(a,e,j/m),mix(b,d,j/m),i/n);
    return atHeight(p,c.at(...p)+lift);
  });
  let last=row(0);
  for(let j=1;j<=m;j++){
    const next=row(j);
    for(let i=0;i<n;i++){
      const q=[last[i],last[i+1],next[i+1],next[i]];
      c.stone.quad(...q,ink,q.map(uv));
    }
    last=next;
  }
}

export function track(c,a,b,width,color,lift=.087){
  const f=wallFrame(a,b,0);
  mat(c,rect(f,0,f.length,-width/2,width/2),color,lift,1.94);
}

export function parked(c,p,angle,body,model='vaz2109',lift=.105){
  const wheels=model==='niva'?[[-1.06,.83,.356,.21],[1.13,.83,.356,.21]]:
    [[-1.24,.83,.296,.19],[1.2,.83,.296,.19]];
  const frame=groundedVehicleFrame(p,angle,1,(x,z)=>c.at(x,z)+lift,wheels);
  const options={paint:paint(body)};
  drawVehicle(c.b,model,frame,options);
  c.detail(b=>drawVehicle(b,model,frame,options,true));
  occupy(c,[[2,.86],[2,-.86],[-2,-.86],[-2,.86]].map(([u,d])=>xz(frame(u,d,0))));
}

export function wallLamp(c,f,u,y,d=.04){
  c.detail(b=>{
    beam(b,f.point(u,y,d),f.point(u,y+.23,d+.48),.062,.069,metal);
    block(b,f,u-.16,u+.16,y+.197,y+.296,d+.32,d+.67,metal);
    block(b,f,u-.14,u+.14,y+.161,y+.199,d+.34,d+.65,paint('#f4eac4'));
  });
}

export function seat(c,f,u,d,length=1.98,color='#885939'){
  const y=rel(c,f,u,d),a=u-length/2,r=u+length/2;
  for(const x of [a+.21,r-.21]){
    for(const q of [d-.16,d+.16])slab(c,f,x-.034,x+.034,y-.22,y+.41,q-.033,q+.033,metal);
    beam(c.b,f.point(x,y+.34,d-.15),f.point(x,y+.945,d-.265),.034,.043,metal);
    beam(c.b,f.point(x,y+.38,d-.21),f.point(x,y+.38,d+.21),.052,.062,metal);
  }
  for(let i=0;i<3;i++)slab(c,f,a,r,y+.413,y+.466,d-.216+.15*i,d-.081+.15*i,tone(color,1-.077*i));
  for(let i=0;i<2;i++)slab(c,f,a,r,y+.644+.15*i,y+.777+.15*i,d-.18-.024*i,d-.12-.024*i,color);
  occupy(c,rect(f,a,r,d-.235,d+.236));
}

export function panelDoor(c,f,u,y,width,h,d,color,light=false){
  const a=u-width/2,r=u+width/2,t=y+h,p=paint(color);
  slab(c,f,a-.07,r+.07,y,t+.072,d-.027,d+.065,shadow);
  face(c,f,a,r,y,t,d+.079,p);
  const leaves=width>1.34?2:1,step=width/leaves;
  for(let i=0;i<leaves;i++){
    const l=a+i*step,q=l+step,x=i===0?q-.102:l+.102;
    face(c,f,l+.065,q-.065,y+.061,t-.067,d+.091,tone(p,.841));
    if(light)face(c,f,l+.093,q-.093,y+.93,t-.101,d+.11,'#44555b');
    c.detail(b=>{
      if(i===1)plane(b,f,l-.017,l+.017,y,t,d+.107,metal);
      block(b,f,x-.017,x+.017,y+.85,y+1.14,d+.122,d+.173,metal);
      for(const dy of [.84,1.14])block(b,f,x-.029,x+.029,y+dy,y+dy+.028,d+.073,d+.157,metal);
    });
  }
}
