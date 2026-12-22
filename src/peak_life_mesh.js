import * as THREE from 'three';

// All the figures, bicycles and vehicles use the same frame, in metres.
// Local coordinates are forward, right, height. Bearing zero faces north.
const paints=new Map();
export function tint(value) {
  if(value?.isColor)return value;
  if(!paints.has(value))paints.set(value,new THREE.Color(value));
  return paints.get(value);
}
export function basis([x,y,z],bearing,scale=1) {
  const a=bearing*Math.PI/180,f=Math.sin(a)*scale,r=Math.cos(a)*scale;
  return (s,q,h=0)=>[x+s*f+q*r,y+h*scale,z-s*r+q*f];
}
export const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const tau=2*Math.PI;
function circle(n,turn) {
  return Array.from({length:n},(_,i)=>turn(Math.cos(i*tau/n),Math.sin(i*tau/n)));
}

// Closed faceted profiles keep the shadows solid when the sun shines through
// a gap between a sleeve and the body or underneath the crown of a hat.
export function sketch(batch,at,bearing,scale=1) {
  const p=typeof at==='function'?at:basis(at,bearing,scale);
  const point=v=>p(...v);
  function quad(a,b,c,d,fill) { batch.quad(point(a),point(b),point(c),point(d),tint(fill)); }
  function tri(a,b,c,fill) {batch.face(point(a),point(b),point(c),tint(fill));}
  function link(low,high,col) {
    for(let i=0,n=low.length;i<n;i++){
      const j=(i+1)%n;
      batch.quad(low[i],high[i],high[j],low[j],col);
    }
  }
  function lid(points,col,top) {
    for(let i=1;i+1<points.length;i++){
      if(top)batch.face(points[0],points[i+1],points[i],col);
      else batch.face(points[0],points[i],points[i+1],col);
    }
  }
  function loft(outlines,fill,ends=3) {
    const col=tint(fill);
    let prev;
    for(const row of outlines) {
      const points=row.map(point);
      if(prev)link(prev,points,col);
      else if(ends&1)lid(points,col,false);
      prev=points;
    }
    if(ends&2)lid(prev,col,true);
  }
  function box(a,b,l,r,lo,hi,fill) {
    loft([lo,hi].map(h=>[[b,r,h],[a,r,h],[a,l,h],[b,l,h]]),fill);
  }
  // Height, centre in the ground plane and both half-axes.
  function form(rows,fill,n=8,ends=3) {
    loft(rows.map(([h,x,y,a,b])=>circle(n,(u,v)=>[x+a*u,y+b*v,h])),fill,ends);
  }
  function rod(a,b,r,fill,n=6,r1=r,ends=3) {
    let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    const len=Math.hypot(x,y,z);
    if(len<.0001)return;
    x/=len;y/=len;z/=len;
    const d=Math.hypot(x,y);
    const u=d>.00001?[-y/d,x/d,0]:[1,0,0];
    const v=[-z*u[1],z*u[0],x*u[1]-y*u[0]];
    const dir=circle(n,(c,s)=>[u[0]*c+v[0]*s,u[1]*c+v[1]*s,v[2]*s]);
    const ring=(at,radius)=>dir.map(w=>[at[0]+w[0]*radius,at[1]+w[1]*radius,at[2]+w[2]*radius]);
    loft([ring(a,r),ring(b,r1)],fill,ends);
  }
  // Turn the section around the wheel axle. The spoke openings stay hollow.
  function rim(s,q,y,section,fill,n=18) {
    const col=tint(fill);
    const around=([r,t])=>circle(n,(c,v)=>p(s+r*c,q+t,y-r*v));
    let prev=around(section.at(-1));
    for(const row of section){
      const next=around(row);
      link(prev,next,col);
      prev=next;
    }
  }
  return {p,tri,quad,box,form,loft,rod,rim};
}
