R"interior(
// Only the atlas-backed house batches use this shader. No screen-space
// coordinates or photographs of complete rooms enter the lighting pass.
struct AtlasUV{float4 u;float4 v;};
StructuredBuffer<uint> lightIndex:register(t3);
StructuredBuffer<AtlasUV> lightCoords:register(t4);
Texture2D<float4> lightAtlas:register(t5);
TextureCubeArray<float4> roomCubes:register(t9);
cbuffer Reflections:register(b4){float4 volume[15];}

float3 reflectedRoom(float3 p,float3 r,float rough){
 // Parallax correction against the actual room volume keeps the
 // reflected walls in place while walking past a varnished cupboard.
 int id=p.y>=2.96?4:p.x>1.20?3:p.x> -1.9?2:p.z>.67?1:0;
 float3 origin=volume[3*id].xyz;
 float3 lo=volume[3*id+1].xyz,hi=volume[3*id+2].xyz;
 float3 pos=clamp(p,lo+.004,hi-.004);
 float3 dist=abs(lerp(lo,hi,step(0.,r))-pos)/max(abs(r),.0001);
 float3 dir=pos+r*min(dist.x,min(dist.y,dist.z))-origin;
 float lod=clamp(rough*9.4+.36,1.5,5.9);
 float3 light=roomCubes.SampleLevel(clamped,float4(dir,id),lod).rgb;
 return light*light*4.;
}

