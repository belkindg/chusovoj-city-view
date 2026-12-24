// The 18 m origin of the original city is also used by the mill, house 19,
// stepped flats and old courtyard corrections. Shift only the finished layers.
import * as THREE from 'three';

function bytes(s) {
  const t=atob(s), out=new Uint8Array(t.length);
  for(let i=0;i<t.length;i++)out[i]=t.charCodeAt(i);
  return out;
}
async function unpack(w) {
  const stream=new Blob([bytes(w.body)]).stream().pipeThrough(new DecompressionStream('gzip'));
  w.body=null;
  const raw=new Uint8Array(await new Response(stream).arrayBuffer());
  let cursor=0;
  const strips=w.grids.map(([l,t,r,b,n])=>{
    const nx=(r-l)*n+1,nz=(b-t)*n+1,total=nx*nz;
    const heights=new Int16Array(total),colors=new Uint8Array(total*3);
    for(let j=0,k=0;j<nz;j++){
      let prev=0;
      for(let i=0;i<nx;i++,k++){
        prev+=raw[cursor+k]|(raw[cursor+total+k]<<8);
        heights[k]=prev;
        colors[3*k]=raw[cursor+2*total+k];
        colors[3*k+1]=raw[cursor+3*total+k];
        colors[3*k+2]=raw[cursor+4*total+k];
      }
    }
    cursor+=total*5;
    return {cells:[l,t,r,b],size:[nx,nz],step:18/n,min:[w.min[0]+l*18,w.min[1]+t*18],heights,colors};
  });
  if(cursor!==raw.length)throw Error('Повреждён рельеф западной части карты');
  return strips;
}

export function startSurvey(data) {
  const w=data.west;
  w.ready=unpack(w);
}

// South-east of the survey the former horizon is now inside the rectangular
// raster. Use its original triangles, including the short boundary intervals.
function apronRows(sheet,x0,z0,width,height){
  const {x,z}=sheet,cols=x.length,rows=z.length;
  const h=new Int16Array(bytes(sheet.h).buffer),c=bytes(sheet.c);
  if(h.length!==cols*rows||c.length!==h.length*3||
    x[0]>x0+.01||z[0]>z0+.01||x.at(-1)<x0+(width-1)*18-.01||z.at(-1)<z0+(height-1)*18-.01)
    throw Error('Размер дальнего края у Чусовой');
  function axis(points,start,n){
    const index=new Int32Array(n),u=new Float32Array(n);
    for(let i=0,k=0;i<n;i++){
      const p=start+18*i;
      while(k+2<points.length&&points[k+1]<p)k++;
      index[i]=k;
      u[i]=Math.max(0,Math.min(1,(p-points[k])/(points[k+1]-points[k])));
    }
    return [index,u];
  }
  const [ix,tx]=axis(x,x0,width),[iz,tz]=axis(z,z0,height);
  return (j,at,heights,ink)=>{
    const v=tz[j],k=iz[j]*cols;
    for(let i=0;i<width;i++){
      const l=k+ix[i],p=at+i,u=tx[i];
      const a=Math.max(0,1-u-v),b=Math.min(1-v,u),d=Math.max(0,u+v-1),e=Math.min(1-u,v);
      heights[p]=Math.round(a*h[l]+b*h[l+1]+e*h[l+cols]+d*h[l+cols+1]);
      for(let channel=0;channel<3;channel++){
        const q=l*3+channel,r=q+cols*3;
        ink[3*p+channel]=Math.round(a*c[q]+b*c[q+3]+e*c[r]+d*c[r+3]);
      }
    }
  };
}
export async function joinTerrain(data,ground,g,gridHeight) {
  const w=data.west,[x0,z0]=w.min;
  const [base,...patches]=await w.ready;
  delete w.ready;
  const [a,b]=data.terrain.size,J=w.join,nx=J+a,nz=base.size[1];
  const heights=new Int16Array(nx*nz),colors=new Uint8Array(nx*nz*3);
  const south=new Int16Array(bytes(w.south.h).buffer),southInk=bytes(w.south.c);
  w.south=null;
  const first=b-1+south.length/a;
  if(!Number.isInteger(first)||first>nz||southInk.length!==3*south.length)throw Error('Размер южного края');
  const apron=first<nz?apronRows(w.apron,x0+J*18,z0+first*18,a,nz-first):null;
  w.apron=null;
  // First transfer the original terrain and the distant valley continuation.
  for(let j=0;j<nz;j++){
    const row=nx*j;
    if(j<first){
      const h=j<b?g.heights:south,c=j<b?g.colors:southInk;
      const k=a*(j<b?j:j-b+1);
      heights.set(h.subarray(k,k+a),row+J);
      colors.set(c.subarray(k*3,(k+a)*3),(row+J)*3);
    }else apron(j-first,row+J,heights,colors);
    const end=J+(j>=b?1:0),s=j*base.size[0];
    heights.set(base.heights.subarray(s,s+end),row);
    colors.set(base.colors.subarray(s*3,(s+end)*3),row*3);
  }
  for(const [l,t,r,bottom] of w.overlap)for(let j=t;j<=bottom;j++){
    const k=j*base.size[0]+J+l;
    const h=base.heights.subarray(k,k+r-l+1);
    const c=base.colors.subarray(3*k,3*(k+r-l+1));
    heights.set(h,nx*j+J+l);colors.set(c,3*(nx*j+J+l));
    g.heights.set(h,j*a+l);g.colors.set(c,3*(j*a+l));
  }
  const old=g.patches.filter(({cells:[i,j,k,m]})=>{
    for(const [l,t,r,b] of w.overlap)if(k>l&&m>t&&i<r&&j<b){
      if(i<l||j<t||k>r||m>b)throw Error('Западная граница пересекает площадку '+[i,j,k,m]);
      return false;
    }
    return true;
  });
  const which=new Uint16Array(nx*nz);
  for(let index=0;index<patches.length;index++){
    const p=patches[index], [l,t,r,b]=p.cells;
    for(let j=t;j<b;j++)which.fill(index+1,j*nx+l,j*nx+r);
    if(l>=J)old.push({...p,cells:[l-J,t,r-J,b],id:'kalino'+index});
    else if(r>J)throw Error('Несогласованный шов рельефа');
  }
  g.patches=old;
  const terrain=w.surface={size:[nx,nz],oldSize:[a,b],min:w.min,step:18,heights,colors,which,
    insets:patches,patches:patches.filter(p=>p.cells[0]<J),join:J};
  // A road or garden plot to the east must also follow the fine terrain
  // triangles of that district. Keep the original grid's height lookup.
  terrain.easternSteps=new Map();
  for(const p of old){
    const [l,t,r,d]=p.cells;
    if(!p.graded)continue;
    for(let j=t;j<d;j++)for(let i=l;i<r;i++)terrain.easternSteps.set(j*nx+i+J,p.step);
  }
  g.west=terrain;
  const edge=x0+J*18,limit=edge+120*18,end=z0+18*(b-1);
  for(const layer of new Set([ground,g])){
    const before=layer.heightAt;
    layer.heightAt=(x,z)=>{
      if(x>limit&&z<=end)return before(x,z);
      const i=Math.floor((x-x0)/18),j=Math.floor((z-z0)/18);
      const patch=i>=0&&j>=0&&i<nx&&j<nz?patches[which[j*nx+i]-1]:null;
      if(patch)return gridHeight(patch.heights,patch.size[0],patch.size[1],patch.min[0],patch.min[1],patch.step,.01,x,z);
      if(x>=edge&&z<=end)return before(x,z);
      return gridHeight(heights,nx,nz,x0,z0,18,.1,x,z);
    };
  }
}

