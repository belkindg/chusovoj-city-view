import * as T from 'three';
import {loadSurvey,vegetation,forestGrid as index} from './woodland.js';
import bearings from './woodland_rows.json';
import footpaths from './woodland_footpaths.json';
import roadside from './west_verges.json';
import {forestFloorShapes} from './understory.mjs';

let finished=false;
const skip=()=>typeof document==='undefined'||globalThis.bakeMode||document.body?.classList.contains('software');
export function forestSoil(material){
  if(skip())return;
  const previous=material.onBeforeCompile;
  const sampler={value:new T.DataTexture(new Uint8Array(1),1,1,T.RedFormat,T.UnsignedByteType)};
  sampler.value.needsUpdate=true;
  loadSurvey().then(a=>{
    const b=new Uint8Array(index.width*index.height);
    for(let i=0;i<b.length;i++)b[i]=a[i*4]&31;
    sampler.value.dispose();
    sampler.value=new T.DataTexture(b,index.width,index.height,T.RedFormat,T.UnsignedByteType);
    sampler.value.needsUpdate=true;
    finished=true;
  }).catch(()=>{});
  material.customProgramCacheKey=()=>'woodland-ground';
  material.onBeforeCompile=shader=>{
    previous(shader);
    shader.uniforms.forestLand=sampler;
    shader.uniforms.forestGrid={value:new T.Vector4(index.x,index.z,index.width,index.height)};
    shader.fragmentShader=`
      uniform sampler2D forestLand;
      uniform vec4 forestGrid;
      float forestHash(vec2 p){
        vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float forestNoise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(forestHash(i),forestHash(i+vec2(1,0)),f.x),
          mix(forestHash(i+vec2(0,1)),forestHash(i+vec2(1,1)),f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      {
        vec2 metres=lawnMetres;
        float dist2=length(cameraPosition.xz-metres);
        if(dist2<1450.){
          float m=forestNoise(metres*.077),n=forestNoise(metres*.36),w=forestNoise(metres*.026);
          vec2 st=((metres-forestGrid.xy+(vec2(n,m)-.5)*3.5)/6.+.5)/forestGrid.zw;
          int cl=int(texture2D(forestLand,st).r*255.+.5);
          float stratum=smoothstep(.23,.76,m*.43+n*.25+w*.32);
          float fine=forestNoise(metres*2.2)*.55+forestNoise(metres*6.31)*.45;
          vec3 soil=diffuseColor.rgb;
          vec2 dir=mat2(.797,-.604,.604,.797)*metres;
          if(cl==7||cl==18||cl==26){
            float swath=forestNoise(dir*vec2(.18,.68)+vec2(w,m)*1.43);
            vec3 cut=mix(vec3(.146,.086,.038),vec3(.492,.357,.164),smoothstep(.17,.76,swath*.31+m*.28+n*.19+w*.22));
            vec3 moss=mix(vec3(.108,.164,.034),vec3(.326,.37,.074),n);
            float grow=smoothstep(cl==7?.50:.364,cl==7?.656:.545,.38*w+.28*n+swath*.142+.19*m);
            soil=mix(soil,mix(cut,moss,grow),.8)*(.78+.44*swath);
          }else if(cl==10||cl==11){
            float row=.5+.5*cos(dir.y*5.+.27*w);
            if(metres.x< -4300.){
              float swath=forestNoise(dir*vec2(.019,.082)+vec2(m,w)*.42);
              float crop=.42*w+.38*m+.20*swath;
              float r=(.12*(row-.5)+.19*(swath-.5))*(1.-smoothstep(38.,163.,dist2));
              soil*=.83+.34*crop+r;
            }else soil*=.67+.67*(.53*forestNoise(dir*vec2(.013,.23))+.31*w+.16*row*(1.-smoothstep(82.,212.,dist2)));
          }else if(cl==8||cl==9||cl==12||cl==14||cl==23||cl==27||cl==29){
            vec3 grass=mix(vec3(.395,.323,.069),vec3(.11,.227,.039),stratum);
            soil=mix(soil,grass,cl==29?.27:.57)*(.73+.54*stratum);
          }else if((cl>0&&cl<=6)||cl==13||cl==22||cl==24){
            vec3 floorColor=mix(vec3(.125,.067,.037),vec3(.081,.171,.029),smoothstep(.29,.72,n*.55+m*.45));
            soil=mix(soil,floorColor,.64*(1.-smoothstep(14.,184.,dist2)))*(.71+.645*stratum);
          }
          if(metres.x< -4300.||cl>0&&cl!=20&&cl!=19&&cl!=30){
            // Fade the cover-specific colour back to the shared vertex tint
            // at a class change. Small meadows can be one sample across.
            if(metres.x< -4300.&&cl>0&&cl!=20&&cl!=19&&cl!=30){
              vec2 part=fract(st*forestGrid.zw)-.5;
              vec2 delta=sign(part)/forestGrid.zw;
              int cx=int(texture2D(forestLand,st+vec2(delta.x,0.)).r*255.+.5);
              int cz=int(texture2D(forestLand,st+vec2(0.,delta.y)).r*255.+.5);
              float edge=max(cx==cl?0.:abs(part.x),cz==cl?0.:abs(part.y));
              soil=mix(soil,diffuseColor.rgb,smoothstep(.02,.50,edge));
            }
            soil*=1.+(fine-.5)*1.11*(1.-smoothstep(15.,165.,dist2));
            diffuseColor.rgb=mix(diffuseColor.rgb,soil,1.-smoothstep(524.,1450.,dist2));
          }
        }
      }
    `);
  };
}

