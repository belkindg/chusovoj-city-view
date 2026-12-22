// Measurements here are in metres. A wall frame points out of the source ring.
// Use a horizontal roof and local footings, even where the two ends of a long
// building meet different parts of a slope.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { gate } from './newtown_garages.js';
import { paint, tone, xz, mix, frames, surface, entry, light, pad, drain, zinc, metal, shadow } from './newtown_forms.js';

export function datum(c,r){
  const a=r.map(p=>c.at(...p));
  return (Math.min(...a)+Math.max(...a))*.5;
}
export function grade(c,f,u,d=.06){
  const [x,y,z]=f.point(u,0,d);
  return c.at(x,z)-y;
}
export const point=(f,u,d)=>xz(f.point(u,0,d));
export const strip=(f,l,r,a,b)=>[point(f,l,a),point(f,r,a),point(f,r,b),point(f,l,b)];
export function apron(c,f,l,r,depth,color='#aca497',lift=.069,start=-.1){
  pad(c,strip(f,l,r,start,depth),color,lift);
}

export function walls(c,r,Y,H,skin,mat='plaster',base='#877e72',band=.43){
  const sides=frames(r,Y);
  for(const [i,f] of sides.entries()){
    if(f.length<.03)continue;
    const fill=Array.isArray(skin)?skin[i]:skin;
    if(!fill)continue;
    // Sample beyond the corners too. At a concave junction the low point
    // may be in the middle of the facade. Use short, level courses there.
    const n=Math.ceil(f.length/1.45),zs=[];
    for(let j=0;j<=n;j++)zs.push(grade(c,f,j*f.length/n,.005));
    const lo=Math.min(...zs),hi=Math.max(...zs);
    surface(c[mat],f,0,f.length,lo-.48,H,0,fill);
    const runs=hi-lo<.31 ? 1 : Math.max(2,Math.ceil(f.length/4.7));
    for(let j=0;j<runs;j++){
      const l=f.length*j/runs,r=f.length*(j+1)/runs;
      const top=runs===1 ? (hi+lo)*.5+band :
        band+.16*Math.round(grade(c,f,(l+r)/2)/.16);
      surface(c.stone,f,l,r,lo-.49,top,.019,base);
    }
  }
  return sides;
}

export function door(c,f,u,col='#485d5e',w=1.17,hood=true,glazed=false,lift=.22){
  const y=Math.max(...[-.54,0,.54].map(t=>grade(c,f,u+w*t)))+lift;
  entry(c,f,u,y,w,2.12,col,0,hood,glazed);
  return y;
}
export function bay(c,f,u,w,h,fill,variant=0){
  const y=Math.max(...[-.5,0,.5].map(t=>grade(c,f,u+w*t,.08)))+.092;
  gate(c,f,u,y,w,h,fill,variant===2,variant);
  if(variant!==2)c.detail(b=>{
    for(const t of [-1,1]){
      const a=u+t*.047,d=u+t*(w/2-.055);
      for(const v of [y+.23,y+h-.24])plane(b,f,a,d,v,v+.047,.107,tone(fill,.68));
      if(!variant)beam(b,f.point(a,y+.27,.119),f.point(d,y+h-.23,.119),.045,.068,tone(fill,1.17));
    }
  });
}
export function panes(c,f,centres,y,w,h,n=3,casing='#e4ddcd',cross=true,seed=0){
  for(const [j,u] of centres.entries())
    light(c,f,u,y,w,h,n,seed+j*3,casing,0,cross);
}
export function pilasters(c,f,positions,H,col,w=.26){
  for(const u of positions){
    const g=grade(c,f,u),l=u-w/2,r=u+w/2;
    block(c.b,f,l,r,g-.24,H-.08,-.013,.13,paint(col));
    block(c.b,f,l-.035,r+.035,g-.22,g+.41,.12,.186,paint('#817769'));
    block(c.b,f,l-.045,r+.045,H-.51,H-.27,.12,.182,tone(col,1.08));
  }
}
export function eaves(c,side,H,col,depth=.128){
  for(const f of side)block(c.b,f,-.035,f.length+.035,H-.226,H-.082,-.023,depth,paint(col));
}
export function gutters(c,f,positions,H,col=zinc){
  for(const u of positions)drain(c,f,u,grade(c,f,u)+.048,H,paint(col));
}
export function vent(c,f,u,y,w=.92,h=.49,col=metal){
  plane(c.b,f,u-w/2-.06,u+w/2+.06,y-.05,y+h+.05,.035,paint(col));
  plane(c.b,f,u-w/2,u+w/2,y,y+h,.055,shadow);
  c.detail(b=>{
    for(let t=y+.04;t<y+h-.02;t+=.097)plane(b,f,u-w/2,u+w/2,t,t+.039,.077,paint(col));
  });
}

