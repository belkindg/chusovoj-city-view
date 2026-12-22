import * as THREE from 'three';
import {H,soffit,pitch} from './house-plan.mjs';
import {base,origin,C,S} from './plan.js';
// Finite window reveals and shaded eaves in this particular house. The sky
// light falls off towards the corners, under the shed bench and under the
// balcony. Keep the real directional shadow map for the cast shadows.
const helpers=String.raw`
varying vec3 gLocal;
float reveal(vec3 p,vec3 n,vec3 source,float radius){
 vec3 v=source-p;
 float k=radius*radius/(radius*radius+dot(v,v));
 return k*(.42+.58*max(0.,dot(n,normalize(v))));
}
float wallCorner(float d,float normalAxis) {
 return mix(.508,1.,smoothstep(0.,.39,d))+(1.-smoothstep(0.,.39,d))*.492*normalAxis*normalAxis;
}
vec3 gardenLight(vec3 p,vec3 n) {
 float x=p.x,y=p.y,z=p.z;
 float a=.99+.17*dot(n,vec3(-.674,.2,.69))+.045*n.y;
 vec3 fill=vec3(.99,1.025,1.074)*a;
 bool mainFoot=abs(x)<3.715&&abs(z)<2.234;
 bool porch=x< ${H.west-.02}&&x> -3.70&&z>=2.234&&z<3.79;
 if(y<2.922&&(mainFoot||porch)){
   float wallZ=x< ${H.west}?min(abs(z-.67)-.045,min(3.68-z,z+2.18)):2.18-abs(z);
   float wallX=min(3.665-abs(x),min(abs(x-${"("+H.west+")"}),abs(x-${H.east}))-.044);
   float ao=wallCorner(wallX,n.x)*wallCorner(wallZ,n.z)*wallCorner(min(y-.67,2.828-y),n.y);
   float g=.0;
   if(x< ${H.west}){
    if(z<.671){
     g=2.83*reveal(p,n,vec3(-3.569,1.91,-1.11),.929)+.456*reveal(p,n,vec3(-3.301,2.548,.4),1.);
     ao*=1.-.33*(1.-smoothstep(.1,.63,y-.67));
     ao*=1.-.53*(1.-smoothstep(-2.12,-1.52,z))*(1.-smoothstep(1.08,1.41,y));
    }else{
     g=1.55*reveal(p,n,vec3(-3.425,2.142,2.412),1.398)+1.12*reveal(p,n,vec3(${H.porchCenter},2.09,3.455),1.423);
    }
   }else if(x<${H.east}){
    g=1.76*reveal(p,n,vec3(-.014,2.181,-1.922),1.659)+.68*reveal(p,n,vec3(${H.west+.3},1.523,1.305),1.189);
   }else{
    g=1.54*reveal(p,n,vec3(2.565,2.244,-1.955),1.494)+1.18*reveal(p,n,vec3(3.476,2.167,-.335),1.287);
    // The closed stair string and solid parts of the pierced balustrade
    // shade the narrow wall visible through the diamond cuts in photo 129.
    float underRail=smoothstep(${H.flight.outer+.021},${H.stop-.044},z)*smoothstep(${H.flight.head-.144},${H.flight.head+.087},x);
    float tread=${H.floor}+(${H.flight.foot}-x)*${H.flight.rise/(H.flight.foot-H.flight.head)};
    ao*=1.-underRail*(.83-.36*smoothstep(${H.flight.foot-.07},${H.inner},x))*(1.-smoothstep(.675,1.34,y-tread));
   }
   fill=(vec3(.486,.464,.433)+g*vec3(.904,.973,1.038))*ao;
   if(x< -1.91&&z<.67){
     float lamp=reveal(p,n,vec3(-3.32,2.617,.399),.331);
     float spill=reveal(p,n,vec3(-3.04,1.09,.496),.419);
     fill=(vec3(.247,.217,.207)+vec3(.931,1.059,1.219)*g+lamp*vec3(7.8,4.539,1.85)+spill*vec3(1.055,.711,.458))*ao;
     if(y>1.09&&abs(x+2.546)<.212&&abs(z+.195)<.349)fill*=vec3(1.16,1.239,1.394);
     if(y>1.824&&abs(x+2.197)<.224&&abs(z+.082)<.348)fill*=1.34;
   }else if(x> -1.92&&x<1.197){
     float backlit=1.-.48*smoothstep(1.488,2.152,-z);
     fill*=backlit*(1.-.217*(1.-smoothstep(.687,1.377,y)));
   }else if(x>1.198){
     fill*=1.-.269*smoothstep(1.667,2.118,-z);
     if(z>1.504&&y<2.551&&x<1.99)fill*=1.-.59*smoothstep(1.536,2.178,z);
   }else if(x< -1.91&&z>=.674){
     fill*=vec3(.804,.817,.801);
   }
 }
 else if(y>=2.922&&mainFoot&&(z> -1.326||x<${H.landing.balLeft}||x>${H.east})){
   float g=1.59*reveal(p,n,vec3(-.25,4.41,1.922),1.294)+1.48*reveal(p,n,vec3(-.63,4.287,-1.066),1.242);
   float ao=wallCorner(min(2.18-z,z+1.295),n.z)*wallCorner(y-3.,n.y);
   if(x>${H.west}&&x<${H.east}&&z>${H.landing.back}){
    float high=${H.landing.flat}-max(0.,-x${H.landing.seam})*${pitch};
    ao*=wallCorner(min(${H.east-.05}-x,x+${-H.landing.roomSide}),n.x)*wallCorner(high-y,n.y);
    float aroundSofa=1.-.38*(1.-smoothstep(-1.819,-1.064,x))*(1.-smoothstep(3.41,4.14,y));
    float windowShade=1.-.37*smoothstep(1.854,2.124,z)-.32*(1.-smoothstep(-1.292,-.915,z));
    float highLight=1.+.29*smoothstep(4.474,5.211,y);
    ao*=aroundSofa*windowShade*highLight;
    fill=(vec3(.424,.393,.363)+g*vec3(1.25,1.283,1.39))*ao;
   }else if(x>${H.east}&&z>${H.mezzanine.wall}){
    float v=1.46*reveal(p,n,vec3(1.057,4.115,1.683),.895)+.31*reveal(p,n,vec3(3.16,2.79,1.676),1.042);
    fill=(vec3(.65,.612,.55)+v*vec3(.73,.805,.864))*wallCorner(y-3.,n.y)*wallCorner(${soffit(0)}-${pitch}*x-y,n.y);
   }else{
    float v=x>0.?reveal(p,n,vec3(1.60,4.177,.952),.882):reveal(p,n,vec3(-1.21,3.865,-1.881),.953);
    float roofLight=x>0.?reveal(p,n,vec3(1.797,4.371,.153),.837):reveal(p,n,vec3(-2.339,3.874,-1.01),.957);
    fill=(vec3(.34,.33,.318)+v*vec3(.962,.975,1.056)+roofLight*vec3(.71,.828,1.001))*wallCorner(y-3.,n.y);
   }
 }
 else if(x>2.999&&x<6.788&&z< -15.891&&z> -18.433&&y<2.658+.158*(z+15.84)){
   float g=1.72*reveal(p,n,vec3(3.768,1.335,-15.94),1.31)+1.34*reveal(p,n,vec3(4.879,2.044,-16.089),1.191);
   float ao=wallCorner(min(x-3.032,6.769-x),n.x)*wallCorner(min(-15.928-z,z+18.378),n.z)*wallCorner(y-.155,n.y);
   fill=ao*(.622*vec3(.93,.841,.775)+g*vec3(.84,.912,.985));
 }
 else if(y>0.14&&y<3.08&&abs(x)<4.185&&abs(z)<2.712){
   float s=clamp((y-1.93)/1.16,0.,1.);
   fill*=1.-.355*s*s*smoothstep(3.53,3.91,abs(x));
   fill*=mix(.631,1.,smoothstep(.169,.726,y));
 }
 // Граница выгоревшей краски под балконом и более жёлтой под коньком.
 if(z< -2.263&&z> -2.453&&y>1.315&&abs(x)<3.81){
   fill*=mix(1.22,1.68,smoothstep(2.71,2.91,y));
   float ochre=smoothstep(4.77,4.93,y)*(1.-smoothstep(1.17,1.25,abs(x+.08)));
   fill*=mix(vec3(1.),vec3(.97,.745,.241),ochre);
 }
 if(z>2.25&&z<2.46&&y>1.33&&y<2.82&&x> -1.90&&x<3.793)fill*=.832;
 if(y>1.323&&abs(z)<2.34&&x>3.78&&x<3.902)fill*=vec3(1.19,1.184,1.216);
 if(y>2.61&&abs(x)<4.28&&abs(z)<2.8)fill*=1.+.48*smoothstep(.07,.63,n.y)*smoothstep(-.075,.006,y+abs(x)*.857143-6.38);
 if(y>2.95&&z< -1.301&&z> -2.424&&x>${H.landing.balLeft}&&x<${H.east})fill*=.927-.278*smoothstep(-2.321,-1.301,z);
 if(z>=-15.94&&z< -15.25&&x>2.921&&x<6.921&&y<2.656+.158*(z+15.84))fill*=1.-.47*smoothstep(1.742,2.658,y);
 if(y<.55)fill*=.845+.155*smoothstep(.07,.553,y);
 // Curved tanks and enamelware pick up a strip of cooler skylight.
 return fill;
}
`;
// У занавески освещена именно часть против стекла. За стеной и под
// подоконником та же ткань темнее. Снаружи видна отражённая часть неба.
const clothLight=String.raw`
vec3 eye=gAxes*(cameraPosition-gOrigin);
vec3 pt=gLocal;
vec2 r;
if(pt.y>2.91){
 if(pt.z>1.)r=abs(pt.xy-vec2(-.25,4.34))-vec2(.518,.478);
 else r=abs(pt.xy-vec2(-.63,4.298))-vec2(.499,.465);
}else if(pt.x>3.27)r=abs(pt.zy-vec2(-.33,2.125))-vec2(.574,.493);
else if(pt.x< -3.29&&pt.z<3.49)r=abs(pt.zy-vec2(2.45,2.012))-vec2(.726,.541);
else if(pt.z>2.21)r=abs(pt.xy-vec2(-2.85,2.012))-vec2(.572,.542);
else r=abs(pt.xy-vec2(pt.x>1.3?2.52:-.03,2.124))-vec2(.567,.487);
float b=1.-smoothstep(-.14,.12,max(r.x,r.y));
float fold=1.-abs(dot(normal,normalize(vViewPosition)));
float edge=1.-exp(-3.1*fold);
float outer=max(abs(eye.x)-3.73,max(eye.z-(eye.x< -1.925?3.75:2.281),(pt.y>2.91?-1.319:-2.247)-eye.z));
float inside=1.-smoothstep(-.06,.107,outer);
float pattern=smoothstep(.58,.93,diffuseColor.a);
float level=(.264+.18*pattern)*(1.-edge*.48);
vec3 fromRoom=vec3(.856,.936,1.)*(level+b*(1.16-.46*edge))*(.606+.56*vColor.r);
vec3 fromStreet=vec3(.458,.486,.479)*(.211+pattern*.56+.136*edge);
outgoingLight=mix(fromStreet,fromRoom,inside);
diffuseColor.a=clamp(diffuseColor.a*(.772+.153*inside)+.13*pattern+.127*edge,.29,.944);
`;
const glassLight=String.raw`
vec3 eye=gAxes*(cameraPosition-gOrigin);
float outer=max(abs(eye.x)-3.73,max(eye.z-(eye.x< -1.925?3.75:2.281),(gLocal.y>2.91?-1.319:-2.247)-eye.z));
float outside=smoothstep(-.04,.08,outer);
vec3 dir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
float sky=smoothstep(-.251,.19,dir.y);
vec3 reflectance=mix(vec3(.046,.078,.052),vec3(.276,.391,.511),sky);
float angle=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
outgoingLight=mix(vec3(.866,.948,1.018),reflectance,outside);
diffuseColor.a=.273+.21*outside+.226*angle;
`;
// Share the actual room, window and curtain formulas with the desktop shaders.
export {helpers,clothLight,glassLight};
export function daylight(materials){
 const axes=new THREE.Matrix3().set(C,0,-S,0,1,0,S,0,C),o=new THREE.Vector3(origin[0],base,origin[1]);
 for(let [key,m] of Object.entries(materials)){
  m.userData.plotFinish=key;
  const cloth=key==='upperLace'||key==='houseLace',pane=key==='houseGlass';
  if(m.isMeshBasicMaterial||m.transparent&&!cloth&&!pane||m.alphaTest>0)continue;
  m.userData.plotLight=cloth?'lace':pane?'glass':'room';
  const old=m.onBeforeCompile,oldKey=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>oldKey+'-plot-daylight'+(cloth?'fabric':pane?'pane':'');
  m.onBeforeCompile=function(shader,render){
   old.call(this,shader,render);
   shader.uniforms.gOrigin={value:o};shader.uniforms.gAxes={value:axes};
   shader.vertexShader='uniform vec3 gOrigin;\nuniform mat3 gAxes;\nvarying vec3 gLocal;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngLocal=gAxes*((modelMatrix*vec4(transformed,1.)).xyz-gOrigin);');
   shader.fragmentShader='uniform vec3 gOrigin;\nuniform mat3 gAxes;\n'+helpers+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
    'vec3 glocalNormal=gAxes*inverseTransformDirection(normal,viewMatrix);',
    cloth?clothLight:pane?glassLight:'outgoingLight*=gardenLight(gLocal,glocalNormal);',
    '#include <opaque_fragment>'].join('\n'));
  }
 }
}
