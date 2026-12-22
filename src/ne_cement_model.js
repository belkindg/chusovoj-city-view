import {Color} from 'three';
import {beam, disc, pipe, railing, shell, truss} from './plant.js';
import {cladding, metric} from './plant_finish.js';
import {xy, point as p, rect} from './ne_cement_site.js';

export const col = value => new Color(value);
export const concrete=col('#c4c2b9'), newCast=col('#d3d1ca'), deck=col('#93948e'),
  iron=col('#5c6469'), zinc=col('#a3adb0'), rail=col('#818e92'), dark=col('#3e4344'),
  teal=col('#16798c'), cream=col('#dfdbca'), windowGlass=col('#43565c'), ochre=col('#bc8951');
export const tau = Math.PI*2;
export const up = (a,h) => [a[0],a[1]+h,a[2]];
export function model(batch, ground, collision) {
  const at=(u,v)=>ground.heightAt(...xy(u,v));
  const block=(u,v,r,b)=>collision.insert([rect(u,v,r,b)]);
  const oval=(u,v,w,d)=>collision.insert([Array.from({length:16},(_,i)=>
    xy(u+w*Math.cos(tau*i/16),v+d*Math.sin(tau*i/16)))]);
  const rod=(a,b,w,c,t=w)=>beam(batch,a,b,w,t,c);
  const tube=(path,r,c,n=10,lid=true)=>pipe(batch,path,r,c,n,lid);
  const guard=(path,c=rail,close=false)=>railing(batch,path,c,close);
  const lattice=(a,b,w,h,c,bay,chord)=>truss(batch,a,b,w,h,c,bay,chord);
  function drum(u,v,y,r,h,c,n=20,top=r,capped=true) {
    const [x,z]=xy(u,v);
    shell(batch,x,z,y,y+h,r,top,c,n);
    if (capped && top>0) disc(batch,x,z,y+h,top,c,n);
  }
  function wall(a,b,height,c,kind='sheet',course=0) {
    const len=Math.hypot(a[0]-b[0],a[2]-b[2]);
    batch.quad(a,b,up(b,height),up(a,height),c,kind?cladding(kind,0,len,course,course+height):undefined);
  }
  function box(u,v,y,w,d,h,c,kind) {
    const a=p(u-w/2,v-d/2,y),b=p(u+w/2,v-d/2,y),e=p(u+w/2,v+d/2,y),f=p(u-w/2,v+d/2,y);
    if (kind) {
      wall(a,b,h,c,kind); wall(b,e,h,c,kind); wall(e,f,h,c,kind); wall(f,a,h,c,kind);
    } else {
      batch.quad(a,b,up(b,h),up(a,h),c);
      batch.quad(b,e,up(e,h),up(b,h),c);
      batch.quad(e,f,up(f,h),up(e,h),c);
      batch.quad(f,a,up(a,h),up(f,h),c);
    }
    batch.quad(a,b,e,f,c);
    batch.quad(up(a,h),up(f,h),up(e,h),up(b,h),c,kind?cladding(kind,0,d,0,w):undefined);
  }
  // Бетонные этажерки. Часть колонн выпущена выше последнего собранного яруса.
  function frame(bounds,nx,nz,y,storeys,step,extra=0,strut=.5) {
    const [u,v,r,b]=bounds, dx=(r-u)/nx, dz=(b-v)/nz;
    for (let i=0; i<=nx; i++) for (let j=0; j<=nz; j++) {
      const a=u+dx*i, t=v+dz*j;
      box(a,t,y-.55,strut,strut,storeys*step+.55+extra,concrete,'concrete');
      box(a,t,y-.4,strut+.46,strut+.46,.95,deck);
      block(a-strut*.55,t-strut*.55,a+strut*.55,t+strut*.55);
    }
    for (let k=1; k<=storeys; k++) {
      const q=y+step*k;
      for (let i=0; i<=nx; i++) box(u+i*dx,(v+b)/2,q-.57,strut,b-v,.57,newCast);
      for (let j=0; j<=nz; j++) box((u+r)/2,v+j*dz,q-.54,r-u,strut-.05,.54,concrete);
      box((u+r)/2,(v+b)/2,q-.11,r-u,b-v,.15,deck,'concrete');
    }
  }
  function skin(u,v,y0,y1,r0,r1,c,n,kind,base=0) {
    const ring=(i,r,y)=>p(u+r*Math.cos(i*tau/n),v+r*Math.sin(i*tau/n),y);
    const step=tau*Math.max(r0,r1)/n;
    for (let i=0; i<n; i++) {
      const a=ring(i,r0,y0), b=ring(i+1,r0,y0), d=ring(i,r1,y1), e=ring(i+1,r1,y1);
      batch.quad(a,b,e,d,c,cladding(kind,i*step,(i+1)*step,base,base+y1-y0));
    }
  }
  // Два сечения и растяжки поддерживают пролёт ленты, низ рамы стоит на рельефе.
  function conveyor(u,v,a,r,b,e,posts,width=2.5,cap=false) {
    const dx=r-u, dz=b-v, len=Math.hypot(dx,dz);
    const atSpan=(t,d,h)=>p(u+t*dx+dz/len*d,v+t*dz-dx/len*d,a+t*(e-a)+h);
    lattice(atSpan(0,0,0),atSpan(1,0,0),width,2.2,iron,3.8,.16);
    rod(atSpan(0,0,-.42),atSpan(1,0,-.42),width*.52,dark,.27);
    rod(atSpan(0,0,-1.03),atSpan(1,0,-1.03),width,rail,.11);
    if (cap) {
      rod(atSpan(0,0,1.11),atSpan(1,0,1.11),width+.34,zinc,.14);
      for (const side of [-1,1]) rod(atSpan(0,side*width/2,.3),atSpan(1,side*width/2,.3),.1,zinc,1.46);
    }
    for (const t of posts) {
      const startY=at(u+t*dx,v+t*dz), h=a+t*(e-a)-1.1-startY;
      const base=h>9 ? width*.9 : width*.62;
      for (const side of [-1,1]) {
        const foot=atSpan(t,base*side,-1.1-h);
        rod(up(foot,-.47),atSpan(t,width/2*side,-1.1),.35,iron);
        rod(up(foot,-.58),up(foot,.52),.92,deck);
        const steps=Math.max(1,Math.round(h/5));
        for (let k=0;k<steps;k++) {
          const half=i=>base-(base-width/2)*i/steps;
          const edge=(i,d)=>atSpan(t,d*half(i),-1.1-h+h*i/steps);
          rod(edge(k,side),edge(k+1,-side),.16,rail);
          if (side===1) rod(edge(k+1,side),edge(k+1,-side),.19,iron);
        }
      }
    }
  }
  const surface=(points,c,kind='pavement')=>{
    const verts=points.map(([u,v,y])=>p(u,v,y));
    const uv=points.map(([u,v])=>metric(kind,u,v));
    batch.quad(...verts,c,uv);
  };
  return {batch,at,block,oval,rod,tube,guard,lattice,drum,wall,box,frame,skin,conveyor,surface};
}
