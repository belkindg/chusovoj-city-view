// Metric coordinates are packed into the existing UVs of the works ground mesh.
// This keeps the yards, rails, pavements and crossings in one draw call per cell.
import * as THREE from 'three';

const STRIDE = 8;
export const surfaceBand = { asphalt:1, dirt:2, path:3, slabs:4, wood:5, panel:6, edge:7 };

// At a deck the boards follow the rails even where the crossing is oblique.
// On both approaches use the original chainage, so slab joints never restart.
export function crossingFinish(target, triangle, road, section, i, j, stop, channel) {
  const uv = target.uv;
  if (channel) { uv.fill(0, uv.length-6); return; }
  const [x,,z] = stop ? stop.at : section.surface[i-1][2];
  const [u,v] = stop ? stop.rail : section.tangent((section.stations[i-1]+section.stations[i])*.5);
  const band = stop ? (road.kind === 'path' ? surfaceBand.wood : surfaceBand.panel)
    : j===1 || j===4 ? surfaceBand.edge : road.band;
  const scale = stop ? 1 : 2/road.width;
  for (let n=0,k=uv.length-6; n<3; n++) {
    const dx=triangle[n][0]-x, dz=triangle[n][2]-z;
    uv[k++]=band*STRIDE + (u*dz-v*dx)*scale;
    uv[k++]=(stop ? 0 : section.stations[i-1]) + u*dx + v*dz;
  }
}

export function surfaceUV(band, half, q0, q1, s0, s1) {
  const offset = STRIDE * (Math.max(Math.abs(q0),Math.abs(q1))>half+.01 ? surfaceBand.edge : band);
  const a=offset+q0/half,b=offset+q1/half;
  return [[a,s0],[b,s0],[b,s1],[a,s1]];
}