const rows=bearings.map(([x,z,angle])=>[x,z,Math.cos(angle*Math.PI/180),Math.sin(angle*Math.PI/180)]);
function align(x,z,offset){
  let best=Infinity,u=1,v=0;
  for(const [a,b,i,j] of rows){
    const d=(x-a)**2+(z-b)**2;
    if(d<best){best=d;u=i;v=j;}
  }
  const s=x*u+z*v,t=Math.round(s/5.94)*5.94-s+offset;
  return [x+t*u,z+t*v];
}
function shape(a){
  const g=new T.BufferGeometry(),pos=[],ink=[],color=new T.Color();
  for(let i=0;i<a.length;i+=4){
    pos.push(a[i],a[i+1],a[i+2]);
    color.setHex(a[i+3]);ink.push(color.r,color.g,color.b);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(ink,3));g.computeVertexNormals();
  return g;
}

export function groundGrowth(scene,ground,season){
  if(skip())return ()=>{};
  const group=new T.Group();group.name='Поросль и лесная подстилка';
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
  const instance=new T.Object3D(),paint=new T.Color(),shapes=forestFloorShapes().map(shape);
  const fixed=[0,15,16,17,19,20,21,28,29,30];
  // Rows [j,i,...] identify only 2.7 m seeds whose plants touch the surveyed
  // paths, entrances and plots. Keep the adjacent plants and 6 m survey intact.
  const clear=new Set();
  // Keep the shared tree exclusion, but allow grass only on the mapped
  // margins outside the actual street, path and driveway footprints.
  const margins=new Map();
  const packed=Uint8Array.from(atob(roadside.tiles),c=>c.charCodeAt(0));
  const input=new DataView(packed.buffer);
  for(let i=0;i<roadside.count;i++)margins.set(input.getInt32(i*132,true),i*132+4);
  function vergeAt(x,z){
    const i=Math.floor(x*2),j=Math.floor(z*2),start=margins.get((j>>5)*8192+(i>>5));
    if(!start)return false;
    const bit=(j&31)*32+(i&31);
    return packed[start+(bit>>3)]&(1<<(bit&7));
  }
  for(const [j,...row] of footpaths)for(const i of row)clear.add(j*16384+i);
  scene.add(group);
  let lastX=1e9,lastZ=1e9,meshes;
  return (east,south,y)=>{
    group.visible=finished&&y-ground.heightAt(east,south)<156&&
      !(season.snow.value>.5&&Math.hypot(east+1770,south+7040)<1650);
    if(!group.visible)return;
    const cx=Math.round(east/18.9)*7,cz=Math.round(south/18.9)*7;
    if(cx===lastX&&cz===lastZ)return;
    lastX=cx;lastZ=cz;
    if(!meshes){
      meshes=shapes.map((model,i)=>{
        const item=new T.InstancedMesh(model,material,[3400,2300,6000,2600,5600,3100,1200][i]);
        item.count=0;item.receiveShadow=true;item.frustumCulled=false;item.instanceMatrix.setUsage(T.DynamicDrawUsage);
        group.add(item);return item;
      });
    }
    for(const q of meshes)q.count=0;
    for(let j=cz-52;j<=cz+52;j++)for(let i=cx-52;i<=cx+52;i++){
      const d=(j-cz)**2+(i-cx)**2;
      if(d>2704)continue;
      let state=(Math.imul(j,2682152011)+Math.imul(i,871388033))>>>0;
      state=Math.imul(state^(state>>>15),2246822519);state^=state>>>13;
      const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)>>>8)/16777216;
      let x=(i+.045+.91*rng())*2.7,z=(j+.045+.91*rng())*2.7;
      const a=vegetation(x,z),k=a&31;
      const shoulder=x< -7300&&(k===15||k===19||k===29)&&vergeAt(x,z);
      if(!shoulder&&fixed.includes(k))continue;
      let type=-1,u=rng(),size=.57+.95*rng();
      if(shoulder){type=4;size*=.64}
      else if(k===7||k===18){
        const wood=(a>>5)?(k===7?.26:.07):0;
        type=u<wood*.72?0:u<wood?1:u<wood+.18?4:u<wood+.26?3:-1;
        if(k===18&&u>.55&&u<.78){type=u<.69?5:2;size*=1.24}
      }else if(k===26&&u<.64){
        [x,z]=align(x,z,(rng()-.5)*.49);
        if((vegetation(x,z)&31)!==26)continue;
        type=u<.56?2:5;size*=1.38;
      }else if(k>=8&&k<=12||k===14||k===23||k===27){
        if(u<.47)type=4;
        if(k===10||k===11)size*=.61;
      }else if(k===5||k===6||k===13){
        type=u<.127?3:u<.234?5:u<.33?4:u<.45?6:-1;
      }else if(d<32*32)type=u<.14?6:u<.17?1:u<.20?2:u<.232?3:-1;
      if(type<0||type===6&&d>1089||clear.has(j*16384+i))continue;
      const b=meshes[type],g=ground.heightAt(x,z);
      if(type===1&&(Math.abs(ground.heightAt(x+1,z)-g)>.125||Math.abs(ground.heightAt(x,z+1)-g)>.125))continue;
      if(b.count>=b.instanceMatrix.count)continue;
      const v=.64+.51*rng();
      instance.rotation.y=rng()*Math.PI*2;instance.scale.setScalar(size);
      instance.position.set(x,g,z);instance.updateMatrix();
      b.setColorAt(b.count,paint.setRGB(v,v,v*.93));b.setMatrixAt(b.count++,instance.matrix);
    }
    for(const b of meshes){
      b.visible=b.count>0;
      if(b.count){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true;}
    }
  };
}

