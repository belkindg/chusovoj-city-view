import * as T from 'three';

// Внешняя плоскость стекла полупрозрачна. За ней остаются рамы и дверь в квартиру.
export const glaze=new T.ShaderMaterial({
  name:'kosm10-glazing',
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:'varying vec3 ray; varying vec3 tint; varying vec2 st; varying vec3 N; void main(){mat4 transform=modelMatrix*instanceMatrix;vec4 p=transform*vec4(position,1.);ray=p.xyz-cameraPosition;N=normalize(mat3(transform)*normal);st=uv;tint=instanceColor;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`
  varying vec3 ray;varying vec3 tint;varying vec3 N;varying vec2 st;
  float hash(float v){return fract(sin(v)*1057.15);}
  void main(){
    vec3 d=normalize(ray),v=reflect(d,N);float h=abs(dot(d,N));
    float s=atan(v.z,v.x)*6.7;float skyline=.016+.098*hash(floor(s));
    float fac=smoothstep(skyline-.02,skyline+.012,v.y);
    float pt=step(.51,fract(s*6.))*step(.54,fract(v.y*23.));
    vec3 clouds=mix(vec3(.564,.663,.708),vec3(.13,.265,.461),smoothstep(-.04,.69,v.y));
    vec3 town=mix(vec3(.092,.111,.091),vec3(.226,.203,.171)-pt*.089,smoothstep(-.13,.09,v.y));
    vec3 refl=mix(town,clouds,fac);
    float rim=smoothstep(.0,.07,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
    gl_FragColor=vec4(refl*tint*(.74+.26*rim),.18+.35*fac+.38*pow(1.-h,3.));
    #include <colorspace_fragment>
  }`
});
