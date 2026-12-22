// House details in metres, with u along each measured wall and d towards the street.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { light, mix, paint, tone, trim, xz, metal, steps } from './newtown_forms.js';

export const place=(f,u,d)=>xz(f.point(u,0,d));
export const offset=(f,a,b,d)=>wallFrame(place(f,a,d),place(f,b,d),f.point(0,0)[1]);
export const ground=(c,f,u,d=0)=>{
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
};
export function contact(c,f,a,b,back,front){
  c.collision.insert([[[a,back],[b,back],[b,front],[a,front]].map(([u,d])=>place(f,u,d))]);
}

// Split long approaches at grade changes. The final strip meets the lane shoulder.
export function path(c,points,width,col='#b6a88c',lift=.048){
  for(let i=1;i<points.length;i++){
    const f=wallFrame(points[i-1],points[i],0),n=Math.ceil(f.length/.82);
    const p=(j,d)=>{
      const [x,z]=place(f,f.length*j/n,d);
      return [x,c.at(x,z)+lift,z];
    };
    for(let j=0;j<n;j++)c.paving.quad(p(j,-width/2),p(j,width/2),p(j+1,width/2),p(j+1,-width/2),paint(col));
  }
}
export function boards(c,f,a,b,lo,hi,col,d=.013,pitch=.18){
  c.detail(n=>{
    const dark=tone(col,.63),mid=tone(col,.85),pale=tone(col,1.17);
    for(let j=1;a+j*pitch<b-.03;j++){
      const u=a+j*pitch;
      if(!(j%5))plane(n,f,u-pitch,u-.011,lo,hi,d-.003,j%2?pale:mid);
      plane(n,f,u-.009,u+.009,lo,hi,d,dark);
    }
  });
}
export function rake(c,f,l,r,h0,h1,d0,d1,col){
  const p=f.point,A=p(l,h0,d0),B=p(r,h0,d0),E=p(l,h1,d1),F=p(r,h1,d1);
  c.b.quad(A,B,F,E,paint(col));
  beam(c.b,E,F,.108,.123,tone(col,.68));
  for(const [a,b]of [[A,E],[B,F]])beam(c.b,a,b,.086,.118,tone(col,.77));
  c.detail(n=>{
    const q=Math.ceil((r-l)/.46),seam=tone(col,.74);
    for(let i=1;i<q;i++)beam(n,mix(A,B,i/q),mix(E,F,i/q),.028,.034,seam);
  });
}

// Cross gables extend back into the main roof, including the boxed soffit.
export function cross(c,f,u,w,y,rise,front,back,roof,end){
  const p=f.point,a=u-w/2,b=u+w/2;
  const high=p(u,y+rise,front),ridge=p(u,y+rise,back);
  c.b.face(p(a,y,front-.12),p(b,y,front-.12),p(u,y+rise,front-.12),paint(end));
  for(const x of [a,b]){
    const e=p(x,y,front),e0=p(x,y,back);
    c.b.quad(e,e0,ridge,high,paint(roof));
    beam(c.b,e,high,.114,.134,tone(end,.7));
    beam(c.b,e,e0,.105,.12,tone(end,.61));
  }
  c.b.quad(p(a,y,front),p(a,y,back),p(b,y,back),p(b,y,front),tone(end,.62));
  beam(c.b,high,ridge,.115,.12,tone(roof,1.16));
  c.detail(n=>{
    for(let x=a+.16;x<b;x+=.16){
      const top=y+rise*(1-2*Math.abs(x-u)/w);
      if(top>y+.03)plane(n,f,x,x+.016,y,top,front-.104,tone(end,.54));
    }
  });
}

// Recessed panel door. The stair mesh and the surface followed on foot have
// the same frame, including on projecting vestibules above the sloping lots.
export function threshold(c,f,u,y,w,col,run=.84,width=w+.55,rails=false){
  for(const q of [u-width/2,u,u+width/2])y=Math.max(y,ground(c,f,q,.15)+.115,ground(c,f,q,run)+.086);
  const a=u-w/2,b=u+w/2;
  block(c.b,f,a-.087,b+.087,y-.07,y+2.16,-.05,.066,paint('#39322e'));
  plane(c.b,f,a,b,y,y+2.08,.084,paint(col));
  steps(c,f,u,y,width,0,run,rails);
  c.detail(n=>{
    for(const [lo,hi]of [[.14,.77],[.95,1.97]]){
      plane(n,f,a+.082,b-.082,y+lo,y+hi,.097,tone(col,.64));
      plane(n,f,a+.118,b-.118,y+lo+.037,y+hi-.036,.112,tone(col,1.09));
    }
    block(n,f,a+.079,a+.12,y+.81,y+1.09,.114,.194,trim);
    block(n,f,a-.04,b+.04,y+2.17,y+2.22,-.04,.241,metal);
  });
  return y;
}
export function vent(c,f,y,col=trim){
  const u=f.length*.5;
  light(c,f,u,y,1.68,.79,3,0,col,0);
  c.detail(n=>{
    for(let j=1;j<7;j++)plane(n,f,u-.78,u+.78,y+j*.099,y+j*.099+.037,.093,tone(col,.68));
  });
}
export function pickets(c,pts,h,col){
  const wood=paint(col),rust=tone(col,.68);
  for(let i=1;i<pts.length;i++){
    const f=wallFrame(pts[i-1],pts[i],0);
    const p=(d,y)=>{const [x,z]=place(f,d,0);return [x,c.at(x,z)+y,z];};
    const m=Math.ceil(f.length/2.43);
    for(let j=0;j<m;j++){
      const a=f.length*j/m,b=f.length*(j+1)/m;
      for(const v of [.27,.78])beam(c.b,p(a,h*v),p(b,h*v),.052,.08,rust);
      beam(c.b,p(a,-.1),p(a,h+.1),.105,.105,rust);
    }
    beam(c.b,p(f.length,-.1),p(f.length,h+.09),.105,.105,rust);
    c.detail(n=>{
      const board=[wood,tone(col,.86),tone(col,1.12)],q=Math.ceil(f.length/.174);
      for(let j=0;j<q;j++){
        const a=f.length*(j+.09)/q,b=f.length*(j+.75)/q;
        const top=h+.066*Math.sin(j*.41),lean=.03*Math.sin(j*.28);
        n.quad(p(a,.055),p(b,.055),p(b+lean,top),p(a+lean,top),board[j%3]);
      }
    });
    contact(c,f,0,f.length,-.035,.035);
  }
}