float aperture(float3 p,float3 r,float3 center,float2 extent,float rough,bool alongX){
 float3 q=center-p;
 float dist=alongX?q.x:q.z;
 float d=alongX?r.x:r.z;
 if(d*dist<=.001)return 0;
 float t=dist/d;
 float2 xy=abs((alongX?r.zy:r.xy)*t-(alongX?q.zy:q.xy));
 float spread=max(.034,rough*(.45+.56*t));
 float2 intensity=1.-smoothstep(extent-spread,extent+spread,xy);
 return intensity.x*intensity.y/(1.+spread*spread*2.6);
}
float roomReflection(float3 p,float3 r,float rough){
 if(p.y>2.97){
   return aperture(p,r,float3(-.25,4.34,2.24),float2(.526,.48),rough,false)+
          aperture(p,r,float3(-.63,4.3,-1.33),float2(.497,.469),rough,false);
 }
 if(p.x>1.20){
   return aperture(p,r,float3(2.52,2.124,-2.26),float2(.58,.5),rough,false)+
          aperture(p,r,float3(3.72,2.124,-.33),float2(.58,.5),rough,true);
 }
 if(p.x>-1.9)return aperture(p,r,float3(-.03,2.124,-2.26),float2(.58,.5),rough,false);
 if(p.z<.67)return aperture(p,r,float3(-3.705,1.9,-1.11),float2(.20,.22),rough,true)*1.7;
 return aperture(p,r,float3(-3.74,2.01,2.45),float2(.74,.537),rough,true)+
        aperture(p,r,float3(-2.85,2.01,3.74),float2(.58,.537),rough,false);
}
float4 roomPS(Varying i,bool front:SV_IsFrontFace,uint face:SV_PrimitiveID):SV_TARGET{
 uint id=lightIndex[level+face];
 bool leaf=(flags>>24)>=128;
 if(!id&&!leaf)return scenePS(i,front);
 float3 p=plotLocal(i.world);
 float3 toEye=eyeTime.xyz-i.world;
 float d=length(toEye);
 float3 view=toEye/max(d,.001);
 float3 n=i.n*rsqrt(max(dot(i.n,i.n),.0001))*(front?1:-1);
 const uint kind=reserved;
 float4 paintSample=float4(1.,1.,1.,1.);
 if(tex!=0){
   float bias=kind==8?-.41:kind==7?-.22:0.;
   paintSample=(flags&1024)?paint.SampleBias(mirrored,i.uv,bias):paint.SampleBias(tiled,i.uv,bias);
   if(kind==7||kind==8){
     float3 soft=(flags&1024)?paint.SampleBias(mirrored,i.uv,1.67).rgb:paint.SampleBias(tiled,i.uv,1.67).rgb;
     paintSample.rgb+=clamp(paintSample.rgb-soft,-.167,.167)*(kind==8?.47:.27);
   }
 }
 float3 albedo=pow(saturate(i.c.rgb*paintSample.rgb),2.2);
 float4 data=float4(.20,.19,.18,.87);
 if(id){
   AtlasUV m=lightCoords[id];
   float2 q=float2(dot(float4(p,1),m.u),dot(float4(p,1),m.v));
   data=lightAtlas.SampleLevel(clamped,q,0);
 }
 bool grain=kind==1||kind==2||kind==3;
 bool fabric=kind==7||kind==8;
 bool oxidized=kind==11,iron=kind==12;
 bool metal=kind==4||oxidized||iron;
 bool enamel=kind==0&&p.y>.71&&abs(p.y-3.)>.026;
 bool mineral=kind==5;
 float glint=kind==3?.267:oxidized?.019:iron?.088:metal?.21:kind==2?.067:kind==9?.12:grain?.044:enamel?.058:.009;
 float rough=kind==3?.234:oxidized?.70:iron?.438:metal?.295:kind==2?.433:kind==9?.255:grain?.412:enamel?.318:.69;
 float tone=dot(paintSample.rgb,float3(.25,.62,.13));
 float3 axis=plotAxes(n);
 float3 dc=abs(axis);
 float2 xy=dc.x>max(dc.y,dc.z)?p.zy:dc.y>dc.z?p.xz:p.xy;
 float fade=1-smoothstep(1.35,4.6,d);
 if(grain){
   // Follow the inclined boards' UVs. The slow warp and interrupted
   // growth rings break up the repeated pine texture without screen noise.
   float2 q=i.uv;
   float drift=noise(q*float2(3.6,8.2))-.5;
   float vein=noise(q*float2(5.4,105.)+float2(0,4.3*drift));
   float ring=.5+.5*sin(538.*q.y+21.5*drift+vein*3.3);
   float fine=noise(q*float2(23,509)+vein+3*drift);
   float age=noise(xy*3.84+noise(xy*13.)*.23)-.5;
   float amount=(vein-.5)*.211+((fine-.5)*.19+(ring-.5)*.105)*fade;
   amount+=age*.17+drift*.074;
   albedo*=max(.3,1+(tone-.79)*.45+amount);
   if(kind==1)albedo*=float3(1.086, .952, .893)+age*float3(.086,.11,.153);
   tone+=amount;
   rough=clamp(rough+amount*.39,.144,.68);
 }
 float detail=noise(xy*float2(328,377)+3.7*noise(xy*7.));
 if(kind==0||kind==9){
   // Slight orange peel and wear on the enamel, paint and oilcloth.
   float enamel=noise(xy*17.+noise(xy*4.))-.5;
   float fine=noise(xy*float2(256.,367.))-.5;
   float patina=.097*enamel+.058*(detail-.5)+.041*fine*fade;
   albedo*=1.+patina;
   tone+=patina*.933;
   rough+=patina*.77;
 }
 if(fabric||mineral||kind==6){
   tone+=(detail-.5)*.215;
   albedo*=1+((detail-.5)*.24+(noise(xy*36)-.5)*.093)*fade;
   if(fabric){
     float nap=noise(xy*94.+noise(11.3*xy)*3.1)-.5;
     float age=noise(xy*3.52+noise(15.4*xy)*.49)-.5;
     float pile=nap*(kind==8?.35:.146)*fade+.123*age;
     albedo*=1.+pile;
     tone+=pile*.63;
   }
 }
 if(metal){
   float fleck=noise(xy*18.+2.3*noise(xy*6.7))-.5;
   float brushed=noise(xy*float2(23.,634.))-.5;
   tone+=.052*fleck+fade*(.079*brushed+.117*(detail-.5));
   albedo*=1+fleck*.198+fade*(brushed*.127+(detail-.5)*.229);
   rough=clamp(rough+fleck*.22+brushed*.12,.147,.81);
 }
 float bump=grain?.0016:metal?.0011:mineral?.0013:fabric?.00065:kind==6?.00071:.00023;
 float3 dx=ddx(i.world),dy=ddy(i.world);
 float3 ax=cross(dy,n),ay=cross(n,dx);
 float det=dot(dx,ax);
 float3 slope=(ax*ddx(tone)+ay*ddy(tone))*sign(det)*(bump/max(abs(det),1.e-8));
 float3 normal=normalize(n-slope*min(1.,.28/max(.001,length(slope))));
 float occlusion=saturate(data.a*1.07);
 float3 E=data.rgb*data.rgb*4;
 float3 ambient=(float3(.093,.082,.078)*(.08+.92*occlusion*occlusion));
 float3 light=ambient+E*float3(2.01,2.05,2.12);
 // Use interpolated normals for the rounded enamelware. The incident
 // lighting in a flat triangle is stored along the face normal.
 if(p.x< -1.91&&p.z<.67&&p.y<2.93&&(kind==0||metal)){
   float3 flatN=cross(dy,dx);
   flatN*=rsqrt(max(1.e-16,dot(flatN,flatN)))*sign(dot(flatN,n));
   float3 lamp=normalize(float3(-3.7,1.9,-1.11)-p);
   float adjust=(.25+saturate(dot(axis,lamp)))/(.25+saturate(dot(plotAxes(flatN),lamp)));
   light*=lerp(1.,clamp(adjust,.7,1.3),.73);
 }
 if(leaf){
   float falloff=1.-.41*pow(1.-saturate((p.y-.67)/1.45),2.);
   light=gardenLight(p,axis)*float3(.411,.407,.409)*falloff;
   float side=saturate(.55+.45*axis.x-.28*axis.z);
   light*=.77+.26*side+.08*noise(xy*1.92);
 }
 // The first room's single opening faces the light meter. The wall
 // behind the curtain and the return below the sill stay in deep shade.
 if(p.x> -1.91&&p.x<1.19&&p.y<2.93){
   float shade=smoothstep(1.55,2.189,-p.z);
   light*=1.-shade*(.11+.12*abs(axis.z));
   if(fabric)light*=1.42;
 }else if(p.y>3.&&grain){
   light*=1.-.19*smoothstep(1.91,2.18,p.z);
 }
 float sun=shadow(i.world,normal)*saturate(dot(sunSnow.xyz,normal));
 float sunlight=p.x>1.21&&p.y<2.95?1.18:.11;
 light+=sun*float3(1.26,1.07,.83)*sunlight;
 float3 r=plotAxes(reflect(-view,normal));
 float fresnel=pow(1-saturate(dot(view,normal)),4.);
 float sheen=roomReflection(p,r,rough);
 float edge=kind==3||kind==4?.126:iron||kind==9?.08:enamel?.053:grain?.034:.013;
 float3 spec=float3(.83,.93,1.)*(glint+fresnel*edge)*sheen*(.25+.75*occlusion);
 if(volume[0].w>0&&(grain||metal||enamel||kind==9)){
   float3 env=reflectedRoom(p,r,rough);
   float weight=kind==3?.65:metal?.53:kind==0?.46:kind==9?.37:.27;
   float factor=oxidized?.028:iron?.139:metal?.271:kind==3?.112:enamel?.058:kind==9?.078:.017;
   spec=spec*(1.-weight)+env*(factor+fresnel*edge)*(.21+.79*occlusion);
 }
 if(fabric)spec+=fresnel*light*.057;
 if(kind==0&&p.x< -1.9&&p.z<.67&&p.y<2.93){
   float3 bulb=normalize(float3(-3.328,2.64,.423)-p);
   spec+=float3(.23,.161,.083)*pow(saturate(dot(bulb,r)),51.)+.075*sheen;
 }
 if(metal&&p.x< -1.91&&p.z<.67&&p.y<2.93){
   float3 bulb=float3(-3.328,2.64,.423)-p;
   float broad=pow(saturate(dot(normalize(bulb),r)),14.);
   float shine=broad*(.32+.85*pow(broad,5.))/(.6+dot(bulb,bulb));
   spec+=float3(1.,.81,.62)*shine+float3(.06,.12,.21)*saturate(-r.x)*occlusion;
 }
 float3 energy=(albedo*light+spec)*farFog.z;
 float3 lit=pow(saturate(energy/(1+.29*energy)),1./2.25);
 if(roomEye.w<1)lit=lerp(scenePS(i,front).rgb,lit,roomEye.w);
 return float4(lit,1.);
}
)interior"
