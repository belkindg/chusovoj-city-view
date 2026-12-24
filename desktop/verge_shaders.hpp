R"streetVerge(
Texture2D<float2> surfaceCover : register(t11);
Texture2D<uint> forestCover : register(t12);
float3 forestFloor(float3 p,float3 tint,float dist){
  float2 x=p.xz;
  float broad=noise(x*.077+3.9);
  float tuft=noise(x*.362);
  float2 sampleAt=(x-outdoor.zw+float2(tuft-.5,broad-.5)*3.5)/6.+.5;
  int2 grid=int2(floor(sampleAt));
  uint k=forestCover.Load(int3(grid,0));
  bool neutral=k==0||k==19||k==20||k==30;
  if(neutral&&x.x>= -4300.)return tint;
  float2 uv=float2(dot(x,float2(.797,.604)),dot(x,float2(-.604,.797)));
  float waves=noise(x*.026+7.5);
  float variation=.32*waves+.43*broad+.25*tuft;
  float bright=smoothstep(.24,.8,variation);
  float3 ground=tint;
  if(k==7||k==18||k==26){
    float streak=noise(uv*float2(.18,.68)+float2(waves,broad)*1.43);
    float soil=streak*.31+broad*.28+tuft*.19+waves*.22;
    float3 cut=lerp(float3(.427,.326,.213),float3(.745,.629,.442),smoothstep(.17,.76,soil));
    float3 scrub=lerp(float3(.35,.429,.19),float3(.607,.623,.272),tuft);
    float shrubs=smoothstep(k==7?.50:.364,k==7?.656:.545,.38*waves+.28*tuft+streak*.142+.19*broad);
    ground=lerp(tint,lerp(cut,scrub,shrubs),.81);
    ground*=.854+.29*streak;
  }else if(k==10||k==11){
    float row=.5+.5*cos(uv.y*5.+.27*waves);
    float furrow=.53*noise(uv*float2(.013,.23))+.31*waves+.16*row*(1.-smoothstep(82.,212.,dist));
    if(x.x< -4300.){
      float swath=noise(uv*float2(.019,.082)+float2(broad,waves)*.42);
      float crop=.42*waves+.38*broad+.20*swath;
      float r=(.066*(row-.5)+.102*(swath-.5))*(1.-smoothstep(38.,163.,dist));
      ground*=.91+.18*crop+r;
    }else ground*=.805+.382*furrow;
  }else if(k==8||k==9||k==12||k==14||k==23||k==27||k==29){
    float wild=smoothstep(.23,.69,tuft*.43+broad*.42+.15*waves);
    ground=lerp(tint,lerp(float3(.649,.603,.327),float3(.378,.522,.201),wild),.64);
    ground*=.829+.352*bright;
    if(k==29)ground=lerp(tint,ground,.57);
  }else if((k>0&&k<7)||k==13||k==22||k==24){
    float litter=smoothstep(.29,.72,tuft*.55+broad*.45);
    ground=lerp(tint,lerp(float3(.379,.265,.174),float3(.332,.448,.167),litter),.64*(1.-smoothstep(14.,184.,dist)));
    ground*=.81+.415*bright;
  }
  if(x.x< -4300.&&!neutral){
    float2 d=frac(sampleAt)-.5;
    int2 stepTo=int2(sign(d));
    uint a=forestCover.Load(int3(grid+int2(stepTo.x,0),0));
    uint b=forestCover.Load(int3(grid+int2(0,stepTo.y),0));
    float edge=max(a==k?0.:abs(d.x),b==k?0.:abs(d.y));
    ground=lerp(ground,tint,smoothstep(.02,.50,edge));
  }
  float grit=1.;
  [branch] if(dist<175.){
    float stone=noise(x*1.91)*.37+noise(x*4.27)*.32+noise(x*13.7)*.31;
    float moss=noise(x*9.8+tuft*2.4);
    grit+=(.74*(stone-.5)+.31*(moss-.5))*(1.-smoothstep(18.,175.,dist));
    if(dist<12.)grit+=(noise(x*float2(58.,33.))-.5)*.345*(1.-smoothstep(2.,12.,dist));
  }
  return lerp(tint,ground*grit,1.-smoothstep(524.,1450.,dist));
}
// Town coordinates and inverse ground-material extents from the bake.
float3 turf(float3 p,float3 tint,float range){
  float2 uv=(p.xz-verge.xy)*verge.zw;
  if(verge.z<=0 || any(uv<0) || any(uv>1))return tint;
  float2 patch=surfaceCover.SampleLevel(clamped,uv,0);
  if(patch.x+patch.y<.003)return tint;
  float2 x=p.xz;
  float wide=noise(x*.112)*.43+noise(x*.403)*.34+noise(x*.847)*.23;
  float dry=saturate((tint.r-tint.g+.058)*11);
  float wear=saturate(1.-patch.x*1.14);
  float green=smoothstep(.17,.64,wide+.19-dry*.18-wear*.21);
  float3 soil=tint*float3(.948,.872,.84);
  float3 leaves=lerp(float3(.343,.469,.224),float3(.568,.606,.339),saturate(1.24-wide*1.28));
  float3 lawn=lerp(soil,leaves,green*(.9-.084*dry));
  float detail=1.-smoothstep(46,215,range);
  [branch] if(detail>0){
    float footprint=max(length(ddx(x)),length(ddy(x)));
    float clusters=noise(x*3.04)*.56+noise(x*11.)*.44;
    float stalks=noise(x*float2(57.,26.)+clusters);
    float grit=(clusters-.5)*.34;
    grit+=(stalks-.5)*.29*(1.-smoothstep(.018,.06,footprint));
    lawn*=1.+grit*detail;
  }
  float3 result=lerp(tint,lawn,smoothstep(.02,.81,patch.x)*(1.-smoothstep(220.,930.,range)));
  return result*(1.-min(.52,patch.y*.66));
}
Varying vergeVS(Foliage v){
  Varying o;
  float3 base=v.xyzh.xyz;
  float d=length(base-eyeTime.xyz);
  float angle=v.tint.a*6.283186;
  float2 r=float2(cos(angle),sin(angle));
  float3 p=v.p;
  float h=v.xyzh.w*(1.-smoothstep(11.,21.,d));
  float2 wide=p.xz*(1.-.41*max(0.,p.y));
  o.world=base+float3(dot(wide,r),p.y*h-.004,dot(wide,r.yx*float2(-1,1)));
  o.n=float3(dot(v.n.xz,r),v.n.y,dot(v.n.xz,r.yx*float2(-1,1)));
  o.p=camera(o.world);
  o.c=float4(v.tint.rgb*(.52+.66*v.n.w),1);
  o.uv=0;
  o.material=0;
  return o;
}
Varying groundGrowthVS(Foliage v){
  Varying o;
  float3 origin=v.xyzh.xyz;
  float d=length(origin-eyeTime.xyz);
  float a=v.tint.a*6.283185;
  float2x2 rotate=float2x2(cos(a),sin(a),-sin(a),cos(a));
  float h=v.xyzh.w*(1.-smoothstep(164.,204.,d));
  float3 p=v.p;
  p.xz=mul(rotate,p.xz);
  o.world=origin+h*p;
  o.n=v.n.xyz;o.n.xz=mul(rotate,o.n.xz);o.n.y=abs(o.n.y);
  o.p=camera(o.world);
  uint rgb=(uint)v.n.w;
  float3 color=float3((rgb>>16)&255,(rgb>>8)&255,rgb&255)/255.;
  o.c=float4(color*(v.tint.rgb*1.16)*(.79+.26*saturate(p.y*3.)),1);
  o.uv=0;o.material=0;
  return o;
}
float4 vergePS(Varying i) : SV_TARGET {
  float3 sun=float3(.58,.495,.31)*shadow(i.world,float3(0,1,0))*(.54+.46*saturate(dot(i.n,sunSnow.xyz)));
  return float4(i.c.rgb*(float3(.656,.684,.747)+sun),1);
}
)streetVerge"
