import * as THREE from 'three';
export const PI=Math.PI, TAU=2*PI;
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const norm=a=>Math.hypot(...a),unit=a=>mul(a,1/(norm(a)||1));
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export const up=[0,1,0];
export function random(seed){
 let n=seed|0;
 return (l=0,r=1)=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return l+(r-l)*n/4294967296};
}
export function tint(rgb,k){const ch=i=>Math.max(0,Math.min(255,Math.round(((rgb>>i)&255)*k)));return ch(16)*65536+ch(8)*256+ch(0)}
export function blend(a,b,t){const k=i=>Math.round(((a>>i)&255)*(1-t)+((b>>i)&255)*t);return k(16)*65536+k(8)*256+k(0)}
const lin=Array.from({length:256},(_,c)=>{c/=255;return c<.04045?c/12.92:((c+.055)/1.055)**2.4});
const uv1=[0,0,1,0,1,1,0,1],uv3=[0,0,1,0,0,1];
const makeBatch=()=>({p:[],c:[],n:[],i:[],u:[]});
function attributes(b){
 const g=new THREE.BufferGeometry();
 for(const [name,a,n] of [['position',b.p,3],['color',b.c,3],['normal',b.n,3],['uv',b.u,2]])g.setAttribute(name,new THREE.Float32BufferAttribute(a,n));
 g.setIndex(b.i);g.computeBoundingSphere();return g;
}
// Coordinates are local throughout. Batch by finish and place the whole garden
// with a single rigid transform so neighbouring planks keep their alignment.
export function forms(target,materials,seed=19){
 const rand=random(seed);
 let all={};
 function face(points,col,m='plain',uv=null,ns=null,ao=null){
  const k=points.length,first=points[0],d1=sub(points[1],first),d2=sub(points[k-1],first);
  const n=ns?null:unit(cross(d1,d2));
  let b=all[m]??=makeBatch();
  const start=b.p.length/3;
  let u=uv;
  if(!u){
   if(m==='plain'||!materials[m]?.map)u=k===4?uv1:uv3;
   else{
    let w=norm(d1),h=norm(d2),x=rand(0,4),z=rand(0,4);
    if(m==='plank'&&w<h)u=[x,z,x,z+w,x+h,z+w,x+h,z];
    else u=[x,z,x+w,z,x+w,z+h,x,z+h];
   }
  }
  const a=lin[(col>>16)&255],c=lin[(col>>8)&255],d=lin[col&255];
  for(let i=0;i<k;i++){
   const p=points[i],v=ns?ns[i]:n,shade=ao?ao[i]:1;
   b.p.push(p[0],p[1],p[2]);b.u.push(u[i*2],u[2*i+1]);b.c.push(a*shade,c*shade,d*shade);b.n.push(v[0],v[1],v[2]);
  }
  b.i.push(start,start+1,start+2);
  if(k===4)b.i.push(start,start+2,start+3);
 }
 const q=(a,b,c,d,col,m,u,ns,ao)=>face([a,b,c,d],col,m,u,ns,ao);
 const tri=(a,b,c,col,m,u,ns,ao)=>face([a,b,c],col,m,u,ns,ao);
 function solid(o,i,j,k,col,m){
  const a=add(o,i),b=add(o,j),c=add(a,j),e=add(o,k),f=add(a,k),g=add(b,k),h=add(c,k);
  q(o,b,c,a,col,m);q(e,f,h,g,col,m);q(a,c,h,f,col,m);q(o,e,g,b,col,m);
  q(b,g,h,c,col,m);q(o,a,f,e,col,m);
 }
 function box(x,y,z,w,h,d,col,m='plain',ang=0){
  if(!(w>0&&h>0&&d>0))return;
  const c=Math.cos(ang),s=Math.sin(ang),i=[w*c,0,-w*s],k=[s*d,0,d*c];
  solid([x-(i[0]+k[0])*.5,y,z-(i[2]+k[2])*.5],i,[0,h,0],k,col,m);
 }
 // Extrusion along arbitrary axes, e.g. rafters, non-square bed edges, furniture rails.
 function stick(a,b,w,h,col,m='plank',twist=0){
  const i=sub(b,a),u=unit(i),v=unit(cross(u,Math.abs(u[1])>.995?[0,0,1]:up));
  let j=cross(v,u),k=v;
  if(twist){const c=Math.cos(twist),s=Math.sin(twist);k=add(mul(v,c),mul(j,s));j=cross(k,u)}
  j=mul(j,h);k=mul(k,w);
  solid(sub(a,mul(add(j,k),.5)),i,j,k,col,m);
 }
 function pole(a,b,r,col,n=9,r2=r,m='plain',caps=true){
  const dir=sub(b,a),axis=unit(dir),u=unit(cross(axis,Math.abs(axis[1])>.98?[0,0,1]:up)),v=cross(u,axis);
  const l=norm(dir),slope=mul(axis,(r-r2)/(l||1));
  let pa,pb,pn;
  for(let i=0;i<=n;i++){
   const t=TAU*i/n,off=add(mul(u,Math.cos(t)),mul(v,Math.sin(t)));
   const p=add(a,mul(off,r)),p2=add(b,mul(off,r2)),normal=unit(add(off,slope));
   if(i>0){
    const u1=(i-1)*TAU*r/n,u2=i*TAU*r/n;
    q(pa,pb,p2,p,col,m,[u1,0,u1,l,u2,l,u2,0],[pn,pn,normal,normal]);
    if(caps){tri(a,pa,p,col,m);if(r2)tri(b,p2,pb,col,m)}
   }
   pa=p;pb=p2;pn=normal;
  }
 }
 function cyl(x,y,z,r,h,col,n=12,r2=r,m='plain',caps=true){pole([x,y,z],[x,y+h,z],r,col,n,r2,m,caps)}
 function line(points,r,col,n=6,m='plain'){
  for(let i=1;i<points.length;i++)pole(points[i-1],points[i],r,col,n,r,m,false);
 }
 function loop(x,y,z,r,thick,col,axis='y',n=22,aspect=1,m='plain'){
  const pts=[];for(let i=0;i<=n;i++){
   const a=TAU*i/n,u=r*Math.cos(a),v=r*Math.sin(a)*aspect;
   pts.push(axis==='y'?[x+u,y,z+v]:axis==='x'?[x,y+v,z+u]:[x+u,y+v,z]);
  }
  line(pts,thick,col,6,m);
 }
 function oval(x,y,z,rx,ry,rz,col,m='plain',n=9,rows=5){
  let last;
  for(let j=0;j<=rows;j++){
   const b=PI*(j/rows-.5),sb=Math.sin(b),cb=Math.cos(b),ring=[];
   for(let i=0;i<=n;i++){
    const a=TAU*i/n,s=cb*Math.sin(a),c=cb*Math.cos(a);
    ring.push([[x+rx*c,y+ry*sb,z+rz*s],unit([c/rx,sb/ry,s/rz])]);
    if(last&&i){
     const [A,B,D,E]=[last[i-1],ring[i-1],ring[i],last[i]];
     q(A[0],B[0],D[0],E[0],col,m,[(i-1)/n,(j-1)/rows,(i-1)/n,j/rows,i/n,j/rows,i/n,(j-1)/rows],[A[1],B[1],D[1],E[1]]);
    }
   }
   last=ring;
  }
 }
 function patch(poly,h,col,m,scale=1,ox=0,oz=0,hole=null){
  const ring=r=>r.map(([x,z])=>new THREE.Vector2(x,z));
  const vertices=hole?poly.concat(hole):poly;
  for(const t of THREE.ShapeUtils.triangulateShape(ring(poly),hole?[ring(hole)]:[])){
   const a=t.reverse().map(i=>vertices[i]);tri(...a.map(([x,z])=>[x,h,z]),col,m,a.flatMap(([x,z])=>[x*scale+ox,z*scale+oz]));
  }
 }
 function rect(x,y,z,w,d,c,m='plain',ang=0,su=1,sv=1){
  const co=Math.cos(ang),si=Math.sin(ang),p=(a,b)=>[x+w/2*co*a+d/2*si*b,y,z-w/2*si*a+d/2*co*b];
  q(p(-1,1),p(1,1),p(1,-1),p(-1,-1),c,m,[0,0,su,0,su,sv,0,sv]);
 }
 function shadow(x,z,w,d,y=.024,k=.67,angle=0){
  rect(x,y,z,w,d,0x090808,k>.6?'shade':'soft',angle)
 }
 function flush(label=''){
  for(const [key,b]of Object.entries(all)){
   if(!b.p.length)continue;
   const mat=materials[key];if(!mat)throw Error('Неизвестный материал '+key);
   const mesh=new THREE.Mesh(attributes(b),mat);
   mesh.name=label+' / '+key;mesh.castShadow=!mat.transparent&&!mat.userData.flat;
   mesh.receiveShadow=!mat.isMeshBasicMaterial;
   if(mat.transparent){mesh.renderOrder=mat.userData.order||2}
   target.add(mesh);
  }
  all={};
 }
 return {target,materials,rand,box,stick,pole,cyl,line,loop,oval,tri,q,face,patch,rect,shadow,flush};
}

