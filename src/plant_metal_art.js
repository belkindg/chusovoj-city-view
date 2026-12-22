// Metric drawing helpers for the three hot shops. All point arguments use
// longitudinal distance, transverse distance, elevation (s, q, h). Batches
// live in local space so rotating a ladle does not shear a suspension.
import * as THREE from 'three';
import {beam,disc,shell,pipe,railing} from './plant.js';
import {stairFlight} from './plant_bf.js';
import {clamp,mix} from './plant_melt_plan.js';
const colors=new Map();
export function col(c){
  if(typeof c!=='number')return c;
  let v=colors.get(c);
  if(!v){v=new THREE.Color(c);colors.set(c,v)}
  return v;
}
export const iron=0x575550, rail=0xa49d91, steel=0x736c60, mill=0x697359,
  floorPaint=0x81766a, rust=0x8d4f35, zinc=0xa5a294, slab=0x786654, pale=0xc2ba9d,
  green=0x676f51, dark=0x373a37, oil=0x282825, coke=0x1a1c1b, brick=0x9f5f3e, ochre=0xd59440,
  signal=0xe1af4d, copper=0xb97546, glass=0x536869, light=0xfff7d2, white=0xffe995,
  molten=0xffac36, fire=0xff7018, slag=0xff530b, cool=0xc6dbdd;
export const tau=2*Math.PI;
export const xyz=([s,q,y])=>[s,y,q];
export function group(parent,name,s=0,q=0,y=0) {
  const o=new THREE.Group();o.name=name;o.position.set(s,y,q);
  parent.add(o);return o;
}
export function frame(scene,name,a) {
  const root=group(scene,name,a.x,a.z,a.y);
  root.rotation.y=(90-a.az)*Math.PI/180;
  root.updateMatrixWorld(true);return root;
}
function grainMap(){
  const size=128,raw=new Uint8Array(size*size*4);
  let n=34821;
  for(let k=0;k<raw.length;k++){n=(Math.imul(1664525,n)+1013904223)>>>0;raw[k]=n>>>24}
  const tex=new THREE.DataTexture(raw,size,size,THREE.RGBAFormat);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}
