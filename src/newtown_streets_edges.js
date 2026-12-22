import * as THREE from 'three';

const color=n=>new THREE.Color(n);
const walk=color(0xaba99f), edge=color(0x938f84), side=color(0x716f66), concrete=color(0xdedbcf),
  road=color(0x92908a), paint=color(0xf4efe0), faded=color(0xd4d0be),
  cast=color(0x4c4943), rim=color(0x7c7568), black=color(0x262623), seal=color(0x62605b);
const texture=([x,,z])=>[x*.11,z*.11];
const toe=([x,y,z])=>[x,y-.28,z];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// The two sides of a ribbon meet on the bisector. Outer corners stay joined
// on the bends, notably where the boulevards meet on the east of the park.
function stations(path,step){
  const nodes=[];
  for(let i=0;i<path.length;i+=2){
    const x=path[i],z=path[i+1],u=path[i+2]-x,v=path[i+3]-z;
    const p=nodes.at(-1),l=Math.hypot(u,v);
    if(l<.001)continue;
    const dx=l?u/l:p.dx,dz=l?v/l:p.dz;
    const k=p?Math.max(.62,1+p.dx*dx+p.dz*dz):1;
    nodes.push({x,z,dx,dz,nx:p?-(p.dz+dz)/k:-dz,nz:p?(p.dx+dx)/k:dx});
  }
  const samples=[];
  let s=0;
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i],l=Math.hypot(a.x-b.x,a.z-b.z);
    const count=Math.ceil(l/step);
    for(let j=0;j<count;j++){
      const t=j/count;
      samples.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,s:s+t*l,
        nx:j?-a.dz:a.nx,nz:j?a.dx:a.nz});
    }
    s+=l;
  }
  if(nodes.length>1)samples.push({...nodes.at(-1),s});
  return samples;
}

