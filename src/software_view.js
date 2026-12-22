// The same Three scene stays authoritative for movement, picking, and map cards.
// Only the final projection, clipping, depth buffer and lighting change when the
// browser cannot create a WebGL context (including some remote desktop sessions).
import * as THREE from 'three';
import moduleBytes from './city_raster.js';

const DOUBLE_SIDE=1, BACK=2, BASIC=4, COLOURED=8, FLIP_Y=16, TEXTURE=32,
      INSTANCED=64, SKIP_DEPTH_WRITE=128, WATER=256, REPEAT=512;

export function cityRenderer(canvas) {
  const options={alpha:true,antialias:true,powerPreference:'high-performance'};
  let gl, target;
  try {
    gl=canvas.getContext('webgl2',options);
    if (gl && !gl.isContextLost()) target=new THREE.WebGLRenderer({canvas,context:gl,...options});
  } catch (error) {
    console.warn('WebGL недоступен. Переключаемся на процессор.',error);
  }
  let software=false, size=[innerWidth,innerHeight,1];
  const shadowMap=target?.shadowMap ?? {};
  function useProcessor() {
    if (software) return;
    // A canvas that has owned a WebGL context cannot become a 2D canvas.
    // In that case leave it in front as the original mouse/pointer-lock target.
    let screen=canvas;
    if (gl) {
      screen=document.createElement('canvas');
      screen.id='software-view';
      screen.setAttribute('aria-hidden','true');
      canvas.before(screen);
      canvas.style.opacity='0';
      target?.dispose();
    }
    target=processor(screen);
    target.setDrawingBufferSize(...size);
    software=true;
    document.body.classList.add('software');
    const label=document.querySelector('.brand small');
    label.textContent='3D на процессоре';
    label.title='Chrome отключил WebGL. Для полной дальности обзора откройте «Чусовой — отдельное окно Chrome».';
  }
  if (!target) useProcessor();
  return {
    shadowMap,
    setDrawingBufferSize(w,h,ratio) {
      size=[w,h,ratio];
      target.setDrawingBufferSize(...size);
    },
    render(scene,camera,altitude) {
      if (!software && gl.isContextLost()) useProcessor();
      if (software) target.render(scene,camera,altitude);
      else target.render(scene,camera);
    }
  };
}

// Two independent circular caches keep the total bounded as the walker crosses
// the city. No reference to a removed Three geometry is held by these caches.
function arena(base, capacity) {
  let cursor=0;
  const records=new WeakMap();
  return function(key,size,version,write) {
    const record=records.get(key);
    if (record && record.version===version && record.size===size && cursor-record.start<=capacity)
      return record.pointer;
    if (size>capacity) throw new Error('Геометрия превышает размер буфера отрисовки.');
    const offset=cursor%capacity;
    if(offset+size>capacity)cursor+=capacity-offset;
    const pointer=base+cursor%capacity;
    write(pointer);
    records.set(key,{pointer,version,size,start:cursor});
    cursor+=size;
    return pointer;
  };
}