let stockGrain;
export function shopMaterial(root,lights=[]){
  const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const inv=root.matrixWorld.clone().invert();
  const spots=Array.from({length:6},(_,i)=>{const [s=0,q=0,h=0,r=0]=lights[i]||[];return new THREE.Vector4(s,h,q,r)});
  const clock={value:0};
  const contact={value:null},terrain={value:new THREE.Vector4(0,0,1,1)},levels={value:new THREE.Vector2(-90,-80)};
  m.userData={spots,clock,contact,terrain,levels};
  m.customProgramCacheKey=()=> 'chmz-metal-v4';
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{backToWorks:{value:inv},floorShade:contact,groundPatch:terrain,decks:levels,moltenSpots:{value:spots},processSeconds:clock,
      grainShop:{value:stockGrain??=grainMap()}});
    s.vertexShader='uniform mat4 backToWorks;\nvarying vec3 shopXYZ;\nvarying vec3 ownXYZ;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvec4 localShop=vec4(position,1.);\n#ifdef USE_INSTANCING\nlocalShop=instanceMatrix*localShop;\n#endif\nshopXYZ=(backToWorks*modelMatrix*localShop).xyz;ownXYZ=position;');
    s.fragmentShader=`varying vec3 shopXYZ;
varying vec3 ownXYZ;
uniform vec4 moltenSpots[6];
uniform float processSeconds;
uniform sampler2D grainShop;
uniform sampler2D floorShade;
uniform vec4 groundPatch;
uniform vec2 decks;
float jointShade(float p,float w) {
  float fw=max(.001,fwidth(p));
  return (1.-smoothstep(w,w+fw*.95,abs(fract(p+.5)-.5)))*min(1.,w*1.9/fw);
}
vec3 millSurface(vec3 c){
  vec3 p=shopXYZ;
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  vec3 a=abs(n);
  vec2 u=(a.y>.71)?ownXYZ.xz:(a.z>.58?ownXYZ.xy:ownXYZ.zy);
  vec3 broad=texture2D(grainShop,(u+vec2(3.53,2.18))*.005).rgb-.5;
  vec3 rough=texture2D(grainShop,u*.055).rgb-.5;
  vec3 fine=texture2D(grainShop,u*.62).rgb-.5;
  float grate=.25*broad.g+.21*rough.g+.26*fine.g;
  float pulse=sin(processSeconds*13.+p.z*3.2)*.03+sin(processSeconds*23.+p.y*5.6)*.022;
  if(c.r>.98){
    float hot=step(.22,c.g);
    return c*(1.37+pulse+fine.y*.5)+vec3(.13,.046,.01)*hot;
  }
  vec3 ambient=vec3(.61,.65,.695)*(.68+n.y*.22+abs(n.x*.24+n.z*.17));
  if(c.b>.65&&c.r>.42)ambient=vec3(1.05);
  float daylight=.48+.45*pow(max(0.,cos((p.x+1.22)*.875+p.y*.27+p.z*.09)),10.);
  float intensity=1.+grate+.2*broad.r;
  if(abs(n.y)>.95&&p.y<7.0){
    intensity+=.16*rough.b+.16*fine.b;
    intensity-=.59*jointShade(u.x/2.,.005)+.49*jointShade(u.y/1.33,.008);
    intensity+=.20*texture2D(grainShop,(floor(u/vec2(2.,1.33))+.5)/128.).g-.1;
    intensity*=.84+.22*daylight;
  }else if(abs(n.y)<.24){
    float rust=texture2D(grainShop,u*vec2(.19,.016)).r-.5;
    intensity+=.18*rust;
    c*=vec3(1.+rust*.075,1.,1.-rust*.065);
  }
  ambient*=.89+.24*daylight;
  vec2 level=abs(vec2(p.y)-decks);
  if(min(level.x,level.y)<1.45){
    vec2 occ=texture2D(floorShade,(p.xz-groundPatch.xy)/groundPatch.zw).rg;
    float shade=max(occ.x*(1.-smoothstep(.23,1.37,level.x)),occ.y*(1.-smoothstep(.16,1.15,level.y)));
    ambient*=1.-shade*(.67+.32*a.y);
  }
  float sooty=smoothstep(.21,.41,broad.b+rough.y*.51+fine.g*.176);
  c=mix(c,c*vec3(.43,.37,.31),sooty*.54);
  if(a.y<.52){
    float drip=texture2D(grainShop,u*vec2(.138,.0023)).r;
    c*=vec3(.88+.23*drip,.81+.27*drip,.77+.31*drip);
  }
  vec3 bounce=vec3(0.);
  for(int i=0;i<6;i++){
    vec3 d=moltenSpots[i].xyz-p;
    float radius=max(0.,moltenSpots[i].w);
    float fall=max(0.,1.-dot(d,d)/max(.001,radius*radius))*step(.01,radius);
    float face=clamp(.47+.70*dot(n,normalize(d+.00001)),.18,1.);
    bounce+=vec3(1.,.344,.071)*fall*fall*face*(1.68+pulse*3.);
  }
  c*=clamp(intensity,.32,1.56);
  return c*ambient+(c*2.1+vec3(.044,.031,.016))*bounce;
}
`+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=millSurface(diffuseColor.rgb);');
  };
  return m;
}
export function tools(T,parent,m,defaultName='Конструкции'){
  const b=new T();
  const bar=(a,d,w,t,c=iron)=>beam(b,xyz(a),xyz(d),w,t,col(c));
  const box=(s,q,y,l,w,t,c=iron)=>bar([s-l/2,q,y+t/2],[s+l/2,q,y+t/2],w,t,c);
  const face=(a,d,e,f,c)=>b.quad(xyz(a),xyz(d),xyz(e),xyz(f),col(c));
  const tube=(path,r,c=iron,n=9,closed=true)=>pipe(b,path.map(xyz),r,col(c),n,closed);
  const drum=(a,d,r,c=iron,n=10,cap=true)=>tube([a,d],r,c,n,cap);
  const rod=(s,q,y,r,h,c=iron,rt=r,n=18,cap=true)=>{
    shell(b,s,q,y,y+h,r,rt,col(c),n);
    if(cap){disc(b,s,q,y+h,rt,col(c),n);disc(b,s,q,y,r,col(c),n)}
  };
  const disk=(s,q,y,r,c,n=24)=>disc(b,s,q,y,r,col(c),n);
  function torus(s,q,y,r,diam,c,n=22) {
    const path=[];
    for(let j=0;j<=n;j++){const a=tau*j/n;path.push([s+r*Math.cos(a),q+r*Math.sin(a),y])}
    tube(path,diam*.5,c,6,false);
  }
  function fence(a,d,c=ochre){railing(b,[xyz(a),xyz(d)],col(c))}
  function stair(a,d,w=1.24){stairFlight(b,xyz(a),xyz(d),w,col(steel))}
  function girder(a,d,w,h,c=iron){
    bar(a,d,w*.38,h,c);
    for(const k of [-1,1]){
      const up=p=>[p[0],p[1],p[2]+k*(h*.5-.04)];
      bar(up(a),up(d),w,.081,steel);
    }
  }
  function truss(a,d,h,n,c=iron,r=.119){
    const pt=(i,y)=>[mix(a[0],d[0],i/n),mix(a[1],d[1],i/n),mix(a[2],d[2],i/n)+y];
    for(const y of [0,h])bar(pt(0,y),pt(n,y),r*1.82,r*1.57,c);
    for(let j=0;j<n;j++){bar(pt(j,j%2?h:0),pt(j+1,j%2?0:h),r,r,c);
      if(j%2===0)bar(pt(j,0),pt(j,h),r,r,c)}
    bar(pt(n,0),pt(n,h),r,r,c);
  }
  function finish(name=defaultName,material=m){
    if(!b.position.length)return;
    const mesh=b.mesh(material);mesh.name=name;mesh.receiveShadow=false;mesh.castShadow=false;parent.add(mesh);return mesh;
  }
  return {b,bar,box,face,tube,drum,rod,disk,torus,fence,stair,girder,truss,finish};
}
export function boxBlock(boxes,s,q,l,w,y=-3,t=6){boxes.push([s-l/2-.29,q-w/2-.29,s+l/2+.29,q+w/2+.29,y,y+t])}
export function hits(boxes,s,q,y){
  for(const b of boxes)if(s>b[0]&&q>b[1]&&s<b[2]&&q<b[3]&&y<b[5]-.08&&y+1.72>b[4])return true;
  return false;
}
// Emissive tube, used only for unsupported jets. The start and end can
// move independently. Local Y along the segment also drives the hot streaks.
const up=new THREE.Vector3(0,1,0);
let jetMesh,jetMaterial;
export function jet(parent,name,r,color=molten) {
  const o=new THREE.Mesh(jetMesh??=new THREE.CylinderGeometry(.80,1,1,11,1,false),
    jetMaterial??=new THREE.MeshBasicMaterial({color:0xffffff}));
  o.name=name;o.material=o.material.clone();o.material.color.copy(col(color)).multiplyScalar(1.27);
  parent.add(o);
  const d=new THREE.Vector3();
  return (start,end,amount=1)=>{
    o.visible=amount>.01;
    if(!o.visible)return;
    const [x,y,z]=xyz(start), [u,v,w]=xyz(end);
    d.set(u-x,v-y,w-z);const l=d.length();
    if(l<.001){o.visible=false;return}
    o.position.set((x+u)/2,(y+v)/2,(z+w)/2);
    o.scale.set(r*amount,l,r*amount);
    o.quaternion.setFromUnitVectors(up,d.normalize());
  };
}
// Spark flight and soft luminous dust. The position is evaluated on the GPU
// so neither the vertex buffer nor texture data has to be uploaded per frame.
export function shower(parent,name,count=68,spread=1) {
  const g=new THREE.BufferGeometry(),p=new Float32Array(count*3);
  for(let j=0;j<count;j++){
    p[j*3]=(j*.75487766)%1;p[j*3+1]=(j*.56984)%1;p[j*3+2]=(j*.33763)%1
  }
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const uniforms={seconds:{value:0},size:{value:spread},brightness:{value:1}};
  const m=new THREE.ShaderMaterial({uniforms,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,
    vertexShader:`uniform float seconds,size;
varying float life;
void main(){
  life=fract(seconds*(1.2+position.y*.68)+position.x);
  float ang=6.28318*position.z+sin(floor(seconds*(1.2+position.y*.68)+position.x)*.7);
  float r=life*size*(.25+position.y*1.45);
  vec3 pos=vec3(cos(ang)*r,(3.1+position.z*2.8)*size*life*(1.-life),r*sin(ang));
  vec4 v=modelViewMatrix*vec4(pos,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=clamp((21.+position.y*15.)*size/max(.6,-v.z),1.2,7.);
}`,
    fragmentShader:`uniform float brightness;
varying float life;
void main(){
  vec2 a=gl_PointCoord-.5;
  float w=max(0.,1.-dot(a,a)*4.);
  gl_FragColor=vec4(1.,.78-.58*life,.095,w*(1.-life)*brightness);
}`});
  const ps=new THREE.Points(g,m);ps.frustumCulled=false;ps.name=name;parent.add(ps);
  return (t,pt,rate=1)=>{ps.visible=rate>.02;ps.position.set(...xyz(pt));uniforms.seconds.value=t;uniforms.brightness.value=rate};
}
export function bloom(parent,name,spots,tone=0xffac4a){
  const g=new THREE.BufferGeometry(),p=new Float32Array(spots.flatMap(x=>xyz(x))),scales=new Float32Array(spots.map(v=>v[3]));
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('radius',new THREE.BufferAttribute(scales,1));
  const uniforms={heat:{value:1},hue:{value:col(tone)}};
  const m=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float radius;
void main(){
  vec4 v=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*v;
  gl_PointSize=clamp(900.*radius/max(.01,-v.z),2.,240.);
}`,
    fragmentShader:`uniform vec3 hue;
uniform float heat;
void main(){
  float r=2.*length(gl_PointCoord-.5);
  gl_FragColor=vec4(hue,heat*(.38*pow(max(0.,1.-r),3.)+.26*exp(-12.*r)));
}`});
  const a=new THREE.Points(g,m);a.name=name;parent.add(a);
  return v=>{a.visible=v>.001;uniforms.heat.value=v};
}


// A free jet follows a parabola after leaving the lip. Preserve both moving
// endpoints. The horizontal section contracts as the stream gains speed.
let curvedGeometry;
export function freeJet(parent,name,r,color=white){
  const a=new THREE.Vector3(),b=new THREE.Vector3();
  const U={a:{value:a},b:{value:b},radius:{value:r},heat:{value:col(color)},clock:{value:0}};
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,
    vertexShader:`uniform vec3 a,b;uniform float radius,clock;
varying float gleam;
void main(){
  float t=1.-uv.y;
  vec3 D=b-a;float drop=max(0.,a.y-b.y);
  float k=min(.82,drop/max(.04,drop+.11));
  vec3 center=mix(a,b,t)+vec3(0.,drop*k*t*(1.-t),0.);
  vec3 front=normalize(D+vec3(0.,drop*k*(1.-2.*t),0.));
  vec3 side=length(D.xz)<.001?vec3(1.,0.,0.):normalize(vec3(-D.z,0.,D.x));
  vec3 n=side*position.x+cross(front,side)*position.z;
  float w=radius*mix(1.11,.76,sqrt(t))*(1.+.042*sin(31.*t-26.*clock));
  gleam=.85+.18*sin(6.283*uv.x*3.+t*20.-clock*27.)+.19*abs(position.x);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(center+w*n,1.);
}`,
    fragmentShader:`uniform vec3 heat;varying float gleam;
void main(){gl_FragColor=vec4(1.,.18+heat.g*gleam,heat.b*gleam,1.);}`});
  const mesh=new THREE.Mesh(curvedGeometry??=new THREE.CylinderGeometry(1,1,1,10,16,true),m);
  mesh.name=name;mesh.frustumCulled=false;parent.add(mesh);
  return (from,to,v=1,time=0)=>{
    mesh.visible=v>.01;
    if(!mesh.visible)return;
    a.set(...xyz(from));b.set(...xyz(to));
    U.radius.value=r*v;U.clock.value=time;
  };
}


// Two inexpensive contact-shadow layers on the service floor and the
// raised platform. The geometry used by pedestrians is the shadow source.
// A whole bay uses one small texture, without per-lamp shadow render passes.
export function shopShadows(m,blocks,region,lo,hi){
  const [x,z,w,h]=region, W=Math.ceil(w*3),H=Math.ceil(h*3);
  const samples=new Uint8Array(W*H*4);
  const planes=[lo,hi];
  for(const [a,u,b,v,y,t] of blocks){
    for(let k=0;k<2;k++){
      const floor=planes[k];
      if(t<floor+.116||y>floor+1.1)continue;
      const d=Math.max(.22,Math.min(1.25,(t-floor)*.304));
      const first=Math.floor((a-x-d-1.4)*W/w),last=Math.ceil((b-x+d+1.4)*W/w);
      const r0=Math.floor((u-z-d-1.4)*H/h),r1=Math.ceil((v-z+d+1.4)*H/h);
      for(let j=Math.max(0,r0);j<Math.min(H,r1);j++){
        const q=z+(j+.5)*h/H,dq=Math.max(0,u+.19-q,q-v+.19);
        for(let i=Math.max(0,first);i<Math.min(W,last);i++){
          const s=x+(i+.5)*w/W,ds=Math.max(0,a+.184-s,s-b+.184);
          const r=Math.sqrt(ds*ds+dq*dq);
          const shade=Math.exp(-r*r*10)*.438+Math.exp(-r*r/(d*d))*.367;
          const idx=(j*W+i)*4+k;
          samples[idx]=Math.max(samples[idx],Math.floor(255*shade));
        }
      }
    }
  }
  const o=new THREE.DataTexture(samples,W,H,THREE.RGBAFormat);
  o.magFilter=THREE.LinearFilter;o.minFilter=THREE.LinearFilter;o.needsUpdate=true;
  m.userData.contact.value=o;
  m.userData.terrain.value.set(x,z,w,h);
  m.userData.levels.value.set(lo,hi);
}