export function streetEdges(plan,scene,at,paved,ease,Triangles,finish) {
  const cells=new Map();
  function batch([x,z],stone=false){
    const key=Math.floor(x/360)+8192*Math.floor(z/360)+(stone?1e7:0);
    if(!cells.has(key))cells.set(key,{mesh:new Triangles(),stone});
    return cells.get(key).mesh;
  }
  function path(f,w,stone=false,join=0) {
    const b=batch(f,stone),h=stone ? .201 : .166;
    const samples=stations(f,stone?1.42:1.39),end=samples.at(-1)?.s;
    let last;
    const widths=stone?[w/2,-w/2]:[w/2,w/2-.089,-w/2+.089,-w/2];
    for(const a of samples){
      const row=widths.map(q=>{
        const x=a.x+a.nx*q,z=a.z+a.nz*q;
        const lift=ease(x,z,h,true);
        // On short returns and walks, bits 1 and 2 identify the ends joined
        // to a full-height kerb or to a clipped sidewalk connection.
        const left=join&1 ? Infinity : a.s,right=join&2 ? Infinity : end-a.s;
        const fall=Math.max(0,1-Math.min(left,right)/(stone?1.18:1.65));
        return [x,at(x,z)+lift-fall*Math.max(0,lift-.078),z];
      });
      const s=a.s/4,r=row.at(-1),l=row[0];
      if(!last||a.s===end){
        const all=[l,r,toe(r),toe(l)];
        if(!last)all.reverse();
        b.quad(...all,stone?concrete:side,[[s,.88],[s+.038,.52],[s+.038,.045],[s,.045]]);
      }
      if(last){
        const p=last.row,t=last.s;
        if(stone)b.quad(p[0],l,r,p[1],concrete,[[t,.52],[s,.52],[s,.94],[t,.94]]);
        else for(let j=0;j<3;j++){
          const band=[p[j],row[j],row[j+1],p[j+1]];
          b.quad(...band,j===1?walk:edge,band.map(texture));
        }
        const faces=[[p[0],l,t,s],[r,p.at(-1),s,t]];
        for(const [v,u,i,j] of faces)
          b.quad(v,toe(v),toe(u),u,stone?concrete:side,[[i,.50],[i,.04],[j,.04],[j,.50]]);
      }
      last={row,s};
    }
  }
  // Widen mouths of service lanes with fillets, and finish the short
  // connections from zebras to walks. Subdivide through local grade changes.
  function patch(f,foot){
    const b=batch(f),v=[];
    for(let i=0;i<f.length;i+=2)v.push([f[i],f[i+1]]);
    const place=([x,z])=>[x,at(x,z)+(foot?ease(x,z,.166,true)+.003:.052),z];
    function triangle(t){
      let d=foot?1.42:1.15,j=-1;
      for(let i=0;i<3;i++){const a=dist(t[i],t[(i+1)%3]);if(a>d){j=i;d=a;}}
      if(j<0){
        const p=t.map(place);
        b.face(...p,foot?walk:road,p.map(texture));
      }else{
        const a=t[j],u=t[(j+1)%3],v=t[(j+2)%3],m=[(a[0]+u[0])/2,(a[1]+u[1])/2];
        triangle([a,m,v]);triangle([m,u,v]);
      }
    }
    const polygon=v.map(([x,z])=>new THREE.Vector2(x,-z));
    for(const tri of THREE.ShapeUtils.triangulateShape(polygon,[]))triangle(tri.map(i=>v[i]));
    if(foot){
      let prev;
      for(const p of stations(f.concat(f[0],f[1]),1.18)){
        const q=place([p.x,p.z]);
        if(prev)b.quad(prev,q,toe(q),toe(prev),side);
        prev=q;
      }
    }
  }
  for(const [i,[w,poly]] of plan.walks.entries())if(w>0)path(poly,w,false,plan.walkJoin?.[i]);else patch(poly,true);
  for(const poly of plan.fillets)patch(poly,false);
  for(const f of plan.kerbs)path(f,.16,true,3);
  for(const [i,f] of plan.curves.entries())path(f,.16,true,plan.curveJoin?.[i]);

  // Markings use the actual road triangle under each corner. At crossings
  // their longitudinal runs were cut short before the zebra was added.
  const spot=(x,z,lift)=>[x,paved(x,z)+lift,z];
  function stripe(mode,f){
    const b=batch(f),broken=mode==='thin'||mode==='dash';
    const samples=stations(f,broken ? .97 : 1.46);
    const cols=mode==='double'?[-.10,.10]:[0];
    let last;
    for(const a of samples){
      const row=cols.flatMap(d=>[-.052,.052].map(q=>spot(a.x+(q+d)*a.nx,a.z+(q+d)*a.nz,.015)));
      if(last&&(!broken||((last.s+a.s)*.5)%9.45<3.15)){
        for(let i=0;i<row.length;i+=2){
          const bar=[last.row[i+1],row[i+1],row[i],last.row[i]];
          b.quad(...bar,mode==='thin'||Math.sin(a.s*.37)<-.7?faded:paint,bar.map(texture));
        }
      }
      last={row,s:a.s};
    }
  }
  for(const [mode,f] of plan.lines)stripe(mode,f);

  // Cast-iron covers and grates sit flush in the asphalt. A dark repair
  // around some openings and the small bevel of the lid catch low sunlight.
  for(const [round,x,z,angle] of plan.iron){
    const b=batch([x,z]),c=Math.cos(angle),s=Math.sin(angle);
    const p=(u,v,h)=>spot(x+c*u-s*v,z+s*u+c*v,h);
    const box=(x0,z0,x1,z1,h,tone)=>{
      const slab=[p(x0,z0,h),p(x0,z1,h),p(x1,z1,h),p(x1,z0,h)];
      b.quad(...slab,tone,slab.map(texture));
    };
    if(round){
      const hub=p(0,0,.018);
      const spokes=16,rad=(a,r,h)=>p(Math.cos(a)*r,Math.sin(a)*r,h);
      if(Math.sin(x+z)<-.25)box(-.49,-.43,.47,.53,.006,color(0x7f7c74));
      for(let i=0;i<spokes;i++){
        const u=i*Math.PI*2/spokes,v=(i+1)*Math.PI*2/spokes;
        b.quad(rad(u,.382,.009),rad(u,.343,.013),rad(v,.343,.013),rad(v,.382,.009),seal);
        b.quad(rad(u,.343,.013),rad(u,.313,.017),rad(v,.313,.017),rad(v,.343,.013),rim);
        b.face(hub,rad(v,.313,.017),rad(u,.313,.017),cast);
        b.quad(rad(u,.108,.021),rad(u+.056,.108,.021),rad(u+.037,.28,.021),rad(u,.28,.021),rim);
      }
      box(-.047,-.015,.047,.015,.022,black);
    }else{
      box(-.34,-.181,.34,.181,.010,rim);
      box(-.305,-.148,.305,.148,.015,black);
      for(let k=1;k<11;k++){
        const u=-.305+k*.0554;
        box(u-.011,-.148,u+.011,.148,.020,cast);
      }
      box(-.3,-.013,.3,.013,.021,cast);
    }
  }
  for(const {mesh,stone} of cells.values()){
    if(!mesh.position.length)continue;
    const m=mesh.mesh(stone?finish.kerb:finish.street);
    m.name=stone?'Новый город · бортовой камень':'Новый город · тротуары, примыкания и разметка';
    scene.add(m);
  }
}
