import * as THREE from 'three';

// A small soft patch at each actual point of contact compensates for the
// bias of the outdoor shadow map at walking distance. One sheet per group.
const sheets=new WeakMap();
function material(texture) {
  if(!sheets.has(texture)){
    const map=texture((ctx,n)=>{
      const r=n*.5,radial=ctx.createRadialGradient(r,r,0,r,r,r);
      radial.addColorStop(0,'rgba(28,23,18,1)');
      radial.addColorStop(.24,'rgba(28,23,18,.82)');
      radial.addColorStop(.63,'rgba(28,23,18,.28)');
      radial.addColorStop(1,'rgba(28,23,18,0)');
      ctx.fillStyle=radial;
      ctx.fillRect(0,0,n,n);
    },48);
    map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;
    const m=new THREE.MeshBasicMaterial({map,transparent:true,opacity:.33,depthWrite:false});
    m.name='Уличные сцены · тень у земли';
    sheets.set(texture,m);
  }
  return sheets.get(texture);
}

export function contacts(Triangles,texture) {
  const b=new Triangles(),colour=new THREE.Color(0xffffff);
  let active=false;
  function stamp(p,s,q,a,w) {
    if(!texture)return;
    const point=(i,j)=>p(s+a*i,q+w*j,.014);
    b.quad(point(-1,-1),point(-1,1),point(1,1),point(1,-1),colour);
    active=true;
  }
  function mesh(){
    if(!active)return;
    const layer=b.mesh(material(texture));
    layer.receiveShadow=false;
    layer.name='Тени у земли';
    return layer;
  }
  return {stamp,mesh};
}