function processor(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false});
  const code=Uint8Array.from(atob(moduleBytes),ch=>ch.charCodeAt(0));
  const api=new WebAssembly.Instance(new WebAssembly.Module(code)).exports;
  const maxPixels=1200000,maxInstances=32768;
  const imagePtr=api.heap(), depthPtr=imagePtr+4*maxPixels;
  const matrix=depthPtr+4*maxPixels, instance=matrix+32*4, colours=instance+maxInstances*64;
  const geometryBase=colours+maxInstances*12, texBase=geometryBase+256*1024*1024;
  const end=texBase+48*1024*1024;
  api.memory.grow(Math.ceil((end-api.memory.buffer.byteLength)/65536));
  const buffer=api.memory.buffer;
  const floats=new Float32Array(buffer),words=new Uint32Array(buffer),bytes=new Uint8Array(buffer);
  const storeGeometry=arena(geometryBase,texBase-geometryBase);
  const storeTexture=arena(texBase,end-texBase);
  const scratch=document.createElement('canvas');
  const painter=scratch.getContext('2d',{willReadFrequently:true});
  const srgb=new Uint8Array(4097);
  for(let i=0;i<=4096;i++) {
    const v=i/4096;
    srgb[i]=Math.round(255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055));
  }
  function gamma(v){ return srgb[Math.max(0,Math.min(4096,Math.round(v*4096)))]; }
  function texture(map) {
    const image=map?.image;
    if(!image?.width || !image.height || image.data || image.complete===false)return null;
    const factor=Math.min(1,1024/Math.max(image.width,image.height));
    const w=Math.max(1,Math.round(image.width*factor)), h=Math.max(1,Math.round(image.height*factor));
    const pointer=storeTexture(map,4*w*h,map.version,ptr=>{
      scratch.width=w; scratch.height=h;
      painter.drawImage(image,0,0,w,h);
      bytes.set(painter.getImageData(0,0,w,h).data,ptr);
    });
    return {pointer,w,h};
  }
  function pack(g,first,count,textured) {
    const {position,uv,color}=g.attributes;
    const indices=g.index?.array,step=textured?64:40;
    const size=count*step+Math.ceil(count/64)*24;
    const version=[position.version,color?.version,g.index?.version,uv?.version,first,count,step].join('.');
    return storeGeometry(g,size,version,ptr=>{
      let at=ptr/4;
      for(let i=first,last=first+count*3;i<last;i+=3) {
        const a=indices?indices[i]:i, b=indices?indices[i+1]:i+1, c=indices?indices[i+2]:i+2;
        floats[at++]=position.getX(a);floats[at++]=position.getY(a);floats[at++]=position.getZ(a);
        floats[at++]=position.getX(b);floats[at++]=position.getY(b);floats[at++]=position.getZ(b);
        floats[at++]=position.getX(c);floats[at++]=position.getY(c);floats[at++]=position.getZ(c);
        words[at++]=color?(gamma(color.getX(a))|gamma(color.getY(a))<<8|gamma(color.getZ(a))<<16):0xffffff;
        if(textured){
          floats[at++]=uv.getX(a);floats[at++]=uv.getY(a);
          floats[at++]=uv.getX(b);floats[at++]=uv.getY(b);
          floats[at++]=uv.getX(c);floats[at++]=uv.getY(c);
        }
      }
      api.prepare(ptr,count,step);
    });
  }
  const params=new Float32Array(buffer,matrix,32);
  function draw(mesh,mat,first,count) {
    if(!mat?.visible||mat.opacity<.015||count<3)return;
    const g=mesh.geometry, map=mat.map, tex=g.attributes.uv?texture(map):null;
    let flags=mat.side===THREE.DoubleSide?DOUBLE_SIDE:mat.side===THREE.BackSide?BACK:0;
    if(mat.vertexColors&&g.attributes.color)flags|=COLOURED;
    if(mat.isMeshBasicMaterial)flags|=BASIC;
    if(!mat.depthWrite)flags|=SKIP_DEPTH_WRITE;
    if(tex) {
      flags|=TEXTURE;
      if(map.flipY)flags|=FLIP_Y;
      if(map.wrapS===THREE.RepeatWrapping)flags|=REPEAT;
    }
    const n=Math.floor(count/3), ptr=pack(g,first,n,!!tex);
    params.set(mesh.matrixWorld.elements);
    if(mat.color) {
      params[16]=gamma(mat.color.r);params[17]=gamma(mat.color.g);params[18]=gamma(mat.color.b);
    } else {
      flags|=BASIC|WATER|DOUBLE_SIDE;
      params[16]=116;params[17]=159;params[18]=167;
    }
    params[19]=mat.transparent?mat.opacity:1;
    params[20]=mat.alphaTest||0;
    if(mesh.isInstancedMesh) {
      for(let i=0;i<mesh.count;i+=maxInstances){
        const end=Math.min(i+maxInstances,mesh.count);
        floats.set(mesh.instanceMatrix.array.subarray(i*16,end*16),instance/4);
        if(mesh.instanceColor)floats.set(mesh.instanceColor.array.subarray(i*3,end*3),colours/4);
        api.draw(ptr,n,matrix,flags|INSTANCED,tex?.pointer||0,tex?.w||0,tex?.h||0,instance,mesh.instanceColor?colours:0,end-i);
      }
    } else api.draw(ptr,n,matrix,flags,tex?.pointer||0,tex?.w||0,tex?.h||0,0,0,1);
  }

  const projection=new THREE.Matrix4(),frustum=new THREE.Frustum();
  const last=new THREE.Matrix4(),direction=new THREE.Vector3();
  const sun=new THREE.Vector3(.69,.70,-.20).normalize();
  let width,height,image,lastDraw=-Infinity,lastMotion=-Infinity,settled=false,lastScene;
  return {
    setDrawingBufferSize(w,h) { width=w;height=h;image=null; },
    render(scene,camera,altitude=0) {
      camera.updateMatrixWorld();
      const now=performance.now();
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      const changed=!image||scene!==lastScene||!projection.equals(last);
      if(changed)lastMotion=now;
      const detailed=!image||now-lastMotion>190;
      if(!changed&&settled===detailed&&now-lastDraw<220)return;
      lastScene=scene; last.copy(projection); lastDraw=now; settled=detailed;
      const max=detailed?maxPixels:390000;
      const ratio=Math.min(1,Math.sqrt(max/(width*height)));
      const w=Math.max(1,Math.floor(width*ratio)), h=Math.max(1,Math.floor(height*ratio));
      if(!image||image.width!==w||image.height!==h) {
        canvas.width=w;canvas.height=h;
        image=new ImageData(new Uint8ClampedArray(buffer,imagePtr,4*w*h),w,h);
      }
      scene.updateMatrixWorld();
      // Shrink the distant clipping plane for the software path only. Widen it
      // as we climb so that the terrain is visible from maximum flight height.
      const end=Math.min(camera.far,Math.max(440,410+altitude*2.4)), near=camera.near;
      const p=camera.projectionMatrix.elements,m=camera.matrixWorld.elements;
      params.set(projection.elements); params.set(sun.toArray(),16);
      api.begin(imagePtr,depthPtr,w,h,matrix,near,end,m[5]*p[9]/p[5]-m[9],m[5]/p[5],detailed?.055:.3);
      projection.copy(camera.projectionMatrix);
      projection.elements[10]=-(end+near)/(end-near);
      projection.elements[14]=-2*end*near/(end-near);
      frustum.setFromProjectionMatrix(projection.multiply(camera.matrixWorldInverse));
      const glass=[];
      scene.traverseVisible(mesh=>{
        if(!mesh.isMesh||mesh.renderOrder===-100||!mesh.layers.test(camera.layers)||
          !mesh.geometry.attributes.position||!frustum.intersectsObject(mesh))return;
        const g=mesh.geometry,start=g.drawRange.start,limit=Math.min((g.index||g.attributes.position).count,start+g.drawRange.count);
        if(Array.isArray(mesh.material)) {
          for (const group of g.groups) {
            const a=Math.max(start,group.start);
            draw(mesh,mesh.material[group.materialIndex],a,Math.min(group.start+group.count,limit)-a);
          }
        } else if(mesh.material.transparent) {
          const centre=(mesh.boundingSphere||g.boundingSphere).center;
          const d=direction.copy(centre).applyMatrix4(mesh.matrixWorld).distanceToSquared(camera.position);
          glass.push({mesh,start,count:limit-start,d});
        } else draw(mesh,mesh.material,start,limit-start);
      });
      glass.sort((a,b)=>b.d-a.d);
      for(const {mesh,start,count} of glass)draw(mesh,mesh.material,start,count);
      ctx.putImageData(image,0,0);
    }
  };
}
