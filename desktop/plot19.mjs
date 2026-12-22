// Use the room-specific lighting written for the garden model. Its
// positions and falloff factors come from the same survey as the house.
import {helpers,clothLight,glassLight} from '../src/garden19/daylight.js';
import {C,S,base,origin} from '../src/garden19/plan.js';
import {writeFile} from 'node:fs/promises';

function hlsl(s) {
  return s.replace('varying vec3 gLocal;', '')
    .replace('vec3 eye=gAxes*(cameraPosition-gOrigin);', '')
    .replace('inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix)', 'reflect(-vViewPosition,normal)')
    .replaceAll('vec3(1.)','vec3(1.,1.,1.)')
    .replaceAll('vec3','float3').replaceAll('vec2','float2').replaceAll('mix(','lerp(')
    .replaceAll('1.-abs(dot(normal,normalize(vViewPosition)))','1.-saturate(abs(dot(normal,vViewPosition)))');
}
const code=`
float3 plotAxes(float3 a) {
 return float3(a.x*(${C})-a.z*${S}, a.y, a.z*(${C})+a.x*${S});
}
float3 plotLocal(float3 p) {
 return plotAxes(p-float3(${origin[0]},${base},${origin[1]}));
}
${hlsl(helpers)}
float4 plotWindow(float3 gLocal,float3 eye,float3 normal,float3 vViewPosition,float4 diffuseColor,float3 vColor) {
 float3 outgoingLight;
 if((flags&4096)!=0){
   ${hlsl(clothLight)}
   if(roomEye.w>0.){
     float u=pt.y<2.93 && abs(pt.x)>3.42 && abs(pt.z)<3.47 ? pt.z:pt.x;
     float ripple=.5+.5*cos(42.*u+.85*sin(9.*u+pt.y*1.5)+2.5*pt.y);
     float folds=saturate(.31*edge+.39*ripple+.38*(1.-vColor.r));
     // Light from the garden shows through the open weave, especially
     // on the veranda. The denser embroidery scatters more of that light.
     bool upper=pt.y>2.93;
     bool porch=!upper&&pt.x< -1.91&&pt.z>.67;
     float drift=.5+.5*sin(7.1*u+2.*pt.y+.71*ripple);
     float scatter=exp2(-max(0.,max(r.x,r.y))*(upper?7.5:10.));
     float glow=(b*.796+.204*scatter)*(1.-folds*.471);
     float3 net=float3(.80,.913,1.)*(.133+.142*pattern+.065*ripple)*(1.-.73*folds)*farFog.z;
     net+=float3(.80,.967,1.174)*glow*(upper?1.61:porch?1.10:1.32)*(.87+.49*pattern+.076*drift);
     // The gathered sides still see light from the room. Their narrow
     // hems hang in front of the timber below the actual window opening.
     if(upper)net+=float3(.181,.215,.272)*(1.-b)*(.66+.47*drift-.39*folds);
     outgoingLight=lerp(outgoingLight,net,roomEye.w);
     float threads=diffuseColor.a*.41+.303*pattern+.074+.239*folds+(upper?.166:porch?-.047:.026);
     diffuseColor.a=lerp(diffuseColor.a,saturate(threads),roomEye.w);
   }
 }else{
   ${hlsl(glassLight)}
   if(roomEye.w>0.){
     float3 skyTint=lerp(float3(.78,.902,.963),float3(.91,.97,1.),smoothstep(-.38,.33,-vViewPosition.y));
     outgoingLight=lerp(outgoingLight,skyTint,roomEye.w);
     float diffusion=gLocal.y>2.93?.459:gLocal.x< -1.91?.26:.408;
     diffuseColor.a=lerp(diffuseColor.a,diffusion+.218*angle,roomEye.w);
   }
 }
 return float4(pow(saturate(outgoingLight),1./2.2),diffuseColor.a);
}
`;
if(/\bgAxes\b|\bviewMatrix\b|\bvarying\b/.test(code))throw Error('Unconverted garden shader');
await writeFile(new URL('../.build/dec19-desktop/plot19.inc',import.meta.url), 'R"plot19('+code+')plot19"\n');
