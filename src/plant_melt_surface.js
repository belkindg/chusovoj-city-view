// A volume and a horizontal free surface for an inclined, lined vessel.
// Profile entries are [height above pin, inside radius] in metres. A circular
// slice below a plane is a circular segment. The approximation is visual,
// shared by the moving shell, the donor surface and the rim of each jet.
import * as THREE from 'three';
import {mix,clamp,smooth} from './plant_melt_plan.js';

export function bath(parent,profile,colour=0xffc24a){
  const n=24, rings=profile.map(([y,r])=>Array.from({length:n},(_,j)=>{
    const a=Math.PI*j*2/n;
    return [r*Math.cos(a),y,r*Math.sin(a)];
  }));
  const [top,rim]=profile.at(-1);
  const slices=[];
  for(let i=1;i<profile.length;i++){
    const [a,r]=profile[i-1],[b,s]=profile[i];
    const count=Math.max(6,Math.ceil((b-a)*22));
    for(let j=0;j<count;j++){
      const k=(j+.5)/count;
      const R=mix(r,s,k);
      slices.push([mix(a,b,k),R,R*R*(b-a)/count]);
    }
  }
  function volume(H,c,s){
    let v=0;
    for(const [y,r,d] of slices){
      const h=y*c-H,w=s*r;
      if(h>=w)continue;
      if(h<=-w)v+=Math.PI*d;
      else {const f=h/w;v+=d*(Math.acos(f)-f*Math.sqrt(1-f*f))}
    }
    return v;
  }
  // Invert the capacity at the lip once per vessel. An almost empty
  // converter has to turn further than a full one to start pouring.
  const limits=[];
  function atLip(a){const c=Math.cos(a),s=Math.sin(a);return volume(top*c-rim*s,c,s)}
  function tiltAt(v){
    if(!limits.length)for(let j=0;j<=300;j++)limits.push(atLip(j*.008));
    let a=0,b=limits.length-1;
    while(b>a+1){let k=(a+b)>>1;if(limits[k]>v)a=k;else b=k}
    return .008*(a+clamp((limits[a]-v)/Math.max(1e-8,limits[a]-limits[b])));
  }
  function tip(t,full,rest,begin,from,to,back,end){
    if(t<=begin||t>=end)return 0;
    if(t<from)return tiltAt(full)*smooth(t,begin,from);
    if(t>back)return tiltAt(rest)*(1-smooth(t,back,end));
    return tiltAt(mix(full,rest,smooth(t,from,to)));
  }
  const geom=new THREE.BufferGeometry();
  const P=new THREE.BufferAttribute(new Float32Array((n+6)*9*(rings.length-1)),3);
  geom.setAttribute('position',P);
  const metal=new THREE.Mesh(geom,new THREE.MeshBasicMaterial({color:colour,side:THREE.DoubleSide}));
  metal.name='Свободная поверхность расплава';metal.frustumCulled=false;parent.add(metal);
  let lastH,lastA;
  function paint(H,angle,c,s){
    if(H===lastH&&angle===lastA)return;
    lastH=H;lastA=angle;
    let j=0;
    // Each frustum yields a convex polygon. Sort by world-horizontal
    // coordinates so even a shell tipped through 90° stays continuous.
    for(let m=1;m<rings.length;m++){
      const lo=rings[m-1],hi=rings[m],verts=[];
      const edge=(a,b)=>{
        const u=c*a[1]-s*a[2]-H,v=c*b[1]-s*b[2]-H;
        if((u>0)===(v>0))return;
        const t=u/(u-v);
        const x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),z=mix(a[2],b[2],t);
        verts.push([x,y,z,y*s+z*c]);
      };
      for(let i=0;i<n;i++){edge(lo[i],hi[i]);edge(lo[i],lo[(i+1)%n]);edge(hi[i],hi[(i+1)%n])}
      if(verts.length<3)continue;
      const z=verts.reduce((v,w)=>v+w[3],0)/verts.length;
      verts.sort((a,b)=>Math.atan2(a[3]-z,a[0])-Math.atan2(b[3]-z,b[0]));
      for(let i=2;i<verts.length;i++)for(const pt of [verts[0],verts[i-1],verts[i]])P.setXYZ(j++,pt[0],pt[1],pt[2]);
    }
    geom.setDrawRange(0,j);P.needsUpdate=true;
  }
  function set(v,angle,level){
    parent.rotation.x=angle;
    metal.visible=v>.007;
    if(!metal.visible)return;
    if(!angle&&Number.isFinite(level)){paint(level,0,1,0);return}
    const c=Math.cos(angle),s=Math.abs(Math.sin(angle));
    let high=c*top-s*rim;
    let low=Infinity;
    for(const [y,r] of profile)low=Math.min(low,y*c-r*s);
    if(volume(high,c,s)>v+.003)for(let k=0;k<12;k++){
      const h=(low+high)*.5;
      if(volume(h,c,s)<v)low=h;else high=h;
    }
    paint(high,angle,c,Math.sin(angle));
  }
  return {set,tip,metal};
}
