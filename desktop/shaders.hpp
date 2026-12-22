#pragma once
// World-space +X east, +Y up, +Z south. Infinite reversed-Z perspective
// keeps fine sidewalk and roof offsets stable without a short far plane.
static const char* worldShader=R"shader(
cbuffer View : register(b0) {
 float4 eyeTime;
 float4 rightX;
 float4 upY;
 float4 aheadNear;
 float4 sunSnow;
 float4 farFog;
 float4 lightX;
 float4 lightY;
 float4 lightZ;
 float4 focus;
 float4 mirrorCenter;
 float4 mirrorScale;
 float4 roomEye;
 float4 verge;
 float4 outdoor;
};
cbuffer Surface : register(b1) {
 uint flags;
 uint tex;
 uint level;
 uint reserved;
};
cbuffer Motion : register(b2) { float4 poses[768]; };
cbuffer Steam : register(b3) { float4 clouds[3072]; };
Texture2D paint : register(t0);
Texture2D<float> depths : register(t1);
Texture2D reflection : register(t2);
SamplerState clamped : register(s0);
SamplerState tiled : register(s1);
SamplerComparisonState pcf : register(s2);
SamplerState mirrored : register(s3);
struct Incoming {
 float3 p : POSITION;
 float4 c : COLOR;
 float4 n : NORMAL;
 float2 uv : TEXCOORD0;
};
struct Foliage {
 float3 p:POSITION;
 float4 n:NORMAL;
 float4 xyzh:INSTANCE0;
 float4 tint:INSTANCE1;
};
struct Varying {
 float4 p:SV_POSITION;
 float3 world:TEXCOORD0;
 float4 c:COLOR;
 float3 n:NORMAL;
 float2 uv:TEXCOORD1;
 nointerpolation uint material:TEXCOORD2;
};
float4 camera(float3 w) {
 float3 d=w-eyeTime.xyz;
 return float4(dot(d,rightX.xyz)*rightX.w,dot(d,upY.xyz)*upY.w,aheadNear.w,dot(d,aheadNear.xyz));
}
float3 shadowPoint(float3 w){
 float3 d=w-focus.xyz;
 return float3(dot(d,lightX.xyz)*lightX.w,dot(d,lightY.xyz)*lightY.w,.5-dot(d,lightZ.xyz)*lightZ.w);
}
Incoming animateRide(Incoming v){
  uint id=((flags>>24)-1)*3;
  float3x4 m=float3x4(poses[id],poses[id+1],poses[id+2]);
  v.p=mul(m,float4(v.p,1));
  v.n.xyz=mul(m,float4(v.n.xyz,0));
  return v;
}
Varying sceneVS(Incoming v){
 Varying o;o.world=v.p;o.p=camera(v.p);o.n=v.n.xyz;o.c=v.c;o.uv=v.uv;
 o.material=(uint)round(max(0,v.n.w)*127);
 return o;
}
Varying movingVS(Incoming v){return sceneVS(animateRide(v));}
cbuffer Coach : register(b5) { float4 coachX,coachY,coachZ,placard; };
Varying coachVS(Incoming v){
  float3x4 m=float3x4(coachX,coachY,coachZ);
  v.p=mul(m,float4(v.p,1));
  v.n.xyz=mul(m,float4(v.n.xyz,0));
  v.uv.y+=placard.x;
  return sceneVS(v);
}
float4 movingDepth(Incoming v):SV_POSITION{
 return float4(shadowPoint(animateRide(v).p),1);
}
float4 modelDepth(Incoming v):SV_POSITION{
 return float4(shadowPoint(v.p),1);
}
Varying treeVS(Foliage v){
 Varying o;
 int k=(int)round(v.tint.a*255);
 float h=v.xyzh.w;
 bool spruce=k==1, shrub=k==6, pine=k==3, poplar=k==4, birch=k==2;
 float radius=spruce?.226:(poplar?.189:(shrub?.51:(birch?.22:(pine?.28:.328))));
 float top=shrub?.48:(pine?.76:(spruce?.54:.614));
 float halfY=shrub?.48:(pine?.285:(spruce?.515:.435));
 float seed=frac(v.xyzh.x*.1377+v.xyzh.z*.614);
 radius*=.87+.23*seed;
 int type=(int)v.n.w;
 float3 a=v.p;
 float3 col=v.tint.rgb;
 o.n=v.n.xyz;o.uv=a.xy;
 if(type==0){
    a.xz*=shrub?0:(pine?.012:.008);
    a.y*=top;
    col=birch?float3(.86,.85,.8):(pine?float3(.45,.34,.23):float3(.35,.272,.207));
 }else if(type==3){
    float3 across=float3(rightX.x,0,rightX.z);
    float3 vertical=normalize(lerp(float3(0,1,0),upY.xyz,saturate(abs(aheadNear.y))));
    float wide=spruce?1-a.y*.91:1;
    o.n=normalize(float3(.16,.68,-.2)+across*a.x*.52+float3(0,a.y*.27,0));
    col=lerp(col,float3(.255,.38,.277),.57)*(.825+.078*a.y);
    a=across*a.x*radius*wide+vertical*a.y*halfY+float3(0,top,0);
 }else{
    if(type==2){
      a*=.68; a.x+=seed>.5?.56:-.56; a.z+=(seed-.50)*.87;
      a.y+=spruce?.31:-.138;
      col*=1.04;
    }
    if(spruce){a.xz*=saturate(.57-.70*a.y);a.y=type==2?a.y-.05:a.y;}
    col*=.875-.036*seed;
    a.xz*=radius;a.y=top+halfY*a.y;
 }
 o.world=v.xyzh.xyz+h*a;o.p=camera(o.world);
 o.c=float4(col*(.93+.14*seed),1);
 o.material=32;
 return o;
}
float4 treeDepth(Foliage v):SV_POSITION{
 return float4(shadowPoint(treeVS(v).world),1);
}
float random(float2 v){
 float3 p=frac(float3(v,v.x)*float3(.1031,.103,.0973));
 p+=dot(p,p.yzx+19.19);return frac((p.x+p.y)*p.z);
}
float noise(float2 p){
 float2 i=floor(p), f=frac(p); f=f*f*(3-2*f);
 return lerp(lerp(random(i),random(i+float2(1,0)),f.x),
             lerp(random(i+float2(0,1)),random(i+1),f.x),f.y);
}
float3 horizon(float3 dir) {
 float warm=saturate(dot(dir,sunSnow.xyz));
 return lerp(float3(.766,.843,.866),float3(.964,.899,.786),warm*warm*warm);
}
float3 air(float3 c,float3 dir,float d){
 float depth= d*farFog.x;
 float f=1-exp2(-depth*(.78+depth*.85));
 f=max(f,smoothstep(.78,1,d*farFog.y));
 return lerp(c,horizon(dir),saturate(f));
}
float shadow(float3 world,float3 normal){
 if(focus.w==0)return 1;
 float3 v=shadowPoint(world+normal*focus.w);
 float cutoff=saturate((1-max(abs(v.x),abs(v.y)))*6);
 if(cutoff<.01 || v.z>.997 ||v.z<.003)return 1;
 float2 q=v.xy*float2(.5,-.5)+.5;
 float z=v.z-.00022;
 float light=depths.SampleCmpLevelZero(pcf,q,z);
 [branch] if(outdoor.x>0.){
   float2 r=float2(.409,.842)*outdoor.y;
   float2 t=float2(-r.y,r.x);
   float sum=depths.SampleCmpLevelZero(pcf,q+r,z)+depths.SampleCmpLevelZero(pcf,q-r,z)
            +depths.SampleCmpLevelZero(pcf,q+t,z)+depths.SampleCmpLevelZero(pcf,q-t,z);
   light=lerp(light,sum*.25,outdoor.x*.74);
 }
 return lerp(1,light,cutoff);
}
)shader"
#include "../.build/dec19-desktop/plot19.inc"
#include "newtown_foliage.hpp"
#include "verge_shaders.hpp"
R"shader(
// Balcony glass, from kosm10/loggias.js. Keep the frames and the
// apartment windows visible behind the reflections.
float4 balcony(float3 dir,float3 normal,float2 uv,float3 tint) {
 float3 r=reflect(dir,normal);
 float s=atan2(r.z,r.x)*6.7;
 float skyline=.016+.098*frac(sin(floor(s))*1057.15);
 float sky=smoothstep(skyline-.02,skyline+.012,r.y);
 float lit=step(.51,frac(s*6.))*step(.54,frac(r.y*23.));
 float3 clouds=lerp(float3(.564,.663,.708),float3(.13,.265,.461),smoothstep(-.04,.69,r.y));
 float3 town=lerp(float3(.092,.111,.091),float3(.226,.203,.171)-lit*.089,smoothstep(-.13,.09,r.y));
 float rim=smoothstep(0.,.07,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
 return float4(pow(lerp(town,clouds,sky)*(.74+.26*rim),1./2.2)*tint,
   .18+.35*sky+.38*pow(1.-saturate(abs(dot(dir,normal))),3.));
}
float4 scenePS(Varying i,bool front:SV_IsFrontFace):SV_TARGET{
 float3 v=i.world-eyeTime.xyz;
 float d=max(.01,length(v));float3 dir=v/d;
 float3 n=i.n;
 if(!front){
    if((i.material&2)!=0)n=-n;
    else if((flags&16)==0 && (i.material&32)==0 && (flags&4)==0)discard;
 }
 n*=rsqrt(max(dot(n,n),.0001));
 if((flags&1)!=0){
    float3 p=i.world-mirrorCenter.xyz;
    float2 uv=.5+float2(dot(p,mirrorScale.xyz),-p.y*mirrorScale.w);
    return float4(reflection.Sample(clamped,uv).rgb*float3(1.,.993,.974),1.);
 }
 float4 color=i.c;
 if(tex!=0){
    float4 tile=(flags&1024)?paint.Sample(mirrored,i.uv):((flags&64)?paint.Sample(tiled,i.uv):paint.Sample(clamped,i.uv));
    color*=tile;
    float cutoff=((flags>>16)&255)/255.;
    if(color.a<max(.025,cutoff))discard;
    if((flags&8)==0)color.a=1;
 }
 [branch] if((flags&16384)!=0){
    color=balcony(dir,n,i.uv,i.c.rgb);
 }else if((flags&(4096|8192))!=0){
    color=plotWindow(plotLocal(i.world),plotLocal(eyeTime.xyz),n,-dir,color,pow(i.c.rgb,2.2));
 }else if(roomEye.w>0 && (flags&8)!=0 && tex==0 && (i.material&1)==0){
    float3 p=plotLocal(i.world);
    if(p.x< -3.6&&p.z<-.87&&p.z> -1.36&&p.y>1.64&&p.y<2.16)
       color=lerp(color,float4(1.,.997,.937,.96),roomEye.w);
    else color.rgb*=lerp(1.,.75,roomEye.w);
 }else if((flags&4)!=0) {
    float2 p=i.world.xz;
    float t=eyeTime.w;
    bool outerRiver=p.x>5737.8 || p.x< -8009.4 || (p.x< -4300 && p.y>2100);
    if(outerRiver)p+=float2(noise(p*.59+t*.1)-.5,noise(p*.43-t*.16)-.5)*2.5;
    float ripples=(sin(dot(p,float2(.37,.82))+t*1.65)+.58*sin(dot(p,float2(1.58,-.64))-t*2.1));
    float chop=(1-smoothstep(60,290,d));
    float3 wave=normalize(float3(ripples*.041*chop,1,cos(.85*p.x+1.5*p.y+t*1.8)*.056*chop));
    float refl=pow(1-saturate(dot(-dir,wave)),3.2);
    float gleam=pow(saturate(dot(reflect(dir,wave),sunSnow.xyz)),86);
    float3 water=lerp(float3(.226,.445,.449),float3(.615,.751,.794),refl);
    p=i.world.xz;
    if(outerRiver) {
       float3 reflection=lerp(float3(.381,.50,.437),float3(.638,.783,.785),.45+.47*noise(p*.033+wave.xz*.42));
       water=lerp(float3(.191,.391,.379),reflection,refl);
    }
    // Karst springs. Lighter mineral bed around a deeper, cooler vent.
    if(p.x>8300 && p.x<10765 && p.y>2515 && p.y<2605) {
       bool small=p.x<8500;
       float2 centre=small ? float2(8437.17,2526.59) : float2(10746.2,2543.7);
       float2 v=p-centre;
       float r=length(v/(small ? float2(6.0,3.69) : float2(11.7,8.01)));
       float bank=noise(p*1.18+wave.xz*1.5);
       float vein=noise(p*4.25+wave.xz*1.2);
       float basin=1-smoothstep(.9,2.04,r);
       float shelf=smoothstep(.33,1.18,r+.21*(bank-.5)+.055*ripples);
       float3 pool=lerp(float3(.168,.59,.623),float3(.295,.713,.625),smoothstep(.06,.51,r));
       pool=lerp(pool,float3(.385,.465,.339),shelf*shelf);
       pool+=(.085*(bank-.52)+.067*(vein-.45)+.018*ripples)*chop;
       water=lerp(water,lerp(pool,float3(.611,.738,.744),refl*.84),basin);
    }
    color.rgb=water*(.78+.22*shadow(i.world,wave))+ripples*.014*chop+gleam*float3(.42,.37,.28);
    color.a=1;
 }else{
   float winter=sunSnow.w*(1-smoothstep(1400,2400,length(i.world.xz-float2(-1770,-7040))));
   if((flags&16)!=0){
      color.rgb*=.963;
      if(d<1450&&(flags&128)==0)color.rgb=forestFloor(i.world,color.rgb,d);
      if(d<935)color.rgb=turf(i.world,color.rgb,d);
      if(d<480)color.rgb*=1+(random(floor(i.world.xz*65))-.5)*.09*(1-smoothstep(20,125,d));
      if((flags&128)!=0)color.rgb*=.88+.22*noise(i.world.xz*.004);
      color.rgb=lerp(color.rgb,float3(.875,.919,.944),winter*.97);
   }
   uint surfaceClass=(i.material>>2)&3;
   if(surfaceClass==1)color.rgb=lerp(color.rgb,float3(.89,.922,.95),winter);
   if(surfaceClass==2)color.rgb=lerp(color.rgb,float3(.74,.77,.79),winter);
   if((i.material&32)!=0)color.rgb=lerp(color.rgb,float3(.71,.797,.84),winter*saturate(n.y*.78+.24));
   if((i.material&1)==0) {
      float3 ambient=lerp(float3(.34,.29,.21),float3(.56,.635,.72),n.y*.5+.5);
      float direct=saturate(dot(n,sunSnow.xyz));
      if(direct>.01)direct*=shadow(i.world,n);
      color.rgb*=sqrt(ambient+direct*float3(.733,.568,.345));
      // The upper three quarters of the atlas hold glass. Keep signs,
      // lower panels and painted doors matte.
      if(surfaceClass==3 && i.uv.y>.25){
        float3 r=reflect(dir,n);
        float incidence=1.-abs(dot(dir,n));
        float3 reflected=lerp(float3(.167,.216,.18),float3(.65,.759,.859),smoothstep(-.043,.217,r.y));
        float glint=pow(saturate(dot(r,sunSnow.xyz)),310)*direct;
        color.rgb=lerp(color.rgb,reflected,.104+.39*pow(saturate(incidence),3.6))+.46*glint;
      }
      // Warm fill of wallcream (0x59534c), before the room daylight pass.
      if((i.material&64)!=0)color.rgb=sqrt(color.rgb*color.rgb+float3(.0999,.0865,.0723));
      [branch] if((flags&2048)!=0 && d<155.)
        color.rgb*=sqrt(max(.01,gardenLight(plotLocal(i.world),plotAxes(n))));
   }
 }
 return float4(air(color.rgb,dir,d),color.a);
}
)shader"
#include "interior.hpp"
R"shader(
struct Vapour{float4 p:SV_POSITION;float2 uv:TEXCOORD0;float4 c:COLOR;};
Vapour steamVS(uint id:SV_VertexID,uint instance:SV_InstanceID){
 Vapour o;
 uint k=instance*3;
 float4 a=clouds[k],b=clouds[k+1],c=clouds[k+2];
 float2 d=float2((id==1||id==4||id==5)?1:-1,(id==0||id==1||id==4)?1:-1);
 float2 r=float2(b.y*d.x+b.z*d.y,-b.z*d.x+b.y*d.y);
 float3 w=a.xyz+(rightX.xyz*d.x*a.w+upY.xyz*d.y*b.x)*.5;
 o.uv=r;o.p=camera(w);o.c=float4(air(c.rgb,normalize(w-eyeTime.xyz),b.w),c.a);
 return o;
}
float4 steamPS(Vapour v):SV_TARGET{
 float density=saturate(1-dot(v.uv,v.uv));
 float puffs=noise(v.uv*2.8+24)*.72+noise(v.uv*6.5)*.28;
 float alpha=density*density*(.41+puffs*1.07);
 return float4(v.c.rgb*(.965+puffs*.07),v.c.a*alpha);
}
struct Sky{float4 p:SV_POSITION;float2 coord:TEXCOORD0;};
)shader"
#include "lens.hpp"
R"shader(
Sky skyVS(uint id:SV_VertexID){
 Sky o;o.coord=float2(id==2?3:-1,id==1?3:-1);o.p=float4(o.coord,0,1);return o;
}
float4 skyPS(Sky i):SV_TARGET{
 float3 dir=normalize(aheadNear.xyz+rightX.xyz*i.coord.x/rightX.w+upY.xyz*i.coord.y/upY.w);
 float s=saturate(dot(dir,sunSnow.xyz));
 float3 base=lerp(horizon(dir),float3(.217,.485,.717),pow(saturate(dir.y),.54));
 if(dir.y>.01){
   float2 uv=dir.xz*2.95/(dir.y+.12)+eyeTime.w*float2(.0019,.0004);
   float clouds=noise(uv)*.53+noise(uv*2.16)*.245+noise(uv*4.3)*.13+noise(uv*9.1)*.065+noise(uv*17.7)*.03;
   base=lerp(base,float3(.982,.977,.953),smoothstep(.498,.729,clouds)*smoothstep(.018,.157,dir.y)*.89);
 }
 base+=float3(1,.894,.73)*(.18*pow(s,12)+.36*pow(s,352)+.8*smoothstep(.99971,.99978,s));
 return float4(base,1);
}
)shader";
