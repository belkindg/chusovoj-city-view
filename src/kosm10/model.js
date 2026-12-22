import {T,model,ground,pi} from './kit.js';
import {towers} from './house.js';
import {surface} from './site.js';
import {neighbors} from './neighbors.js';
import {horizon} from './horizon.js';
import {cars} from './cars.js';
import {groundwork} from './groundwork.js';
import {yard} from './yard.js';
import {vegetation} from './vegetation.js';
export function createBlock(){
  const m=model();
  m.tag('Двор');surface(m);groundwork(m);
  const faces=towers(m);
  yard(m);neighbors(m);cars(m);vegetation(m);horizon(m);
  return m.flush();
}
export function light(scene){
  scene.background=new T.Color('#c7d8df');
  scene.fog=new T.FogExp2('#d3dfe6',.00327);
  const ambient=new T.HemisphereLight('#e3eeff','#e8d9bb',1.345);
  const sun=new T.DirectionalLight('#fff1d7',2.94);
  sun.target.position.set(-234,3,1544);
  sun.position.copy(sun.target.position).add(new T.Vector3(-52,72,85));
  sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);
  Object.assign(sun.shadow.camera,{left:-66,right:66,top:66,bottom:-66,near:2,far:235});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.025;sun.shadow.bias=-.000052;sun.shadow.radius=2;
  const sky=new T.Mesh(new T.SphereGeometry(690,48,30),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir;
    float hash(vec2 p){return fract(sin(dot(p,vec2(57.21,117.33)))*12807.1);}
    float n(vec2 p){vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(b),hash(b+vec2(1.,0.)),f.x),mix(hash(b+vec2(0.,1.)),hash(b+1.),f.x),f.y);}
    void main(){vec3 v=normalize(dir);float h=max(0.,v.y);vec2 p=v.xz/(h+.045)*2.2;
     float cloud=smoothstep(.47,.82,.52*n(p)+.26*n(p*2.5)+.15*n(p*6.)+.07*n(p*17.))*smoothstep(0.,.3,h);
     vec3 c=mix(vec3(.72,.8,.83),vec3(.138,.337,.64),pow(h,.53));
     gl_FragColor=vec4(mix(c,vec3(1.,.99,.938),cloud*.81),1.);
     #include <colorspace_fragment>
    }`
  }));
  sky.position.copy(sun.target.position);
  scene.add(sky,ambient,sun,sun.target);
  return sun;
}