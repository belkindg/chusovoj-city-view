import * as THREE from 'three';

// The last strip of a 3 m grid and the first strip of a 4.5 m grid can
// follow different vertical profiles along their common 18 m edge.
// Stitch the existing vertices in order, keeping both surfaces and their
// walkable heights intact. DirectX closes its own tile rims in pack.cpp.
export function eastRims(data,base,material) {
  const [w]=data.size,[x0,z0]=data.min,tiles=new Map();
  const root={geometry:base,i0:0,j0:0,n:1,nx:w};
  function index(p,geometry) {
    const [i0,j0,i1,j1]=p.cells;
    if(x0+i1*data.step<7790||z0+j0*data.step>0)return;
    const tile={geometry,i0,j0,n:Math.round(data.step/p.step),nx:p.size[0]};
    for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++)if(!tiles.has(j*w+i))tiles.set(j*w+i,tile);
  }
  function mesh() {
    const xyz=[],rgb=[],uv=[],normals=[],faces=[];
    function point(t,i,j,alongX,k){
      return ((j-t.j0)*t.n+(alongX?0:k))*t.nx+(i-t.i0)*t.n+(alongX?k:0);
    }
    function vertex(t,id) {
      const {position:p,color:c,uv:u}=t.geometry.attributes;
      xyz.push(p.getX(id),p.getY(id),p.getZ(id));rgb.push(c.getX(id),c.getY(id),c.getZ(id));
      uv.push(u.getX(id),u.getY(id));normals.push(0,1,0);
    }
    function edge(a,b,i,j,alongX) {
      if(a===b)return;
      const pos=a.geometry.attributes.position,other=b.geometry.attributes.position;
      if(a.n===b.n) {
        let mismatch=false;
        for(let k=0;k<=a.n;k++){
          if(Math.abs(pos.getY(point(a,i,j,alongX,k))-other.getY(point(b,i,j,alongX,k)))>.002){mismatch=true;break;}
        }
        if(!mismatch)return;
      }
      const left=xyz.length/3,right=left+a.n+1;
      for(let k=0;k<=a.n;k++)vertex(a,point(a,i,j,alongX,k));
      for(let k=0;k<=b.n;k++)vertex(b,point(b,i,j,alongX,k));
      let m=0,n=0;
      while(m<a.n||n<b.n){
        const p=left+m,q=right+n;
        const r=(m+1)*b.n<=(n+1)*a.n?left+(++m):right+(++n);
        faces.push(p,q,r,p,r,q);
      }
    }
    for(const [k,t] of tiles) {
      const i=k%w,j=Math.floor(k/w);
      edge(t,tiles.get(k+1)??root,i+1,j,false);
      edge(t,tiles.get(k+w)??root,i,j+1,true);
      if(!tiles.has(k-1))edge(t,root,i,j,false);
      if(!tiles.has(k-w))edge(t,root,i,j,true);
    }
    if(!faces.length)return;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(faces);
    const m=new THREE.Mesh(g,material);m.name='Стыки рельефа посёлков';
    return m;
  }
  return {index,mesh};
}
