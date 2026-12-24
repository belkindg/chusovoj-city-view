import * as THREE from 'three';
import {readTrees} from '../src/forest_cells.js';
import {motion} from './motion.js';
import {epochMask} from '../src/peak_layers.js';
import {streetTreeAt, quarters} from '../src/newtown_area.js';
import {boundary as kosm10} from '../src/kosm10/plot.js';
import {origin,base,C,S,beds,channel,rim} from '../src/garden19/plan.js';
import {H} from '../src/garden19/house-plan.mjs';
const enabled=k=>window.bakeMode.includes('all')||window.bakeMode.includes(k);
const phaseNames={'Чусовской ПКиО · историческая реконструкция':3,'Конец 1980-х':1,'1990-е':2,'Ермак · после благоустройства':4};
const phaseTag={past:3,'1980':1,'1990':2,today:4};
const chunks=new Map();
async function write(name,data){
  const n=chunks.get(name)??0;
  for(let attempt=0;;attempt++){
    try{
      const res=await fetch(location.href+'/'+name,{method:'POST',headers:{'X-Chunk':String(n)},body:data});
      if(!res.ok)throw Error('Ошибка выгрузки '+name+' '+res.status);
      chunks.set(name,n+1);
      return;
    }catch(error){
      if(attempt>=3 || !(error instanceof TypeError))throw error;
      console.log('Restoring local transfer',name,n,attempt+1);
      await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)));
    }
  }
}
class Buffer {
  constructor(name){this.name=name;this.raw=new ArrayBuffer(12*1024*1024);this.bytes=new Uint8Array(this.raw);this.f=new Float32Array(this.raw);this.u=new Uint32Array(this.raw);this.n=0;}
  async flush(){if(this.n)await write(this.name,new Uint8Array(this.raw,0,this.n*4));this.n=0;}
  async add(array){
    let view=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);
    if(this.n*4+view.length>this.bytes.length)await this.flush();
    if(view.length>this.bytes.length){
      await write(this.name,view);
      const pad=(4-view.length%4)%4;if(pad)await write(this.name,new Uint8Array(pad));
    }else{
      this.bytes.set(view,this.n*4);this.n+=Math.ceil(view.length/4);
    }
  }
}
async function relief(data,exported){
  const g=exported.ground, {size:[nx,nz],min,step}=data.terrain;
  const packets=new Buffer('raster');
  const w=g.west;
  await packets.add(new Uint32Array([1+g.patches.length+w.patches.length]));
  async function grid(size,origin,s,scale,cells,height,rgb){
    if(height.length!==size[0]*size[1]||rgb.length!==height.length*3)throw Error('Недостаточно данных рельефа '+[size,origin,height.length,rgb.length]);
    await packets.add(new Uint32Array(size));
    await packets.add(new Float32Array([...origin,s,1]));
    await packets.add(new Int32Array(cells));
    await packets.add(Float32Array.from(height,m=>m*scale));
    await packets.add(rgb);
  }
  await grid(w.size,w.min,step,.1,[0,0,w.size[0]-1,w.size[1]-1],w.heights,w.colors);
  for(const p of w.patches)await grid(p.size,p.min,p.step,.01,p.cells,p.heights,p.colors);
  for(const p of g.patches)await grid(p.size,p.min,p.step,.01,p.cells.map((n,i)=>i%2?n:n+w.join),p.heights,
    p.sub?exported.plotColours(p,g.colors,nx):p.colors??exported.decode(p.color));
  await packets.flush();
  console.log('elevation tiles',g.patches.length+w.patches.length);
}
async function nature(data,e){
  const out=new Buffer('trees');let count=0;
  for(const [x,z,encoded] of data.treeCells) {
    const trees=readTrees(x,z,encoded);
    if(out.n+5*trees.length>out.f.length)await out.flush();
    for(const [x,z,h,kind,v,base]of trees) {
      const k=+kind;
      out.f[out.n++]=x;out.f[out.n++]=base??e.districtGround.heightAt(x,z);out.f[out.n++]=z;
      out.f[out.n++]=h;out.u[out.n++]=(k<<24)|(e.plants[k][v%6]&0xffffff)|(streetTreeAt(x,z)?0x80000000:0);
      count++;
    }
  }
  await out.flush();console.log('trees',count);
}
async function metadata({data,world,directory,addresses,buildings,player,gardenViews,gardenPose},rooms){
  const e=world.exportScene;
  const spots=[...directory,...addresses].map(({place,text})=>({...place,search:text}));
  for(const [i,v] of gardenViews.entries()){
    const place=gardenPose(i);
    if(place)spots.push({...place,title:'Участок 19 · '+v[1],aliases:'ЧМЗ-1 сад дом дача '+v[0]});
  }
  for(const spot of spots){
    if(!Number.isFinite(spot.x)||!Number.isFinite(spot.z))continue;
    const era=spot.era??'historic';
    if(world.eastEra!==era)world.selectEast(era);
    spot.floor=spot.level??world.heightAt(spot.x,spot.z);
  }
  if(world.eastEra!=='historic')world.selectEast('historic');
  const cards=buildings.map(([key,c])=>[key,c.addressLabel??c.address,c.floors,c.use,c.style,c.year,c.center,c.outline,c.panorama,c.source]);
  const rings=e.collision.rings.map(r=>[r.belowDeck ? 0x40000000 : epochMask[r.era]||phaseTag[r.park]||0,r]);
  const bridges=[];
  // A negative width denotes a deck with a separate road below it. Preserve
  // the seven-float catalogue record used by the single-level bridges.
  for (const h of e.bridges) for(const span of h.spans??[]){
    const row=span.slice();row[6]=-Math.abs(row[6]);bridges.push(row);
  }
  for(const h of e.bridges)if(h.a&&h.b&&h.width>0&&typeof h.heightAt==='function'){
    const y=p=>h.heightAt(p[0],p[1])+(h.lift??0);
    bridges.push([...h.a,y(h.a),...h.b,y(h.b),h.width]);
  }
  // A landing on a built-up level crossing starts on the carriageway. Use the
  // same graded sections as the asphalt, clipping the end caps at each joint.
  for(const road of e.levelCrossings)for(const {surface} of road.sections){
    if(surface[0][2][0]<7850)continue;
    for(let i=1;i<surface.length;i++){
      const [ax,ay,az]=surface[i-1][2], [bx,by,bz]=surface[i][2];
      if(Math.hypot(bx-ax,bz-az)<.02)continue;
      if(Math.max(ay-e.ground.heightAt(ax,az),by-e.ground.heightAt(bx,bz))<.29)continue;
      bridges.push([ax,az,ay,bx,bz,by,-(road.half*2-.30)]);
    }
  }
  const initial={...player};
  // Keep both floors and their openings separate. Generic terrain and mesh
  // stepping cannot tell the attic from a worktop directly below it.
  const rects=world.garden.nav.rects.filter(([l,t,r,b])=>l<26.3&&r>-26.8&&t<20.5&&b>-28);
  const plot={origin,base,C,S,rects,beds:Object.values(beds),channel,rim,H};
  const roads=data.roads.concat(data.neMapRoads??[]).filter(r=>r[2]).map(r=>[r[2],r[5]]);
  for(const [era,layer] of Object.entries(data.neEpochs??{}))for(const r of layer.roads)
    if(r[2])roads.push([r[2],r[5],era]);
  const info={newtown:{quarters,kosm10},bounds:data.bounds,origin:data.origin,initial,spots,cards,rings,bridges,rooms,plot,roads,water:data.water,
    trunks:e.trunks,walk:data.walkOutline};
  console.log('catalogue',spots.length,cards.length,rings.length,e.bridges.length,bridges.length,JSON.stringify(initial));
  await write('info',JSON.stringify(info));
}
async function plan(data,drawMap){
  const canvas=document.createElement('canvas');
  canvas.style='position:fixed;left:0;top:0;visibility:hidden;width:8100px;height:4900px';
  document.body.append(canvas);
  const [x,z]=data.terrain.min;
  const scale=5/18;
  drawMap(canvas,{x:x+4050/scale,z:z+2450/scale,studio:true,heading:0,era:"modern"},scale);
  await write('plan',await new Promise(resolve=>canvas.toBlob(resolve,'image/png')));
  console.log('plan',canvas.width,canvas.height);
  // Pixel-aligned inset in the same projection as plan.raw. Keep only the part
  // where the historical streets and building outlines differ (Viewer::mapDraw).
  canvas.style.width='3020px';
  canvas.style.height='2720px';
  drawMap(canvas,{x:x+(4700+1510)/scale,z:z+(150+1360)/scale,studio:true,heading:0,era:'historic'},scale);
  if(canvas.width!==3020||canvas.height!==2720)throw new Error('Unexpected settlement map resolution');
  await write('peak',await new Promise(resolve=>canvas.toBlob(resolve,'image/png')));
  // Keep the original pixel grid for the city and historical inset. The
  // western bitmap ends exactly on its left edge at x = -9628.65.
  const west=data.west.surface, width=west.join*4,height=(west.size[1]-1)*4;
  canvas.style.width=width+'px';canvas.style.height=height+'px';
  drawMap(canvas,{x:x-width*2.25,z:z+height*2.25,studio:true,heading:0,era:'modern'},4/18);
  if(canvas.width!==width||canvas.height!==height)throw Error('Размер плана западной части');
  await write('west',await new Promise(resolve=>canvas.toBlob(resolve,'image/png')));
  console.log('west',canvas.width,canvas.height);
  canvas.remove();
}
const lut=Uint8Array.from({length:65537},(_,i)=>{
  const x=i/65536;
  return Math.round((x<.0031308?x*12.92:1.055*Math.pow(x,1/2.4)-.055)*255);
});
const gamma=x=>lut[Math.min(65536,Math.max(0,(x*65536+.5)|0))];
const sn=x=>Math.round(Math.min(1,Math.max(-1,x))*127)&255;
// The photographed materials of plot 19 have their exposure corrected in
// the original fragment shader. Apply that same correction in linear RGB
// before writing the native texture and building its mip chain.
function plotSwatch(data,{name,power}){
  const response=Array.from({length:256},(_,i)=>{
    const v=i/255;
    return Math.min(1,power*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4));
  });
  const tint=name==='sunwood'?[.887,.511,.109]:name==='wallcream'?[.914,.901,.843]:null;
  const mix=name==='sunwood' ? .34 : .199;
  for(let i=0;i<data.length;i+=4){
    let r=response[data[i]],g=response[data[i+1]],b=response[data[i+2]];
    if(tint){
      r+=(tint[0]-r)*mix;g+=(tint[1]-g)*mix;b+=(tint[2]-b)*mix;
    }else if(name==='plaster'){
      const grey=(.32*r+.53*g+.15*b)*.74;
      r=grey+.26*r+.114;g=grey+.26*g+.107;b=grey+.26*b+.086;
    }else if(name==='boardfibre'){
      const grey=(.33*r+.5*g+.17*b)*.18;
      r=grey+.82*r;g=grey+.82*g;b=grey+.82*b;
    }
    data[i]=gamma(r);data[i+1]=gamma(g);data[i+2]=gamma(b);
  }
}
const texIds=new Map(),texBuffer=new Buffer('textures');
// The masonry maps are deterministic, linear RGBA DataTextures. Reuse a
// single native copy of each finish across all the independently built cells.
const masonryId=new Map();
async function getTexture(tex){
  if(texIds.has(tex))return texIds.get(tex);
  const img=tex?.userData.wallImage?await tex.userData.wallImage:tex?.image;
  if(!img?.width||!img?.height||img.complete===false)return 0;
  if(img.data){
    const kind=tex.userData.masonry;
    if(!kind)return 0; // Non-colour shader lookups have no diffuse texture.
    if(masonryId.has(kind))return masonryId.get(kind);
    if(tex.flipY||!tex.isDataTexture||tex.format!==THREE.RGBAFormat||tex.type!==THREE.UnsignedByteType||
       img.data.length!==4*img.width*img.height)throw Error('Unexpected masonry format: '+kind);
    const pixels=img.data.slice(),toSRGB=Uint8Array.from({length:256},(_,i)=>gamma(i/255));
    for(let i=0;i<pixels.length;i+=4)
      for(let c=0;c<3;c++)pixels[i+c]=toSRGB[pixels[i+c]];
    const index=texIds.size+1;
    texIds.set(tex,index);masonryId.set(kind,index);
    await texBuffer.add(new Uint32Array([img.width,img.height]));
    await texBuffer.add(pixels);
    return index;
  }
  const scale=Math.min(1,1024/Math.max(img.width,img.height));
  const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  if(tex.flipY){ctx.translate(0,h);ctx.scale(1,-1);}
  ctx.drawImage(img,0,0,w,h);
  const index=texIds.size+1;
  texIds.set(tex,index);
  await texBuffer.add(new Uint32Array([w,h]));
  const pixels=ctx.getImageData(0,0,w,h).data;
  if(tex.userData.wallImage)stats.paintings=(stats.paintings||0)+1;
  if(tex.userData.swatch)plotSwatch(pixels,tex.userData.swatch);
  await texBuffer.add(pixels);
  c.width=c.height=1;
  return index;
}
const geo=new Buffer('meshes'),stats={names:{},hidden:{},shaders:{},phase:{},finishes:{},vertices:0,meshes:0};
const t=new THREE.Vector3(),normal=new THREE.Vector3(),matrix=new THREE.Matrix4(),nm=new THREE.Matrix3(),white=new THREE.Color();
async function emit(mesh,mat,first,end,phase,which) {
  const g=mesh.geometry, {position:p,normal:n,color:c,uv}=g.attributes;
  const idx=g.index?.array,hasColor=mat.vertexColors&&c;
  if(!mat.visible||mat.opacity<.02||end-first<3||!p||!Number.isFinite(end))return;
  const texture=mat.map&&uv?await getTexture(mat.map):0;
  if(texture&&mat.userData.plotFinish)stats.finishes[mat.userData.plotFinish]=texture;
  const colour=mat.color??white;
  if(mat.map?.matrixAutoUpdate)mat.map.updateMatrix();
  const uvM=texture?mat.map.matrix.elements:null;
  const pane=mat.name==='kosm10-glazing',light=mat.userData.plotLight;
  // Only the input stream uses the spare high byte. The native packer replaces
  // it with surface flags after choosing a draw distance for the triangle.
  const silhouette=mesh.userData.mast?1<<24:mesh.userData.cliffFace?2<<24:0;
  // A reflector has its own planar camera. The other custom shaders cover
  // glass and water. The wallpaper keeps its original warm fill in shade.
  let flags=(mat.isMeshBasicMaterial?1:0)|(mat.side===THREE.DoubleSide?2:0)|(mesh.isReflector?128:pane?16384:mat.isShaderMaterial?4:0)
      |(mat.map?.userData.swatch?.name==='wallcream'?16:0)
      |(mat.transparent?8:0)|(mesh.castShadow?32:0)|(mat.map?.wrapS===THREE.RepeatWrapping?64:0)
      |(mat.map?.wrapS===THREE.MirroredRepeatWrapping?1024:0)
      |(light==='room'?2048:light==='lace'?4096:light==='glass'?8192:0)
      |((mesh.userData.snow||0)<<8)|((Math.round((mat.alphaTest||0)*255))<<16)
      |((mesh.userData.hinge||0)<<24)|(mesh.userData.padlock?32768:0);
  if(mat.isShaderMaterial&&!mesh.isReflector)flags|=2;
  // The two-bit surface class is per vertex. 1 and 2 are mountain snow
  // surfaces, 3 is the shared New Town window and joinery atlas.
  if(mat.name==='newtown-joinery')flags|=3<<8;
  const count=mesh.isInstancedMesh?mesh.count:1;
  const alpha=Math.round((mat.transparent?mat.opacity:1)*255)<<24;
  const inst=mesh.instanceColor;
  const total=count*(end-first);
  if(!total)return;
  stats.names[which]=(stats.names[which]||0)+total;
  stats.shaders[mat.type]=(stats.shaders[mat.type]||0)+total;
  stats.phase[phase]=(stats.phase[phase]||0)+total;
  stats.vertices+=total;stats.meshes++;
  const f=geo.f,u=geo.u;
  // Map-wide paving UVs can exceed a thousand turns. At those magnitudes
  // a half-float loses sub-metre detail. A common integer origin per face
  // keeps repeat phase intact while retaining millimetre-scale offsets.
  const periodic=uvM && (flags&64) && !mat.userData.plotLight;
  let turnS=0,turnT=0;
  for(let k=0;k<count;k++){
    if(mesh.isInstancedMesh){
      mesh.getMatrixAt(k,matrix);matrix.premultiply(mesh.matrixWorld);
    }else matrix.copy(mesh.matrixWorld);
    nm.getNormalMatrix(matrix);
    const flip=matrix.determinant()<0!== (mat.side===THREE.BackSide);
    const cr=colour.r*(inst?inst.getX(k):1),cg=colour.g*(inst?inst.getY(k):1),cb=colour.b*(inst?inst.getZ(k):1);
    const flat=alpha|gamma(cr)|gamma(cg)<<8|gamma(cb)<<16;
    for(let start=first;start+2<end;){
      if(geo.n+25>u.length)await geo.flush();
      const num=Math.min(Math.floor((u.length-geo.n-4)/21),Math.floor((end-start)/3));
      let off=geo.n;
      u[off++]=num;u[off++]=texture;u[off++]=flags;u[off++]=phase;
      for(let j=0;j<3*num;j++){
        const ix=start+(flip?j+(j%3===1?1:j%3===2?-1:0):j);
        const i=idx?idx[ix]:ix;
        t.fromBufferAttribute(p,i).applyMatrix4(matrix);
        f[off++]=t.x;f[off++]=t.y;f[off++]=t.z;
        u[off++]=hasColor?alpha|gamma(cr*c.getX(i))|gamma(cg*c.getY(i))<<8|gamma(cb*c.getZ(i))<<16:flat;
        if(n){
          normal.fromBufferAttribute(n,i).applyNormalMatrix(nm);
          if(mat.side===THREE.BackSide)normal.negate();
          u[off++]=sn(normal.x)|sn(normal.y)<<8|sn(normal.z)<<16|silhouette;
        }else u[off++]=0;
        if(uvM){
          const x=uv.getX(i),y=uv.getY(i);
          const s=uvM[0]*x+uvM[3]*y+uvM[6],q=uvM[1]*x+uvM[4]*y+uvM[7];
          if(periodic && j%3===0){
            turnS=Math.round(s/8)*8;turnT=Math.round(q/8)*8;
          }
          f[off++]=s-turnS;f[off++]=q-turnT;
        }else if(pane){f[off++]=uv.getX(i);f[off++]=uv.getY(i);}
        else {u[off++]=0;u[off++]=0;}
      }
      geo.n=off;
      start+=3*num;
    }
  }
}

