import { beam } from './plant.js';
import { paint } from './newtown_forms.js';

// Локальные оси u и v. Для скамеек, качелей и машин верх жёсткий,
// а длина каждой опоры определяется по грунту под ней.
export function axes(x,z,angle) {
  const r=angle*Math.PI/180, c=Math.cos(r), s=Math.sin(r);
  return (u,v)=>[x+u*c-v*s,z+u*s+v*c];
}

export function fixture(batch,at,x,z,angle,level=at(x,z)) {
  const pos=axes(x,z,angle);
  function point(u,v,h=0) {
    const [a,b]=pos(u,v);
    return [a,level+h,b];
  }
  const stick=(a,b,width,depth,colour)=>beam(batch,point(...a),point(...b),width,depth,paint(colour));
  const leg=(u,v,h,width,colour,depth=width)=>{
    const [a,b]=pos(u,v);
    beam(batch,[a,at(a,b)-.065,b],point(u,v,h),width,depth,paint(colour));
  };
  const face=(a,b,c,d,colour)=>batch.quad(point(...a),point(...b),point(...c),point(...d),paint(colour));
  return {point,stick,leg,face};
}

// Ограничители площадок и машины участвуют в обходе уже с дальнего вида.
export function barrier(cell,a,b,width=.14) {
  const dx=b[0]-a[0],dz=b[1]-a[1],t=width/(2*Math.hypot(dx,dz));
  cell.collision?.insert([[[a[0]-dz*t,a[1]+dx*t],[b[0]-dz*t,b[1]+dx*t],
    [b[0]+dz*t,b[1]-dx*t],[a[0]+dz*t,a[1]-dx*t]]]);
}
