// Local coordinates on the first measured wall. u runs along the wall,
// positive v into the lot. d in the facade helpers points out toward the street.
import {block, plane, wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint, tone, metal, trim, zinc, frames} from './newtown_forms.js';
import {drawVehicle,groundedVehicleFrame} from './vehicles.js';
import {grade, strip} from './old_inner_forms.js';

export const plot=(f,u0,u1,v0,v1)=>strip(f,u0,u1,-v0,-v1);
export const close=(c,f,u0,u1,d0,d1)=>c.collision.insert([strip(f,u0,u1,d0,d1)]);
export function delivery(c,f,u,d,along=false,lift=.091){
  const [x,,z]=f.point(u,0,d);
  const heading=Math.atan2(-f.nx,f.nz)*180/Math.PI-(along?90:0);
  const p=groundedVehicleFrame([x,z],heading,1,(a,b)=>c.at(a,b)+lift,
    [[-1.63,.99,.36,.30],[1.75,.96,.36,.23]]);
  drawVehicle(c.b,'gazelleVan',p);
  c.detail(b=>drawVehicle(b,'gazelleVan',p,{},true));
  c.collision.insert([[[2.74,.968],[2.74,-.968],[-2.76,-.968],[-2.76,.968]].map(([a,b])=>{
    const [x,,z]=p(a,b,0);
    return [x,z];
  })]);
}

export function disc(b,f,u,y,d,w,h,col,n=14){
  const at=a=>f.point(u+w*.5*Math.cos(a),y+h*.5*Math.sin(a),d);
  const p=f.point(u,y,d);
  for(let j=0;j<n;j++)b.face(at(2*Math.PI*j/n),at(2*Math.PI*(j+1)/n),p,paint(col));
}

// Landings are outside the main volume. The gap under a raised deck remains open.
export function stair(c,f,u,to,sill,width=1.15,out=.12,landing=1.35){
  const rise=sill-grade(c,f,u,out+width/2);
  const n=Math.ceil(rise/.184),step=(to-u)/n,dy=rise/n;
  const a=out,b=a+width,end=to+Math.sign(step)*landing;
  const deck=paint('#6f7470'),rail=paint('#424f50');
  const p=(j,h,q)=>f.point(u+j*step,sill+(j-n)*dy+h,q);
  for(let i=0;i<n;i++){
    const t=u+step*i,r=t+step,y=sill+(i+1-n)*dy;
    block(c.b,f,Math.min(t,r),Math.max(t,r),y-.063,y,a,b,deck);
  }
  const l=Math.min(to,end),r=Math.max(to,end);
  block(c.b,f,l,r,sill-.16,sill,.01,b,deck);
  for(const d of [a,b]){
    beam(c.b,p(0,0,d),p(n,0,d),.092,.224,rail);
    for(const x of [l+.044,r-.044]){
      block(c.b,f,x-.05,x+.05,grade(c,f,x,d)-.18,sill,d-.05,d+.05,rail);
      close(c,f,x-.05,x+.05,d-.05,d+.05);
    }
    for(const y of [.49,.96])beam(c.b,p(0,y,d),p(n,y,d),.052,.052,rail);
    for(let i=0;i<=n;i++)if(i%5===0||i===n)beam(c.b,p(i,0,d),p(i,.97,d),.053,.053,rail);
  }
  for(const y of [.49,.96]){
    beam(c.b,p(n,y,b),f.point(end,sill+y,b),.052,.052,rail);
    beam(c.b,f.point(end,sill+y,b),f.point(end,sill+y,0),.052,.052,rail);
  }
  for(const d of [a,b])beam(c.b,f.point(end,sill,d),f.point(end,sill+.98,d),.056,.056,rail);
  // Upper storey doors are closed. Keep headroom below the high end.
  close(c,f,Math.min(u,u+step*Math.ceil(2.04/dy)),Math.max(u,u+step*Math.ceil(2.04/dy)),a,b);
}

