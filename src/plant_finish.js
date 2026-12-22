import * as THREE from 'three';

// Existing UV buffer of the works. Other objects in the same mesh use 0..1.
// Local metric coordinates keep courses aligned where a door cuts through a bay.
const stride = 2048;
const band = { brick:1, silicate:2, sheet:3, plaster:4, concrete:5, roof:6, glass:7, pavement:8 };
export function metric(kind, u, h) {
  return [(band[kind] || 4) * stride + u, h];
}
export function cladding(kind, u0, u1, low, high, bottom = low, top = high) {
  return [metric(kind,u0,low), metric(kind,u1,bottom), metric(kind,u1,high), metric(kind,u0,top)];
}

// R and G are independent grains, B is the relief of alternating courses,
// A contains rolled sheet with a folded joint. All four channels are mipmapped.
function worksTile() {
  const w=512, a=new Uint8Array(w*w*4);
  let n=32124;
  function rand() {
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return n>>>24;
  }
  const bricks=Uint8Array.from({length:32*64},rand);
  for(let y=0,i=0;y<w;y++) for(let x=0;x<w;x++){
    const row=y>>4, xx=(x+(row&1)*16)&511, u=xx&31,v=y&15;
    const br=bricks[(row<<4)+(xx>>5)];
    const noise=rand();
    a[i++]=noise;
    a[i++]=rand();
    const bed = v===0||v===1||u===0;
    const body = 148 + (br-128)*.31 + (noise-128)*.13;
    a[i++]=bed ? (v===1?108:202)+(noise>>3) : v===2||u===1 ? body-24 : v===15 ? body+17 : body;
    const stripe=x&127,rib=x&15;
    a[i++]=stripe<2?57:stripe===2?219:rib===1?101:rib<=3?143:rib===4?194:rib===5?172:151;
  }
  const tex=new THREE.DataTexture(a,w,w,THREE.RGBAFormat);
  tex.generateMipmaps=true;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.anisotropy=2;
  tex.needsUpdate=true;
  return tex;
}


const common='varying vec2 worksUv;\n';
const fragment=`
uniform sampler2D worksTex;
vec2 grainAt(vec2 p){return texture2D(worksTex,p/512.).rg-.5;}
float joint(float t, float width, float pix) {
  float d=abs(fract(t+.5)-.5);
  return (1.-smoothstep(.3*width, width+.5*pix,d))*clamp(2.*width/max(.0001,pix),0.,1.);
}
vec3 finishWorks(vec3 c){
  float kind=floor(worksUv.x/2048.+.5);
  if(kind<.5)return c;
  vec2 p=worksUv-vec2(kind*2048.,0.);
  float px=max(length(dFdx(p)),length(dFdy(p)));
  vec2 speck=grainAt(p*35.4);
  vec2 grain=grainAt(p*6.3);
  vec2 coarse=grainAt(p*vec2(.51,.39));
  float tone=1.+speck.x*.23+grain.x*.14+coarse.x*.13;
  vec3 tint=vec3(1.);
  if(kind<5.5){
    // Rain paths, dark plinths and occasional lime residue over a local coat.
    float streak=grainAt(p*vec2(8.2,.19)).g;
    float runoff=max(0.,grainAt(p*vec2(1.73,.093)).r+streak*.54+speck.x*.11-.14);
    float dust=1.-smoothstep(.17,2.35,p.y+coarse.y*.43+grain.x*.36);
    tone-=.23*dust+runoff*.40;
    tint+=vec3(.034,.007,-.049)*dust;
    if(kind<2.5){
      float brick=texture2D(worksTex,p/vec2(4.16,2.464)).b-.59;
      float bloom=smoothstep(.23,.59,grain.y*.5+coarse.y+streak*.32+speck.y*.32);
      tone+=brick*(kind<1.5?1.24:.84)+grain.x*.14;
      tint+=vec3(.01,.23,.35)*bloom;
      tone+=.15*bloom;
    }else if(kind<3.5){
      float rib=texture2D(worksTex,p/vec2(4.2,6.)).a-.59;
      float stain=max(0.,grain.y*.34+streak*.72+coarse.x*.72-.19);
      tone+=rib*1.02+streak*.21-.12*joint(p.y/3.1,.01,px/3.1);
      tint+=vec3(.36,-.27,-.52)*stain;
    }else{
      tone+=grain.y*.15+coarse.y*.13;
      float peel=smoothstep(.40,.64,grain.x*.68+coarse.g+streak*.47+speck.g*.31);
      tone-=peel*.24;
      tint+=vec3(.09,-.01,-.08)*peel;
    }
  }else if(kind<6.5){
    vec2 tile=floor(p*vec2(1.04,.47));
    vec2 block=grainAt(tile+.5);
    float water=grainAt(p*vec2(2.55,.18)).g;
    tone+=water*.27+block.x*.18+coarse.g*.29;
    tone-=.23*joint(p.x*1.04,.017,px*1.04)+.14*joint(p.y*.47,.007,px*.47);
    tint+=vec3(.27,.066,-.16)*max(0.,block.y+water*.68+grain.x*.44-.15);
  }else if(kind<7.5){
    float grit=grainAt(p*vec2(10.,1.2)).r;
    tone+=.35*grit+.39*coarse.x;
    tint+=vec3(-.045,.01,.042);
  }else{
    tone+=grain.g*.23+coarse.g*.26+speck.g*.38;
    tone-=.40*(joint(p.x/3.,.007,px/3.)+joint(p.y/1.65,.009,px/1.65));
    tone+=grainAt(floor(p/vec2(3.,1.65))+.5).r*.15;
  }
  return c*clamp(tone,.28,1.6)*tint;
}
`;

export function worksMaterial(){
  const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const map=worksTile();
  material.customProgramCacheKey=()=> 'chmz-workshop-surfaces-1';
  material.onBeforeCompile=shader=>{
    shader.uniforms.worksTex={value:map};
    shader.vertexShader=common+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nworksUv=uv;');
    shader.fragmentShader=common+fragment+shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.rgb=finishWorks(diffuseColor.rgb);');
  };
  return material;
}
