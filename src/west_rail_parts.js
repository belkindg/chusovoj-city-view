import * as THREE from 'three';
import { beam } from './plant.js';

export const C = Object.fromEntries(Object.entries({
  sand:'#a89a81', slab:'#a7a393', curb:'#c0b6a3', concrete:'#989382', gravel:'#8d816d',
  pavement:'#948f84', old:'#89857c', shade:'#65645e', bright:'#dbd6c9', joint:'#68635b',
  iron:'#474b4b', steel:'#686964', oxide:'#756151', zinc:'#949592', shadow:'#353936',
  stone:'#8b8b86', charcoal:'#50534e', brown:'#775b48', wood:'#ac8b66', pine:'#bd9e74',
  cream:'#ded3b5', white:'#e9e4d7', red:'#b83c35', wine:'#813c3a', blue:'#344959',
  navy:'#2d3b48', grey:'#737c7d', roof:'#737672', lamp:'#fff2cb', yellow:'#e7c362',
  amber:'#ce9839', black:'#2e302f', lens:'#7b332a', green:'#344942', bolt:'#b1aba0',
}).map(([key, value]) => [key, new THREE.Color(value)]));

export const mix = (a,b,t) => a.map((p,i) => p+(b[i]-p)*t);
export const raised = ([x,y,z],h) => [x,y+h,z];
export const xz = ([x,,z]) => [x,z];
export const length = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);

// A horizontal frame with local distances along the platform, across it and up.
export function frame([x,y,z],[dx,dz]) {
  const r=Math.hypot(dx,dz), ux=dx/r, uz=dz/r;
  return (s,q=0,h=0) => [x+s*ux-q*uz,y+h,z+s*uz+q*ux];
}

export function block(batch,P,s,q,h,w,d,t,color) {
  beam(batch,P(s-w/2,q,h),P(s+w/2,q,h),d,t,color);
}

// All spans are also exported by desktop/dump.js. The desktop player adds
// a further 15 cm on each side. Clip the ends so that ramps meet their landings.
export function walkSurfaces(walking,layered=false) {
  const spans=[], points=[];
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  function extend(x,z,r) {
    x0=Math.min(x0,x-r); z0=Math.min(z0,z-r);
    x1=Math.max(x1,x+r); z1=Math.max(z1,z+r);
  }
  function deck([x,y,z],[u,h,v],width,pad=0) {
    const len=Math.hypot(x-u,z-v);
    if (len<.025) return;
    extend(x,z,width); extend(u,v,width);
    // Adjacent span ends are clipped normal to their own centre lines.
    // Overlap slightly at bends to cover the wedge on the outside curve.
    const dx=(u-x)*pad/len, dz=(v-z)*pad/len;
    spans.push([x-dx,z-dz,y,u+dx,v+dz,h,width-.30]);
  }
  function protect([x,,z],r) {
    extend(x,z,r);
    points.push([x,z,r]);
  }
  function sample(x,z,extra=0) {
    if(x<x0||x>x1||z<z0||z>z1) return -Infinity;
    let best=-Infinity;
    for(const [a,b,h,c,d,k,w] of spans) {
      const u=c-a,v=d-b, sq=u*u+v*v, t=((x-a)*u+(z-b)*v)/sq;
      if(t*sq<-.02||(t-1)*sq>.02) continue;
      const dx=x-a-u*t,dz=z-b-v*t;
      if(dx*dx+dz*dz<(.5*w+.15+extra)**2) best=Math.max(best,h+t*(k-h));
    }
    return best;
  }
  walking.push({spans, layered, lift:0, contains:(x,z)=>Number.isFinite(sample(x,z)), heightAt:sample});
  function obstacle(x,z) {
    if(x<x0||x>x1||z<z0||z>z1) return false;
    return Number.isFinite(sample(x,z,.43)) || points.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r);
  }
  return {deck, protect, obstacle};
}

export function ribbon(batch,a,b,tint,edge,depth=.22) {
  batch.quad(a[0],a[1],b[1],b[0],tint);
  if (edge) for(const i of [0,1])
    batch.quad(raised(a[i],-depth),a[i],b[i],raised(b[i],-depth),edge);
}