export function condenser(c,f,u,y,d=.07,n=1){
  const w=.24+.72*n,t=y+.72,l=u-w/2,r=u+w/2;
  block(c.b,f,l,r,y,t,d,d+.41,paint('#dddccf'));
  plane(c.b,f,r-.14,r-.055,t-.19,t-.086,d+.427,paint('#487c9d'));
  for(let i=0;i<n;i++)disc(c.b,f,l+.415+.72*i,y+.36,d+.428,.57,.57,'#5c6463',10);
  c.detail(b=>{
    for(const x of [l+.144,r-.144]){
      block(b,f,x-.035,x+.035,y-.076,y,0,d+.44,metal);
      beam(b,f.point(x,y-.26),f.point(x,y-.07,d+.34),.035,.04,zinc);
    }
    for(let i=0;i<n;i++){
      const x=l+.415+.72*i;
      for(let j=-3;j<=3;j++){
        const g=Math.sqrt(.081-(j*.074)**2);
        plane(b,f,x-g,x+g,y+.354+.074*j,y+.376+.074*j,d+.438,zinc);
      }
      disc(b,f,x,y+.36,d+.449,.14,.14,'#b6b6ad',9);
    }
  });
}

export function railing(c,f,l,r,d,y,h,col,spacing=.26){
  const n=Math.ceil((r-l)/1.85),ink=paint(col);
  for(const t of [.09,h])beam(c.b,f.point(l,y+t,d),f.point(r,y+t,d),.054,.054,ink);
  for(let i=0;i<=n;i++){
    const u=l+(r-l)*i/n;
    beam(c.b,f.point(u,y-.03,d),f.point(u,y+h,d),.062,.062,ink);
  }
  c.detail(b=>{
    const m=Math.ceil((r-l)/spacing);
    for(let i=1;i<m;i++){
      const u=l+(r-l)*i/m;
      beam(b,f.point(u,y+.09,d),f.point(u,y+h,d),.027,.031,ink);
    }
  });
}

// Garden fences follow the grade continuously between posts. Gate openings are
// omitted from both the geometry and the collision segments.
export function gardenFence(c,a,b,h,col,pitch=.18){
  const f=wallFrame(a,b,0),n=Math.ceil(f.length/2.66),w=f.length/n,ink=paint(col);
  close(c,f,0,f.length,-.051,.051);
  let x=0,y=grade(c,f,0);
  for(let i=0;i<=n;i++){
    const u=i*w,g=grade(c,f,u);
    block(c.b,f,u-.041,u+.041,g-.23,g+h+.092,-.041,.041,ink);
    if(i){
      for(const t of [.2,h-.16])beam(c.b,f.point(x,y+t),f.point(u,g+t),.044,.053,ink);
      const count=Math.round(w/pitch);
      for(let j=1;j<count;j++){
        const s=x+w*j/count,z=y+(g-y)*j/count;
        plane(c.b,f,s-.019,s+.019,z+.094,z+h,0,ink);
      }
    }
    x=u;y=g;
  }
}

export function flowerbed(c,f,l,r,d0,d1,seed=0){
  const ring=strip(f,l,r,d0,d1),Y=f.point(0,0)[1],p=frames(ring,Y);
  const soil=paint('#685442'),green=paint('#53663a');
  const g=Math.max(...ring.map(x=>c.at(...x)))-Y+.14;
  block(c.b,f,l,r,g-.5,g,d0,d1,soil);
  for(const a of p)block(c.b,a,-.029,a.length+.029,g-.39,g+.049,-.063,.048,trim);
  const m=Math.max(2,Math.ceil((r-l)/.4));
  for(let j=0;j<m;j++){
    const x=l+(r-l)*(j+.5)/m,d=d0+(d1-d0)*((3*j+seed)%5+3)/10;
    const k=(2*j+seed)%5,h=g+.17+.022*k;
    const color=paint(['#f9c066','#c9524f','#f6da7f','#ea8037','#db716f'][k]);
    c.b.face(f.point(x-.18,g,d-.13),f.point(x+.18,g,d+.12),f.point(x,h+.07,d),green);
    c.b.face(f.point(x+.18,g,d-.1),f.point(x-.18,g,d+.1),f.point(x,h+.07,d),green);
    c.b.face(f.point(x-.13,h,d-.13),f.point(x+.14,h,d+.13),f.point(x,h+.14,d),color);
    c.detail(b=>{
      b.face(f.point(x+.12,h,d-.12),f.point(x-.12,h,d+.12),f.point(x,h+.14,d),color);
      b.face(f.point(x+.04,h+.11,d-.13),f.point(x-.12,h+.11,d),f.point(x+.08,h+.11,d+.13),color);
    });
  }
}