async function visit(m,layer,category,skip,extra) {
  if(!m || m===skip || m.renderOrder===-100 || m.name==='Сады ЧМЗ-1 вдали')return;
  const phase=m.userData.phase||phaseNames[m.name]||layer;
  const title=category||m.name||'';
  if(!m.visible && !phase){
    const info=(title+' / '+m.name+' '+m.type).slice(0,95);
    stats.hidden[info]=(stats.hidden[info]||0)+1;
    // Some models use visibility only for proximity, others denote a
    // non-running stage in a tour. Keep stationary proximity meshes.
    if(!m.isMesh && !m.name?.includes('мост'))return;
  }
  if(m.isMesh&&m.geometry?.attributes?.position){
    const g=m.geometry;
    const first=g.drawRange.start,last=Math.min(first+g.drawRange.count,(g.index||g.attributes.position).count);
    if(Array.isArray(m.material)){
      for(const group of g.groups)await emit(m,m.material[group.materialIndex],Math.max(first,group.start),Math.min(last,group.start+group.count),phase,title||'mesh');
    }else if(m.material)await emit(m,m.material,first,last,phase,title||m.material.type);
  }
  for (const child of m.children)await visit(child,phase,title,skip,extra);
}

// A single opening leaf can consist of several materials. Tag every one
// with the same pivot. Slots below 128 are reserved for the amusement park.
function gardenDoors(garden) {
  garden.root.updateMatrixWorld(true);
  const rows=[];
  for(const door of garden.moving){
    if(!door.pivot || door.manual)continue;
    const p=door.pivot, id=128+rows.length;
    if(id>255)throw Error('Too many door pivots');
    const origin=new THREE.Vector3().setFromMatrixPosition(p.matrixWorld);
    const axis=new THREE.Vector3(0,door.hatch?0:1,door.hatch?1:0).transformDirection(p.matrixWorld);
    p.traverse(mesh=>{mesh.userData.hinge=id});
    p.userData.lock?.traverse(mesh=>{mesh.userData.padlock=true});
    rows.push([...origin,...axis,door.axis==='x'?1:0,door.center,door.k,door.y,
      door.near??1.46,door.angle,door.amount,door.open?1:0,door.approach??0]);
  }
  if(!rows.length||!rows.flat().every(Number.isFinite))throw Error('Missing or invalid garden door');
  return rows;
}

