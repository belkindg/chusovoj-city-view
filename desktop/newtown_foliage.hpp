R"streetFoliage(
Texture2DArray leafMasks : register(t10);
Varying branchVS(Foliage v){
  Varying o;
  float3 origin=v.xyzh.xyz;
  int kind=(int)round(v.tint.a*255.);
  float seed=frac(dot(origin.xz,float2(.5463,.61277)));
  float az=seed*6.2831853;
  float2 direction=float2(cos(az),sin(az));
  float2x2 rotate=float2x2(direction.x,direction.y,-direction.y,direction.x);
  float3 p=v.p;
  p.xz=mul(rotate,p.xz)*(.884+.215*frac(seed*4.3));
  p.xz+=direction.yx*p.y*p.y*(.068*frac(seed*57.8)-.034);
  o.world=origin+p*v.xyzh.w;
  o.n=v.n.xyz;o.n.xz=mul(rotate,o.n.xz);
  o.p=camera(o.world);
  int corner=(int)round(v.n.w)-1;
  o.uv=float2((corner&1),(corner>>1)&1);
  o.c=float4(v.tint.rgb,1);
  float shade=.783+.184*seed+.139*saturate(p.y);
  if(corner<0){
    float3 bark=kind==2 ? float3(.804,.791,.733) : (kind==3?float3(.453,.307,.193):float3(.374,.331,.269));
    o.c.rgb=bark*shade*(1.-p.y*.29);
    o.material=kind;
  }else{
    o.c.rgb*=shade*(.94+.12*frac(dot(v.p,float3(4.,11.,2.))))*(.74+.42*saturate(p.y));
    o.material=8+(corner>>2);
  }
  return o;
}
Varying branchDepth(Foliage v){
  Varying o=branchVS(v);
  o.p=float4(shadowPoint(o.world),1);
  return o;
}
void branchShade(Varying i){
  if(i.material>=8)clip(leafMasks.Sample(clamped,float3(i.uv,(float)(i.material-8))).a-.47);
}
float4 branchPS(Varying i) : SV_TARGET {
  float3 v=i.world-eyeTime.xyz;
  float d=max(.001,length(v));
  float3 n=normalize(i.n);
  float3 col=i.c.rgb;
  float alpha=1;
  float facing=dot(n,sunSnow.xyz);
  if(i.material>=8){
    float4 rgba=leafMasks.Sample(clamped,float3(i.uv,(float)(i.material-8)));
    float coverage=(rgba.a-.355)*3.65+.5;
    if(farFog.w>1.)alpha=saturate(coverage);
    else clip(rgba.a-.37);
    clip(alpha-.02);
    float sun=shadow(i.world,n);
    float light=saturate(.4+.6*facing);
    float back=pow(saturate(dot(v/d,sunSnow.xyz)),3.6);
    float trans=saturate(1.-facing)*(.154+back*.35);
    float3 cool=float3(.568,.655,.696)+.114*n.y;
    float3 warm=float3(.96,.889,.69)*(light*.52+trans*.86)*sun;
    col*=rgba.rgb*1.115*(cool+warm);
  }else{
    float2 axis=float2(dot(i.world.xz,float2(.87,.51)),i.world.y);
    if(i.material==2){
      float mark=noise(float2(dot(i.world.xz,float2(.34,.88))*9.,axis.y*42));
      float knot=noise(axis*float2(6.7,12.9));
      col*=1.-.74*smoothstep(.59,.85,.73*mark+.27*knot);
    }else{
      float a=noise(axis*float2(71,5));
      col*=.63+.45*a+.29*noise(axis*float2(35,2));
    }
    col*=float3(.595,.626,.657)+float3(.53,.487,.443)*saturate(facing)*shadow(i.world,n);
  }
  return float4(air(col,v/d,d),alpha);
}
)streetFoliage"