// A single tile of uncorrelated grains. Mipmaps make the granular surface
// converge to the original colour in overhead views.
function grains() {
  const bytes = new Uint8Array(256*256);
  let state = 4711;
  for (let k = 0; k < bytes.length; k++) {
    state = (Math.imul(1664525,state) + 1013904223) >>> 0;
    bytes[k] = state >>> 24;
  }
  const tex = new THREE.DataTexture(bytes,256,256,THREE.RedFormat);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.generateMipmaps=true;
  tex.minFilter=THREE.LinearMipMapLinearFilter;
  tex.magFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

const vertex = 'varying vec4 yardCoord;\n';
const grain = `
uniform sampler2D yardGrain;
float sampleYard(vec2 p) {return texture2D(yardGrain,p/256.).r-.5;}
float yardLine(float d, float width, float px) {
  return (1.-smoothstep(width*.5,width+px,abs(d)))*min(1.,width/max(px,.0001));
}
float seam(float v){return abs(fract(v+.5)-.5);}
vec3 surfacing(vec4 coord,vec3 base) {
  vec2 xy=coord.xy;
  float type=floor(coord.z/8.+.5);
  float u=coord.z-type*8., v=coord.w;
  float px=clamp(max(length(dFdx(xy)),length(dFdy(xy))),.0001,1.);
  float grit=sampleYard(xy*56.)*.76+sampleYard(xy*14.)*.39;
  float stain=sampleYard(xy*1.52)*.31+sampleYard(xy*.39)*.38;
  float rough=sampleYard(xy*6.75)*.3;
  float light=1.+grit*.49+rough*.36+stain*.52;
  if (type<.5) return base*(1.+grit*.75+stain*.49);
  if(type>=8.) {
    // Pooled rain marks on uneven aprons. The expansion joints run with
    // the workshop, independent of how the ground was triangulated.
    vec2 p=mat2(cos(v),-sin(v),sin(v),cos(v))*xy;
    float blotch=sampleYard(p*.113)+.89*stain+.31*rough;
    float patina=smoothstep(.13,.47,blotch);
    light+=.54*stain+.27*blotch-.41*patina;
    if(type==8.){
      vec2 t=p/vec2(3.0,1.6);
      float block=sampleYard(floor(t)+.5);
      float j=min(seam(t.x)*3.,seam(t.y)*1.6);
      light+=.31*block-.50*yardLine(j,.024,px)-.16*yardLine(j,.079,px);
      light-=.38*yardLine(length(vec2(seam(t.x)*3.-.29,seam(t.y)*1.6-.18)),.052,px);
      light+=sampleYard(p*29.)*.16;
      base+=vec3(.026,.011,.004)*patina;
    }else if(type==9.){
      float Y=p.x+rough*.034+stain*.11;
      float tire=seam(Y/3.7)*3.7;
      light-=.21*(1.-smoothstep(.045,.29,abs(tire-.93)))*(.82+blotch);
      light-=.54*yardLine(seam((p.y+.26*p.x+stain)/9.7)*9.7,.033,px)*smoothstep(-.22,.15,rough+stain);
      light+=.39*rough;
    }else if(type==10.){
      light+=.42*rough+.68*grit+.39*stain;
      base+=vec3(.038,.011,-.009)*smoothstep(.07,.31,stain+rough);
    }else{
      light+=.37*rough+stain*.32+.37*grit;
      base+=vec3(.038,.013,-.004)*patina;
    }
  }else if(type==7.) {
    light+=grit*.42+stain*.5+rough*.76;
  } else if(type<3.) {
    float dust=type==2.?1.:0.;
    float q=abs(u+.024*stain+sin(v*.32)*.021);
    float rut=1.-smoothstep(.04,.228,abs(q-.445)+rough*.17);
    float berm=smoothstep(.69,1.015,q+stain*.25+rough*.38);
    light+=(dust*.37-.14)*rut+stain*.39+rough*.28+grit*.17;
    light-=.16*berm;
    base=mix(base,vec3(.235,.192,.145),berm*.66);
    if(type==1.) {
      // Short broken transverse cracks, faded asphalt repairs and edge erosion.
      float offset=floor((v+7.)/14.);
      float start=offset*14.+sampleYard(vec2(offset,3.2))*8.;
      float fissure=v-start+stain*.58+rough*.36+u*.32;
      light-=yardLine(fissure,.024,px)*.66*smoothstep(-.26,.1,stain+u*.35);
      float repair=abs(v-start-3.+rough*.25)-.94;
      light-=.215*(1.-smoothstep(-.03,.025,repair))*(1.-smoothstep(.72,.97,abs(u-.3)+rough));
    }
  } else if(type==3.) {
    light+=stain*.61+rough*.63+grit*.14-.2*abs(u);
  } else if(type==4.) {
    float j=seam(v/1.53)*1.53;
    float f=floor(v/1.53);
    light+=sampleYard(vec2(f,4.))*.20;
    light-=.46*yardLine(j,.019,px)+.15*yardLine(j,.054,px);
    light-=smoothstep(.85,1.,abs(u))*.21;
  } else if(type==5.) {
    float seamDist=seam(u/.215)*.215;
    light+=sampleYard(vec2(floor(u/.215),4.))*.31+sampleYard(vec2(u*85.,v*2.4))*.33;
    light-=.65*yardLine(seamDist,.012,px);
    light-=.55*yardLine(length(vec2(seamDist-.105,seam(v/.86)*.86)),.025,px);
  } else {
    float panel=seam(v/1.46)*1.46;
    float outer=abs(abs(u)-1.93);
    light+=sampleYard(vec2(floor(v/1.46),floor(u)))*.17;
    light-=.63*yardLine(panel,.022,px)+.45*yardLine(outer,.021,px);
    light+=.3*yardLine(length(vec2(panel-.10,abs(abs(u)-.52))),.032,px);
    light-=.24*yardLine(seam((u+.32*v)/.103)*.103,.01,px);
  }
  return base*clamp(light,.26,1.68);
}
`;

export function yardMaterial(source) {
  const material=source.clone(), tile=grains();
  material.customProgramCacheKey=()=> 'chmz-works-ground-aprons';
  material.onBeforeCompile=s=>{
    s.uniforms.yardGrain={value:tile};
    s.vertexShader=vertex+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nyardCoord=vec4(position.xz,uv);');
    s.fragmentShader=vertex+grain+s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.rgb=surfacing(yardCoord,diffuseColor.rgb);');
  };
  return material;
}