// A sloping sheet canopy with a dark leading edge and visible steel brackets.
export function canopy(c,f,l,r,y,d,col,posts=false,drop=.28){
  const p=(u,v)=>f.point(u,y-drop*v/d,v);
  c.b.quad(p(l,-.08),p(r,-.08),p(r,d),p(l,d),paint(col));
  beam(c.b,p(l,d),p(r,d),.125,.155,tone(col,.74));
  const n=Math.max(1,Math.ceil((r-l)/4.45));
  for(let j=0;j<=n;j++){
    const u=l+.17+(r-l-.34)*j/n;
    beam(c.b,p(u,.03),p(u,d),.098,.133,metal);
    if(posts)beam(c.b,f.point(u,grade(c,f,u,d-.2)-.2,d-.2),p(u,d-.2),.103,.103,metal);
    beam(c.b,f.point(u,y-.71,.046),p(u,Math.min(d-.08,1.42)),.057,.058,metal);
  }
  c.detail(b=>{
    for(let u=l+.23;u<r;u+=.46)beam(b,p(u,.02),p(u,d),.027,.038,tone(col,1.13));
  });
}

// Two pitched sheets with their ridge offset from the centre. Use the actual
// end widths rather than extrapolating from a single corner of the plan.
export function pitched(c,r,Y,H,rise,ratio,roof,end,over=.19){
  const [a,b,d,e]=r;
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const half=mix(a,e,ratio),other=mix(b,d,ratio);
  const pos=([x,z],y)=>[x,Y+y,z];
  const xy=(k,t)=>mix(mix(a,b,k),mix(e,d,k),t);
  const reach=over/len,depth=Math.hypot(a[0]-e[0],a[1]-e[1]);
  const A=pos(xy(-reach,ratio),H+rise),B=pos(xy(1+reach,ratio),H+rise);
  const sides=[[-over/depth,0],[1+over/depth,1]];
  for(const [t,j] of sides){
    const p=pos(xy(-reach,t),H-.03),q=pos(xy(1+reach,t),H-.03);
    const color=paint(Array.isArray(roof)?roof[j]:roof);
    c.b.quad(p,q,B,A,color);
    beam(c.b,p,q,.146,.174,tone(color,.73));
    for(const [x,y]of [[p,A],[q,B]])beam(c.b,x,y,.127,.15,tone(color,.86));
    c.detail(bb=>{
      for(let u=.76;u<len;u+=.97)beam(bb,mix(p,q,u/len),mix(A,B,u/len),.034,.055,tone(color,1.11));
    });
  }
  c.b.face(pos(a,H-.01),pos(e,H-.01),pos(half,H+rise),paint(end));
  c.b.face(pos(d,H-.01),pos(b,H-.01),pos(other,H+rise),paint(end));
  beam(c.b,A,B,.22,.124,tone(Array.isArray(roof)?roof[0]:roof,1.13));
}
export function felt(c,r,Y,H,col,lip='#676964'){
  const [a,b,d,e]=r;
  const n=Math.max(2,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/1.38));
  const p=(i,t)=>{const [x,z]=mix(mix(a,b,i/n),mix(e,d,i/n),t);return [x,Y+H,z];};
  for(let i=0;i<n;i++)
    c.b.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),tone(col,[.96,.92,1,1.04,.98][i%5]));
  for(const f of frames(r,Y))block(c.b,f,-.045,f.length+.045,H-.084,H+.142,-.27,.088,paint(lip));
  c.detail(bat=>{
    for(let i=1;i<n;i++)beam(bat,p(i,.009),p(i,.992),.034,.035,tone(col,.78));
  });
}
