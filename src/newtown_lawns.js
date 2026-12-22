import {TextureLoader,Vector4} from 'three';
import cover from './newtown_verge.json';

// 1.5 m samples of the same path margins and tree shade as in Windows.
// R is uncovered ground, G is shelter from canopies and walls. Attached to
// the terrain alone, leaving road, steps, artificial turf and yard meshes intact.
export function lawnFinish(material) {
  if(typeof document==='undefined' || document.body?.classList.contains('software'))return;
  const snow=material.onBeforeCompile;
  const mask=new TextureLoader().load(cover.image);
  mask.flipY=false;
  material.customProgramCacheKey=()=>'mountain-slope-newtown';
  material.onBeforeCompile=shader=>{
    snow(shader);
    shader.uniforms.lawnBounds={value:new Vector4(...cover.rect)};
    shader.uniforms.lawnCover={value:mask};
    shader.vertexShader='varying vec2 lawnMetres;\n'+shader.vertexShader.replace(
      '#include <project_vertex>', 'lawnMetres = transformed.xz;\n#include <project_vertex>');
    shader.fragmentShader=`
      uniform vec4 lawnBounds;
      uniform sampler2D lawnCover;
      varying vec2 lawnMetres;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 coord=(lawnMetres-lawnBounds.xy)/lawnBounds.zw;
      float dist=length(cameraPosition.xz-lawnMetres);
      if(dist<900. && all(greaterThanEqual(coord,vec2(0.))) && all(lessThanEqual(coord,vec2(1.)))){
        vec2 cover=texture2D(lawnCover,coord).rg;
        if(cover.r+cover.g>.01){
          // Use the existing noise texture at two longer, nonparallel scales.
          vec2 uv=mat2(.84,.54,-.54,.84)*lawnMetres;
          float n=texture2D(map,uv*.0024).r*.60+texture2D(map,uv.yx*.00072).r*.4;
          float tone=smoothstep(.72,.95,n);
          vec3 turf=mix(vec3(.094,.164,.037),vec3(.265,.31,.099),tone);
          turf*=.73+.30*texture2D(map,lawnMetres/5.8).r;
          float weight=smoothstep(.08,.86,cover.r)*.87*(1.-smoothstep(220.,890.,dist));
          diffuseColor.rgb=mix(diffuseColor.rgb,turf,weight)*(1.-.46*cover.g);
        }
      }
    `);
  };
}
