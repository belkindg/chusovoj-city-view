// x — восток, z — юг. Координаты те же, что у общей прогулки.
import * as T from 'three';
import place from './place.json';
export { T, place };
export const pi = Math.PI, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
export function generator(n) {
  return ()=>{ n=(Math.imul(1664525,n)+1013904223)>>>0; return n/4294967296 };
}
export const random=generator(10331), pick=a=>a[Math.floor(random()*a.length)];
export const shade=(c,v)=>new T.Color(c).multiplyScalar(v);
import {ground} from './plot.js';
export {ground,terrain} from './plot.js';
const geo={
 block:new T.BoxGeometry(1,1,1), plane:new T.PlaneGeometry(1,1),
 rod:new T.CylinderGeometry(1,1,1,8),round:new T.CylinderGeometry(1,1,1,20),
 ball:new T.SphereGeometry(1,12,8),stone:new T.DodecahedronGeometry(1,0),
 ring:new T.TorusGeometry(1,.094,6,24), tire:new T.TorusGeometry(1,.31,8,24),
 cone:new T.CylinderGeometry(.32,1,1,8)
};
export function canvas(w,h,draw){
  const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h;
  const ctx=cvs.getContext('2d');draw(ctx,w,h);
  const tex=new T.CanvasTexture(cvs);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=6;
  return tex;
}
export function material(map,options={}){
  return new T.MeshStandardMaterial({map,roughness:.92,...options});
}
export function noise(ctx,w,h,amount,seed=274) {
  const data=ctx.getImageData(0,0,w,h),d=data.data,r=generator(seed);
  for(let j=0;j<d.length;j+=4){
    const v=(r()+r()-1)*amount;
    d[j]+=v;d[j+1]+=v;d[j+2]+=v;
  }
  ctx.putImageData(data,0,0);
}
export function grain(seed,amp) {
  return material(canvas(192,192,(c,w,h)=>{c.fillStyle='#efeeeb';c.fillRect(0,0,w,h);noise(c,w,h,amp,seed)}));
}
export const concrete=grain(129,58), wood=grain(274,31);
export const steel=material(null,{roughness:.58,metalness:.27});
export const clear=material(null,{roughness:.3,metalness:.15});
const flat=material(null);
const textMats=new Map();
export function sign(text,bg,fg,aspect){
  const key=[text,bg,fg,aspect.toFixed(1)].join('|');
  if(!textMats.has(key)){
    const scale=Math.min(150,780/aspect);
    const tex=canvas(Math.round(aspect*scale),Math.round(scale),(c,w,h)=>{
      c.fillStyle=bg;c.fillRect(0,0,w,h);
      c.strokeStyle=fg;c.lineWidth=h*.015;c.strokeRect(.03*h,.03*h,w-.06*h,h*.94);
      c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
      const lines=text.split('|');
      c.font='bold '+Math.floor(h*.68/lines.length)+'px Arial';
      lines.forEach((s,i)=>c.fillText(s,w/2,h*(.5+i)/lines.length,w-h*.19));
    });
    textMats.set(key,material(tex));
  }
  return textMats.get(key);
}
const yAxis=new T.Vector3(0,1,0);
export function model(){
  const buckets=new Map(), group=new T.Group();
  let current='scene';
  function instance(key,matrix,color,mat){
    mat=mat||flat;
    const id=current+'/'+key+'/'+mat.id;
    if(!buckets.has(id)) buckets.set(id,{tag:current,shape:geo[key],mat,parts:[]});
    buckets.get(id).parts.push([matrix,new T.Color(color)]);
  }
  function frame(origin=new T.Matrix4()){
    const at=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(origin);
    function pose(x,y,z,ry=0,rx=0,rz=0) {
      return origin.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
    }
    const child=(...args)=>frame(pose(...args));
    function solid(k,x,y,z,w,h,d,c,m,ry=0,rx=0,rz=0){
      instance(k,pose(x,y,z,ry,rx,rz).scale(new T.Vector3(w,h,d)),c,m);
    }
    const box=(...args)=>solid('block',...args);
    const panel=(x,y,z,w,h,mat,c='#ffffff',yaw=0,rx=0)=>solid('plane',x,y,z,w,h,1,c,mat,yaw,rx);
    const label=(s,x,y,z,w,h,bg='#1f5387',fg='#ffffff')=>panel(x,y,z,w,h,sign(s,bg,fg,w/h));
    function bar(a,b,w,c,m=steel,rect=0) {
      const p=at(...a),v=at(...b).sub(p),length=v.length();
      if(length<.0001)return;
      const q=new T.Quaternion().setFromUnitVectors(yAxis,v.normalize());
      const mat=new T.Matrix4().compose(p.addScaledVector(v,length/2),q,new T.Vector3(w,length,rect||w));
      instance(rect?'block':'rod',mat,c,m);
    }
    function wire(a,b,sag,w=.015,c='#393737',n=14){
      let p=a;
      for(let i=1;i<=n;i++){
        const t=i/n,v=[mix(a[0],b[0],t),mix(a[1],b[1],t)-4*t*(1-t)*sag,mix(a[2],b[2],t)];
        bar(p,v,w,c);p=v;
      }
    }
    return {at,child,solid,box,panel,label,bar,wire};
  }
  const world=frame();
  function stand(x,z,turn=0,y=0){return world.child(x,ground(x,z)+y,z,turn)}
  function flush(){
    for(const {tag,shape,mat,parts}of buckets.values()){
      const im=new T.InstancedMesh(shape,mat,parts.length);
      for(let i=0;i<parts.length;i++){
        im.setMatrixAt(i,parts[i][0]);im.setColorAt(i,parts[i][1]);
      }
      im.castShadow=!mat.userData.grass&&tag!=='Дальние деревья'&&(shape!==geo.plane||mat.alphaTest>0);
      im.receiveShadow=true;im.name=tag;
      group.add(im);
    }
    buckets.clear();return group;
  }
  return {world,stand,group,flush,tag:name=>current=name};
}