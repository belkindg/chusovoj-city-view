import {T} from './kit.js';

// Небольшой экранный радиус для откосов, поручней и оснований предметов.
// При движении не пересчитываем затенение до остановки камеры.
export function rendererPass(renderer,scene,camera){
  const size=new T.Vector2();
  const world=new T.WebGLRenderTarget(1,1,{samples:Math.min(renderer.capabilities.maxSamples,4),
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),colorSpace:T.SRGBColorSpace});
  const uni={
    frame:{value:world.texture},zMap:{value:world.depthTexture},
    proj:{value:new T.Vector2()},pixel:{value:new T.Vector2()},range:{value:new T.Vector2(camera.near,camera.far)}
  };
  const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const mat=new T.ShaderMaterial({uniforms:uni,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 st;uniform sampler2D frame,zMap;
      uniform vec2 pixel,proj,range;
      vec3 pos(vec2 t){
        float z=texture2D(zMap,t).r;
        float l=range.x*range.y/(range.y-z*(range.y-range.x));
        return vec3((t*2.-1.)*proj,-1.)*l;
      }
      vec3 shorter(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
      float ao(vec3 p){
        vec2 a=vec2(pixel.x,0.),b=vec2(0.,pixel.y);
        vec3 dx=shorter(pos(st+a)-p,p-pos(st-a)),dy=shorter(pos(st+b)-p,p-pos(st-b));
        vec3 n=normalize(cross(dx,dy));
        float scale=-p.z*pixel.x*proj.x*2.;
        float len=clamp(.9/scale,6.,52.);
        float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))*6.283;
        vec2 d=vec2(cos(angle),sin(angle));
        float oc=0.;
        for(int i=0;i<18;i++){
          float f=(float(i)+.7)/18.;
          vec2 q=st+floor(d*(1.44+len*f*f)+.5)*pixel;
          vec3 off=pos(q)-p;
          float l=length(off);
          oc+=max(0.,(dot(off,n)-.002-scale*.137)/(l+.0001)-.086)*(1.-smoothstep(.12,1.64,l));
          d=mat2(-.73737,.67549,-.67549,-.73737)*d;
        }
        return clamp(oc*.164,0.,.65);
      }
      void main(){
        vec3 p=pos(st);
        vec3 c=texture2D(frame,st).rgb;
        if(p.z> -180.){
          float shade=ao(p)*(1.-smoothstep(86.,180.,-p.z));
          c*=1.-shade*vec3(1.,.976,.922);
        }
        vec2 v=st-.5;
        c*=1.055-.196*dot(v,v);
        c=pow(max(c,vec3(.0)),vec3(1.058));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
  let pending;
  return (moving=false)=>{
    clearTimeout(pending);
    if(moving){
      renderer.render(scene,camera);
      pending=setTimeout(()=>draw(),112);
    }else draw();
  };
  function draw(){
    renderer.getDrawingBufferSize(size);
    if(world.width!==size.x||world.height!==size.y)world.setSize(size.x,size.y);
    uni.pixel.value.set(1/size.x,1/size.y);
    const e=camera.projectionMatrix.elements;
    uni.proj.value.set(1/e[0],1/e[5]);
    renderer.setRenderTarget(world);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(screen,ortho);
  }
}