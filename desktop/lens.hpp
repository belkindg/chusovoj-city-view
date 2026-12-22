R"indoorLens(
Texture2D<float4> roomImage : register(t6);
Texture2D<float> roomZ : register(t7);
Texture2DMS<float,4> roomMS : register(t8);
float3 cameraPoint(int2 xy,float2 res){
  xy=clamp(xy,0,int2(res)-1);
  float z=farFog.w>1.?roomMS.Load(xy,0):roomZ.Load(int3(xy,0));
  float2 p=((float2(xy)+.5)/res*2.-1.)*float2(1./rightX.w,-1./upY.w);
  return float3(p,1)*aheadNear.w/max(z,.000025);
}
// Local occlusion from the current depth buffer catches contact between
// the moving doors and jambs, and the feet and edges of the furniture.
float contact(int2 pixel,float2 res){
  float3 surfacePoint=cameraPoint(pixel,res);
  if(surfacePoint.z>7.)return 1.;
  float3 a=cameraPoint(pixel+int2(1,0),res)-surfacePoint;
  float3 b=surfacePoint-cameraPoint(pixel-int2(1,0),res);
  float3 c=cameraPoint(pixel+int2(0,1),res)-surfacePoint;
  float3 d=surfacePoint-cameraPoint(pixel-int2(0,1),res);
  float3 n=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d);
  n*=rsqrt(max(1.e-17,dot(n,n)));
  float radius=clamp(.128*res.y*upY.w/max(.24,surfacePoint.z),4.,126.);
  float amount=0.;
  float2 dir=float2(.38268343,.92387953);
  [unroll]for(int k=0;k<20;k++){
    float t=(float(k)+.58)*.05;
    int2 shift=int2(round(dir*(1.38+radius*t*t)));
    float3 diff=cameraPoint(pixel+shift,res)-surfacePoint;
    float distance2=dot(diff,diff);
    float contribution=saturate(dot(diff,n)*rsqrt(distance2+.000003)-.063);
    amount+=contribution*saturate(1.-distance2*11.);
    dir=float2(-.73737*dir.x-.67549*dir.y,.67549*dir.x-.73737*dir.y);
  }
  return 1.-min(.56,amount*.082);
}
float luminance(float3 c){return dot(c,float3(.213,.715,.072));}
float3 glow(float2 uv,float lod){
  float3 c=roomImage.SampleLevel(clamped,uv,lod).rgb;
  return c*smoothstep(.64,.98,luminance(c));
}
// Coarser than the room pass. The sampling radius grows from the base
// of a lamp post to the underside of an entire balcony across the street.
float streetContact(int2 pixel,float2 res){
  float3 p=cameraPoint(pixel,res);
  if(p.z>81.)return 1;
  float3 a=cameraPoint(pixel+int2(1,0),res)-p,b=p-cameraPoint(pixel-int2(1,0),res);
  float3 c=cameraPoint(pixel+int2(0,1),res)-p,d=p-cameraPoint(pixel-int2(0,1),res);
  float3 normal=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d);
  normal*=rsqrt(max(1.e-14,dot(normal,normal)));
  float radius=.615+min(1.48,p.z*.048);
  float pixels=clamp(radius*.44*res.y*upY.w/max(.34,p.z),5.,97.);
  float count=0.;
  float2 dir=float2(.528,-.849);
  [unroll] for(int j=0;j<15;j++){
    float t=(j+.71)/15.;
    float3 delta=cameraPoint(pixel+int2(round(dir*(1.4+pixels*t*t))),res)-p;
    float r2=dot(delta,delta);
    float facing=saturate(dot(normal,delta)*rsqrt(r2+.000009)-.076);
    count+=facing*saturate(1.-r2/(radius*radius));
    dir=float2(-.73737*dir.x-.67549*dir.y,.67549*dir.x-.73737*dir.y);
  }
  return 1.-min(.474,count*.094)*(1.-smoothstep(50.,81.,p.z));
}
float4 streetLens(Sky i):SV_TARGET{
  uint w,h;roomImage.GetDimensions(w,h);
  float2 res=float2(w,h),uv=i.p.xy/res;
  float3 original=roomImage.Load(int3(int2(i.p.xy),0)).rgb;
  float z=cameraPoint(int2(i.p.xy),res).z;
  if(z>790)return float4(original,1);
  float3 broad=roomImage.SampleLevel(clamped,uv,1.86).rgb;
  float3 c=original+.154*clamp(original-broad,-.088,.088);
  float contactLight=streetContact(int2(i.p.xy),res);
  c*=lerp(contactLight,1.,.6*smoothstep(.64,.91,luminance(original)));
  float l=luminance(c);
  // Dark recesses receive cool sky fill, sunlit concrete keeps its warmth.
  c*=lerp(float3(.939,.987,1.047),float3(1.016,1.005,.99),smoothstep(.18,.58,l));
  c=saturate(c*1.036-.015);
  float fade=outdoor.x*(1.-smoothstep(95.,790.,z));
  return float4(lerp(original,c,fade),1);
}
float4 lensPS(Sky i):SV_TARGET{
  uint w,h;roomImage.GetDimensions(w,h);
  float2 res=float2(w,h),uv=i.p.xy/res;
  float3 original=roomImage.SampleLevel(clamped,uv,0).rgb;
  float3 soft=roomImage.SampleLevel(clamped,uv,1.12).rgb;
  float3 light=glow(uv,2.4)*.32+glow(uv,3.7)*.32+glow(uv,4.76)*.22+glow(uv,5.85)*.14;
  float3 color=lerp(original,soft,.252);
  float occlusion=contact(int2(i.p.xy),res);
  color*=lerp(occlusion,1.,smoothstep(.64,.96,luminance(original)));
  // Broad highlight shoulder, with slight diffusion at bright lace and
  // a gradual falloff away from the optical axis. Keep the HUD unfiltered.
  float3 wide=roomImage.SampleLevel(clamped,uv,5.15).rgb;
  float3 detail=roomImage.SampleLevel(clamped,uv,2.75).rgb;
  color+=clamp(soft-detail,-.14,.14)*.121;
  color+=light*float3(.108,.126,.159)*(1.-.72*color)+wide*.021;
  color=max(0.,color*1.062-.026);
  float3 mapped=1.-.209*exp2(-6.9*(color-.791));
  color=lerp(color,mapped,smoothstep(.79,.88,color));
  float shade=1.-smoothstep(.03,.6,luminance(color));
  color*=lerp(float3(1.018,1.003,.99),float3(.954,.982,1.061),shade);
  float2 rel=2.*uv-1.;
  color*=1.-.111*dot(rel,rel);
  color+=(random(i.p.xy)-.5)*(.009+.006*shade);
  return float4(lerp(original,color,roomEye.w),1.);
}
)indoorLens"