// Only nearby western terrain reaches WebGL. The Windows exporter reads the
// same grids directly. Its distant pass has its own coarser index stream.
export function westernGround(group,material,w,gridGeometry) {
  const {size:[nx,nz],min:[x0,z0],join:J,oldSize:[,old],heights,colors,which}=w;
  const tiles=[];
  function add(l,t,r,b,build){
    const x=x0+9*(l+r),z=z0+9*(t+b),reach=Math.hypot(r-l,b-t)*9;
    tiles.push({x,z,build,inside:(reach+4600)**2,outside:(reach+4970)**2});
  }
  function surface(l,t,r,b){
    const a=r-l+1,d=b-t+1;
    const tint=new Uint8Array(a*d*3),skip=new Uint16Array((a-1)*(d-1));
    for(let j=0;j<d;j++){
      const k=(j+t)*nx+l;
      tint.set(colors.subarray(k*3,(k+a)*3),j*a*3);
      if(j+1<d)skip.set(which.subarray(k,k+a-1),j*(a-1));
    }
    return gridGeometry(a,d,x0+l*18,z0+t*18,18,
      k=>heights[(t+Math.floor(k/a))*nx+l+k%a]*.1,tint,skip);
  }
  function sheet(i,j,m,n){
    for(let t=j;t<n;t+=48)for(let l=i;l<m;l+=48){
      const r=Math.min(m,l+48),b=Math.min(n,t+48);
      add(l,t,r,b,()=>surface(l,t,r,b));
    }
  }
  sheet(0,0,J,nz-1);
  sheet(J,old-1,nx-1,nz-1);
  for(const p of w.patches)add(...p.cells,()=>gridGeometry(p.size[0],p.size[1],p.min[0],p.min[1],
    p.step,k=>p.heights[k]*.01,p.colors));
  w.move=(x,z)=>{
    for(const tile of tiles){
      const d=(x-tile.x)**2+(z-tile.z)**2;
      if(!tile.mesh&&d<tile.inside){
        const m=tile.mesh=new THREE.Mesh(tile.build(),material);
        m.receiveShadow=true;
        group.add(m);
      }else if(tile.mesh&&d>tile.outside){
        group.remove(tile.mesh);tile.mesh.geometry.dispose();tile.mesh=null;
      }
    }
  };
}