export async function dump(input){
  const {world,data,drawMap}=input;
  const e=world.exportScene;
  console.log('scene',e.scene.children.length,window.jobs.length);
  if(window.bakeMode.includes('motion')){
    e.initialize();e.scene.updateMatrixWorld(true);
    await motion(e,write,gardenDoors(world.garden));
    return;
  }
  if(window.bakeMode.includes('extra')){
    geo.name='extras';texBuffer.name='addtex';
    e.initialize();
    const old=new Set(e.scene.children);
    window.extraPower();for(const fn of window.siteDetail||[])fn();
    for(const p of data.places)if(p.title.includes('ЧМЗ')&&!p.garden)world.melt.draw(8,p.x,p.z,13);
    e.scene.updateMatrixWorld(true);
    for(const m of e.scene.children)if(!old.has(m)){
      m.visible=true;
      m.traverse(child=>{
        if(child.material?.isShaderMaterial)child.material=new THREE.MeshBasicMaterial({color:0xfaa255,side:THREE.DoubleSide});
      });
      await visit(m,0,'',e.skyDome);
    }
    await geo.flush();await texBuffer.flush();
    await write('addstats',JSON.stringify({...stats,textures:texIds.size}));
    console.log('power, site, interiors',e.scene.children.length-old.size,stats.vertices,texIds.size);
    return;
  }
  if(enabled('raster'))await relief(data,e);
  if(enabled('trees'))await nature(data,e);
  if(enabled('plan'))await plan(data,drawMap);
  if(enabled('info')||enabled('meshes')){
    e.initialize();if(world.garden.ready)await world.garden.ready;
    console.log('generated garden',world.garden.root.children.length);
    const rooms=[];
    if(enabled('meshes')){
      const yard=await e.prepareCourtyard();
      const doors=gardenDoors(world.garden);
      console.log('garden door pivots',doors.length);
      e.scene.updateMatrixWorld(true);
      await visit(e.scene,0,'',e.skyDome);
      if(!stats.names[yard] || stats.names['Космонавтов, 10 · издали'] || !stats.names[world.garden.root.name])
        throw Error('Missing detailed courtyard, garden, or duplicate distant model');
      console.log('city',stats.meshes,stats.vertices,texIds.size);
      for(const job of window.jobs) {
        let n=0;
        for(const obj of job()){
          if(!obj)continue;
          obj.updateMatrixWorld(true);await visit(obj,0,job.name);
          n++;
        }
        if(n>40)console.log(job.name,n,stats.vertices,texIds.size);
      }
    }
    for(const room of e.workshops.exportRooms()){
      const {mesh,id,studio,x,z,base}=room;
      const phase=studio?(rooms.length+1)*256:0;
      rooms.push({id,studio,x,z,base,phase});
      if(enabled('meshes')){
        mesh.updateMatrixWorld(true);await visit(mesh,phase,'interiors');
      }
    }
    if(enabled('meshes')){
      await geo.flush();await texBuffer.flush();
      stats.masonry=Object.fromEntries(masonryId);
      stats.names=Object.fromEntries(Object.entries(stats.names).sort((a,b)=>b[1]-a[1]));
      await write('stats',JSON.stringify(stats,null,1));
      console.log('geometry',stats.vertices,stats.meshes,texIds.size);
    }
    if(enabled('info'))await metadata(input,rooms);
  }
}
